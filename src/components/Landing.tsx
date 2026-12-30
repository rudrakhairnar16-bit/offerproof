"use client";

import Link from "next/link";
import { useEffect } from "react";
import { SCAM_SAMPLE } from "@/lib/samples";
import { analyzeOffer } from "@/lib/analysis";
import type { Signal } from "@/engine/signals";

const SCENES = [
  {
    k: "arrive",
    title: "You got the internship.",
    sub: "The offer looks real. The company name sounds right. The stipend is generous.",
  },
  {
    k: "fee",
    title: "Then it asks for Rs 1,999.",
    sub: "A refundable registration fee, a deposit, a kit charge. Genuine employers do not charge to join.",
  },
  {
    k: "scan",
    title: "OfferProof reads every line.",
    sub: "Rules quote the exact words. A small trained classifier gives a second opinion.",
  },
  {
    k: "flags",
    title: "The red flags lift out.",
    sub: "Each one carries the exact quote, why it matters, and what to do next.",
  },
  {
    k: "domain",
    title: "Domain evidence assembles.",
    sub: "Mail server, registration age, website. Unknown when it cannot tell — never guessed.",
  },
  {
    k: "verdict",
    title: "Verdict, draft, next step.",
    sub: "A scored risk level, a complaint draft, and a verification message you can send.",
  },
];

export default function Landing() {
  const report = analyzeOffer(SCAM_SAMPLE);
  const signals = report.signals.filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i).slice(0, 5);
  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced) return;
    let ctx: { revert?: () => void } | null = null;
    import("gsap").then(({ default: gsap }) => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          });
          const panels = document.querySelectorAll<HTMLElement>("[data-scene]");
          panels.forEach((el) => {
            gsap.fromTo(
              el,
              { opacity: 0.3, y: 40 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 80%", end: "top 40%", scrub: true },
              },
            );
          });
          // hero scan light pulse
          const light = document.querySelector<HTMLElement>("[data-scan]");
          if (light) {
            gsap.to(light, {
              top: "100%",
              repeat: -1,
              duration: 2.2,
              ease: "none",
            });
          }
        });
      });
    });
    return () => ctx?.revert?.();
  }, [reduced]);

  return (
    <div className="relative bg-[#05070d] text-white min-h-screen overflow-x-hidden selection:bg-blue-500/30">
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-5 md:px-10 py-4 backdrop-blur-md bg-black/40 border-b border-white/5">
        <span className="font-bold tracking-tight text-lg">OfferProof</span>
        <div className="flex gap-2">
          <Link href="/check" className="px-3 py-1.5 rounded-full text-sm bg-white/8 hover:bg-white/15 transition">
            Skip to check
          </Link>
          <Link href="/check" className="px-4 py-1.5 rounded-full text-sm bg-blue-600 hover:bg-blue-500 transition font-semibold">
            Check your offer
          </Link>
        </div>
      </header>

      {/* Hero: offer letter under a scanning light (CSS, WebGL-free) */}
      <section data-hero className="relative min-h-[90vh] flex flex-col items-center justify-center px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[900px] bg-blue-600/10 rounded-full blur-[120px]" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-blue-400/20 rounded-full blur-[80px] animate-pulse" />
        </div>

        <div className="relative z-10 w-full max-w-3xl">
          {/* paper sheet */}
          <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#0b1020]/80 p-8 md:p-16 shadow-2xl backdrop-blur-sm overflow-hidden">
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/5 via-transparent to-transparent" />
            <div className="flex items-center gap-3 mb-6">
              <div className="w-2 h-10 rounded bg-blue-500" />
              <h2 className="text-xl font-bold tracking-tight">Internship Offer Letter</h2>
              <span className="ml-auto text-xs text-blue-400/70">CONFIDENTIAL</span>
            </div>
            <div className="space-y-3 text-sm leading-relaxed">
              <p className="text-white/90">Dear Candidate,</p>
              <p className="text-white/90">
                We are pleased to offer you a role at <span className="text-blue-400">TechNova Solutions</span>. Stipend: <span className="text-red-400">Rs 45,000/month</span>. No interview required.
              </p>
              <p className="text-red-400 font-semibold">
                To confirm your seat, pay a refundable registration fee of Rs 1,999.
              </p>
              <p className="text-white/70">
                Share the OTP sent to your mobile. Contact us only on WhatsApp / Telegram. Offer expires in 24 hours.
              </p>
            </div>
            {/* scanning light */}
            <div data-scan className="absolute left-0 right-0 h-[3px] bg-blue-400 top-[-3px] shadow-[0_0_20px_rgba(59,130,246,0.8)] rounded-full z-20" />
            <div className="absolute inset-0 -z-10 pointer-events-none" />
          </div>

          <div className="mt-10 md:mt-16 text-center md:text-left">
            <span className="text-xs tracking-[0.35em] text-blue-300/80 uppercase mb-3 block">
              Cinematic scroll story
            </span>
            <h1 className="text-4xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6 drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)]">
              Spot the offer scams<br />
              before they spot you.
            </h1>
            <p className="text-lg text-white/70 leading-relaxed max-w-xl">
              OfferProof reads an internship or job offer, quotes the exact lines that matter, and
              drafts your next step — all on your device.
            </p>
          </div>
        </div>
      </section>

      {/* Scroll story panels */}
      <div className="relative z-10">
        {SCENES.map((scene, i) => (
          <section
            key={scene.k}
            data-scene
            className="min-h-screen flex items-center px-6 md:px-16 py-24"
          >
            <div className={`w-full max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center ${i % 2 === 1 ? "md:[direction:rtl]" : ""}`}>
              <div className="md:[direction:ltr]">
                <div className="text-xs tracking-[0.3em] text-blue-300/80 uppercase mb-3">
                  Scene {i + 1} of {SCENES.length}
                </div>
                <h2 className="text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight mb-5 drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)]">
                  {scene.title}
                </h2>
                <p className="text-lg text-white/70 leading-relaxed">{scene.sub}</p>
                {scene.k === "verdict" && (
                  <div className="mt-10">
                    <Link href="/check" className="inline-block px-7 py-3 rounded-full bg-blue-600 hover:bg-blue-500 font-semibold transition shadow-[0_8px_40px_rgba(59,130,246,0.5)]">
                      Check your offer →
                    </Link>
                  </div>
                )}
              </div>
              <div className="md:[direction:ltr]">
                <SceneVisual k={scene.k} signals={signals} report={report} />
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2" aria-hidden="true">
        {SCENES.map((_, i) => (
          <span
            key={i}
            className="h-1.5 rounded-full transition-all w-1.5 bg-white/30"
          />
        ))}
      </div>
    </div>
  );
}

function SceneVisual({ k, signals, report }: { k: string; signals: Signal[]; report: { level: string; score: number; signals: Signal[] } }) {
  if (k === "arrive") {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.8)]" />
          <span className="text-sm text-white/70">Inbox — 09:41</span>
        </div>
        <div className="text-lg font-semibold mb-1">You&apos;ve been selected!</div>
        <div className="text-sm text-white/60">Internship · Stipend ₹45,000/month · No interview</div>
      </div>
    );
  }
  if (k === "fee") {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 backdrop-blur-sm shadow-[0_0_60px_rgba(239,68,68,0.15)]">
        <div className="text-xs uppercase tracking-widest text-red-300/80 mb-3">The line that matters</div>
        <div className="text-2xl font-bold text-red-200 mb-2">₹1,999 registration fee</div>
        <div className="text-sm text-white/70">&ldquo;To confirm your seat, pay a refundable fee to our UPI ID…&rdquo;</div>
        <div className="mt-4 text-xs text-red-300/80">Genuine employers do not charge to join.</div>
      </div>
    );
  }
  if (k === "scan") {
    return (
      <div className="relative rounded-2xl border border-white/10 bg-[#0b1020]/80 p-6 overflow-hidden">
        <div className="space-y-3">
          {[80, 60, 92, 70, 55, 88].map((w, i) => (
            <div key={i} className="h-2 rounded bg-white/10" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="absolute left-0 right-0 top-0 h-[3px] bg-blue-400 shadow-[0_0_18px_rgba(59,130,246,0.9)] animate-scan" />
        <div className="mt-5 text-xs text-blue-300/80">Scanning 14 signals…</div>
      </div>
    );
  }
  if (k === "flags") {
    return (
      <div className="space-y-3 text-sm">
        {signals.length === 0 && <div className="text-white/50">No flags on this one.</div>}
        {signals.map((s) => (
          <div key={s.id} className="border border-red-500/20 bg-red-500/10 rounded-xl px-4 py-3 backdrop-blur-sm flex items-start gap-3">
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-red-400 mt-1.5" />
            <div>
              <span className="font-semibold text-red-300">{s.label}</span>{" "}
              <span className="text-white/60">+{s.weight}</span>
              <div className="italic text-white/80">&ldquo;{s.quote.slice(0, 60)}…&rdquo;</div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (k === "domain") {
    return (
      <div className="space-y-3 text-sm">
        {["MX record", "Registration age", "Official website"].map((l) => (
          <div key={l} className="border border-blue-500/20 bg-blue-500/10 rounded-xl px-4 py-3 backdrop-blur-sm flex items-start gap-3">
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-400 mt-1.5" />
            <span className="text-white/80">{l} — checked on your device, unknown when missing</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <div className="text-xs uppercase tracking-widest text-white/50 mb-2">Verdict</div>
      <div className="text-3xl font-bold text-red-300 mb-2">{report.level} risk</div>
      <div className="text-sm text-white/70 mb-4">Score {report.score}/100 · {report.signals.length} warning signs</div>
      <div className="text-xs text-white/50">Complaint draft + verification message ready to send.</div>
    </div>
  );
}
