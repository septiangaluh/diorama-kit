// Layout 'stack' untuk explode BERLAPIS: label bergantian kiri/kanan sejajar tinggi tiap lapis, garis pendek (satu tekukan) dari sudut terluar lapis,
// tanpa memotong lapis lain atau garis label lain. Urutan label = urutan lapis dari atas ke bawah.
// items: [{ key, poly (hull layar lapis, dari explain.hulls()), title, sub }]. Hasil: { key: { ax, ay, bx, uy, attach, via, title, sub } } siap untuk HD.label.
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segHits = (a, b, poly, n) => { let k = 0; for (let i = 1; i < n; i++) if (inPoly([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], poly)) k++; return k; };
const segX = (p, q, r, s) => { const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (!d) return false; const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d; return t > 0 && t < 1 && u > 0 && u < 1; };
export function placeStack(items, { xMin = 54, xMax = 1026, yMin = 450, yMax = 1430, gap = 16, step = 18, elbow = 26, scale = 1, ptrMid = false } = {}) {
  const polys = items.map(i => i.poly), cy = p => p.reduce((s, q) => s + q[1], 0) / p.length, order = items.map((it, i) => ({ it, i })).sort((a, b) => cy(a.it.poly) - cy(b.it.poly)), placed = [], out = {}, segs = [];
  order.forEach(({ it, i }, k) => {
    const w = (it.w ?? (Math.max(it.title.length * 29.4, it.sub.length * 13.5) + 10)) * scale, hh = 112 * scale, pdy = ptrMid ? 8 - hh / 2 : 0; let best = null; const sc = {};
    for (const side of k % 2 ? ['l', 'r'] : ['r', 'l']) {
      const v = it.poly.reduce((m, q) => (side === 'l' ? q[0] < m[0] : q[0] > m[0]) ? q : m), e = [v[0] + (side === 'l' ? -elbow : elbow), v[1]];
      for (let uy = Math.max(yMin, v[1] - 300); uy <= Math.min(yMax, v[1] + 300); uy += step) {
        const far = side === 'l' ? xMin : xMax - w, near = side === 'l' ? Math.max(xMin, e[0] - w - gap) : Math.min(xMax - w, e[0] + gap);
        for (let bx = Math.min(far, near); bx <= Math.max(far, near); bx += 54) {
          const B = [bx, uy - hh, bx + w, uy + 8], at = [side === 'l' ? bx + w : bx, uy + pdy]; let c = Math.abs(uy - v[1]) * .6 + Math.hypot(at[0] - e[0], at[1] - e[1]) * .25 + (side === (k % 2 ? 'l' : 'r') ? 0 : 40);
          for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 5; gy++) { const P = [B[0] + (B[2] - B[0]) * (gx + .5) / 6, B[1] + (B[3] - B[1]) * (gy + .5) / 5]; for (const pl of polys) if (inPoly(P, pl)) { c += 250; break; } }
          polys.forEach((pl, j) => { if (j !== i) c += (segHits(v, e, pl, 10) + segHits(e, at, pl, 24)) * 500; });
          for (const p of placed) c += Math.max(0, Math.min(B[2], p[2]) - Math.max(B[0], p[0])) * Math.max(0, Math.min(B[3], p[3]) - Math.max(B[1], p[1])) * 2;
          for (const sg of segs) if (segX(v, e, [sg[0], sg[1]], [sg[2], sg[3]]) || segX(e, at, [sg[0], sg[1]], [sg[2], sg[3]])) c += 3000;
          sc[side] = Math.min(sc[side] ?? 1e9, c); if (!best || c < best.c) best = { c, bx, uy, side, v, e, at, B };
        }
      }
    }
    placed.push(best.B); segs.push([best.v[0], best.v[1], best.e[0], best.e[1]], [best.e[0], best.e[1], best.at[0], best.at[1]]);
    out[it.key] = { ax: best.v[0], ay: best.v[1], bx: best.bx, uy: best.uy, attach: best.side === 'l' ? 'r' : 'l', via: best.e, ptrY: best.at[1], title: it.title, sub: it.sub, scale, costs: sc };
  });
  return out;
}
