// Kerangka topik gaya SINEMATIK. scene=world (ruangan, kamera masuk) | organs (bongkar mengitar + menyelam). HUD: &hud=a|o1. &cek=1 = laporan penghalang kamera di konsol.
// Contoh lengkap satu halaman (ruangan -> bongkar -> menyelam): examples/hp-panas/sinematik.js. Papan, bagian, dan label dibuat sama seperti gaya isometrik.
import { createStage, THREE, eio, cl } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { cineCam, cineFocus, cineBlocked } from './engine/cine.js';
import { meshHull } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { placeStack } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { getTheme } from './engine/theme.js';
import { PARTS, cutBody } from './topic.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SCENE = st.scene || 'world', HS = st.hud, TH = getTheme('bongkar');
let P = { zoom: 1 }, post, cam, onFrame, exp = null;
if (SCENE === 'organs') {
  exp = makeExplain(st, { defs: PARTS, parts: await buildParts(PARTS), body: cutBody(), dynamic: true, bg: TH.bg.close(), envIntensity: 1 });
  const cine = cineCam({ W, H, cam: exp.cam, cx: 545, /* TODO ref: refRuangan / skalaObjek, lihat guides/sinematik.md */ shots: [
    { t0: 0, t1: 3.2, from: { orb: [20, -.35, .12], look: [0, 0, 0], fov: 34 }, to: { orb: [36, .75, .3], look: [0, 0, 0] } },   // mengitar sambil terbuka
    { t0: 3.2, t1: 5.2, to: { orb: [6, 1.6, .35], look: [0, 0, 0], fov: 40 } } ] });                                               // TODO: menyelam, look = titik bagian utama
  cam = exp.cam; post = exp.post; onFrame = t => { exp.ex = eio(cl(t / 1.4)); exp.onFrame(t); P = cine.pose(t); cineFocus(post, P, { str: P.shot ? 10 * P.k : 0, width: .14 }); };
} else {
  rd.toneMappingExposure = 1.05; sc.background = TH.bg.room();
  // TODO: bangun lingkungan (engine/board.js, room.js, props.js) dan tambahkan ke sc. subjek = grup benda yang dituju.
  const subjek = new THREE.Group(); sc.add(subjek); sc.add(new THREE.HemisphereLight('#eef2ff', '#9a8a72', 1.15));
  const sun = new THREE.DirectionalLight('#fff0d4', 2.6); sun.position.set(-4, 24, -12); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sc.add(sun);
  const cine = cineCam({ W, H, shots: [{ t0: 0, t1: 3, from: { pos: [-7.5, 7.2, 17], look: [0, 2.5, 0], fov: 52 }, via: [-3.5, 4.4, 9], to: { pos: [-1.5, 3, 5], look: [0, 1, 0], fov: 40 } }] });
  if (Q.get('cek')) console.warn('penghalang:', JSON.stringify(cineBlocked(cine, sc, [0, .5, 1, 1.5, 2, 2.5, 3], [subjek])));
  cam = cine.cam; post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', msaa: true, radius: .6, thickness: 2, scale: 1.2 });
  onFrame = t => { P = cine.pose(t); cineFocus(post, P, { str: 2 + 7 * P.k, width: .16 }); };
}
st.use({ cam, post, onFrame });
function drawHUD(t, x, S) {
  x.clearRect(0, 0, W, H); const h = t + S.ho;
  if (HS === 'a') TH.zoom(x, { zoom: P.zoom, trail: ['TEMPAT', 'SUBJEK'], idx: 0 }, h);
  if (HS === 'o1' && exp) { TH.zoom(x, { zoom: Math.max(1, P.zoom), trail: ['TEMPAT', 'SUBJEK'], idx: 1 }, h); const hl = exp.hulls(meshHull);
    const pl = placeStack(PARTS.map(p => ({ key: p.id, poly: hl[p.id], title: p.nama, sub: p.sub || '', w: TH.measure(p.nama, p.sub || '') })), { yMin: 620, yMax: 1300, xMax: 1010, scale: .74, ptrMid: true });
    PARTS.forEach((p, i) => TH.label(x, { ...pl[p.id], num: i + 1 }, h - i * .3)); }
}
st.start({ draw: drawHUD });
