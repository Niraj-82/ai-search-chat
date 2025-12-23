"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useChatStore } from "../store/useChatStore";
import Message from "./Message";

export default function Chat() {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, addMessage, addToolStep } = useChatStore();

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // -------- API Mutation --------
  const mutation = useMutation({
    mutationFn: async (query: string) => {
      const res = await fetch("http://localhost:8000/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        throw new Error("Failed to start generation");
      }

      return res.json();
    },

    onSuccess: (data) => {
      const assistantId = addMessage({
        role: "assistant",
        streaming: true,
      });

      const es = new EventSource(
        `http://localhost:8000/stream/${data.job_id}`
      );

      es.onmessage = (ev) => {
        const payload = JSON.parse(ev.data);

        switch (payload.type) {
          case "tool_call":
            addToolStep(assistantId, payload.text);
            break;

          case "text":
            addMessage({ text: payload.text, append: true });
            break;

          case "ui_component":
            addMessage({ ui: payload.component, append: true });
            break;

          case "citation":
            addMessage({ citations: [payload.citation], append: true });
            break;

          case "done":
            addMessage({ finalize: true, append: true });
            setIsTyping(false);
            es.close();
            break;
        }
      };

      es.onerror = () => {
        es.close();
        setIsTyping(false);
      };
    },
  });

  // -------- Submit Handler --------
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    addMessage({ role: "user", text: input });
    setIsTyping(true);
    mutation.mutate(input);
    setInput("");
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <div className="h-14 border-b bg-white dark:bg-gray-800 flex items-center px-6">
        <h1 className="font-semibold text-gray-700 dark:text-gray-200">
          AI Search Assistant
        </h1>
      </div>

      {/* Chat Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6"
      >
        {isEmpty ? (
          /* Empty State */
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
            <h2 className="text-2xl font-semibold mb-3">
              Ask anything
            </h2>
            <p className="max-w-md">
              Get cited answers with step-by-step reasoning and document references.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <Message key={msg.id} message={msg} />
            ))}

            {/* Typing dots animation */}
            {isTyping && (
              <div className="flex items-center gap-2 text-gray-400 text-sm ml-2">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area */}
      <form
        onSubmit={handleSubmit}
        className="border-t bg-white dark:bg-gray-800 px-4 py-3"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            className="
              flex-1 rounded-full px-4 py-2
              bg-gray-100 dark:bg-gray-700
              text-gray-800 dark:text-gray-100
              placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-sky-400
            "
          />
          <button
            disabled={isTyping}
            className="
              rounded-full p-3
              bg-sky-600 hover:bg-sky-700
              text-white transition
              disabled:opacity-50
            "
          >
            ➤
          </button>
        </div>
      </form>
    </div>
  );
}
