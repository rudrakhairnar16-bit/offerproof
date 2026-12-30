import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runRules } from "../src/engine/scoring";
import { levelFromScore } from "../src/engine/signals";
import { infer } from "../src/model/inference";

const ROOT = join(__dirname, "..");
const cases = JSON.parse(readFileSync(join(ROOT, "tests/adversarial/cases.json"), "utf8"));

type Counts = { tp: number; fp: number; tn: number; fn: number };
const empty = (): Counts => ({ tp: 0, fp: 0, tn: 0, fn: 0 });
const rc = empty(), mc = empty(), cc = empty();
const failures: string[] = [];

for (const c of cases) {
  const signals = runRules(c.text, c.meta || {});
  const score = signals.reduce((s: number, x: { weight: number }) => s + x.weight, 0);
  const ruleLevel = levelFromScore(Math.min(100, score), signals);
  const m = infer(c.text);
  const modelLevel = m.level;
  const combLevel = (["Low", "Medium", "High"].indexOf(modelLevel) > ["Low", "Medium", "High"].indexOf(ruleLevel)) ? modelLevel : ruleLevel;
  const actual = c.label === "scam";
  const upd = (cnt: Counts, pos: boolean) => {
    if (actual && pos) cnt.tp++;
    else if (!actual && pos) { cnt.fp++; failures.push(`FP ${c.id} (${c.label}): ${c.text.slice(0, 90)}`); }
    else if (!actual && !pos) cnt.tn++;
    else { cnt.fn++; failures.push(`FN ${c.id} (${c.label}): ${c.text.slice(0, 90)}`); }
  };
  upd(rc, ruleLevel !== "Low");
  upd(mc, modelLevel !== "Low");
  upd(cc, combLevel !== "Low");
}

const met = (c: Counts) => {
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0;
  const recall = c.tp + c.fn ? c.tp / (c.tp + c.fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { precision, recall, f1, fp: c.fp, counts: c };
};

console.log("Adversarial rules:", JSON.stringify(met(rc)));
console.log("Adversarial model:", JSON.stringify(met(mc)));
console.log("Adversarial combined:", JSON.stringify(met(cc)));
console.log("Failures:", failures.length);
failures.forEach((f) => console.log(" -", f));

const docPath = join(ROOT, "docs/VERIFICATION.md");
let doc = readFileSync(docPath, "utf8");
const row = `| Adversarial (n=${cases.length}) | ${met(rc).precision.toFixed(2)} | ${met(rc).recall.toFixed(2)} | ${met(rc).fp} |\n| Adversarial model | ${met(mc).precision.toFixed(2)} | ${met(mc).recall.toFixed(2)} | ${met(mc).fp} |\n| Adversarial combined | ${met(cc).precision.toFixed(2)} | ${met(cc).recall.toFixed(2)} | ${met(cc).fp} |`;
if (doc.includes("| Adversarial |")) {
  doc = doc.replace(/\| Adversarial[^\n]*\n\| Adversarial[^\n]*\n\| Adversarial[^\n]*\n/, row);
} else {
  doc = doc + "\n## Adversarial run\n" + row;
}
writeFileSync(docPath, doc, "utf8");
console.log("Wrote docs/VERIFICATION.md");