import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

const cases = JSON.parse(readFileSync("tests/fixtures/cases.json", "utf8")) as { id: string; text: string; split: string; label: string }[];

const adversarial = JSON.parse(readFileSync("tests/adversarial/cases.json", "utf8")) as { id: string; text: string }[];

describe("data leakage", () => {
  it("has unique ids", () => {
    const ids = cases.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("tuning and unseen texts do not overlap", () => {
    const tune = new Set(cases.filter((c) => c.split === "tuning").map((c) => c.text));
    const unseen = cases.filter((c) => c.split === "unseen");
    for (const c of unseen) expect(tune.has(c.text)).toBe(false);
  });
  it("unseen set is 20 with 10 scam / 10 genuine", () => {
    const unseen = cases.filter((c) => c.split === "unseen");
    expect(unseen.length).toBe(20);
    expect(unseen.filter((c) => c.label === "scam").length).toBe(10);
    expect(unseen.filter((c) => c.label === "genuine").length).toBe(10);
  });
  it("train.py trains only on the tuning split", () => {
    const src = readFileSync("scripts/train.py", "utf8");
    expect(src).toMatch(/split"\] == "tuning"/);
  });
  it("adversarial cases do not duplicate tuning or unseen texts", () => {
    const known = new Set(cases.map((c) => c.text));
    for (const c of adversarial) expect(known.has(c.text)).toBe(false);
  });
});