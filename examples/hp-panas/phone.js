// Ponsel generik TANPA merek dan logo. Bodi 3,8 x 8,0, sudut bulat. Tujuh lapis sepanjang sumbu tebal (y): kaca, layar, rangka, baterai, PCB, pendingin, tutup.
// Koordinat bentuk (x, y): y = arah atas ponsel; setelah ExtrudeGeometry diputar -90° di x, z = -y.
import * as THREE from 'three';
import { mulberry } from './engine/rng.js';
const W = 3.8, L = 8.0, R0 = .58;
const phys = o => new THREE.MeshPhysicalMaterial(o);
// ───── bentuk dan helper
const rrShape = (w, l, r) => { const s = new THREE.Shape(), x = w / 2, y = l / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false); return s; };
const rrPath = (w, l, r, cx = 0, cy = 0) => { const p = new THREE.Path(), x = w / 2, y = l / 2; p.moveTo(cx - x + r, cy - y); p.lineTo(cx + x - r, cy - y); p.absarc(cx + x - r, cy - y + r, r, -Math.PI / 2, 0, false); p.lineTo(cx + x, cy + y - r); p.absarc(cx + x - r, cy + y - r, r, 0, Math.PI / 2, false); p.lineTo(cx - x + r, cy + y); p.absarc(cx - x + r, cy + y - r, r, Math.PI / 2, Math.PI, false); p.lineTo(cx - x, cy - y + r); p.absarc(cx - x + r, cy - y + r, r, Math.PI, Math.PI * 1.5, false); return p; };
const roundedPoly = (pts, r) => { const s = new THREE.Shape(), n = pts.length, V = (a, b) => new THREE.Vector2(a[0], a[1]).sub(new THREE.Vector2(b[0], b[1])).normalize();
  const pa = i => { const p = pts[i], q = pts[(i + n - 1) % n], d = V(q, p); return [p[0] + d.x * r, p[1] + d.y * r]; }, pb = i => { const p = pts[i], q = pts[(i + 1) % n], d = V(q, p); return [p[0] + d.x * r, p[1] + d.y * r]; };
  s.moveTo(...pb(0)); for (let i = 1; i <= n; i++) { const k = i % n, a = pa(k), b = pb(k); s.lineTo(...a); s.quadraticCurveTo(pts[k][0], pts[k][1], ...b); } return s; };
const slabGeo = (shape, h, bev = .014) => { const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(.001, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 22 }); g.rotateX(-Math.PI / 2); g.translate(0, -(h - 2 * bev) / 2, 0); return g; };
const slab = (w, l, r, h, mats, bev = .014) => new THREE.Mesh(slabGeo(rrShape(w - 2 * bev, l - 2 * bev, Math.max(.01, r - bev)), h, bev), mats);
const P = (x, y, up = 0) => [x, up, -y];                                     // koordinat bentuk -> dunia lokal
// ───── tekstur prosedural
const mkNoise = (seed) => { const N = 64, g = new Float32Array(N * N); let s = seed * 2654435761 >>> 0; for (let i = 0; i < g.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; g[i] = s / 4294967296; }
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X0 = xi & 63, Y0 = yi & 63, X1 = (xi + 1) & 63, Y1 = (yi + 1) & 63, a = g[Y0 * N + X0], b = g[Y0 * N + X1], c = g[Y1 * N + X0], d = g[Y1 * N + X1], u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf); return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; };
  return (x, y, oct = 3) => { let r = 0, a = .5, f = 1, n = 0; for (let i = 0; i < oct; i++) { r += a * v(x * f, y * f); n += a; f *= 2; a *= .5; } return r / n; }; };
const heightToNormal = (size, hfn, strength = 3) => { const h = new Float32Array(size * size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) h[j * size + i] = hfn(i / size, j / size);
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const l = h[j * size + ((i - 1 + size) % size)], r = h[j * size + ((i + 1) % size)], u = h[((j - 1 + size) % size) * size + i], d = h[((j + 1) % size) * size + i]; let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1; const m = Math.hypot(nx, ny, nz); const k = (j * size + i) * 4; im.data[k] = (nx / m * .5 + .5) * 255; im.data[k + 1] = (ny / m * .5 + .5) * 255; im.data[k + 2] = (nz / m * .5 + .5) * 255; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const nA = mkNoise(5), nB = mkNoise(9);
const GAMES = [];
export function tickGame(t) { for (const q of GAMES) { q.draw(t); q.tex.needsUpdate = true; } }
const pixelN = () => { const t = heightToNormal(24, (u, v) => { const px = (u * 3) % 1, py = (v * 3) % 1, sub = Math.floor(px * 3) / 3, sx = (px * 3) % 1; const gap = Math.min(sx, 1 - sx) < .14 || py < .1 || py > .92; return gap ? 0 : .6 + .1 * Math.sin(sx * 3.14); }, 6); t.repeat.set(26, 26); return t; };
const foilN = () => { const t = heightToNormal(256, (u, v) => nA(u * 12, v * 5, 3) * .55 + Math.abs(Math.sin(u * 40 + nB(u * 8, v * 8, 2) * 6)) * .18 + nB(u * 60, v * 60, 2) * .1, 2.2); t.repeat.set(1, 2); return t; };
const brushedN = (rx = 3, ry = 60) => { const t = heightToNormal(256, (u, v) => nA(u * 6, v * 220, 2) * .7 + nB(u * 30, v * 30, 2) * .3, 1.4); t.repeat.set(rx, ry); return t; };
const mapTex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// peta PCB: hijau tua + bidang tembaga + jalur Manhattan + pad + sablon putih. Mengembalikan { map, bump } untuk kotak bentuk (cx, cy, w, l).
function pcbTextures(cx, cy, w, l, seed = 3) {
  const S = 360, cw = Math.round(w * S), ch = Math.round(l * S), c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = cw; c.height = b.height = ch;
  const x = c.getContext('2d'), y = b.getContext('2d'), R = mulberry(seed), X = u => (u - (cx - w / 2)) * S, Y = v => (1 - (v - (cy - l / 2)) / l) * ch;
  x.fillStyle = '#0c4a2b'; x.fillRect(0, 0, cw, ch); y.fillStyle = '#000'; y.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 50; i++) { const g = R() * .08; x.fillStyle = `rgba(30,110,70,${.05 + g})`; x.fillRect(R() * cw, R() * ch, 20 + R() * 90, 14 + R() * 60); }
  const trace = (pts, wd, col, alpha) => { x.strokeStyle = col; x.globalAlpha = alpha; x.lineWidth = wd; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, bb], i) => i ? x.lineTo(a, bb) : x.moveTo(a, bb)); x.stroke(); y.strokeStyle = '#fff'; y.globalAlpha = 1; y.lineWidth = wd; y.beginPath(); pts.forEach(([a, bb], i) => i ? y.lineTo(a, bb) : y.moveTo(a, bb)); y.stroke(); x.globalAlpha = 1; };
  for (let i = 0; i < 190; i++) { let px = R() * cw, py = R() * ch; const pts = [[px, py]], n = 2 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { if (k % 2) py += (R() - .5) * 220; else px += (R() - .5) * 260; pts.push([px, py]); } trace(pts, 2 + R() * 4, '#b98a3e', .5 + R() * .4); }
  const SOC = [-.45, 2.9], pads = (px, py, n, dx, col) => { for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { x.fillStyle = col; x.globalAlpha = .75; x.fillRect(X(px + i * dx) - 2, Y(py + j * dx) - 2, 4, 4); y.fillStyle = '#fff'; y.fillRect(X(px + i * dx) - 2, Y(py + j * dx) - 2, 4, 4); } x.globalAlpha = 1; };
  pads(SOC[0], SOC[1], 7, .075, '#d8b455'); pads(.95, 3.05, 4, .075, '#d8b455'); pads(.9, 2.05, 3, .075, '#d8b455');
  for (let i = 0; i < 260; i++) { const px = R() * cw, py = R() * ch; x.fillStyle = '#d2a64e'; x.globalAlpha = .8; x.beginPath(); x.arc(px, py, 2.2 + R() * 1.4, 0, 7); x.fill(); x.fillStyle = '#1a1208'; x.beginPath(); x.arc(px, py, 1, 0, 7); x.fill(); x.globalAlpha = 1; y.fillStyle = '#fff'; y.beginPath(); y.arc(px, py, 2.4, 0, 7); y.fill(); }
  x.strokeStyle = 'rgba(235,240,225,.6)'; x.lineWidth = 1.5; for (const [a, bb, ww, hh] of [[SOC[0], SOC[1], 1.2, 1.2], [.95, 3.05, 1, .85], [.9, 2.05, .75, 1.05], [-.5, 1.6, 1.25, .95], [0, 1.35, .6, .6]]) x.strokeRect(X(a - ww / 2), Y(bb + hh / 2), ww * S, hh * S);
  for (let i = 0; i < 24; i++) { x.fillStyle = 'rgba(235,240,225,.5)'; x.fillRect(R() * cw, R() * ch, 2 + R() * 10, 1.4); }
  return { map: mapTex(c), bump: (() => { const t = new THREE.CanvasTexture(b); t.anisotropy = 8; return t; })() };
}
function vcTextures() {            // vapor chamber: saluran berkelok timbul
  const c = document.createElement('canvas'), cs = 512; c.width = c.height = cs; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, cs, cs); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath();
  for (let i = 0; i < 9; i++) { const yy = 40 + i * 54; if (i % 2 === 0) { x.moveTo(50, yy); x.lineTo(cs - 50, yy); } else { x.moveTo(cs - 50, yy); x.lineTo(50, yy); } if (i < 8) { const ex = i % 2 === 0 ? cs - 50 : 50; x.lineTo(ex, yy); x.lineTo(ex, yy + 54); } } x.stroke();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
// ───── tujuh lapis. Tiap fungsi mengembalikan Group berpusat di titik tengah lapis (y = 0), x,z = pusat ponsel.
export function buildGlass() {
  const g = new THREE.Group(), m = phys({ color: '#ffffff', transmission: 1, thickness: .3, ior: 1.5, roughness: .05, clearcoat: 1, clearcoatRoughness: .03, attenuationColor: new THREE.Color('#cfeedd'), attenuationDistance: 2.2, specularIntensity: 1, envMapIntensity: 1.6 });
  g.add(slab(W, L, R0, .05, [m, m], .016));
  { const pts = rrShape(W - .06, L - .06, R0 - .03).getPoints(48).map(p => new THREE.Vector3(p.x, .0275, -p.y)), ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 })); g.add(ln);   // highlight tepi
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(.9, L * .8), new THREE.MeshBasicMaterial({ map: mapTex(c), transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); gl.rotation.x = -Math.PI / 2; gl.rotation.z = .5; gl.position.set(-.5, .028, -.3); gl.renderOrder = 8; g.add(gl); }
  const ring = rrShape(W - .1, L - .1, R0 - .05); ring.holes.push(rrPath(W - .42, L - .86, .46, 0, 0)); const ink = new THREE.Mesh(new THREE.ShapeGeometry(ring, 24), new THREE.MeshStandardMaterial({ color: '#050506', roughness: .25, metalness: .2, side: THREE.DoubleSide })); ink.rotation.x = -Math.PI / 2; ink.position.y = -.021; g.add(ink);
  const sp = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(.9, .1, .05), 12), new THREE.MeshStandardMaterial({ color: '#202226', roughness: .5 })); sp.rotation.x = -Math.PI / 2; sp.position.set(0, -.0205, -3.72); g.add(sp);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.085, 20), new THREE.MeshStandardMaterial({ color: '#0b1020', roughness: .1, metalness: .6 })); hole.rotation.x = -Math.PI / 2; hole.position.set(.9, -.0205, -3.72); g.add(hole);
  g.userData = { anchors: { edge: new THREE.Vector3(1.9, 0, .6), top: new THREE.Vector3(0, .03, -3.6) } }; return g;
}
export function buildDisplay() {
  const g = new THREE.Group(), top = phys({ color: '#05060a', roughness: .14, metalness: .2, clearcoat: 1, clearcoatRoughness: .06, normalMap: pixelN(), normalScale: new THREE.Vector2(.45, .45) }), side = phys({ color: '#16181d', roughness: .5, metalness: .6 });
  g.add(slab(W - .16, L - .16, R0 - .08, .08, [top, side], .012));
  { // layar menyala: game generik buatan kita (karakter kotak lari + skor), tanpa merek. Indikator cas kecil di pojok. Digambar ulang tiap frame lewat tickGame(t).
    const cw = 512, ch = 1100, c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d');
    const draw = t => {
      const sky = x.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#2a8fd6'); sky.addColorStop(.55, '#8fd6e8'); sky.addColorStop(1, '#f6e7b4'); x.fillStyle = sky; x.fillRect(0, 0, cw, ch);
      x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx0, cy, r] of [[90, 300, 46], [330, 230, 60], [470, 420, 38]]) { const px = ((cx0 - t * 36) % 640 + 640) % 640 - 60; x.beginPath(); x.arc(px, cy, r, 0, 7); x.arc(px + r * .9, cy + 8, r * .75, 0, 7); x.arc(px - r * .8, cy + 10, r * .65, 0, 7); x.fill(); }
      x.fillStyle = '#4fae5a'; x.fillRect(0, 760, cw, 340); x.fillStyle = '#3a8f47'; x.fillRect(0, 760, cw, 26); x.fillStyle = '#7a5a3c'; for (let i = 0; i < 12; i++) { const px = ((i * 70 - t * 260) % 840 + 840) % 840 - 70; x.fillRect(px, 880, 38, 14); x.fillRect(px + 30, 960, 38, 14); }
      for (const [o, hh] of [[0, 90], [1, 60]]) { const px = (((o * 330 + 420) - t * 260) % 660 + 660) % 660 - 80; x.fillStyle = '#d6452f'; x.fillRect(px, 760 - hh, 60, hh); x.fillStyle = '#ffb36b'; x.fillRect(px + 8, 760 - hh + 8, 14, 14); }
      const jump = Math.max(0, Math.sin(t * 3.1)) * 170; x.fillStyle = '#ffd34d'; x.fillRect(150, 760 - 78 - jump, 78, 78); x.fillStyle = '#1d2430'; x.fillRect(190, 760 - 56 - jump, 12, 22); x.fillRect(166, 760 - 56 - jump, 12, 22); x.fillRect(168, 760 - 30 - jump, 40, 8);
      for (let i = 0; i < 4; i++) { const px = ((i * 150 + 80 - t * 200) % 620 + 620) % 620 - 40, py = 470 + Math.sin(t * 4 + i) * 16; x.fillStyle = '#ffe14d'; x.beginPath(); x.arc(px, py, 20, 0, 7); x.fill(); x.strokeStyle = '#d99a12'; x.lineWidth = 5; x.stroke(); }
      x.fillStyle = 'rgba(20,28,48,.55)'; x.beginPath(); x.roundRect(30, 120, 200, 64, 18); x.fill(); x.fillStyle = '#fff'; x.font = '800 40px Inter, Arial, sans-serif'; x.textAlign = 'left'; x.fillText('SKOR ' + (1200 + Math.floor(t * 40)), 46, 166);
      x.fillStyle = 'rgba(20,28,48,.55)'; x.beginPath(); x.roundRect(372, 120, 112, 50, 14); x.fill(); x.fillStyle = '#7dffc0'; x.beginPath(); x.moveTo(402, 130); x.lineTo(388, 150); x.lineTo(398, 150); x.lineTo(394, 164); x.lineTo(412, 142); x.lineTo(402, 142); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.font = '700 28px Inter, Arial, sans-serif'; x.fillText('62%', 424, 158);
    }; draw(0);
    const sw = W - .42, sl = L - .86, tex = mapTex(c), scr = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(sw, sl, .42), 24), new THREE.MeshBasicMaterial({ map: tex, color: '#d8d8d8', toneMapped: false, side: THREE.DoubleSide })); const uv = scr.geometry.attributes.uv, p = scr.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / sw + .5, p.getY(i) / sl + .5);
    scr.rotation.x = -Math.PI / 2; scr.position.y = .0415; g.add(scr); GAMES.push({ draw, tex }); }
  const fx = new THREE.Mesh(new THREE.BoxGeometry(1.5, .012, .95), new THREE.MeshStandardMaterial({ color: '#c88a2f', roughness: .6 })); fx.position.set(0, -.05, L / 2 - .5); g.add(fx);
  const cn = new THREE.Mesh(new THREE.BoxGeometry(.7, .03, .16), new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .5 })); cn.position.set(0, -.062, L / 2 - .08); g.add(cn);
  g.userData = { anchors: { edge: new THREE.Vector3(1.8, 0, .2), flex: new THREE.Vector3(0, -.05, L / 2 - .5) } }; return g;
}
export function buildFrame() {
  const g = new THREE.Group(), sh = rrShape(W - .028, L - .028, R0 - .014);
  for (const [w, l, r, cx, cy] of [[3.3, 2.75, .2, 0, 2.4], [2.15, 4.45, .15, -.62, -1.3], [.95, 4.0, .12, 1.22, -1.55]]) sh.holes.push(rrPath(w, l, r, cx, cy));
  const m = phys({ color: '#aab1b9', metalness: .92, roughness: .34, clearcoat: .12, normalMap: brushedN(.6, 12), normalScale: new THREE.Vector2(.5, .5) });
  g.add(new THREE.Mesh(slabGeo(sh, .16, .014), m));
  const dk = new THREE.MeshStandardMaterial({ color: '#2a2d33', roughness: .45, metalness: .5 });
  for (const [yy, ll] of [[1.0, .9], [2.35, .6], [1.4, .6]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.07, .08, ll), yy === 1.4 ? m : dk); b.position.set(W / 2 + .01, 0, -yy); g.add(b); }
  for (const [yy] of [[3.55], [-3.55]]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(2.2, .14, .05), dk); sl.position.set(0, 0, -yy - (yy > 0 ? 0 : 0)); }
  for (const [x, y] of [[-1.1, 3.55], [1.1, 3.55], [-1.1, -3.55], [1.1, -3.55]]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .16, 12), m); sc.position.set(x, 0, -y); g.add(sc); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .02, 8), new THREE.MeshStandardMaterial({ color: '#1a1c20', metalness: .8, roughness: .4 })); hd.position.set(x, .09, -y); g.add(hd); }
  g.userData = { anchors: { edge: new THREE.Vector3(1.9, 0, 1.2), button: new THREE.Vector3(1.95, 0, -1.4) } }; return g;
}
export function buildBattery() {
  const g = new THREE.Group(), cx = -.62, cy = -1.3, body = phys({ color: '#c3cad2', metalness: .85, roughness: .3, normalMap: foilN(), normalScale: new THREE.Vector2(.55, .55), clearcoat: .3, clearcoatRoughness: .35 });
  const m = slab(2.1, 4.35, .34, .16, body, .062); m.position.set(cx, 0, -cy); m.userData.isBody = true; g.add(m);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 512);
  x.fillStyle = '#f9fafb'; x.strokeStyle = '#1d2430'; x.lineWidth = 6; x.beginPath(); x.roundRect(24, 120, 208, 270, 18); x.fill(); x.stroke(); x.fillStyle = '#49c6a5'; x.beginPath(); x.roundRect(24, 120, 208, 46, [18, 18, 0, 0]); x.fill(); x.stroke();
  x.fillStyle = '#1d2430'; x.textAlign = 'center'; x.font = '900 50px Inter, Arial, sans-serif'; x.fillText('Li-ion', 128, 236); x.font = '700 34px Inter, Arial, sans-serif'; x.fillText('3,85 V', 128, 292); x.fillText('4500 mAh', 128, 340);
  x.fillStyle = '#d6452f'; x.beginPath(); x.arc(70, 440, 30, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(52, 436, 36, 9); x.fillRect(65, 423, 9, 35); x.fillStyle = '#1d2430'; x.beginPath(); x.arc(186, 440, 30, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(168, 436, 36, 9);   // simbol + dan -
  const lab = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(1.85, 3.95, .1), 10), new THREE.MeshPhysicalMaterial({ map: mapTex(c), transparent: true, roughness: .5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); const uv = lab.geometry.attributes.uv, p = lab.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.85 + .5, p.getY(i) / 3.95 + .5); lab.rotation.x = -Math.PI / 2; lab.position.set(cx, .0875, -cy); g.add(lab);
  for (const dx of [-.28, .28]) { const mt = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .55), new THREE.MeshStandardMaterial({ color: '#e4e8ec', metalness: 1, roughness: .22 })); mt.position.set(cx + .2 + dx, .0, -cy + 2.48); g.add(mt); }
  const tab = new THREE.Mesh(new THREE.BoxGeometry(1.3, .014, .85), new THREE.MeshStandardMaterial({ color: '#e0a23a', metalness: .8, roughness: .35 })); tab.position.set(cx + .2, -.01, -cy + 2.55); g.add(tab);
  const con = new THREE.Mesh(new THREE.BoxGeometry(.55, .045, .2), new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .5 })); con.position.set(cx + .2, -.005, -cy + 2.98); g.add(con);
  const pull = new THREE.Mesh(new THREE.BoxGeometry(.5, .008, 1.2), new THREE.MeshStandardMaterial({ color: '#e9e9e2', roughness: .8 })); pull.position.set(cx - .55, -.079, -cy + 2.4); g.add(pull);
  g.userData = { anchors: { label: new THREE.Vector3(cx, .09, -cy), edge: new THREE.Vector3(cx + 1.05, 0, -cy + .8) } }; return g;
}
export const PCB_OUTLINE = [[-1.65, 3.85], [-1.65, .95], [.65, .95], [.65, -3.55], [1.65, -3.55], [1.65, 3.85]];
export const SOC = [-.45, 2.9];
export function buildPCB() {
  const g = new THREE.Group(), tx = pcbTextures(0, .15, 3.3, 7.4);
  const bm = phys({ map: tx.map, bumpMap: tx.bump, bumpScale: 1.2, color: '#ffffff', roughness: .42, clearcoat: .35, clearcoatRoughness: .3 });
  const geo = slabGeo(roundedPoly(PCB_OUTLINE, .16), .07, .006), pp = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, (pp.getX(i) + 1.65) / 3.3, (-pp.getZ(i) + 3.55) / 7.4);
  g.add(new THREE.Mesh(geo, [bm, new THREE.MeshStandardMaterial({ color: '#c8b27a', roughness: .6 })]));
  const top = .035, comp = (w, l, h, x, y, mat, rad = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat); b.position.set(...P(x, y, top + h / 2)); g.add(b); return b; };
  const plastic = new THREE.MeshStandardMaterial({ color: '#1a1c1f', roughness: .92, metalness: 0, envMapIntensity: .25, emissive: '#5a1400', emissiveIntensity: .35 }), dieM = new THREE.MeshStandardMaterial({ color: '#9aa1a8', roughness: .4, metalness: .9, emissive: '#ff6a2a', emissiveIntensity: .1 }), plastic2 = new THREE.MeshStandardMaterial({ color: '#1f2228', roughness: .5, metalness: .1 }), tin = new THREE.MeshStandardMaterial({ color: '#cfd3d8', roughness: .38, metalness: .95 }), silver = new THREE.MeshStandardMaterial({ color: '#e9edf1', roughness: .22, metalness: 1 }), gold = new THREE.MeshStandardMaterial({ color: '#d9b64d', roughness: .3, metalness: 1 });
  comp(1.0, 1.0, .08, SOC[0], SOC[1], plastic); comp(.46, .46, .03, SOC[0], SOC[1], dieM).position.y += .08;      // SoC + die perak
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#d3d7dc'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#4a4e55'; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(14 + i * 17, 14 + j * 17, 4.5, 0, 7); x.fill(); } const t = mapTex(cv); const can = comp(1.15, .85, .075, -.5, 1.6, new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', roughness: .4, metalness: .95 })); can.name = 'shield'; }
  comp(.85, .7, .06, .95, 3.05, plastic2); comp(.18, .18, .01, .7, 2.82, silver).position.y += .06;               // RAM
  comp(.6, .9, .05, .9, 2.05, plastic); comp(.45, .45, .05, 0, 1.35, plastic2);                                // penyimpanan + PMIC
  for (const [w, l, x, y] of [[.55, .22, -.95, 1.07], [.5, .2, 1.3, 1.1], [.45, .2, 1.3, 3.65], [.4, .2, -1.25, 3.7]]) { comp(w, l, .05, x, y, plastic); comp(w - .1, .03, .012, x, y, gold).position.y += .03; }
  const usb = comp(.95, .42, .18, 1.15, -3.38, tin); const slot = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, .04), new THREE.MeshStandardMaterial({ color: '#08090b' })); slot.position.set(...P(1.15, -3.6, top + .09)); g.add(slot);
  // komponen kecil: dua InstancedMesh (kapasitor cokelat, resistor hitam), diacak dengan benih dan menghindari komponen besar
  const R = mulberry(41), avoid = [[SOC[0], SOC[1], .6, .6], [-.5, 1.6, .7, .55], [.95, 3.05, .5, .42], [.9, 2.05, .35, .52], [0, 1.35, .3, .3], [-.95, 1.07, .32, .16], [1.3, 1.1, .3, .15], [1.3, 3.65, .28, .15], [-1.25, 3.7, .25, .15], [1.15, -3.4, .55, .28]];
  const ok = (x, y) => { if (x < -1.55 || x > 1.55 || y > 3.75 || y < .98 && x < .72 || y < -3.45) return false; if (y < .95 && x < .72) return false; return !avoid.some(([ax, ay, aw, ah]) => Math.abs(x - ax) < aw && Math.abs(y - ay) < ah); };
  const mk = (col, n) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .03, .04), new THREE.MeshStandardMaterial({ color: col, roughness: .5, metalness: .2 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0, tries = 0; while (k < n && tries++ < 4000) { const x = -1.6 + R() * 3.2, y = -3.5 + R() * 7.3; if (!ok(x, y)) continue; q.setFromEuler(new THREE.Euler(0, R() < .5 ? 0 : Math.PI / 2, 0)); m4.compose(new THREE.Vector3(...P(x, y, top + .015)), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(k++, m4); } im.count = k; g.add(im); };
  mk('#a98448', 140); mk('#1d1f23', 90);
  g.userData = { anchors: { soc: new THREE.Vector3(...P(SOC[0], SOC[1], top + .13)), board: new THREE.Vector3(0, top, -.15), edge: new THREE.Vector3(1.6, 0, 1.2) } }; return g;
}
export function buildHeatSheet() {
  const g = new THREE.Group(), gr = phys({ color: '#272b31', metalness: .65, roughness: .38, normalMap: brushedN(.4, 8), normalScale: new THREE.Vector2(.7, .7), sheen: .6, sheenColor: new THREE.Color('#6a7380') });
  const sheet = slab(3.3, 5.4, .3, .03, gr, .008); sheet.position.set(0, -.02, -1.2); g.add(sheet);
  const vt = vcTextures(), cu = phys({ color: '#cc7b44', metalness: 1, roughness: .27, bumpMap: vt, bumpScale: .9, clearcoat: .2, clearcoatRoughness: .4 });
  const plate = slab(2.0, 3.3, .38, .045, cu, .012); plate.position.set(-.45, .03, -2.55); g.add(plate);
  const geoUV = plate.geometry.attributes; { const p = geoUV.position, uv = geoUV.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.0 + .5, -p.getZ(i) / 3.3 + .5); }
  const tape = new THREE.Mesh(new THREE.BoxGeometry(.5, .006, .26), new THREE.MeshStandardMaterial({ color: '#e5e0d0', roughness: .8 })); tape.position.set(.9, .0, -3.7); g.add(tape);
  g.userData = { anchors: { copper: new THREE.Vector3(-.45, .06, -2.55), edge: new THREE.Vector3(1.6, 0, -.8) } }; return g;
}
export function buildCover() {
  const g = new THREE.Group(), gl = phys({ color: '#2b3d5e', roughness: .3, metalness: .15, clearcoat: .9, clearcoatRoughness: .15, sheen: .5, sheenColor: new THREE.Color('#6c8bd0') });
  g.add(slab(W, L, R0, .07, [gl, gl], .016));
  const dark = phys({ color: '#14171d', metalness: .85, roughness: .3 }), metal = phys({ color: '#c3c8d0', metalness: 1, roughness: .22 });
  const isl = slab(1.6, 2.1, .42, .06, dark, .01); isl.position.set(-.95, -.07, -2.7); g.add(isl);
  for (const [lx, ly] of [[-.38, .55], [-.38, -.38], [.38, .08]]) { const px = -.95 + lx, pz = -2.7 - ly;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .07, 28), metal); ring.position.set(px, -.135, pz); g.add(ring);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .075, 28), phys({ color: '#070b16', roughness: .06, metalness: .3, clearcoat: 1, iridescence: .9, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 500] })); lens.position.set(px, -.137, pz); g.add(lens);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .08, 20), new THREE.MeshStandardMaterial({ color: '#02040a', roughness: .05, metalness: .5 })); inner.position.set(px, -.14, pz); g.add(inner); }
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .02, 16), new THREE.MeshBasicMaterial({ color: '#fff3c4' })); fl.position.set(-.95 + .6, -.138, -2.7 - .85); g.add(fl);
  // koil pengisian nirkabel tembaga di sisi dalam + lembar ferit
  const fer = slab(1.9, 1.9, .95, .012, new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: .6 }), .004); fer.position.set(0, .042, -.3); g.add(fer);
  const pts = []; for (let i = 0; i <= 260; i++) { const t = i / 260, a = t * Math.PI * 2 * 8, r = .34 + t * .62; pts.push(new THREE.Vector3(Math.cos(a) * r, .056, -.3 + Math.sin(a) * r)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 520, .016, 6), phys({ color: '#c8773a', metalness: 1, roughness: .3 })));
  g.userData = { anchors: { camera: new THREE.Vector3(-.95, -.14, -2.7), coil: new THREE.Vector3(0, .06, -.3), edge: new THREE.Vector3(1.9, 0, 1.0) } }; return g;
}
// ───── susunan: dari bawah ke atas. Pusat tiap lapis (y), lalu ponsel utuh untuk di meja.
export const LAYERS = [
  { id: 'cover', nama: 'Tutup belakang', build: buildCover, y: 0 }, { id: 'heat', nama: 'Pendingin', build: buildHeatSheet, y: .07 }, { id: 'pcb', nama: 'Papan sirkuit', build: buildPCB, y: .1575 },
  { id: 'battery', nama: 'Baterai', build: buildBattery, y: .375 }, { id: 'frame', nama: 'Rangka', build: buildFrame, y: .53 }, { id: 'display', nama: 'Layar', build: buildDisplay, y: .65 }, { id: 'glass', nama: 'Kaca depan', build: buildGlass, y: .715 }];
export const MID = .3575;
// Ponsel utuh (lapis menumpuk rapat) dengan kaca di atas; skala s. Pusat bawah ponsel di y=0.
// shell: dinding samping penuh supaya ponsel tertutup rapat saat dilihat dari dekat setinggi meja (gaya sinematik)
export function assembledPhone(s = 1, { shell = false } = {}) { const g = new THREE.Group(); for (const l of LAYERS) { const p = l.build(); p.position.y = l.y; g.add(p); }
  if (shell) { const sh = rrShape(W + .02, L + .02, R0 + .01); sh.holes.push(rrPath(W - .1, L - .1, R0 - .05)); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .72, bevelEnabled: false, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color: '#8d949c', roughness: .35, metalness: .55 })); m.rotation.x = -Math.PI / 2; m.position.y = -.02; g.add(m); }
  g.scale.setScalar(s); return g; }
