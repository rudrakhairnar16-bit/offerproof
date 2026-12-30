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
User test (5 students): time to decision, errors, quote: ________ (real words only).