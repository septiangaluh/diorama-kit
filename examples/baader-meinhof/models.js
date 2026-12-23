// Model prosedural: sepatu (loft), orang, kepala berlapis (kiasan radar otak).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry } from './engine/rng.js';
const cache = {}; export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return cache[k] || (cache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: .82, ...o })); };
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = true; return q; };
export const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
const lin = (a, s) => { const f = s * (a.length - 1), i = Math.min(a.length - 2, Math.floor(f)), k = f - i, kk = k * k * (3 - 2 * k); return a[i] + (a[i + 1] - a[i]) * kk; };
import { person, walk, shoe, headGeo, hairGeo, addFace, sculpt, HH, HEADY } from './human.js';
export { person, walk, shoe };
export function crown() { const g = new THREE.Group(), m = mat('#ffc83a', { metalness: .35, roughness: .35 }); const b = mesh(new THREE.CylinderGeometry(.34, .31, .16, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffc83a', metalness: .35, roughness: .35, side: THREE.DoubleSide })); g.add(b); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.ConeGeometry(.1, .26, 4), m, Math.sin(a) * .32, .18, Math.cos(a) * .32)); g.add(mesh(new THREE.SphereGeometry(.045, 8, 6), mat('#ff7a3d'), Math.sin(a) * .32, .33, Math.cos(a) * .32)); } return g; }
// ── kepala berlapis: kepala terbuka (bentuk sama dengan tokoh di jalan), saringan, ingatan, radar, tutup
export const HK = 1.9, HOFF = -.3, YCUT = .42;
const HERO = { skin: '#d29a6e', hair: '#3a261c' };
export function buildHead(R = mulberry(5)) {
  const root = new THREE.Group(), th = Math.acos(YCUT), yc = YCUT * HK + HOFF, S = HK / HH, bowl = new THREE.Group(), cap = new THREE.Group(); root.add(bowl, cap);
  const vs = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .54, side: THREE.DoubleSide }), vh = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide });
  const body = person({ skin: HERO.skin, hair: HERO.hair, top: '#2f9d86', pants: '#2f3b55', hi: true, hood: true, head: false }); body.scale.setScalar(S); body.position.set(0, HOFF - HEADY * S, -.02 * S); body.userData.legs.forEach(l => l.T.visible = false); walk(body, 0, 0); bowl.add(body);
  const I = new THREE.Group(); I.scale.setScalar(HK); I.position.y = HOFF; bowl.add(I); I.add(mesh(headGeo(190, 130, th, Math.PI, HERO.skin), vs), mesh(hairGeo(0, 240, 70, HERO.hair, { th0: th, flat: YCUT }), vh)); const { eyes: irises, lids } = addFace(I, { hair: HERO.hair, skin: HERO.skin, hi: true });
  const J = new THREE.Group(); J.scale.setScalar(HK); J.position.y = HOFF; cap.add(J); J.add(mesh(headGeo(190, 60, 0, th, HERO.skin), vs), mesh(hairGeo(0, 240, 90, HERO.hair, { th0: 0, th1: th, flat: YCUT }), vh));
  // bidang potong: cincin tulang + isi, mengikuti kontur kepala
  const ringAt = (ks, y) => { const o = []; for (let j = 0; j <= 96; j++) { const a = j / 96 * Math.PI * 2, s = Math.sin(th), q = sculpt(s * Math.sin(a), YCUT, -s * Math.cos(a)); o.push([q[0] * ks, y, q[2] * ks]); } return o; };
  const strip = (A, B, m) => { const p = [], ix = []; A.forEach((v, j) => p.push(...v, ...B[j])); for (let j = 0; j < 96; j++) { const a = j * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, m); };
  const bone = new THREE.MeshStandardMaterial({ color: '#f1e3cd', roughness: .7, side: THREE.DoubleSide }), flesh = new THREE.MeshStandardMaterial({ color: '#c9705f', roughness: .6, side: THREE.DoubleSide }), rim = new THREE.Group(); I.add(rim);
  rim.add(strip(ringAt(1.0, YCUT + .002), ringAt(.965, YCUT + .004), flesh), strip(ringAt(.965, YCUT + .004), ringAt(.885, YCUT + .004), bone), strip(ringAt(.885, YCUT + .004), ringAt(.86, YCUT - .12), bone), strip(ringAt(.87, YCUT - .09), ringAt(.001, YCUT - .09), new THREE.MeshStandardMaterial({ color: '#7a3550', roughness: .95, side: THREE.DoubleSide })));
  J.add(strip(ringAt(1.0, YCUT), ringAt(.965, YCUT), flesh), strip(ringAt(.965, YCUT), ringAt(.001, YCUT), bone));
  // 2 saringan
  const sieve = new THREE.Group(); root.add(sieve); { const m = mat('#49c6a5', { roughness: .45 }), t = mesh(new THREE.TorusGeometry(1.4, .11, 12, 56), m); t.rotation.x = Math.PI / 2; sieve.add(t); const bg = new THREE.CylinderGeometry(.03, .03, 1, 6), bm = mat('#d8f5ec', { roughness: .4 }); for (let i = -4; i <= 4; i++) { const o = i * .29, L = 2 * Math.sqrt(1.38 * 1.38 - o * o); for (const k of [0, 1]) { const b = mesh(bg, bm, k ? o : 0, k ? .02 : -.02, k ? 0 : o); b.scale.y = L; b.rotation.set(k ? Math.PI / 2 : 0, 0, k ? 0 : Math.PI / 2); sieve.add(b); } } }
  // 3 ingatan baru: nampan + sepatu oranye
  const mem = new THREE.Group(); root.add(mem); { mem.add(mesh(new THREE.CylinderGeometry(1.05, 1.15, .16, 40), mat('#ffd9b8'))); mem.add(mesh(new THREE.CylinderGeometry(.86, .86, .06, 40), mat('#ff9a5c'), 0, .1, 0)); }
  const memShoe = shoe('#ff7a3d', { hi: true, sock: false }); memShoe.scale.setScalar(1.25); memShoe.rotation.y = 1.0; memShoe.position.y = .13; mem.add(memShoe);
  const dome = mesh(new THREE.SphereGeometry(.98, 32, 16, 0, Math.PI * 2, 0, Math.PI * .5), new THREE.MeshPhysicalMaterial({ color: '#cfe9ff', transparent: true, opacity: .16, roughness: .08, depthWrite: false }), 0, .1, 0, false); dome.receiveShadow = false; dome.scale.y = .92; dome.renderOrder = 5; mem.add(dome);
  // 4 radar
  const radar = new THREE.Group(); root.add(radar); const RR = 1.62; radar.add(mesh(new THREE.CylinderGeometry(RR, RR * .93, .2, 56), mat('#f6f1e7'), 0, -.06, 0));
  const tx = document.createElement('canvas'); tx.width = tx.height = 1024; { const x = tx.getContext('2d'); const g = x.createRadialGradient(512, 512, 20, 512, 512, 512); g.addColorStop(0, '#1f6b67'); g.addColorStop(1, '#0d2b3c'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); x.strokeStyle = 'rgba(120,240,205,.75)'; x.lineWidth = 5; for (const q of [130, 255, 380, 495]) { x.beginPath(); x.arc(512, 512, q, 0, 7); x.stroke(); } x.lineWidth = 3; x.strokeStyle = 'rgba(120,240,205,.45)'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(512 - Math.cos(a) * 495, 512 - Math.sin(a) * 495); x.lineTo(512 + Math.cos(a) * 495, 512 + Math.sin(a) * 495); x.stroke(); } }
  const ct = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const face = new THREE.Mesh(new THREE.CircleGeometry(RR * .95, 64), new THREE.MeshBasicMaterial({ map: ct(tx) })); face.rotation.x = -Math.PI / 2; face.position.y = .05; radar.add(face);
  const sc = document.createElement('canvas'); sc.width = sc.height = 512; { const x = sc.getContext('2d'), g = x.createConicGradient(0, 256, 256); g.addColorStop(0, 'rgba(80,240,190,0)'); g.addColorStop(.72, 'rgba(80,240,190,0)'); g.addColorStop(.99, 'rgba(110,255,205,.6)'); g.addColorStop(1, 'rgba(160,255,225,.95)'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill(); }
  const sweep = new THREE.Mesh(new THREE.CircleGeometry(RR * .95, 64), new THREE.MeshBasicMaterial({ map: ct(sc), transparent: true, depthWrite: false })); sweep.rotation.x = -Math.PI / 2; sweep.position.y = .06; sweep.renderOrder = 2; radar.add(sweep);
  const blips = [], GC = ['#8d97a6', '#7f8fb0', '#a39a8c', '#86a096']; for (let i = 0; i < 11; i++) { const or = i % 3 === 0, a = i / 11 * Math.PI * 2 + (R() - .5) * .25, d = or ? .92 + (R() - .5) * .2 : (i % 2 ? .62 : 1.24), s = shoe(or ? '#ff7a3d' : GC[i % 4], { own: true, hi: or, sock: false }); s.scale.setScalar(.36); s.position.set(Math.cos(a) * d, .06, -Math.sin(a) * d); s.rotation.y = R() * 6.28; radar.add(s);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.84, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(s.position.x, .075, s.position.z); ring.renderOrder = 3; radar.add(ring); blips.push({ s, ring, a, or, i }); }
  // butir informasi yang naik lewat saringan
  const pg = new THREE.SphereGeometry(.07, 8, 6), PC = ['#8fb7ff', '#b7a6ff', '#e9e2d0', '#7fd6c0'], bits = []; for (let i = 0; i < 34; i++) { const or = i % 6 === 0, m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: or ? '#ff7a3d' : PC[i % 4], transparent: true })); m.userData = { or, ph: R(), sp: .32 + R() * .16, a: R() * 6.28, d: Math.sqrt(R()) * 1.1 }; root.add(m); bits.push(m); }
  return { root, rim, bowl, cap, sieve, mem, memShoe, dome, radar, sweep, blips, bits, irises, lids, yc };
}
