import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runRules } from "../src/engine/scoring";
import { levelFromScore } from "../src/engine/signals";
import { infer } from "../src/model/inference";

const DIR = join(__dirname, "..", "tests/holdout");

type Case = {
  id: string;
  label: "scam" | "genuine";
  sender?: string | null;
  website?: string | null;
  text: string;
};

function parseHoldout(): Case[] {
  const md = readFileSync(join(DIR, "holdout.md"), "utf8");
  const fence = md.match(/```json\n([\s\S]*?)\n```/);
  if (!fence) return [];
  const parsed: unknown = JSON.parse(fence[1]);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((item) => {
    const c = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    return {
      id: typeof c.id === "string" ? c.id : String(c.id ?? ""),
      label: c.label === "genuine" ? "genuine" : "scam",
      sender: typeof c.sender === "string" ? c.sender : null,
      website: typeof c.website === "string" ? c.website : null,
      text: typeof c.text === "string" ? c.text : "",
    };
  });
}

const cases = parseHoldout();
if (cases.length === 0) {
  console.log("No holdout offers supplied. Add a JSON block to tests/holdout/holdout.md and re-run. Exiting 0.");
  process.exit(0);
}

type Counts = { tp: number; fp: number; tn: number; fn: number };
const empty = (): Counts => ({ tp: 0, fp: 0, tn: 0, fn: 0 });
const rc = empty(), mc = empty(), cc = empty();
const misses: string[] = [];

for (const c of cases) {
  // Live domain lookups are disabled for holdout: pass empty meta so no MX/RDAP runs.
  const signals = runRules(c.text, {});
  const score = Math.min(100, signals.reduce((s: number, x: { weight: number }) => s + x.weight, 0));
  const ruleLevel = levelFromScore(score, signals);
  const model = infer(c.text);
  const combined = ["Low", "Medium", "High"].indexOf(model.level) > ["Low", "Medium", "High"].indexOf(ruleLevel) ? model.level : ruleLevel;
  const actual = c.label === "scam";
  const pos = (l: string) => l !== "Low";

  const fold = (bucket: Counts, level: string, tag: string) => {
    if (actual && pos(level)) bucket.tp++;
    else if (!actual && pos(level)) { bucket.fp++; misses.push(`${tag} FP ${c.id}: "${c.text.slice(0, 70)}…"`); }
    else if (!actual && !pos(level)) bucket.tn++;
    else { bucket.fn++; misses.push(`${tag} FN ${c.id}: "${c.text.slice(0, 70)}…"`); }
  };
  fold(rc, ruleLevel, "rules");
  fold(mc, model.level, "model");
  fold(cc, combined, "combined");
}

const met = (c: Counts) => {
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0;
  const recall = c.tp + c.fn ? c.tp / (c.tp + c.fn) : 0;
  return { precision: +precision.toFixed(3), recall: +recall.toFixed(3), fp: c.fp, fn: c.fn };
};

console.log("Holdout n=" + cases.length + " (AI-written holdout, not real offers)");
console.log("Domain lookups disabled for this run (fictional domains).");
console.log("Rules:   ", JSON.stringify(met(rc)));
console.log("Model:   ", JSON.stringify(met(mc)));
console.log("Combined:", JSON.stringify(met(cc)));
if (misses.length) {
  console.log("Missed cases:");
  misses.forEach((m) => console.log(" -", m));
} else {
  console.log("No misses.");
}
