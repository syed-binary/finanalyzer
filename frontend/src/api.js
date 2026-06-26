/* =============================================================
   FinAlyzer — API client
   ============================================================= */

/**
 * Upload an Excel/CSV/PDF file for analysis.
 * POST /api/analyze (multipart field "file")
 * -> { datasetId, fileName, source, model, analysis }
 */
export async function analyzeFile(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/analyze", {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    let msg = `Analysis failed (${res.status})`;
    try {
      const body = await res.json();
      if (body && body.error) msg = body.error;
    } catch {
      /* ignore parse error */
    }
    throw new Error(msg);
  }
  return res.json();
}

/**
 * Ask a grounded question about a dataset.
 * POST /api/chat { datasetId, question } -> { answer, source, refs }
 */
export async function chat(datasetId, question) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ datasetId, question }),
  });
  if (!res.ok) {
    let msg = `Chat failed (${res.status})`;
    try {
      const body = await res.json();
      if (body && body.error) msg = body.error;
    } catch {
      /* ignore parse error */
    }
    throw new Error(msg);
  }
  return res.json();
}
