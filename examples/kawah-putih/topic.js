// Topik baru: isi tiga hal. (1) PARTS: bagian yang dibongkar. (2) cutBody: badan/objek yang terbelah. (3) teks HUD di film.js.
// Jangan menulis ulang engine. Bagian bisa prosedural (kode) sekarang dan diganti GLB nanti tanpa mengubah adegan.
import * as THREE from 'three';

// Tiap bagian = antarmuka penyedia aset (engine/subject.js).
export const PARTS = [
  // { id:'a', nama:'Bagian A', posisiAsal:[x,y,0], offsetExplode:[0,2,1.5], rotAwal:0,
  //   titikKamera:{ d:8, az:.3, el:.15, dx:0, dy:0 },
  //   jangkar:{ judul:[0,0,0] },                      // opsional: kosong = dihitung dari bounding box
  //   sumber:{ type:'procedural', build: () => { const g = new THREE.Group(); /* ... */ return g; } } },
  // sumber lain: { type:'glb', url:'models/a.glb', targetSize:3 }  atau  { type:'ai3d', file:'models/a.glb', prompt:'...' }
];

// Objek utama yang terbelah (separuh dibuang) dan penampangnya. Kembalikan { group }.
export function cutBody() {
  const group = new THREE.Group();
  return { group };
}
