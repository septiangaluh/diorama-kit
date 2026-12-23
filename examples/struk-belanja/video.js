// Struk belanja bukan kertas biasa: video penuh 50 s (waktu = waktu VO). Papan 1x -> struk 9x -> reaksi panas 25x -> kartu -> bak bubur kertas -> dua tong -> dompet -> 1x (loop).
import { createStage, THREE, lerp } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { getTheme } from './engine/theme.js';
import { project } from './engine/camera.js';
import { mulberry } from './engine/rng.js';
import { buildShop, buildReceipt, miniReceipt, paperKinds, buildVat, sheet, canvasTex, drawReceipt, rb, TOP, PRN, BIN_K, BIN_R, BIN_H, WAL, HOV, VAT, RL } from './world.js';
import { M } from './engine/palette.js';
import { CAPTIONS } from './script.js';
const st = createStage(), { W, H, Q, rd, sc } = st, TH = getTheme('bongkar'), PAL = TH.pal, DUR = 50, THUMB = Q.get('thumb') === '1'; window.DUR = DUR; st.hud = 'v';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => sm((t - a) / (b - a)), win = (t, a, b, f = .3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
const eoB = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }, TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a);
const arc = (a, b, hgt, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * k) * hgt, lerp(a[2], b[2], k)];
rd.toneMappingExposure = .95;
// ───── isi adegan
const shop = buildShop(), rc = buildReceipt(), ru = rc.userData, kinds = paperKinds(), vat = buildVat(), R = mulberry(99); sc.add(shop.g, rc, vat.g);
for (const k in kinds) { kinds[k].userData.g = new THREE.Group(); kinds[k].userData.g.add(kinds[k]); sc.add(kinds[k].userData.g); }
const burst = [...Array(7)].map((_, i) => { const m = M('#ffffff', { roughness: .85 }), s = sheet(.95, 1.25, .03, { curl: .14, mats: m }), g = new THREE.Group(); g.add(s); g.userData = { m, i, a: i / 7 * TAU + .4, r: .9 + R() * .9, h: 2.3 + R() * 1.6, s: 1 + R() }; sc.add(g); return g; });
const minis = [...Array(5)].map((_, i) => { const g = new THREE.Group(); g.add(miniReceipt(R)); g.userData = { i }; sc.add(g); return g; });
const vHvs = [0, 1].map(i => { const g = new THREE.Group(), m = sheet(1.25, 1.7, .04, { curl: .08, mats: M('#ffffff', { roughness: .8 }) }); g.add(m); vat.g.add(g); return g; }), vRc = miniReceipt(R); vRc.scale.setScalar(1.75); const vRcG = new THREE.Group(); vRcG.add(vRc); vat.g.add(vRcG);
// 25x: kisi butiran zat peka panas di atas lapis 2 + kepala panas yang lewat dan memunculkan tulisan
const FONT = { S: ['11111', '10000', '11111', '00001', '11111'], T: ['11111', '00100', '00100', '00100', '00100'], R: ['11110', '10001', '11110', '10010', '10001'], U: ['10001', '10001', '10001', '10001', '11111'], K: ['10001', '10010', '11100', '10010', '10001'] };
const micro = new THREE.Group(), NX = 33, NZ = 15, SPC = .0285, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.0118, 14, 10), new THREE.MeshStandardMaterial({ roughness: .35 }), NX * NZ), dInfo = [];
{ const word = 'STRUK'; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const cx = i - 2, cz = j - 5, ch = Math.floor(cx / 6), on = cx >= 0 && cx % 6 < 5 && cz >= 0 && cz < 5 && ch < 5 && FONT[word[ch]][cz][cx % 6] === '1'; dInfo.push({ x: (i - (NX - 1) / 2) * SPC + (R() - .5) * .003, z: (j - (NZ - 1) / 2) * SPC + (R() - .5) * .003, on, r: .85 + R() * .3, h: R() }); } }
dots.castShadow = dots.receiveShadow = true; dots.frustumCulled = false; micro.add(dots);
const head = new THREE.Group(); head.add(rb(1.02, .12, .1, .02, M('#39424f', { roughness: .4, metalness: .3 }), 0, .085, 0)); const hotBar = new THREE.Mesh(new THREE.BoxGeometry(1.0, .02, .05), new THREE.MeshBasicMaterial({ color: '#ff8a2a' })); hotBar.position.y = .02; head.add(hotBar); micro.add(head);
const glowT = canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,170,70,.95)'); g.addColorStop(.4, 'rgba(255,100,40,.4)'); g.addColorStop(1, 'rgba(255,80,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .34), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = .024; head.add(glow);
const hotL = new THREE.PointLight('#ff8a3a', 0, 1.2, 1.4); hotL.position.y = .1; head.add(hotL); sc.add(micro);
// partikel debu melayang di sekitar struk
const moteT = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(190,220,255,.95)'); g.addColorStop(1, 'rgba(150,190,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), motes = new THREE.Group(); sc.add(motes);
for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: moteT, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { x: (R() - .5) * 3.4, y: (R() - .5) * 4, z: (R() - .5) * 1.6, p: R() * TAU, s: .02 + R() * .045 }; motes.add(s); }
// ───── latar
const BG = TH.bg.room(); sc.background = BG;
const navyT = canvasTex(1080, 1920, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#08102b'], [.45, '#10224f'], [1, '#0a1434']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = mulberry(5);
  for (const [cx, cy, rr, c] of [[470, 830, 760, 'rgba(70,120,230,.42)'], [900, 260, 460, 'rgba(110,90,220,.22)'], [120, 1500, 520, 'rgba(40,150,190,.18)']]) { const q = x.createRadialGradient(cx, cy, 10, cx, cy, rr); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }
  for (let i = 0; i < 420; i++) { const s = Math.pow(r(), 5) * 3.4 + .7; x.globalAlpha = .3 + r() * .7; x.fillStyle = r() < .2 ? '#ffe9b8' : '#dbe8ff'; const X = r() * w, Y = r() * h; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill(); if (s > 2.6) { x.globalAlpha *= .5; x.fillRect(X - s * 4, Y - .7, s * 8, 1.4); x.fillRect(X - .7, Y - s * 4, 1.4, s * 8); } } x.globalAlpha = 1; });
navyT.wrapS = THREE.MirroredRepeatWrapping; const navyM = new THREE.MeshBasicMaterial({ map: navyT, transparent: true, opacity: 0, depthWrite: false }), navy = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), navyM); navy.renderOrder = -5; sc.add(navy);
// ───── cahaya
const key = new THREE.DirectionalLight('#fff0dc', 2.7); key.castShadow = true; key.shadow.mapSize.set(3072, 3072); sc.add(key, key.target); sc.add(new THREE.HemisphereLight('#dfeaff', '#a08a6c', 1.05)); const rim = new THREE.DirectionalLight('#9fc4ff', .8); rim.position.set(14, 10, -16); sc.add(rim);
function light(c, r) { key.target.position.set(...c); key.position.set(c[0] + 5 * 3, c[1] + 24, c[2] + 11); key.target.updateMatrixWorld(); const s = key.shadow.camera; if (s.right !== r) { Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 70 }); s.updateProjectionMatrix(); key.shadow.bias = -.0004; key.shadow.normalBias = r > 8 ? .03 : .006; } }
// ───── kamera
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 160), DIST = 70, VW1 = 28;
function setCam(o) { const { x, y, z, vw, az, el, fx, fy } = o, VH = vw * H / W, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.left = -vw * fx; cam.right = vw * (1 - fx); cam.top = VH * fy; cam.bottom = -VH * (1 - fy); cam.updateProjectionMatrix(); cam.position.set(x + DIST * Math.cos(e) * Math.sin(a), y + DIST * Math.sin(e), z + DIST * Math.cos(e) * Math.cos(a)); cam.lookAt(x, y, z); cam.updateMatrixWorld(); }
const K = (p, vw, az, el, o = {}) => ({ x: p[0], y: p[1], z: p[2], vw, az, el, fx: .435, fy: .432, wx: 0, wy: 330, ...o });
const mid = [(BIN_K[0] + BIN_R[0]) / 2, 2.4, (BIN_K[2] + BIN_R[2]) / 2], V0 = VAT;
const W0 = K([.3, 1.9, .3], VW1, 45, 35, { wy: 400 });
const KEYS = [[0, W0], [2.3, K([1.6, 3.6, .4], 19, 45, 34)], [3.7, K([2.0, 4.6, 1.8], 13.5, 42, 33)], [5.0, K([1.1, 3.7, 5], 10.5, 40, 32)], [7.3, K([1.1, 4.2, 5], 11.5, 48, 30)], [8.6, K([1.1, 4.7, 5], 10.6, 47, 28)], [11.9, K([1.1, 4.3, 5], 9.6, 43, 32)],
  [14.7, K(HOV, 3.5, 26, 42, { wy: 380 })], [16.0, K(HOV, 28 / 9, 22, 44, { wy: 400 })], [18.1, K(HOV, 28 / 9, 26, 40, { wy: 400 })], [19.5, K(HOV, 28 / 9, 27, 33, { fx: .30, fy: .45, wx: 250, wy: 420 })], [21.35, K(HOV, 28 / 9, 23, 33, { fx: .30, fy: .45, wx: 250, wy: 420 })],
  [22.15, K(HOV, 28 / 25, 6, 50, { wy: 330 })], [23.4, K(HOV, 28 / 25, 3, 52, { wy: 330 })], [24.2, K(HOV, 3.6, 20, 44, { wy: 420 })], [27.4, K(HOV, 3.4, 26, 44, { wy: 440 })],
  [27.4, K([V0[0], 2.9, 0], 10.4, 38, 32)], [30.6, K([V0[0], 2.4, 0], 8.9, 45, 34)], [33.2, K([V0[0], 2.0, 0], 7.6, 52, 38)], [35.1, K([V0[0], 2.0, 0], 8.4, 56, 36)],
  [35.1, K(mid, 14, 40, 33)], [37.6, K([mid[0], 2.9, mid[2]], 11.8, 44, 32)], [40.8, K([mid[0], 3.0, mid[2]], 11.2, 49, 31)], [41.6, K([mid[0], 3.0, mid[2]], 11.6, 47, 32)], [42.9, K([WAL[0], 4.3, WAL[2]], 7.4, 38, 34)], [45.6, K([WAL[0], 4.3, WAL[2]], 7.9, 44, 33)], [49.0, W0], [DUR, W0]];
function camAt(t) { let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++; const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1], p = sm((t - t0) / Math.max(1e-6, t1 - t0)), o = {}; for (const k in a) o[k] = k === 'vw' ? Math.exp(lerp(Math.log(a.vw), Math.log(b.vw), p)) : lerp(a[k], b[k], p); return o; }
// ───── pos-proses
const hide = [navy]; sc.traverse(o => { if (o !== navy && (o.isSprite || o.isLine || (o.isMesh && [].concat(o.material).some(m => m.transparent)))) hide.push(o); });
const post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', radius: .5, thickness: 2, scale: 1.1, hide }); post.tilt.width.value = .34; post.tilt.haze.value = .04;
let C = null; const q4 = new THREE.Matrix4(), cA = new THREE.Color(), cW = new THREE.Color('#dfeaf6'), cB = new THREE.Color('#141824'), cH = new THREE.Color('#ff8a2a'), cPap = new THREE.Color('#ffffff'), cBad = new THREE.Color('#e8703f');
const navyAt = t => t < 25 ? seg(t, 13.4, 14.5) : 1 - seg(t, 35.15, 35.95);
const place = (g, p, rx = 0, ry = 0, rz = 0, s = 1) => { g.visible = s > .002; g.position.set(...p); g.rotation.set(rx, ry, rz); g.scale.setScalar(Math.max(s, .001)); };
const shake = (t, t0, a = .07) => t < t0 ? 0 : Math.sin((t - t0) * 26) * a * Math.exp(-(t - t0) * 4.5);
const inK = [BIN_K[0], .95, BIN_K[2]], inR = [BIN_R[0], .95, BIN_R[2]], upK = [BIN_K[0], 5.2, BIN_K[2]], upR = [BIN_R[0], 5.0, BIN_R[2]], Q4 = Math.PI / 4, H2 = Math.PI / 2;
rc.rotation.order = 'YXZ';
function receiptAt(t) {   // struk utama: cetak -> tong kertas -> keluar -> close-up -> (hilang) -> tong residu
  const sway = Math.sin(t * 2.1) * .06; rc.rotation.order = 'YXZ';
  if (t < 4.95) { const k = seg(t, .35, 2.1), slot = [PRN[0], TOP + .78 - RL / 2 + k * RL * 1.0, PRN[2] + .1], A = [2.2, 6.6, .6]; if (t < 2.25) return place(rc, slot, H2, 0, 0, k > 0 ? 1 : 0);
    if (t < 3.55) { const q = seg(t, 2.25, 3.2); return place(rc, [lerp(slot[0], A[0], q), lerp(slot[1], A[1], q), lerp(slot[2], A[2], q)], H2 - .35 * q, Q4 * q, sway * 2 * q); }
    if (t < 4.6) { const q = seg(t, 3.55, 4.6), p = arc(A, upK, 1.1, q); return place(rc, p, lerp(H2 - .35, H2, q), Q4 + Math.sin(q * Math.PI) * .9, sway); }
    const q = cl((t - 4.6) / .35); return place(rc, [upK[0], lerp(upK[1], inK[1], q * q), upK[2]], H2, Q4); }
  if (t < 12.15) return place(rc, inK, 0, 0, 0, 0);
  if (t < 24.6) { const q = seg(t, 12.15, 13.7), f = seg(t, 17.5, 18.5), p = t < 13.7 ? arc(inK, HOV, 1.2, eoB(q, .6)) : HOV, live = seg(t, 13.7, 14.5) * (1 - f); return place(rc, [p[0], p[1] + Math.sin(t * 1.7) * .03 * live, p[2]], lerp(lerp(H2, .42, q), 0, f), lerp(Q4, 0, q) + Math.sin(t * 1.3) * .1 * live, 0, 1 - seg(t, 23.95, 24.45)); }
  if (t < 37.5 || t > 40.95) return place(rc, inK, 0, 0, 0, 0);
  if (t < 39.1) { const q = eoB((t - 37.5) / .9, 1); return place(rc, [upK[0], lerp(inK[1], upK[1], q), upK[2]], H2, Q4 + sway, sway); }
  if (t < 40.45) { const q = seg(t, 39.1, 40.45); return place(rc, arc(upK, upR, 1.3, q), H2, Q4 + TAU * q, sway * (1 - q)); }
  const q = cl((t - 40.45) / .4); return place(rc, [upR[0], lerp(upR[1], inR[1], q * q), upR[2]], H2, Q4);
}
const headZ = t => lerp(-.3, .3, seg(t, 22.0, 23.15));
function onFrame(t) {
  C = THUMB ? K([3.05, 3.9, 3.05], 7.0, 38, 22, { fx: .5, fy: .458 }) : camAt(t); setCam(C);
  const nv = THUMB ? 1 : navyAt(t), board = nv < .985 || THUMB, close = !board && t < 27.4, vatOn = !THUMB && t >= 27.4 && t < 35.12;
  shop.g.visible = board; vat.g.visible = vatOn; navyM.opacity = nv; { const VH = C.vw * H / W, off = board ? (t < 25 ? -1.75 : 26) : -14, d = V(0, 0, -1).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion);
    navy.position.set(C.x, C.y, C.z).addScaledVector(d, THUMB ? 14 : -off).addScaledVector(rt, C.vw * (.5 - C.fx)).addScaledVector(up, VH * (C.fy - .5)); navy.quaternion.copy(cam.quaternion); navy.scale.set(C.vw * 1.01, VH * 1.01, 1); navyT.offset.x = t * .006; }
  if (post.gtao) post.gtao.enabled = nv < .01 || vatOn; light(close ? HOV : vatOn ? [VAT[0], 1, 0] : [.5, 0, .5], close ? 2.6 : vatOn ? 6 : 15);
  post.tilt.str.value = lerp(5, 1.5, Math.max(nv, seg(t, 1.5, 4) * (1 - seg(t, 46, 49)))); post.tilt.hazeCol.value.set(nv > .5 ? '#10224f' : '#f4dfc5');
  // orang: gerak periodik (kelipatan bulat dalam DUR supaya loop mulus)
  const w = TAU / DUR; shop.cashier.up.rotation.y = .35 * Math.sin(w * 9 * t); shop.cashier.arms[0].rotation.x = -1.1 + .18 * Math.sin(w * 40 * t); shop.cashier.arms[1].rotation.x = -1.1 + .18 * Math.cos(w * 40 * t); shop.buyer.up.rotation.y = .3 * Math.sin(w * 7 * t); shop.buyer.arms[0].rotation.x = -.3 + .25 * Math.sin(w * 16 * t); shop.buyer.position.y = .03 * Math.abs(Math.sin(w * 30 * t));
  shop.bk.rotation.z = shake(t, 4.95) + shake(t, 5.3, .1) + shake(t, 11.35, .05) + shake(t, 36.6, .06); shop.br.rotation.z = shake(t, 40.85) + shake(t, 47.4, .04) + shake(t, 47.9, .04) + shake(t, 48.4, .04);
  // struk utama + lapisan
  receiptAt(t); const ex = seg(t, 18.4, 19.7) * (1 - seg(t, 23.45, 24.1)), up3 = seg(t, 21.35, 21.9) * (1 - seg(t, 23.5, 24.0)); ru.explode(ex, up3);
  ru.ink(t < 16.4 ? 1 : t < 18.3 ? lerp(1, .1, seg(t, 16.5, 17.5)) : t < 21.2 ? lerp(.1, .5, seg(t, 18.3, 19)) : t < 25 ? .5 * (1 - seg(t, 21.2, 21.7)) : 1);
  // reaksi panas 25x
  const mk = win(t, 21.5, 23.95, .4), hz = headZ(t); micro.visible = mk > .01; micro.position.set(HOV[0], HOV[1] + .02, HOV[2]);
  if (micro.visible) { dInfo.forEach((d, i) => { const g = mk * d.r, past = cl((hz - d.z) / .02), near = Math.exp(-Math.pow((d.z - hz) / .035, 2)) * win(t, 21.9, 23.4, .2); q4.makeScale(g, g * (1 + near * .5), g); q4.setPosition(d.x, .008 + near * .004 * Math.sin(t * 40 + d.h * 9), d.z); dots.setMatrixAt(i, q4); cA.copy(cW).offsetHSL(0, 0, (d.h - .5) * .06); if (d.on) cA.lerp(cB, past); cA.lerp(cH, near * .75); dots.setColorAt(i, cA); }); dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true;
    head.position.set(0, .0 + 1.2 * (1 - seg(t, 21.6, 22.0)) + 1.2 * seg(t, 23.2, 23.6), hz); const hp = win(t, 21.95, 23.35, .2); glow.material.opacity = hp * (.85 + .15 * Math.sin(t * 21)); hotL.intensity = hp * 1.1; }
  motes.visible = nv > .5 && !vatOn && !THUMB; motes.position.set(...HOV); motes.children.forEach(s => { const u = s.userData, z = C.vw / 3.11; s.position.set(u.x * z, ((u.y + t * .12 + 2) % 4 - 2) * z, u.z + Math.sin(t * .5 + u.p) * .1); s.scale.setScalar(u.s * z * (1 + .3 * Math.sin(t * 2 + u.p))); s.material.opacity = .7 * cl((nv - .5) * 2); });
  // s01: tong terguncang, kertas bersih terlempar dan berubah warna
  burst.forEach(g => { const u = g.userData, t0 = 5.2 + u.i * .09, d = 1.75 + u.i * .05, k = (t - t0) / d; if (k <= 0 || k >= 1) { g.visible = false; return; } const r = Math.sin(Math.PI * k) * u.r * 1.3; place(g, [BIN_K[0] + Math.cos(u.a) * r, 1.9 + Math.sin(Math.PI * Math.pow(k, .8)) * u.h * 1.25, BIN_K[2] + Math.sin(u.a) * r], .5 + Math.sin(t * 3 * u.s) * .6, u.a + t * u.s, .3); u.m.color.copy(cPap).lerp(cBad, seg(k, .15, .6)); });
  // s02: koran, HVS, kardus melayang lalu masuk bersama
  [['news', 8.7, [-1.25, 6.4, 6.6], 10.85], ['hvs', 9.05, [1.1, 7.7, 5], 11.05], ['kardus', 9.4, [3.0, 6.4, 3.2], 11.25]].forEach(([n, a, p, b], i) => { const g = kinds[n].userData.g, q = eoB((t - a) / .5), f = cl((t - b) / .5); if (t < a || f >= 1) { g.visible = false; return; } const y = p[1] + Math.sin(t * 2.4 + i * 2) * .14, to = [BIN_K[0], 1.7, BIN_K[2]], e = f * f; place(g, [lerp(p[0], to[0], sm(f * 1.4)), lerp(y, to[1], e), lerp(p[2], to[2], sm(f * 1.4))], n === 'kardus' ? .15 : .95 - f * .2, Q4 + Math.sin(t * 1.4 + i) * .22, 0, q * (1 - .35 * e)); });
  // bak bubur kertas
  if (vatOn) { const out = 1 - seg(t, 34.72, 35.08), inn = eoB((t - 27.4) / .45, .8), sf = vat.surf; vat.g.scale.setScalar(Math.max(.001, inn * out)); vat.mix.rotation.y = t * 2.6; vat.paint(t, cl((t - 29.9) / 4.3));
    vHvs.forEach((g, i) => { const a = 27.65 + i * .3, k = cl((t - a) / .7), sink = seg(t, a + .75, a + 2.2); place(g, [(i ? -.2 : .9), lerp(7.5, sf + .08, k * k) - sink * .5, i ? 1.2 : -.9], .1 * (1 - k) + Math.sin(t * 3 + i) * .06, i * 1.1 + t * .25, .5 * (1 - k), t > a && sink < .98 ? 1 : 0); });
    const k = cl((t - 28.35) / .75), dis = seg(t, 31.0, 33.0); place(vRcG, [.35, lerp(7.6, sf + .1, k * k) + (k >= 1 ? Math.sin(t * 2.6) * .04 : 0) - dis * .14, .55], .5 * (1 - k) + Math.sin(t * 2) * .05 * k, .5 + t * .22, .4 * (1 - k), t > 28.35 ? 1 - dis * .75 : 0); if (dis > .97) vRcG.visible = false; }
  // dompet: buka, struk menyembul, lalu pindah ke tong residu
  const op = seg(t, 42.25, 42.75) * (1 - seg(t, 47.4, 48.2)); shop.flap.rotation.x = -2.0 * op; shop.wallet.position.y = WAL[1] + Math.abs(Math.sin((t - 41.9) * 8)) * .12 * win(t, 41.9, 42.4, .1);
  minis.forEach(g => { const i = g.userData.i, a = 42.55 + i * .16, b = 46.2 + i * .38, k = eoB((t - a) / .55, 1.2), f = cl((t - b) / 1.15), an = (i - 2) * .36, S = [WAL[0], TOP - .5, WAL[2]], F = [WAL[0] + Math.sin(an) * 1.75 * .8, TOP + 1.15 + Math.cos(an) * 1.0, WAL[2] - Math.sin(an) * 1.75 * .45]; if (t < a || f >= 1) { g.visible = false; return; }
    g.rotation.order = 'YXZ'; const p0 = [lerp(S[0], F[0], k), lerp(S[1], F[1], k) + Math.sin(t * 2.5 + i) * .05, lerp(S[2], F[2], k)], e = sm(f), p = f > 0 ? [lerp(p0[0], BIN_R[0], e), lerp(p0[1], 1.6, f * f) + Math.sin(Math.PI * f) * 3.6, lerp(p0[2], BIN_R[2], e)] : p0; place(g, p, H2 - .12, .55 + e * TAU, -an * .75 * (1 - e)); });
  if (THUMB) thumbPose();
}
function thumbPose() { shop.g.children.forEach(o => { o.visible = o === shop.bk; }); shop.bk.position.set(3.05, .4, 3.05); shop.bk.rotation.set(0, Q4 + .28, 0); [...burst, ...minis].forEach(g => g.visible = false); micro.visible = false; for (const k in kinds) kinds[k].userData.g.visible = false; ru.explode(0); ru.ink(1); rc.rotation.order = 'YXZ'; rc.visible = true; rc.position.set(3.05, 3.56, 3.05); rc.rotation.set(H2 - .1, .5, -.13); rc.scale.setScalar(1.62); }
st.use({ cam, post, onFrame });
// ───── HUD
const SANS = 'InterX, Inter, sans-serif', P3 = p => project(cam, W, H, V(...p));
const RED = '#ff4d4d', BLUE = '#8fd0ff';
function card(x, X, Y, w, h, r, fill = PAL.paper, lw = 4) { x.save(); x.shadowColor = 'rgba(8,12,30,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 9; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = fill; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = lw; x.strokeStyle = PAL.ink; x.stroke(); x.restore(); }
function scaled(x, cx, cy, s, a, f) { if (a <= 0 || s <= 0) return; x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy); f(); x.restore(); }
const PILLS = [[3.1, 7.8, 'MEJA KASIR'], [8.3, 13.3, 'SEMUA KERTAS SAMA?'], [14.3, 23.7, 'KERTAS TERMAL'], [24.0, 27.2, 'APA BEDANYA?'], [27.6, 34.8, 'DAUR ULANG KERTAS'], [35.8, 41.5, 'BUANG KE MANA?'], [42.1, 47.4, 'CEK DOMPET']];
function pill(x, t) { for (const [a, b, s] of PILLS) if (t > a && t < b) { const k = eoB((t - a) / .35), al = cl((t - a) / .15) * cl((b - t) / .2); x.save(); x.font = '900 40px ' + SANS; x.letterSpacing = '2px'; const w = x.measureText(s).width + 96, X = 575 - w / 2; scaled(x, 575, 300, .85 + .15 * k, al, () => { card(x, X, 262, w, 76, 38, PAL.ink, 0); x.lineWidth = 4; x.strokeStyle = PAL.mark; x.beginPath(); x.roundRect(X + 5, 267, w - 10, 66, 33); x.stroke(); x.beginPath(); x.arc(X + 38, 300, 9 + 2 * Math.sin(t * 6), 0, 7); x.fillStyle = PAL.orange; x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(s, X + 62, 302); }); x.restore(); } }
function caption(x, t) {   // karaoke: kata muncul mengikuti suara, kata yang sedang diucapkan kuning, kata kunci dalam kotak kuning
  for (const ph of CAPTIONS) if (t >= ph.t0 && t < ph.t1) { x.save(); x.globalAlpha = cl((ph.t1 - t) / .08); x.font = '900 60px ' + SANS; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; const gap = 26, ws = ph.words.map(q => x.measureText(q.w).width), tot = ws.reduce((a, b) => a + b + gap, -gap); let lines = [ph.words.map((_, i) => i)];
    if (tot > 780) { let best = 1, bd = 1e9; for (let c = 1; c < ws.length; c++) { const A = ws.slice(0, c).reduce((a, b) => a + b + gap, -gap), B = tot - A - gap, d = Math.max(A, B); if (d < bd) { bd = d; best = c; } } lines = [lines[0].slice(0, best), lines[0].slice(best)]; }
    lines.forEach((ln, li) => { const tw = ln.reduce((s, i) => s + ws[i] + gap, -gap); let px = 500 - tw / 2; const by = lines.length === 1 ? 1456 : 1418 + li * 78;
      ln.forEach(i => { const q = ph.words[i], k = cl((t - q.t + .04) / .14); if (k > 0) { x.save(); x.globalAlpha *= k; x.translate(0, (1 - eoB(k)) * 14); const now = t >= q.t && t < q.e + .05;
        x.shadowColor = 'rgba(8,12,30,.55)'; x.shadowBlur = 14; x.shadowOffsetY = 5;
        if (q.key) { const e = 1 - Math.pow(1 - cl((t - q.t) / .22), 3); x.fillStyle = PAL.mark; x.beginPath(); x.roundRect(px - 11, by - 54, (ws[i] + 22) * e, 70, 10); x.fill(); x.shadowColor = 'transparent'; if (e < .5) { x.lineWidth = 11; x.strokeStyle = PAL.ink; x.strokeText(q.w, px, by); x.fillStyle = '#fff'; } else x.fillStyle = PAL.ink; x.fillText(q.w, px, by); }
        else { x.lineWidth = 11; x.strokeStyle = PAL.ink; x.strokeText(q.w, px, by); x.shadowColor = 'transparent'; x.fillStyle = now ? PAL.mark : '#fff'; x.fillText(q.w, px, by); } x.restore(); }
        px += ws[i] + gap; }); }); x.restore(); }
}
function watermark(x, t) { const p = P3([C.x, C.y, C.z]), X = cl(p[0] + C.wx + Math.sin(t * .8) * 7, 200, 780), Y = cl(p[1] + C.wy + Math.cos(t * .65) * 6, 440, 1270); x.save(); x.globalAlpha = .35 * cl(1.2 - 1.2 * win(t, 27.15, 27.65, .2)); x.font = '700 24px ' + SANS; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.fillStyle = navyAt(t) > .5 ? '#fff' : '#fffaf0'; x.fillText('@dijelaskeun', X, Y); x.restore(); }
function mark(x, ok, cx, cy, r, t0, t, t1 = 1e9) { const k = eoB((t - t0) / .35, 2.4), a = cl((t - t0) / .1) * cl((t1 - t) / .2); scaled(x, cx, cy, k, a, () => { x.shadowColor = 'rgba(8,12,30,.45)'; x.shadowBlur = 18; x.shadowOffsetY = 7; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = ok ? '#2fbf71' : RED; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = r * .1; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = r * .24; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (ok) { x.moveTo(cx - r * .42, cy + r * .02); x.lineTo(cx - r * .1, cy + r * .34); x.lineTo(cx + r * .46, cy - r * .32); } else { const q = r * .36; x.moveTo(cx - q, cy - q); x.lineTo(cx + q, cy + q); x.moveTo(cx + q, cy - q); x.lineTo(cx - q, cy + q); } x.stroke(); }); }
function tag(x, s, cx, cy, t0, t, t1, fill = PAL.paper, col = PAL.ink, fs = 34) { if (t < t0 || t > t1) return; x.save(); x.font = '800 ' + fs + 'px ' + SANS; const w = x.measureText(s).width + 48, h = fs + 28; cx = cl(cx, 60 + w / 2, 905 - w / 2); scaled(x, cx, cy, .8 + .2 * eoB((t - t0) / .3), cl((t - t0) / .12) * cl((t1 - t) / .2), () => { card(x, cx - w / 2, cy - h / 2, w, h, h / 2, fill, 3); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy + 2); }); x.restore(); }
// label lapisan: kartu di kanan, garis ke tepi lapis
function layer(x, n, title, sub, an, Y, t0, t) { const t1 = 21.4; if (t < t0 || t > t1) return; const X = 520, w = 394, h = 112, a = cl((t - t0) / .12) * cl((t1 - t) / .2), k = eoB((t - t0) / .35), l = sm((t - t0 - .08) / .3); x.save(); x.globalAlpha = a; for (const [lw, c] of [[8, PAL.ink], [4, PAL.mark]]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.moveTo(X, Y); x.lineTo(lerp(X, an[0], l), lerp(Y, an[1], l)); x.stroke(); } if (l > .95) { x.beginPath(); x.arc(an[0], an[1], 11, 0, 7); x.fillStyle = PAL.mark; x.fill(); x.lineWidth = 4; x.strokeStyle = PAL.ink; x.stroke(); }
  scaled(x, X + w / 2, Y, .86 + .14 * k, 1, () => { card(x, X, Y - h / 2, w, h, 20); x.beginPath(); x.arc(X + 42, Y, 27, 0, 7); x.fillStyle = PAL.orange; x.fill(); x.lineWidth = 3; x.strokeStyle = PAL.ink; x.stroke(); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 34px ' + SANS; x.fillText(n, X + 42, Y + 2); x.textAlign = 'left'; x.fillStyle = PAL.ink; x.font = '800 31px ' + SANS; x.fillText(title, X + 82, Y - 18); x.fillStyle = PAL.mute; x.font = '600 24px ' + SANS; x.fillText(sub, X + 82, Y + 24); }); x.restore(); }
const mini = document.createElement('canvas'); mini.width = 512; mini.height = 1024; drawReceipt(mini.getContext('2d'), 512, 1024, 1);
function cards(x, t) {   // kartu 2D: KERTAS HVS vs STRUK TERMAL
  if (t < 24 || t > 27.5) return; const out = seg(t, 27.05, 27.45), one = (X, t0, dir, title, col, draw, r1, r2, ok, tm) => { const k = eoB((t - t0) / .5, 1), a = cl((t - t0) / .15); if (a <= 0) return; const sh = ok ? 0 : Math.sin(t * 42) * 7 * win(t, 26.35, 26.95, .1); x.save(); x.globalAlpha = a * (1 - out); x.translate((1 - k) * dir * 420 + dir * out * 260 + sh, Math.sin(t * 1.8 + X) * 5);
    if (!ok) { const g = win(t, 26.3, 27.4, .2); if (g > 0) { x.save(); x.shadowColor = RED; x.shadowBlur = 60 * g; x.fillStyle = RED; x.beginPath(); x.roundRect(X, 470, 410, 740, 34); x.fill(); x.restore(); } }
    card(x, X, 470, 410, 740, 34, PAL.paper, 5); x.save(); x.beginPath(); x.roundRect(X + 2, 472, 406, 92, [32, 32, 0, 0]); x.fillStyle = col; x.fill(); x.restore(); x.fillStyle = '#fff'; x.font = '900 41px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(title, X + 205, 520); draw(X); 
    [[r1, tm + .15], [r2, tm + .4]].forEach(([s, tt], i) => { const b = cl((t - tt) / .2); x.save(); x.globalAlpha *= b; const y = 978 + i * 62; x.fillStyle = i ? (ok ? '#d6f3e2' : '#ffd9d3') : '#e9e2d2'; x.beginPath(); x.roundRect(X + 24, y - 26, 362, 52, 14); x.fill(); x.fillStyle = PAL.ink; x.font = '700 29px ' + SANS; x.fillText(s, X + 205, y + 1); x.restore(); }); mark(x, ok, X + 205, 1138, 46, tm + .75, t); x.restore(); };
  one(62, 24.05, -1, 'KERTAS HVS', '#2f8be6', X => { const lift = Math.sin(t * 2) * 5; for (const [o, c] of [[18, '#dfe5ee'], [0, '#fff']]) { x.save(); x.translate(X + 205 + o, 760 + lift - o * .6); x.rotate(-.05); x.fillStyle = c; x.strokeStyle = PAL.ink; x.lineWidth = 4; x.beginPath(); x.roundRect(-108, -152, 216, 304, 8); x.fill(); x.stroke(); if (!o) { x.fillStyle = '#7d8794'; for (let i = 0; i < 9; i++) x.fillRect(-82, -122 + i * 28, (164 - (i * 47) % 70) * cl((t - 24.3) * 2 - i * .12), 9); } x.restore(); } }, 'Serat kertas + tinta', 'Masuk daur ulang', true, 24.35);
  one(492, 24.75, 1, 'STRUK TERMAL', '#e2553d', X => { const lift = Math.cos(t * 2) * 5; x.save(); x.translate(X + 205, 760 + lift); x.rotate(.05); const s = 6 + 8 * eoB((t - 25.1) / .4); [['#e6cfa2', 2], ['#5fb4f2', 1]].forEach(([c, n]) => { x.fillStyle = c; x.strokeStyle = PAL.ink; x.lineWidth = 4; x.beginPath(); x.roundRect(-82 + n * s, -152 + n * s, 156, 300, 6); x.fill(); x.stroke(); }); x.drawImage(mini, -82, -152, 156, 300); x.strokeRect(-82, -152, 156, 300); x.restore(); }, 'Dilapisi bahan kimia', 'Bukan daur ulang', false, 25.05);
}
function arrow(x, a, b, t, al) { x.save(); x.globalAlpha = al; x.lineCap = 'round'; const c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 210]; for (const [w, col] of [[20, PAL.ink], [11, PAL.mark]]) { x.setLineDash([30, 30]); x.lineDashOffset = -t * 130; x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...c, ...b); x.stroke(); } x.setLineDash([]); const an = Math.atan2(b[1] - c[1], b[0] - c[0]); x.translate(...b); x.rotate(an); x.beginPath(); x.moveTo(34, 0); x.lineTo(-16, -30); x.lineTo(-16, 30); x.closePath(); x.fillStyle = PAL.mark; x.lineWidth = 6; x.strokeStyle = PAL.ink; x.stroke(); x.fill(); x.restore(); }
const HOOK = { kicker: 'SIAPA SANGKA', title: ['STRUK', 'BELANJA'], ribbon: 'bisa merusak daur ulang!', times: [.3, .62, 1.0], cx: 480, cy: 800, maxW: 790, tOut: 2.55, outDur: .4, scrim: .5 };
const TRAIL = ['Struk', 'Lapisan Kertas', 'Reaksi Panas'];
function drawHUD(t, hx) {
  hx.clearRect(0, 0, W, H); if (THUMB) return thumbHUD(hx); const x = hx;
  // cincin zoom + jejak (hanya saat kamera benar-benar di papan/struk)
  const za = Math.max(1 - seg(t, 24.0, 24.3), seg(t, 35.9, 36.3)); if (za > 0) { x.save(); x.globalAlpha = za; const z = Math.max(1, VW1 / C.vw); TH.zoom(x, { zoom: Math.round(z), trail: t > 13.6 && t < 24.4 ? TRAIL : [], idx: t < 18.4 ? 0 : t < 21.8 ? 1 : 2 }, t < 14 ? 9 : t < 24.4 ? t - 13.6 : 9); if (za < 1) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1 - za; x.fillRect(0, 0, 420, 700); } x.restore(); }
  watermark(x, t);
  // s01: tong kertas rusak
  { const p = P3([BIN_K[0], BIN_H * .5, BIN_K[2]]); mark(x, false, p[0] + 165, p[1] - 150, 66, 5.3, t, 7.7); tag(x, 'Seluruh proses rusak', p[0], p[1] + 215, 5.8, t, 7.7, RED, '#fff'); }
  // s02: nama kertas
  if (t > 8.7 && t < 11.1) for (const [n, s, a, b] of [['news', 'Koran', 8.9, 10.8], ['hvs', 'HVS', 9.25, 11], ['kardus', 'Kardus', 9.6, 11.1]]) { const g = kinds[n].userData.g; if (g.visible) { const p = P3(g.position.toArray()); tag(x, s, p[0], p[1] + 130, a, t, b); } }
  // s03: pudar, tiga lapis, reaksi panas
  tag(x, 'Tulisannya mudah pudar', 470, 1235, 16.6, t, 18.2);
  if (t > 18.5 && t < 21.5) { const e = (y, z) => P3([HOV[0] + .22, HOV[1] + y, HOV[2] + z]), yy = ru.base.position.y, y3 = ru.coat.position.y; layer(x, 1, 'Kertas dasar', 'lembaran penyangga', e(yy, -.35), 1130, 18.75, t); layer(x, 2, 'Lapisan peka panas', 'campuran zat kimia', e(0, -.35), 850, 19.95, t); layer(x, 3, 'Lapisan pelindung', 'bening, anti gesek', e(y3, -.35), 570, 20.6, t); }
  tag(x, 'Kepala printer panas', 690, 590, 22.0, t, 23.2, PAL.orange, PAL.ink); tag(x, 'Panas mengubah warna zat', 470, 1215, 22.3, t, 23.6); 
  if (t > 18.7 && t < 21.4) { x.save(); x.globalAlpha = .75 * cl((t - 18.7) / .3) * cl((21.4 - t) / .2); x.font = '600 22px ' + SANS; x.fillStyle = '#cfe0ff'; x.textAlign = 'left'; x.fillText('Ilustrasi, bukan skala asli', 530, 1218); x.restore(); }
  cards(x, t);
  // bak bubur
  if (t > 27.6 && t < 34.9) { const p = P3([VAT[0] + .35, vat.surf + .4, .55]); tag(x, 'Struk ikut tercampur', p[0] + 60, p[1] - 190, 28.7, t, 30.7, RED, '#fff'); tag(x, 'Zat kimianya melarut', p[0] + 60, p[1] - 190, 31.2, t, 32.9, PAL.orange, PAL.ink); const q = P3([VAT[0] + 2.2, .9, 2.2]); tag(x, 'Bubur kertas bersih', q[0], q[1] - 40, 28.0, t, 30.9); tag(x, 'Bubur kertas tercemar', q[0], q[1] - 40, 33.0, t, 34.8, RED, '#fff'); }
  // dua tong
  if (t > 35.9 && t < 41.7) { const k = P3([BIN_K[0], BIN_H + .9, BIN_K[2]]), r = P3([BIN_R[0], BIN_H + .9, BIN_R[2]]), kf = P3([BIN_K[0], 0, BIN_K[2]]), rf = P3([BIN_R[0], 0, BIN_R[2]]); mark(x, false, k[0], (k[1] + kf[1]) / 2 + 20, 88, 36.6, t, 38.4); mark(x, false, kf[0], kf[1] + 100, 48, 38.4, t, 41.6); arrow(x, [k[0] + 70, k[1] - 40], [r[0] - 20, r[1] - 15], t, win(t, 38.5, 40.4, .25)); mark(x, true, rf[0], rf[1] + 100, 60, 40.75, t, 41.7); tag(x, 'Struk di sini', r[0], r[1] - 60, 40.8, t, 41.7, '#2fbf71', '#fff'); }
  // ajakan
  if (t > 43.7 && t < 45.3) { const a = cl((t - 43.7) / .12) * cl((45.3 - t) / .2), pr = t > 44.45, k = eoB((t - 43.7) / .35) * (1 - .1 * win(t, 44.35, 44.6, .1)); scaled(x, 480, 1130, k, a, () => { card(x, 260, 1082, 440, 96, 48, pr ? '#2fbf71' : RED, 4); x.fillStyle = '#fff'; x.font = '900 42px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(pr ? 'Mengikuti' : '+ Ikuti', 480, 1132); }); }
  if (t > 45.3 && t < 48.6) { const a = cl((t - 45.3) / .12) * cl((48.6 - t) / .25); scaled(x, 480, 1130, eoB((t - 45.3) / .35), a, () => { card(x, 200, 1072, 560, 104, 40, PAL.paper, 4); x.beginPath(); x.moveTo(280, 1173); x.lineTo(268, 1212); x.lineTo(330, 1173); x.closePath(); x.fillStyle = PAL.paper; x.fill(); x.font = '800 36px ' + SANS; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = PAL.ink; const s = 'Aku juga sering salah!', n = Math.floor(cl((t - 45.6) / 1.2) * s.length); x.fillText(s.slice(0, n) + (Math.sin(t * 12) > 0 ? '|' : ''), 240, 1126); }); }
  pill(x, t); if (t < 3.1) TH.hookTitle(x, HOOK, t); caption(x, t);
}
function thumbHUD(x) {
  const g = x.createRadialGradient(540, 1000, 300, 540, 1000, 1150); g.addColorStop(0, 'rgba(4,8,24,0)'); g.addColorStop(1, 'rgba(4,8,24,.75)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 32px ' + SANS; x.letterSpacing = '3px'; const w = x.measureText('KERTAS TERMAL').width + 60; card(x, 540 - w / 2, 384, w, 54, 27, PAL.orange, 4); x.fillStyle = PAL.ink; x.fillText('KERTAS TERMAL', 541, 412); x.letterSpacing = '0px';
  [['STRUK INI BUKAN', '#fff', null], ['KERTAS BIASA!', PAL.ink, PAL.mark]].forEach(([s, c, b], i) => { const y = 516 + i * 104; x.font = '900 90px ' + SANS; const tw = x.measureText(s).width; x.save(); x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 0; x.shadowOffsetX = 8; x.shadowOffsetY = 8; if (b) { x.fillStyle = b; x.beginPath(); x.roundRect(540 - tw / 2 - 26, y - 52, tw + 52, 104, 14); x.fill(); x.shadowColor = 'transparent'; } else { x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = PAL.ink; x.strokeText(s, 540, y); } x.fillStyle = c; x.fillText(s, 540, y + (b ? 4 : 0)); x.restore(); });
  mark(x, false, 800, 890, 124, 0, 9); x.globalAlpha = .6; x.font = '700 30px ' + SANS; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 6; x.fillText('@dijelaskeun', 540, 1385); x.globalAlpha = 1; x.shadowColor = 'transparent';
}
window.TEXTS = [];
st.start({ draw: drawHUD });
