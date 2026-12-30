# Security and privacy
| Threat | Control |
|---|---|
| SSRF via domain input | Hostname validation; no user URL fetched |
| Malicious PDF | Client parsing, 5 MB and page limit, scripts off |
| XSS from offer text | Render as text only; CSP |
| Prompt injection | LLM gets quotes only, cannot change score; output shown as text |
| Abuse of API | Rate limit, size limits |
| Secret leak | Server env only; .env ignored |
| Defamation | Signal language; no fraud labels on named firms |
| False reassurance | Never "safe"; list what was not checked |
Data: no database, no accounts, no offer text stored or logged. Real test samples: consent, anonymised, gitignored.
Limits: scammers can reword; OCR errors; RDAP gaps for some domains; Hindi and Hinglish coverage is narrow; not legal advice.