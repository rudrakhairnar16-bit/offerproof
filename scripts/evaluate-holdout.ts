import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runRules } from "../src/engine/scoring";
import { levelFromScore } from "../src/engine/signals";
import { infer } from "../src/model/inference";

const DIR = join(__dirname, "..", "tests/holdout");

type Case = { id: string; label: "scam" | "genuine"; text: string; meta?: Record<string, unknown> };

function load(): Case[] {
  let files: string[] = [];
  try {
    files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return [];
  }
  const out: Case[] = [];
  for (const f of files) {
    const parsed = JSON.parse(readFileSync(join(DIR, f), "utf8")) as Case | Case[];
    if (Array.isArray(parsed)) out.push(...parsed);
    else out.push(parsed);
  }
  return out;
}

const cases = load();
if (cases.length === 0) {
  console.log("No holdout offers supplied. Drop .json files ({id,label,text,meta?}) in tests/holdout/ and re-run. Exiting 0.");
  process.exit(0);
}

const empty = () => ({ tp: 0, fp: 0, tn: 0, fn: 0 });
const rc = empty(), mc = empty(), cc = empty();
const failures: string[] = [];

for (const c of cases) {
  const signals = runRules(c.text, c.meta ?? {});
  const score = Math.min(100, signals.reduce((s: number, x: { weight: number }) => s + x.weight, 0));
  const ruleLevel = levelFromScore(score, signals);
  const model = infer(c.text);
  const combined = ["Low", "Medium", "High"].indexOf(model.level) > ["Low", "Medium", "High"].indexOf(ruleLevel) ? model.level : ruleLevel;
  const actual = c.label === "scam";
  const pos = (l: string) => l !== "Low";
  if (actual && pos(ruleLevel)) rc.tp++; else if (!actual && pos(ruleLevel)) { rc.fp++; failures.push(`rules FP ${c.id}`); }
  else if (!actual && !pos(ruleLevel)) rc.tn++; else { rc.fn++; failures.push(`rules FN ${c.id}`); }
  if (actual && pos(model.level)) mc.tp++; else if (!actual && pos(model.level)) { mc.fp++; failures.push(`model FP ${c.id}`); }
  else if (!actual && !pos(model.level)) mc.tn++; else { mc.fn++; failures.push(`model FN ${c.id}`); }
  if (actual && pos(combined)) cc.tp++; else if (!actual && pos(combined)) { cc.fp++; failures.push(`combined FP ${c.id}`); }
  else if (!actual && !pos(combined)) cc.tn++; else { cc.fn++; failures.push(`combined FN ${c.id}`); }
}

const met = (c: ReturnType<typeof empty>) => {
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0;
  const recall = c.tp + c.fn ? c.tp / (c.tp + c.fn) : 0;
  return { precision: +precision.toFixed(3), recall: +recall.toFixed(3), fp: c.fp, fn: c.fn, n: cases.length };
};

console.log("Holdout n=" + cases.length);
console.log("Rules:   ", JSON.stringify(met(rc)));
console.log("Model:   ", JSON.stringify(met(mc)));
console.log("Combined:", JSON.stringify(met(cc)));
if (failures.length) {
  console.log("Failures:");
  failures.forEach((f) => console.log(" -", f));
} else {
  console.log("No failures.");
}