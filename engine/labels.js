// Label otomatis: letakkan blok label (judul mono 44 px + subjudul 28 px) di ruang kosong terdekat yang tidak menimpa bagian mana pun.
// rects: { id: [x0,y0,x1,y1] } kotak layar semua bagian (termasuk 'body'). Mengembalikan objek siap untuk HUD.label.
const overlap = (b, o) => Math.max(0, Math.min(b[2], o[2]) - Math.max(b[0], o[0])) * Math.max(0, Math.min(b[3], o[3]) - Math.max(b[1], o[1]));
export function makePlacer(rects, { infl = 18, xMin = 54, xMax = 1026, yMin = 440, yMax = 1500, step = 27 } = {}) {
  const placed = [];
  const place = (key, an, title, sub) => {
    const w = Math.max(title.length * 29.4, sub.length * 13.5) + 10; let best = null;
    for (let bx = xMin; bx <= xMax - w; bx += step) for (let uy = yMin; uy <= yMax; uy += step) {
      const B = [bx, uy - 112, bx + w, uy + 8], ex = an[0] > bx + w / 2 ? bx + w : bx; let c = Math.hypot(ex - an[0], uy - an[1]);
      for (const k in rects) { const o = rects[k].map((v, i) => v + (i < 2 ? -infl : infl)); c += overlap(B, o) * (k === 'body' ? .004 : .03); }
      for (const p of placed) c += overlap(B, p) * .5;
      for (let s = 1; s < 12; s++) { const px = ex + (an[0] - ex) * s / 12, py = uy + (an[1] - uy) * s / 12; for (const k in rects) if (k !== key && k !== 'body' && px > rects[k][0] && px < rects[k][2] && py > rects[k][1] && py < rects[k][3]) c += 90; }
      if (!best || c < best.c) best = { c, bx, uy, attach: ex === bx ? 'l' : 'r', B };
    }
    placed.push(best.B); return { ax: an[0], ay: an[1], bx: best.bx, uy: best.uy, attach: best.attach, title, sub };
  };
  return place;
}

export { placeStack } from './stack.js';
