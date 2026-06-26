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
  artifactregistry.googleapis.com

echo "==> Granting Vertex AI access to the Cloud Run runtime service account"
PROJECT_NUMBER="$(gcloud projects describe "${PROJECT}" --format='value(projectNumber)')"
gcloud projects add-iam-policy-binding "${PROJECT}" \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/aiplatform.user" >/dev/null

echo "==> Deploying ${SERVICE} to ${REGION} (analyze=${MODEL_ANALYZE}, chat=${MODEL_CHAT})"
gcloud run deploy "${SERVICE}" \
  --source . \
  --region "${REGION}" \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --min-instances 0 \
  --timeout 300 \
  --set-env-vars "VERTEX_PROJECT=${PROJECT},VERTEX_LOCATION=global,VERTEX_MODEL_ANALYZE=${MODEL_ANALYZE},VERTEX_MODEL_CHAT=${MODEL_CHAT}"

echo
echo "==> Done. Service URL:"
gcloud run services describe "${SERVICE}" --region "${REGION}" --format='value(status.url)'
