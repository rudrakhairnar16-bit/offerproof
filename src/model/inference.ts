import weights from "@/model/weights.json";

type Weights = {
  vocab: Record<string, number>;
  idf: number[];
  coef: number[];
  intercept: number;
  classes: string[];
};

const W = weights as Weights;

function tokenize(text: string): string[] {
  const toks = text.toLowerCase().match(/\w\w+/gu) || [];
  const out: string[] = [];
  for (let i = 0; i < toks.length; i++) {
    out.push(toks[i]);
    if (i + 1 < toks.length) out.push(toks[i] + " " + toks[i + 1]);
  }
  return out;
}

export function infer(text: string): { probability: number; level: "Low" | "Medium" | "High"; topFeatures: string[] } {
  if (!W.vocab || Object.keys(W.vocab).length === 0) {
    return { probability: 0.5, level: "Low", topFeatures: [] };
  }
  const tokens = tokenize(text);
  const tf: Record<string, number> = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;

  const vec = new Array(W.idf.length).fill(0);
  for (const [term, count] of Object.entries(tf)) {
    const idx = W.vocab[term];
    if (idx === undefined) continue;
    const sub = 1 + Math.log(count);
    vec[idx] = sub * (W.idf[idx] ?? 0);
  }
  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < vec.length; i++) vec[i] /= norm;

  let z = W.intercept;
  const contrib: { term: string; val: number }[] = [];
  for (let i = 0; i < vec.length; i++) {
    z += vec[i] * (W.coef[i] ?? 0);
  }
  for (const [term] of Object.entries(tf)) {
    const idx = W.vocab[term];
    if (idx === undefined) continue;
    const c = vec[idx] * (W.coef[idx] ?? 0);
    contrib.push({ term, val: c });
  }
  const prob = 1 / (1 + Math.exp(-z));
  const level: "Low" | "Medium" | "High" = prob >= 0.5 ? "Medium" : "Low";
  const top = contrib.sort((a, b) => Math.abs(b.val) - Math.abs(a.val)).slice(0, 5).map((x) => x.term);
  return { probability: prob, level, topFeatures: top };
}