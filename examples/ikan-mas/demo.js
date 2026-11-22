// Demo gerak 18 s tanpa suara: kolam x1 -> dermaga x4 -> air samping x8 -> ikan dibongkar x12 (3 label) -> zoom gelembung renang -> menutup -> kolam x1.
// Memakai engine/anim.js (rantai kamera, kabut, stagger, ketik label, gerak hidup). Tiga adegan dibangun sekali sebagai Scene terpisah dan dipilih per frame.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { makeAO } from './engine/post.js';
import { gradBG } from './engine/palette.js';
import { eio, cl, lerp } from './engine/rng.js';
import { makeExplain } from './engine/explain.js';
import { screenRect } from './engine/camera.js';
import { makePlacer } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { clampToBox, makeChain, veil, drawVeil, orthoPose, drift, stagger, sweep, swayTrees, makeRipples, swimFish } from './engine/anim.js';
import * as HD from './engine/hud.js';
import { makeFish } from './fish.js';
import { buildWorld } from './world.js';
import { buildSide } from './side.js';
import { PARTS, cutBody } from './topic.js';

export const DEMO_DUR = 18;
const T_SIDE = 3.4, T_ORG = 6.6, T_BACK = 14.8, CITE = 'Sumber: ... (placeholder, diganti dari FACTS.md)';

export async function buildDemo(st) {
  const { rd, W, H, Q } = st, aspect = W / H; window.DUR = DEMO_DUR;
  // ───── adegan 1: kolam dan dermaga
  const scW = new THREE.Scene(); scW.background = gradBG([[0, '#5b6b78'], [.5, '#98a6b2'], [1, '#c9d3da']]);
  const wd = buildWorld(); scW.add(wd.group);
  const fishes = []; { const f0 = makeFish(); f0.setCut(0); for (const [x, y, z, ry, s] of [[6.2, -2.6, -1.6, .4, 4.0], [-1.5, -2.9, 5, 2.6, 3.2], [8, -3.0, 8, 1.1, 3.4]]) {
    const f = f0.group.clone(); f.scale.setScalar(s); f.position.set(x, y, z); f.rotation.y = ry; f.userData.base = { x, y, z, ry };
    f.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .85; o.material.color = new THREE.Color('#e9a35f'); } });
    scW.add(f); fishes.push(f); } }
  const rip = makeRipples(scW, { n: 3, x: 2.6, y: -.5, z: 5.4, r0: .25, r1: 1.4 }), rip2 = makeRipples(scW, { n: 2, x: 7.5, y: -.5, z: 7, r0: .3, r1: 1.1 });
  scW.add(new THREE.HemisphereLight('#e8f0ff', '#8f9a78', 1.25));
  const sun = new THREE.DirectionalLight('#fff1d8', 2.7); sun.position.set(-14, 26, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scW.add(sun);
  const rimW = new THREE.DirectionalLight('#9fc8ff', .7); rimW.position.set(16, 8, -12); scW.add(rimW);
  const camW = new THREE.OrthographicCamera(-10, 10, 10, -10, 20, 130); scW.fog = new THREE.Fog('#b4c0cb', 68, 145);
  let postW; { const hide = []; scW.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine)) hide.push(o); }); postW = makeAO(rd, scW, camW, W, H, { ao: Q.get('ao') !== '0', hide, radius: .6, thickness: 2, scale: 1.2 }); }
  // ───── adegan 2: air dari samping (latar sama dengan adegan bongkar supaya pemudaran lingkungan mulus)
  let blurPl = null; const BG_ORG = [[0, '#1f4458'], [.5, '#17323f'], [1, '#0f212b']], EL_S = 7 * Math.PI / 180;
  const scS = new THREE.Scene(); scS.background = gradBG(BG_ORG);
  const camS = new THREE.OrthographicCamera(-6, 6, 6, -6, 10, 120);
  const sd = buildSide(); scS.add(sd.group);
  scS.add(new THREE.HemisphereLight('#dff0ff', '#2c4552', 1.5)); { const k = new THREE.DirectionalLight('#fff0d8', 2.2); k.position.set(-6, 14, 18); scS.add(k); const r = new THREE.DirectionalLight('#8fd0ff', .9); r.position.set(8, 4, -10); scS.add(r); }
  { // ikan latar buram (dirender sekali, diburamkan, ditempel sebagai plane), sama seperti adegan 'side'
    orthoPose(camS, { target: [0, 0, 0], zoom: 1, az: 0, el: EL_S, VW0: 13, aspect, DIST: 60 });
    const sc2 = new THREE.Scene(); sc2.add(new THREE.HemisphereLight('#dff0ff', '#2c4552', 1.1)); const k2 = new THREE.DirectionalLight('#fff0d8', 1.4); k2.position.set(-6, 14, 18); sc2.add(k2); sc2.add(sd.smallGroup);
    rd.setClearColor(0x000000, 0); rd.setRenderTarget(null); rd.clear(); rd.render(sc2, camS);
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d'); x2.filter = 'blur(9px)'; x2.drawImage(st.cv, 0, 0); x2.filter = 'none';
    const tx2 = new THREE.CanvasTexture(c2); tx2.colorSpace = THREE.SRGBColorSpace; const hh = (13 / aspect) / Math.cos(EL_S);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(13, hh), new THREE.MeshBasicMaterial({ map: tx2, transparent: true, opacity: .75, depthWrite: false, toneMapped: false })); pl.position.set(0, -3.8 * Math.tan(EL_S), -3.8); scS.add(pl); blurPl = pl; rd.setClearColor(0x000000, 1); }
  const FY0 = sd.fish.group.position.y;
  sd.fish.group.children[5].visible = false;   // sirip dada: menghasilkan kotak hitam sesekali di post lemo pada adegan samping (penyebab belum dipahami), disembunyikan di sini saja
  sd.fish.setCut(0); sd.fish.group.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.clippingPlanes = null; m.needsUpdate = true; }); });   // ikan utuh: tanpa bidang potong (menghindari kotak hitam sesekali)
  const postS = makePost(rd, scS, camS, W, H, { ssaa: +(Q.get('ssaa') || 1), ao: false }); postS.dof.aper = 0; postS.dof.maxCoc = 0; postS.bloom.strength = Q.get('nobloom') ? 0 : .1; postS.vig.uniforms.amt.value = .3;
  // semua selain ikan utama ikut memudar ke latar teal di akhir adegan samping
  const envMats = new Map(); scS.traverse(o => { if (!o.material || o.isLine) return; let p = o, inFish = false; while (p) { if (p === sd.fish.group) inFish = true; p = p.parent; } if (inFish) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => envMats.set(m, { t: m.transparent, o: m.opacity })); });
  let envK = -1; const fadeEnv = k => { if (k === envK) return; envK = k; envMats.forEach((s0, m) => { m.transparent = s0.t || k > 0; m.opacity = s0.o * (1 - k); m.needsUpdate = true; }); };
  // ───── adegan 3: ikan dibongkar (3D)
  const scO = new THREE.Scene(), stO = { ...st, sc: scO }, body = cutBody(makeFish()), parts = await buildParts(PARTS);
  const BASE = .93;   // dorongan dasar <1: ikan awal bongkar punya margin sekitar 8% (aturan kotak: margin >= 6%)
  const exp = makeExplain(stO, { defs: PARTS, parts, body, rigPos: [-4, -.6, 0], dynamic: true, focusFit: true, baseZoom: 12 / BASE, bg: gradBG(BG_ORG), envIntensity: .8 });
  let FMX = 1.28, organW = 0; const LK0 = +(Q.get('lk0') ?? .33);
  const organState = lt => {
    exp.exFn = (id, i) => stagger(lt, 1.3, i, { step: .15, dur: .6, ease: 'back' }) * (1 - stagger(lt, 7.2, 2 - i, { step: .15, dur: .5, ease: 'eio' }));
    body.cutTo(lt < 7.7 ? sweep(lt, .5, .6) : 1 - sweep(lt, 7.7, .45));
    exp.camId = 'bladder'; exp.camK = eio(cl((lt - 4.6) / 1.2)) - eio(cl((lt - 6.9) / .8));
    for (const d of PARTS) parts[d.id].visible = lt > .5 && !(exp.camK > .9 && d.id !== 'bladder');
    exp.focusAz = -.2 + .42 * cl((lt - 4.6) / 2.6); exp.fitMx = FMX; exp.fitMy = 1.0;
    const back = 1 - eio(cl((lt - 7.2) / .9)); exp.push = BASE * (1 + .167 * eio(cl((lt - 1.4) / 3.4)) * back); exp.shiftX = 0; exp.shiftY = 0; organW = eio(cl((lt - 1.3) / 1.2)) * back;
    exp.lightK = LK0 + (1 - LK0) * eio(cl((lt - .3) / .9));   // pencahayaan ikan sama dengan adegan samping saat awal, lalu naik ke rig bongkar
    const d = drift(lt, .01), m = eio(cl((lt - .8) / 1.2)); exp.azOff = d.az * m; exp.elOff = d.el * m;
  };
  // ikan (kotak) di layar pada awal adegan bongkar = sasaran untuk cocokkan adegan samping
  organState(0); exp.onFrame(0); const RT = exp.rects().body, cT = [(RT[0] + RT[2]) / 2, (RT[1] + RT[3]) / 2], wT = RT[2] - RT[0];
  // bingkai fokus: gelembung mengisi ~70% lebar
  for (let it = 0; it < 3; it++) { FMX = FMX; organState(6.4); exp.onFrame(6.4); const rb = exp.rects().bladder; FMX *= ((rb[2] - rb[0]) / W) / .95; }
  // satu langkah kamera per frame: dorongan dibatasi (clampToBox) supaya kotak gabungan tetap di dalam bingkai, lalu isi digeser ke pusat
  const rectsNow = k => { const R = exp.rects(); let u = [1e9, 1e9, -1e9, -1e9]; for (const id in R) { u = [Math.min(u[0], R[id][0]), Math.min(u[1], R[id][1]), Math.max(u[2], R[id][2]), Math.max(u[3], R[id][3])]; } const b = R.bladder; return u.map((v, n) => lerp(v, b[n], k)); };
  const orgFrame = (lt, t) => {
    organState(lt); const k = cl(exp.camK); exp.onFrame(t);
    if (k < 1) { const cb = clampToBox(rectsNow(0), W, H, { margin: .06, minS: BASE / exp.push }); if (cb.s < 1) { exp.push = Math.max(BASE, exp.push * cb.s); exp.onFrame(t); } }
    const R = rectsNow(k), w = lerp(organW, 1, k), T = [W / 2, lerp(1000, .44 * H, k)];
    exp.shiftX = w * ((R[0] + R[2]) / 2 - T[0]); exp.shiftY = w * ((R[1] + R[3]) / 2 - T[1]); exp.onFrame(t);
  };
  // penempatan label dihitung SEKALI pada keadaan tetap (deterministik untuk semua worker render), lalu dipakai ulang
  let planOv = null, planFocus = null;
  { orgFrame(4.5, 4.5); const pl = makePlacer(exp.rects(), { yMax: 1450 }); planOv = {
      spine: pl('spine', exp.proj('spine', 'spine'), 'TULANG BELAKANG', 'ruas, duri, dan rusuk'),
      gills: pl('gills', exp.proj('gills', 'arch'), 'INSANG', '4 lengkung, filamen merah'),
      bladder: pl('bladder', exp.proj('bladder', 'ch2'), 'GELEMBUNG RENANG', 'dua ruang berisi udara') };
    orgFrame(6.4, 6.4); const rb = exp.rects().bladder, an = exp.proj('bladder', 'ch1'), wl = (16 * 29.4 + 10) * .78;
    planFocus = { ax: an[0], ay: an[1], bx: 1026 - wl, uy: Math.max(500, rb[1] - 70), attach: 'l', title: 'GELEMBUNG RENANG', sub: 'ruang depan berisi udara', scale: .78 }; }
  // ───── cocokkan kamera akhir adegan samping dengan kotak ikan awal adegan bongkar (posisi dan skala sama)
  const sideRect = (tg, z) => { orthoPose(camS, { target: tg, zoom: z, az: 0, el: EL_S, VW0: 104, aspect, DIST: 60 }); sd.fish.group.updateMatrixWorld(true); return screenRect(sd.fish.group, camS, W, H); };
  let tgF = [-1.6, -3.4, 0], zF = 8; for (let it = 0; it < 6; it++) { let r = sideRect(tgF, zF); zF *= wT / (r[2] - r[0]); r = sideRect(tgF, zF); const VW = 104 / zF, VH = VW / aspect;
    tgF = [tgF[0] + ((r[0] + r[2]) / 2 - cT[0]) / W * VW, tgF[1] + (cT[1] - (r[1] + r[3]) / 2) / H * VH / Math.cos(EL_S), 0]; }
  const KEYS = [
    { t: 0, scene: 'world', target: [0, 7.5, 0], zoom: 1, azimuth: .7854, elevation: .6283, ease: 'eio' },
    { t: T_SIDE, scene: 'world', target: [3.3, -.9, -.6], zoom: 4, azimuth: .7854, elevation: .6283, ease: 'eio' },
    { t: T_SIDE, scene: 'side', target: [tgF[0], tgF[1] + 7, 0], zoom: zF, azimuth: 0, elevation: EL_S, ease: 'eio' },      // mulai di atas permukaan, turun menembus air
    { t: T_SIDE + 1.4, scene: 'side', target: tgF, zoom: zF, azimuth: 0, elevation: EL_S, ease: 'eio' },
    { t: T_ORG, scene: 'side', target: tgF, zoom: zF, azimuth: 0, elevation: EL_S, ease: 'eio' },
    { t: T_ORG, scene: 'organs', target: [0, 0, 0], zoom: 12, azimuth: 0, elevation: 0 },
    { t: T_BACK, scene: 'world', target: [3.3, -.9, -.6], zoom: 4, azimuth: .7854, elevation: .6283, ease: 'eio' },
    { t: DEMO_DUR, scene: 'world', target: [0, 7.5, 0], zoom: 1, azimuth: .7854, elevation: .6283, ease: 'eio' },
  ];
  const chain = makeChain(KEYS);
  const TRANS = [{ t: T_SIDE, from: [176, 194, 206], to: [64, 124, 152], half: .4, max: .45, hold: .1 }, { t: T_BACK, from: [23, 50, 66], to: [196, 214, 226], half: .4, max: .5, hold: .1 }];
  // ───── kerangka per frame
  const out = { cam: camW, post: postW, zoom: 1 }; let cur = 'world';
  out.onFrame = t => {
    const c = chain.at(t); cur = c.scene; const p = c.pose, ve = veil(t, TRANS), vv = ve ? ve.v : 0, dr = drift(t, .01);
    if (cur === 'world') {
      rd.toneMappingExposure = 1.0; out.cam = camW; out.post = postW; const VW = orthoPose(camW, { target: p.target, zoom: p.zoom * dr.zoom, az: p.azimuth + dr.az, el: p.elevation + dr.el, VW0: 31, aspect, DIST: 70 }); out.zoom = 31 / VW;
      swayTrees(scW, t, .022); fishes.forEach((f, i) => { const b = f.userData.base; f.position.y = b.y + Math.sin(t * .9 + i * 2) * .06; f.rotation.y = b.ry + Math.sin(t * .6 + i) * .05; wd.float.position.y = -.55 + Math.sin(t * 2) * .03; });
      rip.update(t); rip2.update(t + .4); const zk = cl((p.zoom - 1) / 3);
      postW.tilt.str.value = lerp(10, 3, zk) + vv * 10; postW.tilt.center.value = .54; postW.tilt.width.value = lerp(.16, .3, zk) * (1 - vv * .6); postW.tilt.haze.value = lerp(.3, .1, zk) + vv * .25;
    } else if (cur === 'side') {
      rd.toneMappingExposure = 1.05; out.cam = camS; out.post = postS; const lt = c.local, m = 1 - eio(cl((lt - 1.6) / 1.0));   // gerak melambat sampai diam di akhir
      const f = sd.fish, am = 1 - eio(cl((lt - 1.6) / .9)); f.group.position.y = FY0 + Math.sin(t * 1.1) * .05 * am; f.tail.rotation.y = Math.sin(t * 3.4 - .9) * .4 * am;
      let zz = p.zoom * (1 + (dr.zoom - 1) * m), tg = p.target.slice(), VW = 104 / zz; const az = p.azimuth + dr.az * m, el = p.elevation + dr.el * m;
      orthoPose(camS, { target: tg, zoom: zz, az, el, VW0: 104, aspect, DIST: 60 }); f.group.updateMatrixWorld(true);
      const cb = clampToBox(screenRect(f.group, camS, W, H), W, H, { margin: .06 });
      if (cb.s < 1 || cb.dx || cb.dy) { zz *= cb.s; VW = 104 / zz; tg[0] -= cb.dx / W * VW; tg[1] += cb.dy / H * (VW / aspect) / Math.cos(el); orthoPose(camS, { target: tg, zoom: zz, az, el, VW0: 104, aspect, DIST: 60 }); }
      out.zoom = 8 * VW0o(VW, zF);
      for (const mm of sd.bubbles) mm.position.set(mm.userData.x + Math.sin(t * 2 + mm.userData.y0) * .12, 2.3 - ((2.3 - mm.userData.y0 + t * mm.userData.sp * 1.4) % 5.6), 0.4);
      fadeEnv(eio(cl((t - (T_ORG - .45)) / .4)));
    } else {
      const lt = c.local; rd.toneMappingExposure = 1.05 + .05 * eio(cl((lt - .3) / .9)); out.cam = exp.cam; out.post = exp.post;
      const am0 = eio(cl((lt - 1.2) / 1.0)); exp.rig.position.y = -.6 + Math.sin(t * 1.1) * .03 * am0; if (body.tail) body.tail.rotation.y = Math.sin(t * 3.2 - .9) * .35 * am0;
      orgFrame(lt, t); out.zoom = exp.zoom;
      exp.post.tilt.str.value = Math.max(exp.post.tilt.str.value, vv * 12); exp.post.tilt.haze.value = vv * .25;
    }
    out.ve = ve; out.t = t; out.chain = c; st.cam = out.cam; st.post = out.post;
  };
  const VW0o = (VW, z) => 104 / VW / z;   // zoom relatif terhadap pose akhir (angka x8 tetap selama adegan samping)
  out.draw = (t, hx, S) => {
    S.begin(hx); if (Q.get('nohud')) return; const c = out.chain, Z = Math.max(1, out.zoom);
    if (cur === 'world') {
      if (t < 2.8) { hx.save(); hx.globalAlpha = t > 2.4 ? 1 - (t - 2.4) / .4 : 1; HD.scrim(hx, 300, 800, .55, t); HD.bigTitle(hx, { y: 410, lines: ['Ikan bisa tahu', 'dari [langkahmu]', '& [bayanganmu]'], pill: 'OBROLAN MEMANTUL' }, t - .2); hx.restore(); }
      HD.breadcrumb(hx, 'KOLAM', t > 1.6 && t < 6 ? 'DERMAGA' : 'DARI ATAS', t); HD.zoomCounter(hx, Z, t);
      if (t > 15.2) { const a = cl((t - 15.2) / .4), g = hx.createLinearGradient(0, 1360, 0, 1920); g.addColorStop(0, 'rgba(18,34,43,0)'); g.addColorStop(.45, `rgba(18,34,43,${.5 * a})`); g.addColorStop(1, `rgba(18,34,43,${.62 * a})`); hx.fillStyle = g; hx.fillRect(0, 1360, W, H - 1360);
        HD.caption(hx, [{ w: 'Ternyata', t: .2 }, { w: 'ikan', t: .5 }, { w: 'peka', t: .8 }], t - 15.2); }
    } else if (cur === 'side') { const lt = c.local; HD.breadcrumb(hx, 'KOLAM', 'DI BAWAH AIR', lt); HD.zoomCounter(hx, Math.round(Z), lt); }
    else {
      const lt = c.local, foc = exp.camK > .02; HD.breadcrumb(hx, 'IKAN MAS', foc ? 'GELEMBUNG RENANG' : 'DIBONGKAR', Math.max(lt, 1)); HD.zoomCounter(hx, Math.round(Z), 1);
      if (lt > 2.3 && lt < 4.9) { hx.save(); hx.globalAlpha = lt > 4.5 ? 1 - (lt - 4.5) / .4 : 1;
        [['spine', 'spine', 2.3], ['gills', 'arch', 2.8], ['bladder', 'ch2', 3.3]].forEach(([id, an, s0]) => { const q = planOv[id], a = exp.proj(id, an); if (lt > s0) HD.label(hx, { ...q, ax: a[0], ay: a[1] }, lt - s0); }); hx.restore(); }
      if (lt > 5.9 && lt < 7.0) { const a = exp.proj('bladder', 'ch1'); hx.save(); hx.globalAlpha = lt > 6.7 ? 1 - (lt - 6.7) / .3 : 1; HD.label(hx, { ...planFocus, ax: a[0], ay: a[1] }, lt - 5.9); hx.restore(); }
      HD.citation(hx, CITE);
    }
    drawVeil(hx, W, H, out.ve);
  };
  return out;
}
