import pdfplumber
from pathlib import Path
from typing import Dict

PDFS_DIR = Path(__file__).resolve().parents[1] / "pdfs"
PDFS_DIR.mkdir(exist_ok=True)

def extract_pdf_pages_text(path: Path) -> Dict[int, str]:
    pages: Dict[int, str] = {}
    with pdfplumber.open(path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            text = page.extract_text() or ""
            pages[i] = text
    return pages

def register_pdf(file_name: str) -> Dict:
    path = PDFS_DIR / file_name
    if not path.exists():
        raise FileNotFoundError(f"{file_name} missing in {PDFS_DIR}")
    pages = extract_pdf_pages_text(path)
    return {
        "pdf_id": file_name,
        "title": file_name,
        "page_count": len(pages),
        "pages_text": pages,
    }