// Kamera sinematik perspektif: rangkaian bidikan (shot) berkamera nyata setinggi mata, pengganti dioramaCam (ortho isometrik).
// Dipakai untuk ruangan maupun bongkar (oper cam milik makeExplain lewat { cam: exp.cam }).
import * as THREE from 'three';
import { eio, cl, lerp } from './rng.js';
const V = a => new THREE.Vector3(...a), RAD = Math.PI / 180;
// posisi kamera mengitari target: d jarak, az/el radian
const orb = (look, [d, az, el]) => new THREE.Vector3(look.x + d * Math.sin(az) * Math.cos(el), look.y + d * Math.sin(el), look.z + d * Math.cos(az) * Math.cos(el));

// shots: [{ t0, t1, from:{ pos|orb, look, fov }, to:{...}, via:[x,y,z] (opsional, titik lengkung), ease }]   urut waktu; jeda antar-shot menahan pose terakhir.
//   from boleh dihilangkan = lanjut mulus dari akhir shot sebelumnya (tanpa potongan). orb:[jarak, az, el] di kedua ujung = mengitari, bukan garis lurus.
// cx, cy: tempat titik look jatuh di layar (px dari W x H). drift: goyangan tangan halus (0 = mati).
// ref: acuan x1. Adegan kedua yang skalanya beda: ref = cineA.ref / skalaObjekDiAdeganA, supaya angka zoom tetap nyata dan bersambung.
// pose(t) -> { zoom, shot, k, focusY }: zoom = lebar bidang pandang di titik look dibanding frame pertama (angka nyata dari kamera).
export function cineCam({ W, H, shots, cam = null, cx = 500, cy = 830, drift = 1, near = .05, far = 300, ref: ref0 = null }) {
  cam = cam || new THREE.PerspectiveCamera(40, W / H, near, far);
  const S = []; shots.forEach((s, i) => { const from = s.from || (i ? S[i - 1].to : null); if (!from) throw new Error('shot pertama wajib punya from'); if (!(s.t1 > s.t0) || (i && s.t0 < S[i - 1].t1 - 1e-6)) throw new Error('waktu shot ' + i + ' salah atau tumpang tindih'); S.push({ ...s, from, to: { ...from, ...s.to, ...(s.to.pos ? { orb: null } : s.to.orb ? { pos: null } : {}) } }); });
  const pt = p => p.orb ? orb(V(p.look), p.orb) : V(p.pos), span = (d, f) => d * Math.tan(f * RAD / 2);
  const ref = ref0 ?? span(pt(S[0].from).distanceTo(V(S[0].from.look)), S[0].from.fov ?? 40);
  const pose = t => {
    let i = 0; while (i < S.length - 1 && t >= S[i + 1].t0) i++;
    const s = S[i], k = (s.ease || eio)(cl((t - s.t0) / (s.t1 - s.t0))), a = s.from, b = s.to, look = V(a.look).lerp(V(b.look), k), fov = lerp(a.fov ?? 40, b.fov ?? 40, k);
    let pos; if (a.orb && b.orb) pos = orb(look, a.orb.map((v, j) => lerp(v, b.orb[j], k)));
    else { const A = pt(a), B = pt(b); pos = s.via ? A.multiplyScalar((1 - k) ** 2).add(V(s.via).multiplyScalar(2 * k * (1 - k))).add(B.multiplyScalar(k * k)) : A.lerp(B, k); }
    const d0 = pos.distanceTo(look), zoom = ref / span(d0, fov), m = d0 * .004 * drift;   // goyangan sebanding jarak, jadi sama halusnya di jauh dan dekat
    pos.x += Math.sin(t * .9) * m; pos.y += Math.sin(t * 1.27 + 1) * m * .7; pos.z += Math.sin(t * .73 + 2) * m;
    cam.fov = fov; cam.up.set(0, 1, 0); cam.position.copy(pos); cam.lookAt(look); cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateMatrixWorld();
    return { zoom, shot: i, k, focusY: 1 - cy / H, look };
  };
  return { cam, pose, ref, shots: S };
}
// Kedalaman bidang tiruan: pita tajam di tinggi titik look, sisanya kabur. str px (0 = tajam semua), width 0..1.
export function cineFocus(post, p, { str = 6, width = .2, haze = 0 } = {}) { post.tilt.str.value = str; post.tilt.center.value = p.focusY; post.tilt.width.value = width; post.tilt.haze.value = haze; }
// Cek penghalang: benda di antara kamera dan subjek pada tiap waktu. skip = objek yang boleh (subjek sendiri). Hasil: [{ t, nama, jarak }] (kosong = bersih).
export function cineBlocked(cine, root, times, skip = []) {
  const rc = new THREE.Raycaster(), out = [], isSkip = o => { for (; o; o = o.parent) if (skip.includes(o)) return true; return false; }; root.updateMatrixWorld(true);
  const terlihat = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };   // grup induk yang disembunyikan tidak menghalangi
  for (const t of times) { const { look } = cine.pose(t), o = cine.cam.position, d = o.distanceTo(look); rc.set(o, look.clone().sub(o).normalize()); rc.near = 0; rc.far = d * .97; rc.camera = cine.cam;
    const h = rc.intersectObject(root, true).find(x => terlihat(x.object) && !(x.object.material && x.object.material.transparent) && !isSkip(x.object)); if (h) out.push({ t: +t.toFixed(2), nama: h.object.name || h.object.parent?.name || h.object.geometry.type, jarak: +h.distance.toFixed(2) }); }
  return out;
}
