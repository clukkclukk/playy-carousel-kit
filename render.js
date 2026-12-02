#!/usr/bin/env node
/*
 * Playy carousel kit: renders a Hub deck file to 1080 x 1350 JPEG slides with no browser.
 * Usage: node render.js deck.json outDir
 * deck.json is the file the daily task writes (date, when, format, style, photos, deck{title, sub, slides, cta, ...}).
 * The drawing code in hubdraw.js is copied verbatim from the Hub's Carousel Studio, so slides look the same.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const ROOT = __dirname;
/* One family name per weight: a machine may already have its own Poppins installed, which would win over ours. */
const FONTS = [
  ['poppins-latin-400-normal.woff', 'KitPoppins400'], ['poppins-latin-700-normal.woff', 'KitPoppins700'], ['poppins-latin-800-normal.woff', 'KitPoppins800'],
  ['lexend-latin-400-normal.woff', 'KitLexend400'], ['lexend-latin-600-normal.woff', 'KitLexend600'], ['anton-latin-400-normal.woff', 'KitAnton'],
];
const FONT_LINE = `const FONT = { heavy: 'X "KitPoppins800"', bold: 'X "KitPoppins700"', reg: 'X "KitPoppins400"', cond: 'X "KitAnton"', lex: 'X "KitLexend600"', lexr: 'X "KitLexend400"' };`;
FONTS.forEach(([f, name]) => GlobalFonts.registerFromPath(path.join(ROOT, 'fonts', f), name));

const BUNDLED = fs.readdirSync(path.join(ROOT, 'bg')).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4));
const COVERS = ['dusk-court', 'indoor-court', 'courts-aerial', 'golden-court', 'dubai-court', 'court-birdseye', 'court-topdown', 'net-side', 'ball-wall', 'grip'];
const SIZES = { '4:5': 1350, '3:4': 1440, '9:16': 1920 };
const STYLES = ['clean', 'gradient', 'loud', 'minimal'];

function normalizeDeck(q) {
  const p = q.deck || {};
  const slides = [{ kind: 'cover', title: String(p.title || 'Untitled'), sub: String(p.sub || '') }];
  (p.slides || []).forEach(x => slides.push({ kind: 'item', heading: String(x.heading || ''), body: String(x.body || ''), n: x.n === undefined || x.n === null || x.n === '' ? null : x.n, label: x.label || '', rows: (x.rows || []).map(r => ({ ok: !!r.ok, text: String(r.text || '') })) }));
  const cta = p.cta || {};
  slides.push({ kind: 'cta', title: String(cta.title || 'Your padel crew lives on Playy.'), sub: String(cta.sub || ''), button: String(cta.button || 'Download at joinplayy.com') });
  const seed = Math.floor(Math.random() * 97);
  const pick = (i, cover) => { const pool = BUNDLED.filter(k => cover ? COVERS.includes(k) : !COVERS.includes(k)); const all = pool.length ? pool : BUNDLED; return all[(i * 7 + seed) % all.length]; };
  const ph = q.photos || {}; const ok = k => k && BUNDLED.includes(k);
  slides.forEach((s, i) => {
    const want = i === 0 ? ph.cover : (i === slides.length - 1 ? ph.cta : (ph.items || [])[i - 1]);
    s.photo = ok(want) ? want : pick(i, s.kind === 'cover');
  });
  const style = STYLES.includes(q.style) ? q.style : 'clean';
  return { format: q.format || 'B', style, styleIG: STYLES.includes(q.styleIG) ? q.styleIG : style, niche: q.niche || '', sizes: { TikTok: '4:5', Instagram: '4:5' }, slides };
}

async function main() {
  const [deckPath, outDir] = process.argv.slice(2);
  if (!deckPath || !outDir) { console.error('Usage: node render.js deck.json outDir'); process.exit(2); }
  const q = JSON.parse(fs.readFileSync(deckPath, 'utf8'));
  const deck = normalizeDeck(q);
  const platform = q.platform === 'Instagram' ? 'Instagram' : 'TikTok';
  fs.mkdirSync(outDir, { recursive: true });

  const imgs = {};
  const ctx = {
    STUDIO: { W: 1080, H: 1350 },
    logoImg: await loadImage(path.join(ROOT, 'logo.png')),
    photoImg: async key => { if (!imgs[key]) imgs[key] = loadImage(path.join(ROOT, 'bg', key + '.jpg')); return imgs[key]; },
    spec: (d, pl) => { const ig = pl === 'Instagram'; return { pl, H: SIZES[(d.sizes || {})[pl] || '4:5'] || 1350, style: ig ? (d.styleIG || d.style) : d.style, safe: ig }; },
    short: (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; },
    Math, String, Number, Array, Object, JSON, console,
  };
  vm.createContext(ctx);
  const code = fs.readFileSync(path.join(ROOT, 'hubdraw.js'), 'utf8').replace(/^const FONT = .*$/m, FONT_LINE);
  vm.runInContext(code + '\n;this.drawSlide = drawSlide;', ctx);

  const sp = ctx.spec(deck, platform);
  const style = sp.style;
  const files = [];
  for (let i = 0; i < deck.slides.length; i++) {
    const cv = createCanvas(1080, sp.H);
    cv.style = {};
    await ctx.drawSlide(cv, deck, i, style, sp);
    const file = path.join(outDir, String(i + 1).padStart(2, '0') + '.jpg');
    fs.writeFileSync(file, await cv.encode('jpeg', 90));
    files.push(file);
  }
  const caption = platform === 'TikTok'
    ? { title: (String(q.deck.ttTitle || '').trim() || deck.slides[0].title).slice(0, 90), text: String(q.deck.ttDesc || '') }
    : { text: String(q.deck.igCaption || '') };
  const manifest = { platform, when: q.when || '', style, format: deck.format, hook: deck.slides[0].title, photos: deck.slides.map(s => s.photo), files, caption };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
