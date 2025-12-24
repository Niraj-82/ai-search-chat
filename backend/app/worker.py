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
    while True:
        job_id = await JOB_QUEUE.get()
        JOBS[job_id]["status"] = "running"
        payload = JOBS[job_id]["payload"]

        async def generator() -> AsyncGenerator[Dict[str, Any], None]:
            yield {"type": "tool_call", "text": " Searching documents..."}
            await asyncio.sleep(0.7)

            citation = None

            if payload.get("pdf_id"):
                try:
                    pdf_meta = register_pdf(payload["pdf_id"])
                    yield {
                        "type": "tool_call",
                        "text": f" Reading PDF ({pdf_meta['page_count']} pages)"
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
                    yield {"type": "tool_call", "text": f" PDF error: {e}"}

            query = payload.get("query", "").lower()

            if "background" in query:
                answer_parts = [
                    "Here’s a clear answer to your question.",
                    "The background section explains the purpose of this demo document.",
                    "It describes how citation-based question answering works and how users can navigate documents using page-level references."
                ]
            elif "conclusion" in query:
                answer_parts = [
                    "Here’s a clear answer to your question.",
                    "The conclusion summarizes the goal of the document.",
                    "It highlights how AI systems can provide transparent answers that link directly to their source material."
                ]
            else:
                answer_parts = [
                    "Here’s a clear answer to your question.",
                    "This document is a demo PDF created to showcase citation-based question answering.",
                    "It contains an overview, a background section, and a conclusion to demonstrate page-level navigation and citations."
                ]

            for i, part in enumerate(answer_parts):
                if i == 1 and citation:
                    part += " See citation [1]."
                yield {"type": "text", "text": part}
                await asyncio.sleep(0.5)

            if citation:
                yield {
                    "type": "citation",
                    "citation": citation
                }

            yield {
                "type": "ui_component",
                "component": {
                    "kind": "info_card",
                    "title": "Execution Summary",
                    "items": [
                        {"k": "Streaming", "v": "Enabled"},
                        {"k": "Citations", "v": "Page-level"},
                        {"k": "Latency", "v": "Low"}
                    ]
                }
            }

            yield {"type": "done"}

        JOBS[job_id]["generator"] = generator()
        JOBS[job_id]["status"] = "ready"
        JOB_QUEUE.task_done()
