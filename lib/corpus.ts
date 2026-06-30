// Bundled, pre-chunked corpus (with page + section metadata) so the demo runs
// self-contained on Vercel. Each chunk is what a citation points back to.

export interface Chunk {
  id: string;
  source: string;
  page: number;
  section: string;
  text: string;
}

export const CORPUS: Chunk[] = [
  {
    id: "msa-p1-parties",
    source: "Master Services Agreement",
    page: 1,
    section: "Parties",
    text: 'This Master Services Agreement ("Agreement") is entered into between Northwind Analytics Inc. ("Provider") and Acme Retail Group ("Client").',
  },
  {
    id: "msa-p1-scope",
    source: "Master Services Agreement",
    page: 1,
    section: "Scope of Services",
    text: "Provider will deliver data analytics and reporting services as described in each Statement of Work (SOW) executed under this Agreement. Each SOW will identify the deliverables, timeline, and acceptance criteria.",
  },
  {
    id: "msa-p1-term",
    source: "Master Services Agreement",
    page: 1,
    section: "Term",
    text: "This Agreement begins on the Effective Date and continues for an initial term of twenty-four (24) months. It renews automatically for successive twelve (12) month periods unless either party gives written notice of non-renewal at least ninety (90) days before the end of the then-current term.",
  },
  {
    id: "msa-p2-fees",
    source: "Master Services Agreement",
    page: 2,
    section: "Fees and Payment",
    text: "Client shall pay Provider a monthly service fee of $12,500. Invoices are due within thirty (30) days of receipt. Late payments accrue interest at 1.5% per month on the outstanding balance.",
  },
  {
    id: "msa-p2-termination",
    source: "Master Services Agreement",
    page: 2,
    section: "Termination",
    text: "Either party may terminate this Agreement for convenience upon sixty (60) days' written notice. Either party may terminate for material breach upon thirty (30) days' written notice if the breach remains uncured at the end of that period.",
  },
  {
    id: "msa-p2-liability",
    source: "Master Services Agreement",
    page: 2,
    section: "Limitation of Liability",
    text: "Provider's total liability under this Agreement shall not exceed the total fees paid by Client in the twelve (12) months preceding the event giving rise to the claim. Neither party is liable for indirect or consequential damages.",
  },
  {
    id: "msa-p3-confidentiality",
    source: "Master Services Agreement",
    page: 3,
    section: "Confidentiality",
    text: "Each party shall protect the other's Confidential Information using the same care it uses for its own, and for a period of five (5) years following disclosure.",
  },
  {
    id: "msa-p3-governing",
    source: "Master Services Agreement",
    page: 3,
    section: "Governing Law",
    text: "This Agreement is governed by and construed under the laws of the State of Delaware, without regard to its conflict-of-laws rules.",
  },
  {
    id: "q3-p1-revenue",
    source: "Q3 2025 Financial Report",
    page: 1,
    section: "Revenue",
    text: "Total revenue for Q3 2025 was $4.2 million, up 18% year over year. Subscription revenue accounted for 86% of the total, with the remainder from professional services.",
  },
  {
    id: "q3-p2-profitability",
    source: "Q3 2025 Financial Report",
    page: 2,
    section: "Profitability",
    text: "Gross margin improved to 62%, up from 57% in Q3 2024. Total operating expenses were $2.1 million. Operating income was approximately $0.5 million.",
  },
  {
    id: "q3-p2-customers",
    source: "Q3 2025 Financial Report",
    page: 2,
    section: "Customers",
    text: "The company ended the quarter with 145 active enterprise customers. Net revenue retention was 112%. Logo churn for the quarter was 3.1%.",
  },
  {
    id: "q3-p3-headcount",
    source: "Q3 2025 Financial Report",
    page: 3,
    section: "Headcount",
    text: "Total headcount at quarter end was 158 employees, of whom 38 were in engineering. The company plans to hire 20 additional engineers during Q4.",
  },
  {
    id: "q3-p3-outlook",
    source: "Q3 2025 Financial Report",
    page: 3,
    section: "Outlook",
    text: "Management guides Q4 2025 revenue in the range of $4.6 million to $4.8 million, subject to the timing of two enterprise renewals.",
  },
  {
    id: "hb-p1-basics",
    source: "Employee Handbook",
    page: 1,
    section: "Employment Basics",
    text: "New employees serve a probationary period of ninety (90) days. Standard working hours are 9:00 AM to 5:00 PM, Monday through Friday, with a one-hour unpaid lunch.",
  },
  {
    id: "hb-p1-pto",
    source: "Employee Handbook",
    page: 1,
    section: "Paid Time Off",
    text: "Full-time employees accrue twenty (20) days of paid vacation per year, in addition to ten (10) public holidays. Up to five (5) unused vacation days may be carried into the following year.",
  },
  {
    id: "hb-p2-remote",
    source: "Employee Handbook",
    page: 2,
    section: "Remote Work",
    text: "Employees may work remotely up to three (3) days per week with manager approval. Fully remote arrangements require Vice President approval and a signed remote-work agreement.",
  },
  {
    id: "hb-p2-parental",
    source: "Employee Handbook",
    page: 2,
    section: "Parental Leave",
    text: "Eligible employees receive twelve (12) weeks of paid parental leave following the birth or adoption of a child. Leave must be taken within twelve (12) months of the qualifying event.",
  },
  {
    id: "hb-p3-expenses",
    source: "Employee Handbook",
    page: 3,
    section: "Expenses",
    text: "Business expenses must be submitted within thirty (30) days of being incurred. Any single expense over $500 requires pre-approval from a manager.",
  },
];

export const EXAMPLE_QUESTIONS = [
  "What is the notice period to terminate the agreement for convenience?",
  "What was Q3 revenue and how much did it grow year over year?",
  "How many days of paid vacation do full-time employees get?",
  "What is the limitation of liability?",
  "What is the customer churn rate this quarter?",
  "What is the company's policy on cryptocurrency payments?",
];

export const INDEXED_DOCS = [
  { title: "Master Services Agreement", kind: "Contract", pages: 3, icon: "fa-file-contract" },
  { title: "Q3 2025 Financial Report", kind: "Report", pages: 3, icon: "fa-chart-line" },
  { title: "Employee Handbook", kind: "Policy", pages: 3, icon: "fa-book" },
];
