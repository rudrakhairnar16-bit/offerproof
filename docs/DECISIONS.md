# Decisions

| Decision | Reason |
|---|---|
| Track 03 | Names phishing and digital fraud |
| Rules + small classifier | Traceable, free, offline |
| Analysis in browser | Privacy and speed |
| No database or login | Not needed for the job |
| 3D in report and story only | Speed and clarity |
| Model capped at Medium | Model alone lacks evidence |
| Single-page flow (input → report with draft tabs) | No database/login; avoids URL-length limits with 20,000-char offers; state stays in memory |
| PDF text extraction via pdfjs, OCR deferred | OCR is an explicit cut (section 4); PDF text layer is the gate requirement. Revisit if a scanned PDF is required |
| 3D only in the report initially | Lazy chunk keeps the home page light; story uses DOM/GSAP to keep first load light. Upgrade only if gates leave time |
| Next.js 16 + Tailwind 3 | Latest stable Next with a stable, well-known Tailwind setup |
| Landing "/" + "/check" split | Cinematic hero scroll story on "/", tool on "/check" one click away; keeps first load light, lazy 3D |
| R3F + GSAP scroll story | 3D offer letter under scanning light; flags peel off as glass cards; one continuous camera across 6 scenes |
| Reduced-motion + no-WebGL fallbacks | prefer-reduced-motion disables ScrollTrigger/3D; WebGL check falls back to a static paper card |
| Dark cinematic theme (#05070d) | Matches dark tech-launch art direction; avoids stock gradients and card grids |