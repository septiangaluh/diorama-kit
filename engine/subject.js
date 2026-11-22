// Lapisan "penyedia aset" untuk bagian yang dibongkar. explain.js, label, dan kamera hanya memakai antarmuka ini,
// jadi organ prosedural bisa diganti GLB tanpa mengubah adegan.
//
// Definisi satu bagian:
// { id, nama, jangkar, titikKamera, offsetExplode, posisiAsal, rotAwal, sumber }
//   jangkar        { namaJangkar: [x,y,z] } di koordinat lokal bagian; kosong = dihitung dari bounding box (tengah, atas, bawah, depan, belakang)
//   titikKamera    { d, az, el, dx, dy }  jarak kamera, sudut orbit (rad), geser target
//   offsetExplode  [x,y,z] perpindahan saat dibongkar (satuan dunia, relatif ke posisiAsal)
//   posisiAsal     [x,y,z] posisi bagian di dalam badan sebelum dibongkar
//   rotAwal        rotasi y awal (rad)
//   sumber         { type:'procedural', build: fn }
//                | { type:'glb', url, scale|targetSize, rot, anchors, keepMaterial, material }
//                | { type:'ai3d', prompt, file, ...opsi glb }   (sama dengan glb setelah file ada)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Normalisasi ukuran ke kotak target (sisi terpanjang = targetSize) dan pusatkan di titik asal.
export function normalize(obj, { targetSize, scale = 1, rot = [0, 0, 0] } = {}) {
  obj.rotation.set(...rot); obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj), sz = b.getSize(new THREE.Vector3()), s = targetSize ? targetSize / Math.max(sz.x, sz.y, sz.z) : scale, c = b.getCenter(new THREE.Vector3());
  const wrap = new THREE.Group(); obj.position.sub(c); const inner = new THREE.Group(); inner.add(obj); inner.scale.setScalar(s); wrap.add(inner); wrap.updateMatrixWorld(true);
  return wrap;
}
export function bboxAnchors(g) {
  g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), L = v => v.applyMatrix4(inv);
  return { tengah: L(c.clone()), atas: L(new THREE.Vector3(c.x, b.max.y, c.z)), bawah: L(new THREE.Vector3(c.x, b.min.y, c.z)), depan: L(new THREE.Vector3(c.x, c.y, b.max.z)), belakang: L(new THREE.Vector3(c.x, c.y, b.min.z)) };
}
// Muat GLB: kembalikan Group bernormalisasi dengan userData.anchors (dari opsi atau bounding box). material: fungsi(mesh)->Material, atau keepMaterial.
export async function loadGLB(url, { targetSize = 4, scale, rot = [0, 0, 0], anchors, keepMaterial = true, material } = {}) {
  const gltf = await new GLTFLoader().loadAsync(url), root = gltf.scene;
  root.traverse(m => { if (m.isMesh) { if (!keepMaterial) m.material = material ? material(m) : new THREE.MeshPhysicalMaterial({ color: m.material.color || '#ffffff', roughness: .45, clearcoat: .6 }); m.castShadow = true; } });
  const g = normalize(root, { targetSize: scale ? undefined : targetSize, scale: scale ?? 1, rot });
  const a = anchors ? Object.fromEntries(Object.entries(anchors).map(([k, v]) => [k, new THREE.Vector3(...v)])) : bboxAnchors(g);
  g.userData = { ...g.userData, size: targetSize, anchors: a, source: 'glb' }; return g;
}
// Bangun satu bagian dari definisinya. Hasil: Group dengan userData.def dan userData.anchors (Vector3).
export async function buildPart(def) {
  const s = def.sumber; let g;
  if (s.type === 'procedural') g = s.build();
  else if (s.type === 'glb' || s.type === 'ai3d') g = await loadGLB(s.type === 'ai3d' ? s.file : s.url, s);
  else throw new Error('sumber tidak dikenal: ' + s.type);
  const raw = def.jangkar ? Object.fromEntries(Object.entries(def.jangkar).map(([k, v]) => [k, v.isVector3 ? v : new THREE.Vector3(...v)])) : (g.userData.anchors || bboxAnchors(g));
  g.userData = { ...g.userData, def, anchors: raw }; g.name = def.id; return g;
}
export async function buildParts(defs) { const out = {}; for (const d of defs) out[d.id] = await buildPart(d); return out; }
