#!/usr/bin/env node
/*
 * truekarim carousel renderer (no browser). Same look as tkcarousel.py: near black, cream type,
 * purple accent, Anton + Inter, 1080 x 1350 JPEG.
 * Usage: node tk.js spec.json outDir [face.jpg]
 * spec.json: {"name","kicker","cover":{"title","sub"},"points":[{"head","body"}],"end":{"head","body","cta"}}
 * Wrap words in [brackets] to colour them purple. The face photo is optional: without it the cover is type only.
 */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const F = (f, n) => GlobalFonts.registerFromPath(path.join(__dirname, 'fonts', f), n);
F('anton-latin-400-normal.woff', 'KitAnton');
F('inter-latin-500-normal.woff', 'KitInter500'); F('inter-latin-600-normal.woff', 'KitInter600');
F('inter-latin-700-normal.woff', 'KitInter700'); F('inter-latin-800-normal.woff', 'KitInter800');

const W = 1080, H = 1350, PAD = 84;
const BG = '#0d0c10', INK = '#F3EEE6', PURPLE = '#B79CFF', GREY = '#6f6a78', SOFT = '#d9d2e2', SUB = '#cfc8d8';

/* [word] marks purple. Returns [{t, hl}] word tokens. */
function tokens(text, upper) {
  const out = []; let hl = false;
  String(text || '').split(/(\[|\])/).forEach(part => {
    if (part === '[') { hl = true; return; } if (part === ']') { hl = false; return; }
    (upper ? part.toUpperCase() : part).split(/\s+/).filter(Boolean).forEach(w => out.push({ t: w, hl }));
  });
  return out;
}
function lay(c, toks, maxW) {
  const lines = []; let line = [], w = 0; const sp = c.measureText(' ').width;
  toks.forEach(k => { const kw = c.measureText(k.t).width; if (line.length && w + sp + kw > maxW) { lines.push(line); line = []; w = 0; } w += (line.length ? sp : 0) + kw; line.push(k); });
  if (line.length) lines.push(line); return lines;
}
function drawLines(c, lines, x, y, lh, color) {
  const sp = c.measureText(' ').width;
  lines.forEach((ln, i) => { let xx = x; ln.forEach(k => { c.fillStyle = k.hl ? PURPLE : color; c.fillText(k.t, xx, y + i * lh); xx += c.measureText(k.t).width + sp; }); });
}
/* Shrink a headline until it fits in maxLines. */
function fitHead(c, text, maxW, start, min, maxLines) {
  for (let s = start; s >= min; s -= 4) { c.font = s + 'px "KitAnton"'; const l = lay(c, tokens(text, true), maxW); if (l.length <= maxLines) return { size: s, lines: l }; }
  c.font = min + 'px "KitAnton"'; return { size: min, lines: lay(c, tokens(text, true), maxW) };
}
function spaced(c, text, x, y, gap, align) {
  const chars = String(text).split(''); const w = chars.reduce((a, ch) => a + c.measureText(ch).width + gap, -gap);
  let xx = align === 'right' ? x - w : x; chars.forEach(ch => { c.fillText(ch, xx, y); xx += c.measureText(ch).width + gap; });
}
function label(c, text, y, color, gap, align, x) { c.font = '26px "KitInter700"'; c.fillStyle = color; c.textBaseline = 'top'; spaced(c, text, x === undefined ? PAD : x, y, gap, align); }
function foot(c, text) { label(c, text, H - 70 - 26, GREY, 3); }
function cover(c, img, x, y, w, h) { const r = Math.max(w / img.width, h / img.height); const iw = img.width * r, ih = img.height * r; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw) / 2, y, iw, ih); c.restore(); }

function slideCover(c, sp, face) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  if (face) {
    cover(c, face, 0, 0, W, 900);
    const g = c.createLinearGradient(0, 0, 0, H);
    [[0, 'rgba(13,12,16,.25)'], [.25, 'rgba(13,12,16,0)'], [.45, 'rgba(13,12,16,.2)'], [.64, 'rgba(13,12,16,.92)'], [.70, BG], [1, BG]].forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  } else {
    const g = c.createRadialGradient(W * .85, H * .1, 0, W * .85, H * .1, W * .9); g.addColorStop(0, 'rgba(183,156,255,.28)'); g.addColorStop(1, 'rgba(183,156,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  label(c, sp.kicker, 78, face ? INK : PURPLE, 6);
  c.textBaseline = 'alphabetic';
  const head = fitHead(c, sp.cover.title, W - PAD * 2, 124, 84, face ? 4 : 6);
  const lh = head.size * 1.02;
  c.font = '38px "KitInter600"'; const subLines = lay(c, tokens(sp.cover.sub), W - PAD * 2); const slh = 38 * 1.3;
  const blockBottom = H - 190; const subH = subLines.length ? 28 + subLines.length * slh : 0;
  const top = blockBottom - subH - head.lines.length * lh;
  c.font = head.size + 'px "KitAnton"'; drawLines(c, head.lines, PAD, top + head.size * .9, lh, INK);
  c.font = '38px "KitInter600"'; drawLines(c, subLines, PAD, top + head.lines.length * lh + 28 + 38, slh, SUB);
  foot(c, 'SWIPE →');
}
function slidePoint(c, sp, n, total, p) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  label(c, sp.kicker, 78, PURPLE, 6);
  label(c, String(n).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'), 78, GREY, 4, 'right', W - PAD);
  c.textBaseline = 'alphabetic';
  c.font = '300px "KitAnton"'; c.fillStyle = PURPLE; c.globalAlpha = .95; c.fillText(String(n).padStart(2, '0'), PAD, 250 + 240); c.globalAlpha = 1;
  const head = fitHead(c, p.head, W - PAD * 2, 96, 64, 4); const lh = head.size * 1.02;
  let y = 250 + 240 + 40 + head.size * .9; c.font = head.size + 'px "KitAnton"'; drawLines(c, head.lines, PAD, y, lh, INK);
  y += (head.lines.length - 1) * lh + 40 + 42;
  c.font = '42px "KitInter500"'; drawLines(c, lay(c, tokens(p.body), W - PAD * 2), PAD, y + 10, 42 * 1.4, SOFT);
  foot(c, '@TRUEKARIM');
}
function slideEnd(c, sp) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  label(c, sp.kicker, 78, PURPLE, 6);
  c.textBaseline = 'alphabetic';
  const head = fitHead(c, sp.end.head, W - PAD * 2, 118, 76, 4); const lh = head.size * 1.02;
  let y = 300 + head.size * .9; c.font = head.size + 'px "KitAnton"'; drawLines(c, head.lines, PAD, y, lh, INK);
  y += (head.lines.length - 1) * lh + 40 + 42;
  c.font = '42px "KitInter500"'; const body = lay(c, tokens(sp.end.body), W - PAD * 2); drawLines(c, body, PAD, y + 10, 42 * 1.4, SOFT);
  y += 10 + (body.length - 1) * 42 * 1.4 + 70;
  if (sp.end.cta) {
    c.font = '40px "KitInter800"'; const tw = c.measureText(sp.end.cta).width; const bw = tw + 80, bh = 40 + 52;
    c.fillStyle = PURPLE; c.beginPath(); c.roundRect(PAD, y, bw, bh, bh / 2); c.fill();
    c.fillStyle = BG; c.textBaseline = 'middle'; c.fillText(sp.end.cta, PAD + 40, y + bh / 2 + 2); c.textBaseline = 'alphabetic';
  }
  foot(c, '@TRUEKARIM');
}

async function main() {
  const [specPath, outDir, facePath] = process.argv.slice(2);
  if (!specPath || !outDir) { console.error('Usage: node tk.js spec.json outDir [face.jpg]'); process.exit(2); }
  const sp = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  sp.kicker = String(sp.kicker || 'TRUEKARIM').toUpperCase();
  const face = facePath && fs.existsSync(facePath) ? await loadImage(facePath) : null;
  fs.mkdirSync(outDir, { recursive: true });
  const pts = sp.points || []; const files = [];
  const draws = [c => slideCover(c, sp, face), ...pts.map((p, i) => c => slidePoint(c, sp, i + 1, pts.length, p)), c => slideEnd(c, sp)];
  for (let i = 0; i < draws.length; i++) {
    const cv = createCanvas(W, H); draws[i](cv.getContext('2d'));
    const file = path.join(outDir, String(i + 1).padStart(2, '0') + '.jpg'); fs.writeFileSync(file, await cv.encode('jpeg', 92)); files.push(file);
  }
  const manifest = { name: sp.name || '', hook: sp.cover.title.replace(/[\[\]]/g, ''), face: !!face, files };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}
main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
