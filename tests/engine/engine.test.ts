import { describe, it, expect } from "vitest";
import { runRules, analyzeText } from "@/engine/scoring";

describe("engine", () => {
  it("flags a fee", () => {
    const s = runRules("Pay a registration fee of Rs 1999 to join.", {});
    expect(s.some((x) => x.id === "fee")).toBe(true);
  });
  it("handles negation for fee", () => {
    const s = runRules("No fee is required. We never charge anything.", {});
    expect(s.some((x) => x.id === "fee")).toBe(false);
  });
  it("flags OTP", () => {
    const s = runRules("Please share the OTP sent to your mobile.", {});
    expect(s.some((x) => x.id === "otp")).toBe(true);
  });
  it("handles negation for OTP", () => {
    const s = runRules("We will never ask for your OTP or password.", {});
    expect(s.some((x) => x.id === "otp")).toBe(false);
  });
  it("forces High on fee", () => {
    const r = analyzeText("Pay a registration fee of Rs 1999.", {}, { probability: 0.1, level: "Low", topFeatures: [] });
    expect(r.level).toBe("High");
  });
  it("scores genuine offer Low", () => {
    const r = analyzeText("No fee. Interview completed. Official email hr@company.com.", {}, { probability: 0.1, level: "Low", topFeatures: [] });
    expect(r.level).toBe("Low");
  });
  it("domain meta adds newDomain signal", () => {
    const s = runRules("Offer text here.", { website: "x.com", registeredAt: new Date(Date.now() - 10 * 86400000).toISOString() });
    expect(s.some((x) => x.id === "newDomain")).toBe(true);
  });
  it("domain meta adds noMx", () => {
    const s = runRules("Offer text here.", { website: "x.com", mx: "absent" });
    expect(s.some((x) => x.id === "noMx")).toBe(true);
  });
  it("Hindi phrase flags fee", () => {
    const s = runRules("Tumhe 1999 rupees ka fee dena hoga.", {});
    expect(s.some((x) => x.id === "fee")).toBe(true);
  });
});