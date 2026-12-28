// Contoh gaya SINEMATIK PERSPEKTIF (?scene=sinematik): dolly ke meja, bongkar sambil mengitar, lalu kamera menyelam ke chip. Dunia dan ponsel sama dengan gaya isometrik.
import { THREE, eio, cl } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { cineCam, cineFocus, cineBlocked } from './engine/cine.js';
import { meshHull } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { placeStack } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { buildWorld, PHONE, DESK } from './world.js';
import { SOC, tickGame } from './phone.js';
import { PARTS, HEAT } from './topic.js';
export const DUR = 9, CUT = 2.8, DIVE = 6;
const TRAIL = ['Kamar', 'HP', 'Chip'];
export async function buildSinematik(st, TH) {
  const { W, H, rd } = st; window.DUR = DUR;
  // ── babak 1: ruangan
  const A = st.sc; A.background = TH.bg.room(); const wd = buildWorld({ cake: true, shell: true }); A.add(wd.group); A.add(new THREE.HemisphereLight('#eef2ff', '#9a8a72', 1.15));
  const sun = new THREE.DirectionalLight('#fff0d4', 2.6); sun.position.set(-4, 24, -12); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; A.add(sun);
  const fill = new THREE.DirectionalLight('#ffe8d0', 1.1); fill.position.set(14, 14, 18); A.add(fill);
  const ph = [PHONE.x, DESK.h + .2, PHONE.z];
  const c1 = cineCam({ W, H, shots: [{ t0: 0, t1: CUT, from: { pos: [-7.5, 7.2, 17], look: [.6, 2.9, -7], fov: 52 }, via: [-3.5, 4.4, 3], to: { pos: [.4, 4.7, -3.2], look: ph, fov: 40 } }] });
  const hide = []; A.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine || o.material.transmission)) hide.push(o); });
  const postA = makeAO(rd, A, c1.cam, W, H, { hide, msaa: true, radius: .6, thickness: 2, scale: 1.2 });
  // ── babak 2 + 3: bongkar, lalu menyelam ke chip (adegan THREE sendiri; kamera makeExplain diambil alih cineCam)
  const stB = { ...st, sc: new THREE.Scene() }, exA = rd.toneMappingExposure;
  const parts = await buildParts(PARTS), logam = []; for (const id of ['heat', 'cover']) parts[id].traverse(o => [].concat(o.material || []).forEach(m => { if (m.color && !logam.some(q => q.m === m)) logam.push({ m, c: m.color.clone(), r: m.roughness, e: m.metalness, k: m.clearcoat || 0 }); }));
  const exp = makeExplain(stB, { defs: PARTS, parts, body: { group: new THREE.Group() }, guideMode: 'corners', heat: HEAT, dynamic: true, bg: TH.bg.close(), envIntensity: 1, exposure: 1.15 }), exB = rd.toneMappingExposure; rd.toneMappingExposure = exA;
  const chip = [SOC[0], -1.55, -SOC[1]];
  const c2 = cineCam({ W, H, cx: 545, cam: exp.cam, ref: c1.ref / PHONE.s, shots: [
    { t0: CUT, t1: DIVE, from: { orb: [20, -.35, .12], look: [0, 0, 0], fov: 34 }, to: { orb: [40, .75, .3], look: [0, 0, 0] } },
    { t0: DIVE, t1: DIVE + 2, to: { orb: [5.2, 2.5, .38], look: chip, fov: 40 } } ] });
  const act = t => t < CUT ? 0 : 1; let P = { zoom: 1 };
  if (st.Q.get('cek')) console.warn('penghalang:', JSON.stringify(cineBlocked(c1, A, Array.from({ length: 15 }, (_, i) => i * CUT / 14), st.Q.get('cek') === '2' ? [] : [wd.phone])));
  const onFrame = t => { tickGame(t);
    if (!act(t)) { rd.toneMappingExposure = 1.05; P = c1.pose(t); cineFocus(postA, P, { str: 2 + 7 * P.k, width: .16 }); st.cam = c1.cam; st.post = postA; }
    else { rd.toneMappingExposure = exB; exp.ex = .12 + .88 * eio(cl((t - CUT) / 1.4)); exp.heatFn = id => id === 'pcb' ? cl((t - DIVE - 1.2) / 1) : 0; exp.lightK = 1 - .55 * cl((t - DIVE) / 2); exp.onFrame(t); P = c2.pose(t);
      { const k = cl((t - DIVE) / .55), d = cl((t - DIVE - .1) / .7); for (const p of PARTS) exp.fade(p.id, ['glass', 'display', 'frame', 'battery'].includes(p.id) ? 1 - k : 1, 1 - k);   // lapisan di atas tujuan memudar supaya tidak lewat di belakang jejak zoom
        for (const q of logam) { q.m.color.copy(q.c).multiplyScalar(1 - .5 * d); q.m.roughness = q.r + (.9 - q.r) * d; q.m.metalness = q.e * (1 - .8 * d); if (q.k) q.m.clearcoat = q.k * (1 - d); } }   // tembaga dan penutup di bawah chip diredam pantulannya sebelum kamera lewat, chip tetap paling terang
      cineFocus(exp.post, P, { str: P.shot ? 10 * P.k : 0, width: .14 }); st.cam = exp.cam; st.post = exp.post; } };
  const T = { pcb: ['Chip', 'otak HP', 1], battery: ['Baterai', 'kantong Li-ion', 2], heat: ['Pendingin', 'lempeng tembaga', 3] };
  const draw = (t, x) => { x.clearRect(0, 0, W, H); TH.zoom(x, { zoom: P.zoom, trail: TRAIL, idx: !act(t) ? 0 : t > DIVE + .55 ? 2 : 1 }, t + .5);
    const h = t - CUT - 1.5; if (h > 0 && t < DIVE + .25) { const hl = exp.hulls(meshHull), pl = placeStack(Object.keys(T).map(k => ({ key: k, poly: hl[k], title: T[k][0], sub: T[k][1], w: TH.measure(T[k][0], T[k][1]) })), { yMin: 620, yMax: 1300, xMax: 1010, scale: .74, ptrMid: true });
      x.save(); x.globalAlpha = 1 - cl((t - DIVE) / .25); if (x.globalAlpha > .98) Object.keys(pl).forEach(k => TH.label(x, { ...pl[k], num: T[k][2] }, h - (T[k][2] - 1) * .25)); x.restore(); }
    if (t > DIVE + 1.8) { const p = exp.proj('pcb', 'soc'); TH.label(x, { ax: p[0], ay: p[1], bx: 500, uy: 640, attach: 'l', title: 'Chip', sub: 'sumber panas utama', num: 1, scale: .9 }, t - DIVE - 1.8); } };
  onFrame(0); return { cam: c1.cam, post: postA, onFrame, draw };
}
