import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runRules } from "../src/engine/scoring";
import { levelFromScore } from "../src/engine/signals";
import type { DomainMeta } from "../src/engine/signals";
import { infer } from "../src/model/inference";
import type { DomainMeta } from "../src/engine/signals";

const ROOT = join(__dirname, "..");
type Case = { id: string; split: string; label: string; text: string; meta?: DomainMeta };
const cases = JSON.parse(readFileSync(join(ROOT, "tests/fixtures/cases.json"), "utf8")) as Case[];
const unseen = cases.filter((c) => c.split === "unseen");

type Counts = { tp: number; fp: number; tn: number; fn: number };
function empty(): Counts { return { tp: 0, fp: 0, tn: 0, fn: 0 }; }
const rulesC = empty(), modelC = empty(), combC = empty();

for (const c of unseen) {
  const meta: DomainMeta = c.meta || {};
  const signals = runRules(c.text, meta);
  const score = signals.reduce((s: number, x: { weight: number }) => s + x.weight, 0);
  const ruleLevel = levelFromScore(Math.min(100, score), signals);
  const m = infer(c.text);
  const modelLevel = m.level;
  const combLevel = (["Low","Medium","High"].indexOf(modelLevel) > ["Low","Medium","High"].indexOf(ruleLevel)) ? modelLevel : ruleLevel;
  // model capped at Medium already

  const actual = c.label === "scam";
  const rPos = ruleLevel !== "Low";
  const mPos = modelLevel !== "Low";
  const cPos = combLevel !== "Low";

  const upd = (cnt: Counts, pos: boolean) => {
    if (actual && pos) cnt.tp++;
    else if (!actual && pos) cnt.fp++;
    else if (!actual && !pos) cnt.tn++;
    else cnt.fn++;
  };
  upd(rulesC, rPos);
  upd(modelC, mPos);
  upd(combC, cPos);
}

function metrics(c: Counts) {
  const prec = c.tp + c.fp === 0 ? 0 : c.tp / (c.tp + c.fp);
  const rec = c.tp + c.fn === 0 ? 0 : c.tp / (c.tp + c.fn);
  const f1 = prec + rec === 0 ? 0 : (2 * prec * rec) / (prec + rec);
  return { precision: prec, recall: rec, f1, fp: c.fp, counts: c };
}

const R = metrics(rulesC), M = metrics(modelC), Cm = metrics(combC);
console.log("Rules:", JSON.stringify(R));
console.log("Model:", JSON.stringify(M));
console.log("Combined:", JSON.stringify(Cm));

function fmt(x: number) { return x.toFixed(2); }
const docPath = join(ROOT, "docs", "EVALUATION.md");
let doc = readFileSync(docPath, "utf8");
doc = doc.replace("| Rules | unseen | ____ | ____ | ____ |", `| Rules | unseen | ${fmt(R.precision)} | ${fmt(R.recall)} | ${R.fp} |`);
doc = doc.replace("| Model | unseen | ____ | ____ | ____ |", `| Model | unseen | ${fmt(M.precision)} | ${fmt(M.recall)} | ${M.fp} |`);
doc = doc.replace("| Combined | unseen | ____ | ____ | ____ |", `| Combined | unseen | ${fmt(Cm.precision)} | ${fmt(Cm.recall)} | ${Cm.fp} |`);
writeFileSync(docPath, doc, "utf8");
console.log("Wrote docs/EVALUATION.md");