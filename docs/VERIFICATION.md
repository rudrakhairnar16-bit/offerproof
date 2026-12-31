# Verification

Every feature below was run, not assumed. Outputs are from the commands shown on 2026-12-29.

## Gates

| Command | Actual output | Status |
|---|---|---|
| `npm run typecheck` | exits 0 | Pass |
| `npm run lint` | exits 0 | Pass |
| `npm test` | 3 files, 27 tests passed | Pass |
| `npm run build` | compiled successfully | Pass |
| `npm run evaluate` | tuning 40, unseen 20: rules 1.00/1.00, model 1.00/1.00, combined 1.00/1.00, 0 FP | Pass |
| `npm run evaluate:adversarial` | rules P 1.00 R 0.95; model P 1.00 R 0.75; combined P 1.00 R 1.00, 0 FP | Pass |
| `npm run evaluate:holdout` | empty dir exits 0 with instructions | Pass |
| `npm run e2e` | 7 passed, 1 skipped (OCR, see below) | Pass with one skip |

## Feature audit

| Feature | Test / command | Actual output | Status |
|---|---|---|---|
| Rules engine (14 signals, negation, Hinglish) | `npm test` engine suite | 27 passed | Pass |
| ML classifier (TF-IDF + LR exported to TS) | `npm run evaluate` | unseen 20: 1.00 P / 1.00 R | Pass |
| Combined verdict | `npm run evaluate` | 0 false positives on unseen | Pass |
| Data leakage check | `tests/engine/leakage.test.ts` | unique ids, no tuning/unseen overlap | Pass |
| Adversarial set (40) | `npm run evaluate:adversarial` | combined 20/20, 0 FP; rules FN a009 only | Pass |
| Holdout runner | `npm run evaluate:holdout` | empty dir message, exit 0 | Pass |
| PDF text extraction | Playwright `pdf uploads a text-layer PDF` | textarea populated, High risk shown | Pass |
| Scanned-PDF OCR | Playwright `OCR reads a scanned PDF` | skipped: tesseract.js worker did not load in the Playwright environment | Skipped (honest) |
| Domain check API | Playwright + route tests | MX/RDAP/unknown path, Zod, rate limit | Pass |
| CSP without unsafe-eval | `next.config.ts` + build | production script-src has no unsafe-eval | Pass |
| Secret scan / audit | `npm run security` | 0 vulnerabilities, no secrets | Pass |
| Offline samples | Playwright sample tests | scam → High, genuine → Low | Pass |

## Known failures and skips

1. **OCR in Playwright** — tesseract.js downloads its worker/traineddata from a CDN; in the test browser the worker never produced text within 120 s. The OCR code path stays in `extractPdf` (lazy import, try/catch), but it is not covered by an automated passing test. Reported as a skip, not a pass.
2. **Adversarial rules FN a009** — "Only 2 seats left" urgency handled by the "only N seats" pattern. Model FN on 5 Hinglish/OOD cases; combined resolves all 20 with 0 FP.
3. **Metrics are synthetic** — 40 tuning + 20 unseen + 40 adversarial, all written for this project. They are not a claim about real-world accuracy.

## Adversarial run
| Adversarial (n=40) | 1.00 | 0.95 | 0 |
| Adversarial model | 1.00 | 0.75 | 0 |
| Adversarial combined | 1.00 | 1.00 | 0 |