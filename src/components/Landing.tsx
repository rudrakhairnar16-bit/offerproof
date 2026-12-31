"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Navbar from "./Navbar";
import { SCAM_SAMPLE, GENUINE_SAMPLE } from "@/lib/samples";
import { analyzeOffer } from "@/lib/analysis";
import type { Signal } from "@/engine/signals";

const Landing3D = dynamic(() => import("./Scene3D").then((mod) => mod.default), {
  ssr: false,
  loading: () => null,
});

const WHATSAPP_TRAP_SAMPLE =
  "Congratulations! You are shortlisted for Remote Data Analyst Intern (Stipend Rs 38,000/month, no interview). Reply on WhatsApp only within 2 hours and share your mobile OTP for KYC verification.";

const HERO_PRESETS = [
  { key: "scam", label: "Fee Scam", text: SCAM_SAMPLE },
  { key: "whatsapp", label: "WhatsApp Trap", text: WHATSAPP_TRAP_SAMPLE },
  { key: "genuine", label: "Genuine Offer", text: GENUINE_SAMPLE },
] as const;

const SCENES = [
  {
    k: "arrive",
    title: "You got the internship.",
    sub: "The offer looks real. The company name sounds right. The stipend is generous.",
  },
  {
    k: "fee",
    title: "Then it asks for Rs 1,999.",
    sub: "A refundable registration fee, a deposit, a kit charge. AICTE and NCS mandate genuine internships are 100% free.",
  },
  {
    k: "scan",
    title: "OfferProof reads every line.",
    sub: "Deterministic rules quote the exact words. A trained classifier gives a second opinion.",
  },
  {
    k: "flags",
    title: "The red flags lift out.",
    sub: "Each signal carries the exact quote, risk weight, why it matters, and what to do next.",
  },
  {
    k: "domain",
    title: "Domain evidence assembles.",
    sub: "Mail server (MX), registration age, website. Marked unknown when it cannot tell — never guessed.",
  },
  {
    k: "verdict",
    title: "Verdict, 1930 action, and draft.",
    sub: "A scored risk level, complaint and verification drafts, and immediate cyber-helpline steps.",
  },
];

export default function Landing() {
  const [presetKey, setPresetKey] = useState<"scam" | "whatsapp" | "genuine">("scam");
  const [activeScene, setActiveScene] = useState<number>(0);
  const activePreset = HERO_PRESETS.find((p) => p.key === presetKey) ?? HERO_PRESETS[0];
  const livePreview = analyzeOffer(activePreset.text);
  const report = analyzeOffer(SCAM_SAMPLE);
  const signals = report.signals
    .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
    .slice(0, 5);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = useRef<number>(0);
  const shimmerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    if (panels.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = panels.indexOf(entry.target as HTMLElement);
            if (idx !== -1) {
              setActiveScene(idx);
              progress.current = idx / Math.max(panels.length - 1, 1);
            }
          }
        }
      },
      { threshold: 0.45 },
    );

    panels.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced || !shimmerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    shimmerRef.current.style.background = `radial-gradient(420px circle at ${x}px ${y}px, rgba(82, 102, 235, 0.08), transparent 65%)`;
  }

  function handleMouseLeave() {
    if (shimmerRef.current) {
      shimmerRef.current.style.background = "transparent";
    }
  }

  const badgeTone =
    livePreview.level === "High"
      ? "bg-red-50 text-red-700 border-red-200"
      : livePreview.level === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";

  return (
    <div className="relative min-h-screen bg-[#f5efe6] text-stone-900 overflow-x-hidden">
      <Navbar />

      {/* Mercury-Style Hero with Side-by-Side Tiles */}
      <section className="relative bg-[#171721] text-[#ededf3] border-b border-white/[0.08] overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 55% at 25% 20%, rgba(156, 180, 232, 0.14), transparent 70%), radial-gradient(45% 45% at 80% 35%, rgba(82, 102, 235, 0.12), transparent 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Tile: Editorial Value Prop */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-xs text-[#9cb4e8] tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Local-first · AICTE &amp; 1930 aligned
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.03em] leading-[1.06] text-[#ededf3]">
              Read the offer before you pay.
            </h1>

            <p className="text-base text-[#a1a1b5] leading-relaxed font-normal">
              OfferProof inspects internship and job offer letters on your device, quotes exact
              red-flag lines, verifies domain signals, and drafts your next step.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/check"
                className="px-6 py-3 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white font-medium text-sm transition"
              >
                Analyze an offer →
              </Link>
              <Link
                href="/signals"
                className="px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] text-sm text-[#ededf3] font-normal transition"
              >
                14 scam patterns
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/[0.08]">
              <div>
                <div className="font-display text-xl font-medium text-[#ededf3] tabular-nums">14</div>
                <div className="text-xs text-[#a1a1b5]">Forensic rules</div>
              </div>
              <div>
                <div className="font-display text-xl font-medium text-[#ededf3] tabular-nums">100%</div>
                <div className="text-xs text-[#a1a1b5]">On-device OCR</div>
              </div>
              <div>
                <div className="font-display text-xl font-medium text-[#ededf3] tabular-nums">1930</div>
                <div className="text-xs text-[#a1a1b5]">Helpline ready</div>
              </div>
            </div>
          </motion.div>

          {/* Right Tile: Warm Beige Forensic Window */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="lg:col-span-7 relative rounded-2xl bg-[#faf6f0] text-stone-900 border border-[#d8cbb8] p-5 sm:p-6 overflow-hidden"
          >
            <div ref={shimmerRef} className="pointer-events-none absolute inset-0 transition-opacity duration-300" />

            <div className="relative z-10 space-y-4">
              {/* Gliding layoutId Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2d6c6] pb-3.5">
                <div className="flex flex-wrap gap-1 bg-[#ede4d8] p-1 rounded-full">
                  {HERO_PRESETS.map((p) => {
                    const active = presetKey === p.key;
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setPresetKey(p.key)}
                        className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                          active ? "text-stone-900" : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-preset-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#faf6f0] border border-[#d8cbb8]"
                          />
                        )}
                        <span className="relative z-10">{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className={`text-xs font-mono tabular-nums px-3 py-1 rounded-full border ${badgeTone}`}>
                  {livePreview.level} risk · {livePreview.score}/100
                </span>
              </div>

              <div className="grid sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-7 space-y-2.5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={presetKey}
                      initial={reduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2.5"
                    >
                      <div className="rounded-xl bg-[#f5efe6] border border-[#e2d6c6] p-3.5 text-xs text-stone-700 leading-relaxed">
                        {activePreset.text}
                      </div>

                      {livePreview.signals.length > 0 ? (
                        <div className="space-y-2">
                          {livePreview.signals.slice(0, 2).map((sig) => (
                            <div
                              key={sig.id}
                              className="rounded-xl bg-red-50/80 border border-red-200 px-3 py-2"
                            >
                              <div className="flex items-center justify-between text-[11px] font-mono text-red-700 mb-0.5">
                                <span>{sig.label}</span>
                                <span className="tabular-nums">+{sig.weight}</span>
                              </div>
                              <div className="text-xs text-stone-700 truncate italic">
                                &ldquo;{sig.quote}&rdquo;
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-800">
                          No red-flag rules triggered. Still verify company domain independently.
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="sm:col-span-5 h-48 sm:h-52 rounded-xl bg-[#ede4d8] subtle-grid border border-[#d8cbb8] overflow-hidden relative">
                  <Landing3D progress={progress} signals={livePreview.signals} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2d6c6] text-xs">
                <span className="text-stone-500 tabular-nums">
                  {livePreview.signals.length} signals detected · Classifier{" "}
                  {(livePreview.model.probability * 100).toFixed(0)}%
                </span>
                <Link
                  href={`/check?sample=${presetKey === "genuine" ? "genuine" : "scam"}`}
                  className="font-medium text-[#5266eb] hover:text-[#4355d6]"
                >
                  Inspect full report →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Side-by-Side Sticky Walkthrough on Warm Beige Canvas */}
      <section id="scenes" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="max-w-2xl space-y-2 mb-10">
          <div className="text-xs font-mono uppercase tracking-widest text-[#5266eb]">
            Scroll Walkthrough
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-stone-900">
            Six steps from inbox to verified decision.
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Side-by-Side 2-Column Narrative Tiles */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {SCENES.map((scene, i) => {
              const isActive = activeScene === i;
              return (
                <div
                  key={scene.k}
                  data-scene
                  onClick={() => setActiveScene(i)}
                  className={`cursor-pointer rounded-2xl p-5 border transition-all duration-300 ${
                    isActive
                      ? "bg-[#faf6f0] border-stone-400"
                      : "bg-[#faf6f0]/70 border-[#d8cbb8] opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#5266eb] mb-2 tabular-nums">
                    <span>
                      STEP 0{i + 1} / 0{SCENES.length}
                    </span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#5266eb]" />}
                  </div>
                  <h3 className="font-display text-lg font-medium tracking-tight text-stone-900 mb-1.5">
                    {scene.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{scene.sub}</p>
                  {scene.k === "verdict" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href="/check"
                        className="px-4 py-2 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white font-medium text-xs transition"
                      >
                        Analyze offer →
                      </Link>
                      <Link
                        href="/methodology"
                        className="px-3.5 py-2 rounded-full bg-[#ede4d8] hover:bg-[#e3d7c6] text-stone-800 font-medium text-xs transition"
                      >
                        Methodology
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Pinned Morphing Product Frame */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="mercury-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#e2d6c6] pb-3 text-xs font-mono text-stone-500">
                <span>OFFERPROOF WORKSPACE</span>
                <span className="tabular-nums text-[#5266eb]">
                  0{activeScene + 1} · {SCENES[activeScene]?.k.toUpperCase()}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={SCENES[activeScene]?.k}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <SceneVisual
                    k={SCENES[activeScene]?.k ?? "arrive"}
                    signals={signals}
                    report={report}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Beige Footer */}
      <footer className="border-t border-[#d8cbb8] bg-[#faf6f0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
          <div>
            <span className="font-display font-medium text-stone-900">OfferProof</span> ·
            Local-first internship &amp; job offer verification. Nothing is declared safe.
          </div>
          <div className="flex gap-5">
            <Link href="/check" className="hover:text-stone-900">Analyzer</Link>
            <Link href="/signals" className="hover:text-stone-900">Scam Patterns</Link>
            <Link href="/methodology" className="hover:text-stone-900">Methodology</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SceneVisual({
  k,
  signals,
  report,
}: {
  k: string;
  signals: Signal[];
  report: { level: string; score: number; signals: Signal[] };
}) {
  if (k === "arrive") {
    return (
      <div className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] p-5 space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span className="text-xs font-mono text-emerald-800 uppercase tracking-wider">
            Inbox — 09:41
          </span>
        </div>
        <div className="text-lg font-medium text-stone-900">You&apos;ve been selected!</div>
        <div className="text-sm text-stone-600">
          Internship · Stipend Rs 45,000/month · No interview
        </div>
      </div>
    );
  }

  if (k === "fee") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50/80 p-5 space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-amber-800">
          The line that matters
        </div>
        <div className="text-2xl font-display font-medium text-red-700 tabular-nums">
          Rs 1,999 registration fee
        </div>
        <div className="text-sm text-stone-700 italic">
          &ldquo;To confirm your seat, pay a refundable fee to our UPI ID…&rdquo;
        </div>
        <div className="text-xs text-stone-600 pt-1">
          Genuine employers do not charge to join.
        </div>
      </div>
    );
  }

  if (k === "scan") {
    return (
      <div className="relative rounded-xl border border-[#d8cbb8] bg-[#ede4d8] p-5 overflow-hidden">
        <div className="space-y-3">
          {[82, 62, 94, 72, 58].map((w, i) => (
            <div key={i} className="h-2 rounded-full bg-[#d8cbb8]" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="animate-scan absolute left-0 right-0 top-0 h-[2px] bg-[#5266eb]" />
        <div className="mt-5 text-xs font-mono text-stone-600">
          Scanning 14 rules + second-opinion classifier…
        </div>
      </div>
    );
  }

  if (k === "flags") {
    return (
      <div className="space-y-2.5 text-sm">
        {signals.length === 0 && <div className="text-stone-500">No flags detected.</div>}
        {signals.slice(0, 3).map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] px-4 py-3 flex items-start gap-3"
          >
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-red-600 mt-1.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-red-700 text-xs">{s.label}</span>
                <span className="font-mono text-[11px] text-[#5266eb] tabular-nums">
                  +{s.weight}
                </span>
              </div>
              <div className="italic text-xs text-stone-600 truncate">
                &ldquo;{s.quote}&rdquo;
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (k === "domain") {
    return (
      <div className="space-y-2.5 text-sm">
        {["MX record", "Registration age", "Official website"].map((label) => (
          <div
            key={label}
            className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] px-4 py-3 flex items-center justify-between"
          >
            <span className="text-stone-800 text-xs font-medium">{label}</span>
            <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#faf6f0] border border-[#d8cbb8] text-stone-600">
              Unknown when missing
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#d8cbb8] bg-[#ede4d8] p-5 space-y-2">
      <div className="text-xs font-mono uppercase tracking-widest text-stone-500">Verdict</div>
      <div className="text-2xl font-display font-medium text-red-700">{report.level} risk</div>
      <div className="text-sm text-stone-700 tabular-nums">
        Score {report.score}/100 · {report.signals.length} warning signs
      </div>
      <div className="text-xs text-stone-600 pt-1">
        Complaint draft + 1930 cyber-helpline steps ready.
      </div>
    </div>
  );
}
