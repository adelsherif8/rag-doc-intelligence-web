import { chromium } from "playwright";
import fs from "fs";

const SITE = "https://rag-doc-intelligence-web.vercel.app";
const W = 1280, H = 800;

fs.mkdirSync("upwork/_vid", { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir: "upwork/_vid", size: { width: W, height: H } },
});
const page = await ctx.newPage();
const pause = (ms) => page.waitForTimeout(ms);

await page.goto(SITE, { waitUntil: "networkidle" });
await pause(1800);

async function askSlow(q, settle = 2800) {
  const input = page.locator("input");
  await input.click();
  await input.fill("");
  await input.pressSequentially(q, { delay: 38 });
  await pause(450);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/ask")),
    page.getByRole("button", { name: "Ask" }).click(),
  ]);
  await pause(settle);
}

// 1) grounded answer + citations
await askSlow("What was Q3 revenue and how much did it grow year over year?");
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.5, behavior: "smooth" }));
await pause(2800);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(1300);

// 2) anti-hallucination refusal
await askSlow("What is the company's policy on cryptocurrency payments?");
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.45, behavior: "smooth" }));
await pause(2800);

await ctx.close(); // finalizes the .webm
const vid = fs.readdirSync("upwork/_vid").find((f) => f.endsWith(".webm"));
console.log("RAW_VIDEO=upwork/_vid/" + vid);
await browser.close();
