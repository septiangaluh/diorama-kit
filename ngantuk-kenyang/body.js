// Tokoh (manekin) dengan jendela potong di dada-perut dan tempurung kepala. open 0..1 = pembukaan; sleep 0..1 = kelopak mata turun.
import * as THREE from 'three';
import * as O from './organs.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
export const SKIN = '#e3a87c', SHIRT = '#2fa88c', HAIR = '#2a1f1c';
const PROF = [[-.12, .98, .72], [.1, 1.05, .82], [.5, 1.08, .98], [.95, 1.04, .98], [1.4, 1.05, .82], [1.9, 1.1, .72], [2.25, 1.04, .62], [2.48, .84, .52], [2.64, .56, .44], [2.78, .42, .39], [3.15, .37, .36]];   // y, rx, rz (perut buncit karena kenyang)
const pr = y => { let i = 0; while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++; const a = PROF[Math.max(0, i - 1)], b = PROF[i], c = PROF[i + 1], d = PROF[Math.min(PROF.length - 1, i + 2)], t = Math.min(1, Math.max(0, (y - b[0]) / (c[0] - b[0]))); return [1, 2].map(k => { const h = c[0] - b[0], m0 = (c[k] - a[k]) / ((c[0] - a[0]) || 1) * h, m1 = (d[k] - b[k]) / ((d[0] - b[0]) || 1) * h, t2 = t * t, t3 = t2 * t; return b[k] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + c[k] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); }); };
const surf = (th, y, k = 1) => { const [rx, rz] = pr(y); return new THREE.Vector3(Math.sin(th) * rx * k, y, Math.cos(th) * rz * k); };
function torsoGeo(y0, y1, k = 1) { const nu = 160, nv = 130, pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = -Math.PI + i / nu * 2 * Math.PI, y = y0 + (y1 - y0) * j / nv, p = surf(th, y, k); pos.push(p.x, p.y, p.z); uv.push(th, y); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const WIN = { yc: 1.17, hb: 1.14, ta: 1.0, p: 3 };
// buang piksel lewat syarat GLSL (pakai vP = posisi lokal, vT = uv sudut/tinggi)
function cutMat(mat, cond, U) { mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vT = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec2 vT; uniform float kO;').replace('void main() {', 'void main() {\n if (' + cond + ') discard;'); }; mat.customProgramCacheKey = () => cond; return mat; }
export function buildPerson({ arms = 'table', legs = true } = {}) {
  const g = new THREE.Group(), U = { kO: { value: 0 } }, api = { group: g, parts: {}, org: new THREE.Group() }, mesh = (geo, m, x = 0, y = 0, z = 0, par = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const win = 'kO > .001 && pow(abs(vT.x) / (' + WIN.ta.toFixed(2) + ' * kO), 3.) + pow(abs(vT.y - ' + WIN.yc + ') / (' + WIN.hb + ' * kO), 3.) < 1.';
  // baju, leher, dinding dalam
  const shirt = mesh(torsoGeo(-.12, 2.7), cutMat(M(SHIRT, { roughness: .85, side: THREE.DoubleSide }), win, U)); const neck = mesh(torsoGeo(2.55, 3.15, .97), M(SKIN));
  const inner = mesh(torsoGeo(-.1, 2.6, .95), M('#7c2b35', { side: THREE.BackSide, roughness: .8 })); inner.castShadow = false;
  const collar = mesh(O.vtube(Array.from({ length: 25 }, (_, i) => { const p = surf(Math.PI + i / 24 * 2 * Math.PI, 2.68, 1.03); return [p.x, p.y - .05 * Math.cos(Math.PI + i / 24 * 6.283), p.z]; }), () => .055, { close: false }), M('#238570'));
  // bibir potongan: kain, kulit, lemak
  const rims = [[1.012, 1.0, .036, '#238570'], [.985, .955, .04, SKIN], [.965, .905, .038, '#f3d27e']].map(([k, s, r, c]) => { const m = mesh(new THREE.BufferGeometry(), M(c, { roughness: .6 })); m.castShadow = false; return { m, k, s, r }; });
  let lastO = -1; const setRims = o => { if (Math.abs(o - lastO) < 1e-4) return; lastO = o; doRims(o); }; const doRims = o => rims.forEach(({ m, k, s, r }) => { m.visible = o > .03; if (!m.visible) return; const pts = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a), e = 2 / WIN.p, th = Math.sign(c) * Math.pow(Math.abs(c), e) * WIN.ta * o * s, y = WIN.yc + Math.sign(q) * Math.pow(Math.abs(q), e) * WIN.hb * o * s; pts.push(surf(th, y, k)); } m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, r, 10, true); });
  // rusuk di dinding dalam
  const ribs = new THREE.Group(); g.add(ribs); api.ribs = ribs; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 8; k++) { const th = s * (Math.PI - .15 - k / 8 * 1.95), p = surf(th, 2.2 - i * .2 - .16 * Math.sin(k / 8 * 2), .9); pts.push([p.x, p.y, p.z]); } mesh(O.vtube(pts, () => .034, { seg: 50, rs: 10 }), M('#f1e4c8'), 0, 0, 0, ribs); }
  // kepala
  const head = new THREE.Group(); head.position.set(0, 3.92, .05); g.add(head); api.head = head; const YC = .4;
  const hs = (rx, ry, rz) => { const s = new THREE.SphereGeometry(1, 96, 80), p = s.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const j = y < 0 ? 1 + .1 * y : 1; p.setXYZ(i, x * rx * j, y * ry, z * rz * j); } s.computeVertexNormals(); return s; };
  // kepala: bagian bawah dipotong di YC (UH = 1), tutup tempurung jadi mesh sendiri yang terangkat lalu mengecil
  const UH = { kO: { value: 0 } }, UC = { kO: { value: 1 } }, top = 'kO > .5 && vP.y > ' + YC, low = 'vP.y < ' + YC, hairline = '(vP.y < .02 + .52 * vP.z + .09 * sin(vP.x * 9.))', hm = () => M(HAIR, { roughness: .6, side: THREE.DoubleSide });
  const skull = [mesh(hs(.9, .98, .88), cutMat(M(SKIN), top, UH), 0, 0, 0, head), mesh(hs(.965, 1.04, .95), cutMat(hm(), hairline + ' || (' + top + ')', UH), 0, .01, -.03, head)];
  skull[1].castShadow = false;   // peta bayangan tidak mengenal discard: rambut penuh akan menggelapkan wajah
  const cap = new THREE.Group(); head.add(cap); const capHair = mesh(hs(.965, 1.04, .95), cutMat(hm(), hairline + ' || (' + low + ')', UC), 0, .01, -.03, cap); capHair.castShadow = false;
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.17, 24, 18), M(SKIN), s * .9, -.06, -.02, head); e.scale.set(.5, 1.1, .8); }
  // mangkuk tempurung
  const bowl = new THREE.Group(); bowl.position.y = YC; head.add(bowl); const rr = Math.sqrt(1 - (YC / .98) ** 2); for (const [k, r, c, y] of [[.95, .05, HAIR, 0], [.885, .05, SKIN, .0], [.82, .055, '#f4ead2', .01]]) { const t = mesh(new THREE.TorusGeometry(1, r, 12, 90), M(c, { roughness: .6 }), 0, y, -.02, bowl); t.rotation.x = Math.PI / 2; t.scale.set(k * rr * .99, k * rr * .98, 1); }
  const dk = mesh(new THREE.CircleGeometry(1, 60), M('#6d2430', { side: THREE.DoubleSide }), 0, -.02, -.02, bowl); dk.rotation.x = -Math.PI / 2; dk.scale.set(.8 * rr, .8 * rr, 1);
  // wajah
  const lids = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * .33, .02, .735); e.rotation.y = s * .3; head.add(e);
    mesh(new THREE.SphereGeometry(.17, 28, 20), M('#fbf7ef', { roughness: .3 }), 0, 0, 0, e).scale.z = .6; mesh(new THREE.SphereGeometry(.095, 22, 16), M('#3a2316', { roughness: .2 }), -s * .02, -.03, .062, e).scale.z = .55; mesh(new THREE.SphereGeometry(.026, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), .03, .0, .115, e);
    const lid = new THREE.Group(); e.add(lid); const l = mesh(new THREE.SphereGeometry(.187, 28, 14, 0, 6.2832, 0, Math.PI / 2), M('#cf9068', { side: THREE.DoubleSide }), 0, 0, 0, lid); l.scale.z = .68; const la = mesh(new THREE.TorusGeometry(.187, .015, 8, 28, Math.PI), M(HAIR), 0, 0, 0, lid); la.rotation.x = Math.PI / 2; la.scale.y = .68; lids.push(lid);
    const br = mesh(O.vtube([[-.16, s * .045, 0], [0, .04, .03], [.16, -s * .045, 0]], () => .03, { seg: 20, rs: 8 }), M(HAIR), s * .34, .29, .79, head); br.rotation.y = s * .36;
    const bl = mesh(new THREE.CircleGeometry(.12, 24), new THREE.MeshBasicMaterial({ color: '#e8674f', transparent: true, opacity: .32, depthWrite: false }), s * .5, -.24, .715, head); bl.rotation.set(.12, s * .62, 0); bl.castShadow = false; }
  mesh(new THREE.SphereGeometry(.1, 20, 16), M('#d99a6e'), 0, -.16, .87, head).scale.set(1, .85, .9);
  const mouth = mesh(O.vtube([[-.15, .02, -.03], [-.06, -.02, .02], [.06, -.02, .02], [.15, .035, -.03]], () => .024, { seg: 30, rs: 10 }), M('#7a2a2c'), 0, -.44, .755, head);
  // lengan
  for (const s of [-1, 1]) { const A = arms === 'table' ? [[s * .5, 2.3, 0], [s * .95, 2.18, .02], [s * 1.28, 1.75, .2], [s * 1.42, 1.25, .6], [s * 1.34, 1.02, 1.05], [s * .98, .98, 1.75]] : [[s * .5, 2.3, 0], [s * .92, 2.2, 0], [s * 1.17, 1.92, .02], [s * 1.25, 1.55, .04]];
    if (arms === 'table') { mesh(O.vtube(A.slice(0, 4), f => .28, { seg: 60 }), M(SHIRT, { roughness: .85 })); mesh(O.vtube(A.slice(2), f => .22 - .07 * f, { seg: 60 }), M(SKIN)); mesh(new THREE.SphereGeometry(.2, 24, 18), M(SKIN), ...A[5]).scale.set(.9, .62, 1.15); for (let i = 0; i < 4; i++) mesh(O.vtube([[0, 0, 0], [0, .03, .15], [0, -.03, .27]], () => .05, { seg: 16, rs: 10 }), M(SKIN), A[5][0] + (i - 1.5) * .085, A[5][1] + .01, A[5][2] + .1); }
    else { mesh(O.vtube(A, f => .28, { seg: 60, close: false }), M(SHIRT, { roughness: .85, side: THREE.DoubleSide })); mesh(new THREE.SphereGeometry(.245, 28, 20), M(SKIN), s * 1.25, 1.56, .04).scale.y = .55; } }
  if (legs) for (const s of [-1, 1]) { mesh(O.vtube([[s * .5, 0, .1], [s * .55, .02, .9], [s * .55, -.05, 1.6], [s * .55, -.9, 1.7], [s * .55, -1.75, 1.65]], f => .38 - .14 * f, { seg: 70 }), M('#33476b')); mesh(new THREE.SphereGeometry(.28, 20, 14), M('#5a3b2a'), s * .55, -1.8, 1.8).scale.set(.85, .5, 1.5); }
  // organ
  const org = api.org; g.add(org); const P = api.parts; P.lungs = O.buildLungs(); P.heart = O.buildHeart(); P.liver = O.buildLiver(); P.stomach = O.buildStomach(); P.gut = O.buildGut(); P.vessels = O.buildVessels(); Object.values(P).forEach(o => org.add(o)); P.brain = O.buildBrain(); head.add(P.brain);
  api.set = ({ open = 0, sleep = .5, lift = 0, out = 0 }) => { U.kO.value = open; setRims(open); inner.visible = ribs.visible = org.visible = open > .001; const hc = lift > .001 ? 1 : 0, ck = Math.min(1, lift / .5); UH.kO.value = hc; bowl.visible = P.brain.visible = !!hc; cap.visible = !!hc && ck < 1; cap.position.set(0, 1.5 * ck, -.5 * ck); cap.rotation.x = -.7 * ck; cap.scale.setScalar(Math.max(.01, 1 - ck * ck)); P.brain.position.set(0, .12 + .3 * Math.min(1, lift / .3) + lift, -.02); P.brain.scale.setScalar(.98); shirt.castShadow = open < .01; skull[0].castShadow = lift < .001;
    P.lungs.position.z = 0; P.stomach.position.set(.05 * out, 0, .34 * out); P.gut.position.set(0, .09 * out, .42 * out); P.gut.scale.set(1 - .12 * out, 1 - .06 * out, 1); P.vessels.position.z = .3 * out; P.liver.position.z = .1 + .2 * out; P.heart.position.z = .22 + .25 * out; lids.forEach(l => l.rotation.x = -.95 + 1.45 * sleep); };
  api.nod = a => { head.rotation.x = a; head.position.set(0, 3.92 - .22 * a, .05 + .3 * a); }; api.lift = (b, o) => { P.brain.position.y = .42 + b; }; api.lids = v => lids.forEach(l => l.rotation.x = -.95 + 1.45 * v);
  api.set({}); return api;
}
