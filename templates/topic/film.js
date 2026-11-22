// Kerangka topik Diorama Bongkar. scene=world (diorama x1 -> xN) | organs (bongkar + fokus). HUD: &hud=a|o1|o2...
// Salin pola dari examples/ikan-mas/film.js; ganti teks, warna, dan isi topic.js.
import { createStage, THREE, HD, lerp } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { gradBG } from './engine/palette.js';
import { dioramaCam } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { makePlacer } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { PARTS, cutBody } from './topic.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SCENE = st.scene || 'world', HS = st.hud;
let ZOOM = 1, post, cam, onFrame, exp = null;
if (SCENE === 'organs') {
  const body = cutBody(), parts = await buildParts(PARTS);
  exp = makeExplain(st, { defs: PARTS, parts, body, rigPos: [0, 0, 0], ex: +(Q.get('ex') ?? 1), focus: Q.get('focus') || '', ra: +(Q.get('ra') ?? 0), baseZoom: 12, bg: gradBG([[0, '#1f4458'], [1, '#0f212b']]) });
  cam = exp.cam; post = exp.post; onFrame = t => { exp.onFrame(t); ZOOM = exp.zoom; };
} else {
  rd.toneMappingExposure = 1.0; sc.background = gradBG([[0, '#5b6b78'], [.5, '#98a6b2'], [1, '#c9d3da']]);
  // TODO: bangun papan (engine/board.js + engine/props.js) dan tambahkan ke sc. Kamera ortho isometrik:
  const dc = dioramaCam({ W, H }); cam = dc.cam; sc.fog = new THREE.Fog('#b4c0cb', dc.DIST - 2, dc.DIST + 75);
  post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', radius: .6, thickness: 2, scale: 1.2 });
  onFrame = t => { const p = dc.pose(t, {}); post.tilt.str.value = lerp(11, 2.5, p.k); ZOOM = p.zoom; };
}
st.use({ cam, post, onFrame });
function drawHUD(t, hx, S) {
  hx.clearRect(0, 0, W, H); const h = t + S.ho;
  if (HS === 'o1' && exp) { const place = makePlacer(exp.rects()); HD.breadcrumb(hx, 'TOPIK', 'DIBONGKAR', h); HD.zoomCounter(hx, Math.round(ZOOM), h);
    // label per bagian: HD.label(hx, place(id, exp.proj(id, 'namaJangkar'), 'JUDUL', 'sub judul'), h - i * .4)
  }
}
st.start({ draw: drawHUD });
