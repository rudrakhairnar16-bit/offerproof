import Link from "next/link";
import Navbar from "@/components/Navbar";

const LAYERS = [
  {
    step: "Layer 01",
    title: "Deterministic Forensic Rules",
    summary:
      "14 negation-aware regular-expression rules scan the offer text in your browser. Every triggered rule extracts the exact verbatim quote, character offsets, weight, and recommended action.",
    detail: "Handles negations (e.g. 'no registration fee' or '0 fee' is not falsely flagged).",
  },
  {
    step: "Layer 02",
    title: "Second-Opinion ML Classifier",
    summary:
      "An L2-regularized Logistic Regression model trained on scam vs. genuine offer phrasing runs locally in TypeScript and surfaces the top contributing phrases.",
    detail:
      "Capped at Medium risk by design: a statistical model alone can raise caution, never a solo High-risk accusation.",
  },
  {
    step: "Layer 03",
    title: "Live DNS MX & RDAP Domain Check",
    summary:
      "When you optionally enter a sender email or company website, only the domain name is checked for mail server (MX) records and RDAP registration age.",
    detail:
      "If DNS/RDAP is unreachable or offline, OfferProof explicitly reports 'unknown' instead of guessing.",
  },
];

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <header className="max-w-3xl space-y-3">
          <div className="text-xs font-mono uppercase tracking-widest text-[#5266eb]">
            Trust &amp; Architecture
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-stone-900">
            How OfferProof verifies offers without guessing.
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Most AI detectors are black boxes that either hallucinate safety or upload private
            documents to third-party servers. OfferProof is built around explainable evidence,
            local-first privacy, and honest uncertainty.
          </p>
        </header>

        {/* 3-Layer Pipeline */}
        <section className="grid md:grid-cols-3 gap-5">
          {LAYERS.map((layer) => (
            <article key={layer.step} className="mercury-card rounded-2xl p-6 space-y-3">
              <div className="text-xs font-mono font-semibold text-blue-700 uppercase tracking-wider">
                {layer.step}
              </div>
              <h2 className="font-display text-lg font-bold text-stone-900">{layer.title}</h2>
              <p className="text-sm text-stone-600 leading-relaxed">{layer.summary}</p>
              <div className="pt-2 border-t border-slate-100 text-xs text-stone-500">
                {layer.detail}
              </div>
            </article>
          ))}
        </section>

        {/* Privacy & Zero-Trust Guarantees */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="mercury-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-stone-900">
              100% On-Device Text, PDF &amp; OCR
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Offer text never leaves your browser. PDF text extraction (<code className="text-xs bg-[#ede4d8] px-1.5 py-0.5 rounded">pdfjs-dist</code>)
              and scanned-document OCR (<code className="text-xs bg-[#ede4d8] px-1.5 py-0.5 rounded">tesseract.js</code>)
              execute completely client-side — even when offline.
            </p>
          </div>

          <div className="mercury-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Why Nothing Is Declared &ldquo;Safe&rdquo;
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Even a Low-risk score means &ldquo;no known red-flag rules triggered&rdquo;, never a
              guarantee. Every report includes an explicit <strong>Not Checked</strong> list and
              guidance to verify via official company portals, AICTE, or I4C Helpline{" "}
              <strong className="font-mono">1930</strong>.
            </p>
          </div>
        </section>

        <section className="mercury-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">
              Ready to test an offer letter?
            </h2>
            <p className="text-sm text-stone-600">
              Paste text or upload a PDF — get an evidence-backed report in seconds.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/signals"
              className="px-4 py-2.5 rounded-full bg-[#ede4d8] hover:bg-slate-200 text-stone-700 text-sm font-medium transition"
            >
              View 14 rules
            </Link>
            <Link
              href="/check"
              className="px-5 py-2.5 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white text-sm font-medium transition"
            >
              Open Analyzer →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
