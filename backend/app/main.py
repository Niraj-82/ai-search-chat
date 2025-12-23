import asyncio
import json
import time
from typing import AsyncGenerator

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse, JSONResponse

from .models import GenerateRequest, JobCreated
from .worker import enqueue_job, JOBS, job_processor
from .pdf_utils import PDFS_DIR, register_pdf

app = FastAPI(title="AI Search Chat Backend")

# Allow frontend to talk freely (safe for demo)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Start background worker once app boots
@app.on_event("startup")
async def startup():
    asyncio.create_task(job_processor())


@app.post("/generate", response_model=JobCreated)
async def generate(req: GenerateRequest):
    """
    Creates a new async generation job and immediately returns job_id.
    Actual response is streamed via SSE.
    """
    job_id = await enqueue_job(req.dict())
    return {"job_id": job_id}


@app.get("/stream/{job_id}")
async def stream(job_id: str):
    """
    Server-Sent Events endpoint.
    Streams incremental AI output, tool calls, UI components, and citations.
    """
    if job_id not in JOBS:
        raise HTTPException(status_code=404, detail="Job not found")

    job = JOBS[job_id]

    # Wait briefly for worker to attach generator
    start = time.time()
    while "generator" not in job and time.time() - start < 5:
        await asyncio.sleep(0.05)

    if "generator" not in job:
        raise HTTPException(status_code=409, detail="Job not ready")

    async def event_stream() -> AsyncGenerator[bytes, None]:
        try:
            async for event in job["generator"]:
                yield f"event: message\ndata: {json.dumps(event)}\n\n".encode()
                await asyncio.sleep(0.01)
        except asyncio.CancelledError:
            job["status"] = "cancelled"
        finally:
            job["status"] = "finished"
            JOBS.pop(job_id, None)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/upload_pdf")
async def upload_pdf(file: UploadFile = File(...)):
    """
    Uploads and registers a PDF for later citation.
    """
    path = PDFS_DIR / file.filename
    with open(path, "wb") as f:
        f.write(await file.read())

    meta = register_pdf(file.filename)
    return JSONResponse(meta)


@app.get("/pdfs/{pdf_id}")
async def get_pdf(pdf_id: str):
    path = PDFS_DIR / pdf_id
    if not path.exists():
        raise HTTPException(status_code=404, detail="PDF not found")
    return FileResponse(path, media_type="application/pdf")
