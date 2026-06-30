// The RAG engine (TypeScript port of the Python pipeline):
//   embeddings -> dense + BM25 hybrid retrieval -> RRF -> rerank -> grounded,
//   page-cited answer with an anti-hallucination / low-confidence gate.
//
// Runs offline in MOCK mode (deterministic local-hash embeddings + an extractive
// answerer that cannot fabricate a number). With OPENAI_API_KEY set it uses
// OpenAI embeddings + a grounded gpt-4o-mini answer.

import crypto from "crypto";
import { CORPUS, Chunk } from "./corpus";

const EMBED_MODEL = process.env.EMBED_MODEL || "text-embedding-3-small";
const CHAT_MODEL = process.env.CHAT_MODEL || "gpt-4o-mini";
const MOCK = !process.env.OPENAI_API_KEY;

const TOP_K = 8;
const RRF_K = 60;
const RERANK_TOP_N = 5;
const CONFIDENCE_THRESHOLD = 0.55;

const STOP = new Set([
  "the","a","an","is","are","was","were","of","to","in","on","for","and","or","what","how",
  "much","many","did","do","does","this","that","with","per","by","i","we","you","it","its",
  "be","as","at","from","your","our",
]);

const tokens = (t: string): string[] => (t.toLowerCase().match(/[a-z0-9]+/g) || []);
const contentTokens = (t: string): string[] => tokens(t).filter((w) => !STOP.has(w));

// Searchable text folds the section heading into the body so heading words
// (e.g. "Limitation of Liability") are retrievable even when the sentence
// itself doesn't repeat them. Citations/snippets still show the body only.
const searchableText = (d: Chunk): string => `${d.section}. ${d.text}`;

// --- embeddings -----------------------------------------------------------
function localHashEmbed(text: string): number[] {
  const DIM = 512;
  const vec = new Array(DIM).fill(0);
  const toks = tokens(text);
  const grams = toks.slice(0, -1).map((w, i) => `${w}_${toks[i + 1]}`);
  for (const tok of [...toks, ...grams]) {
    const h = parseInt(crypto.createHash("md5").update(tok).digest("hex").slice(0, 8), 16) % DIM;
    vec[h] += 1;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

async function embed(texts: string[]): Promise<number[][]> {
  if (MOCK) return texts.map(localHashEmbed);
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI();
  const res = await client.embeddings.create({ model: EMBED_MODEL, input: texts });
  return res.data.map((d) => d.embedding as number[]);
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// --- BM25 (keyword) -------------------------------------------------------
class BM25 {
  private idf: Record<string, number> = {};
  private docTf: Record<string, number>[] = [];
  private docLen: number[] = [];
  private avgdl = 0;
  private k1 = 1.5;
  private b = 0.75;

  constructor(texts: string[]) {
    const df: Record<string, number> = {};
    for (const text of texts) {
      const toks = tokens(text);
      this.docLen.push(toks.length);
      const tf: Record<string, number> = {};
      for (const t of toks) tf[t] = (tf[t] || 0) + 1;
      this.docTf.push(tf);
      for (const t of Object.keys(tf)) df[t] = (df[t] || 0) + 1;
    }
    const n = texts.length;
    this.avgdl = this.docLen.reduce((s, v) => s + v, 0) / (n || 1);
    for (const [t, c] of Object.entries(df)) {
      this.idf[t] = Math.log(1 + (n - c + 0.5) / (c + 0.5));
    }
  }

  scores(query: string): number[] {
    const q = tokens(query);
    return this.docTf.map((tfMap, i) => {
      let s = 0;
      for (const t of q) {
        const tf = tfMap[t];
        if (!tf) continue;
        const idf = this.idf[t] || 0;
        const denom = tf + this.k1 * (1 - this.b + (this.b * this.docLen[i]) / this.avgdl);
        s += idf * ((tf * (this.k1 + 1)) / denom);
      }
      return s;
    });
  }
}

// --- index (built once, cached on the warm lambda) ------------------------
interface Index {
  docs: Chunk[];
  searchTexts: string[];
  vecs: number[][];
  bm25: BM25;
  idf: Record<string, number>;
  maxIdf: number;
}
let _index: Promise<Index> | null = null;

function buildIdf(texts: string[]) {
  const n = texts.length || 1;
  const df: Record<string, number> = {};
  for (const text of texts) for (const t of new Set(contentTokens(text))) df[t] = (df[t] || 0) + 1;
  const idf: Record<string, number> = {};
  let maxIdf = 0;
  for (const [t, c] of Object.entries(df)) {
    idf[t] = Math.log((n + 1) / (c + 0.5));
    if (idf[t] > maxIdf) maxIdf = idf[t];
  }
  return { idf, maxIdf };
}

async function getIndex(): Promise<Index> {
  if (!_index) {
    _index = (async () => {
      const docs = CORPUS;
      const searchTexts = docs.map(searchableText);
      const vecs = await embed(searchTexts);
      const { idf, maxIdf } = buildIdf(searchTexts);
      return { docs, searchTexts, vecs, bm25: new BM25(searchTexts), idf, maxIdf };
    })();
  }
  return _index;
}

// --- hybrid retrieve + RRF ------------------------------------------------
async function retrieve(idx: Index, query: string) {
  const [qvec] = await embed([query]);
  const dense = idx.docs
    .map((_, i) => ({ i, score: cosine(qvec, idx.vecs[i]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);

  const bm = idx.bm25.scores(query);
  const keyword = idx.docs
    .map((_, i) => ({ i, score: bm[i] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);

  const fused: Record<number, { i: number; rrf: number }> = {};
  const fuse = (list: { i: number }[]) =>
    list.forEach((h, rank) => {
      const e = (fused[h.i] ||= { i: h.i, rrf: 0 });
      e.rrf += 1 / (RRF_K + rank + 1);
    });
  fuse(dense);
  fuse(keyword);
  return Object.values(fused).sort((a, b) => b.rrf - a.rrf);
}

// --- rerank (IDF-weighted coverage + phrase bonus) ------------------------
function rerankScore(idx: Index, query: string, i: number): number {
  const q = Array.from(new Set(contentTokens(query)));
  if (!q.length) return 0;
  const docToks = new Set(contentTokens(idx.searchTexts[i]));
  const idfOf = (t: string) => idx.idf[t] ?? idx.maxIdf;
  const total = q.reduce((s, t) => s + idfOf(t), 0) || 1;
  const covered = q.filter((t) => docToks.has(t)).reduce((s, t) => s + idfOf(t), 0);
  let bonus = 0;
  const joined = contentTokens(idx.searchTexts[i]).join(" ");
  for (let k = 0; k < q.length - 1; k++) {
    if (joined.includes(`${q[k]} ${q[k + 1]}`)) { bonus = 0.1; break; }
  }
  return Math.min(1, covered / total + bonus);
}

// --- answer ---------------------------------------------------------------
export interface Citation { n: number; source: string; page: number; section: string; snippet: string; score: number; }
export interface AskResult {
  question: string;
  answer: string;
  abstained: boolean;
  confidence: number;
  lowConfidence: boolean;
  citations: Citation[];
  contexts: { n: number; source: string; page: number; section: string; score: number; rrf: number; snippet: string }[];
  mode: "MOCK (offline)" | "LIVE (OpenAI)";
}

export async function ask(question: string): Promise<AskResult> {
  const idx = await getIndex();
  const fused = await retrieve(idx, question);
  const reranked = fused
    .map((f) => ({ i: f.i, doc: idx.docs[f.i], rrf: f.rrf, score: rerankScore(idx, question, f.i) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, RERANK_TOP_N);

  const contexts = reranked.map((r, i) => ({
    n: i + 1,
    source: r.doc.source,
    page: r.doc.page,
    section: r.doc.section,
    score: Math.round(r.score * 1000) / 1000,
    rrf: Math.round(r.rrf * 10000) / 10000,
    snippet: r.doc.text,
  }));
  const mode = MOCK ? "MOCK (offline)" : "LIVE (OpenAI)";
  const top = reranked[0]?.score ?? 0;

  // Anti-hallucination gate: refuse rather than guess.
  if (!reranked.length || top < CONFIDENCE_THRESHOLD) {
    return {
      question,
      answer: "I don't have enough information in the indexed documents to answer that confidently, so I won't guess.",
      abstained: true,
      confidence: top,
      lowConfidence: true,
      citations: [],
      contexts,
      mode,
    };
  }

  const cite = (n: number): Citation => {
    const r = reranked[n - 1];
    return { n, source: r.doc.source, page: r.doc.page, section: r.doc.section, snippet: r.doc.text, score: Math.round(r.score * 1000) / 1000 };
  };

  if (MOCK) {
    // Extractive: copy verbatim sentences from the top passages — cannot fabricate.
    const qSet = new Set(contentTokens(question));
    const picks: { overlap: number; n: number; sent: string }[] = [];
    reranked.slice(0, 3).forEach((r, i) => {
      for (const sent of r.doc.text.split(/(?<=[.!?])\s+/)) {
        const s = sent.trim();
        if (!s) continue;
        const overlap = contentTokens(s).filter((t) => qSet.has(t)).length;
        if (overlap) picks.push({ overlap, n: i + 1, sent: s });
      }
    });
    picks.sort((a, b) => b.overlap - a.overlap);
    const chosen = picks.slice(0, 2);
    if (!chosen.length) {
      return { question, answer: "I couldn't find a passage that answers that.", abstained: true, confidence: top, lowConfidence: true, citations: [], contexts, mode };
    }
    const ns = Array.from(new Set(chosen.map((c) => c.n))).sort();
    const answer = chosen.map((c) => `${c.sent} [${c.n}]`).join(" ");
    return { question, answer, abstained: false, confidence: top, lowConfidence: top < 0.65, citations: ns.map(cite), contexts, mode };
  }

  // LIVE: grounded LLM answer with a strict citation contract.
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI();
  const blocks = contexts
    .map((c) => `[${c.n}] (source: ${c.source}, p.${c.page}, ${c.section})\n${c.snippet}`)
    .join("\n\n");
  const res = await client.chat.completions.create({
    model: CHAT_MODEL,
    temperature: 0,
    messages: [
      {
        role: "system",
        content:
          "You are a meticulous document analyst. Answer the question using ONLY the numbered context passages. " +
          "After each claim, cite the passage number(s) in square brackets, e.g. [1]. NEVER state a number, name, " +
          "date, or fact not present verbatim in the passages, and never use outside knowledge. If the passages do " +
          "not contain the answer, reply with exactly: INSUFFICIENT_CONTEXT",
      },
      { role: "user", content: `Question: ${question}\n\nContext passages:\n${blocks}` },
    ],
  });
  const text = (res.choices[0]?.message?.content || "").trim();
  if (text.toUpperCase().startsWith("INSUFFICIENT_CONTEXT")) {
    return { question, answer: "I don't have enough information in the indexed documents to answer that confidently.", abstained: true, confidence: top, lowConfidence: true, citations: [], contexts, mode };
  }
  const ns = Array.from(new Set((text.match(/\[(\d+)\]/g) || []).map((m) => parseInt(m.replace(/\D/g, ""), 10)))).filter((n) => n >= 1 && n <= reranked.length);
  const used = ns.length ? ns : [1];
  return { question, answer: text, abstained: false, confidence: top, lowConfidence: top < 0.65, citations: used.map(cite), contexts, mode };
}
