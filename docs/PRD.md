# PRD: OfferProof
**Problem.** Students receive fake internship/job offers that ask for fees or OTPs and cannot quickly tell which signals matter.
**User.** Indian college student with an offer in hand, on a phone. Secondary: placement-cell coordinator.
**Job.** Decide in under 60 seconds whether to proceed, pause and verify, or stop.
**Scope (MVP).**
| ID | Requirement | Accept when |
|---|---|---|
| F1 | Paste text | Report renders for 1 to 20,000 characters |
| F2 | PDF up to 5 MB, screenshot OCR | Text is editable before analysis |
| F3 | Optional sender email and website | Validated; analysis works without them |
| F4 | Risk level High/Medium/Low | Level shown with icon, word and colour |
| F5 | Quoted evidence | Each text flag points to exact characters |
| F6 | Model estimate | Shown with top contributing phrases |
| F7 | Domain checks | Pass, flag or "unknown" |
| F8 | Complaint draft | Editable, copy and print; 1930 and cybercrime.gov.in |
| F9 | Verification message | Editable draft, never sent |
| F10 | Two sample offers | Work offline |
**Non-goals.** Accounts, database, auto-reporting, naming companies as frauds, certifying an offer as safe, legal advice, mobile app.
**Success.** All section-6 gates pass; 5 students complete the flow unaided (record real results).