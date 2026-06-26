#!/usr/bin/env bash
# =============================================================================
# FinAlyzer — Cloud Run deploy (MVP)
#
# App tier runs in me-central1 (Doha) — the closest GCP region to the UAE.
# The Gemini model is called via the Vertex AI GLOBAL endpoint (Gemini is not
# served from me-central). The model id is chosen by YOU and passed in below.
#
# This script is careful with your gcloud state: it records the currently active
# account and restores it on exit, so your other logins/projects are untouched.
#
# Prerequisites you must handle:
#   - A billing account to link to the new project (the script pauses for it).
#   - The VERTEX_MODEL id you want (e.g. gemini-2.5-flash). Pass as $MODEL below.
# =============================================================================
set -euo pipefail

# gcloud on this machine is broken under Python 3.9 — force a supported Python.
export CLOUDSDK_PYTHON="${CLOUDSDK_PYTHON:-/opt/homebrew/bin/python3.14}"

ACCOUNT="web@maseeraholding.com"
PROJECT="${PROJECT:-finalyzer-mvp}"
REGION="${REGION:-me-central1}"
SERVICE="${SERVICE:-finalyzer}"

# Two models, by task complexity (override per deploy if needed):
#   ANALYZE = complex extraction + anomalies, CHAT = light high-volume Q&A.
MODEL_ANALYZE="${MODEL_ANALYZE:-gemini-3.1-pro-preview}"
MODEL_CHAT="${MODEL_CHAT:-gemini-3.1-flash-lite}"

# --- auth / RBAC -------------------------------------------------------------
# First admin, seeded on first boot only (does nothing once users exist).
# Demo account, intentionally NOT tied to a real maseera mailbox.
BOOTSTRAP_ADMIN_EMAIL="${BOOTSTRAP_ADMIN_EMAIL:-admin@finalyzer.app}"
BOOTSTRAP_ADMIN_PASSWORD="${BOOTSTRAP_ADMIN_PASSWORD:-ChangeMe!$(date +%s | tail -c 6)}"
# JWT signing key — stable across deploys so issued sessions survive. Generated
# once if not provided; pass AUTH_SECRET=... to reuse an existing one.
AUTH_SECRET="${AUTH_SECRET:-$(python3 -c 'import secrets;print(secrets.token_hex(32))')}"

# --- restore the previously-active account on exit ---------------------------
PREV_ACCOUNT="$(gcloud config get-value account 2>/dev/null || true)"
restore() {
  if [[ -n "${PREV_ACCOUNT}" && "${PREV_ACCOUNT}" != "${ACCOUNT}" ]]; then
    echo "Restoring previous gcloud account: ${PREV_ACCOUNT}"
    gcloud config set account "${PREV_ACCOUNT}" >/dev/null 2>&1 || true
  fi
}
trap restore EXIT

echo "==> Authenticating ${ACCOUNT} (other logins are left intact)"
if ! gcloud auth list --filter="account=${ACCOUNT}" --format="value(account)" | grep -q .; then
  gcloud auth login "${ACCOUNT}"
fi
gcloud config set account "${ACCOUNT}"

echo "==> Ensuring project ${PROJECT}"
if ! gcloud projects describe "${PROJECT}" >/dev/null 2>&1; then
  gcloud projects create "${PROJECT}"
  echo
  echo "  >> Link a BILLING ACCOUNT to ${PROJECT} now (console or):"
  echo "     gcloud billing projects link ${PROJECT} --billing-account=XXXXXX-XXXXXX-XXXXXX"
  read -r -p "  Press Enter once billing is linked... " _
fi
gcloud config set project "${PROJECT}"

echo "==> Enabling required APIs"
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  aiplatform.googleapis.com \
  artifactregistry.googleapis.com \
  firestore.googleapis.com

echo "==> Ensuring Firestore database (Native mode) for user accounts"
# Cloud Run's disk is ephemeral, so RBAC users live in Firestore. Create the
# default database once; ignore if it already exists.
if ! gcloud firestore databases describe --database='(default)' >/dev/null 2>&1; then
  gcloud firestore databases create --location="${REGION}" --type=firestore-native \
    || echo "  (Firestore DB may already exist or need a different location — continuing)"
fi

echo "==> Granting Vertex AI access to the Cloud Run runtime service account"
PROJECT_NUMBER="$(gcloud projects describe "${PROJECT}" --format='value(projectNumber)')"
RUNTIME_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"
gcloud projects add-iam-policy-binding "${PROJECT}" \
  --member="serviceAccount:${RUNTIME_SA}" \
  --role="roles/aiplatform.user" >/dev/null

echo "==> Granting Firestore (Datastore) access to the Cloud Run runtime service account"
gcloud projects add-iam-policy-binding "${PROJECT}" \
  --member="serviceAccount:${RUNTIME_SA}" \
  --role="roles/datastore.user" >/dev/null

echo "==> Deploying ${SERVICE} to ${REGION} (analyze=${MODEL_ANALYZE}, chat=${MODEL_CHAT})"
gcloud run deploy "${SERVICE}" \
  --source . \
  --region "${REGION}" \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --min-instances 0 \
  --timeout 300 \
  --set-env-vars "^@@^VERTEX_PROJECT=${PROJECT}@@VERTEX_LOCATION=global@@VERTEX_MODEL_ANALYZE=${MODEL_ANALYZE}@@VERTEX_MODEL_CHAT=${MODEL_CHAT}@@AUTH_SECRET=${AUTH_SECRET}@@BOOTSTRAP_ADMIN_EMAIL=${BOOTSTRAP_ADMIN_EMAIL}@@BOOTSTRAP_ADMIN_PASSWORD=${BOOTSTRAP_ADMIN_PASSWORD}"

echo
echo "==> First-admin login (change the password immediately after first sign-in):"
echo "      email:    ${BOOTSTRAP_ADMIN_EMAIL}"
echo "      password: ${BOOTSTRAP_ADMIN_PASSWORD}"

echo
echo "==> Done. Service URL:"
gcloud run services describe "${SERVICE}" --region "${REGION}" --format='value(status.url)'
