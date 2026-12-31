# OfferProof

**Read the offer before you pay.** Local-first forensic analyzer that inspects internship and job offer letters in your browser, quotes the exact red-flag lines, checks domain signals, and drafts your next step.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-5266eb?style=flat-square)](https://offerproof-delta.vercel.app)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Google%20Drive-059669?style=flat-square)](https://drive.google.com/file/d/1Od_mvulWoElpHk-P-Vg0duIo7c04u4F1/view?usp=sharing)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-171721?style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-d97706?style=flat-square)](LICENSE)

---

## Links

* **Live Production App:** https://offerproof-delta.vercel.app
* **Demo Video (1080p Walkthrough + Voiceover):** https://drive.google.com/file/d/1Od_mvulWoElpHk-P-Vg0duIo7c04u4F1/view?usp=sharing
* **GitHub Repository:** https://github.com/rudrakhairnar16-bit/offerproof/tree/public-clean

---

## The Problem

Fake internship and job offers target students and fresh graduates with too-good-to-be-true stipends, then demand **₹999–₹4,999 "refundable registration fees," "kit deposits," or mobile OTPs** over WhatsApp/Telegram. Even though **AICTE** and **NCS** mandate that genuine internships are 100% free, students often panic under artificial 24-hour deadlines and pay before verifying.

**OfferProof** solves this with zero-trust, explainable verification that runs directly on the student's device.

---

## Product Tour (4 Connected Pages)

| Route | Purpose | Highlights |
| :--- | :--- | :--- |
| [`/`](https://offerproof-delta.vercel.app/) | **Editorial Landing & Live Preview** | Interactive 3-tab Forensic Window (*Fee Scam*, *WhatsApp Trap*, *Genuine Offer*), 3D Forensic Gyroscope, and sticky split-screen walkthrough |
| [`/check`](https://offerproof-delta.vercel.app/check) | **Forensic Analyzer & Report** | On-device PDF + Tesseract OCR, 14-rule quote highlighting (`<mark>`), recent local checks (`localStorage`), I4C **1930** golden-hour protocol, 1-page A4 print summary, and complaint/verification drafts |
| [`/signals`](https://offerproof-delta.vercel.app/signals) | **Scam Pattern Library** | Searchable & filterable taxonomy of all 14 live-weighted rules paired with genuine employer standards |
| [`/methodology`](https://offerproof-delta.vercel.app/methodology) | **Trust & Architecture** | Transparent breakdown of the 3-layer hybrid engine, client-side privacy guarantees, and why `"unknown"` is never guessed |

---

## 3-Layer Hybrid Architecture

```mermaid
flowchart LR
  A["Offer Text or PDF / Scanned Image"] --> B["On-Device Extraction (pdfjs-dist + tesseract.js OCR)"]
  B --> C["Layer 1: 14 Negation-Aware Rules"]
  B --> D["Layer 2: Local Logistic Regression (Capped at Medium)"]
  E["Optional Sender / Website Domain"] --> F["Layer 3: /api/domain-check (DNS MX + RDAP Age)"]
  C --> G["Forensic Report + 3D Signal Gyroscope"]
  D --> G
  F --> G
  G --> H["Highlighted Quotes + 1930 Action + 1-Page Print Summary + Drafts"]
```

---

## Honest Evaluation & Benchmarks

Metrics are measured on our synthetic evaluation suites (`40` tuning · `20` unseen · `40` adversarial) with zero tuning/unseen overlap:

| System | Unseen (`n=20`) P / R | Adversarial (`n=40`) P / R | Adversarial F1 | False Positives |
| :--- | :---: | :---: | :---: | :---: |
| **Rules** | `1.00 / 1.00` | `1.00 / 0.95` | `0.974` | `0` |
| **ML Classifier** | `1.00 / 1.00` | `1.00 / 0.75` | `0.857` | `0` |
| **Combined** | `1.00 / 1.00` | `1.00 / 1.00` | **`1.000`** | **`0`** |

See [`docs/VERIFICATION.md`](docs/VERIFICATION.md) for per-case breakdown and known limits.

---

## Quickstart & Verification

```bash
npm ci
npm run dev                  # Start local dev server (http://localhost:3000)
npm run lint                 # ESLint (0 errors, 0 warnings)
npm run typecheck            # TypeScript strict check
npm run test                 # Vitest unit tests (27/27)
npm run evaluate:adversarial # Adversarial precision/recall/F1 suite
npm run build                # Next.js production build
npm run e2e                  # Playwright E2E suite (17 passed, 1 skipped OCR)
node scripts/secret-scan.mjs # Secret scan
```

---

## Security, Privacy & Limits

* **100% Client-Side Analysis:** Offer text, PDF parsing, and OCR never leave the browser. Only the optional sender/website hostname goes to `/api/domain-check` for DNS MX and RDAP age lookup.
* **No Database, No Tracking:** Zero accounts, zero stored offer letters, rate-limited API (`20 req/min/IP`), `5 MB` file limit, strict CSP without `unsafe-eval`.
* **Zero-Trust Honesty:** Never declares an offer "safe" and explicitly displays `"unknown"` when domain checks cannot verify.
* **Known Limits:** Synthetic evaluation set (`40+20+40`); narrow Hindi/Hinglish coverage; OCR Playwright test is skipped in headless CI (`test.skip`) while the runtime OCR path remains active.

---

## Author

* **Rudra Khairnar** — CSE, KPGU
* **Repo:** [rudrakhairnar16-bit/offerproof](https://github.com/rudrakhairnar16-bit/offerproof)
* **Live:** [offerproof-delta.vercel.app](https://offerproof-delta.vercel.app)
* **Demo Video:** [Watch on Google Drive](https://drive.google.com/file/d/1Od_mvulWoElpHk-P-Vg0duIo7c04u4F1/view?usp=sharing)
