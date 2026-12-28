// Kamera: diorama ortho isometrik (rantai zoom x1 -> xN), bingkai otomatis dari kotak pembatas, bidikan fokus, proyeksi ke layar.
import * as THREE from 'three';
import { eio, cl, lerp } from './rng.js';
export const project = (cam, W, H, v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
// kotak layar [x0,y0,x1,y1] dari bounding box dunia sebuah objek
export function screenRect(obj, cam, W, H) {
  const b = new THREE.Box3().setFromObject(obj), xs = [], ys = [];
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = project(cam, W, H, new THREE.Vector3(x, y, z)); xs.push(p[0]); ys.push(p[1]); }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
// Diorama ortho: EL/AZ derajat, DIST jarak. Mengembalikan { cam, pose(k, o) }. pose menaruh kamera pada k in [0,1] dan mengembalikan { zoom, vw, k }.
export function dioramaCam({ W, H, EL = 36, AZ = 45, DIST = 70, near = 20, far = 130 }) {
  const el = EL * Math.PI / 180, az = AZ * Math.PI / 180, cam = new THREE.OrthographicCamera(-10, 10, 10, -10, near, far);
  const pose = (t, { vw = [31, 10], from = [0, 7.5, 0], to = [3.3, -.9, -.6], curve = .8, zmax = 4 } = {}) => {
    const k = eio(cl(t)), VW = lerp(vw[0], vw[1], Math.pow(k, curve)), VH = VW * H / W, [tx, ty, tz] = from.map((v, i) => lerp(v, to[i], k));
    cam.left = -VW / 2; cam.right = VW / 2; cam.top = VH / 2; cam.bottom = -VH / 2; cam.updateProjectionMatrix();
    cam.position.set(tx + DIST * Math.cos(el) * Math.sin(az), ty + DIST * Math.sin(el), tz + DIST * Math.cos(el) * Math.cos(az)); cam.lookAt(tx, ty, tz);
    return { k, vw: VW, zoom: 1 + (zmax - 1) * (vw[0] - VW) / (vw[0] - vw[1]) };
  };
  return { cam, pose, DIST };
}
// Jarak kamera perspektif supaya kotak b muat penuh dalam bingkai (marginX/marginY pengali).
export function frameDistance(box, { fov = 30, aspect, mx = 1.07, my = 1.2 }) {
  const tn = Math.tan(fov / 2 * Math.PI / 180), sz = box.getSize(new THREE.Vector3());
  return Math.max(sz.x / 2 * mx / (tn * aspect), sz.y / 2 * my / tn) + sz.z / 2;
}
export function placeOrbit(cam, target, d, az, el) {
  cam.position.set(target.x + d * Math.sin(az) * Math.cos(el), target.y + d * Math.sin(el), target.z + d * Math.cos(az) * Math.cos(el)); cam.lookAt(target); cam.updateMatrixWorld();
}

// Lambung cembung (hull) layar dari 8 sudut kotak pembatas sebuah objek. Dipakai penempatan label bertumpuk.
export function screenHull(obj, cam, W, H) {
  const b = new THREE.Box3().setFromObject(obj), pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(project(cam, W, H, new THREE.Vector3(x, y, z)));
  return convex(pts);
}
function convex(pts) {
  pts.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// Lambung layar dari titik mesh asli (bukan kotak pembatas): penunjuk label menempel di benda pada kamera perspektif atau sudut rendah. Pakai: exp.hulls(meshHull).
export function meshHull(obj, cam, W, H) {
  const pts = [], v = new THREE.Vector3(); obj.updateMatrixWorld(true);
  obj.traverse(m => { const a = m.isMesh && !m.isInstancedMesh && m.visible && m.geometry.attributes.position; if (!a) return; const st = Math.max(1, Math.floor(a.count / 1500)); for (let i = 0; i < a.count; i += st) pts.push(project(cam, W, H, v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld))); });
  return pts.length ? convex(pts) : screenHull(obj, cam, W, H);
}
