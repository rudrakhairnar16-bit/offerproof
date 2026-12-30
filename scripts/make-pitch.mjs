// Builds docs/pitch.pptx (8 slides) from docs/ screenshots and the numbers in
// docs/EVALUATION.md + docs/VERIFICATION.md only. Run: node scripts/make-pitch.mjs
import pptxgen from 'pptxgenjs';
import path from 'node:path';

const SHOTS = path.resolve('docs/screenshots');
const OUT = path.resolve('docs/pitch.pptx');

const C = {
  bg: '05070D',
  surface: '0F1526',
  surface2: '131C31',
  border: '1E2A44',
  white: 'FFFFFF',
  muted: '94A3B8',
  faint: '64748B',
  blue: '2563EB',
  blueLight: '60A5FA',
  red: 'EF4444',
  redSoft: 'FCA5A5',
  green: '22C55E',
  amber: 'F59E0B',
};
const F = 'Segoe UI';

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pptx.author = 'OfferProof';
pptx.title = 'OfferProof: check an internship offer before you pay';
pptx.subject = 'Hackzentra pitch — Track 03 AI-Powered Cybersecurity';

const slide = (bg = C.bg) => {
  const s = pptx.addSlide();
  s.background = { color: bg };
  return s;
};

const footer = (s, n) => {
  s.addText('OfferProof', { x: 0.55, y: 6.98, w: 2, h: 0.3, fontSize: 9, color: C.faint, fontFace: F });
  s.addText(`${n} / 8`, { x: 12.1, y: 6.98, w: 0.7, h: 0.3, fontSize: 9, color: C.faint, fontFace: F, align: 'right' });
};

const header = (s, eyebrow, n) => {
  s.addShape(pptx.ShapeType.rect, { x: 0.55, y: 0.45, w: 0.32, h: 0.06, fill: { color: C.blue }, line: { color: C.blue } });
  s.addText(eyebrow.toUpperCase(), { x: 0.98, y: 0.32, w: 6, h: 0.3, fontSize: 11, color: C.blueLight, fontFace: F, bold: true, charSpacing: 1.5 });
  s.addText('OfferProof', { x: 11.3, y: 0.32, w: 1.5, h: 0.3, fontSize: 11, color: C.muted, fontFace: F, align: 'right' });
  footer(s, n);
};

const frame = (s, x, y, w, h) => {
  s.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: C.surface }, line: { color: C.border, width: 1 },
  });
};

// 1440x900 => 1.6 ratio
const shot = (s, name, x, y, w) => {
  s.addImage({ path: path.join(SHOTS, name), x, y, w, h: w / 1.6, sizing: { type: 'contain', w, h: w / 1.6 } });
};

// ---------- 1. Problem ----------
{
  const s = slide();
  header(s, '01 · Problem', 1);
  s.addText('An internship offer that asks you to pay is not an offer.', {
    x: 0.55, y: 0.85, w: 7.0, h: 1.5, fontSize: 34, bold: true, color: C.white, fontFace: F, lineSpacingMultiple: 1.05,
  });
  s.addText('Fake internship and job offers ask students for fees or OTPs. OfferProof reads an offer on the student\'s device, quotes the exact lines that matter, and drafts the next step.', {
    x: 0.55, y: 2.45, w: 6.5, h: 1.0, fontSize: 15, color: C.muted, fontFace: F, lineSpacingMultiple: 1.25,
  });

  const stats = [
    ['₹1,999', 'registration fee in the sample scam offer', C.red],
    ['High risk · 100/100', '15 warning signs on that real sample', C.red],
    ['Under 60 s', 'job to be done: proceed, pause and verify, or stop', C.blueLight],
  ];
  stats.forEach(([big, small, color], i) => {
    const y = 3.75 + i * 0.92;
    s.addShape(pptx.ShapeType.rect, { x: 0.55, y, w: 0.05, h: 0.7, fill: { color }, line: { color } });
    s.addText(big, { x: 0.75, y: y - 0.03, w: 6, h: 0.38, fontSize: 20, bold: true, color: C.white, fontFace: F });
    s.addText(small, { x: 0.75, y: y + 0.33, w: 6, h: 0.3, fontSize: 11.5, color: C.muted, fontFace: F });
  });

  frame(s, 7.55, 0.95, 5.25, 5.55);
  shot(s, 'scene-2-fee-1440.png', 7.2, 1.3, 5.95);
  s.addText('Real sample offer — screenshot from the app', { x: 7.55, y: 6.6, w: 5.25, h: 0.25, fontSize: 9.5, color: C.faint, fontFace: F, align: 'center' });
}

// ---------- 2. User ----------
{
  const s = slide();
  header(s, '02 · The user', 2);
  s.addText('An Indian college student, an offer in hand, on a phone.', {
    x: 0.55, y: 0.9, w: 7.2, h: 1.2, fontSize: 32, bold: true, color: C.white, fontFace: F,
  });
  s.addText('Secondary user: placement-cell coordinator.', { x: 0.55, y: 2.1, w: 6.5, h: 0.35, fontSize: 14, color: C.blueLight, fontFace: F });

  const rows = [
    ['Paste or upload', 'Text (1–20,000 chars), PDF up to 5 MB, or a screenshot. Extracted text is editable before analysis.'],
    ['Optional sender', 'Email and website are validated; analysis works without them.'],
    ['Quoted result', 'Risk level High / Medium / Low with icon, word and colour; every flag points to the exact characters.'],
    ['Next step', 'Editable complaint draft (1930, cybercrime.gov.in) and a verification message that is never sent.'],
  ];
  rows.forEach(([t, d], i) => {
    const y = 2.7 + i * 1.03;
    frame(s, 0.55, y, 7.15, 0.88);
    s.addText(t, { x: 0.78, y: y + 0.1, w: 2.0, h: 0.3, fontSize: 13.5, bold: true, color: C.white, fontFace: F });
    s.addText(d, { x: 0.78, y: y + 0.4, w: 6.7, h: 0.42, fontSize: 11, color: C.muted, fontFace: F });
  });

  frame(s, 8.1, 0.95, 3.35, 5.55);
  s.addImage({ path: path.join(SHOTS, 'scene-1-arrive-390.png'), x: 8.85, y: 1.15, w: 1.85, h: 4.0, sizing: { type: 'contain', w: 1.85, h: 4.0 } });
  s.addText('Mobile view, 390 px', { x: 8.1, y: 5.5, w: 3.35, h: 0.25, fontSize: 9.5, color: C.faint, fontFace: F, align: 'center' });
  s.addText('First screen: you got the internship.', { x: 8.1, y: 5.75, w: 3.35, h: 0.25, fontSize: 9.5, color: C.faint, fontFace: F, align: 'center' });
}

// ---------- 3. Demo ----------
{
  const s = slide();
  header(s, '03 · Live demo', 3);
  s.addText('Six scenes, one decision.', { x: 0.55, y: 0.72, w: 8, h: 0.65, fontSize: 30, bold: true, color: C.white, fontFace: F });
  s.addText('The scroll story lives at / and the tool at /check. 90-second demo script in docs/DEMO_SCRIPT.md.', {
    x: 0.55, y: 1.38, w: 10, h: 0.3, fontSize: 12, color: C.muted, fontFace: F,
  });

  const scenes = [
    ['scene-1-arrive-1440.png', '1 · Offer arrives'],
    ['scene-2-fee-1440.png', '2 · ₹1,999 registration fee'],
    ['scene-3-scan-1440.png', '3 · Reads every line'],
    ['scene-4-flags-1440.png', '4 · Red flags lift out'],
    ['scene-5-domain-1440.png', '5 · Domain evidence'],
    ['scene-6-verdict-1440.png', '6 · Verdict, draft, next step'],
  ];
  const w = 3.95, h = w / 1.6;
  scenes.forEach(([file, cap], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.55 + col * 4.13;
    const y = 1.85 + row * 2.52;
    s.addShape(pptx.ShapeType.roundRect, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.36, rectRadius: 0.05, fill: { color: C.surface }, line: { color: C.border, width: 1 } });
    s.addImage({ path: path.join(SHOTS, file), x, y, w, h, sizing: { type: 'contain', w, h } });
    s.addText(cap, { x: x + 0.02, y: y + h + 0.02, w: w - 0.04, h: 0.26, fontSize: 9.5, color: C.muted, fontFace: F });
  });
}

// ---------- 4. How it works ----------
{
  const s = slide();
  header(s, '04 · How it works', 4);
  s.addText('Rules quote. A classifier gives a second opinion. The browser does the work.', {
    x: 0.55, y: 0.72, w: 12.2, h: 0.75, fontSize: 25, bold: true, color: C.white, fontFace: F,
  });

  const box = (x, y, w, h, title, sub, accent = C.blue) => {
    frame(s, x, y, w, h);
    s.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.05, fill: { color: accent }, line: { color: accent } });
    s.addText(title, { x: x + 0.15, y: y + 0.2, w: w - 0.3, h: 0.35, fontSize: 12.5, bold: true, color: C.white, fontFace: F });
    s.addText(sub, { x: x + 0.15, y: y + 0.55, w: w - 0.3, h: h - 0.65, fontSize: 10, color: C.muted, fontFace: F, lineSpacingMultiple: 1.15 });
  };
  const arrow = (x, y) => s.addText('→', { x, y, w: 0.3, h: 0.3, fontSize: 16, color: C.faint, fontFace: F, align: 'center' });

  // row 1: the on-device pipeline
  box(0.55, 1.65, 1.95, 1.35, 'Input', 'Text · PDF (5 MB) · screenshot', C.blueLight);
  arrow(2.5, 2.15);
  box(2.8, 1.65, 2.05, 1.35, 'Extract on device', 'pdfjs · tesseract.js (OCR)', C.blueLight);
  arrow(4.85, 2.15);
  box(5.15, 1.65, 2.0, 1.35, 'Rules engine', '14 signals · negation · Hinglish', C.red);
  box(5.15, 3.25, 2.0, 1.35, 'ML classifier', 'TF-IDF + logistic regression, runs in browser', C.blue);
  arrow(7.15, 2.15);
  box(7.45, 1.65, 2.0, 1.35, 'Combiner', 'level = max(rule, model); model capped at Medium');
  s.addText('↘', { x: 7.2, y: 3.1, w: 0.3, h: 0.3, fontSize: 15, color: C.faint, fontFace: F, align: 'center' });
  s.addText('→', { x: 9.45, y: 2.15, w: 0.3, h: 0.3, fontSize: 16, color: C.faint, fontFace: F, align: 'center' });
  box(9.75, 1.65, 2.95, 1.35, 'Report + drafts', 'Quoted flags · verdict · verification message · complaint draft', C.green);

  // row 2: domain path
  box(0.55, 3.25, 2.4, 1.35, 'Hostname only', 'Only the sender hostname leaves the device', C.amber);
  arrow(2.95, 3.8);
  box(3.25, 3.25, 2.65, 1.35, '/api/domain-check', 'DNS MX + RDAP · validated · rate limited', C.amber);
  arrow(5.9, 3.8);
  s.addText('merges into the same report — shown as "unknown" when it cannot tell', {
    x: 6.25, y: 3.55, w: 6.4, h: 0.7, fontSize: 11, color: C.muted, fontFace: F,
  });

  // privacy strip
  s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 5.05, w: 12.2, h: 1.35, rectRadius: 0.06, fill: { color: C.surface2 }, line: { color: C.border, width: 1 } });
  s.addText('Privacy by default', { x: 0.8, y: 5.18, w: 3, h: 0.3, fontSize: 12, bold: true, color: C.blueLight, fontFace: F });
  s.addText('Offer text is extracted, scored and drafted on the device. No database, no accounts, no offer text stored or logged. Only the hostname goes to the server. Text leaves the device only if the user opts into an AI explanation (quotes only; it cannot change the score).', {
    x: 0.8, y: 5.5, w: 11.7, h: 0.8, fontSize: 11.5, color: C.white, fontFace: F, lineSpacingMultiple: 1.2,
  });
}

// ---------- 5. Evidence ----------
{
  const s = slide();
  header(s, '05 · Evidence of accuracy', 5);
  s.addText('What we measured — and what it does not prove.', { x: 0.55, y: 0.72, w: 12, h: 0.7, fontSize: 28, bold: true, color: C.white, fontFace: F });
  s.addText('Synthetic fixtures written for this project: 40 tuning · 20 unseen · 40 adversarial. No tuning/unseen overlap (leakage test).', {
    x: 0.55, y: 1.4, w: 12, h: 0.3, fontSize: 12, color: C.muted, fontFace: F,
  });

  const head = (t) => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.blue }, fontSize: 12 } });
  const cell = (t, color = C.white) => ({ text: t, options: { color, fill: { color: C.surface }, fontSize: 12 } });
  const rows = [
    [head('System'), head('Unseen (n = 20)  P / R'), head('Adversarial (n = 40)  P / R'), head('False positives')],
    [cell('Rules'), cell('1.00 / 1.00'), cell('1.00 / 0.95'), cell('0')],
    [cell('Model'), cell('1.00 / 1.00'), cell('1.00 / 0.75', C.muted), cell('0')],
    [cell('Combined', C.blueLight), cell('1.00 / 1.00'), cell('1.00 / 1.00'), cell('0')],
  ];
  s.addTable(rows, {
    x: 0.55, y: 1.85, w: 12.2, h: 2.3, fontFace: F,
    border: { type: 'solid', color: C.border, pt: 1 },
    fill: { color: C.surface }, color: C.white,
    align: 'left', valign: 'middle', rowH: 0.5, colW: [2.6, 3.4, 3.4, 2.8], margin: 0.12,
  });

  const cards = [
    ['Synthetic, say so', 'These numbers come from self-written fixtures — not a claim about real-world accuracy.'],
    ['Small n', '20 unseen cases is too few for a general accuracy claim. Real consented samples: not collected yet.'],
    ['Every miss listed', 'Adversarial: rules miss a009 ("only 2 seats left"); model misses 5 Hinglish/OOD cases; combined resolves all 20.'],
  ];
  cards.forEach(([t, d], i) => {
    const x = 0.55 + i * 4.13;
    frame(s, x, 4.45, 3.95, 1.35);
    s.addText(t, { x: x + 0.18, y: 4.58, w: 3.6, h: 0.3, fontSize: 12.5, bold: true, color: C.white, fontFace: F });
    s.addText(d, { x: x + 0.18, y: 4.9, w: 3.6, h: 0.82, fontSize: 10.5, color: C.muted, fontFace: F, lineSpacingMultiple: 1.15 });
  });
  s.addText('Gates: typecheck · lint · 27 unit tests · build · 7 e2e passed, 1 skipped (OCR) · 0 vulnerabilities. Sources: docs/EVALUATION.md, docs/VERIFICATION.md.', {
    x: 0.55, y: 6.0, w: 12.2, h: 0.35, fontSize: 10, color: C.faint, fontFace: F,
  });
}

// ---------- 6. Difference from classifiers ----------
{
  const s = slide();
  header(s, '06 · Difference from classifiers', 6);
  s.addText('Not a label. Evidence you can check.', { x: 0.55, y: 0.72, w: 8, h: 0.7, fontSize: 30, bold: true, color: C.white, fontFace: F });
  s.addText('A score alone cannot tell a student what to do next. OfferProof points at the line and drafts the next step.', {
    x: 0.55, y: 1.4, w: 7.3, h: 0.6, fontSize: 12.5, color: C.muted, fontFace: F,
  });

  const items = [
    ['Quote-first', 'Every warning carries the exact characters, why it matters, and what to do next.'],
    ['Repeatable + second opinion', 'Rules and a trained classifier; level = max(rule, model), model capped at Medium.'],
    ['Domain evidence, or unknown', 'MX, registration age and official website — "unknown" when it cannot tell, never guessed.'],
    ['Never "safe"', 'It lists what it could not check instead of reassuring.'],
    ['Next step, drafted', 'Verification message and a cybercrime complaint (1930, cybercrime.gov.in).'],
    ['On-device by default', 'No offer text sent anywhere unless the user opts into an AI explanation.'],
  ];
  items.forEach(([t, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.55 + col * 3.75, y = 2.25 + row * 1.35;
    frame(s, x, y, 3.55, 1.18);
    s.addText(t, { x: x + 0.16, y: y + 0.1, w: 3.25, h: 0.3, fontSize: 12.5, bold: true, color: C.white, fontFace: F });
    s.addText(d, { x: x + 0.16, y: y + 0.4, w: 3.25, h: 0.72, fontSize: 10, color: C.muted, fontFace: F, lineSpacingMultiple: 1.12 });
  });

  frame(s, 8.75, 1.75, 3.95, 3.2);
  s.addImage({ path: path.join(SHOTS, 'scene-4-flags-1440.png'), x: 8.85, y: 1.85, w: 3.75, h: 2.34, sizing: { type: 'contain', w: 3.75, h: 2.34 } });
  s.addText('Each flag: signal, weight, exact quote.', { x: 8.85, y: 4.28, w: 3.75, h: 0.5, fontSize: 10, color: C.muted, fontFace: F });

  s.addShape(pptx.ShapeType.roundRect, { x: 8.75, y: 5.1, w: 3.95, h: 1.1, rectRadius: 0.06, fill: { color: C.surface2 }, line: { color: C.border, width: 1 } });
  s.addText('Why not a chatbot?', { x: 8.95, y: 5.2, w: 3.6, h: 0.3, fontSize: 11.5, bold: true, color: C.blueLight, fontFace: F });
  s.addText('Repeatable scores, exact quotes, domain checks, and it works without sending the offer anywhere.', { x: 8.95, y: 5.5, w: 3.6, h: 0.62, fontSize: 10, color: C.muted, fontFace: F });
}

// ---------- 7. Limits and roadmap ----------
{
  const s = slide();
  header(s, '07 · Limits and roadmap', 7);
  s.addText('What this does not do yet.', { x: 0.55, y: 0.72, w: 8, h: 0.7, fontSize: 30, bold: true, color: C.white, fontFace: F });

  const limits = [
    'Metrics are synthetic — not a real-world accuracy claim.',
    'Scammers can reword; domain and payment signals remain.',
    'OCR test skipped: tesseract.js worker did not load in Playwright; the code path stays, untested in CI.',
    'Model capped at Medium; High needs rule evidence.',
    'Hindi/Hinglish coverage is narrow; no Gujarati yet.',
    'RDAP gaps for some domains — shown as "unknown".',
    'Never declares an offer safe. Not legal advice. No named company is labelled a fraud.',
  ];
  const road = [
    'Real labelled samples (consented, anonymised)',
    'More languages',
    'Browser share target',
    'Shared rate-limit store as usage grows',
  ];

  frame(s, 0.55, 1.65, 7.3, 4.45);
  s.addText('LIMITS', { x: 0.8, y: 1.8, w: 3, h: 0.3, fontSize: 11, bold: true, color: C.redSoft, fontFace: F, charSpacing: 1.2 });
  s.addText(limits.map((t) => ({ text: t, options: { bullet: { code: '2022' }, breakLine: true, paraSpaceAfter: 8 } })), {
    x: 0.8, y: 2.15, w: 6.85, h: 3.85, fontSize: 12, color: C.white, fontFace: F, valign: 'top', lineSpacingMultiple: 1.15,
  });

  frame(s, 8.1, 1.65, 4.65, 4.45);
  s.addText('ROADMAP', { x: 8.35, y: 1.8, w: 3, h: 0.3, fontSize: 11, bold: true, color: C.blueLight, fontFace: F, charSpacing: 1.2 });
  s.addText(road.map((t, i) => ({ text: `${i + 1}. ${t}`, options: { breakLine: true, paraSpaceAfter: 14 } })), {
    x: 8.35, y: 2.2, w: 4.2, h: 2.0, fontSize: 13.5, color: C.white, fontFace: F, valign: 'top',
  });
  s.addText('Unvalidated: placement-cell model, no sales. Core needs no paid API.', {
    x: 8.35, y: 5.15, w: 4.2, h: 0.8, fontSize: 10.5, color: C.muted, fontFace: F,
  });
}

// ---------- 8. Team ----------
{
  const s = slide();
  header(s, '08 · Team', 8);
  s.addText('OfferProof', { x: 0.55, y: 1.45, w: 10, h: 1.0, fontSize: 52, bold: true, color: C.white, fontFace: F });
  s.addText('Check an internship offer before you pay.', { x: 0.55, y: 2.5, w: 10, h: 0.5, fontSize: 20, color: C.blueLight, fontFace: F });

  s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 3.45, w: 7.2, h: 1.3, rectRadius: 0.06, fill: { color: C.surface2 }, line: { color: C.blue, width: 1.5 } });
  s.addText('Team: <add your names>', { x: 0.85, y: 3.62, w: 6.6, h: 0.55, fontSize: 22, bold: true, color: C.white, fontFace: F });
  s.addText('Replace this placeholder (names, GitHub link, video link) before submitting.', { x: 0.85, y: 4.18, w: 6.6, h: 0.35, fontSize: 11, color: C.muted, fontFace: F });

  const facts = [
    ['Track', '03 · AI-Powered Cybersecurity'],
    ['Repo docs', 'EVALUATION.md · VERIFICATION.md · ARCHITECTURE.md'],
    ['Stack', 'Next.js · TypeScript · Tailwind · pdfjs · tesseract.js · scikit-learn'],
  ];
  facts.forEach(([k, v], i) => {
    const y = 5.05 + i * 0.5;
    s.addText(k, { x: 0.55, y, w: 1.2, h: 0.3, fontSize: 11, bold: true, color: C.faint, fontFace: F });
    s.addText(v, { x: 1.85, y, w: 10.5, h: 0.3, fontSize: 11.5, color: C.white, fontFace: F });
  });
}

await pptx.writeFile({ fileName: OUT });
console.log('wrote', OUT);
