"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { WEIGHTS } from "@/engine/signals";

type Category = "All" | "Payment" | "Channels" | "Domain" | "Pressure";

type PatternEntry = {
  id: keyof typeof WEIGHTS;
  title: string;
  category: Exclude<Category, "All">;
  example: string;
  whyItMatters: string;
  genuineBehavior: string;
};

const PATTERNS: PatternEntry[] = [
  {
    id: "fee",
    title: "Upfront Registration, Deposit, or Kit Fee",
    category: "Payment",
    example: "To confirm your seat, pay a refundable registration fee of Rs 1,999.",
    whyItMatters:
      "AICTE and National Career Service (NCS) mandate that genuine internships and jobs never charge candidates to join.",
    genuineBehavior: "Employers pay you a stipend or salary; onboarding and equipment are free.",
  },
  {
    id: "otp",
    title: "OTP, PIN, or Sensitive KYC Harvesting",
    category: "Payment",
    example: "Share the 6-digit OTP sent to your mobile for Aadhaar/bank verification.",
    whyItMatters:
      "OTPs authorize financial transfers or account takeovers; no HR team ever needs your OTP.",
    genuineBehavior: "Official onboarding happens through verified company portals after joining.",
  },
  {
    id: "upi",
    title: "Personal UPI / QR Payment Request",
    category: "Payment",
    example: "Transfer the processing charge to hr.verify@okaxis or scan the QR code.",
    whyItMatters:
      "Scammers use personal or mule UPI handles to collect irreversible instant transfers.",
    genuineBehavior: "Legitimate organizations never collect hiring fees via personal UPI handles.",
  },
  {
    id: "task",
    title: "Prepaid Task-for-Money Trap",
    category: "Payment",
    example: "Complete 3 review tasks and deposit Rs 1,000 to unlock your Rs 4,500 bonus.",
    whyItMatters:
      "Task scams pay small initial amounts to build trust, then lock larger deposits behind fake tiers.",
    genuineBehavior: "Real internships assign scoped work under a mentor with scheduled stipends.",
  },
  {
    id: "lookalike",
    title: "Lookalike / Typosquatted Domain",
    category: "Domain",
    example: "Offer sent from careers@tcs-hr-support.com instead of tcs.com.",
    whyItMatters:
      "Fraudsters register lookalike domains that mimic well-known companies to bypass quick visual checks.",
    genuineBehavior: "Verify the exact domain on the company's official careers page.",
  },
  {
    id: "newDomain",
    title: "Freshly Registered Domain",
    category: "Domain",
    example: "Domain registered 12 days ago via RDAP check.",
    whyItMatters:
      "Scam campaigns spin up disposable domains that vanish once complaints pile up.",
    genuineBehavior: "Established companies operate on long-standing corporate domains.",
  },
  {
    id: "freeEmail",
    title: "Free Webmail HR Sender",
    category: "Domain",
    example: "HR contact listed as hiring.technova2026@gmail.com.",
    whyItMatters:
      "Anyone can create a free Gmail/Yahoo address in 30 seconds with zero organizational accountability.",
    genuineBehavior: "Corporate recruiters write from their verified company domain.",
  },
  {
    id: "mismatch",
    title: "Sender vs. Website Domain Mismatch",
    category: "Domain",
    example: "Email comes from one domain while the offer links to an unrelated website.",
    whyItMatters:
      "Mismatched domains indicate borrowed templates or unverified third-party impersonators.",
    genuineBehavior: "Sender email and official careers website share the same root domain.",
  },
  {
    id: "noMx",
    title: "Missing Mail Server (No MX Record)",
    category: "Domain",
    example: "DNS lookup finds no MX records configured on the stated domain.",
    whyItMatters:
      "A domain without MX records cannot legitimately receive corporate replies.",
    genuineBehavior: "Real company domains have active MX records for email delivery.",
  },
  {
    id: "chatOnly",
    title: "WhatsApp / Telegram-Only Communication",
    category: "Channels",
    example: "Do not reply to this email. Contact HR only on WhatsApp or Telegram.",
    whyItMatters:
      "Scammers push students off traceable email onto messaging apps where accounts are disposable.",
    genuineBehavior: "Formal offers include traceable corporate email and HR contact details.",
  },
  {
    id: "noInterview",
    title: "Selected Without Any Interview",
    category: "Pressure",
    example: "You are directly shortlisted with no interview required.",
    whyItMatters:
      "Skipping technical or HR evaluation is a mass-targeting tactic to hook victims quickly.",
    genuineBehavior: "Legitimate roles include screening, assignments, or interviews.",
  },
  {
    id: "noWebsite",
    title: "No Official Website",
    category: "Channels",
    example: "Our company portal is currently offline; no website is available.",
    whyItMatters:
      "Lack of a verifiable web presence prevents students from confirming company registration.",
    genuineBehavior: "Real employers maintain an active website and verifiable CIN/registration.",
  },
  {
    id: "urgency",
    title: "Artificial 24-Hour Urgency",
    category: "Pressure",
    example: "Offer expires in 2 hours. Pay immediately or your seat goes to the next candidate.",
    whyItMatters:
      "Countdown pressure stops students from consulting mentors, parents, or placement cells.",
    genuineBehavior: "Genuine employers give reasonable time to review and sign offer letters.",
  },
  {
    id: "unrealisticPay",
    title: "Unrealistic Entry-Level Stipend",
    category: "Pressure",
    example: "Earn Rs 55,000/month working 1 hour/day from mobile with zero experience.",
    whyItMatters:
      "Inflated pay bait is designed to override skepticism before the upfront fee request arrives.",
    genuineBehavior: "Stipends align with role scope, hours, and standard market benchmarks.",
  },
];

const CATEGORIES: Category[] = ["All", "Payment", "Domain", "Channels", "Pressure"];

export default function SignalsPage() {
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");

  const filtered = PATTERNS.filter((p) => {
    const matchesCat = category === "All" || p.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.example.toLowerCase().includes(q) ||
      p.whyItMatters.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <header className="max-w-3xl space-y-3">
          <div className="text-xs font-mono uppercase tracking-widest text-[#5266eb]">
            Scam Pattern Library
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-stone-900">
            14 forensic signals OfferProof checks in every offer.
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Every rule below comes directly from OfferProof&apos;s deterministic engine with its
            live scoring weight. Notice how high-severity rules focus on money, OTPs, and domain
            spoofing.
          </p>
        </header>

        {/* Filter & Search Bar */}
        <section className="mercury-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${
                  category === c
                    ? "bg-slate-900 text-white"
                    : "bg-[#ede4d8] text-stone-700 hover:bg-slate-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="search"
            placeholder="Search patterns or quotes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full sm:w-64 rounded-full border border-[#d8cbb8] bg-[#ede4d8] px-4 py-1.5 text-sm text-stone-900 placeholder:text-stone-600 focus:outline-none focus:border-blue-600 focus:bg-[#faf6f0]"
          />
        </section>

        {/* Pattern Cards */}
        <section className="grid md:grid-cols-2 gap-5">
          {filtered.map((p) => {
            const weight = WEIGHTS[p.id] ?? 0;
            const highWeight = weight >= 30;
            return (
              <article key={p.id} className="mercury-card rounded-2xl p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                    {p.category} · {p.id}
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                      highWeight
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    +{weight} pts
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-stone-900">{p.title}</h2>

                <div className="rounded-xl bg-[#ede4d8] border border-[#d8cbb8]/80 px-3.5 py-2.5 text-xs italic text-stone-700">
                  &ldquo;{p.example}&rdquo;
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {p.whyItMatters}
                </p>

                <div className="pt-2 border-t border-slate-100 text-xs text-emerald-800">
                  <span className="font-semibold">Genuine standard:</span> {p.genuineBehavior}
                </div>
              </article>
            );
          })}
        </section>

        <section className="mercury-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">
              Have an offer letter in your inbox?
            </h2>
            <p className="text-sm text-stone-600">
              Test it locally against all 14 rules and our second-opinion classifier.
            </p>
          </div>
          <Link
            href="/check"
            className="px-5 py-2.5 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white text-sm font-medium transition"
          >
            Analyze an offer →
          </Link>
        </section>
      </main>
    </div>
  );
}
