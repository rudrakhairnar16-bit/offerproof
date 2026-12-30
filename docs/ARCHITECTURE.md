# Architecture
```mermaid
flowchart LR
  U[Student] --> I[Input: text / PDF / image]
  I --> X[In-browser extract: pdfjs, tesseract.js]
  X --> R[Rules engine]
  X --> M[TF-IDF + logistic regression]
  R --> C[Combiner]
  M --> C
  U --> H[Hostname only]
  H --> A[/api/domain-check/]
  A --> D[DNS MX + RDAP]
  D --> C
  C --> P[Report: 3D or 2D]
  P --> O[Complaint + verification drafts]
  P -. consent .-> E[/api/explain/] -.-> L[Claude API]
```
**Data flow.** 1 text extracted on device. 2 rules and model run on device. 3 only the hostname goes to the server. 4 results merge. 5 drafts generated on device. Offer text leaves the device only if the user chooses AI explanation.
**Modules.** src/engine (pure), src/model (weights JSON + inference), src/domain, src/components/{input,report,drafts,three,story}, scripts/train.py.
**Combine.** level = max(rule level, model level); model level is capped at Medium.