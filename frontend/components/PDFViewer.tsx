"use client";

import { X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

export default function PDFViewer() {
  const { pdfViewer, closePdf } = useChatStore();

  if (!pdfViewer.isOpen || !pdfViewer.pdfId) return null;

  const pdfUrl = `http://localhost:8000/pdfs/${pdfViewer.pdfId}#page=${pdfViewer.page || 1}`;

  return (
    <div className="fixed right-0 top-0 h-full w-1/2 bg-white shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="p-3 border-b flex items-center justify-between">
        <span className="text-sm font-medium truncate">
          {pdfViewer.pdfId}
        </span>
        <button onClick={closePdf}>
          <X size={18} />
        </button>
      </div>

      {/* Native PDF Viewer */}
      <iframe
        src={pdfUrl}
        className="flex-1 w-full"
        title="PDF Viewer"
      />
    </div>
  );
}
