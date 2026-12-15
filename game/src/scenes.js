// Procedural scene art for Pasar Malam Twins. Every scene is drawn twice:
// variant 0 (left picture) and variant 1 (right picture). The eight listed
// differences per scene are the only places the two variants disagree, and
// each difference carries the click target (x, y, r in 600x360 panel space)
// plus the label shown when a player finds it.

export const PANEL_W = 600;
export const PANEL_H = 360;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
}

function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function line(c, x0, y0, x1, y1, stroke, w = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

function text(c, str, x, y, font, fill, align = 'center') {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function stars(c, seed, n, ymax, col = 'rgba(255,244,214,0.85)') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * PANEL_W, y = r() * ymax, s = 0.8 + r() * 1.7;
    circle(c, x, y, s, col);
  }
}

function grain(c, seed, n = 260) {
  const r = rng(seed);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < n; i++) c.fillRect(r() * PANEL_W, r() * PANEL_H, 1.6, 1.6);
}

function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

function cat(c, x, y, s, col) {
  ellipse(c, x, y, 16 * s, 9 * s, col);                 // body
  circle(c, x + 15 * s, y - 7 * s, 8 * s, col);         // head
  poly(c, [[x + 9 * s, y - 13 * s], [x + 12 * s, y - 21 * s], [x + 15 * s, y - 13 * s]], col);
  poly(c, [[x + 16 * s, y - 14 * s], [x + 20 * s, y - 21 * s], [x + 22 * s, y - 12 * s]], col);
  c.beginPath();                                        // tail
  c.moveTo(x - 15 * s, y - 2 * s);
  c.quadraticCurveTo(x - 30 * s, y - 16 * s, x - 24 * s, y - 26 * s);
  c.strokeStyle = col; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  circle(c, x + 18 * s, y - 8 * s, 1.4 * s, '#ffd166'); // eye
}

function bird(c, x, y, s, col) {
  c.beginPath();
  c.moveTo(x - 11 * s, y);
  c.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}

function lantern(c, x, y, s, col, glowCol) {
  glow(c, x, y, 26 * s, glowCol);
  ellipse(c, x, y, 11 * s, 14 * s, col);
  c.strokeStyle = 'rgba(90,30,20,0.55)'; c.lineWidth = 1.2;
  for (const dx of [-7, -3.5, 0, 3.5, 7]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 1, 14 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - 5 * s, y - 17 * s, 10 * s, 4 * s, '#7a3b1e');
  rect(c, x - 5 * s, y + 13 * s, 10 * s, 4 * s, '#7a3b1e');
  line(c, x, y + 17 * s, x, y + 26 * s, '#e8b34b', 2);
}

function stringLights(c, x0, y0, x1, y1, sag, n, skipIndex = -1) {
  const cols = ['#ffd166', '#ff8fa3', '#7bf1d3', '#f9f871', '#ffa26b'];
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  c.strokeStyle = 'rgba(30,20,50,0.8)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    glow(c, x, y + 7, 13, 'rgba(255,209,102,0.35)');
    line(c, x, y, x, y + 4, '#2a1c40', 2);
    circle(c, x, y + 8, 4.2, cols[i % cols.length]);
  }
}

// ---------------------------------------------------------------- scene 1
function drawPasarMalam(c, v) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 0, 0, PANEL_H, [[0, '#2b1b54'], [0.45, '#6d2a6e'], [0.75, '#c94f6d'], [1, '#f2a65a']]));
  stars(c, 11, 70, 150);
  // moon: full on the left, crescent on the right  (difference 1)
  glow(c, 528, 52, 46, 'rgba(255,240,200,0.4)');
  circle(c, 528, 52, 24, '#fff3cf');
  if (v === 1) circle(c, 540, 44, 21, '#3a2266');
  circle(c, 520, 46, 4, 'rgba(220,190,140,0.6)');
  circle(c, 536, 62, 3, 'rgba(220,190,140,0.5)');
  // distant rooftops
  c.fillStyle = '#3d2566';
  const r = rng(7);
  for (let x = -10; x < PANEL_W; x += 46) {
    const h = 34 + r() * 30;
    poly(c, [[x, 252], [x + 23, 252 - h], [x + 46, 252]], '#3d2566');
    rect(c, x + 4, 252, 38, 20, '#3d2566');
  }
  // ferris wheel
  const fx = 128, fy = 148, fr = 96;
  line(c, fx, fy, fx - 58, 300, '#241543', 9);
  line(c, fx, fy, fx + 58, 300, '#241543', 9);
  c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2);
  c.strokeStyle = '#ffd9a0'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(fx, fy, fr - 26, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,217,160,0.55)'; c.lineWidth = 3; c.stroke();
  const cabinCols = ['#ff5d73', '#ffb84d', '#4ecdc4', '#a78bfa', '#ff8fa3', '#7bf1d3', '#f9f871', '#ffa26b'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const x = fx + Math.cos(a) * fr, y = fy + Math.sin(a) * fr;
    line(c, fx, fy, x, y, 'rgba(255,217,160,0.7)', 2.5);
    // top cabin changes colour  (difference 2)
    const col = (i === 6 && v === 1) ? '#3ec6e0' : cabinCols[i];
    rrect(c, x - 15, y - 4, 30, 24, 7, col);
    rrect(c, x - 10, y + 1, 20, 10, 4, 'rgba(255,255,240,0.85)');
    poly(c, [[x - 17, y - 4], [x, y - 16], [x + 17, y - 4]], '#5b2a6e');
  }
  circle(c, fx, fy, 13, '#ffd166');
  circle(c, fx, fy, 7, '#c94f6d');
  // string lights; one bulb missing on the right  (difference 3)
  stringLights(c, 236, 66, 592, 44, 44, 11, v === 1 ? 5 : -1);
  stringLights(c, 8, 40, 250, 84, 36, 8);
  // ground
  rect(c, 0, 292, PANEL_W, 68, grad(c, 0, 292, 0, 360, [[0, '#4a2a52'], [1, '#2a1838']]));
  ellipse(c, 300, 330, 330, 26, 'rgba(255,180,100,0.14)');
  // stalls
  const stall = (x, awningA, awningB, sign, signCol) => {
    rect(c, x, 226, 128, 74, '#6b3a4a');
    rect(c, x + 6, 240, 116, 40, '#3c2038');
    for (let i = 0; i < 6; i++) {
      const col = i % 2 ? awningB : awningA;
      poly(c, [[x - 8 + i * 24, 226], [x + 4 + i * 24, 196], [x + 16 + i * 24, 196], [x + 16 + i * 24, 226]], col);
    }
    rect(c, x - 8, 222, 144, 7, 'rgba(0,0,0,0.25)');
    rrect(c, x + 18, 202, 92, 22, 6, '#2a1838');
    text(c, sign, x + 64, 214, 'bold 15px system-ui, sans-serif', signCol);
    // jars on the counter
    const jr = rng(x);
    for (let i = 0; i < 6; i++) {
      const jx = x + 14 + i * 19, jh = 14 + jr() * 12;
      rrect(c, jx, 282 - jh, 13, jh, 4, ['#ffb84d', '#ff8fa3', '#7bf1d3', '#f9f871'][i % 4]);
    }
    rect(c, x - 4, 282, 136, 8, '#8a5a3b');
  };
  stall(252, '#ff5d73', '#fff1d6', 'SATE', '#ffd166');
  // right stall awning stripes swap colour  (difference 4)
  stall(428, v === 1 ? '#4ecdc4' : '#a78bfa', '#fff1d6', 'KOPI', '#7bf1d3');
  // lanterns; an extra one hangs on the right picture  (difference 5)
  lantern(c, 238, 150, 1, '#ff8fa3', 'rgba(255,143,163,0.35)');
  lantern(c, 404, 132, 0.85, '#ffd166', 'rgba(255,209,102,0.35)');
  if (v === 1) lantern(c, 566, 168, 0.9, '#7bf1d3', 'rgba(123,241,211,0.35)');
  // balloon seller silhouette with balloons; one balloon changes  (difference 6)
  const bx = 44, by = 318;
  circle(c, bx, by - 34, 9, '#1e1233');
  poly(c, [[bx - 10, by], [bx - 6, by - 26], [bx + 8, by - 26], [bx + 12, by]], '#1e1233');
  const balloons = [[-26, -96, '#ff5d73'], [2, -112, '#ffd166'], [28, -94, v === 1 ? '#4ecdc4' : '#a78bfa'], [-8, -82, '#7bf1d3']];
  for (const [dx, dy, col] of balloons) {
    line(c, bx + 8, by - 22, bx + dx, by + dy + 16, 'rgba(20,12,40,0.8)', 1.4);
    ellipse(c, bx + dx, by + dy, 15, 18, col);
    ellipse(c, bx + dx - 5, by + dy - 6, 4, 7, 'rgba(255,255,255,0.55)');
  }
  // cat on the SATE stall roof, only on the left  (difference 7)
  if (v === 0) cat(c, 330, 192, 0.8, '#1e1233');
  // crowd silhouettes
  const cr = rng(23);
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 52 + cr() * 18, s = 0.8 + cr() * 0.45;
    circle(c, x, 322 - 26 * s, 8 * s, '#241543');
    poly(c, [[x - 10 * s, 356], [x - 7 * s, 322 - 18 * s], [x + 7 * s, 322 - 18 * s], [x + 10 * s, 356]], '#241543');
  }
  // bunting flag colour flip  (difference 8)
  for (let i = 0; i < 7; i++) {
    const x = 262 + i * 24;
    const col = (i === 3 && v === 1) ? '#ffd166' : ['#ff5d73', '#4ecdc4', '#ffb84d'][i % 3];
    poly(c, [[x, 238], [x + 18, 238], [x + 9, 254]], col);
  }
  grain(c, 101);
}

// ---------------------------------------------------------------- scene 2
function drawHarbor(c, v) {
  rect(c, 0, 0, PANEL_W, 216, grad(c, 0, 0, 0, 216, [[0, '#8ec9e8'], [0.55, '#cdeef2'], [1, '#ffe8c2']]));
  // sun grows on the right  (difference 1)
  glow(c, 96, 66, 74, 'rgba(255,214,120,0.55)');
  circle(c, 96, 66, v === 1 ? 40 : 30, '#ffd166');
  circle(c, 96, 66, v === 1 ? 32 : 24, '#ffe29a');
  // clouds
  const cloud = (x, y, s, col) => {
    ellipse(c, x, y, 42 * s, 15 * s, col);
    ellipse(c, x - 26 * s, y + 5 * s, 28 * s, 12 * s, col);
    ellipse(c, x + 28 * s, y + 5 * s, 30 * s, 12 * s, col);
    ellipse(c, x + 2 * s, y - 10 * s, 26 * s, 14 * s, col);
  };
  cloud(268, 52, 1, 'rgba(255,255,255,0.92)');
  cloud(452, 84, 0.75, 'rgba(255,255,255,0.8)');
  cloud(150, 118, 0.6, 'rgba(255,255,255,0.65)');
  // gulls; one is missing on the right  (difference 2)
  bird(c, 330, 96, 1, '#33566b');
  bird(c, 378, 74, 0.8, '#33566b');
  if (v === 0) bird(c, 300, 128, 0.9, '#33566b');
  bird(c, 520, 52, 0.85, '#33566b');
  // headland + lighthouse; its middle stripe changes  (difference 3)
  poly(c, [[470, 216], [520, 168], [600, 178], [600, 216]], '#5d8a6a');
  poly(c, [[470, 216], [520, 168], [548, 176], [520, 216]], '#4c7557');
  const lx = 540;
  poly(c, [[lx - 17, 196], [lx - 12, 96], [lx + 12, 96], [lx + 17, 196]], '#f7f3e8');
  poly(c, [[lx - 15.4, 168], [lx - 14, 140], [lx + 14, 140], [lx + 15.4, 168]], '#e4572e');
  poly(c, [[lx - 13.4, 122], [lx - 12.6, 104], [lx + 12.6, 104], [lx + 13.4, 122]], v === 1 ? '#2a9d8f' : '#e4572e');
  rect(c, lx - 14, 84, 28, 14, '#33566b');
  rrect(c, lx - 9, 66, 18, 18, 3, '#ffd166');
  poly(c, [[lx - 14, 66], [lx, 50], [lx + 14, 66]], '#33566b');
  glow(c, lx, 75, 30, 'rgba(255,209,102,0.45)');
  rrect(c, lx - 5, 176, 10, 20, 4, '#33566b');
  // sea
  rect(c, 0, 216, PANEL_W, 144, grad(c, 0, 216, 0, 360, [[0, '#3fa7c4'], [0.5, '#2a7fa5'], [1, '#1d5f82']]));
  const wr = rng(31);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = wr() * 580, y = 224 + wr() * 126, w = 12 + wr() * 30;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke();
  }
  // sun path sparkle
  const sr = rng(41);
  for (let i = 0; i < 26; i++) {
    const y = 222 + sr() * 120, x = 96 + (sr() - 0.5) * (30 + (y - 216) * 0.7);
    line(c, x - 7, y, x + 7, y, 'rgba(255,226,154,0.75)', 2.4);
  }
  // big boat; sail colour changes  (difference 4)
  const boat = (x, y, s, hull, sail) => {
    poly(c, [[x - 52 * s, y], [x + 52 * s, y], [x + 36 * s, y + 24 * s], [x - 34 * s, y + 24 * s]], hull);
    rect(c, x - 52 * s, y - 5 * s, 104 * s, 7 * s, '#7a4a2b');
    line(c, x, y - 4 * s, x, y - 92 * s, '#5b3a22', 4 * s);
    poly(c, [[x + 4 * s, y - 90 * s], [x + 4 * s, y - 12 * s], [x + 44 * s, y - 12 * s]], sail);
    poly(c, [[x - 4 * s, y - 82 * s], [x - 4 * s, y - 12 * s], [x - 36 * s, y - 12 * s]], '#fff6e3');
    ellipse(c, x, y + 30 * s, 46 * s, 6 * s, 'rgba(255,255,255,0.3)');
  };
  boat(212, 262, 1, '#c94f4f', v === 1 ? '#ffb84d' : '#f7f3e8');
  boat(408, 238, 0.62, '#2a6f97', '#fff6e3');
  boat(70, 300, 0.8, '#e9c46a', '#fff6e3');
  // flag on the big boat flips colour  (difference 5)
  poly(c, [[212, 170], [236, 176], [212, 184]], v === 1 ? '#2a9d8f' : '#e4572e');
  // buoy present only on the left  (difference 6)
  if (v === 0) {
    poly(c, [[330, 318], [346, 318], [342, 296], [334, 296]], '#e4572e');
    rect(c, 332, 304, 12, 5, '#fff6e3');
    circle(c, 338, 292, 4, '#ffd166');
    ellipse(c, 338, 322, 16, 4, 'rgba(255,255,255,0.35)');
  }
  // dock with crates; one crate stack grows  (difference 7)
  rect(c, 430, 306, 170, 12, '#8a5a3b');
  for (let i = 0; i < 5; i++) rect(c, 442 + i * 34, 318, 9, 34, '#6e452a');
  const crate = (x, y, col) => {
    rrect(c, x, y, 34, 30, 3, col);
    c.strokeStyle = 'rgba(70,40,18,0.6)'; c.lineWidth = 2;
    c.strokeRect(x + 3, y + 3, 28, 24);
    line(c, x + 3, y + 3, x + 31, y + 27, 'rgba(70,40,18,0.45)', 2);
  };
  crate(448, 276, '#c98d54'); crate(486, 276, '#b57a44'); crate(467, 246, '#d9a05f');
  if (v === 1) crate(524, 276, '#c98d54');
  // barrels + rope
  ellipse(c, 438, 292, 13, 16, '#7a4a2b');
  ellipse(c, 438, 278, 13, 5, '#96603a');
  c.beginPath(); c.arc(438, 300, 10, 0, Math.PI * 2);
  c.strokeStyle = '#e8d8ae'; c.lineWidth = 4; c.stroke();
  // pelican on a dock post; a fish appears in its beak  (difference 8)
  rect(c, 560, 282, 10, 30, '#6e452a');
  ellipse(c, 562, 262, 27, 17, '#f7f3e8');
  poly(c, [[540, 256], [566, 246], [584, 262], [560, 274]], '#dfe9ee');
  c.beginPath(); c.moveTo(582, 254);
  c.quadraticCurveTo(596, 238, 588, 224);
  c.strokeStyle = '#f7f3e8'; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  circle(c, 588, 222, 10, '#f7f3e8');
  poly(c, [[594, 218], [560, 232], [592, 230]], '#f2a65a');
  circle(c, 590, 220, 2.2, '#22335e');
  line(c, 556, 278, 556, 288, '#f2a65a', 3.4);
  line(c, 570, 278, 570, 288, '#f2a65a', 3.4);
  if (v === 1) {
    ellipse(c, 568, 238, 13, 6, '#2a9d8f');
    poly(c, [[579, 238], [590, 232], [590, 244]], '#2a9d8f');
    circle(c, 560, 237, 1.8, '#ffffff');
  }
  grain(c, 202, 160);
}

// ---------------------------------------------------------------- scene 3
function drawVolcanoVillage(c, v) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 0, 0, PANEL_H, [[0, '#aee3f5'], [0.5, '#e8f7e9'], [1, '#fdf3d8']]));
  glow(c, 536, 54, 60, 'rgba(255,224,140,0.6)');
  circle(c, 536, 54, 27, '#ffd166');
  const cloud = (x, y, s) => {
    ellipse(c, x, y, 40 * s, 14 * s, 'rgba(255,255,255,0.9)');
    ellipse(c, x + 26 * s, y + 4 * s, 27 * s, 11 * s, 'rgba(255,255,255,0.9)');
    ellipse(c, x - 4 * s, y - 10 * s, 24 * s, 13 * s, 'rgba(255,255,255,0.9)');
  };
  cloud(96, 48, 0.9); cloud(420, 96, 0.65);
  // volcano with smoke; one puff missing on the right  (difference 1)
  poly(c, [[150, 252], [300, 84], [450, 252]], grad(c, 0, 84, 0, 252, [[0, '#7d8aa0'], [0.4, '#5d7a68'], [1, '#47755a']]));
  poly(c, [[300, 84], [450, 252], [356, 252]], 'rgba(0,0,0,0.13)');
  poly(c, [[272, 118], [300, 84], [328, 118], [314, 108], [300, 122], [286, 108]], '#f4f7f5');
  poly(c, [[296, 96], [304, 96], [310, 140], [302, 132], [294, 142]], 'rgba(228,87,46,0.75)');
  const puff = (x, y, s, a) => { ellipse(c, x, y, 22 * s, 13 * s, `rgba(255,255,255,${a})`); ellipse(c, x + 14 * s, y + 3 * s, 15 * s, 10 * s, `rgba(255,255,255,${a})`); };
  puff(300, 66, 1, 0.95);
  if (v === 0) puff(332, 46, 0.85, 0.8);
  puff(364, 30, 0.7, 0.6);
  // kite colour changes  (difference 2)
  const kx = 116, ky = 118;
  poly(c, [[kx, ky - 26], [kx + 20, ky], [kx, ky + 30], [kx - 20, ky]], v === 1 ? '#2a9d8f' : '#e4572e');
  poly(c, [[kx, ky - 26], [kx + 20, ky], [kx, ky]], 'rgba(255,255,255,0.35)');
  c.beginPath(); c.moveTo(kx, ky + 30);
  c.quadraticCurveTo(kx - 26, ky + 66, kx - 6, ky + 104);
  c.strokeStyle = 'rgba(60,60,90,0.7)'; c.lineWidth = 1.6; c.stroke();
  for (let i = 0; i < 4; i++) {
    const t = i / 4, x = kx - 20 * Math.sin(t * 2.4), y = ky + 40 + i * 17;
    poly(c, [[x - 7, y], [x + 7, y], [x, y + 9]], ['#ffd166', '#ff8fa3', '#4ecdc4', '#a78bfa'][i]);
  }
  // birds; an extra bird on the right  (difference 3)
  bird(c, 470, 140, 0.9, '#33566b');
  bird(c, 512, 118, 0.75, '#33566b');
  if (v === 1) bird(c, 442, 166, 0.8, '#33566b');
  // rice terraces
  const terraceCols = ['#8fd07a', '#6fbc62', '#57a64f', '#8fd07a', '#6fbc62'];
  for (let i = 0; i < 5; i++) {
    const y = 252 + i * 22;
    c.beginPath();
    c.moveTo(0, y + 10);
    c.bezierCurveTo(160, y - 8, 330, y + 16, 600, y - 2);
    c.lineTo(600, y + 24); c.lineTo(0, y + 24); c.closePath();
    // one terrace band turns golden on the right  (difference 4)
    c.fillStyle = (i === 2 && v === 1) ? '#e9c46a' : terraceCols[i];
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, y + 10);
    c.bezierCurveTo(160, y - 8, 330, y + 16, 600, y - 2); c.stroke();
  }
  // river
  c.beginPath();
  c.moveTo(306, 252);
  c.bezierCurveTo(280, 292, 340, 316, 318, 360);
  c.lineTo(356, 360);
  c.bezierCurveTo(372, 314, 322, 288, 338, 252);
  c.closePath();
  c.fillStyle = 'rgba(120,205,230,0.85)'; c.fill();
  // houses; one roof colour changes  (difference 5), one window lights up (6)
  const house = (x, y, s, roof, litWindow) => {
    rect(c, x, y, 62 * s, 40 * s, '#fff3dd');
    poly(c, [[x - 8 * s, y], [x + 31 * s, y - 28 * s], [x + 70 * s, y]], roof);
    rect(c, x + 24 * s, y + 16 * s, 14 * s, 24 * s, '#7a4a2b');
    rrect(c, x + 6 * s, y + 10 * s, 13 * s, 13 * s, 2, litWindow ? '#ffd166' : '#9fc9dd');
    rrect(c, x + 44 * s, y + 10 * s, 13 * s, 13 * s, 2, '#9fc9dd');
  };
  house(58, 238, 1, v === 1 ? '#2a9d8f' : '#c94f4f', false);
  house(452, 232, 1.08, '#e07a3f', v === 1);
  house(196, 262, 0.8, '#a85b8a', false);
  // palm trees; coconut count changes  (difference 7)
  const palm = (x, y, s, coconuts) => {
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + 8 * s, y - 52 * s, x + 22 * s, y - 84 * s);
    c.strokeStyle = '#7a5a3b'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
    const tx = x + 22 * s, ty = y - 84 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 40 * s, ty - Math.sin(a) * 30 * s - 8 * s,
        tx + Math.cos(a) * 58 * s, ty - Math.sin(a) * 26 * s + 18 * s);
      c.strokeStyle = '#3e9e57'; c.lineWidth = 5 * s; c.stroke();
    }
    for (let i = 0; i < coconuts; i++) circle(c, tx - 6 * s + i * 9 * s, ty + 7 * s, 5 * s, '#6e8b3d');
  };
  palm(150, 300, 1, v === 1 ? 2 : 4);
  palm(540, 316, 0.85, 3);
  palm(36, 330, 0.7, 3);
  // water buffalo silhouette; scarf appears on the right  (difference 8)
  const bx = 398, by = 326;
  ellipse(c, bx, by, 34, 17, '#5b4a68');
  ellipse(c, bx + 38, by - 8, 15, 11, '#5b4a68');
  c.beginPath(); c.arc(bx + 34, by - 20, 13, Math.PI * 0.9, Math.PI * 1.9);
  c.strokeStyle = '#e8dcc0'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(bx + 48, by - 20, 13, Math.PI * 1.1, Math.PI * 2.05);
  c.strokeStyle = '#e8dcc0'; c.lineWidth = 4; c.stroke();
  for (const dx of [-24, -10, 16, 28]) rect(c, bx + dx, by + 10, 7, 20, '#4a3a56');
  line(c, bx - 34, by - 6, bx - 44, by + 16, '#4a3a56', 4);
  circle(c, bx + 44, by - 10, 2.4, '#fff');
  if (v === 1) { poly(c, [[bx + 24, by - 16], [bx + 40, by - 14], [bx + 34, by + 4], [bx + 26, by + 2]], '#e4572e'); }
  // farmer with hat
  const px = 250, py = 330;
  circle(c, px, py - 30, 8, '#8a5a3b');
  ellipse(c, px, py - 37, 15, 4.4, '#e9c46a');
  poly(c, [[px - 8, py + 16], [px - 5, py - 27], [px + 7, py - 27], [px + 10, py + 16]], '#2a9d8f');
  line(c, px + 6, py - 20, px + 26, py + 8, '#7a4a2b', 3.4);
  grain(c, 303, 140);
}

// ---------------------------------------------------------------- scene 4
function drawStation(c, v) {
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 0, 0, PANEL_H, [[0, '#1d2a52'], [0.6, '#31457c'], [1, '#5a4a7a']]));
  stars(c, 55, 90, 170);
  glow(c, 70, 54, 44, 'rgba(255,240,200,0.35)');
  circle(c, 70, 54, 21, '#fff3cf');
  circle(c, 80, 47, 18, '#24335e');
  // station roof + sign; arrow direction flips  (difference 1)
  poly(c, [[30, 108], [300, 62], [570, 108], [570, 122], [30, 122]], '#16224a');
  rect(c, 30, 122, 540, 8, '#0f1836');
  rrect(c, 196, 76, 208, 34, 8, '#f7f3e8');
  text(c, 'STASIUN SENJA', 274, 94, 'bold 19px system-ui, sans-serif', '#22335e');
  if (v === 0) poly(c, [[368, 86], [392, 93], [368, 101]], '#e4572e');
  else poly(c, [[392, 86], [368, 93], [392, 101]], '#e4572e');
  // clock shows a different time  (difference 2)
  glow(c, 512, 92, 40, 'rgba(255,230,170,0.3)');
  circle(c, 512, 92, 27, '#f7f3e8');
  c.beginPath(); c.arc(512, 92, 27, 0, Math.PI * 2);
  c.strokeStyle = '#22335e'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    circle(c, 512 + Math.cos(a) * 21, 92 + Math.sin(a) * 21, 1.8, '#22335e');
  }
  const hourA = (v === 1 ? 9.2 : 6.2) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (v === 1 ? 5 : 0) / 60 * Math.PI * 2 - Math.PI / 2;
  line(c, 512, 92, 512 + Math.cos(hourA) * 13, 92 + Math.sin(hourA) * 13, '#22335e', 4);
  line(c, 512, 92, 512 + Math.cos(minA) * 19, 92 + Math.sin(minA) * 19, '#e4572e', 3);
  circle(c, 512, 92, 3.4, '#22335e');
  // platform lamps; the middle lamp is off on the right  (difference 3)
  const lamp = (x, on) => {
    line(c, x, 300, x, 196, '#101a3a', 6);
    if (on) glow(c, x, 186, 42, 'rgba(255,209,102,0.5)');
    circle(c, x, 186, 11, on ? '#ffd166' : '#5a6a92');
    poly(c, [[x - 16, 178], [x, 164], [x + 16, 178]], '#101a3a');
  };
  lamp(64, true); lamp(300, v === 0); lamp(548, true);
  // train
  const ty = 196;
  rrect(c, 96, ty, 408, 84, 16, grad(c, 0, ty, 0, ty + 84, [[0, '#2a9d8f'], [1, '#1f7a6e']]));
  // train stripe colour changes  (difference 4)
  rect(c, 96, ty + 58, 408, 12, v === 1 ? '#ffd166' : '#e4572e');
  rrect(c, 96, ty, 408, 16, 8, '#17685c');
  // windows with passengers; one passenger missing on the right  (difference 5)
  for (let i = 0; i < 6; i++) {
    const x = 116 + i * 64;
    rrect(c, x, ty + 24, 46, 30, 7, '#ffe9b8');
    if (!(i === 3 && v === 1)) {
      circle(c, x + 23, ty + 40, 9, ['#8a5a3b', '#c98d64', '#6e452a'][i % 3]);
      poly(c, [[x + 10, ty + 54], [x + 14, ty + 46], [x + 32, ty + 46], [x + 36, ty + 54]], ['#e4572e', '#4361ee', '#a85b8a', '#2a9d8f', '#e9c46a', '#c94f4f'][i]);
      if (i === 1) { ellipse(c, x + 23, ty + 32, 12, 4, '#e9c46a'); }
    }
  }
  // locomotive nose + headlight
  poly(c, [[504, ty + 84], [504, ty + 18], [544, ty + 40], [552, ty + 84]], '#17685c');
  glow(c, 540, ty + 58, 30, 'rgba(255,230,150,0.65)');
  circle(c, 540, ty + 58, 8, '#ffeeb0');
  // wheels + track
  for (const x of [140, 196, 300, 356, 452, 516]) {
    circle(c, x, ty + 92, 15, '#141c38');
    circle(c, x, ty + 92, 6, '#8fa3c8');
  }
  rect(c, 0, 306, PANEL_W, 8, '#8fa3c8');
  rect(c, 0, 322, PANEL_W, 6, '#6a7ea8');
  for (let x = 8; x < PANEL_W; x += 34) rect(c, x, 312, 20, 8, '#3a2c22');
  rect(c, 0, 330, PANEL_W, 30, '#232c52');
  // platform foreground strip
  rect(c, 0, 288, 96, 18, '#3d4a7a');
  rect(c, 504, 288, 96, 18, '#3d4a7a');
  // suitcases; one changes colour  (difference 6)
  const suitcase = (x, y, col) => {
    rrect(c, x, y, 42, 32, 6, col);
    rect(c, x + 17, y - 8, 9, 9, 'rgba(0,0,0,0)');
    c.beginPath(); c.roundRect(x + 14, y - 9, 14, 10, 4);
    c.strokeStyle = '#3a2c22'; c.lineWidth = 3.4; c.stroke();
    rect(c, x, y + 13, 42, 5, 'rgba(0,0,0,0.22)');
    rrect(c, x + 6, y + 5, 12, 8, 2, '#fff6e3');
  };
  suitcase(28, 252, v === 1 ? '#4361ee' : '#e4572e');
  suitcase(524, 252, '#a85b8a');
  // bench + waiting passenger with book; book colour changes  (difference 7)
  rect(c, 452, 268, 92, 8, '#7a4a2b');
  rect(c, 458, 276, 8, 22, '#5b3a22'); rect(c, 530, 276, 8, 22, '#5b3a22');
  rect(c, 452, 244, 92, 7, '#8a5a3b');
  const px = 486, py = 268;
  circle(c, px, py - 34, 10, '#c98d64');
  poly(c, [[px - 11, py - 40], [px, py - 52], [px + 12, py - 40], [px + 8, py - 30], [px - 8, py - 30]], '#2b2b3a');
  poly(c, [[px - 10, py], [px - 7, py - 25], [px + 9, py - 25], [px + 12, py]], '#4361ee');
  poly(c, [[px + 2, py - 18], [px + 24, py - 24], [px + 26, py - 8], [px + 4, py - 4]], v === 1 ? '#2a9d8f' : '#ffd166');
  line(c, px + 14, py - 21, px + 15, py - 7, 'rgba(0,0,0,0.3)', 2);
  // ginger cat asleep by the track, only on the right  (difference 8)
  if (v === 1) cat(c, 158, 334, 0.72, '#e08a3c');
  // hanging flower baskets
  for (const x of [140, 452]) {
    line(c, x, 130, x, 146, '#101a3a', 2.4);
    poly(c, [[x - 16, 146], [x + 16, 146], [x + 10, 162], [x - 10, 162]], '#7a4a2b');
    for (let i = 0; i < 6; i++) circle(c, x - 13 + i * 5.4, 143 - (i % 2) * 4, 4.4, ['#ff8fa3', '#ffd166', '#ff5d73'][i % 3]);
  }
  grain(c, 404, 200);
}

export const SCENES = [
  {
    id: 'pasar-malam',
    name: 'Pasar Malam',
    subtitle: 'Night market under the ferris wheel',
    draw: drawPasarMalam,
    diffs: [
      { x: 528, y: 52, r: 32, label: 'The moon turned into a crescent' },
      { x: 165, y: 60, r: 30, label: 'The top ferris cabin changed colour' },
      { x: 414, y: 90, r: 27, label: 'A string-light bulb went missing' },
      { x: 492, y: 211, r: 36, label: 'The KOPI stall awning changed colour' },
      { x: 566, y: 168, r: 30, label: 'An extra lantern appeared' },
      { x: 72, y: 224, r: 28, label: 'One balloon changed colour' },
      { x: 330, y: 188, r: 28, label: 'The cat left the SATE stall roof' },
      { x: 343, y: 246, r: 25, label: 'A bunting flag changed colour' },
    ],
  },
  {
    id: 'harbor-dawn',
    name: 'Harbor at Dawn',
    subtitle: 'Fishing boats and the lighthouse',
    draw: drawHarbor,
    diffs: [
      { x: 96, y: 66, r: 46, label: 'The sun grew bigger' },
      { x: 300, y: 128, r: 25, label: 'A gull flew away' },
      { x: 540, y: 113, r: 27, label: 'A lighthouse stripe changed colour' },
      { x: 232, y: 218, r: 36, label: 'The big sail changed colour' },
      { x: 224, y: 177, r: 23, label: 'The boat flag changed colour' },
      { x: 338, y: 306, r: 27, label: 'The buoy disappeared' },
      { x: 541, y: 291, r: 29, label: 'An extra crate appeared on the dock' },
      { x: 570, y: 242, r: 32, label: "A fish appeared in the pelican's beak" },
    ],
  },
  {
    id: 'volcano-village',
    name: 'Volcano Village',
    subtitle: 'Rice terraces below the smoking peak',
    draw: drawVolcanoVillage,
    diffs: [
      { x: 332, y: 46, r: 27, label: 'A smoke puff vanished' },
      { x: 116, y: 118, r: 34, label: 'The kite changed colour' },
      { x: 442, y: 166, r: 25, label: 'An extra bird joined the flock' },
      { x: 120, y: 300, r: 37, label: 'A rice terrace turned golden' },
      { x: 89, y: 224, r: 35, label: 'A house roof changed colour' },
      { x: 465, y: 250, r: 25, label: 'A window lit up' },
      { x: 180, y: 223, r: 25, label: 'Two coconuts fell off the palm' },
      { x: 430, y: 318, r: 27, label: 'The buffalo got a red scarf' },
    ],
  },
  {
    id: 'stasiun-senja',
    name: 'Stasiun Senja',
    subtitle: 'The last train of the evening',
    draw: drawStation,
    diffs: [
      { x: 380, y: 93, r: 25, label: 'The sign arrow flipped direction' },
      { x: 512, y: 92, r: 35, label: 'The station clock shows another time' },
      { x: 300, y: 186, r: 30, label: 'The middle platform lamp went out' },
      { x: 170, y: 260, r: 34, label: 'The train stripe changed colour' },
      { x: 331, y: 235, r: 29, label: 'A passenger left the train' },
      { x: 49, y: 268, r: 31, label: 'A suitcase changed colour' },
      { x: 500, y: 254, r: 25, label: 'The waiting reader changed books' },
      { x: 158, y: 330, r: 28, label: 'A ginger cat fell asleep by the track' },
    ],
  },
];
