import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "RAG Document Intelligence — source-cited Q&A",
  description:
    "Ask questions over contracts, reports, and PDFs and get answers where every claim cites the exact document and page. Hybrid retrieval + reranking + anti-hallucination guard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
        />
        {children}
      </body>
    </html>
  );
}
