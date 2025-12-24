"use client";

import { create } from "zustand";
import { nanoid } from "nanoid";

export type ToolStep = {
  step: string;
  status: "pending" | "done";
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  text?: string;
  streaming?: boolean;
  tool_steps?: ToolStep[];
  citations?: any[];
  ui?: any;
};

type PDFViewerState = {
  isOpen: boolean;
  pdfId?: string;
  page?: number;
};

type ChatStore = {
  messages: Message[];
  pdfViewer: PDFViewerState;

  addMessage: (m: Partial<Message> & { append?: boolean; finalize?: boolean }) => string;
  addToolStep: (msgId: string, step: string) => void;
  addCitationToLastAssistant: (citation: any) => void;
  openPdf: (pdfId: string, page?: number) => void;
  closePdf: () => void;
};

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  pdfViewer: { isOpen: false },

  addMessage: (m) => {
    const messages = get().messages;

    if (m.append) {
      const last = messages[messages.length - 1];
      if (last && last.role === "assistant" && last.streaming) {
        const updated = { ...last };

        if (m.text) updated.text = (updated.text || "") + " " + m.text;
        if (m.ui) updated.ui = m.ui;
        if (m.finalize) updated.streaming = false;

        set({ messages: [...messages.slice(0, -1), updated] });
        return last.id;
      }
    }

    const id = nanoid();
    set({
      messages: [
        ...messages,
        {
          id,
          role: m.role || "assistant",
          text: m.text || "",
          streaming: m.streaming || false,
          tool_steps: [],
          citations: [],
          ui: null,
        },
      ],
    });

    return id;
  },

  addToolStep: (msgId, step) => {
    set((state) => ({
      messages: state.messages.map((m) => {
        if (m.id !== msgId) return m;

        const previousSteps = m.tool_steps ?? [];

        return {
          ...m,
          tool_steps: [
            ...previousSteps.map((s) => ({
              ...s,
              status: "done" as const,
            })),
            {
              step,
              status: "pending" as const,
            },
          ],
        };
      }),
    }));
  },

  addCitationToLastAssistant: (citation) => {
    set((state) => {
      const messages = [...state.messages];

      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === "assistant") {
          messages[i] = {
            ...messages[i],
            citations: [...(messages[i].citations ?? []), citation],
          };
          break;
        }
      }

      return { messages };
    });
  },

  openPdf: (pdfId, page) =>
    set({ pdfViewer: { isOpen: true, pdfId, page } }),

  closePdf: () =>
    set({ pdfViewer: { isOpen: false } }),
}));
