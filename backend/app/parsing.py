"""
liteparse wrapper.

Parses an uploaded document (xlsx/csv/xls/pdf/docx) to Markdown using LlamaIndex
liteparse. Office formats require LibreOffice to be installed in the runtime
image (see Dockerfile). We shell out to the `lit` CLI which is the most stable
surface and writes clean Markdown including reconstructed tables.
"""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path


class ParseError(RuntimeError):
    pass


def parse_to_markdown(data: bytes, filename: str) -> str:
    """Parse raw file bytes to Markdown text."""
    suffix = Path(filename).suffix or ".bin"
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / f"upload{suffix}"
        out = Path(tmp) / "out.md"
        src.write_bytes(data)
        try:
            proc = subprocess.run(
                [
                    "lit", "parse", str(src),
                    "--format", "markdown",
                    "--no-ocr",
                    "--quiet",
                    "-o", str(out),
                ],
                capture_output=True,
                text=True,
                timeout=180,
            )
        except FileNotFoundError as exc:  # `lit` not on PATH
            raise ParseError(
                "liteparse CLI ('lit') not found on PATH"
            ) from exc
        except subprocess.TimeoutExpired as exc:
            raise ParseError("liteparse timed out") from exc

        if proc.returncode != 0:
            raise ParseError(
                f"liteparse failed: {proc.stderr.strip() or proc.stdout.strip()}"
            )

        if out.exists():
            text = out.read_text(encoding="utf-8", errors="replace")
        else:  # some builds stream to stdout instead of -o
            text = proc.stdout
        if not text.strip():
            raise ParseError("liteparse produced no text")
        return text
