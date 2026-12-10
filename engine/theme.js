// Tema tampilan: 'bongkar' (identitas kita, bawaan) dan 'ref' (gaya referensi lama, hanya untuk pembanding).
// Satu antarmuka untuk film: TH.label(x, L, t), TH.zoom(x, Z, t), TH.caption(x, words, t, o), TH.fact(x, F, t), TH.hookTitle(x, Hk, t), TH.cite(x, text, o), TH.measure(title, sub), TH.bg.room/close, TH.board.
//   Z = { zoom, trail:['Kamar','Meja','HP','Chip'], idx, crumb:[a,b] (tema ref) }  F = { big, small, sub, src, cx, cy }  L = keluaran placeStack/placer + { num }
import * as HD from './hud.js';
import * as THREE from 'three';
import { gradBG, gradGrainBG } from './palette.js';
const SANS = 'InterX, Inter, sans-serif', MONO = 'JBM, "JetBrains Mono", monospace';
export const PAL = { paper: '#f6f1e7', ink: '#1d2430', orange: '#ff7a3d', mint: '#49c6a5', mark: '#ffd34d', mute: '#4b5566' };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), eo = t => 1 - Math.pow(1 - cl(t), 3), eob = t => { t = cl(t); const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sp = (x, px) => { x.letterSpacing = px + 'px'; };
function closeBG() {   // latar close-up: gradasi tinta ke ungu + kisi titik samar + siluet ruangan jauh yang diburamkan + butir halus
  const W = 512, Hh = 1024, b = document.createElement('canvas'); b.width = W; b.height = Hh; const x = b.getContext('2d'), g = x.createLinearGradient(0, 0, 0, Hh); [[0, '#16224a'], [.55, '#2a2160'], [1, '#3d1f58']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  x.save(); x.filter = 'blur(13px)'; x.globalAlpha = .17; x.fillStyle = '#9b86f0'; x.fillRect(330, 110, 112, 170); x.fillRect(340, 120, 4, 150);
  x.fillStyle = '#7468d8'; x.fillRect(50, 700, 280, 20); x.fillRect(70, 720, 16, 150); x.fillRect(294, 720, 16, 150); for (const yy of [250, 310, 370]) x.fillRect(48, yy, 160, 10); x.fillRect(48, 250, 10, 130); x.fillRect(198, 250, 10, 130);
  x.beginPath(); x.arc(392, 640, 38, 0, 7); x.fill(); x.fillRect(389, 640, 6, 70); x.restore();
  x.fillStyle = 'rgba(190,180,255,.11)'; for (let yy = 20; yy < Hh; yy += 36) for (let xx = 20 + (((yy - 20) / 36) % 2) * 18; xx < W; xx += 36) { x.beginPath(); x.arc(xx, yy, 1.7, 0, 7); x.fill(); }
  const im = x.getImageData(0, 0, W, Hh), d = im.data; let s0 = 1234567; const r = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; }; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 255 * .05; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mctx = () => mctx.c || (mctx.c = document.createElement('canvas').getContext('2d'));

function lineOuter(x, pts, len) {   // garis penunjuk dengan tepi krem (terbaca di latar terang dan gelap), digambar sampai panjang len
  let d = len; x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [w, c] of [[8, PAL.paper], [3.4, PAL.ink]]) { let dd = d; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let k = 0; k < pts.length - 1 && dd > 0; k++) { const L = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]), f = Math.min(1, dd / L); x.lineTo(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f); dd -= L; }
    x.lineWidth = w; x.strokeStyle = c; x.stroke(); } x.restore();
}

const bongkar = {
  name: 'bongkar', pal: PAL, board: { cake: true },
  bg: { room: () => gradBG([[0, '#fbf2e2'], [.55, '#f4dfc5'], [1, '#e9c6a6']]), close: () => closeBG() },
  // lebar kartu label (px belum diskala) dari teks: dipakai placeStack (item.w)
  measure(title, sub) { const x = mctx(); x.font = '800 46px ' + SANS; sp(x, 0); const a = x.measureText(title).width; x.font = '500 28px ' + SANS; const b = x.measureText(sub).width; return Math.ceil(24 + 56 + 16 + Math.max(a, b) + 26); },
  // kartu kertas membulat + nomor bulat oranye + penunjuk tinta bertitik. L: { ax, ay, bx, uy, attach, via, ptrY, title, sub, num, scale }
  label(x, L, t) {
    if (L.scale && L.scale !== 1) { const k = L.scale; x.save(); x.scale(k, k); bongkar.label(x, { ...L, scale: 1, ax: L.ax / k, ay: L.ay / k, bx: L.bx / k, uy: L.uy / k, ptrY: L.ptrY == null ? null : L.ptrY / k, via: L.via && [L.via[0] / k, L.via[1] / k] }, t); x.restore(); return; }
    const { ax, ay, bx, uy, attach = 'l', title, sub, num, via } = L, w = L.w ?? bongkar.measure(title, sub), h = 112, y0 = uy + 8 - h, mid = L.ptrY ?? (y0 + h / 2), pop = eob(t / .28), a = cl(t / .12);
    const edge = attach === 'l' ? bx : bx + w, tl = t - .1, pl = eo(tl / .3);
    x.save(); x.globalAlpha = a;
    // penunjuk (di belakang kartu)
    const pts = via ? [[edge, mid], via, [ax, ay]] : [[edge, mid], [ax, ay]]; let total = 0; for (let k = 0; k < pts.length - 1; k++) total += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
    if (tl > 0) { lineOuter(x, pts, total * pl); if (pl > .96) { const r = 9 * eob((tl - .3) / .15); x.beginPath(); x.arc(ax, ay, r + 4, 0, 7); x.fillStyle = PAL.paper; x.fill(); x.beginPath(); x.arc(ax, ay, r, 0, 7); x.fillStyle = PAL.ink; x.fill(); } }
    // kartu
    x.save(); x.translate(bx + w / 2, y0 + h / 2); x.scale(.88 + .12 * pop, .88 + .12 * pop); x.translate(-(bx + w / 2), -(y0 + h / 2));
    x.shadowColor = 'rgba(20,25,40,.38)'; x.shadowBlur = 20; x.shadowOffsetY = 7; x.beginPath(); x.roundRect(bx, y0, w, h, 18); x.fillStyle = PAL.paper; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 3; x.strokeStyle = PAL.ink; x.stroke();
    let tx = bx + 24; if (num != null) { const cx = bx + 24 + 28, cy = y0 + h / 2; x.beginPath(); x.arc(cx, cy, 28, 0, 7); x.fillStyle = PAL.orange; x.fill(); x.lineWidth = 3; x.strokeStyle = PAL.ink; x.stroke(); x.font = '900 34px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(num), cx, cy + 2); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; tx = bx + 24 + 56 + 16; }
    x.font = '800 46px ' + SANS; sp(x, 0); x.fillStyle = PAL.ink; const n = Math.floor(Math.max(0, t - .22) * 30); x.fillText(title.slice(0, n), tx, y0 + 54);
    x.globalAlpha = a * cl((t - .22 - title.length / 30) / .25); x.font = '500 28px ' + SANS; x.fillStyle = PAL.mute; x.fillText(sub, tx, y0 + 92);
    x.restore(); x.restore();
  },
  // cincin kaca pembesar kiri atas (angka zoom di dalamnya) + jejak titik bertingkat. Z: { zoom, trail, idx }
  zoom(x, Z, t) {
    const X = Z.x ?? 54, Y = Z.y ?? 272, R = 70, a = eo(t / .3), v = Z.zoom, n = Math.floor(v), fr = v - n; x.save(); x.globalAlpha = a;
    x.shadowColor = 'rgba(20,25,40,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 5;
    x.lineCap = 'round'; x.beginPath(); x.moveTo(X + R + R * .7, Y + R * .7); x.lineTo(X + R + R * 1.18, Y + R * 1.18); x.lineWidth = 20; x.strokeStyle = PAL.ink; x.stroke();
    x.beginPath(); x.arc(X + R, Y, R, 0, 7); x.fillStyle = PAL.paper; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 7; x.strokeStyle = PAL.ink; x.stroke();
    x.save(); x.beginPath(); x.arc(X + R, Y, R - 5, 0, 7); x.clip(); x.font = '900 62px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAL.ink; const h = 80;
    x.fillText(Math.max(n, 1) + 'x', X + R, Y + 2 - fr * h); if (fr > 0) x.fillText((n + 1) + 'x', X + R, Y + 2 + (1 - fr) * h); x.restore();
    // jejak bertingkat
    const tr = Z.trail || []; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    tr.forEach((name, i) => { if (i > Z.idx) return; const ti = cl((t - .15 - i * .1) / .25); if (ti <= 0) return; const px = X + 14 + i * 28, py = Y + R + 86 + i * 58, act = i === Z.idx; x.globalAlpha = a * ti;
      if (i > 0) { x.beginPath(); x.moveTo(px - 28, py - 58 + 12); x.lineTo(px - 28, py); x.lineTo(px - 10, py); x.lineWidth = 6; x.strokeStyle = PAL.paper; x.stroke(); x.lineWidth = 2.6; x.strokeStyle = PAL.ink; x.stroke(); }
      x.beginPath(); x.arc(px, py, act ? 12 : 8, 0, 7); x.fillStyle = act ? PAL.orange : PAL.mint; x.fill(); x.lineWidth = 3; x.strokeStyle = PAL.ink; x.stroke();
      x.font = (act ? '900 ' : '700 ') + '34px ' + SANS; x.lineWidth = 8; x.strokeStyle = PAL.ink; x.strokeText(name, px + 26, py + 1); x.fillStyle = act ? PAL.mark : '#fff'; x.fillText(name, px + 26, py + 1); });
    x.restore();
  },
  // caption besar: putih tebal, tepi tinta, kata kunci distabilo kuning miring (teks tinta). words: [{ w, t, key }]
  caption(x, words, t, { y = 1500, cx = 500, maxW = 860, yc = null } = {}) {
    x.save(); x.font = '900 68px ' + SANS; sp(x, 0); x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; const sw = x.measureText(' ').width + 16, W = words.map(q => x.measureText(q.w).width);
    const lines = [[]]; let cur = 0; words.forEach((q, i) => { if ((q.nl || cur + W[i] > maxW) && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push(i); cur += W[i] + sw; });
    if (yc != null) y = yc + 23 - (lines.length - 1) * 43;   // yc: pusat vertikal blok caption (1 atau 2 baris tetap di pita yang sama)
    lines.forEach((ln, li) => { const tw = ln.reduce((s, i) => s + W[i] + sw, -sw); let px = cx - tw / 2; const by = y + li * 86;
      ln.forEach(i => { const q = words[i], al = cl((t - (q.t ?? i * .25)) / .15); x.globalAlpha = al;
        if (q.key) { const k = cl((t - (q.t ?? i * .25)) / .25), hw = (W[i] + 22) * eo(k), sk = 16; x.fillStyle = PAL.mark; x.beginPath(); x.moveTo(px - 11 + sk, by - 62); x.lineTo(px - 11 + sk + hw, by - 62); x.lineTo(px - 11 + hw, by + 16); x.lineTo(px - 11, by + 16); x.closePath(); x.fill();
          x.fillStyle = PAL.ink; x.fillText(q.w, px, by); }
        else { x.lineWidth = 12; x.strokeStyle = PAL.ink; x.strokeText(q.w, px, by); x.fillStyle = '#fff'; x.fillText(q.w, px, by); }
        px += W[i] + sw; }); });
    x.restore();
  },
  // gaya judul hook (beda dari caption, tanpa stabilo kuning): Hk.style = 'A' (stiker berlapis) | 'B' (poster). Tanpa style = gaya awal (mirip caption, jangan dipakai).
  hookBegin(x, Hk, t) {
    const { cx = 470, cy = 864, outDur = .45, scrim = .42 } = Hk, tOut = Hk.tOut ?? 3, out = cl((t - tOut) / outDur); if (out >= 1 || t < 0) return null;
    x.save(); x.globalAlpha = cl(t / .2) * (1 - out); { const R = 780, g = x.createRadialGradient(cx, cy, 90, cx, cy, R); g.addColorStop(0, 'rgba(29,36,48,' + scrim + ')'); g.addColorStop(.6, 'rgba(29,36,48,' + scrim * .7 + ')'); g.addColorStop(1, 'rgba(29,36,48,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
    x.translate(cx, cy); x.scale(1 - .1 * out, 1 - .1 * out); x.translate(-cx, -cy - 110 * out); x.lineJoin = 'round'; x.textBaseline = 'alphabetic'; return { out, cx, cy };
  },
  hookA(x, Hk, t) {
    const o = bongkar.hookBegin(x, Hk, t); if (!o) return; const { cx, cy } = o, maxW = Hk.maxW ?? 840, T = Hk.times || [.5, 1.38, 2.02], rows = ['Air Kawah Putih', 'bisa berubah', 'warna'], rot = [-3, 2, -2].map(d => d * Math.PI / 180), offx = [-18, 16, -6];
    let fs = 120; x.font = '900 ' + fs + 'px ' + SANS; const ws = rows.map(r => x.measureText(r).width), wm = Math.max(...ws); if (wm + 60 > maxW) { fs = Math.floor(fs * (maxW - 60) / wm); x.font = '900 ' + fs + 'px ' + SANS; }
    const W2 = rows.map(r => x.measureText(r).width + 60), ch = fs * 1.3, gap = 20, totH = ch * 3 + gap * 2 + 90, top = cy - totH / 2 + 90;
    // kicker: pil oranye
    { const k = eob(cl(t / .25)); x.save(); x.globalAlpha *= cl(t / .08); x.font = '800 40px ' + MONO; sp(x, 8); const tw = x.measureText('KENAPA?').width, pw = tw + 60, py = top - 78; x.translate(cx - 120, py + 28); x.rotate(-.04); x.scale(.8 + .2 * k, .8 + .2 * k); x.beginPath(); x.roundRect(-pw / 2, -28, pw, 56, 28); x.fillStyle = PAL.orange; x.fill(); x.lineWidth = 5; x.strokeStyle = PAL.ink; x.stroke(); x.fillStyle = PAL.ink; x.textAlign = 'center'; x.fillText('KENAPA?', 4, 14); sp(x, 0); x.restore(); }
    rows.forEach((r, i) => { const dt = t - T[i]; if (dt < 0) return; const kk = cl(dt / .18), sc = 1.15 - .15 * eob(kk), shk = dt > .18 && dt < .5 ? Math.sin(dt * 70) * 6 * (1 - (dt - .18) / .32) : 0, w = W2[i], y = top + i * (ch + gap) + ch / 2;
      x.save(); x.globalAlpha *= cl(dt / .05); x.translate(cx + offx[i] + shk, y); x.rotate(rot[i]); x.scale(sc, sc);
      x.beginPath(); x.roundRect(-w / 2 + 10, -ch / 2 + 10, w, ch, 22); x.fillStyle = 'rgba(29,36,48,.5)'; x.fill();
      x.beginPath(); x.roundRect(-w / 2, -ch / 2, w, ch, 22); x.fillStyle = PAL.paper; x.fill(); x.lineWidth = 6; x.strokeStyle = PAL.ink; x.stroke();
      x.font = '900 ' + fs + 'px ' + SANS; x.textAlign = 'center'; x.fillStyle = PAL.ink; x.fillText(r, 0, fs * .36);
      if (i === 2) { const dq = t - (T[2] + .2); if (dq > 0) { const kq = eob(cl(dq / .3)), R = 74; x.save(); x.translate(w / 2 + 34, 6); x.rotate(.18); x.scale(.5 + .5 * kq, .5 + .5 * kq); x.beginPath(); for (let n = 0; n < 40; n++) { const a = n / 40 * Math.PI * 2, rr = R + (n % 2 ? -8 : 8); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.shadowColor = 'rgba(29,36,48,.5)'; x.shadowOffsetX = 8; x.shadowOffsetY = 8; x.fillStyle = PAL.orange; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 5; x.strokeStyle = PAL.ink; x.stroke(); x.font = '900 104px ' + SANS; x.fillStyle = PAL.paper; x.lineWidth = 8; x.strokeStyle = PAL.ink; x.strokeText('?', 0, 36); x.fillText('?', 0, 36); x.restore(); } }
      x.restore(); });
    x.restore();
  },
  hookB(x, Hk, t) {
    const o = bongkar.hookBegin(x, Hk, t); if (!o) return; const { cx, cy } = o, maxW = Hk.maxW ?? 840, lines = Hk.title || ['KAWAH', 'PUTIH'], L = lines.length, kick = Hk.kicker || 'KENAPA', rib = Hk.ribbon || 'bisa berubah warna?', T = Hk.times || [.76, 1.04, 1.38].slice(0, L).concat([1.38]);
    let fs = 170; x.font = '900 ' + fs + 'px ' + SANS; sp(x, 2); const wm = Math.max(...lines.map(r => x.measureText(r).width)); if (wm + 40 > maxW) { fs = Math.floor(fs * (maxW - 40) / wm); x.font = '900 ' + fs + 'px ' + SANS; }
    const lh = fs * .98, rh = 104, totH = 64 + lh * L + rh + 40, y0 = cy - totH / 2;
    // kicker mono dengan garis di kedua sisi (pil krem agar terbaca di atas scrim)
    { x.save(); x.globalAlpha *= cl(t / .15); x.font = '800 34px ' + MONO; sp(x, 10); x.textAlign = 'center'; const tw = x.measureText(kick).width, ky = y0 + 34; x.beginPath(); x.roundRect(cx - tw / 2 - 26, ky - 30, tw + 52, 48, 24); x.fillStyle = PAL.paper; x.fill(); x.lineWidth = 4; x.strokeStyle = PAL.ink; x.stroke(); x.fillStyle = PAL.ink; x.fillText(kick, cx + 5, ky + 6); sp(x, 0);
      const ll = cl(t / .3) * 150; x.lineWidth = 6; x.strokeStyle = PAL.paper; x.beginPath(); x.moveTo(cx - tw / 2 - 40, ky - 6); x.lineTo(cx - tw / 2 - 40 - ll, ky - 6); x.moveTo(cx + tw / 2 + 40, ky - 6); x.lineTo(cx + tw / 2 + 40 + ll, ky - 6); x.stroke(); x.restore(); }
    lines.forEach((r, i) => { const dt = t - T[i]; if (dt < 0) return; const k = eo(cl(dt / .3)), by = y0 + 64 + lh * (i + 1) - fs * .08, rise = (1 - k) * fs * 1.1;
      x.save(); x.beginPath(); x.rect(cx - maxW / 2 - 40, by - fs * .98, maxW + 80, fs * 1.18); x.clip(); x.translate(0, rise); x.font = '900 ' + fs + 'px ' + SANS; sp(x, 2); x.textAlign = 'center';
      for (let n = 18; n >= 1; n--) { x.fillStyle = x.strokeStyle = n > 11 ? PAL.ink : PAL.orange; x.lineWidth = 16; x.strokeText(r, cx + n * 1.1, by + n * 1.1); x.fillText(r, cx + n * 1.1, by + n * 1.1); }
      x.lineWidth = 16; x.strokeStyle = PAL.ink; x.strokeText(r, cx, by); x.fillStyle = PAL.paper; x.fillText(r, cx, by); sp(x, 0); x.restore(); });
    { const dt = t - T[L]; if (dt > 0) { const k = eo(cl(dt / .35)), text = rib; x.save(); let rf = 64; x.font = '800 ' + rf + 'px ' + SANS; const w0 = x.measureText(text).width + 80; if (w0 > maxW) { rf = Math.floor(rf * (maxW - 80) / (w0 - 80)); x.font = '800 ' + rf + 'px ' + SANS; } const w = x.measureText(text).width + 80, ry = y0 + 64 + lh * L + 34 + rh / 2; x.translate(cx, ry); x.rotate(-.03); x.beginPath(); x.rect(-w / 2 - 20, -rh, w * k + 40 - (1 - k) * 0, rh * 2); x.save(); x.clip();
        x.translate(-w * (1 - k), 0); x.beginPath(); x.roundRect(-w / 2 + 8, -rh / 2 + 8, w, rh, 14); x.fillStyle = 'rgba(29,36,48,.5)'; x.fill(); x.beginPath(); x.roundRect(-w / 2, -rh / 2, w, rh, 14); x.fillStyle = PAL.mint; x.fill(); x.lineWidth = 6; x.strokeStyle = PAL.ink; x.stroke(); x.fillStyle = PAL.ink; x.textAlign = 'center'; x.fillText(text, 0, 22); x.restore(); x.restore(); } }
    x.restore();
  },
  // JUDUL HOOK (komponen tema 'bongkar'): bawaan style 'B' (poster), opsi 'A' (stiker berlapis). Gaya judul, TIDAK BOLEH sama dengan caption; stabilo kuning khusus caption.
  // Hk (B): { kicker:'KENAPA', title:['KAWAH','PUTIH'] (1-2 baris, kapital), ribbon:'bisa berubah warna?', times:[t_baris1,(t_baris2),t_pita], cx=470, cy=864, maxW=840, tOut, outDur=.45, scrim=.42 }
  hookTitle(x, Hk, t) { return Hk.style === 'A' ? bongkar.hookA(x, Hk, t) : bongkar.hookB(x, Hk, t); },
  // stempel fakta: lingkaran oranye bergerigi + angka besar + sumber kecil. F: { top, big, small, sub, src, cx, cy, r }
  fact(x, F, t) {
    const cx = F.cx ?? 540, cy = F.cy ?? 900, R = F.r ?? 215, pop = eob(t / .4), a = cl(t / .15); x.save(); x.globalAlpha = a; x.translate(cx, cy); x.rotate(-.1 + .04 * (1 - cl(t / .5))); x.scale(.7 + .3 * pop, .7 + .3 * pop);
    x.shadowColor = 'rgba(15,15,35,.45)'; x.shadowBlur = 28; x.shadowOffsetY = 12; x.beginPath(); for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2, r = R + (i % 2 ? -9 : 9); x.lineTo(Math.cos(an) * r, Math.sin(an) * r); } x.closePath(); x.fillStyle = PAL.orange; x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 5; x.strokeStyle = PAL.ink; x.stroke(); x.beginPath(); x.arc(0, 0, R - 30, 0, 7); x.setLineDash([14, 12]); x.lineWidth = 4; x.strokeStyle = PAL.paper; x.stroke(); x.setLineDash([]);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = PAL.paper; x.font = '800 ' + Math.round(R * .14) + 'px ' + SANS; sp(x, 2); x.fillText(F.top || '', 0, -R * .4); sp(x, 0);
    x.font = '900 ' + Math.round(R * .54) + 'px ' + SANS; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = PAL.ink; x.strokeText(F.big, 0, R * .12); x.fillStyle = '#fff'; x.fillText(F.big, 0, R * .12);
    x.font = '900 ' + Math.round(R * .28) + 'px ' + SANS; x.fillStyle = PAL.ink; x.fillText(F.small || '', 0, R * .12 + R * .31); x.font = '700 ' + Math.round(R * .15) + 'px ' + SANS; x.fillStyle = PAL.paper; x.fillText(F.sub || '', 0, R * .12 + R * .5); x.restore();
    if (F.src) bongkar.cite(x, F.src, { cx: F.srcX ?? cx, y: F.srcY ?? cy + R + 70, a: a * cl((t - .3) / .25) });
  },
  // lencana tahap (stage pill): pil tinta + titik oranye + teks kapital, masuk dengan pop. P: { text, cx=470, cy=300, t0 }
  pill(x, P, t) { const a = cl(t / .2), k = eob(t / .35), cx = P.cx ?? 470, cy = P.cy ?? 300; if (a <= 0) return; x.save(); x.globalAlpha *= a; x.font = '800 30px ' + SANS; sp(x, 3); const tw = x.measureText(P.text).width, w = tw + 92, h = 60;
    x.translate(cx, cy); x.scale(.85 + .15 * k, .85 + .15 * k); x.shadowColor = 'rgba(20,25,40,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 5; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = PAL.ink; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 3; x.strokeStyle = PAL.paper; x.stroke();
    x.beginPath(); x.arc(-w / 2 + 34, 0, 10 + 2 * Math.sin(t * 6), 0, 7); x.fillStyle = PAL.orange; x.fill(); x.fillStyle = PAL.paper; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(P.text, -w / 2 + 58, 2); sp(x, 0); x.restore(); },
  // watermark akun: teks tebal kecil, opacity rendah, bayangan tipis; posisi dihitung film (ikut titik fokus kamera)
  watermark(x, text, X, Y, { a = .35, size = 24 } = {}) { x.save(); x.globalAlpha = a; x.font = '800 ' + size + 'px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 4; x.shadowOffsetY = 1.5; x.fillStyle = '#fff'; x.fillText(text, X, Y); x.restore(); },
  // sumber: pil kertas kecil
  cite(x, text, { cx = 540, y = 1800, a = 1 } = {}) { x.save(); x.globalAlpha = a; x.font = '600 26px ' + SANS; sp(x, 0); const w = x.measureText(text).width + 44, X = cx - w / 2; x.shadowColor = 'rgba(20,25,40,.3)'; x.shadowBlur = 10; x.shadowOffsetY = 4; x.beginPath(); x.roundRect(X, y - 34, w, 52, 26); x.fillStyle = PAL.paper; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 2.5; x.strokeStyle = PAL.ink; x.stroke(); x.fillStyle = PAL.ink; x.textAlign = 'center'; x.fillText(text, cx, y + 2); x.restore(); },
};

// Tema referensi lama (hanya pembanding): memanggil HUD lama apa adanya.
const ref = {
  name: 'ref', board: { cake: false },
  bg: { room: () => gradBG([[0, '#5b6b78'], [.5, '#98a6b2'], [1, '#c9d3da']]), close: () => gradBG([[0, '#27323d'], [.5, '#1b242d'], [1, '#10171e']]) },
  measure: () => undefined,
  label(x, L, t) { HD.label(x, { ...L, title: L.title.toUpperCase(), sub: L.sub }, t); },
  zoom(x, Z, t) { HD.breadcrumb(x, (Z.crumb ? Z.crumb[0] : (Z.trail[0] || '')).toUpperCase(), (Z.crumb ? Z.crumb[1] : (Z.trail[Z.idx] || '')).toUpperCase(), t); HD.zoomCounter(x, Z.zoom, t); },
  caption(x, words, t, o) { HD.caption(x, words, t, o); },
  hookTitle(x, Hk, t) { bongkar.hookTitle(x, Hk, t); },
  fact(x, F, t) { HD.callout(x, { x: 54, y: F.cy ?? 1370, big: F.big, l1: (F.small || '').toUpperCase(), l2: (F.sub || '').toUpperCase() }, t); if (F.src) HD.citation(x, F.src, { y: (F.cy ?? 1370) + 430 }); },
  cite(x, text, o) { HD.citation(x, text, o); },
};

export function getTheme(name = 'bongkar') { return name === 'ref' ? ref : bongkar; }
