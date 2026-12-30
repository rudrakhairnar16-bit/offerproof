"use client";
import { useState } from "react";
import Link from "next/link";
import { analyzeOffer, type Report } from "@/lib/analysis";
import { SCAM_SAMPLE, GENUINE_SAMPLE } from "@/lib/samples";
import type { DomainMeta } from "@/engine/signals";

async function extractPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((it) => (typeof (it as { str?: unknown }).str === "string" ? (it as { str: string }).str : "")).join(" ");
    out += text + "\n";
    if (text.trim().length < 40 && typeof document !== "undefined") {
      try {
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker("eng");
        const { data } = await worker.recognize(canvas.toDataURL("image/png"));
        await worker.terminate();
        out += (data.text || "") + "\n";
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
  const [error, setError] = useState("");
  const [draftTab, setDraftTab] = useState<"complaint" | "verify">("complaint");
  const [draftText, setDraftText] = useState("");

  async function analyze() {
    setError("");
    if (text.trim().length < 1 || text.length > 20000) { setError("Paste between 1 and 20,000 characters."); return; }
    setLoading(true);
    try {
      let meta: DomainMeta = {};
      const sd = sender.trim() ? sender.trim().split("@").pop() || sender.trim() : "";
      const web = website.trim().replace(/^https?:\/\//, "").split("/")[0];
      if (sd || web) {
        try {
          const res = await fetch("/api/domain-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senderDomain: sd || undefined, website: web || undefined }) });
          if (res.ok) {
            const data = await res.json();
            const check = (data.checks || [])[0];
            if (check) meta = { senderDomain: sd || null, website: web || null, mx: check.mx, registeredAt: check.registeredAt, ageDays: check.ageDays };
          }
        } catch {
          meta = { senderDomain: sd || null, website: web || null, mx: "unknown" };
        }
      }
      const r = analyzeOffer(text, meta);
      setReport(r);
      setDraftText(r.drafts.complaint);
      setDraftTab("complaint");
    } finally {
      setLoading(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setError("File must be 5 MB or smaller."); return; }
    if (f.type === "application/pdf") {
      const t = await extractPdf(f);
      setText(t.slice(0, 20000));
    } else {
      setError("Only PDF is supported in this build. Paste text or a PDF.");
    }
  }

  function copyDraft() {
    navigator.clipboard?.writeText(draftText).catch(() => {});
  }

  const color = (l: string) => l === "High" ? "text-red-300 bg-red-900/40" : l === "Medium" ? "text-amber-300 bg-amber-900/40" : "text-green-300 bg-green-900/40";

  if (report) {
    return (
      <main className="max-w-5xl mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <LinkLikeBack />
          <span className="text-xs text-white/50">OfferProof</span>
        </div>
        <div className={`rounded p-4 ${color(report.level)}`}>
          <div className="text-2xl font-bold">{report.level} risk</div>
          <div className="text-sm">Score {report.score}/100 · {report.signals.length} warning signs</div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-white/10 rounded p-3 bg-white/5">
            <h2 className="font-bold mb-2">Offer text</h2>
            <pre className="whitespace-pre-wrap text-sm">{text}</pre>
          </div>
          <div className="space-y-2">
            <h2 className="font-bold">Evidence</h2>
            {report.signals.length === 0 && <p className="text-sm">No warning signs detected. Still verify the company.</p>}
            {report.signals.map((s, i) => (
              <div key={i} className="border border-white/10 rounded p-2 bg-white/5">
                <div className="text-xs font-semibold text-red-300">{s.id} (+{s.weight})</div>
                <div className="text-sm italic">&ldquo;{s.quote}&rdquo;</div>
                <div className="text-xs text-white/60">{s.explanation}</div>
                <div className="text-xs text-white/80 mt-1">→ {s.action}</div>
              </div>
            ))}
            <div className="text-xs text-white/60">
              Model estimate: {(report.model.probability * 100).toFixed(0)}% scam-like (capped at Medium). Top phrases: {report.model.topFeatures.join(", ") || "—"}
            </div>
          </div>
        </div>
        <div className="border border-white/10 rounded p-3 bg-white/5">
          <h2 className="font-bold mb-1">Domain checks</h2>
          {report.notChecked.filter((n) => n.toLowerCase().includes("domain")).map((n, i) => <div key={i} className="text-sm text-white/60">{n}</div>)}
          <div className="text-sm">MX: {report.notChecked.includes("Domain MX status unknown") ? "unknown" : "checked"} · age: {report.notChecked.includes("Domain registration age unknown") ? "unknown" : "checked"}</div>
        </div>
        <div className="border border-white/10 rounded p-3 bg-white/5">
          <h2 className="font-bold mb-1">Not checked</h2>
          <ul className="text-sm list-disc pl-5">{report.notChecked.map((n, i) => <li key={i}>{n}</li>)}</ul>
        </div>
        <div className="border border-white/10 rounded p-3 bg-white/5">
          <div className="flex gap-2 mb-2 flex-wrap">
            <button onClick={() => { setDraftTab("complaint"); setDraftText(report.drafts.complaint); }} className={`px-3 py-1 rounded ${draftTab === "complaint" ? "bg-blue-600 text-white" : "bg-white/10"}`}>Complaint draft</button>
            <button onClick={() => { setDraftTab("verify"); setDraftText(report.drafts.verification); }} className={`px-3 py-1 rounded ${draftTab === "verify" ? "bg-blue-600 text-white" : "bg-white/10"}`}>Verification message</button>
            <button onClick={copyDraft} className="px-3 py-1 rounded bg-white/10">Copy</button>
            <button onClick={() => window.print()} className="px-3 py-1 rounded bg-white/10">Print</button>
            <button onClick={() => setReport(null)} className="px-3 py-1 rounded bg-white/10">← New check</button>
          </div>
          <textarea className="w-full h-64 border border-white/10 rounded p-2 text-sm bg-black/30" value={draftText} onChange={(e) => setDraftText(e.target.value)} />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold">OfferProof</h1>
      <p className="text-white/60">Check an internship or job offer before you pay. Analysis runs on your device.</p>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setText(SCAM_SAMPLE)} className="px-3 py-2 rounded bg-red-900/40 text-red-200 text-sm">Try a sample scam</button>
        <button onClick={() => setText(GENUINE_SAMPLE)} className="px-3 py-2 rounded bg-green-900/40 text-green-200 text-sm">Try a genuine offer</button>
      </div>
      <textarea className="w-full h-48 border border-white/10 rounded p-2 bg-white/5" placeholder="Paste the offer text here (1 to 20,000 characters)…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="text-xs text-white/50">{text.length}/20000</div>
      <div className="flex gap-2 items-center">
        <input type="file" accept="application/pdf" onChange={onFile} />
      </div>
      <div className="grid md:grid-cols-2 gap-2">
        <input className="border border-white/10 rounded p-2 bg-white/5" placeholder="Sender email (optional)" value={sender} onChange={(e) => setSender(e.target.value)} />
        <input className="border border-white/10 rounded p-2 bg-white/5" placeholder="Company website (optional)" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {error && <div className="text-red-300 text-sm">{error}</div>}
      <button onClick={analyze} disabled={loading} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">
        {loading ? "Analyzing…" : "Analyze offer"}
      </button>
      <section className="pt-8 border-t border-white/10">
        <h2 className="text-xl font-bold mb-2">How it works</h2>
        <p className="text-sm text-white/60">Rules quote the exact lines; a small trained classifier gives a second opinion; domain checks add evidence and say &quot;unknown&quot; when they cannot tell. Nothing is declared safe.</p>
      </section>
    </main>
  );
}

function LinkLikeBack() {
  return <Link href="/" className="text-sm underline text-white/70 hover:text-white">← Landing</Link>;
}
