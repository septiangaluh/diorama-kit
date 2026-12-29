// Lima bagian badan terbelah. Semua terangkat ke arah kamera (+z) dari muka potong.
import { brain, mouth, gullet, nerves, stomach, PIV } from './body.js';
const P = (id, nama, sub, build, z, jangkar) => ({ id, nama, sub, posisiAsal: PIV[id], offsetExplode: [0, 0, z], rotAwal: 0, jangkar, titikKamera: { d: 9, az: 0, el: .15 }, sumber: { type: 'procedural', build } });
export const LIFT = .62;
export const PARTS = [
  P('mulut', 'Mulut', 'sensor dingin', mouth, LIFT, { a: [-.62, .1, .2], s: [-.33, .22, .38] }),
  P('tenggorokan', 'Tenggorokan', 'sensor dingin', gullet, LIFT, { a: [.1, .2, .15], bawah: [.0, -3, .1] }),
  P('saraf', 'Saraf', 'jalur sinyal', nerves, LIFT, { a: [.42, -.25, .4] }),
  P('otak', 'Otak', 'pengatur rasa haus', brain, LIFT, { a: [.55, .5, .6] }),
  P('lambung', 'Lambung', 'masih kosong', stomach, LIFT, { a: [-.3, -.1, .1] }),
];
