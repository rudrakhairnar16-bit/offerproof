"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#f5efe6] text-stone-900 flex items-center justify-center px-4">
      <div className="max-w-lg w-full mercury-card rounded-2xl p-8 space-y-4">
        <div className="text-xs font-mono uppercase tracking-widest text-red-700">
          Unexpected Error
        </div>
        <h1 className="font-display text-2xl font-medium tracking-tight text-stone-900">
          Something went wrong while rendering.
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          {error.message || "An unexpected client error occurred. Your offer text is not uploaded."}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full bg-[#5266eb] hover:bg-[#4355d6] text-white text-sm font-medium transition"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-full bg-[#ede4d8] hover:bg-[#e3d7c6] text-stone-800 text-sm font-medium transition"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
