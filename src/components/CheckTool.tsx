"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import Navbar from "./Navbar";
import { analyzeOffer, type Report } from "@/lib/analysis";
import { SCAM_SAMPLE, GENUINE_SAMPLE } from "@/lib/samples";
import type { DomainMeta } from "@/engine/signals";

const Check3D = dynamic(() => import("./Scene3D").then((mod) => mod.default), {
  ssr: false,
  loading: () => null,
});

type HistoryItem = {
  id: string;
  snippet: string;
  level: string;
  score: number;
  text: string;
  createdAt: string;
};

const HISTORY_KEY = "offerproof_recent_checks_v1";

function loadHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

async function extractPdf(
  file: File,
  onStatus?: (status: string) => void,
): Promise<string> {
  onStatus?.("Reading PDF text layer…");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ("str" in it ? it.str : ""))
      .join(" ");
    out += text + "\n";
    if (text.trim().length < 40 && typeof document !== "undefined") {
      try {
        onStatus?.(`Running OCR on page ${i} of ${doc.numPages}…`);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker("eng");
        const { data: ocrData } = await worker.recognize(
          canvas.toDataURL("image/png"),
        );
        await worker.terminate();
        out += (ocrData.text || "") + "\n";
      } catch {
        // OCR unavailable; keep any text layer that exists.
      }
    }
  }
  return out;
}

export default function CheckTool() {
  const [text, setText] = useState("");
  const [sender, setSender] = useState("");
  const [website, setWebsite] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [extractStatus, setExtractStatus] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [error, setError] = useState("");
  const [draftTab, setDraftTab] = useState<"complaint" | "verify">("complaint");
  const [draftText, setDraftText] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const progress = useRef<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sample = new URLSearchParams(window.location.search).get("sample");
    queueMicrotask(() => {
      setHistory(loadHistory());
      if (sample === "scam") setText(SCAM_SAMPLE);
      if (sample === "genuine") setText(GENUINE_SAMPLE);
    });
  }, []);

  function saveToHistory(offerText: string, r: Report) {
    if (typeof window === "undefined") return;
    const item: HistoryItem = {
      id: `${Date.now()}`,
      snippet: offerText.replace(/\s+/g, " ").trim().slice(0, 68),
      level: r.level,
      score: r.score,
      text: offerText,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const next = [item, ...history.filter((h) => h.text !== offerText)].slice(0, 5);
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }

  async function analyze() {
    setError("");
    if (text.trim().length < 1 || text.length > 20000) {
      setError("Paste between 1 and 20,000 characters.");
      return;
    }
    setLoading(true);
    try {
      let meta: DomainMeta = {};
      const sd = sender.trim()
        ? sender.trim().split("@").pop() || sender.trim()
        : "";
      const web = website.trim().replace(/^https?:\/\//, "").split("/")[0];
      if (sd || web) {
        try {
          const res = await fetch("/api/domain-check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              senderDomain: sd || undefined,
              website: web || undefined,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            const check = (data.checks || [])[0];
            if (check) {
              meta = {
                senderDomain: sd || null,
                website: web || null,
                mx: check.mx,
                registeredAt: check.registeredAt,
                ageDays: check.ageDays,
              };
            }
          }
        } catch {
          meta = { senderDomain: sd || null, website: web || null, mx: "unknown" };
        }
      }
      const r = analyzeOffer(text, meta);
      setReport(r);
      setDraftText(r.drafts.complaint);
      setDraftTab("complaint");
      setActiveQuote(r.signals[0]?.quote ?? null);
      saveToHistory(text, r);
    } finally {
      setLoading(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (f.size > 5 * 1024 * 1024) {
      setError("File must be 5 MB or smaller.");
      return;
    }
    if (f.type === "application/pdf") {
      setFileName(f.name);
      setExtractStatus("Opening PDF…");
      try {
        const t = await extractPdf(f, setExtractStatus);
        setText(t.slice(0, 20000));
      } finally {
        setExtractStatus("");
      }
    } else {
      setError("Only PDF is supported in this build. Paste text or a PDF.");
    }
  }

  function copyDraft() {
    navigator.clipboard
      ?.writeText(draftText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  const levelStyles: Record<string, string> = {
    High: "text-red-700 bg-red-50 border-red-200",
    Medium: "text-amber-700 bg-amber-50 border-amber-200",
    Low: "text-emerald-700 bg-emerald-50 border-emerald-200",
  };

  if (report) {
    const mxUnknown = report.notChecked.includes("Domain MX status unknown");
    const ageUnknown = report.notChecked.includes("Domain registration age unknown");

    return (
      <div className="min-h-screen bg-[#f5efe6] text-stone-900 print:bg-white print:text-black">
        <div className="print:hidden">
          <Navbar />
        </div>

        {/* Dedicated Clean 1-Page Print Summary */}
        <section className="hidden print:block max-w-3xl mx-auto space-y-5 text-black">
          <div className="flex items-baseline justify-between border-b border-black/20 pb-3">
            <div>
              <h1 className="text-2xl font-bold">OfferProof Verification Summary</h1>
              <p className="text-xs text-neutral-600">
                Local-first offer check · Nothing is declared safe
              </p>
            </div>
            <div className="text-right text-xs font-mono">
              <div>{new Date().toLocaleDateString()}</div>
              <div>Score: {report.score}/100</div>
            </div>
          </div>

          <div className="border border-black/20 rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-lg font-bold">Risk Level: {report.level}</div>
              <div className="text-xs text-neutral-700">
                {report.signals.length} warning signs · Classifier {(report.model.probability * 100).toFixed(0)}% scam-like (capped at Medium)
              </div>
            </div>
            <div className="text-xs font-mono text-right">
              <div>MX: {mxUnknown ? "unknown" : "checked"}</div>
              <div>Domain age: {ageUnknown ? "unknown" : "checked"}</div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2">Key Evidence</h2>
            {report.signals.length === 0 ? (
              <p className="text-xs text-neutral-700">
                No warning signs triggered. Independently verify the company domain and official portal.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {report.signals.slice(0, 5).map((s, i) => (
                  <li key={i} className="border-b border-black/10 pb-1.5">
                    <div className="font-semibold">
                      {s.label} (+{s.weight})
                    </div>
                    <div className="italic text-neutral-800">&ldquo;{s.quote}&rdquo;</div>
                    <div className="text-neutral-600">Next step: {s.action}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-black/20 pt-3 text-xs space-y-1">
            <div className="font-bold">Official Action &amp; Helplines (India)</div>
            <p>
              Do not pay any registration, kit, or training fee (AICTE/NCS mandate genuine
              internships are 100% free). If money was paid, call Cyber Helpline 1930 immediately
              and file at cybercrime.gov.in while preserving chat and UPI screenshots.
            </p>
          </div>
        </section>

        <main className="print:hidden max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Risk HUD */}
          <section className="mercury-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`px-4 py-2.5 rounded-xl border ${levelStyles[report.level] || "text-stone-700 border-[#d8cbb8]"}`}
              >
                <div className="font-display text-2xl sm:text-3xl font-medium tracking-tight leading-none">
                  {report.level} risk
                </div>
                <div className="text-xs font-mono tabular-nums mt-1.5 opacity-90">
                  Score {report.score}/100 · {report.signals.length} warning signs
                </div>
              </div>
              <div className="hidden sm:block text-xs text-stone-600 max-w-xs leading-relaxed">
                Nothing is declared safe. Verify company details independently before paying or
                sharing OTPs.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-full bg-[#faf6f0] border border-[#d8cbb8] hover:border-[#bcae9b] text-xs sm:text-sm text-stone-700 font-medium transition"
              >
                Print summary
              </button>
              <button
                onClick={() => {
                  setReport(null);
                  setActiveQuote(null);
                }}
                className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm text-white font-medium transition"
              >
                ← New check
              </button>
            </div>
          </section>

          {/* 3D Signal Stage */}
          <section className="mercury-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 mb-2 px-1">
              <span>INTERACTIVE 3D SIGNAL VIEW</span>
              <span className="text-blue-700">{report.signals.length} detected signals</span>
            </div>
            <div className="relative h-64 md:h-80 rounded-xl bg-[#ede4d8] subtle-grid border border-[#d8cbb8]/80 overflow-hidden">
              <Check3D progress={progress} signals={report.signals} />
            </div>
          </section>

          {/* Golden Hour Cyber Helpline Card for Medium/High */}
          {report.level !== "Low" && (
            <section className="rounded-2xl border border-red-200 bg-red-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-mono uppercase tracking-wider text-red-700 font-semibold">
                  Immediate Protection Protocol (India)
                </div>
                <p className="text-sm text-slate-800">
                  Do not pay any registration, kit, or training fee (AICTE/NCS mandate genuine
                  internships are 100% free). If you already paid, call{" "}
                  <strong className="font-mono">1930</strong> immediately and file at{" "}
                  <strong className="font-mono">cybercrime.gov.in</strong> without deleting chats.
                </p>
              </div>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-red-700 hover:bg-red-800 text-white text-xs font-semibold transition"
              >
                cybercrime.gov.in ↗
              </a>
            </section>
          )}

          {/* Evidence Grid */}
          <section className="grid lg:grid-cols-2 gap-6">
            <div className="mercury-card rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-bold text-lg text-stone-900">Offer text</h2>
                {activeQuote && (
                  <span className="text-[11px] font-mono text-blue-700">
                    Highlighting selected quote
                  </span>
                )}
              </div>
              <div className="rounded-xl bg-[#ede4d8] border border-[#d8cbb8]/80 p-4 max-h-[420px] overflow-y-auto">
                <HighlightedOffer text={text} quote={activeQuote} />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display font-bold text-lg text-stone-900">
                Evidence ({report.signals.length})
              </h2>
              {report.signals.length === 0 && (
                <div className="mercury-card rounded-2xl p-4 text-sm text-stone-700">
                  No warning signs detected. Still verify the company independently.
                </div>
              )}
              {report.signals.map((s, i) => {
                const isSelected = activeQuote === s.quote;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveQuote(s.quote)}
                    className={`w-full text-left rounded-2xl p-4 transition border ${
                      isSelected
                        ? "bg-red-50/80 border-red-300 shadow-sm"
                        : "mercury-card-interactive"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono font-semibold text-red-700">
                        {s.id}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        +{s.weight}
                      </span>
                    </div>
                    <div className="text-sm italic text-stone-900 mb-1">
                      &ldquo;{s.quote}&rdquo;
                    </div>
                    <div className="text-xs text-stone-600">{s.explanation}</div>
                    <div className="text-xs text-blue-700 font-medium mt-1.5">→ {s.action}</div>
                  </button>
                );
              })}

              <div className="mercury-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-700 font-medium">
                    Classifier second opinion (capped at Medium)
                  </span>
                  <span className="font-mono text-blue-700 font-semibold">
                    {(report.model.probability * 100).toFixed(0)}% scam-like
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#ede4d8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-700"
                    style={{ width: `${Math.min(100, Math.round(report.model.probability * 100))}%` }}
                  />
                </div>
                <div className="text-xs text-stone-500">
                  Top phrases: {report.model.topFeatures.join(", ") || "—"}
                </div>
              </div>
            </div>
          </section>

          {/* Domain & Not Checked */}
          <section className="grid md:grid-cols-2 gap-6">
            <div className="mercury-card rounded-2xl p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-stone-900">Domain checks</h2>
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-full border border-[#d8cbb8] bg-[#ede4d8] text-stone-700">
                  MX: {mxUnknown ? "unknown" : "checked"}
                </span>
                <span className="px-3 py-1 rounded-full border border-[#d8cbb8] bg-[#ede4d8] text-stone-700">
                  Age: {ageUnknown ? "unknown" : "checked"}
                </span>
              </div>
              <div className="space-y-1">
                {report.notChecked
                  .filter((n) => n.toLowerCase().includes("domain"))
                  .map((n, i) => (
                    <div key={i} className="text-xs text-stone-600">
                      {n}
                    </div>
                  ))}
              </div>
            </div>

            <div className="mercury-card rounded-2xl p-5 space-y-2">
              <h2 className="font-display font-bold text-base text-stone-900">Not checked</h2>
              <ul className="text-xs text-stone-600 space-y-1 list-disc pl-4">
                {report.notChecked.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Action Drafts */}
          <section className="mercury-card rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1 bg-[#ede4d8] p-1 rounded-full">
                {(
                  [
                    { key: "complaint", label: "Complaint draft", text: report.drafts.complaint },
                    { key: "verify", label: "Verification message", text: report.drafts.verification },
                  ] as const
                ).map((t) => {
                  const active = draftTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => {
                        setDraftTab(t.key);
                        setDraftText(t.text);
                      }}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                        active ? "text-stone-900" : "text-stone-500 hover:text-slate-800"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="draft-tab-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#faf6f0] border border-[#d8cbb8]/80"
                        />
                      )}
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyDraft}
                  className="px-3.5 py-1.5 rounded-full bg-[#faf6f0] border border-[#d8cbb8] hover:border-[#bcae9b] text-xs sm:text-sm text-stone-700 font-medium transition"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-full bg-[#faf6f0] border border-[#d8cbb8] hover:border-[#bcae9b] text-xs sm:text-sm text-stone-700 font-medium transition"
                >
                  Print
                </button>
              </div>
            </div>
            <textarea
              className="w-full h-64 rounded-xl border border-[#d8cbb8] bg-[#ede4d8] p-3.5 text-sm font-mono text-slate-800 focus:outline-none focus:border-blue-600"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
            />
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-stone-900">
            OfferProof
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Check an internship or job offer before you pay. Analysis runs on your device.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 mercury-card rounded-2xl p-5 sm:p-7 space-y-5">
            {/* Sample presets */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setText(SCAM_SAMPLE);
                    setError("");
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-medium transition"
                >
                  Try a sample scam
                </button>
                <button
                  onClick={() => {
                    setText(GENUINE_SAMPLE);
                    setError("");
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs sm:text-sm font-medium transition"
                >
                  Try a genuine offer
                </button>
              </div>
              {text.length > 0 && (
                <button
                  onClick={() => {
                    setText("");
                    setFileName("");
                    setError("");
                  }}
                  className="text-xs text-stone-500 hover:text-stone-900 transition"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Textarea */}
            <div className="space-y-1.5">
              <textarea
                className="w-full h-52 rounded-2xl border border-[#d8cbb8] bg-[#ede4d8] p-4 text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none focus:border-blue-600 focus:bg-[#faf6f0] transition"
                placeholder="Paste the offer text here (1 to 20,000 characters)…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div className="flex items-center justify-between text-xs font-mono text-stone-600 px-1">
                <span>Local analysis · never uploaded</span>
                <span>{text.length}/20000</span>
              </div>
            </div>

            {/* Styled PDF Dropzone */}
            <label className="block rounded-2xl border border-dashed border-[#bcae9b] bg-[#ede4d8] hover:bg-[#ede4d8]/70 hover:border-blue-500 p-4 cursor-pointer transition">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm text-stone-700">
                  <span className="font-semibold text-blue-700">Upload offer PDF</span>{" "}
                  <span className="text-stone-500">(max 5 MB · text + OCR fallback)</span>
                </div>
                {fileName && (
                  <span className="text-xs font-mono text-stone-500 truncate max-w-[200px]">
                    {fileName}
                  </span>
                )}
              </div>
              {extractStatus && (
                <div className="mt-2 text-xs font-mono text-blue-700">{extractStatus}</div>
              )}
              <input
                type="file"
                accept="application/pdf"
                onChange={onFile}
                className="sr-only"
              />
            </label>

            {/* Optional Domain Evidence */}
            <div className="space-y-2">
              <div className="text-xs text-stone-500">
                Optional domain evidence (only the domain is checked for MX &amp; registration age)
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none focus:border-blue-600 focus:bg-[#faf6f0]"
                  placeholder="Sender email (optional)"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                />
                <input
                  className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none focus:border-blue-600 focus:bg-[#faf6f0]"
                  placeholder="Company website (optional)"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={analyze}
              disabled={loading || Boolean(extractStatus)}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white font-medium text-sm disabled:opacity-50 transition"
            >
              {loading ? "Analyzing…" : "Analyze offer"}
            </button>
          </section>

          {/* Side Column: How it works + On-Device Recent Checks */}
          <aside className="lg:col-span-4 space-y-4">
            <section className="mercury-card rounded-2xl p-5 space-y-2">
              <h2 className="font-display text-base font-bold text-stone-900">How it works</h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Rules quote the exact lines; a small trained classifier gives a second opinion;
                domain checks add evidence and say &ldquo;unknown&rdquo; when they cannot tell.
                Nothing is declared safe.
              </p>
            </section>

            <section className="mercury-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-stone-900">
                  Recent local checks
                </h2>
                <span className="text-[11px] font-mono text-stone-600">On-device</span>
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-stone-500">
                  Your recent checks appear here locally in your browser.
                </p>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setText(item.text)}
                      className="w-full text-left rounded-xl border border-[#d8cbb8] bg-[#ede4d8] hover:bg-[#ede4d8] p-3 transition"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span
                          className={
                            item.level === "High"
                              ? "text-red-700 font-semibold"
                              : item.level === "Medium"
                                ? "text-amber-700 font-semibold"
                                : "text-emerald-700 font-semibold"
                          }
                        >
                          {item.level} ({item.score})
                        </span>
                        <span className="text-stone-600">{item.createdAt}</span>
                      </div>
                      <div className="text-xs text-stone-700 truncate">{item.snippet}…</div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function HighlightedOffer({ text, quote }: { text: string; quote: string | null }) {
  if (!quote || !quote.trim()) {
    return <pre className="whitespace-pre-wrap text-xs sm:text-sm text-stone-700">{text}</pre>;
  }
  const idx = text.toLowerCase().indexOf(quote.toLowerCase());
  if (idx === -1) {
    return <pre className="whitespace-pre-wrap text-xs sm:text-sm text-stone-700">{text}</pre>;
  }
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + quote.length);
  const after = text.slice(idx + quote.length);

  return (
    <pre className="whitespace-pre-wrap text-xs sm:text-sm text-stone-700">
      {before}
      <mark className="bg-red-100 text-red-900 px-1 rounded">{match}</mark>
      {after}
    </pre>
  );
}
