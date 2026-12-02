const FONT = { heavy: '800 X "Poppins", "Arial Black", sans-serif', bold: '700 X "Poppins", Arial, sans-serif', reg: '400 X "Poppins", Arial, sans-serif', cond: '400 X "Anton", "Impact", sans-serif', lex: '600 X "Lexend", Arial, sans-serif', lexr: '400 X "Lexend", Arial, sans-serif' };
const f = (k, px) => FONT[k].replace('X', px + 'px');
function wrap(c, text, maxW) {
  const out = []; String(text || '').split('\n').forEach(par => {
    const words = par.split(/\s+/).filter(Boolean); let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    if (line) out.push(line);
  }); return out;
}
function textBlock(c, text, x, y, maxW, lh, align) {
  const lines = wrap(c, text, maxW); c.textAlign = align || 'left';
  lines.forEach((l, i) => c.fillText(l, align === 'center' ? x + maxW / 2 : x, y + i * lh)); return lines.length * lh;
}
function fitFont(c, kind, text, maxW, maxLines, start, min) {
  for (let s = start; s >= min; s -= 2) { c.font = f(kind, s); if (wrap(c, text, maxW).length <= maxLines) return s; } return min;
}
function cover(c, img, x, y, w, h) {
  if (!img) return; const r = Math.max(w / img.width, h / img.height); const iw = img.width * r, ih = img.height * r;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); c.restore();
}
function fallbackCourt(c, x, y, w, h) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2f6fb5'); g.addColorStop(1, '#1d4f8c'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + w * .5, y + h * .2); c.lineTo(x + w * .5, y + h); c.moveTo(x + w * .08, y + h * .55); c.lineTo(x + w * .92, y + h * .55); c.stroke();
}
function playyMark(c, x, y, size) {
  if (logoImg) { c.drawImage(logoImg, x - size / 2, y - size / 2, size, size); return; }
  const g = c.createLinearGradient(x - size / 2, y, x + size / 2, y); g.addColorStop(0, '#9fb6ff'); g.addColorStop(1, '#e7a3ff');
  c.fillStyle = g; c.font = f('heavy', size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('p', x, y); c.textBaseline = 'alphabetic';
}
function pinkRule(c, cx, y, half, gap) { c.strokeStyle = '#ff6f9c'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - gap - half, y); c.lineTo(cx - gap, y); c.moveTo(cx + gap, y); c.lineTo(cx + gap + half, y); c.stroke(); }
function mark(c, x, y, r, ok, look) {
  c.save(); c.lineWidth = r * .16;
  if (look === 'filled') { c.fillStyle = ok ? '#2ee6ff' : '#ff6fb5'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#0b0b11'; }
  else if (look === 'box') { c.fillStyle = ok ? '#00ff85' : '#fd83a3'; c.fillRect(x - r, y - r, r * 2, r * 2); c.strokeStyle = '#000'; }
  else if (look === 'boxdark') { c.fillStyle = ok ? '#050505' : '#fd83a3'; c.fillRect(x - r, y - r, r * 2, r * 2); c.strokeStyle = ok ? '#00ff85' : '#050505'; }
  else { c.strokeStyle = ok ? '#3fbf6f' : '#e5484d'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  c.beginPath();
  if (ok) { c.moveTo(x - r * .45, y + r * .02); c.lineTo(x - r * .1, y + r * .38); c.lineTo(x + r * .5, y - r * .35); }
  else { c.moveTo(x - r * .38, y - r * .38); c.lineTo(x + r * .38, y + r * .38); c.moveTo(x + r * .38, y - r * .38); c.lineTo(x - r * .38, y + r * .38); }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function rows(c, list, x, y, maxW, size, color, look, gap) {
  let yy = y; c.textAlign = 'left';
  (list || []).forEach(r => {
    c.font = f(look === 'filled' ? 'lexr' : (look === 'box' || look === 'boxdark') ? 'lex' : 'reg', size); c.fillStyle = color;
    const lines = wrap(c, r.text, maxW - size * 1.7);
    mark(c, x + size * .5, yy - size * .32, size * .5, !!r.ok, look);
    lines.forEach((l, i) => c.fillText(l, x + size * 1.5, yy + i * size * 1.3));
    yy += lines.length * size * 1.3 + (gap || size * .7);
  }); return yy;
}
function dots(c, n, i, y, colorOn, colorOff) { const w = 26, g = 12, total = n * w + (n - 1) * g; let x = (STUDIO.W - total) / 2; for (let k = 0; k < n; k++) { c.fillStyle = k === i ? colorOn : colorOff; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, 8, 4) : c.rect(x, y, w, 8); c.fill(); x += w + g; } }

/* ----- styles ----- */
async function drawSlide(cv, deck, idx, style, sp) {
  sp = sp || spec(deck, 'TikTok'); if (cv.height !== sp.H) cv.height = sp.H; cv.width = STUDIO.W; cv.style.aspectRatio = '1080 / ' + sp.H;
  const c = cv.getContext('2d'); const W = STUDIO.W, H = sp.H; const safe = !!sp.safe; const s = deck.slides[idx]; const n = deck.slides.length;
  c.clearRect(0, 0, W, H); c.textBaseline = 'alphabetic';
  const img = s.photo ? await photoImg(s.photo) : null;
  const PAD = safe ? 120 : 96;
  if (style === 'clean') {
    if (s.kind === 'cover') {
      img ? cover(c, img, 0, 0, W, H) : fallbackCourt(c, 0, 0, W, H);
      const g = c.createLinearGradient(0, H * (safe ? .2 : .38), 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.82)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      /* lay the cover text out from the bottom up so a 3 line title plus a 2 line subline never runs off the slide */
      const fs = fitFont(c, 'heavy', s.title, W - PAD * 2, 3, 84, 56); c.font = f('heavy', fs); const tl = wrap(c, s.title, W - PAD * 2).length; const lh = fs * 1.18;
      c.font = f('reg', 40); const sl = s.sub ? wrap(c, s.sub, W - PAD * 2).length : 0;
      const bottom = safe ? H * .7 : H - 72; const below = (tl - 1) * lh + (sl ? lh + 30 + (sl - 1) * 52 : 0);
      const ty = Math.min(H * (safe ? .5 : .73), bottom - below);
      c.fillStyle = '#c9b8ff'; c.font = f('heavy', 30); c.textAlign = 'center'; c.fillText('PLAYY', W / 2, ty - H * .075 - (fs - 84) * .2); pinkRule(c, W / 2, ty - H * .085 - (fs - 84) * .2, 190, 90);
      c.font = f('heavy', fs); c.fillStyle = '#fff';
      const h1 = textBlock(c, s.title, PAD, ty, W - PAD * 2, lh, 'center');
      if (s.sub) { c.font = f('reg', 40); c.fillStyle = 'rgba(255,255,255,.92)'; textBlock(c, s.sub, PAD, ty + h1 + 30, W - PAD * 2, 52, 'center'); }
    } else {
      c.fillStyle = '#fafafa'; c.fillRect(0, 0, W, H);
      const py = s.kind === 'cta' ? 380 : (H >= 1900 ? 780 : 700);
      img ? cover(c, img, 0, py, W, H - py) : fallbackCourt(c, 0, py, W, H - py);
      const g = c.createLinearGradient(0, py, 0, py + 300); g.addColorStop(0, 'rgba(250,250,250,1)'); g.addColorStop(1, 'rgba(250,250,250,0)'); c.fillStyle = g; c.fillRect(0, py, W, 300);
      pinkRule(c, W / 2, 112, 210, 70); playyMark(c, W / 2, 112, 96);
      c.fillStyle = '#0a0a0a';
      if (s.kind === 'cta') {
        const fs = fitFont(c, 'heavy', s.title, W - PAD * 2, 3, 62, 44); c.font = f('heavy', fs); textBlock(c, s.title, PAD, 250, W - PAD * 2, fs * 1.2, 'center');
        c.font = f('heavy', 40); c.fillStyle = '#fff'; c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; c.fillText(s.button || 'Download at joinplayy.com', W / 2, safe ? H * .7 : H - 150); c.shadowBlur = 0;
      } else {
        const ht = deck.format === 'A' ? String(s.heading).toUpperCase() : String(s.heading);
        const fs = fitFont(c, 'heavy', ht, W - PAD * 2, 2, 80, 54); c.font = f('heavy', fs);
        const hh = textBlock(c, ht, PAD, 268, W - PAD * 2, fs * 1.15, 'center');
        let y = 268 + hh + 40;
        if (s.body) { c.font = f('reg', 46); c.fillStyle = '#222'; y += textBlock(c, s.body, PAD, y, W - PAD * 2, 60, 'center'); }
        if (s.rows && s.rows.length) rows(c, s.rows, PAD - 20, y + 16, W - PAD * 2 + 40, 46, '#111', 'outline', 36);
      }
    }
  } else if (style === 'gradient') {
    c.fillStyle = '#0b0b11'; c.fillRect(0, 0, W, H);
    let g = c.createRadialGradient(W * .1, H * .05, 0, W * .1, H * .05, W * .9); g.addColorStop(0, 'rgba(94,43,133,.55)'); g.addColorStop(1, 'rgba(94,43,133,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(W * .95, H * .95, 0, W * .95, H * .95, W * .8); g.addColorStop(0, 'rgba(13,110,120,.5)'); g.addColorStop(1, 'rgba(13,110,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 40; x < W; x += 56) for (let y = 40; y < H; y += 56) c.fillRect(x, y, 3, 3);
    const grad = (x0, x1) => { const q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#2ee6ff'); q.addColorStop(1, '#ff7ad9'); return q; };
    const swipe = () => { c.font = f('lex', 30); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText('Swipe →', W - PAD, safe ? H * .74 : H - 110); };
    if (s.kind === 'cover') {
      const words = String(s.title || '').toUpperCase().split(/\s+/); const last = words.pop();
      const fs = fitFont(c, 'cond', s.title.toUpperCase(), W - PAD * 2, 5, 190, 110); c.font = f('cond', fs);
      const lines = wrap(c, words.concat([last]).join(' '), W - PAD * 2); let y = 300;
      lines.forEach((l, i) => { c.textAlign = 'left'; c.fillStyle = i === lines.length - 1 ? grad(PAD, PAD + c.measureText(l).width) : '#fff'; c.fillText(l, PAD, y); y += fs * .98; });
      if (s.sub) { c.font = f('lexr', 42); c.fillStyle = '#b9b9c6'; textBlock(c, s.sub, PAD, y + 40, W - PAD * 2, 56); }
      swipe();
    } else if (s.kind === 'cta') {
      c.save(); c.beginPath(); (c.roundRect ? c.roundRect(PAD, 380, 190, 190, 44) : c.rect(PAD, 380, 190, 190)); c.clip(); c.fillStyle = grad(PAD, PAD + 190); c.fillRect(PAD, 380, 190, 190); c.restore(); playyMark(c, PAD + 95, 475, 150);
      c.font = f('lex', 40); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('Playy', PAD + 230, 460); c.font = f('lexr', 34); c.fillStyle = '#c9c9d6'; c.fillText('@playy.now', PAD + 230, 510);
      const fs = fitFont(c, 'lex', s.title, W - PAD * 2, 3, 72, 50); c.font = f('lex', fs); c.fillStyle = '#fff'; const hh = textBlock(c, s.title, PAD, 720, W - PAD * 2, fs * 1.15);
      if (s.sub) { c.font = f('lexr', 38); c.fillStyle = '#b9b9c6'; textBlock(c, s.sub, PAD, 720 + hh + 30, W - PAD * 2, 50); }
      const bt = s.button || 'Download link is in the bio'; c.font = f('lex', 38); const bw = c.measureText(bt).width + 80;
      c.fillStyle = grad(PAD, PAD + bw); c.beginPath(); const by = safe ? H * .62 : H - 300; (c.roundRect ? c.roundRect(PAD, by, bw, 92, 16) : c.rect(PAD, by, bw, 92)); c.fill(); c.fillStyle = '#0b0b11'; c.fillText(bt, PAD + 40, by + 60);
    } else {
      let y = 300;
      if (s.n !== null && s.n !== undefined && s.n !== '') {
        c.font = f('cond', 260); c.textAlign = 'left'; const nw = c.measureText(String(s.n)).width; c.fillStyle = grad(PAD, PAD + nw); c.fillText(String(s.n), PAD, 470);
        c.font = f('lex', 30); c.fillStyle = '#b9b9c6'; c.fillText(String(s.label || ('LEVEL ' + s.n)).toUpperCase().split('').join(' '), PAD + nw + 40, 330);
        const fs = fitFont(c, 'lex', s.heading, W - PAD * 2 - nw - 40, 2, 70, 46); c.font = f('lex', fs); c.fillStyle = '#fff'; textBlock(c, s.heading, PAD + nw + 40, 410, W - PAD * 2 - nw - 40, fs * 1.1);
        y = 600;
      } else {
        const fs = fitFont(c, 'lex', s.heading, W - PAD * 2, 3, 84, 54); c.font = f('lex', fs); c.fillStyle = '#fff'; y += textBlock(c, s.heading, PAD, y, W - PAD * 2, fs * 1.12) + 30;
      }
      if (s.body) { c.font = f('lexr', 42); c.fillStyle = '#c9c9d6'; y += textBlock(c, s.body, PAD, y, W - PAD * 2, 58) + 30; }
      if (s.rows && s.rows.length) rows(c, s.rows, PAD, y + 20, W - PAD * 2, 42, '#f2f2f7', 'filled', 30);
      const items = n - 2, k = idx - 1; if (items > 0 && k >= 0) { for (let i = 0; i < items; i++) { c.fillStyle = i <= k ? grad(PAD, PAD + 600) : 'rgba(255,255,255,.18)'; c.beginPath(); (c.roundRect ? c.roundRect(PAD + i * 62, safe ? H * .7 : H - 124, 50, 10, 5) : c.rect(PAD + i * 62, safe ? H * .7 : H - 124, 50, 10)); c.fill(); } }
      swipe();
    }
  } else if (style === 'loud') {
    const green = '#00ff85', pink = '#fd83a3', ink = '#050505';
    const bgc = s.kind === 'item' ? (idx % 2 ? ink : green) : green; const fg = bgc === ink ? '#fff' : ink;
    c.fillStyle = bgc; c.fillRect(0, 0, W, H);
    c.fillStyle = bgc === ink ? green : ink; c.font = f('heavy', 30); c.textAlign = 'left'; c.fillText('PLAYY', PAD, 120); c.textAlign = 'right'; c.fillText(idx + 1 + '/' + n, W - PAD, 120);
    const sticker = (txt, x, y, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.font = f('heavy', 38); const tw = c.measureText(txt).width; c.fillStyle = pink; c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); (c.roundRect ? c.roundRect(-tw / 2 - 30, -46, tw + 60, 80, 14) : c.rect(-tw / 2 - 30, -46, tw + 60, 80)); c.fill(); c.stroke(); c.fillStyle = ink; c.textAlign = 'center'; c.fillText(txt, 0, 12); c.restore(); };
    if (s.kind === 'cover') {
      const fs = fitFont(c, 'cond', s.title.toUpperCase(), W - PAD * 2, 5, 210, 120); c.font = f('cond', fs); c.fillStyle = fg;
      const hh = textBlock(c, s.title.toUpperCase(), PAD, 330, W - PAD * 2, fs * .96);
      sticker(s.sub ? short(s.sub, 40).toUpperCase() : 'SEND THIS TO YOUR GROUP CHAT', W / 2, Math.min(safe ? H * .7 : H - 170, 330 + hh + 60), -0.06);
    } else if (s.kind === 'cta') {
      const fs = fitFont(c, 'cond', s.title.toUpperCase(), W - PAD * 2, 4, 170, 100); c.font = f('cond', fs); c.fillStyle = fg; textBlock(c, s.title.toUpperCase(), PAD, 360, W - PAD * 2, fs * .96);
      sticker((s.button || 'joinplayy.com').toUpperCase(), W / 2, safe ? H * .68 : H - 230, 0.05);
    } else {
      const fs = fitFont(c, 'cond', s.heading.toUpperCase(), W - PAD * 2, 3, 150, 90); c.font = f('cond', fs); c.fillStyle = fg;
      let y = 320 + textBlock(c, s.heading.toUpperCase(), PAD, 320, W - PAD * 2, fs * .98) + 40;
      if (s.body) { c.font = f('lex', 46); c.fillStyle = fg; y += textBlock(c, s.body, PAD, y, W - PAD * 2, 62) + 30; }
      if (s.rows && s.rows.length) rows(c, s.rows, PAD, y + 20, W - PAD * 2, 46, fg, bgc === ink ? 'box' : 'boxdark', 40);
    }
  } else { /* minimal */
    const accent = '#5e2b85'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
    c.font = f('lex', 32); c.fillStyle = accent; c.textAlign = 'left'; c.fillText('playy', PAD, 130); c.textAlign = 'right'; c.fillStyle = '#9a9aa5'; c.font = f('lexr', 30); c.fillText(idx + 1 + ' / ' + n, W - PAD, 130);
    if (s.kind === 'cover' || s.kind === 'cta') {
      const t = s.title; const fs = fitFont(c, 'bold', t, W - PAD * 2, 4, 104, 64); c.font = f('bold', fs); c.fillStyle = '#0a0a0a';
      const lines = wrap(c, t, W - PAD * 2); const top = H / 2 - lines.length * fs * 1.12 / 2; lines.forEach((l, i) => { c.textAlign = 'left'; c.fillText(l, PAD, top + i * fs * 1.12 + fs * .8); });
      const sub = s.kind === 'cta' ? (s.button || 'joinplayy.com') : s.sub; if (sub) { c.font = f('lexr', 40); c.fillStyle = s.kind === 'cta' ? accent : '#6b6b75'; textBlock(c, sub, PAD, top + lines.length * fs * 1.12 + 60, W - PAD * 2, 54); }
    } else {
      const truth = (s.rows || []).filter(r => r.ok).map(r => r.text).join(' ');
      const myth = (s.rows || []).filter(r => !r.ok).map(r => r.text).join(' ');
      const main = truth || s.body || s.heading; const head = truth || s.body ? s.heading : '';
      c.textAlign = 'left'; let y = 430;
      if (head) { c.font = f('lex', 34); c.fillStyle = accent; y += textBlock(c, (s.n ? s.n + ' · ' : '') + head.toUpperCase(), PAD, y, W - PAD * 2, 46) + 40; }
      if (myth) { c.font = f('lexr', 40); c.fillStyle = '#a3a3ad'; const ly = y; const h2 = textBlock(c, myth, PAD, y, W - PAD * 2, 54); c.strokeStyle = '#c3c3cb'; c.lineWidth = 3; wrap(c, myth, W - PAD * 2).forEach((l, i) => { c.beginPath(); c.moveTo(PAD, ly + i * 54 - 14); c.lineTo(PAD + c.measureText(l).width, ly + i * 54 - 14); c.stroke(); }); y += h2 + 40; }
      const fs = fitFont(c, 'bold', main, W - PAD * 2, 6, 76, 50); c.font = f('bold', fs); c.fillStyle = '#0a0a0a'; textBlock(c, main, PAD, y + fs * .3, W - PAD * 2, fs * 1.2);
    }
  }
}

