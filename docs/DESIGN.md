# Design
**Tokens.** ink #14213D, paper #F7F9FC, blue #2457D6, red #C62828, amber #A86200, green #1F7A4D. Dark: bg #0E1628, surface #18233B, text #EEF2FA, blue #8AA9FF, red #FF8A80, amber #F2B44B, green #6FD3A0.
**Type.** Display: Bricolage Grotesque. Body: Anek Latin + Anek Devanagari. System fallbacks. Scale 14/16/20/25/31/39/49.
**Space.** 4, 8, 12, 16, 24, 40, 64. Radius 4 (paper), 12 (controls).
**Screens.**
1 Home: headline, paste box, file button, "Try a sample scam", "Try a genuine offer". Below: scroll story.
2 Report: verdict bar; offer sheet left, evidence cards right (stacked on mobile); domain checks; "not checked" list; next steps.
3 Complaint draft: editable fields, verification message tab, copy, print.
4 How it works and limits: pipeline, evaluation numbers, privacy.
**Scroll story (home below fold, reused on screen 4).** Five pinned chapters driven by GSAP ScrollTrigger: offer arrives; scan line reads it; red lines lift; domain evidence assembles; verdict and next action. Skippable; native scroll, never hijacked.
**3D.** One scene component: paper sheet with real text, soft shadow, slight tilt on pointer, flagged strips lift along z and link to cards. Used in report and story only. Lazy chunk; DPR max 1.5; pause off-screen.
**Fallback.** Reduced motion, no WebGL, fewer than 4 cores or save-data: static 2D highlights with identical information.
**Motion.** Triggered by click or scroll; 150 to 500 ms; transform and opacity only; 60 fps target.
**States.** Empty, extracting (progress), error with fix, offline ("domain not checked").
**Access.** WCAG AA, full keyboard, visible focus, 360 px first, DOM text mirrors all canvas content.