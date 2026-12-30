import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyzeText } from "@/engine/scoring";
import { infer } from "@/model/inference";

type Case = { id: string; label: string; text: string; meta?: Record<string, unknown> };

const cases = JSON.parse(readFileSync("tests/adversarial/cases.json", "utf8")) as Case[];
const byId = new Map(cases.map((c) => [c.id, c]));

function levelOf(id: string) {
  const c = byId.get(id);
  if (!c) throw new Error(`missing case ${id}`);
  const model = infer(c.text);
  return analyzeText(c.text, (c.meta ?? {}) as Parameters<typeof analyzeText>[1], model).level;
}

function signalIds(id: string): string[] {
  const c = byId.get(id);
  if (!c) throw new Error(`missing case ${id}`);
  return analyzeText(c.text, (c.meta ?? {}) as Parameters<typeof analyzeText>[1]).signals.map((s) => s.id);
}

describe("adversarial regressions (reported before fixing)", () => {
  it("a001 fee after a negated sentence is still flagged", () => {
    expect(levelOf("a001")).toBe("High");
    expect(signalIds("a001")).toContain("fee");
  });

  it("a004 payment of Rs 2,000 is flagged", () => {
    expect(levelOf("a004")).toBe("High");
  });

  it("a009 only-2-seats-left urgency is not Low", () => {
    expect(["Medium", "High"]).toContain(levelOf("a009"));
  });

  it("a010 payment required to activate is flagged", () => {
    expect(levelOf("a010")).toBe("High");
  });

  it("a011 fee after a negated interview sentence is flagged", () => {
    expect(levelOf("a011")).toBe("High");
  });

  it("a015 plural tasks and get paid is flagged", () => {
    expect(["Medium", "High"]).toContain(levelOf("a015"));
  });

  it("a017 fee after a negated interview clause is flagged", () => {
    expect(levelOf("a017")).toBe("High");
  });

  it("a018 registration fee after a negated sentence is flagged", () => {
    expect(levelOf("a018")).toBe("High");
  });

  it("a016 telegram-only with no official website is not Low", () => {
    expect(["Medium", "High"]).toContain(levelOf("a016"));
  });

  it("a025 genuine stipend payment is Low", () => {
    expect(levelOf("a025")).toBe("Low");
  });

  it("a026 genuine no-OTP statement is Low", () => {
    expect(levelOf("a026")).toBe("Low");
  });

  it("a028 Hinglish negation is not flagged", () => {
    expect(levelOf("a028")).toBe("Low");
    expect(signalIds("a028")).not.toContain("fee");
    expect(signalIds("a028")).not.toContain("otp");
  });

  it("a031 zero registration fee is not flagged", () => {
    expect(levelOf("a031")).toBe("Low");
    expect(signalIds("a031")).not.toContain("fee");
  });
});