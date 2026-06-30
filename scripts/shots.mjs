import { chromium } from "playwright";

const SITE = "https://rag-doc-intelligence-web.vercel.app";
const OUT = "upwork/";

const FA = '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">';
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">';
const BASE = `*{margin:0;box-sizing:border-box;font-family:Inter,system-ui,sans-serif}`;

const pill = (icon, label) =>
  `<span style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.85);border:1px solid #e2e8f0;border-radius:999px;padding:8px 14px;font-size:15px;font-weight:600;color:#334155"><i class="fa-solid ${icon}" style="color:#4f46e5"></i>${label}</span>`;
const badge = (t) =>
  `<span style="background:#eef2ff;color:#3730a3;border-radius:8px;padding:6px 12px;font-size:15px;font-weight:600">${t}</span>`;

const COVER = `<!doctype html><html><head><meta charset="utf-8">${FA}${FONT}<style>${BASE}</style></head>
<body style="width:1200px;height:630px;padding:54px 60px;background:
  radial-gradient(900px 500px at 100% -20%,rgba(99,102,241,.18),transparent 60%),
  radial-gradient(700px 400px at -10% 120%,rgba(14,165,233,.16),transparent 55%),#f8fafc;position:relative">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px">
    <span style="display:grid;place-items:center;width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;font-size:20px"><i class="fa-solid fa-file-magnifying-glass"></i></span>
    <span style="font-size:16px;font-weight:700;letter-spacing:.14em;color:#64748b;text-transform:uppercase">AI · RAG · Document Intelligence</span>
  </div>
  <h1 style="font-size:62px;font-weight:800;line-height:1.04;color:#0f172a;letter-spacing:-.02em">Ask your documents.<br><span style="background:linear-gradient(95deg,#4f46e5,#0ea5e9 60%,#06b6d4);-webkit-background-clip:text;background-clip:text;color:transparent">Get cited answers.</span></h1>
  <p style="margin-top:16px;font-size:23px;color:#475569;max-width:780px">Source-cited Q&amp;A over contracts, reports &amp; PDFs — every claim traces back to the exact document and page.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px;max-width:1000px">
    ${pill("fa-file-pdf", "OCR ingest")}${pill("fa-layer-group", "Chunk + metadata")}${pill("fa-magnifying-glass", "Hybrid retrieve")}${pill("fa-arrow-down-wide-short", "Rerank")}${pill("fa-quote-right", "Cited answer")}${pill("fa-shield-halved", "Anti-hallucination")}
  </div>
  <div style="position:absolute;left:60px;bottom:48px;display:flex;gap:10px;align-items:center">
    ${badge("Python")}${badge("LangChain")}${badge("Chroma")}${badge("BM25 + Semantic")}${badge("OpenAI")}${badge("Next.js")}
  </div>
  <div style="position:absolute;right:60px;bottom:50px;font-size:17px;font-weight:700;color:#4f46e5"><i class="fa-solid fa-link" style="margin-right:8px"></i>rag-doc-intelligence-web.vercel.app</div>
</body></html>`;

const box = (icon, title, sub) =>
  `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px 20px;box-shadow:0 6px 18px rgba(15,23,42,.05);min-width:210px">
    <div style="display:flex;align-items:center;gap:10px;font-weight:700;color:#0f172a;font-size:18px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:#eef2ff;color:#4f46e5"><i class="fa-solid ${icon}"></i></span>${title}</div>
    <div style="margin-top:8px;color:#64748b;font-size:14px;line-height:1.4">${sub}</div>
  </div>`;
const arrow = `<div style="display:grid;place-items:center;color:#cbd5e1;font-size:22px"><i class="fa-solid fa-arrow-right-long"></i></div>`;

const ARCH = `<!doctype html><html><head><meta charset="utf-8">${FA}${FONT}<style>${BASE}</style></head>
<body style="width:1600px;height:1000px;padding:56px 60px;background:
  radial-gradient(900px 500px at 90% -15%,rgba(99,102,241,.12),transparent 60%),#f8fafc">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
    <span style="display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;font-size:19px"><i class="fa-solid fa-diagram-project"></i></span>
    <h1 style="font-size:34px;font-weight:800;color:#0f172a">RAG Document Intelligence — Architecture</h1>
  </div>
  <p style="color:#64748b;font-size:18px;margin:6px 0 34px 56px">PDF in → page-cited answer out, with an anti-hallucination guard.</p>

  <div style="display:flex;align-items:center;gap:18px;margin-bottom:34px">
    ${box("fa-file-pdf", "Ingest + OCR", "pypdf text layer; tesseract fallback for scanned pages")}${arrow}
    ${box("fa-layer-group", "Chunk + metadata", "structure-preserving; carries {source, page, section}")}${arrow}
    ${box("fa-vector-square", "Embeddings", "OpenAI text-embedding-3-small")}
  </div>

  <div style="display:flex;align-items:center;gap:18px;margin-bottom:34px">
    ${box("fa-database", "Chroma (dense)", "semantic vector search")}${arrow}
    ${box("fa-key", "BM25 (keyword)", "exact terms, codes, numbers")}${arrow}
    ${box("fa-code-merge", "RRF fusion", "Reciprocal Rank Fusion of both lists")}${arrow}
    ${box("fa-arrow-down-wide-short", "Rerank", "IDF-weighted relevance re-scoring")}
  </div>

  <div style="display:flex;align-items:center;gap:18px">
    <div style="background:#fff5f5;border:1px solid #fecaca;border-radius:16px;padding:18px 20px;min-width:260px">
      <div style="display:flex;align-items:center;gap:10px;font-weight:700;color:#991b1b;font-size:18px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:#fee2e2;color:#dc2626"><i class="fa-solid fa-shield-halved"></i></span>Confidence gate</div>
      <div style="margin-top:8px;color:#9f1239;font-size:14px;line-height:1.4">below threshold → refuse &amp; flag low confidence (no fabrication)</div>
    </div>${arrow}
    <div style="background:linear-gradient(135deg,#ecfdf5,#eff6ff);border:1px solid #a7f3d0;border-radius:16px;padding:18px 20px;min-width:330px">
      <div style="display:flex;align-items:center;gap:10px;font-weight:700;color:#065f46;font-size:18px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:#d1fae5;color:#059669"><i class="fa-solid fa-quote-right"></i></span>Grounded answer + citations</div>
      <div style="margin-top:8px;color:#047857;font-size:14px;line-height:1.4">answers only from retrieved passages; every claim cites document + page</div>
    </div>
  </div>

  <div style="position:absolute;right:60px;bottom:46px;font-size:16px;font-weight:700;color:#4f46e5">rag-doc-intelligence-web.vercel.app</div>
</body></html>`;

const browser = await chromium.launch();

// --- designed graphics ---
async function render(html, file, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + file });
  await page.close();
  console.log("wrote", file);
}
await render(COVER, "01-cover.png", 1200, 630);
await render(ARCH, "02-architecture.png", 1600, 1000);

// --- live app screenshots ---
async function shot(question, file) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(SITE, { waitUntil: "networkidle" });
  await page.fill("input", question);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/ask")),
    page.getByRole("button", { name: "Ask" }).click(),
  ]);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: OUT + file, fullPage: true });
  await page.close();
  console.log("wrote", file);
}
await shot("What is the limitation of liability?", "03-live-answer.png");
await shot("How many days of paid vacation do full-time employees get?", "04-citations.png");
await shot("What is the company's policy on cryptocurrency payments?", "05-refusal.png");

await browser.close();
console.log("done");
