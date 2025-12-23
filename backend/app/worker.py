import asyncio
import uuid
from asyncio import Queue
from typing import Dict, Any, AsyncGenerator

from .pdf_utils import register_pdf

JOB_QUEUE: Queue = Queue()
JOBS: Dict[str, Dict[str, Any]] = {}


async def enqueue_job(payload: Dict[str, Any]) -> str:
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {
        "status": "queued",
        "payload": payload
    }
    await JOB_QUEUE.put(job_id)
    return job_id


async def job_processor():
    """
    Single background worker.
    In production, this can be replaced with Redis + Celery/RQ.
    """
    while True:
        job_id = await JOB_QUEUE.get()
        JOBS[job_id]["status"] = "running"
        payload = JOBS[job_id]["payload"]

        async def generator() -> AsyncGenerator[Dict[str, Any], None]:
            # Step 1: Tool call – searching
            yield {"type": "tool_call", "text": "🔍 Searching documents..."}
            await asyncio.sleep(0.7)

            citation = None
            pdf_meta = None

            if payload.get("pdf_id"):
                try:
                    pdf_meta = register_pdf(payload["pdf_id"])
                    yield {
                        "type": "tool_call",
                        "text": f"📄 Reading PDF ({pdf_meta['page_count']} pages)"
                    }
                    await asyncio.sleep(0.6)

                    page = 2 if 2 in pdf_meta["pages_text"] else 1
                    citation = {
                        "id": 1,
                        "pdf_id": payload["pdf_id"],
                        "page": page,
                        "snippet": pdf_meta["pages_text"][page][:200]
                    }
                except Exception as e:
                    yield {"type": "tool_call", "text": f"⚠️ PDF error: {e}"}

            # Step 2: Stream answer
            answer_parts = [
                "Here’s a clear answer to your question.",
                "This system uses Server-Sent Events to stream responses in real time.",
                "Each step (searching, reading, citing) is sent incrementally."
            ]

            for i, part in enumerate(answer_parts):
                if i == 1 and citation:
                    part += " See citation [1]."
                yield {"type": "text", "text": part}
                await asyncio.sleep(0.5)

            # Step 3: Generative UI
            yield {
                "type": "ui_component",
                "component": {
                    "kind": "info_card",
                    "title": "Execution Summary",
                    "items": [
                        {"k": "Latency", "v": "Low"},
                        {"k": "Streaming", "v": "Enabled"}
                    ]
                }
            }

            if citation and pdf_meta:
                yield {
                    "type": "citation",
                    "citation": citation,
                    "pdf_meta": pdf_meta
                }

            yield {"type": "done"}

        JOBS[job_id]["generator"] = generator()
        JOBS[job_id]["status"] = "ready"
        JOB_QUEUE.task_done()
