function drawAnatomy(cv) {
  const CW = cv.width, CH = cv.height, x = cv.getContext('2d');
  const X = u => u / BL * CW, Y = y => (YMAX - y) / (YMAX - YMIN) * CH, sx = CW / BL, sy = CH / (YMAX - YMIN);
  const outline = () => { x.beginPath(); for (let i = 0; i <= 200; i++) { const u = BL * i / 200; i ? x.lineTo(X(u), Y(top(u))) : x.moveTo(X(u), Y(top(u))); } for (let i = 200; i >= 0; i--) { const u = BL * i / 200; x.lineTo(X(u), Y(-bot(u))); } x.closePath(); };
  const dp = u => top(u) + bot(u), ys = u => -bot(u) + .6 * dp(u), yl = u => -bot(u) + .42 * dp(u);      // tulang belakang, gurat sisi
  const ell = (u, y, ru, ry, rot = 0) => { x.beginPath(); x.ellipse(X(u), Y(y), ru * sx, ry * sy, rot, 0, 7); };
  x.clearRect(0, 0, CW, CH); x.save(); outline(); x.clip(); x.lineCap = 'round'; x.lineJoin = 'round';
  const gr = x.createLinearGradient(0, Y(YMAX * .95), 0, Y(0)); gr.addColorStop(0, '#e67a35'); gr.addColorStop(.55, '#ee8a48'); gr.addColorStop(1, '#f49f5e'); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
  // otot: garis W tipis
  x.strokeStyle = 'rgba(255,221,180,.27)'; x.lineWidth = 4;
  for (let u = .25; u < .78; u += .026) { x.beginPath(); x.moveTo(X(u + .012), Y(top(u) * .97)); x.lineTo(X(u - .004), Y(ys(u) + .01)); x.lineTo(X(u + .01), Y(ys(u) - .02)); x.lineTo(X(u - .006), Y(-bot(u) + dp(u) * .06)); x.stroke(); }
  // usus: gulungan pucat
  const gut = () => { x.beginPath(); for (let k = 0; k <= 160; k++) { const f = k / 160, u = .27 + .4 * f, y = -bot(u) + dp(u) * (.2 + .045 * Math.sin(f * 16) - .02 * Math.sin(f * 3)); k ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y)); } };
  x.strokeStyle = '#d9967a'; x.lineWidth = 34; gut(); x.stroke(); x.strokeStyle = '#f7d2bd'; x.lineWidth = 24; gut(); x.stroke(); x.strokeStyle = '#fff0e6'; x.lineWidth = 7; x.save(); x.translate(0, -6); gut(); x.stroke(); x.restore();
  // gelembung renang 2 ruang: krem kekuningan + glow
  const bl = (u, y, ru, ry) => { x.save(); x.shadowColor = 'rgba(255,240,190,.9)'; x.shadowBlur = 36; ell(u, y, ru, ry); x.fillStyle = '#f6e3b5'; x.fill(); x.restore(); const g2 = x.createRadialGradient(X(u) - ru * sx * .3, Y(y) - ry * sy * .35, 4, X(u), Y(y), ru * sx); g2.addColorStop(0, 'rgba(255,255,245,.85)'); g2.addColorStop(1, 'rgba(255,255,245,0)'); ell(u, y, ru, ry); x.fillStyle = g2; x.fill(); ell(u, y, ru, ry); x.lineWidth = 6; x.strokeStyle = '#c9a766'; x.stroke(); };
  bl(.4, ys(.4) - .075, .082, .055); bl(.545, ys(.545) - .06, .066, .045);
  x.strokeStyle = '#c9a766'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(.478), Y(ys(.478) - .072)); x.lineTo(X(.485), Y(ys(.485) - .07)); x.stroke();
  // rusuk: 20 tipis, putih dengan tepi oranye tua
  for (const pass of [0, 1]) { x.strokeStyle = pass ? '#fff6e8' : '#b5561c'; x.lineWidth = pass ? 5 : 10; for (let i = 0; i < 20; i++) { const u = .26 + i * .0148, y0 = ys(u) - .012; x.beginPath(); x.moveTo(X(u), Y(y0)); x.quadraticCurveTo(X(u + .03), Y(y0 - .06), X(u + .045 + .01 * Math.sin(i / 20 * 3)), Y(Math.max(-bot(u) + .03, y0 - .17))); x.stroke(); } }
  // duri saraf (atas) dan duri hemal (bawah, ekor)
  x.strokeStyle = '#fff6e8'; x.lineWidth = 5; for (let i = 0; i < 38; i++) { const u = .23 + .55 * i / 38, k = 1 - .5 * (u - .23) / .55; x.beginPath(); x.moveTo(X(u), Y(ys(u))); x.lineTo(X(u + .022), Y(Math.min(top(u) - .02, ys(u) + .12 * k))); x.stroke(); if (u > .55) { x.beginPath(); x.moveTo(X(u), Y(ys(u))); x.lineTo(X(u + .022), Y(Math.max(-bot(u) + .02, ys(u) - .1 * k))); x.stroke(); } }
  // tulang belakang: ruas putih + inti biru bercahaya
  x.strokeStyle = 'rgba(190,235,255,.55)'; x.lineWidth = 34; x.beginPath(); for (let k = 0; k <= 100; k++) { const u = .2 + .58 * k / 100; k ? x.lineTo(X(u), Y(ys(u))) : x.moveTo(X(u), Y(ys(u))); } x.stroke();
  for (let i = 0; i < 40; i++) { const u = .2 + .58 * i / 40, k = 1 - .5 * (u - .2) / .58, w = .0125 * sx * k, h = .038 * sy * k; x.fillStyle = '#fff8ee'; x.strokeStyle = 'rgba(176,96,48,.65)'; x.lineWidth = 2; x.beginPath(); x.roundRect(X(u) - w * .5, Y(ys(u)) - h * .5, w, h, h * .3); x.fill(); x.stroke(); x.save(); x.shadowColor = '#7fd3ff'; x.shadowBlur = 12; x.fillStyle = '#9fe0ff'; x.beginPath(); x.arc(X(u) + w * .05, Y(ys(u)), Math.max(4, h * .17), 0, 7); x.fill(); x.restore(); }
  // kepala: tengkorak, otak, mata, insang berlapis, jantung
  x.fillStyle = '#fff1dc'; x.strokeStyle = 'rgba(176,96,48,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X(.012), Y(cyU(.012) + .01)); x.quadraticCurveTo(X(.07), Y(top(.08) * .93), X(.21), Y(top(.21) * .9)); x.lineTo(X(.21), Y(ys(.21) + .0)); x.quadraticCurveTo(X(.1), Y(ys(.1) + .005), X(.012), Y(cyU(.012) - .02)); x.closePath(); x.fill(); x.stroke();
  ell(.145, ys(.145) + .075, .036, .03, -.1); x.fillStyle = '#f2a8b8'; x.fill(); x.strokeStyle = '#c9788a'; x.lineWidth = 3; x.stroke();
  const gill = (u, a, c1, c2) => { x.save(); x.translate(X(u), Y(ys(u) - .085)); x.rotate(a); x.beginPath(); x.ellipse(0, 0, .014 * sx, .075 * sy, 0, 0, 7); x.fillStyle = c1; x.fill(); x.strokeStyle = c2; x.lineWidth = 4; x.stroke(); x.restore(); };
  [['#f8b9c4', '#d9677a'], ['#f3a0ac', '#cf5a6c'], ['#ee8e9d', '#c44d61'], ['#e97d8e', '#b84257']].forEach((c, i) => gill(.2 + i * .0185, .18, c[0], c[1]));
  ell(.275, -bot(.275) + .06, .018, .024); x.fillStyle = '#d23b35'; x.fill(); x.strokeStyle = '#8f261f'; x.lineWidth = 4; x.stroke();
  const eu = .075, ey = cyU(eu) + ryU(eu) * .28; x.beginPath(); x.arc(X(eu), Y(ey), .021 * sx, 0, 7); x.fillStyle = '#e8b04a'; x.fill(); x.beginPath(); x.arc(X(eu), Y(ey), .014 * sx, 0, 7); x.fillStyle = '#0f1820'; x.fill(); x.beginPath(); x.arc(X(eu) - 7, Y(ey) - 9, 6, 0, 7); x.fillStyle = '#fff'; x.fill();
  // tulang Weber (4 ruas kecil) di depan gelembung renang
  x.strokeStyle = '#8fd6f0'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(.215), Y(ys(.215) - .035)); x.lineTo(X(.31), Y(ys(.31) - .06)); x.stroke();
  for (let i = 0; i < 4; i++) { const u = .225 + i * .024; x.beginPath(); x.arc(X(u), Y(ys(u) - .037 - i * .0085), 15 - i, 0, 7); x.fillStyle = '#eaf8ff'; x.fill(); x.strokeStyle = '#5fb5d6'; x.lineWidth = 3; x.stroke(); }
  // gurat sisi: titik biru muda
  for (let u = .22; u < .79; u += .0072) { const y = yl(u) + .004 * Math.sin(u * 30); x.beginPath(); x.arc(X(u), Y(y), 6, 0, 7); x.fillStyle = '#6fdcff'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(); }
  x.restore();
  outline(); x.lineWidth = 24; x.strokeStyle = '#cf6f2f'; x.stroke(); outline(); x.lineWidth = 7; x.strokeStyle = 'rgba(255,214,170,.75)'; x.save(); x.translate(0, 9); x.stroke(); x.restore();
}
