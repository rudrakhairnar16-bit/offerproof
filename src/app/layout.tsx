import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OfferProof — Verify Internship & Job Offers Before You Pay",
  description:
    "Local-first internship and job offer verification. Quotes exact red-flag lines, checks domain signals, and drafts your next step.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-[#F5EFE6] text-[#1C1917] font-sans antialiased selection:bg-[#5266eb]/15 selection:text-[#1C1917]">
        {children}
      </body>
    </html>
  );
}
