export type Level = "Low" | "Medium" | "High";

export type DomainMeta = {
  senderDomain?: string | null;
  website?: string | null;
  mx?: "present" | "absent" | "unknown";
  registeredAt?: string | null;
  ageDays?: number | null;
};

export type Signal = {
  id: string;
  label: string;
  weight: number;
  quote: string;
  start: number;
  end: number;
  explanation: string;
  action: string;
};

export type AnalysisResult = {
  score: number;
  level: Level;
  signals: Signal[];
  model: { probability: number; level: Level; topFeatures: string[] };
  domain: { checks: { domain: string; mx: string; registeredAt: string | null; ageDays: number | null }[]; unknown: boolean };
  notChecked: string[];
};

export const WEIGHTS: Record<string, number> = {
  fee: 45, otp: 45, upi: 35, task: 30, freeEmail: 20, mismatch: 20,
  lookalike: 30, newDomain: 25, noMx: 15, noInterview: 15, urgency: 10,
  chatOnly: 15, unrealisticPay: 10, noWebsite: 15,
};

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com",
  "live.com", "protonmail.com", "proton.me", "rediffmail.com", "mail.com",
  "aol.com", "icloud.com", "ymail.com",
]);

const ACTIONS: Record<string, string> = {
  fee: "Do not pay any fee, deposit or kit charge before joining. Genuine employers do not ask for money.",
  otp: "Never share an OTP, PIN or password. End the conversation if asked.",
  upi: "Do not send money to a personal UPI or bank account for an offer.",
  task: "Task-for-money offers are a common scam. Stop and verify the company.",
  freeEmail: "A company using a free email domain is a red flag; verify through the official website.",
  mismatch: "Sender domain does not match the company website. Verify the sender.",
  lookalike: "The sender domain looks like a known company but is not it. Verify carefully.",
  newDomain: "This domain was registered recently. Treat with caution and verify.",
  noMx: "No mail server is configured for this domain.",
  noInterview: "Being selected without an interview is a red flag.",
  urgency: "Urgency is used to stop you from checking. Slow down and verify.",
  chatOnly: "Contact only on chat apps is a red flag.",
  noWebsite: "The offer says there is no official website, which is unusual for a real employer.",
  unrealisticPay: "Pay far above market for the role is a red flag.",
};

function sentenceStartBefore(text: string, index: number): number {
  const start = Math.max(0, index - 240);
  const before = text.slice(start, index);
  const positions: number[] = [];
  for (const m of before.matchAll(/[.!?\n]/g)) positions.push(m.index);
  for (let i = positions.length - 1; i >= 0; i--) {
    const at = positions[i];
    const token = before.slice(Math.max(0, at - 8), at + 1);
    if (!/\b(?:rs|inr|mr|mrs|dr|st|vs|etc)\.$/i.test(token)) return start + at + 1;
  }
  return start;
}

function negatedBefore(text: string, index: number): boolean {
  const since = text.slice(sentenceStartBefore(text, index), index);
  return /\b(no|not|never|without|zero|none|won't|don't|doesn't|didn't|cannot|can't|will not)\b/i.test(since);
}

function zeroFee(text: string, start: number, end: number): boolean {
  const around = text.slice(Math.max(0, start - 60), end + 40);
  return /\b(fee|charge|payment|deposit|amount)\b/i.test(around) && /\b(0|zero)\b/i.test(text.slice(end, end + 40));
}

function pushSignal(
  out: Signal[],
  id: string,
  text: string,
  regex: RegExp,
  explanation: string,
  skip?: (text: string, start: number, end: number) => boolean,
): void {
  const re = new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : regex.flags + "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index === re.lastIndex) re.lastIndex++;
    const quote = m[0];
    if (negatedBefore(text, m.index)) continue;
    if (skip && skip(text, m.index, m.index + quote.length)) continue;
    if (/\bno\s+(fee|charge|payment|deposit|otp|password|pin)\b/i.test(quote)) continue;
    out.push({ id, label: id, weight: WEIGHTS[id], quote, start: m.index, end: m.index + quote.length, explanation, action: ACTIONS[id] });
    if (out.length > 40) break;
  }
}

export function detectTextSignals(text: string): Signal[] {
  const out: Signal[] = [];
  const t = text;

  const feePatterns: [RegExp, string][] = [
    [
      /\b(registration\s+fee|security\s+deposit|joining\s+fee|training\s+fee|kit\s+charge|material\s+charge|processing\s+fee|refundable\s+fee|fee\s+of|deposit\s+of|pay\s+(rs\.?|rs|inr|₹)\s?[\d,]+|amount\s+of\s+(rs\.?|rs|inr|₹)?\s?[\d,]+|payment\s+(?:of|amount\s+of)\s+(?:rs\.?|inr|₹)?\s?[\d,]+|payment\s+(?:is\s+)?(?:required|needed|mandatory|due)\b)\b/i,
      "The offer asks for money (fee/deposit/kit charge).",
    ],
    [/\b(fee|deposit|kit\s*charge)\b/i, "The offer mentions a fee/deposit/kit charge."],
  ];
  for (const [re, expl] of feePatterns) pushSignal(out, "fee", t, re, expl, zeroFee);
  pushSignal(out, "otp", t, /\b(otp|one[- ]time\s*password|pin|password|cvv)\b/i, "The offer asks for an OTP/PIN/password.");
  pushSignal(out, "upi", t, /\b(pay|transfer|send|deposit)\b[^.\n]{0,50}\b(upi|account|number|bank)\b/i, "The offer asks you to pay into a UPI/bank account.");
  pushSignal(out, "upi", t, /\b(upi\s*id|@ybl|@okaxis|@oksbi|@paytm|personal\s+account)\b/i, "The offer provides a UPI/personal account to pay into.");
  pushSignal(out, "task", t, /\b(tasks?|micro[- ]?tasks?|like\s+and\s+comment|comment\s+and\s+post|engage\s+with)\b[^.\n]{0,60}\b(paid|earn|payout|reward|money)\b/i, "The offer is task-for-money (a common scam pattern).");
  pushSignal(out, "task", t, /\b(earn|make\s+money)\b[^.\n]{0,40}\b(per\s+task|daily|by\s+doing\s+tasks)\b/i, "The offer is task-for-money (a common scam pattern).");
  pushSignal(out, "urgency", t, /\b(urgent|immediately|within\s+(24\s*hours?|a\s+day|today)|last\s+chance|act\s+now|hurry|limited\s+(time|seats?|offer)|only\s+(a\s+)?few\s+left|only\s+\d+\s+(seats?|places?|spots?)|today\s+only)\b/i, "The offer uses urgency to rush you.");
  pushSignal(out, "chatOnly", t, /\b(telegram|whatsapp|whats\s*app|insta\s*dm|dm\s+on)\b[^.\n]{0,30}\b(only|par\s+only|pe\s+only)\b/i, "The offer routes contact only through chat apps.");
  pushSignal(out, "chatOnly", t, /\b(contact\s+(us\s+)?(only\s+)?on\s+(telegram|whatsapp))\b/i, "The offer routes contact only through chat apps.");
  pushSignal(out, "noWebsite", t, /\b(?:no|without|doesn'?t\s+have|do\s+not\s+have)\b[^.\n]{0,40}\b(?:official\s+)?website\b/i, "The offer says there is no official website.");
  pushSignal(out, "noInterview", t, /\b(selected|selection|shortlisted)\b[^.\n]{0,40}\b(without|no)\b[^.\n]{0,20}\b(interview|test|round)\b/i, "The offer selects you without an interview/test.");
  pushSignal(out, "noInterview", t, /\b(direct\s+selection|no\s+interview\s+(needed|required)|selected\s+directly)\b/i, "The offer selects you without an interview/test.");
  pushSignal(out, "unrealisticPay", t, /\b(intern|internship|fresher)\b[^.\n]{0,60}\b(lakh|crore)\b/i, "The pay looks far above market for the role.");
  pushSignal(out, "unrealisticPay", t, /\b(lakh|crore)\b[^.\n]{0,40}\b(per\s+month|monthly|mahana)\b/i, "The pay looks far above market for the role.");

  const freeEmailMatch = t.match(/\b[\w.+-]+@(gmail|yahoo|outlook|hotmail|protonmail|rediffmail)\.(com|co\.in|in)\b/i);
  if (freeEmailMatch && !negatedBefore(t, freeEmailMatch.index ?? 0)) {
    out.push({ id: "freeEmail", label: "freeEmail", weight: WEIGHTS.freeEmail, quote: freeEmailMatch[0],
      start: freeEmailMatch.index ?? 0, end: (freeEmailMatch.index ?? 0) + freeEmailMatch[0].length,
      explanation: "A company recruiting from a free email domain.", action: ACTIONS.freeEmail });
  }

  const hindi: { re: RegExp; id: string; expl: string }[] = [
    { re: /(फीस|fees?\s*dena|paise\s+dena|kitna\s+pay)/i, id: "fee", expl: "The offer asks for money (Hindi/Hinglish)." },
    { re: /(otp\s*(bhej|share|dalo|de)|पिन|पासवर्ड|otp\s*bhejo)/i, id: "otp", expl: "The offer asks for an OTP/PIN/password (Hindi/Hinglish)." },
    { re: /(upi\s*(pe|par)\s*(pay|bhej)|paise\s*bhej|paisa\s*bhej)/i, id: "upi", expl: "The offer asks you to pay into UPI (Hindi/Hinglish)." },
    { re: /(task\s*karo|kaam\s*karo.*paisa|task\s*complete.*earn)/i, id: "task", expl: "Task-for-money (Hindi/Hinglish)." },
    { re: /(turant|jaldi|aaj\s+hi|abhi\s+karo)/i, id: "urgency", expl: "Urgency (Hindi/Hinglish)." },
    { re: /(whatsapp\s*par\s*only|telegram\s*par\s*only)/i, id: "chatOnly", expl: "Contact only on chat apps (Hindi/Hinglish)." },
  ];
  for (const h of hindi) {
    const m = t.match(h.re);
    if (m && m.index !== undefined && !negatedBefore(t, m.index)) {
      out.push({ id: h.id, label: h.id, weight: WEIGHTS[h.id], quote: m[0], start: m.index, end: m.index + m[0].length, explanation: h.expl, action: ACTIONS[h.id] });
    }
  }

  return out.filter((s) => {
    if (!/^(fee|otp|upi|task)$/.test(s.id)) return true;
    const before = t.slice(Math.max(0, s.start - 30), s.start);
    const after = t.slice(s.end, s.end + 30);
    return !(/\b(nahi|nahin)\b/.test(after) && /\b(koi|kaisi|kya)\b/i.test(before));
  });
}

export function applyDomainSignals(signals: Signal[], meta: DomainMeta): Signal[] {
  const out = [...signals];
  const sender = (meta.senderDomain || "").trim().toLowerCase().replace(/^www\./, "");
  const website = (meta.website || "").trim().toLowerCase().replace(/^www\./, "");

  if (sender && FREE_EMAIL_DOMAINS.has(sender)) {
    out.push({ id: "freeEmail", label: "freeEmail", weight: WEIGHTS.freeEmail, quote: sender, start: 0, end: sender.length,
      explanation: "A company recruiting from a free email domain.", action: ACTIONS.freeEmail });
  }

  if (sender && website && sender !== website) {
    const look = isLookalike(sender, website);
    out.push({ id: look ? "lookalike" : "mismatch", label: look ? "lookalike" : "mismatch",
      weight: look ? WEIGHTS.lookalike : WEIGHTS.mismatch, quote: `${sender} vs ${website}`, start: 0, end: 0,
      explanation: look ? "The sender domain looks like the company domain but is not it." : "The sender domain does not match the company website.",
      action: look ? ACTIONS.lookalike : ACTIONS.mismatch });
  }

  if (meta.mx === "absent") {
    out.push({ id: "noMx", label: "noMx", weight: WEIGHTS.noMx, quote: website || sender || "domain", start: 0, end: 0,
      explanation: "No mail server (MX) is configured for this domain.", action: ACTIONS.noMx });
  }

  let ageDays = meta.ageDays;
  if (ageDays == null && meta.registeredAt) {
    const d = new Date(meta.registeredAt);
    if (!isNaN(d.getTime())) ageDays = Math.floor((Date.now() - d.getTime()) / 86400000);
  }
  if (ageDays != null && ageDays >= 0 && ageDays < 180) {
    out.push({ id: "newDomain", label: "newDomain", weight: WEIGHTS.newDomain, quote: website || sender || "domain", start: 0, end: 0,
      explanation: `This domain was registered ${ageDays} days ago (under 6 months).`, action: ACTIONS.newDomain });
  }

  return out;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function registrable(domain: string): string {
  const parts = domain.split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const sld = parts[parts.length - 2];
  if (["co", "org", "net", "ac", "gov", "edu"].includes(sld) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

function isLookalike(a: string, b: string): boolean {
  const ra = registrable(a);
  const rb = registrable(b);
  if (ra === rb) return false;
  if (ra.length < 6 || rb.length < 6) return false;
  const d = levenshtein(ra, rb);
  if (d >= 1 && d <= 2) return true;
  return false;
}

export function scoreSignals(signals: Signal[]): number {
  return Math.min(100, signals.reduce((s, x) => s + x.weight, 0));
}

export function levelFromScore(score: number, signals: Signal[]): Level {
  if (signals.some((s) => s.id === "fee" || s.id === "otp")) return "High";
  if (score >= 50) return "High";
  if (score >= 25) return "Medium";
  return "Low";
}

export function dedupeSignals(signals: Signal[]): Signal[] {
  const seen = new Set<string>();
  const out: Signal[] = [];
  for (const s of signals) {
    const key = s.id + "::" + s.quote.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}