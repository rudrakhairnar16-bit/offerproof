# OfferProof

Checks internship and job offers for warning signs, quotes the evidence, and drafts your next step.

![OfferProof landing](docs/screenshots/scene-1-arrive-1440.png)

![Demo GIF](docs/offerproof-demo.gif)

Fake internship and job offers ask students for fees or OTPs. OfferProof reads an offer on the student's device, combines evidence rules with a trained text classifier, checks the sender's domain, and shows each warning beside the exact line that caused it. It then drafts a company verification message or a cybercrime complaint. It never declares an offer safe and lists what it could not check.

## Run

```bash
npm ci
npm run dev        # local app (http://localhost:3000)
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm test           # unit tests (27)
npm run build      # production build
npm run e2e        # Playwright journeys (7 passed, 1 skipped — OCR)
npm run evaluate   # train model on tuning set, write real metrics on unseen set
npm run security   # npm audit + secret scan
```

Optional: `python scripts/train.py` to retrain the model from `data/tuning.json`.

## Screenshots

Screenshots are captured by the Playwright suite into `docs/screenshots/` (6 scenes × 1440 px and 390 px). The pitch deck (`docs/pitch.pptx`) reuses them.

## Honest evaluation

Metrics come from self-written synthetic fixtures, not real-world data. 40 tuning · 20 unseen · 40 adversarial. No tuning/unseen overlap (leakage test).

| System     | Unseen (n=20) P / R | Adversarial (n=40) P / R | False positives |
|------------|---------------------|--------------------------|-----------------|
| Rules      | 1.00 / 1.00         | 1.00 / 0.95              | 0               |
| Model      | 1.00 / 1.00         | 1.00 / 0.75              | 0               |
| Combined   | 1.00 / 1.00         | 1.00 / 1.00              | 0               |

20 unseen cases is too few for a general accuracy claim. Real consented samples: not collected yet. Every miss is listed in `docs/VERIFICATION.md` (rules miss a009 "only 2 seats left"; model misses 5 Hinglish/OOD cases; combined resolves all 20).

## Limits

- No warning signs is not proof of safety.
- Narrow Hindi/Hinglish support; no Gujarati yet.
- Small synthetic test set (40 tuning + 20 unseen + 40 adversarial).
- OCR test skipped in CI: tesseract.js worker did not load in Playwright; the code path stays, untested.
- Model capped at Medium; High requires rule evidence.
- RDAP gaps for some domains — shown as "unknown".
- Not legal advice. No named company is labelled a fraud.
- Real samples not collected yet.

## Security

- Analysis runs on device; only the sender hostname goes to the server (DNS MX + RDAP).
- No database, no accounts, no offer text stored or logged.
- Rate limited (20 req/min/IP, in-memory), 5 MB file limit, CSP without `unsafe-eval`.
- See `docs/SECURITY_PRIVACY.md`.

## Team

____ (name, GitHub link, video link — fill before submitting)
