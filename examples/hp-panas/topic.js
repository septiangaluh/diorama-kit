// Topik: kenapa HP cepat panas. Tujuh lapis ponsel (antarmuka penyedia aset) + konfigurasi overlay panas.
import { LAYERS, MID, PCB_OUTLINE, SOC } from './phone.js';
const GAP = 1.6;
export const PARTS = LAYERS.map((l, i) => ({ id: l.id, nama: l.nama, posisiAsal: [0, l.y - MID, 0], offsetExplode: [0, (i - 3) * GAP - (l.y - MID), 0], rotAwal: 0,
  titikKamera: l.id === 'pcb' ? { d: 7, az: .35, el: .95, anchor: 'soc' } : { d: 11, az: .35, el: .5 }, sumber: { type: 'procedural', build: l.build } }));
// Peta panas per lapis (koordinat bentuk lokal lapis). Titik panas: [x, y, radius, kekuatan].
export const HEAT = {
  pcb: { alpha: .95, w: 3.3, l: 7.4, cx: 0, cy: .15, y: .042, outline: PCB_OUTLINE, spots: [[SOC[0], SOC[1], .75, 1.7], [.95, 3.05, .55, .7], [.9, 2.05, .6, .5], [-.5, 1.6, .75, .55]], waves: { spots: [[SOC[0], SOC[1]], [.95, 3.05]], height: 3.4, count: 4, amp: .1, color: '#ffd9b0' } },
  battery: { alpha: .85, w: 2.1, l: 4.35, cx: -.62, cy: -1.3, y: .095, spots: [[-.5, -.6, 1.7, .95], [-.6, -2, 1.5, .8]] },
  heat: { alpha: .8, w: 3.3, l: 5.4, cx: 0, cy: 1.2, y: .045, spots: [[-.45, 2.55, 1.2, .55], [-.2, 1.2, 1.6, .25]] },
};
export const FACT = { temp: 'Li-ion aman diisi cepat 5-45 °C', src: 'Sumber: Battery University, BU-410' };
