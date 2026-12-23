// Koin logam prosedural. Sumbu koin = z lokal (muka menghadap +z). Bentuk pinggiran bisa diubah tiap frame lewat shape(fn).
import * as THREE from 'three';
// Relief muka: mahkota generik + titik keliling. Tanpa tulisan, tanpa meniru mata uang nyata.
function reliefTex() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, S, S); x.translate(S / 2, S / 2);
  const draw = () => { x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 34; x.beginPath(); x.arc(0, 0, 484, 0, 7); x.stroke();
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * 432, Math.sin(a) * 432, 11, 0, 7); x.fill(); }
    x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 382, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(-190, 90); x.lineTo(-240, -120); x.lineTo(-118, -22); x.lineTo(0, -190); x.lineTo(118, -22); x.lineTo(240, -120); x.lineTo(190, 90); x.closePath(); x.fill();
    x.beginPath(); x.roundRect(-196, 112, 392, 52, 18); x.fill(); for (const [a, b] of [[-240, -146], [0, -222], [240, -146]]) { x.beginPath(); x.arc(a, b, 30, 0, 7); x.fill(); }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + s * (.28 + i * .2); x.save(); x.translate(Math.cos(a) * 300, Math.sin(a) * 300); x.rotate(a + s * .9); x.beginPath(); x.ellipse(0, 0, 36, 13, 0, 0, 7); x.fill(); x.restore(); } };
  x.filter = 'blur(5px)'; draw(); x.filter = 'none'; x.fillStyle = '#5a5a5a'; for (const a of [-110, 0, 110]) { x.beginPath(); x.arc(a, 50, 18, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
let RT = null;
export const GOLD = { color: '#f2b53a', roughness: .3, metalness: .92 }, SILVER = { color: '#d3d9e0', roughness: .3, metalness: .92 };
export function makeCoin({ r = 1, th = .26, reeds = 90, kind = GOLD } = {}) {
  RT = RT || reliefTex(); const N = reeds * 4, F = [0, .35, .7, .9, 1], bev = th * .1, dep = Math.min(r * .035, r * Math.PI / reeds * .9), g = new THREE.Group();
  const nf = F.length * (N + 1), nW = 4 * (N + 1), pos = new Float32Array((2 * nf + nW) * 3), uv = new Float32Array((2 * nf + nW) * 2), idx = [];
  for (let s = 0; s < 2; s++) for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < N; j++) { const a = s * nf + i * (N + 1) + j, b = a + N + 1; s === 0 ? idx.push(a, b, b + 1, a, b + 1, a + 1) : idx.push(a, b + 1, b, a, a + 1, b + 1); }
  const nFace = idx.length; for (let i = 0; i < 3; i++) for (let j = 0; j < N; j++) { const a = 2 * nf + i * (N + 1) + j, b = a + N + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.addGroup(0, nFace, 0); geo.addGroup(nFace, idx.length - nFace, 1);
  // fn(theta) -> [radius, kekuatan gerigi 0..1]
  const shape = (fn = () => [r, 1]) => {
    for (let j = 0; j <= N; j++) { const jj = j % N, th0 = jj / N * Math.PI * 2, [R, k] = fn(th0), c = Math.cos(th0), s = Math.sin(th0), groove = jj % 4 > 1 ? dep * k : 0, ro = R - groove;
      for (let sd = 0; sd < 2; sd++) for (let i = 0; i < F.length; i++) { const q = sd * nf + i * (N + 1) + j, rr = (ro - bev) * F[i], X = rr * c, Y = rr * s; pos[q * 3] = X; pos[q * 3 + 1] = Y; pos[q * 3 + 2] = sd ? -th / 2 : th / 2; uv[q * 2] = X / (2 * r) + .5; uv[q * 2 + 1] = Y / (2 * r) + .5; }
      [[ro - bev, th / 2], [ro, th / 2 - bev], [ro, -th / 2 + bev], [ro - bev, -th / 2]].forEach(([rr, z], i) => { const q = 2 * nf + i * (N + 1) + j; pos[q * 3] = rr * c; pos[q * 3 + 1] = rr * s; pos[q * 3 + 2] = z; }); }
    geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; geo.computeVertexNormals();
    const n = geo.attributes.normal; for (let i = 0; i < 4; i++) { const a = 2 * nf + i * (N + 1), b = a + N, v = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), l = Math.hypot(...v) || 1; for (let k = 0; k < 3; k++) n.array[a * 3 + k] = n.array[b * 3 + k] = v[k] / l; }
    geo.computeBoundingSphere();
  };
  shape(); const face = new THREE.MeshStandardMaterial({ ...kind, bumpMap: RT, bumpScale: 5 }), wall = new THREE.MeshStandardMaterial({ ...kind, roughness: kind.roughness + .04 });
  const mesh = new THREE.Mesh(geo, [face, wall]); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); g.userData = { shape, r, face, wall, mesh }; return g;
}
const adiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// Pinggiran terkikis: tiap potongan {a: arah, d: dalam (0..), k: kemajuan 0..1} memotong tali busur tak rata.
export const clipFn = (r, cuts, reed = 1) => th => { let R = r, k = reed; for (const c of cuts) { if (c.k <= 0) continue; const df = adiff(th, c.a); if (df > 1.2) continue; const lim = (r - c.d * c.k) / Math.cos(df) + r * .006 * Math.sin(th * 37 + c.a * 9) * c.k; if (lim < R) { R = lim; k = 0; } } return [R, k]; };
