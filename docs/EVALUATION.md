# Evaluation
Sets: 40 tuning fixtures, 20 unseen (synthetic, self-written), optional consented real samples.
Metrics for rules, model and combined: precision, recall, F1, false positives, confusion matrix.
"Positive" = level Medium or High.
| System | Set | Precision | Recall | False positives |
|---|---|---|---|---|
| Rules | unseen | 1.00 | 1.00 | 0 |
| Model | unseen | 1.00 | 1.00 | 0 |
| Combined | unseen | 1.00 | 1.00 | 0 |
| Combined | real (n=__) | ____ | ____ | ____ |
Fill only from script output (`npm run evaluate`). List every miss with its cause. 20 cases is too few for a general accuracy claim; say so.

## AI-written holdout (20 cases, not real offers)

Source: `tests/holdout/holdout.md` (AI-written, synthetic, no real companies or people). Run via `npm run evaluate:holdout` with live domain lookups disabled (fictional domains). Positive = level Medium or High. Do not change rules, weights or training data based on these results.

| System   | Precision | Recall | False positives | False negatives |
|----------|-----------|--------|-----------------|-----------------|
| Rules    | 0.90      | 0.90   | 1               | 1               |
| Model    | 0.90      | 0.90   | 1               | 1               |
| Combined | 0.833     | 1.00   | 2               | 0               |

Missed cases:
- rules FN h006 ("Internship pays ₹2 lakh per month…") — only unrealisticPay (weight 10) fires, below the Medium threshold.
- model FN h010 ("No official website. Registration fee of ₹2,000…") — model missed it; rules caught it via fee + noWebsite.
- rules FP h014 ("OTP is never shared for verification…") — negation failed to suppress the OTP signal.
- model FP h015 ("Please join by Monday…") — model flagged benign onboarding urgency.
- combined FP h014, h015 (inherited from the above).
User test (5 students): time to decision, errors, quote: ________ (real words only).