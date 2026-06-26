"""
FinAlyzer analysis agent.

Wraps Vertex AI (Gemini Enterprise Agent Platform / Model Garden) behind a
small, model-agnostic interface. Two models are used, matching task complexity:

  * ANALYZE (complex: messy tables -> strict structured metrics + anomalies)
        -> VERTEX_MODEL_ANALYZE   default: gemini-3.1-pro
  * CHAT    (light, high-volume, low-latency Q&A)
        -> VERTEX_MODEL_CHAT      default: gemini-3.1-flash-lite

This is the "Agent Garden / Model Garden" selection point; the call uses the
same google-genai client that ADK / Agent Garden samples use under the hood.

If no GCP project is configured (or a Vertex call fails) we transparently fall
back to a deterministic heuristic extractor so the dashboard round-trip still
works for local demos. Every response reports which path produced it.
"""
from __future__ import annotations

import logging
import os
from typing import Tuple

from . import heuristic
from .prompts import ANALYZE_SYSTEM, CHAT_SYSTEM
from .schema import Analysis

log = logging.getLogger("finalyzer.agent")

PROJECT = os.getenv("VERTEX_PROJECT") or os.getenv("GOOGLE_CLOUD_PROJECT", "")
LOCATION = os.getenv("VERTEX_LOCATION", "global")

# Single VERTEX_MODEL (if set) overrides both; otherwise per-task defaults apply.
_OVERRIDE = os.getenv("VERTEX_MODEL", "").strip()
MODEL_ANALYZE = (os.getenv("VERTEX_MODEL_ANALYZE", "").strip()
                 or _OVERRIDE or "gemini-3.1-pro-preview")
MODEL_CHAT = (os.getenv("VERTEX_MODEL_CHAT", "").strip()
              or _OVERRIDE or "gemini-3.1-flash-lite")

_client = None
_client_failed = False


def _get_client():
    """Lazily build the Vertex google-genai client; None if unavailable."""
    global _client, _client_failed
    if _client is not None or _client_failed:
        return _client
    if not PROJECT:  # no GCP creds/project -> heuristic mode
        _client_failed = True
        return None
    try:
        from google import genai  # imported lazily so local dev needs no GCP

        _client = genai.Client(vertexai=True, project=PROJECT, location=LOCATION)
        log.info("Vertex client ready: project=%s location=%s analyze=%s chat=%s",
                 PROJECT, LOCATION, MODEL_ANALYZE, MODEL_CHAT)
    except Exception as exc:  # noqa: BLE001
        log.warning("Vertex client init failed, using heuristic: %s", exc)
        _client_failed = True
        _client = None
    return _client


def model_label() -> str:
    return MODEL_ANALYZE if PROJECT else "heuristic"


def analyze(markdown: str, file_name: str) -> Tuple[Analysis, str]:
    """Return (analysis, source) where source is 'vertex' or 'heuristic'."""
    client = _get_client()
    if client is not None:
        try:
            from google.genai import types

            resp = client.models.generate_content(
                model=MODEL_ANALYZE,
                contents=[f"Source file: {file_name}\n\n{markdown}"],
                config=types.GenerateContentConfig(
                    system_instruction=ANALYZE_SYSTEM,
                    response_mime_type="application/json",
                    response_schema=Analysis,
                    temperature=0.2,
                ),
            )
            analysis = Analysis.model_validate_json(resp.text)
            return analysis, "vertex"
        except Exception as exc:  # noqa: BLE001
            log.warning("Vertex analyze failed, falling back: %s", exc)

    return heuristic.analyze(markdown, file_name), "heuristic"


def chat(question: str, context_markdown: str) -> Tuple[str, str]:
    """Return (answer, source)."""
    client = _get_client()
    if client is not None:
        try:
            from google.genai import types

            resp = client.models.generate_content(
                model=MODEL_CHAT,
                contents=[
                    f"FINANCIAL DATA:\n{context_markdown}\n\nQUESTION: {question}"
                ],
                config=types.GenerateContentConfig(
                    system_instruction=CHAT_SYSTEM,
                    temperature=0.3,
                ),
            )
            return resp.text.strip(), "vertex"
        except Exception as exc:  # noqa: BLE001
            log.warning("Vertex chat failed, falling back: %s", exc)

    return heuristic.chat(question, context_markdown), "heuristic"
