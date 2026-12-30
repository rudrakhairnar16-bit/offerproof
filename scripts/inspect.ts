import { readFileSync } from "node:fs";
import { runRules } from "../src/engine/scoring";

const cases = JSON.parse(readFileSync("tests/adversarial/cases.json", "utf8")) as Array<{ id: string; label: string; text: string; meta?: Record<string, unknown> }>;
for (const id of ["a025", "a026", "a028", "a031", "a001", "a004", "a009", "a010", "a011", "a015", "a016", "a017", "a018"]) {
  const c = cases.find((x) => x.id === id);
  if (!c) continue;
  console.log("---", id, c.label, "::", c.text.slice(0, 80));
  console.log(runRules(c.text, c.meta ?? {}).map((s) => s.id + ":" + s.quote));
}