"use client";

import dynamic from "next/dynamic";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Chat from "../components/Chat";

// Disable SSR for PDF viewer (fixes canvas / pdfjs issue)
const PDFViewer = dynamic(
  () => import("../components/PDFViewer"),
  { ssr: false }
);

const queryClient = new QueryClient();

export default function Page() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen">
        <div className="flex-1">
          <Chat />
        </div>
        <PDFViewer />
      </div>
    </QueryClientProvider>
  );
}
