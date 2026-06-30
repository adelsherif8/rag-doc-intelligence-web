"use client";

import { useState } from "react";
import { EXAMPLE_QUESTIONS, INDEXED_DOCS } from "@/lib/corpus";
import type { AskResult } from "@/lib/rag";

const GITHUB_URL = "https://github.com/adelsherif8/rag-doc-intelligence-web";

const PIPELINE = [
  { icon: "fa-file-pdf", label: "OCR ingest" },
  { icon: "fa-layer-group", label: "Chunk + metadata" },
  { icon: "fa-magnifying-glass", label: "Hybrid retrieve" },
  { icon: "fa-arrow-down-wide-short", label: "Rerank" },
  { icon: "fa-quote-right", label: "Cited answer" },
  { icon: "fa-shield-halved", label: "Anti-hallucination" },
];

function renderAnswer(text: string) {
  return text.split(/(\[\d+\])/g).map((p, i) => {
    const m = p.match(/^\[(\d+)\]$/);
    if (m) {
      return (
        <a
          key={i}
          href={`#cite-${m[1]}`}
          className="mx-0.5 inline-flex -translate-y-1 items-center rounded bg-indigo-100 px-1.5 text-[11px] font-bold text-indigo-700 no-underline transition hover:bg-indigo-200"
        >
          {m[1]}
        </a>
      );
    }
    return <span key={i}>{p}</span>;
  });
}

function ConfidenceMeter({ r }: { r: AskResult }) {
  const pct = Math.round(r.confidence * 100);
  const refused = r.abstained || (r.lowConfidence && r.confidence < 0.55);
  const tone = refused
    ? { bar: "bg-rose-500", text: "text-rose-700", ring: "border-rose-200 bg-rose-50", icon: "fa-shield-halved", label: "Low confidence — answer withheld" }
    : r.confidence >= 0.65
    ? { bar: "bg-emerald-500", text: "text-emerald-700", ring: "border-emerald-200 bg-emerald-50", icon: "fa-circle-check", label: "High confidence — grounded in cited passages" }
    : { bar: "bg-amber-500", text: "text-amber-700", ring: "border-amber-200 bg-amber-50", icon: "fa-circle-exclamation", label: "Medium confidence — review the sources" };

  return (
    <div className={`rounded-2xl border ${tone.ring} p-4`}>
      <div className={`flex items-center justify-between text-sm font-semibold ${tone.text}`}>
        <span>
          <i className={`fa-solid ${tone.icon} mr-2`} />
          {tone.label}
        </span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/70">
        <div className={`h-full rounded-full ${tone.bar} transition-all duration-700`} style={{ width: `${Math.max(6, pct)}%` }} />
      </div>
    </div>
  );
}

export default function Home() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AskResult | null>(null);
  const [error, setError] = useState("");

  async function run(q: string) {
    const query = q.trim();
    if (!query) return;
    setQuestion(query);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setResult(data as AskResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass sticky top-0 z-20 border-b border-slate-200/70">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
              <i className="fa-solid fa-file-magnifying-glass" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900">RAG Document Intelligence</div>
              <div className="text-[11px] text-slate-500">source-cited Q&amp;A over your documents</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {result && (
              <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline">
                <i className="fa-solid fa-circle mr-1.5 text-[8px] text-emerald-500" />
                {result.mode}
              </span>
            )}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <i className="fa-brands fa-github" /> <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20 pt-10">
        {/* Hero */}
        <section className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Ask your documents. <span className="brand-gradient">Get cited answers.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Every claim traces back to the exact document and page. Hybrid retrieval (semantic + keyword),
            a reranking layer, and an anti-hallucination guard that <span className="font-semibold text-slate-800">refuses to guess</span> when the answer isn&apos;t in your files.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {PIPELINE.map((s, i) => (
              <div key={s.label} className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600">
                  <i className={`fa-solid ${s.icon} text-indigo-500`} /> {s.label}
                </span>
                {i < PIPELINE.length - 1 && <i className="fa-solid fa-angle-right text-[10px] text-slate-300" />}
              </div>
            ))}
          </div>
        </section>

        {/* Indexed documents */}
        <section className="mt-10 grid gap-3 sm:grid-cols-3">
          {INDEXED_DOCS.map((d) => (
            <div key={d.title} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <i className={`fa-solid ${d.icon}`} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-900">{d.title}</div>
                <div className="text-xs text-slate-500">
                  {d.kind} · {d.pages} pages indexed
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Search */}
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && run(question)}
                placeholder="Ask anything about the documents…"
                className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
            <button
              onClick={() => run(question)}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
            >
              {loading ? <i className="fa-solid fa-spinner fa-spin" /> : <i className="fa-solid fa-paper-plane" />}
              {loading ? "Thinking…" : "Ask"}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => run(q)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {q}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            <i className="fa-solid fa-circle-info mr-1" />
            The last example isn&apos;t in the documents — watch the guard refuse to guess.
          </p>
        </section>

        {/* Loading skeleton */}
        {loading && (
          <section className="mt-6 space-y-4">
            <div className="skeleton h-16 rounded-2xl" />
            <div className="skeleton h-28 rounded-2xl" />
          </section>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <i className="fa-solid fa-triangle-exclamation mr-2" />
            {error}
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <section className="mt-6 space-y-5">
            <div className="animate-fade-in">
              <ConfidenceMeter r={result} />
            </div>

            <div className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-5 text-[17px] leading-relaxed text-slate-900 shadow-sm" style={{ animationDelay: "60ms" }}>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <i className="fa-solid fa-wand-magic-sparkles" /> Answer
              </div>
              {renderAnswer(result.answer)}
            </div>

            {result.citations.length > 0 && (
              <div className="animate-fade-in" style={{ animationDelay: "120ms" }}>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
                  <i className="fa-solid fa-quote-right text-indigo-400" /> Citations
                </h2>
                <div className="space-y-2">
                  {result.citations.map((c) => (
                    <div id={`cite-${c.n}`} key={c.n} className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-indigo-200">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="flex items-center gap-2">
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">{c.n}</span>
                          <span className="font-semibold text-slate-900">{c.source}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5">page {c.page}</span>
                          <span className="text-slate-400">{c.section}</span>
                        </span>
                        <span className="font-medium text-indigo-600">relevance {Math.round(c.score * 100)}%</span>
                      </div>
                      <div className="font-mono text-[13px] leading-relaxed text-slate-700">{c.snippet}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <details className="animate-fade-in group rounded-2xl border border-slate-200 bg-white shadow-sm" style={{ animationDelay: "160ms" }}>
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-wide text-slate-500">
                <span className="flex items-center gap-2">
                  <i className="fa-solid fa-table-list text-slate-400" /> Retrieved &amp; reranked passages ({result.contexts.length})
                </span>
                <i className="fa-solid fa-chevron-down transition group-open:rotate-180" />
              </summary>
              <div className="overflow-x-auto border-t border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Source</th>
                      <th className="px-3 py-2">Page</th>
                      <th className="px-3 py-2">Section</th>
                      <th className="px-3 py-2">Rerank</th>
                      <th className="px-3 py-2">RRF</th>
                      <th className="px-3 py-2">Passage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.contexts.map((c) => (
                      <tr key={c.n} className="border-t border-slate-100 align-top">
                        <td className="px-3 py-2">{c.n}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{c.source}</td>
                        <td className="px-3 py-2">{c.page}</td>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-500">{c.section}</td>
                        <td className="px-3 py-2 font-medium text-indigo-600">{c.score}</td>
                        <td className="px-3 py-2 text-slate-400">{c.rrf}</td>
                        <td className="px-3 py-2 text-slate-600">
                          {c.snippet.length > 150 ? c.snippet.slice(0, 150) + "…" : c.snippet}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
        )}

        <footer className="mt-14 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Runs offline in <span className="font-medium text-slate-500">MOCK</span> mode with no key · add{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">OPENAI_API_KEY</code> for live OpenAI
          embeddings + a grounded answer · Next.js on Vercel
        </footer>
      </main>
    </div>
  );
}
