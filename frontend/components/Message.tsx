"use client";

import React, { useState } from "react";
import { Bot, FileText, ChevronDown, ChevronRight } from "lucide-react";
import { useChatStore, Message as ChatMessage } from "../store/useChatStore";

export default function Message({ message }: { message: ChatMessage }) {
  const { openPdf } = useChatStore();
  const isUser = message.role === "user";
  const [open, setOpen] = useState(true);

  // ---- USER MESSAGE ----
  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="bg-sky-100 dark:bg-sky-900 text-sky-900 dark:text-sky-100 px-4 py-2 rounded-xl max-w-xl">
          {message.text}
        </div>
      </div>
    );
  }

  // ---- ASSISTANT MESSAGE ----
  return (
    <div className="flex gap-3">
      <Bot className="text-sky-500 mt-1" size={18} />

      <div className="flex-1 space-y-2">
        {/* TOOL STEPS */}
        {(message.tool_steps?.length ?? 0) > 0 && (
          <div className="text-xs text-gray-500">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-1 mb-1"
            >
              {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Reasoning
            </button>

            {open && (
              <div className="ml-3 border-l pl-3 space-y-1">
                {message.tool_steps!.map((step, idx) => (
                  <div key={idx}>
                    {step.status === "pending" ? "⏳" : "✅"} {step.step}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TEXT */}
        <div className="text-gray-800 dark:text-gray-200 leading-relaxed">
          {message.text}
          {message.streaming && (
            <span className="inline-block ml-1 w-2 h-4 bg-sky-500 animate-pulse align-middle" />
          )}
        </div>

        {/* CITATIONS */}
        {(message.citations?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {message.citations!.map((c, idx) => (
              <button
                key={idx}
                onClick={() => openPdf(c.pdf_id, c.page)}
                className="flex items-center gap-1 text-xs border rounded px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <FileText size={12} />
                Page {c.page}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
