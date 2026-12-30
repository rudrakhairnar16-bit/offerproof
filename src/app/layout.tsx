import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OfferProof",
  description: "Check an internship offer before you pay.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}