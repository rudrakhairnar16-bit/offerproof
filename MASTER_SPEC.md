# OfferProof — Master Strategy, Full-Project Audit & Execution Spec (HackZentra / HackSyra)

> **Purpose:** Single source of truth for upgrading the **entire OfferProof application** (`/`, `/check`, `/check` report, `/api/domain-check` UX, 3D scenes, and navigation) from a vibecoded prototype into a **minimalistic, glassmorphic, 3D-motion production-ready product**, followed by AI-assisted Playwright verification before video recording and submission.

---

## 1. Hackathon Strategy (HackZentra — HackSyra)

- **Organizer Context:** HackSyra (national-level online hackathon ecosystem by Innovation Hacks Global Ecosystem Pvt. Ltd.) — core tracks include AI & Automation, FinTech, Education, and Smart Cities.
- **Unfair Advantage:** OfferProof solves a real student pain point (fake internship/job offer letters demanding upfront fees) with:
  1. **Zero-Trust Honesty:** Never declares an offer "safe"; explicitly reports `"unknown"` when domain/MX/age checks cannot confirm.
  2. **Local-First Privacy:** Analysis, PDF parsing (`pdfjs-dist`), and OCR (`tesseract.js`) run in the browser; only optional domain metadata hits `/api/domain-check`.
  3. **Explainable Evidence:** Exact quoted lines + rule weights + second-opinion ML classifier + ready-to-send complaint/verification drafts.
- **Execution Rule:** Do **not** shoot the demo video or submit until:
  1. Full-project UI/UX (not just `/`) is upgraded to a cohesive minimalist + glassmorphic + 3D + motion system.
  2. All routes and interactions are tested via Playwright + AI testing agents.
  3. `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `npm run e2e` pass with 0 errors and 0 warnings.

---

## 2. Full-Project Audit (Current Weaknesses)

1. **Typography & Design Tokens (`src/app/layout.tsx`, `src/app/globals.css`):**
   - `globals.css` references `"Bricolage Grotesque"` and `"Anek Latin"`, but neither font is loaded via `next/font/google` in `layout.tsx`, causing fallback to generic system fonts.
   - `:root` defines light-mode variables (`--paper: #F7F9FC`, `--ink: #14213D`) while `body` hardcodes `#05070d` — tokens are unused and inconsistent.
2. **Disconnected Navigation & Flow (`/` ↔ `/check` ↔ Report):**
   - No shared glassmorphic top navbar across `/` and `/check`.
   - On `/check` (input state), there is no navigation back to `/`.
   - No deep-link handoff from Landing CTAs to `/check` (e.g., `/check?sample=scam` to prefill and showcase immediately).
3. **Weak `/check` Input UX (`src/components/CheckTool.tsx`):**
   - Looks like an unstyled developer form: raw `<input type="file">`, plain `<textarea>`, basic buttons.
   - `extractPdf()` runs `pdfjs-dist` and `tesseract.js` OCR silently with **no loading/progress state** — users think the app froze on scanned PDFs.
   - Domain inputs (`sender`, `website`) lack clear micro-copy explaining privacy and optionality.
4. **Weak `/check` Report UX (`src/components/CheckTool.tsx`):**
   - Plain stacked boxes (`bg-white/5 border-white/10`), raw `<pre>` for offer text, and no interactive connection between **Evidence cards** and **Offer text** (clicking an evidence quote should highlight/scroll to it in the offer text).
   - `Check3D` (`Scene3D`) sits in a plain div without a glassmorphic HUD frame, risk-level context, or legend.
   - `Copy` button gives zero visual confirmation ("Copied!").
5. **Testing & Demo Readiness:**
   - Needs full E2E + visual/console verification across desktop (`1280x800`) and mobile (`360px`) after the UI overhaul.

---

## 3. Minimalistic + Glassmorphism + 3D + Motion Design System

### Color Palette (Strict 3-Layer Minimalism)
- **Background Canvas:** `#06080F` (deep obsidian) with subtle radial ambient glow (`rgba(56, 189, 248, 0.06)` and `rgba(99, 102, 241, 0.05)`), zero noisy gradients.
- **Glass Surfaces:**
  - Card: `bg-white/[0.035] backdrop-blur-xl border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-2xl`
  - Elevated / Interactive Glass: `hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-300`
- **Text Hierarchy:** Primary `#F1F5F9`, Secondary `#94A3B8`, Muted `#64748B`.
- **Semantic Accents (Only on CTAs, Risk Badges & 3D Signals):**
  - Brand/Action: `#38BDF8` / `#3B82F6`
  - High Risk: `#F87171` (`bg-red-500/10 border-red-500/25`)
  - Medium Risk: `#FBBF24` (`bg-amber-500/10 border-amber-500/25`)
  - Low Risk: `#34D399` (`bg-emerald-500/10 border-emerald-500/25`)

### Typography (`next/font/google` in `src/app/layout.tsx`)
- Display Headings: `Bricolage_Grotesque`
- Body UI: `Plus_Jakarta_Sans` or `Anek_Latin`
- Technical / Quotes / Scores: `JetBrains_Mono`

### Motion Graphics Rules (`motion` + `gsap` + `@react-three/fiber`)
- Use smooth cubic-bezier entrances (`[0.22, 1, 0.36, 1]`) for cards, staggered evidence reveal, and animated score counter.
- Keep `Scene3D` driven by `progress` ref (no React state updates per scroll tick).
- Respect `prefers-reduced-motion: reduce` everywhere (disable continuous motion/scroll-scrubbing, keep static readable layout).

---

## 4. Full-Project Implementation Spec (Page by Page)

### A. Global Shell (`src/app/layout.tsx`, `src/app/globals.css`, `src/components/Navbar.tsx`)
- Load Google Fonts in `layout.tsx` and apply font CSS variables.
- Add a sticky **Glassmorphic Navbar** (`max-w-6xl mx-auto`, `backdrop-blur-xl`, `border-white/10`) present on both `/` and `/check`:
  - Left: `OfferProof` wordmark + minimal shield/prism mark.
  - Right: `How it works` (`/#scenes`), `Analyzer` (`/check`), and primary glass/glow CTA `Check an Offer`.

### B. Landing Page (`src/app/page.tsx`, `src/components/Landing.tsx`, `src/components/Scene3D.tsx`)
- **Hero:** Crisp value prop, 2 CTAs (`Analyze an Offer →` linking to `/check`, and `Try Sample Scam →` linking to `/check?sample=scam`), plus live trust pills (`100% Local Analysis`, `PDF + OCR`, `No Data Stored`).
- **6-Scene 3D Scroll Narrative:** Sticky `Scene3D` canvas framed in a subtle glassmorphic viewport paired with clean glass story cards (`arrive`, `fee`, `scan`, `flags`, `domain`, `verdict`).
- **Bottom CTA:** Direct transition into `/check`.

### C. Analyzer Input (`src/components/CheckTool.tsx` — Input State)
- Support `?sample=scam` and `?sample=genuine` query params (or clean initial state) for seamless Landing → Analyzer connection.
- Glassmorphic main workspace:
  - Header + quick sample pills (`Try sample scam`, `Try genuine offer`, `Clear`).
  - Styled **PDF Dropzone** (`Drag & drop PDF or click to browse · max 5 MB`) with explicit **extracting / OCR progress indicator** (`isExtracting` state) when `pdfjs-dist` / `tesseract.js` runs.
  - Textarea with live character meter (`0 / 20,000`).
  - Optional **Domain Evidence** 2-column glass inputs (`Sender email`, `Company website`) with subtle helper text (`Only domain name is checked for MX & registration age`).
  - Primary **Analyze Offer** button with loading spinner state.

### D. Report View (`src/components/CheckTool.tsx` — Report State)
- **Top Risk HUD:** Glassmorphic summary bar with animated risk score (`0–100`), risk level badge (`High` / `Medium` / `Low`), warning count, and `← New Check` action.
- **3D Evidence Stage:** Glassmorphic framed `Check3D` (`Scene3D`) with subtle corner HUD labels showing active signal count.
- **Interactive 2-Column Evidence Grid:**
  - Left: **Offer Text** with highlighted/scrollable active quote when an evidence card is selected or hovered.
  - Right: **Evidence Cards** (rule ID, weight badge, exact `&ldquo;...&rdquo;` quote, explanation, recommended action) + **Classifier Second Opinion** card (probability bar + top phrases).
- **Domain & Transparency Row:** 2-column glass cards for **Domain Checks** (`MX` and `Registration Age` status pills showing `checked` vs `unknown`) and **Not Checked** (honest scope list).
- **Action Drafts Card:** Segmented glass tabs (`Complaint draft` | `Verification message`), editable textarea, **Copy** button with 2-second `"Copied ✓"` feedback, and **Print / Save PDF** button.

---

## 5. Essential Claude Code Skills & Open-Source Testing Stack

### Skills to Install Across Claude Code Accounts
- **Already on PC (`~/.claude/skills/`):** `context7`, `graphify`, `clean-user-facing-text`, `remove-ai-marks`, `identity-eraser`, `ponytail`, `learned`.
- **Add from Open-Source Skill Directories (`ComposioHQ/awesome-claude-skills`, `zhuyansen/awesome-claude-design-skills`, `VoltAgent/claude-code-skills`):**
  - `frontend-design` — enforces intentional minimalist/glassmorphic design direction before coding.
  - `UI/UX Pro Max` / `Taste Skill` — layout hierarchy, spacing, color contrast, anti-generic UI.
  - `Senior Frontend / Impeccable` — responsiveness (360px–1440px) & accessibility checks.
  - `playwright-cli` skill (`npm install -g @playwright/cli@latest && playwright-cli install --skills`).

### Open-Source Testing Agents (Run After UI Freeze)
1. **Playwright Native Test Agents:** `npx playwright init-agents --loop=claude` (Planner, Generator, Healer).
2. **Playwright MCP:** `@playwright/mcp@latest` for deterministic accessibility-snapshot browser verification.
3. **`bug0inc/qa-agent` (GitHub):** Open-source Playwright AI regression + self-healing suite.
4. **`totigm/humanjs` (GitHub):** Humanized Playwright actions for clean demo video dry-runs.

---

## 6. Single-Prompt Command for Claude Code

Use this exact prompt when running Claude Code on any account:

> Read `MASTER_SPEC.md` and `CLAUDE.md` (if present). Upgrade the entire OfferProof project (`/`, `/check`, report view, shared navbar, fonts, glassmorphic minimalist design system, 3D framing, and PDF/OCR loading UX) to match `MASTER_SPEC.md` without changing core scoring/engine logic or breaking existing E2E selectors/contracts. Follow all repo rules (no `any`, no `eslint-disable`, no config changes, do not touch private docs or `tests/holdout`). Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `npm run e2e` until all pass with 0 errors and 0 warnings, and verify `/` and `/check` (including a generated report) in Playwright with 0 console errors. Do not commit or push.
