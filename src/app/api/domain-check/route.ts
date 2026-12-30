import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import dns from "node:dns/promises";

const Schema = z.object({
  website: z.string().optional(),
  senderDomain: z.string().optional(),
}).refine((d) => d.website || d.senderDomain, { message: "at least one domain" });

const buckets = new Map<string, { count: number; reset: number }>();
function rateLimit(ip: string): boolean {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || now > b.reset) { buckets.set(ip, { count: 1, reset: now + 60000 }); return true; }
  if (b.count >= 20) return false;
  b.count++;
  return true;
}

function validHost(h: string): boolean {
  if (!h || h.length > 253) return false;
  if (h.includes(":") || h.includes("/") || h.includes("\\") || h.includes("@")) return false;
  if (h === "localhost" || h === "127.0.0.1" || h === "::1") return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return false;
  if (!/^[a-z0-9.-]+$/i.test(h)) return false;
  if (!h.includes(".")) return false;
  return true;
}

async function checkDomain(domain: string) {
  const d = domain.trim().toLowerCase().replace(/^www\./, "");
  if (!validHost(d)) {
    return { domain: d, mx: "unknown", registeredAt: null, ageDays: null };
  }
  let mx: "present" | "absent" | "unknown" = "unknown";
  try {
    const records = await Promise.race([
      dns.resolveMx(d),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000)),
    ]);
    mx = Array.isArray(records) && records.length > 0 ? "present" : "absent";
  } catch {
    try {
      await dns.resolve(d);
      mx = "absent";
    } catch {
      mx = "unknown";
    }
  }

  let registeredAt: string | null = null;
  let ageDays: number | null = null;
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(d)}`, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: { Accept: "application/rdap+json" },
    });
    clearTimeout(to);
    if (res.ok) {
      const json = await res.json();
      const ev = (json.events || []).find((e: { eventAction?: string; eventDate?: string }) => e.eventAction === "registration");
      if (ev?.eventDate) {
        registeredAt = new Date(ev.eventDate).toISOString();
        ageDays = Math.floor((Date.now() - new Date(ev.eventDate).getTime()) / 86400000);
      }
    }
  } catch {}

  return { domain: d, mx, registeredAt, ageDays };
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: { code: "RATE_LIMITED", message: "Too many requests. Try again in a minute." } }, { status: 429 });
  }
  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid JSON." } }, { status: 400 });
  }
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Provide website and/or senderDomain." } }, { status: 400 });
  }
  const domains = [parsed.data.website, parsed.data.senderDomain].filter(Boolean) as string[];
  const checks = [];
  for (const d of domains) checks.push(await checkDomain(d));
  return NextResponse.json({ checks });
}