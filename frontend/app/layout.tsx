import "./globals.css";

export const metadata = {
  title: "AI Search Chat",
  description: "Perplexity-style AI search with citations",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  );
}
