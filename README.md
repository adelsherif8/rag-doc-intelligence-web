# RAG Document Intelligence — Web (Next.js + OpenAI, deploys to Vercel)

Ask questions over contracts, reports, and PDFs and get answers where **every claim
cites the exact document and page** — with an **anti-hallucination guard** that refuses
to guess when the answer isn't in the documents.

This is the **Vercel-deployable Next.js + OpenAI** build (same stack family as
`chat-with-docs`). The full **Python + LangChain** version (with PDF OCR ingestion and
Chroma) lives in `../rag-doc-intelligence` and deploys to Hugging Face Spaces.

## Pipeline (all in TypeScript, runs as a Vercel serverless function)
```
embeddings (OpenAI / local-hash offline)
  → dense (cosine) + BM25 keyword retrieval
  → Reciprocal Rank Fusion
  → IDF-weighted reranking
  → grounded answer with [n] page citations
  → confidence gate (abstains below threshold)
```

- **Live mode** (`OPENAI_API_KEY` set): OpenAI `text-embedding-3-small` + a grounded
  `gpt-4o-mini` answer instructed to cite passages and return `INSUFFICIENT_CONTEXT`
  when the answer isn't present.
- **MOCK mode** (no key): deterministic local-hash embeddings + an **extractive**
  answerer that copies sentences verbatim from the top passage — it is structurally
  incapable of fabricating a number, and it still abstains on low confidence.

## Run locally
```bash
npm install
npm run dev            # http://localhost:3000  (MOCK mode, no key needed)
# live mode:
echo "OPENAI_API_KEY=sk-..." > .env.local && npm run dev
```

## Deploy to Vercel
```bash
npm i -g vercel
vercel                 # first run: link the project, accept defaults
vercel --prod          # production URL
```
Or import the GitHub repo at vercel.com → New Project. Then add the key:
**Vercel → Project → Settings → Environment Variables → `OPENAI_API_KEY` = your key**,
and redeploy. It runs publicly in MOCK mode until you add the key.

## Layout
```
app/
  page.tsx            UI (question box, citations, confidence banner, sources table)
  api/ask/route.ts    serverless RAG endpoint
lib/
  corpus.ts           bundled, pre-chunked documents (source + page + section)
  rag.ts              embeddings -> hybrid retrieve -> RRF -> rerank -> cited answer
```
