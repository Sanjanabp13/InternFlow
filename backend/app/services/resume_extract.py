import io
from pdfminer.high_level import extract_text


def extract_resume_text(filename: str, raw: bytes) -> str:
    lower = (filename or "").lower()
    if lower.endswith(".pdf"):
        try:
            return extract_text(io.BytesIO(raw)) or ""
        except Exception:
            pass
    try:
        return raw.decode("utf-8", errors="ignore")
    except Exception:
        return ""
