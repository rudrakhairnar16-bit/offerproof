import { runRules, analyzeText } from "@/engine/scoring";
import { infer } from "@/model/inference";
import type { DomainMeta, Level, Signal } from "@/engine/signals";

export type Report = {
  score: number;
  level: Level;
  signals: Signal[];
  model: { probability: number; level: Level; topFeatures: string[] };
  notChecked: string[];
  drafts: { complaint: string; verification: string };
};

export function analyzeOffer(text: string, meta: DomainMeta = {}): Report {
  const model = infer(text);
  const { score, level, signals } = analyzeText(text, meta, model);

  const notChecked: string[] = [];
  if (!meta.senderDomain && !meta.website) notChecked.push("Sender domain and website not provided");
  if (meta.mx == null || meta.mx === "unknown") notChecked.push("Domain MX status unknown");
  if (!meta.registeredAt && meta.ageDays == null) notChecked.push("Domain registration age unknown");
  notChecked.push("Offer text is not verified against the company's official channels");

  const complaint = buildComplaint(signals);
  const verification = buildVerification();

  return { score, level, signals, model, notChecked, drafts: { complaint, verification } };
}

function buildComplaint(signals: Signal[]): string {
  const ids = signals.map((s) => s.id).join(", ");
  return [
    "To: National Cyber Crime Reporting Portal (cybercrime.gov.in) / Helpline 1930",
    "",
    "Subject: Report of suspected fake internship/job offer",
    "",
    "I am reporting a suspected fraudulent internship/job offer that I received.",
    "Warning signs identified: " + (ids || "none flagged by automated checks"),
    "",
    "Evidence quoted from the offer:",
    ...signals.slice(0, 6).map((s) => `- "${s.quote}" — ${s.explanation}`),
    "",
    "I have not paid any money or shared any OTP/password.",
    "Please investigate and advise.",
    "",
    "Name: ____",
    "Contact: ____",
    "Date: ____",
  ].join("\n");
}

function buildVerification(): string {
  return [
    "Subject: Verification of internship offer",
    "",
    "Dear Hiring Team,",
    "",
    "I received an offer and would like to verify the following before proceeding:",
    "- Is there any fee, deposit or kit charge required to join?",
    "- Will you ever ask for an OTP, PIN or password?",
    "- Which official email domain and website do you use for recruitment?",
    "- Is the selection based on an interview or assessment?",
    "",
    "Please confirm the above in writing from your official company email.",
    "",
    "Thank you,",
    "____",
  ].join("\n");
}

export { runRules };