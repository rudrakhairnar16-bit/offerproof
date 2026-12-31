"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/check", label: "Analyzer" },
  { href: "/signals", label: "Scam Patterns" },
  { href: "/methodology", label: "Methodology" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
        isLanding
          ? "border-white/[0.08] bg-[#171721]/85 text-[#ededf3]"
          : "border-[#d8cbb8] bg-[#f5efe6]/85 text-stone-900"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors ${
              isLanding
                ? "bg-[#5266eb]/15 border-[#5266eb]/40 group-hover:border-[#9cb4e8]/60"
                : "bg-[#5266eb]/10 border-[#5266eb]/25 group-hover:border-[#5266eb]/50"
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-[#5266eb] rotate-45 block" />
          </span>
          <span className="font-display font-medium tracking-tight text-base">
            OfferProof
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-full text-sm transition ${
                  isLanding
                    ? active
                      ? "bg-white/[0.12] text-white font-medium"
                      : "text-[#a1a1b5] hover:text-white hover:bg-white/[0.06]"
                    : active
                      ? "bg-stone-900 text-[#faf6f0] font-medium"
                      : "text-stone-600 hover:text-stone-900 hover:bg-[#ede4d8]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/signals"
            className={`md:hidden px-3 py-1.5 rounded-full text-xs transition ${
              isLanding
                ? "text-[#a1a1b5] hover:text-white hover:bg-white/[0.06]"
                : "text-stone-600 hover:text-stone-900 hover:bg-[#ede4d8]"
            }`}
          >
            Patterns
          </Link>
          <Link
            href="/check"
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#5266eb] hover:bg-[#4355d6] text-white transition"
          >
            Analyze offer →
          </Link>
        </div>
      </div>
    </header>
  );
}
