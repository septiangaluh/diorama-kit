// Air dingin vs air biasa: satu timeline penuh mengikuti VO (47,13 s). Taman (A) dan badan terbelah (B), kamera cineCam.
import { createStage, THREE, eio, cl, lerp } from './engine/stage.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeAO } from './engine/post.js';
import { cineCam, cineFocus, cineBlocked } from './engine/cine.js';
import { project } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { buildParts } from './engine/subject.js';
import { gradBG } from './engine/palette.js';
import { getTheme } from './engine/theme.js';
import { PARTS, LIFT } from './topic.js';
import { sideHalf, capMesh, waterFlow } from './body.js';
import { buildWorld, water3, S, BASEY, ICE, PLAIN, RUN } from './world.js';
import { CAPS, HOOK } from './text.js';
const st = createStage(), { W, H, Q, rd } = st, TH = getTheme('bongkar'), V3 = (...a) => new THREE.Vector3(...a);
const T = { h2o: 8.1, teguk: 11.5, buka: 17.8, selam: 25.5, naik: 28.3, lambung: 31.95, otak: 35.05, pilih: 39.05, akhir: 42.8, end: 47.13 }; window.DUR = +(Q.get("dur") || T.end);
const s5 = x => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); }, seg = (t, a, d) => eio(cl((t - a) / d));
// ── A: taman
const A = st.sc; A.background = gradBG([[0, '#7cc7ee'], [.4, '#c4e6f2'], [.62, '#fdf0d8'], [1, '#f0c9a0']]); const wd = buildWorld(); A.add(wd.group, new THREE.HemisphereLight('#e6f4ff', '#a08c62', 1.05));
{ const pm = new THREE.PMREMGenerator(rd); A.environment = pm.fromScene(new RoomEnvironment(), .04).texture; A.environmentIntensity = .35; }
const sun = new THREE.DirectionalLight('#ffe9c4', 2.9); sun.position.set(-13, 20, 15); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; A.add(sun);
const mid = [(ICE[0] + PLAIN[0]) / 2, 3.35, ICE[2]], face = [RUN.x - .74, BASEY + 2.3 * S, RUN.z], OPEN = { pos: [-7.5, 4.6, 16], look: [.2, 5.0, 0], fov: 50 };
const c1 = cineCam({ W, H, shots: [
  { t0: 0, t1: T.h2o, from: OPEN, via: [-5, 3.6, 8], to: { pos: [-1.9, 4.0, 7.2], look: mid, fov: 40 } },
  { t0: T.h2o, t1: T.teguk, to: { pos: [.2, 3.7, 6.6], look: [mid[0], 3.7, mid[2]], fov: 40 } },
  { t0: T.teguk, t1: 15.2, via: [-3.2, 4.4, 7], to: { pos: [-2.4, 5.5, 6.2], look: face, fov: 39 } },
  { t0: 15.2, t1: T.buka, to: { pos: [.1, 5.3, 5.9], look: face, fov: 38 } },
  { t0: T.pilih, t1: T.akhir, from: { pos: [.6, 3.5, 6.7], look: mid, fov: 40 }, to: { pos: [-1.9, 4.1, 6.8], look: mid, fov: 42 } },
  { t0: T.akhir, t1: 46.6, via: [-5, 3.6, 8], to: OPEN } ] });
// permukaan air gelas dingin tetap mendatar saat gelas dimiringkan: air dipotong bidang mendatar
const level = new THREE.Plane(V3(0, -1, 0), 99); { const w = wd.ice.userData.water; w.geometry.dispose(); w.geometry = new THREE.CylinderGeometry(.318, .23, 1.0, 48); w.position.y = .59; w.material.clippingPlanes = [level]; wd.ice.userData.ice.forEach(m => { m.userData.h = m.position.clone(); m.userData.h.y -= .08; }); }
const mol = []; for (let i = 0; i < 10; i++) { const m = water3(.55); A.add(m); mol.push(m); }
const drops = []; { const mt = new THREE.MeshBasicMaterial({ color: '#fff8e0', transparent: true, opacity: .75 }); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), mt); m.userData.s = [Math.sin(i * 12.9) * 7, 1.5 + (i * .37 % 1) * 5, Math.cos(i * 7.7) * 4 + 1]; A.add(m); drops.push(m); } }
const hide = []; A.traverse(o => { if (o.material && (o.material.transparent || o.isLine)) hide.push(o); });
const postA = makeAO(rd, A, c1.cam, W, H, { hide, msaa: true, radius: .6, thickness: 2, scale: 1.1 });
if (Q.get('cek')) console.warn('penghalang:', JSON.stringify(cineBlocked(c1, A, Array.from({ length: 70 }, (_, i) => i * .255).concat([39.2, 41, 42.5, 44, 45.5]), [wd.ice, wd.plain, wd.run, ...mol, ...drops])));
// ── B: badan terbelah
const stB = { ...st, sc: new THREE.Scene() }, parts = await buildParts(PARTS), body = new THREE.Group(); body.add(sideHalf(-1), capMesh());
const exp = makeExplain(stB, { defs: PARTS, parts, body: { group: body }, dynamic: true, bg: TH.bg.close(), envIntensity: .42, exposure: .86 }), exB = rd.toneMappingExposure;
const front = sideHalf(1); stB.sc.add(front); const fm = []; front.traverse(o => { if (o.material) { o.material.transparent = true; fm.push(o.material); } });
const flow = waterFlow(); flow.position.z = LIFT; stB.sc.add(flow);
['#49c6a5', '#ff9a5c'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.7 - i * .14, 2.75 - i * .14, .2, 72), new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); m.position.set(0, -5.51 + i * .21, -.1); stB.sc.add(m); });
const motes = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#8fdcff', transparent: true, opacity: .5 })); m.userData.s = [Math.sin(i * 9.1) * 5, (i * .618 % 1) * 12 - 6, Math.cos(i * 5.3) * 3]; stB.sc.add(m); motes.push(m); }
const glow = new THREE.PointLight('#49c8ff', 0, 9, 1.6); stB.sc.add(glow);
const c2 = cineCam({ W, H, cam: exp.cam, ref: c1.ref / S, shots: [
  { t0: T.buka, t1: 20.9, from: { orb: [13, -.95, .1], look: [0, 3, 0], fov: 34 }, to: { orb: [33, .3, .14], look: [0, 0, .2] } },
  { t0: 20.9, t1: 22, to: { orb: [32.4, .16, .13], look: [0, 0, .2] } },
  { t0: 22, t1: 24, to: { orb: [16.5, -.3, .16], look: [.05, 2.0, .4] } },
  { t0: 24, t1: T.selam, to: { orb: [15.6, -.42, .14], look: [.05, 2.0, .4] } },
  { t0: T.selam, t1: 27.4, to: { orb: [7.6, -.3, .3], look: [-.45, 2.15, LIFT + .2], fov: 36 } },
  { t0: 27.4, t1: T.naik + .3, to: { orb: [7.0, -.1, .24], look: [-.35, 2.2, LIFT + .2] } },
  { t0: T.naik + .3, t1: 30.4, to: { orb: [9.6, .3, .16], look: [-.1, 3.1, LIFT] } },
  { t0: 30.4, t1: T.lambung, to: { orb: [9.2, .42, .18], look: [-.1, 3.1, LIFT] } },
  { t0: T.lambung, t1: 33.7, to: { orb: [14, -.25, .12], look: [-.1, -3.0, LIFT], fov: 36 } },
  { t0: 33.7, t1: T.otak, to: { orb: [12.6, -.05, .14], look: [-.1, -3.1, LIFT] } },
  { t0: T.otak, t1: 37, to: { orb: [9, -.4, .2], look: [-.05, 3.4, LIFT] } },
  { t0: 37, t1: T.pilih, to: { orb: [8.4, .1, .24], look: [-.05, 3.4, LIFT] } } ] });
const isA = t => t < T.buka || t >= T.pilih; let P = { zoom: 1 };
const onFrame = t => {
  if (isA(t)) { rd.toneMappingExposure = 1.0; const back = t >= T.pilih, D = 9.5, IN = 3.8, OUT0 = 43.3, OUT = 2.9;
    // datang: melambat halus; pergi: berbalik lalu lari keluar. Fase kaki dihitung dari jarak tempuh supaya telapak tidak meluncur.
    const u = back ? cl((t - OUT0) / OUT) : 1 - cl(t / IN), d = D * Math.pow(u, 1.9), sp = 1.9 * D * Math.pow(u, .9) / (back ? OUT : IN), yaw = back && t < 46.4 ? Math.PI * s5((t - OUT0 + .5) / .8) : 0;
    wd.run.position.x = RUN.x + d; wd.run.rotation.y = yaw; const hold = back ? 0 : s5((t - 11.7) / 1.7), near = back ? 0 : s5((t - 10.7) / .9), sip = back ? 0 : s5((t - 13.2) / 1.1), gulp = sip * Math.max(0, Math.sin((t - 14) * 5.2));
    const pose = { t, dist: back ? d : -d, run: cl(sp / 2.6), near, sip, gulp, reach: near * (1 - hold), glass: wd.ice };
    wd.run.userData.body(pose);
    // gelas: bibir gelas tepat di mulut (mulut ikut tulang kepala)
    const tilt = -sip * (.62 + .1 * cl((t - 14.5) / 3)), table = V3(ICE[0], ICE[1] + .04, ICE[2]), lip = wd.run.userData.lip(), c = Math.cos(tilt), sn = Math.sin(tilt), rim = V3(.31 * c - 1.09 * sn, .31 * sn + 1.09 * c, 0), drink = lip.clone().sub(rim).add(V3(-.28 * (1 - sip), -.22 * (1 - sip), .1 * (1 - sip))), gp0 = table.clone().lerp(drink, hold); gp0.y += Math.sin(hold * Math.PI) * .22; gp0.z += Math.sin(hold * Math.PI) * .12;
    wd.ice.position.copy(gp0); wd.ice.rotation.z = tilt; wd.ice.updateMatrixWorld(true); wd.run.userData.limbs(pose);
    { const W0 = wd.ice.userData, ax = V3(-sn, c, 0), full = gp0.y + .93 * c, lv = lerp(full, Math.min(full, lip.y - .02), sip) - .05 * sip * cl((t - 14.4) / 3), k = (lv - gp0.y) / c; level.constant = lv; W0.surf.position.copy(wd.ice.worldToLocal(gp0.clone().addScaledVector(ax, k))); W0.surf.rotation.set(-Math.PI / 2, tilt, 0); W0.surf.scale.set(1 / c, 1, 1);
      W0.ice.forEach((m, i) => { const h = m.userData.h, y = h.y + .012 * Math.sin(t * 2 + i * 1.7), over = gp0.y + h.x * sn + y * c - (lv + .03); m.position.set(h.x, y - Math.max(0, over) / c, h.z); m.rotation.y = i + Math.sin(t * .8 + i) * .12; }); }
    mol.forEach((m, i) => { const src = i % 2 ? PLAIN : ICE, n = i >> 1, k = cl((t - T.h2o - .25 - n * .14) / .7), o = cl((t - T.teguk + .1) / .4), a = n * 1.65 + t * .5 + i, r = .1 + .24 * (n % 3) / 2; m.visible = k > 0 && o < 1; m.position.set(src[0] + Math.cos(a) * r * k, src[1] + .9 + k * (.3 + .11 * n) + Math.sin(t * 1.6 + i) * .04, src[2] + Math.sin(a) * r * .5); m.scale.setScalar(.55 * k * (1 - o)); m.rotation.set(Math.sin(t + i) * .5, t * .8 + i, i); });
    drops.forEach((m, i) => { const [x, y, z] = m.userData.s; m.position.set(x + Math.sin(t * .4 + i) * .5, y + Math.sin(t * .6 + i * 2) * .3, z); }); wd.clouds.forEach((c, i) => { c.position.x += 0; c.children[0].rotation.y = 0; });
    P = c1.pose(t); cineFocus(postA, P, { str: P.shot > 0 && P.shot < 5 ? 9 : 2 + 6 * (P.shot === 5 ? 1 - P.k : P.k), width: .2 }); st.cam = c1.cam; st.post = postA; }
  else { rd.toneMappingExposure = exB; const op = seg(t, 18.5, 1.3), dv = seg(t, T.selam, 1.2); front.position.set(op * 2.5, 0, op * 5); front.visible = op < .99; fm.forEach(m => { m.opacity = 1 - op; if (m.transparent !== op > 0) { m.transparent = op > 0; m.needsUpdate = true; } m.depthWrite = op < .4; });
    exp.exFn = (id, i) => (t - 19.0 - i * .28) / .75; exp.onFrame(t); const cold = cl((t - T.selam - .6) / .6), sig = cl((t - 27.2) / .5) * (1 - .0 * t);
    for (const p of ['mulut', 'tenggorokan']) parts[p].userData.sensors.forEach((s, i) => { const k = t < T.selam ? .25 + .15 * Math.sin(t * 4 + i) + cl((t - 22.4) / .5) * (.45 + .4 * Math.sin(t * 8 - i * 1.2)) : .5 + cold * (.55 + .45 * Math.sin(t * 7 - i * 1.1)); s.material.emissiveIntensity = .25 + .9 * k; s.scale.setScalar(.95 + .4 * k * Math.max(cold, cl((t - 22.4) / .5))); });
    parts.saraf.userData.pulse(t, t < T.selam ? 0 : sig); flow.visible = t > T.selam + .3; const adv = t < 28.6 ? .33 * seg(t, T.selam + .3, 1.8) : t < T.lambung ? .33 + .12 * cl((t - 28.6) / 3.3) : .45 + .33 * cl((t - T.lambung) / 3); flow.userData.set(0, adv);
    const br = cl((t - 29.6) / 1) * (t < T.lambung ? 1 : t < T.otak ? .3 : 1); parts.otak.userData.cortex.material.emissive = parts.otak.userData.cortex.material.emissive.set('#1f9be0'); parts.otak.userData.cortex.material.emissiveIntensity = br * (.1 + .07 * Math.sin(t * 5));
    glow.position.set(...(t < 29.5 ? [-.5, 2.7, 2.2] : [-.4, 4.4, 2.6])); glow.intensity = (cold * 3) * (t < T.otak ? 1 : 1.4); motes.forEach((m, i) => { const [x, y, z] = m.userData.s; m.position.set(x + Math.sin(t * .5 + i) * .3, y + ((t * .25 + i * .1) % 1) * .8, z); });
    P = c2.pose(t); const near = P.shot >= 2 && t > 22.4; cineFocus(exp.post, P, { str: near ? 8 : 0, width: .22 }); st.cam = exp.cam; st.post = exp.post; } };
st.use({ cam: c1.cam, post: postA, onFrame });
// ── HUD
const F = 'InterX, Inter, sans-serif', INK = '#1d2430', PAPER = '#f6f1e7';
const TRAIL = ['Taman', 'Gelas', 'Badan', 'Mulut', 'Otak', 'Lambung', 'Teguk'], stage = t => t < 6 ? 0 : t < T.teguk ? 1 : t < T.buka ? 6 : t < T.selam + .8 ? 2 : t < T.naik + 1 ? 3 : t < T.lambung + .6 ? 4 : t < T.otak + .6 ? 5 : t < T.pilih ? 4 : t < T.akhir + 1 ? 1 : 0, NOTE = ['habis lari', 'es lawan biasa', 'dibelah', 'sensor dingin', 'pusat haus', 'masih kosong', 'air dingin'];
function pill(x, t) { const i = stage(t), n = Math.max(1, Math.round(P.zoom)) + 'x', a = TRAIL[i], b = NOTE[i]; x.save(); x.textBaseline = 'middle'; x.font = '900 36px ' + F; const wa = x.measureText(a).width; x.font = '600 30px ' + F; const wb = x.measureText(b).width, w = 92 + wa + 18 + wb + 34, x0 = 500 - w / 2, y = 300;
  x.shadowColor = 'rgba(20,25,40,.35)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.beginPath(); x.roundRect(x0, y - 36, w, 72, 36); x.fillStyle = PAPER; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.arc(x0 + 38, y, 38, 0, 7); x.fillStyle = '#ff7a3d'; x.fill(); x.stroke(); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 ' + (n.length > 2 ? 28 : 34) + 'px ' + F; x.fillText(n, x0 + 38, y + 2); x.textAlign = 'left'; x.fillStyle = INK; x.font = '900 36px ' + F; x.fillText(a, x0 + 92, y + 2); x.fillStyle = '#4b5566'; x.font = '600 30px ' + F; x.fillText(b, x0 + 110 + wa, y + 3); x.restore(); }
const card = (x, t, t0, t1, p, title, sub, num, bx, uy, attach, scale = .72) => { if (t < t0 || t > t1) return; x.save(); x.globalAlpha = 1 - cl((t - t1 + .25) / .25); const w = TH.measure(title, sub) * scale; TH.label(x, { ax: p[0], ay: p[1], bx: attach === 'l' ? Math.min(bx, 910 - w) : bx, uy, attach, title, sub, num, scale }, t - t0); x.restore(); };
// dua bilah: rasa haus turun duluan, air terserap belum bergerak (tanpa angka)
const pop = u => { u = cl(u); const c = 2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
function meter(x, t) { const a = t - 35.6, b = T.pilih - .15 - t; if (a < 0 || b < 0) return; const k = pop(a / .35); x.save(); x.globalAlpha = Math.min(1, a / .15, b / .15); x.translate(500, 1205); x.scale(.85 + .15 * k, .85 + .15 * k); x.shadowColor = 'rgba(10,12,30,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.beginPath(); x.roundRect(-340, -88, 680, 176, 28); x.fillStyle = PAPER; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.textBaseline = 'middle';
  const hs = 1 - .84 * seg(t, 36.5, 1.6); [['Rasa haus', -40, hs, '#ff7a3d'], ['Air terserap', 40, .035, '#2f9fe8']].forEach(([n, y, v, c]) => { x.fillStyle = INK; x.font = '800 36px ' + F; x.fillText(n, -308, y); x.beginPath(); x.roundRect(-60, y - 20, 368, 40, 20); x.fillStyle = '#ddd5c4'; x.fill(); x.save(); x.clip(); x.fillStyle = c; x.fillRect(-60, y - 20, 368 * v, 40); x.restore(); x.beginPath(); x.roundRect(-60, y - 20, 368, 40, 20); x.lineWidth = 3.5; x.stroke(); }); x.restore(); }
// ajakan: gelembung komentar, lalu tombol follow
function ajak(x, t) { const z = (t0, t1, cx, cy, fn) => { const a = t - t0, b = t1 - t; if (a < 0 || b < 0) return; const k = pop(a / .32) * (.4 + .6 * cl(b / .2)); x.save(); x.globalAlpha = Math.min(1, a / .1, b / .2); x.translate(cx, cy + Math.sin(t * 2.4) * 5); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 5; x.strokeStyle = INK; x.shadowColor = 'rgba(20,25,40,.35)'; x.shadowBlur = 20; x.shadowOffsetY = 8; fn(a); x.restore(); };
  z(43.45, 46.5, 470, 500, a => { x.beginPath(); x.roundRect(-300, -70, 600, 130, 40); x.fillStyle = PAPER; x.fill(); x.shadowColor = 'transparent'; x.stroke(); x.beginPath(); x.moveTo(-190, 56); x.lineTo(-215, 108); x.lineTo(-125, 58); x.closePath(); x.fillStyle = PAPER; x.fill(); x.beginPath(); x.moveTo(-190, 60); x.lineTo(-215, 108); x.lineTo(-125, 60); x.stroke(); x.fillStyle = INK; x.font = '900 48px ' + F; x.fillText('Tim es atau biasa?'.slice(0, Math.floor(a * 26)), 0, -4); });
  z(44.92, 46.5, 560, 690, a => { const s = 1 + .05 * Math.sin(a * 9) * Math.exp(-a * 1.2); x.scale(s, s); x.beginPath(); x.roundRect(-165, -52, 330, 104, 52); x.fillStyle = '#ff7a3d'; x.fill(); x.shadowColor = 'transparent'; x.stroke(); x.fillStyle = '#fff'; x.font = '900 52px ' + F; x.fillText('+ Follow', 0, 3); }); }
const pj = v => project(st.cam, W, H, v.isVector3 ? v : V3(...v));
const WM = [[0, [-.5, 6.6, 0]], [T.h2o - 1, [mid[0] + .2, 2.35, 2.1]], [T.teguk + 1.5, [RUN.x + .1, 3.9, 1.3]], [T.buka, [.1, -1.9, .8]], [T.selam, [-.2, 1.25, 1.2]], [T.naik + .3, [.2, 1.6, 1]], [T.lambung, [-.4, -2.2, .8]], [T.otak, [.2, 2.5, 1]], [T.pilih, [mid[0], 2.35, 2.1]], [T.akhir + 1.5, [-.5, 6.6, 0]]];
function mark(x, t) { let i = 0; while (i < WM.length - 1 && t >= WM[i + 1][0]) i++; const c = pj(WM[i][1]); let k = 1; if (i && isA(t) === isA(WM[i][0] - .01)) { k = seg(t, WM[i][0], .8); const o = pj(WM[i - 1][1]); c[0] = lerp(o[0], c[0], k); c[1] = lerp(o[1], c[1], k); } x.save(); x.globalAlpha = .35; x.font = '700 24px ' + F; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 5; x.shadowOffsetY = 1; x.fillStyle = '#fff'; x.fillText('@dijelaskeun', Math.min(800, Math.max(200, c[0] + Math.sin(t * .8) * 5)), Math.min(1272, Math.max(430, c[1] + Math.cos(t * .7) * 4))); x.restore(); }
function draw(t, x) { x.clearRect(0, 0, W, H); mark(x, t); if (t < 3) TH.hookTitle(x, HOOK, t); pill(x, t);
  const gi = pj([ICE[0], ICE[1] + .7, ICE[2] + .3]), gp = pj([PLAIN[0], PLAIN[1] + .7, PLAIN[2] + .3]);
  card(x, t, 5.9, 8, gi, 'Air dingin', 'pakai es', 1, 560, 1240, 'l', .74); card(x, t, 6.9, 8, gp, 'Air biasa', 'suhu ruang', 2, 130, 1240, 'l', .74);
  card(x, t, 9.0, 11.3, gi, 'H2O', 'isinya sama', 1, 600, 1262, 'l', .8); card(x, t, 9.4, 11.3, gp, 'H2O', 'isinya sama', 2, 150, 1262, 'l', .8);
  if (!isA(t)) { const L = { otak: [4, 690, 560, 'l'], saraf: [3, 716, 720, 'l'], mulut: [1, 80, 660, 'r'], tenggorokan: [2, 668, 880, 'l'], lambung: [5, 80, 1190, 'r'] }; for (const p of PARTS) { const [n, bx, uy, at] = L[p.id]; const o = PARTS.indexOf(p); card(x, t, 19.9 + o * .3, 22.2, exp.proj(p.id, 'a'), p.nama, p.sub, n, bx, uy, at, .72); }
    card(x, t, 22.7, T.selam + .1, exp.proj('mulut', 's'), 'Mulut', 'sensor dingin', 1, 80, 1010, 'r', .84); card(x, t, 23.2, T.selam + .1, exp.proj('tenggorokan', 'a'), 'Tenggorokan', 'sensor dingin', 2, 560, 1190, 'l', .84); meter(x, t);
    card(x, t, 27.0, T.naik + .5, exp.proj('mulut', 's'), 'Sensor dingin', 'ujung saraf di mulut', 1, 110, 560, 'l', .84); card(x, t, 30.2, T.lambung + .1, exp.proj('otak', 'a'), 'Otak', 'haus sedang dipuaskan', 2, 110, 470, 'l', .8); card(x, t, 33.45, T.otak, exp.proj('lambung', 'a'), 'Lambung', 'air belum sampai', 3, 110, 1010, 'r', .84); card(x, t, 36.8, T.pilih - .1, exp.proj('otak', 'a'), 'Terasa segar', 'sebelum air diserap', 1, 110, 480, 'l', .84); }
  card(x, t, 40.2, 42.9, gi, 'Tim es batu', 'pilih yang ini?', 1, 560, 1240, 'l', .72); card(x, t, 41.3, 42.9, gp, 'Tim suhu kamar', 'atau yang ini?', 2, 90, 1240, 'l', .72);
  ajak(x, t);
  const c = CAPS.find(c => t >= c.a && t < c.b); if (c) TH.caption(x, c.w, t, { y: c.w.some(q => q.nl) ? 1424 : 1466, cx: 500, maxW: 800 }); }
// ── thumbnail (?thumb=1): badan terbelah minum es, sinyal menyala ke otak
if (Q.get('thumb')) { const TT = 29.45, ct = cineCam({ W, H, cam: exp.cam, drift: 0, cx: 540, cy: 1078, shots: [{ t0: 0, t1: 99, from: { orb: [16.2, -.16, .1], look: [-1.05, 2.75, .4], fov: 40 }, to: {} }] });
  const g = document.createElement('canvas'); g.width = g.height = 512; { const c = g.getContext('2d'), r = c.createRadialGradient(256, 256, 10, 256, 256, 256); r.addColorStop(0, 'rgba(60,170,255,.7)'); r.addColorStop(.45, 'rgba(40,80,220,.28)'); r.addColorStop(1, 'rgba(30,40,160,0)'); c.fillStyle = r; c.fillRect(0, 0, 512, 512); }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false, toneMapped: false })); halo.position.set(-.6, 3, -5); stB.sc.add(halo);
  const rim = new THREE.DirectionalLight('#ff9a5c', 2.6); rim.position.set(7, 6, -3); const key = new THREE.DirectionalLight('#dff3ff', 1.1); key.position.set(-6, 5, 7); stB.sc.add(rim, key);
  const G = wd.ice, K = 1.95, th = -.92, c = Math.cos(th), sn = Math.sin(th), lipP = V3(-1.62, 2.12, .3); stB.sc.add(G); G.visible = true; G.userData.surf.visible = false; { const m = G.userData.water.material; m.color.set('#1f9bef'); m.emissive?.set('#0b6fd0'); m.emissiveIntensity = .5; m.opacity = .72; }
  const upd = () => { G.scale.setScalar(K); G.rotation.set(0, 0, th); G.position.set(lipP.x - K * (.33 * c - 1.1 * sn), lipP.y - K * (.33 * sn + 1.1 * c), lipP.z); G.updateMatrixWorld(true); const lv = lipP.y - .06, ax = V3(-sn, c, 0), k = (lv - G.position.y) / c, W0 = G.userData; level.constant = lv; W0.surf.position.copy(G.worldToLocal(G.position.clone().addScaledVector(ax, k))); W0.surf.rotation.set(-Math.PI / 2, th, 0); W0.surf.scale.set(1 / c, 1, 1); W0.ice.forEach(m => m.position.copy(m.userData.h)); };
  st.use({ cam: exp.cam, post: exp.post, onFrame: () => { onFrame(TT); parts.otak.userData.cortex.material.emissiveIntensity = .2; upd(); ct.pose(0); cineFocus(exp.post, { focusY: .46 }, { str: 0 }); st.cam = exp.cam; st.post = exp.post; } });
  st.start({ draw: (t, x) => { x.clearRect(0, 0, W, H);
    const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(4,6,30,.75)'); v.addColorStop(.3, 'rgba(4,6,30,.42)'); v.addColorStop(.4, 'rgba(4,6,30,0)'); v.addColorStop(.68, 'rgba(4,6,30,0)'); v.addColorStop(.82, 'rgba(4,6,30,.7)'); v.addColorStop(1, 'rgba(4,6,30,.9)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.font = '900 32px ' + F; const w = x.measureText('FAKTA TUBUH').width + 60; x.beginPath(); x.roundRect(540 - w / 2, 382, w, 56, 28); x.fillStyle = '#ff7a3d'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#fff'; x.fillText('FAKTA TUBUH', 540, 412);
    x.font = '900 94px ' + F; const y1 = 512, y2 = 620; x.lineWidth = 20; x.strokeStyle = INK; x.fillStyle = INK; x.strokeText('OTAKMU DITIPU', 546, y1 + 8); x.strokeText('OTAKMU DITIPU', 540, y1); x.fillStyle = '#fff'; x.fillText('OTAKMU DITIPU', 540, y1);
    const b = x.measureText('AIR DINGIN?').width + 64; x.fillStyle = INK; x.beginPath(); x.roundRect(540 - b / 2 + 9, y2 - 56 + 10, b, 112, 16); x.fill(); x.fillStyle = '#ffd34d'; x.beginPath(); x.roundRect(540 - b / 2, y2 - 56, b, 112, 16); x.fill(); x.lineWidth = 5; x.stroke(); x.fillStyle = INK; x.fillText('AIR DINGIN?', 540, y2 + 3);
    x.font = '800 34px ' + F; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 8; x.fillStyle = 'rgba(255,255,255,.9)'; x.fillText('@dijelaskeun', 540, 1380); x.restore(); } });
} else st.start({ draw });
