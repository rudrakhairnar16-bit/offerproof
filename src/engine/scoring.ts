import { detectTextSignals, applyDomainSignals, dedupeSignals, scoreSignals, levelFromScore } from "./signals";
import type { DomainMeta, Level, Signal } from "./signals";

export type ModelOutput = { probability: number; level: Level; topFeatures: string[] };

export function runRules(text: string, meta: DomainMeta = {}): Signal[] {
  const raw = detectTextSignals(text);
  const withDomain = applyDomainSignals(raw, meta);
  return dedupeSignals(withDomain);
}

export function combine(ruleLevel: Level, modelLevel: Level): Level {
  const rank: Record<Level, number> = { Low: 0, Medium: 1, High: 2 };
  // model capped at Medium already; take max
  return rank[modelLevel] > rank[ruleLevel] ? modelLevel : ruleLevel;
}

export function analyzeText(text: string, meta: DomainMeta = {}, model: ModelOutput = { probability: 0.5, level: "Low", topFeatures: [] }): {
  score: number; level: Level; signals: Signal[]; model: ModelOutput; combinedLevel: Level;
} {
  const signals = runRules(text, meta);
  const score = scoreSignals(signals);
  const ruleLevel = levelFromScore(score, signals);
  const combinedLevel = combine(ruleLevel, model.level);
  return { score, level: combinedLevel, signals, model, combinedLevel };
}