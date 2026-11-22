// HUD / label / caption yang dipakai ulang. Digambar di canvas 2D overlay setelah render 3D. Koordinat 1080x1920.
export const HUD_W = 1080, HUD_H = 1920, YEL = '#ffd24a', BLU = '#8fdcff', KEY = '#5aa9ff';
const MONO = 'JBM, "JetBrains Mono", monospace', SANS = 'InterX, Inter, sans-serif';
export async function loadHudAssets(minimapSrc) {
  const f1 = new FontFace('JBM', 'url(' + new URL('./fonts/JetBrainsMono.ttf', import.meta.url).href + ')', { weight: '100 800' }), f2 = new FontFace('InterX', 'url(' + new URL('./fonts/Inter.ttf', import.meta.url).href + ')', { weight: '100 900' });
  await Promise.all([f1.load().then(f => document.fonts.add(f)), f2.load().then(f => document.fonts.add(f))]);
  let mini = null; if (minimapSrc) mini = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = minimapSrc; });
  return { mini };
}
export function makeOverlay() { const c = document.createElement('canvas'); c.width = HUD_W; c.height = HUD_H; c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:auto;pointer-events:none'; document.body.appendChild(c); return c; }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), eo = t => 1 - Math.pow(1 - cl(t), 3), eio = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const sp = (x, px) => { x.letterSpacing = px + 'px'; };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const shadow = (x, on, blur = 10, col = 'rgba(0,0,0,.55)') => { x.shadowColor = on ? col : 'transparent'; x.shadowBlur = on ? blur : 0; };

// breadcrumb "IKAN MAS › SAAT NGOBROL"
export function breadcrumb(x, a, b, t, X = 54, Y = 240) {
  x.save(); x.globalAlpha = eo(t / .3); x.font = '800 32px ' + MONO; sp(x, 3.5); x.textBaseline = 'alphabetic'; shadow(x, true, 6);
  x.fillStyle = '#fff'; x.fillText(a, X, Y); let w = x.measureText(a + ' ').width; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText('›', X + w, Y); w += x.measureText('› ').width; x.fillStyle = YEL; x.fillText(b, X + w, Y); x.restore();
}
// penghitung zoom yang berguling; value desimal, bagian pecahan menggulung digit
export function zoomCounter(x, value, t, { X = 54, Y = 318, plate = false } = {}) {
  x.save(); x.globalAlpha = eo(t / .3); const n = Math.floor(value), fr = value - n, big = '84px', h = 88;
  const w1 = (() => { x.font = '700 ' + big + ' ' + MONO; sp(x, 0); return x.measureText('×' + Math.max(n, 1)).width; })(), wz = 100;
  
  x.save(); x.beginPath(); x.rect(X - 4, Y - 72, w1 + 24, 94); x.clip(); shadow(x, !plate, 6);
  x.font = '700 ' + big + ' ' + MONO; x.fillStyle = '#fff'; x.fillText('×' + n, X, Y - fr * h); if (fr > 0) { x.globalAlpha *= fr; x.fillText('×' + (n + 1), X, Y + (1 - fr) * h); } x.restore();
  x.font = '700 28px ' + MONO; sp(x, 2); x.fillStyle = '#a9bac5'; x.fillText('ZOOM', X + w1 + 16, Y - 4); x.restore();
}
// lencana minimap bulat kanan atas
export function minimap(x, img, dot, t, { cx = 800, cy = 330, r = 100, l1 = 'POSISI DI', l2 = 'BAWAH DERMAGA' } = {}) {
  x.save(); x.globalAlpha = eo(t / .35); const sc = .85 + .15 * eo(t / .35);
  x.translate(cx, cy); x.scale(sc, sc); x.translate(-cx, -cy); shadow(x, true, 16, 'rgba(0,0,0,.4)');
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#2a4452'; x.fill(); shadow(x, false);
  x.save(); x.beginPath(); x.arc(cx, cy, r - 2, 0, 7); x.clip(); if (img) x.drawImage(img, cx - r, cy - r, 2 * r, 2 * r);
  if (dot) { x.beginPath(); x.arc(cx - r + dot[0] * 2 * r, cy - r + dot[1] * 2 * r, 9, 0, 7); x.fillStyle = 'rgba(255,210,74,.35)'; x.fill(); x.beginPath(); x.arc(cx - r + dot[0] * 2 * r, cy - r + dot[1] * 2 * r, 5, 0, 7); x.fillStyle = YEL; x.fill(); } x.restore();
  x.lineWidth = 5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
  x.font = '800 22px ' + MONO; sp(x, 2); x.textAlign = 'center'; x.fillStyle = '#fff'; shadow(x, true, 5); x.fillText(l1, cx, cy + r + 38); x.fillText(l2, cx, cy + r + 68); x.restore();
}
// label anatomi: titik jangkar + garis ke ujung garis bawah, judul mono (diketik), subjudul sans (memudar)
export function label(x, L, t) {
  const { ax, ay, bx, uy, attach = 'l', title, sub, color = '#fff', below = false } = L;
  if (L.scale && L.scale !== 1) { const k = L.scale; x.save(); x.scale(k, k); label(x, { ...L, scale: 1, ax: ax / k, ay: ay / k, bx: bx / k, uy: uy / k, via: L.via && [L.via[0] / k, L.via[1] / k] }, t); x.restore(); return; }   // scale: label lebih kecil (layout stack)
  x.save(); x.font = '800 44px ' + MONO; sp(x, 3); const tw = x.measureText(title).width; x.font = '500 28px ' + SANS; sp(x, 0); const sw = x.measureText(sub).width; const w = Math.max(tw, sw) + 10;
  const ex = attach === 'l' ? bx : bx + w, p1 = eo(t / .25), tLine = t - .25;   // garis tergambar 0.25 s
  x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 2; x.lineCap = 'round'; shadow(x, true, 4);
  if (L.via) { const pts = [[ex, uy], L.via, [ax, ay]], len = [Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])]; let d = (len[0] + len[1]) * p1; x.beginPath(); x.moveTo(ex, uy);
    for (let k = 0; k < 2 && d > 0; k++) { const f = Math.min(1, d / len[k]); x.lineTo(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f); d -= len[k]; } x.stroke(); }
  else { const lx = ex + (ax - ex) * p1, ly = uy + (ay - uy) * p1; x.beginPath(); x.moveTo(ex, uy); x.lineTo(lx, ly); x.stroke(); }                // garis diagonal dari ujung underline ke jangkar
  x.beginPath(); x.moveTo(bx, uy); x.lineTo(bx + w * eo(t / .25), uy); x.stroke();                                                          // underline
  if (p1 > .98) { x.beginPath(); x.arc(ax, ay, 3.5, 0, 7); x.fillStyle = '#fff'; x.fill(); }
  const nch = Math.floor(Math.max(0, tLine) * 30), ty = below ? uy + 42 : uy - 46, sy = below ? uy + 72 : uy - 14, ty2 = below ? uy + 42 : uy - 46;
  x.font = '800 44px ' + MONO; sp(x, 3); x.fillStyle = color; x.fillText(title.slice(0, nch), bx, below ? uy + 56 : uy - 58);
  const sa = cl((tLine - title.length / 30) / .3); x.globalAlpha = sa; x.font = '500 28px ' + SANS; sp(x, 0); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillText(sub, bx, below ? uy + 94 : uy - 14); x.restore();
}
// judul besar konsep: kicker + baris dengan kata kunci [biru] + pil
export function bigTitle(x, T, t) {
  x.save(); const X = T.x ?? 54; let y = T.y;
  x.globalAlpha = eo(t / .3); x.font = '800 32px ' + MONO; sp(x, 4); x.fillStyle = '#6db8ff'; shadow(x, true, 6); x.fillRect(X, y - 11, 40, 4); x.fillText('KITA BONGKAR', X + 58, y); y += 120;
  T.lines.forEach((ln, i) => { const ti = cl((t - .15 - i * .12) / .35); x.globalAlpha = ti; x.save(); x.translate(0, (1 - eo(ti)) * 26); x.font = '900 118px ' + SANS; sp(x, -2); let px = X;
    ln.split(/(\[[^\]]+\])/).filter(Boolean).forEach(seg => { const key = seg[0] === '['; const s = key ? seg.slice(1, -1) : seg; const yy = y + i * 128; if (key) { shadow(x, true, 40, 'rgba(109,184,255,.9)'); x.fillStyle = '#6db8ff'; x.fillText(s, px, yy); shadow(x, false); x.fillStyle = 'rgba(10,30,70,.65)'; x.fillRect(px, yy + 12, x.measureText(s).width, 5); x.fillStyle = '#6db8ff'; x.fillText(s, px, yy); } else { shadow(x, true, 14, 'rgba(0,0,0,.5)'); x.fillStyle = '#fff'; x.fillText(s, px, yy); } px += x.measureText(s).width; }); x.restore(); });
  const py = y + T.lines.length * 128 - 60; x.globalAlpha = cl((t - .6) / .3); x.font = '800 30px ' + MONO; sp(x, 3); const pw = x.measureText(T.pill).width + 52; shadow(x, false);
  x.fillStyle = 'rgba(20,50,110,.45)'; rr(x, X, py, pw, 66, 12); x.fill(); x.strokeStyle = '#6db8ff'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff'; x.fillText(T.pill, X + 26, py + 44); x.restore();
}
// callout angka (r_16): angka mono bold kuning pudar + 2 baris kecil; atau judul kuning + subjudul
export function callout(x, C, t) {
  x.save(); x.globalAlpha = eo(t / .35) * (C.alpha ?? 1); const X = C.x, Y = C.y; shadow(x, true, 8);
  x.font = '700 92px ' + MONO; sp(x, 0); x.fillStyle = 'rgba(255,210,74,.78)'; x.fillText(C.big, X, Y); x.font = '500 22px ' + MONO; sp(x, 3); x.fillStyle = 'rgba(190,205,215,.8)'; x.fillText(C.l1, X, Y + 46); x.fillText(C.l2, X, Y + 78); x.restore();
}
// caption per kata + sitasi
export function caption(x, words, t, { y = 1590, cx = 540 } = {}) {
  x.save(); x.textAlign = 'left'; x.font = '800 64px ' + SANS; sp(x, 0); shadow(x, true, 14, 'rgba(0,0,0,.65)');
  const full = words.map(w => w.w).join(' '), tw = x.measureText(full).width; let px = cx - tw / 2;
  words.forEach((w, i) => { const a = cl((t - (w.t ?? i * .25)) / .15); x.globalAlpha = a; x.fillStyle = w.key ? YEL : '#fff'; x.fillText(w.w, px, y); px += x.measureText(w.w + ' ').width; }); x.restore();
}
export function citation(x, text, { y = 1500, X = 54, maxW = 851 } = {}) {
  x.save(); x.font = '400 16px ' + SANS; sp(x, 0); x.fillStyle = 'rgba(200,212,220,.85)'; shadow(x, true, 4); const ws = text.split(' '); let line = '', yy = y;
  for (const w of ws) { const tst = line ? line + ' ' + w : w; if (x.measureText(tst).width > maxW && line) { x.fillText(line, X, yy); yy += 22; line = w; } else line = tst; } x.fillText(line, X, yy); x.restore();
}
// elips jendela pandang di permukaan + kerucut cahaya ke mata (r_33)
export function viewWindow(x, W, t) {
  const a = eo(t / .5); x.save(); x.globalAlpha = a; const { cx, cy, rx, ry, ex, ey } = W;
  const g = x.createLinearGradient(0, cy, 0, ey); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,.06)');
  x.beginPath(); x.moveTo(cx - rx, cy); x.quadraticCurveTo(cx - rx * .35, cy + ry * 1.2, ex, ey); x.quadraticCurveTo(cx + rx * .35, cy + ry * 1.2, cx + rx, cy); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI, true); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 2; x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.stroke(); x.restore();
}

// pelat gelap semi-transparan dan scrim gradasi (untuk latar terang)
export function plate(x, X, Y, w, h, t) { x.save(); x.globalAlpha = eo(t / .3); x.fillStyle = 'rgba(47,59,48,.7)'; rr(x, X, Y, w, h, 14); x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; x.stroke(); x.restore(); }
export function scrim(x, y0, y1, a, t) { x.save(); x.globalAlpha = eo(t / .4); const cx = 380, cy = (y0 + y1) / 2, g = x.createRadialGradient(cx, cy, 40, cx, cy, 720); g.addColorStop(0, 'rgba(14,30,44,' + a + ')'); g.addColorStop(.6, 'rgba(14,30,44,' + a * .6 + ')'); g.addColorStop(1, 'rgba(14,30,44,0)'); x.fillStyle = g; x.fillRect(0, 0, HUD_W, HUD_H); x.restore(); }

// Pelat gelap otomatis: bila latar di bawah teks HUD terang (luminans rata-rata > thr), gambar pelat gelap supaya teks putih terbaca. src = canvas WebGL.
export function autoPlate(x, src, rect = [30, 195, 640, 160], t = 9, thr = .5) {
  const [X, Y, w, h] = rect, k = src.width / HUD_W, c = autoPlate.c || (autoPlate.c = document.createElement('canvas')); c.width = 16; c.height = 8; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, X * k, Y * k, w * k, h * k, 0, 0, 16, 8); const d = g.getImageData(0, 0, 16, 8).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; L /= 128;
  if (L > thr) plate(x, X, Y, w, h, t); return L;
}
