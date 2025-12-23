AI Search Chat with PDF Citations

(Perplexity-Style Full-Stack Application)

A full-stack AI search chat application inspired by Perplexity, built with Next.js (App Router) and FastAPI, featuring:

Real-time streamed AI responses (SSE)

Tool-step reasoning display

Clickable citations

Split-view PDF viewer with page navigation

Clean, minimal, demo-ready UI with dark mode support

This project focuses on streaming correctness, clean architecture, and developer-friendly design, rather than over-engineering.

✨ Key Features

🔹 Chat Experience

Perplexity-style minimal chat UI

Real-time streaming responses using Server-Sent Events

Visible reasoning steps (tool calls like Searching…, Reading PDF…)

Typing indicator animation while streaming

Dark mode styling (Tailwind dark: support)

🔹 Citations & PDF Viewer

Inline citations rendered below answers

Click a citation to open the source PDF

PDF opens in a split view on the right

Automatically navigates to the cited page

Native browser PDF rendering using <iframe> for stability

🔹 Backend Architecture

FastAPI with SSE endpoints

In-memory async job queue using asyncio.Queue

Background worker for streaming responses

Modular PDF handling logic

Clean separation of API, worker, and utilities

🏗️ Tech Stack

Frontend

Next.js 14 (App Router)

TypeScript

Tailwind CSS v3

Zustand – global state management

TanStack Query – API & mutation handling

Lucide React – icons

Backend

FastAPI

Python 3.11+

Server-Sent Events (SSE)

asyncio.Queue for background jobs

pdfplumber for PDF text extraction

Pydantic for request/response models

📂 Project Structure
.
├── backend/
│   ├── app/
│   │   ├── main.py          # API routes & SSE streaming
│   │   ├── worker.py        # Background job processor
│   │   ├── models.py        # Pydantic models
│   │   ├── pdf_utils.py     # PDF utilities
│   │   └── __init__.py
│   ├── requirements.txt
│   └── pdfs/                # Uploaded PDFs
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── Chat.tsx
│   │   ├── Message.tsx
│   │   └── PDFViewer.tsx
│   ├── store/
│   │   └── useChatStore.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── docker-compose.yml

🚀 Running the Project Locally

🔹 Backend Setup (FastAPI)
cd backend
python -m venv venv


Activate the virtual environment:

Windows

venv\Scripts\activate


Mac / Linux

source venv/bin/activate


Install dependencies:

pip install -r requirements.txt


Run the backend:

uvicorn app.main:app --reload --port 8000


Backend will be available at:

http://localhost:8000


Swagger UI:

http://localhost:8000/docs

🔹 Frontend Setup (Next.js)
cd frontend
npm install
npm run dev


Frontend will be available at:

http://localhost:3000

🔄 How Streaming Works (SSE)

User submits a query

Frontend calls POST /generate

Backend:

Creates a job

Pushes it to an async queue

Returns a job_id

Frontend opens an SSE connection:

GET /stream/{job_id}


Backend streams structured events:

tool_call

text

ui_component

citation

done

Each event is rendered immediately on the UI.

🧩 Design Decisions
Why Server-Sent Events (SSE)?

Simple and reliable

Perfect for one-way streaming

Works well with FastAPI and browsers

No WebSocket overhead for this use case

Why Native PDF Viewer (<iframe>)?

Avoids pdfjs + canvas server-side issues

Works reliably on Windows and Next.js App Router

Supports page navigation via URL fragments

Easy to upgrade later if needed

Why In-Memory Queue?

Keeps the demo lightweight and deterministic

Easy to reason about during evaluation

Can be replaced with Redis + Celery/RQ without API changes

🔮 Possible Improvements

Real LLM token streaming integration

Redis-based queue and pub/sub

Persistent chat history (PostgreSQL)

Word-level PDF text highlighting

Authentication & user sessions

Dark mode toggle button

🧪 Evaluation Focus

This project prioritizes:

Streaming correctness

Clean architecture

Type-safe frontend state management

Readable, maintainable code

Real-world extensibility

Demo-ready UX

🧑‍💻 Author

Niraj Sawant
