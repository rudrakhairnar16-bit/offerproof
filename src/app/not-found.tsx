import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-24">
        <div className="mercury-card rounded-2xl p-8 sm:p-10 space-y-5">
          <div className="text-xs font-mono uppercase tracking-widest text-[#5266eb]">
            404 · Page Not Found
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-stone-900">
            This route does not exist.
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            The page you requested could not be found. Jump back to the offer analyzer, browse the
            14 scam patterns, or return to the overview.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/check"
              className="px-5 py-2.5 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white text-sm font-medium transition"
            >
              Open Analyzer →
            </Link>
            <Link
              href="/signals"
              className="px-4 py-2.5 rounded-full bg-[#ede4d8] hover:bg-[#e3d7c6] text-stone-800 text-sm font-medium transition"
            >
              Scam Patterns
            </Link>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-full bg-[#faf6f0] border border-[#d8cbb8] hover:border-stone-400 text-stone-700 text-sm font-medium transition"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
