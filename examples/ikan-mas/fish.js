// Ikan mas parametrik. Satuan: panjang total L = 1 (sumbu x = kepala 0 → ujung ekor 1), skala dikali di luar. Badan u∈[0,.8], ekor .8..1.
import * as THREE from 'three';
const BL = .8;                                   // panjang badan (tanpa ekor)
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// profil diukur dari r_33.jpg (siluet badan tanpa sirip, panjang badan = 1): [w, atas, bawah] (y ke atas dari garis perut)
const TB = [[0, .204, .204], [.02, .240, .165], [.045, .262, .14], [.079, .270, .112], [.132, .299, .066], [.211, .332, .033], [.316, .352, 0], [.421, .349, -.003], [.52, .326, -.01], [.618, .283, -.01], [.71, .224, 0], [.816, .161, .005], [.914, .122, .005], [1, .099, 0]];
function pchip(xs, ys) {                                   // interpolasi kubik monoton (Fritsch-Carlson): tidak overshoot
  const n = xs.length, h = [], d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  return w => { w = Math.min(xs[n - 1], Math.max(xs[0], w)); let i = 0; while (i < n - 2 && w > xs[i + 1]) i++; const t = (w - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]; };
}
const fTop = pchip(TB.map(p => p[0]), TB.map(p => p[1])), fBot = pchip(TB.map(p => p[0]), TB.map(p => p[2]));
const tabAt = w => [fTop(w), -fBot(w)];
export const top = u => tabAt(u / BL)[0] * BL;
export const bot = u => tabAt(u / BL)[1] * BL;
export const hw = u => .5 * (top(u) + bot(u)) * .62;
export const cyU = u => (top(u) - bot(u)) / 2;
export const ryU = u => (top(u) + bot(u)) / 2;
export const YMAX = .3, YMIN = -.03;
const sgnp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
const hex = h => new THREE.Color(h);

function bodyGeometry(N = 120, M = 48) {
  const pos = [], col = [], uv = [], idx = [];
  const back = hex('#d86e28'), mid = hex('#f0924a'), belly = hex('#f0bc84'), c = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const w = i / N, u = w * BL, ry = ryU(u), cy = cyU(u), h = hw(u);
    for (let j = 0; j <= M; j++) {
      const a = -Math.PI + 2 * Math.PI * j / M, s = Math.sin(a), co = Math.cos(a);
      const y = cy + ry * sgnp(s, 2 / 2.5), z = h * sgnp(co, 2 / 2.5);
      pos.push(u, y, z);
      const t = (y + bot(u)) / Math.max(1e-4, top(u) + bot(u));          // 0 perut → 1 punggung
      c.copy(belly).lerp(mid, sm(.0, .5, t)).lerp(back, sm(.5, 1, t)); const hd = 1 - .1 * (1 - sm(0, .22, w)); col.push(c.r * hd, c.g * hd, c.b * hd);
      uv.push(w, j / M);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function scaleTex() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 512);
  const cols = 26, rows = 30, cw = 2048 / cols, rh = 512 / rows;
  for (let r = -1; r < rows + 1; r++) for (let c = -1; c < cols + 1; c++) {
    const cx = c * cw + (r % 2 ? cw / 2 : 0), cy = r * rh;
    x.beginPath(); x.ellipse(cx, cy, cw * .55, rh * 1.55, 0, -.2, Math.PI * .62); x.strokeStyle = 'rgba(150,70,25,.14)'; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.ellipse(cx, cy, cw * .5, rh * 1.4, 0, .15, Math.PI * .45); x.strokeStyle = 'rgba(255,255,255,.26)'; x.lineWidth = 3; x.stroke();
  }
  // tutup insang: lengkung C halus (cembung ke belakang) dari belakang mata ke perut, bayangan lembut di belakangnya
  const arc = (dx, v0, v1) => { x.beginPath(); for (let k = 0; k <= 48; k++) { const v = v0 + (v1 - v0) * k / 48, px = (.215 + dx + .03 * Math.sin(Math.PI * (v - v0) / (v1 - v0))) * 2048; k ? x.lineTo(px, v * 512) : x.moveTo(px, v * 512); } };
  x.save(); x.filter = 'blur(7px)'; x.strokeStyle = 'rgba(120,55,15,.16)'; x.lineWidth = 16; arc(.012, .3, .7); x.stroke(); x.restore();
  x.save(); x.filter = 'blur(2px)'; x.strokeStyle = 'rgba(130,60,18,.22)'; x.lineWidth = 4; arc(0, .3, .7); x.stroke(); x.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ───────── sirip: poligon dari kurva dasar + kurva ujung, dengan garis jari-jari
function finMesh(base, tip, color, op = .9, depth = .003) {
  const pts = [...base, ...tip.slice().reverse()]; const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: .8, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: true }));
  const lp = []; for (let i = 0; i < base.length; i++) { lp.push(base[i][0], base[i][1], depth / 2 + .0008, tip[i][0] * .985 + base[i][0] * .015, tip[i][1] * .985 + base[i][1] * .015, depth / 2 + .0008); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#b97a3f', transparent: true, opacity: .55 })); m.add(ln); return m;
}
const lerpA = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// ───────── gambar anatomi untuk penampang
function drawAnatomy(cv) {
  const CW = cv.width, CH = cv.height, x = cv.getContext('2d');
  const X = u => u / BL * CW, Y = y => (YMAX - y) / (YMAX - YMIN) * CH, sx = CW / BL, sy = CH / (YMAX - YMIN);
  const outline = () => { x.beginPath(); for (let i = 0; i <= 200; i++) { const u = BL * i / 200; i ? x.lineTo(X(u), Y(top(u))) : x.moveTo(X(u), Y(top(u))); } for (let i = 200; i >= 0; i--) { const u = BL * i / 200; x.lineTo(X(u), Y(-bot(u))); } x.closePath(); };
  const dp = u => top(u) + bot(u), ys = u => -bot(u) + .6 * dp(u), yl = u => -bot(u) + .42 * dp(u);      // tulang belakang, gurat sisi
  const ell = (u, y, ru, ry, rot = 0) => { x.beginPath(); x.ellipse(X(u), Y(y), ru * sx, ry * sy, rot, 0, 7); };
  x.clearRect(0, 0, CW, CH); x.save(); outline(); x.clip(); x.lineCap = 'round'; x.lineJoin = 'round';
  const gr = x.createLinearGradient(0, Y(YMAX * .95), 0, Y(0)); gr.addColorStop(0, '#e67a35'); gr.addColorStop(.55, '#ee8a48'); gr.addColorStop(1, '#f49f5e'); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
  // otot: garis W tipis
  x.strokeStyle = 'rgba(255,221,180,.27)'; x.lineWidth = 4;
  for (let u = .25; u < .78; u += .026) { x.beginPath(); x.moveTo(X(u + .012), Y(top(u) * .97)); x.lineTo(X(u - .004), Y(ys(u) + .01)); x.lineTo(X(u + .01), Y(ys(u) - .02)); x.lineTo(X(u - .006), Y(-bot(u) + dp(u) * .06)); x.stroke(); }
  // usus: gulungan pucat
  const gut = () => { x.beginPath(); for (let k = 0; k <= 160; k++) { const f = k / 160, u = .27 + .4 * f, y = -bot(u) + dp(u) * (.2 + .045 * Math.sin(f * 16) - .02 * Math.sin(f * 3)); k ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y)); } };
  x.strokeStyle = '#d9967a'; x.lineWidth = 34; gut(); x.stroke(); x.strokeStyle = '#f7d2bd'; x.lineWidth = 24; gut(); x.stroke(); x.strokeStyle = '#fff0e6'; x.lineWidth = 7; x.save(); x.translate(0, -6); gut(); x.stroke(); x.restore();
  // gelembung renang 2 ruang: krem kekuningan + glow
  const bl = (u, y, ru, ry) => { x.save(); x.shadowColor = 'rgba(255,240,190,.9)'; x.shadowBlur = 36; ell(u, y, ru, ry); x.fillStyle = '#f6e3b5'; x.fill(); x.restore(); const g2 = x.createRadialGradient(X(u) - ru * sx * .3, Y(y) - ry * sy * .35, 4, X(u), Y(y), ru * sx); g2.addColorStop(0, 'rgba(255,255,245,.85)'); g2.addColorStop(1, 'rgba(255,255,245,0)'); ell(u, y, ru, ry); x.fillStyle = g2; x.fill(); ell(u, y, ru, ry); x.lineWidth = 6; x.strokeStyle = '#c9a766'; x.stroke(); };
  bl(.4, ys(.4) - .075, .082, .055); bl(.545, ys(.545) - .06, .066, .045);
  x.strokeStyle = '#c9a766'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(.478), Y(ys(.478) - .072)); x.lineTo(X(.485), Y(ys(.485) - .07)); x.stroke();
  // rusuk: 20 tipis, putih dengan tepi oranye tua
  for (const pass of [0, 1]) { x.strokeStyle = pass ? '#fff6e8' : '#b5561c'; x.lineWidth = pass ? 5 : 10; for (let i = 0; i < 20; i++) { const u = .26 + i * .0148, y0 = ys(u) - .012; x.beginPath(); x.moveTo(X(u), Y(y0)); x.quadraticCurveTo(X(u + .03), Y(y0 - .06), X(u + .045 + .01 * Math.sin(i / 20 * 3)), Y(Math.max(-bot(u) + .03, y0 - .17))); x.stroke(); } }
  // duri saraf (atas) dan duri hemal (bawah, ekor)
  x.strokeStyle = '#fff6e8'; x.lineWidth = 5; for (let i = 0; i < 38; i++) { const u = .23 + .55 * i / 38, k = 1 - .5 * (u - .23) / .55; x.beginPath(); x.moveTo(X(u), Y(ys(u))); x.lineTo(X(u + .022), Y(Math.min(top(u) - .02, ys(u) + .12 * k))); x.stroke(); if (u > .55) { x.beginPath(); x.moveTo(X(u), Y(ys(u))); x.lineTo(X(u + .022), Y(Math.max(-bot(u) + .02, ys(u) - .1 * k))); x.stroke(); } }
  // tulang belakang: ruas putih + inti biru bercahaya
  x.strokeStyle = 'rgba(190,235,255,.55)'; x.lineWidth = 34; x.beginPath(); for (let k = 0; k <= 100; k++) { const u = .2 + .58 * k / 100; k ? x.lineTo(X(u), Y(ys(u))) : x.moveTo(X(u), Y(ys(u))); } x.stroke();
  for (let i = 0; i < 40; i++) { const u = .2 + .58 * i / 40, k = 1 - .5 * (u - .2) / .58, w = .0125 * sx * k, h = .038 * sy * k; x.fillStyle = '#fff8ee'; x.strokeStyle = 'rgba(176,96,48,.65)'; x.lineWidth = 2; x.beginPath(); x.roundRect(X(u) - w * .5, Y(ys(u)) - h * .5, w, h, h * .3); x.fill(); x.stroke(); x.save(); x.shadowColor = '#7fd3ff'; x.shadowBlur = 12; x.fillStyle = '#9fe0ff'; x.beginPath(); x.arc(X(u) + w * .05, Y(ys(u)), Math.max(4, h * .17), 0, 7); x.fill(); x.restore(); }
  // kepala: tengkorak tipis mengikuti kontur kepala, otak kecil, rongga mata, insang berlapis, jantung
  x.beginPath(); for (let i = 0; i <= 30; i++) { const u = .006 + .205 * i / 30; i ? x.lineTo(X(u), Y(top(u) - .014)) : x.moveTo(X(u), Y(top(u) - .014)); }
  for (let i = 30; i >= 0; i--) { const u = .006 + .205 * i / 30, f = i / 30; x.lineTo(X(u), Y(top(u) - .014 - dp(u) * (.2 + .22 * Math.sin(Math.PI * Math.min(1, f * 1.15))))); } x.closePath();
  x.fillStyle = 'rgba(243,230,207,.7)'; x.fill(); x.strokeStyle = 'rgba(176,96,48,.55)'; x.lineWidth = 3; x.stroke();
  ell(.155, top(.155) - .055, .03, .018, -.08); x.fillStyle = '#f2a8b8'; x.fill(); x.strokeStyle = '#c9788a'; x.lineWidth = 3; x.stroke();
  const gill = (u, a, c1, c2) => { x.save(); x.translate(X(u), Y(ys(u) - .085)); x.rotate(a); x.beginPath(); x.ellipse(0, 0, .014 * sx, .075 * sy, 0, 0, 7); x.fillStyle = c1; x.fill(); x.strokeStyle = c2; x.lineWidth = 4; x.stroke(); x.restore(); };
  [['#f8b9c4', '#d9677a'], ['#f3a0ac', '#cf5a6c'], ['#ee8e9d', '#c44d61'], ['#e97d8e', '#b84257']].forEach((c, i) => gill(.2 + i * .0185, .18, c[0], c[1]));
  ell(.275, -bot(.275) + .06, .018, .024); x.fillStyle = '#d23b35'; x.fill(); x.strokeStyle = '#8f261f'; x.lineWidth = 4; x.stroke();
  const eu = .075, ey = cyU(eu) + ryU(eu) * .28; x.beginPath(); x.arc(X(eu), Y(ey), .026 * sx, 0, 7); x.fillStyle = 'rgba(255,248,235,.9)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#b5702f'; x.stroke(); x.beginPath(); x.arc(X(eu), Y(ey), .015 * sx, 0, 7); x.fillStyle = '#0f1820'; x.fill(); x.beginPath(); x.arc(X(eu) - 7, Y(ey) - 9, 6, 0, 7); x.fillStyle = '#fff'; x.fill();
  // tulang Weber: 4 ruas putih kontras tepat di depan ruang depan gelembung renang
  x.strokeStyle = '#7fd3ff'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(.215), Y(ys(.215) - .03)); x.lineTo(X(.318), Y(ys(.318) - .06)); x.stroke();
  for (let i = 0; i < 4; i++) { const u = .236 + i * .025; x.beginPath(); x.roundRect(X(u) - 23, Y(ys(u) - .04 - i * .0085) - 23, 46, 46, 12); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#b5561c'; x.stroke(); }
  // gurat sisi: titik cyan rapat + satu garis putus tipis
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.setLineDash([16, 12]); x.beginPath(); for (let u = .22; u < .79; u += .01) { const y = yl(u) - .012; u === .22 ? x.moveTo(X(u), Y(y)) : x.lineTo(X(u), Y(y)); } x.stroke(); x.setLineDash([]);
  for (let u = .22; u < .79; u += .0062) { x.beginPath(); x.arc(X(u), Y(yl(u) + .004 * Math.sin(u * 30)), 7, 0, 7); x.fillStyle = '#7fd3ff'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke(); }
  x.restore();
  outline(); x.lineWidth = 24; x.strokeStyle = '#cf6f2f'; x.stroke(); outline(); x.lineWidth = 7; x.strokeStyle = 'rgba(255,214,170,.75)'; x.save(); x.translate(0, 9); x.stroke(); x.restore();
}

const _wp = new THREE.Vector3(), _ws = new THREE.Vector3();
export function makeFish() {
  const grp = new THREE.Group(), api = { group: grp };
  const planeA = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);                  // buang sisi dekat (z>0)
  const planeB = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);                   // …hanya di x < xr (sapuan)
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: scaleTex(), roughness: .5, metalness: .02, side: THREE.DoubleSide, clippingPlanes: [planeA, planeB], clipIntersection: true });
  const body = new THREE.Mesh(bodyGeometry(), bodyMat); body.castShadow = true; grp.add(body);
  // sirip punggung (panjang), anal, perut, dada, ekor bercabang
  const FIN = '#dcb07a', FINd = '#cf9a62';
  const dB = [], dT = []; for (let i = 0; i <= 24; i++) { const t = i / 24, u = (.38 + .34 * t) * BL, g = t < .07 ? t / .07 : Math.pow(1 - (t - .07) / .93, 1.25); dB.push([u, top(u) - .004]); dT.push([u + .02 * g * (1 - t), top(u) - .004 + .118 * g]); }
  grp.add(finMesh(dB, dT, FIN, .85));
  const aB = [], aT = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = (.7 + .12 * t) * BL, g = t < .2 ? t / .2 : Math.pow((1 - t) / .8, 1.3); aB.push([u, -bot(u) + .004]); aT.push([u + .02 * g, -bot(u) + .004 - .075 * g]); }
  grp.add(finMesh(aB, aT, FIN));
  const pB = [], pT = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = (.5 + .07 * t) * BL, g = t < .25 ? t / .25 : Math.pow((1 - t) / .75, 1.2); pB.push([u, -bot(u) + .004]); pT.push([u + .045 * g, -bot(u) + .004 - .07 * g]); }
  grp.add(finMesh(pB, pT, FIN));
  const e = top(BL), b = bot(BL); const tB = [], tT = []; for (let i = 0; i <= 26; i++) { const t = i / 26, m = Math.abs(2 * t - 1); tB.push([BL - .002, -b + (e + b) * t]); tT.push([BL + .205 - .1 * Math.pow(1 - m, 1.5), (2 * t - 1) * .165]); }
  const tail = finMesh(tB, tT, FIN, .85); const tailPiv = new THREE.Group(); tailPiv.position.set(BL, 0, 0); tail.position.x = -BL; tailPiv.add(tail); grp.add(tailPiv); api.tail = tailPiv;   // pivot di pangkal ekor supaya bisa mengibas
  // sirip dada (sisi dekat, ikut terpotong)
  const pcB = [], pcT = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = .245 + .05 * t, g = t < .2 ? t / .2 : Math.pow((1 - t) / .8, 1.3); pcB.push([u, .1 + .005 * t]); pcT.push([u + .136 * g, .1 - .15 * g]); }
  const pec = finMesh(pcB, pcT, FINd, .95); pec.position.z = hw(.24) * .92; pec.rotation.y = 0; pec.rotation.z = -.12; pec.material.clippingPlanes = [planeA, planeB]; pec.material.clipIntersection = true; for (const mm of [pec.material, pec.children[0].material]) { mm.clippingPlanes = [planeA, planeB]; mm.clipIntersection = true; } grp.add(pec);
  // sungut
  const mk = (sgn, k) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(.006, -.018 * k, sgn * .012), new THREE.Vector3(.0, -.04 * k, sgn * .022), new THREE.Vector3(.012, -.065 * k, sgn * .03), new THREE.Vector3(.03, -.075 * k, sgn * .03)]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 16, .0042, 6), new THREE.MeshStandardMaterial({ color: '#f3c9a0', roughness: .7 })); m.position.y = .15; return m; };
  const barb = []; for (const s of [-1, 1]) for (const k of [1, 1.6]) { const m = mk(s, k); barb.push(m); grp.add(m); }
  // mata
  const eyeG = new THREE.Group(); const eu = .075, ey = cyU(eu) + ryU(eu) * .28, ez = hw(eu) * .86;
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(eu, ey, s * ez); const ring = new THREE.Mesh(new THREE.SphereGeometry(.026, 24, 16), new THREE.MeshStandardMaterial({ color: '#e8b04a', roughness: .35 })); ring.scale.set(1, 1, .55); const pu = new THREE.Mesh(new THREE.SphereGeometry(.017, 20, 14), new THREE.MeshStandardMaterial({ color: '#0e151c', roughness: .15 })); pu.scale.set(1, 1, .6); pu.position.z = s * .0085; const hl = new THREE.Mesh(new THREE.SphereGeometry(.0042, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(-.006, .007, s * .0155); g.add(ring, pu, hl); if (s > 0) api.eyeNear = g; eyeG.add(g); }
  grp.add(eyeG);
  // penampang anatomi (bidang z = 0)
  const cv = document.createElement('canvas'); cv.width = 2400; cv.height = Math.round(2400 * (YMAX - YMIN) / BL); drawAnatomy(cv);
  const ctex = new THREE.CanvasTexture(cv); ctex.colorSpace = THREE.SRGBColorSpace; ctex.anisotropy = 8;
  const outl = []; for (let i = 0; i <= 80; i++) { const u = BL * i / 80; outl.push(new THREE.Vector2(u, top(u))); } for (let i = 80; i >= 0; i--) { const u = BL * i / 80; outl.push(new THREE.Vector2(u, -bot(u))); }
  const sg = new THREE.ShapeGeometry(new THREE.Shape(outl), 1); const p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BL, (p.getY(i) - YMIN) / (YMAX - YMIN));
  const planeC = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const capMat = new THREE.MeshBasicMaterial({ map: ctex, side: THREE.DoubleSide, clippingPlanes: [planeC], toneMapped: false });
  const cap = new THREE.Mesh(sg, capMat); cap.position.z = .0015; grp.add(cap); api.cap = cap;
  api.setCut = r => {                                     // r: 0 utuh → 1 terbuka penuh (sapuan dari kepala ke ekor)
    const xl = -.02 + 1.1 * Math.min(1, Math.max(0, r)); grp.updateWorldMatrix(true, false); const xr = _wp.setFromMatrixPosition(grp.matrixWorld).x + _ws.setFromMatrixScale(grp.matrixWorld).x * xl; planeB.constant = -xr; planeC.constant = xr; cap.visible = r > .001; if (api.eyeNear) api.eyeNear.visible = r < .02;
  };
  api.setCut(0);
  return api;
}
