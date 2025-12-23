from pydantic import BaseModel
from typing import List, Optional, Dict

class GenerateRequest(BaseModel):
    query: str
    pdf_id: Optional[str] = None
    params: Optional[Dict] = {}

class JobCreated(BaseModel):
    job_id: str

class PDFMetadata(BaseModel):
    pdf_id: str
    title: str
    page_count: int
    pages_text: Dict[int, str]  # page -> text