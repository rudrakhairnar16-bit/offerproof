# API
All: POST, JSON, Zod validated, 20 requests/min/IP (in-memory, per instance), no body logging.
## POST /api/domain-check
Request `{"website":"example.com","senderDomain":"example.com"}` (at least one).
200 `{"checks":[{"domain":"example.com","mx":"present|absent|unknown","registeredAt":"ISO|null","ageDays":0}]}`
## POST /api/explain (only if ANTHROPIC_API_KEY)
Request `{"signals":[{"id":"fee","quote":"..."}],"consent":true}`
200 `{"explanations":[{"id":"fee","text":"..."}]}`
## Errors
`{"error":{"code":"INVALID_INPUT|RATE_LIMITED|UPSTREAM|DISABLED","message":"what to do"}}` with 400, 429, 502, 404.
Reject IP literals, localhost, ports, paths. Only DNS and rdap.org are contacted (follow RDAP redirects over https only).