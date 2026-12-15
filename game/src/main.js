// Pasar Malam Twins — spot the difference across four hand-drawn scenes.
// Two near-identical pictures side by side, eight fair differences in each.
// Click either picture (or move the keyboard crosshair and press Enter),
// use hints and the magnifier, keep your streak alive, protect your hearts.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

const W = 1280, H = 480;
const LEFT = { x: 24, y: 72 };
const RIGHT = { x: 656, y: 72 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

const state = {
  mode: shot ? 'play' : 'title', // title | play | sceneWin | sceneLose | champion | paused
  scene: 0,
  found: new Set(),
  score: 0,
  sceneScore: 0,
  streak: 0,
  bestStreak: 0,
  hearts: 5,
  hints: 3,
  mistakes: 0,
  elapsed: 0,
  totalElapsed: 0,
  unlocked: 0,
  completed: new Set(),
  toast: '',
  toastUntil: 0,
  hintDiff: -1,
  hintUntil: 0,
  wrongMarks: [],
  cursor: { x: 300, y: 180, panel: 0, visible: false, keyboard: false },
  magnifier: false,
  shakeUntil: 0,
  lastFoundAt: 0,
  stars: 0,
  bonus: 0,
};

function scene() { return SCENES[state.scene]; }
function remaining() { return scene().diffs.length - state.found.size; }
function announce(msg) { if (statusEl) statusEl.textContent = msg; }

function resetScene(idx, keepScore = true) {
  state.scene = idx;
  state.found = new Set();
  state.hearts = 5;
  state.hints = 3;
  state.mistakes = 0;
  state.streak = 0;
  state.elapsed = 0;
  state.sceneScore = 0;
  state.hintDiff = -1;
  state.wrongMarks = [];
  state.toast = '';
  if (!keepScore) { state.score = 0; state.totalElapsed = 0; state.completed = new Set(); state.unlocked = 0; state.bestStreak = 0; }
  state.mode = 'play';
  announce(`${scene().name}. Find ${scene().diffs.length} differences.`);
}

function addScore(n) {
  state.score = Math.max(0, state.score + n);
  state.sceneScore += n;
}

function guess(px, py) {
  if (state.mode !== 'play') return;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r + 6 && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 15;
    addScore(gained);
    state.lastFoundAt = now;
    state.toast = `+${gained}  ${diffs[best].label}`;
    state.toastUntil = now + 2600;
    if (state.hintDiff === best) state.hintDiff = -1;
    sfx('found');
    announce(`${diffs[best].label}. ${remaining()} differences remain.`);
    if (remaining() === 0) completeScene();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.hearts -= 1;
    addScore(-25);
    state.wrongMarks.push({ x: px, y: py, until: now + 900 });
    state.shakeUntil = now + 260;
    state.toast = state.hearts > 0 ? `Not there — ${state.hearts} ${state.hearts === 1 ? 'heart' : 'hearts'} left` : 'Out of hearts!';
    state.toastUntil = now + 1800;
    sfx('wrong');
    announce(`Wrong spot. ${state.hearts} hearts left.`);
    if (state.hearts <= 0) {
      state.mode = 'sceneLose';
      sfx('lose');
    }
  }
}

function completeScene() {
  state.completed.add(state.scene);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.scene + 1));
  const timeBonus = Math.max(0, 240 - Math.floor(state.elapsed) * 2);
  state.bonus = state.hearts * 50 + timeBonus;
  addScore(state.bonus);
  state.stars = state.mistakes === 0 ? 3 : state.mistakes <= 2 ? 2 : 1;
  state.mode = state.completed.size === SCENES.length ? 'champion' : 'sceneWin';
  sfx('win');
  announce(`${scene().name} complete. Bonus ${state.bonus}.`);
}

function useHint() {
  if (state.mode !== 'play' || state.hints <= 0) return;
  const left = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hints -= 1;
  state.hintDiff = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2400;
  addScore(-40);
  state.toast = 'Hint: look inside the pulsing ring (−40)';
  state.toastUntil = performance.now() + 2000;
  sfx('hint');
}

// ------------------------------------------------------------------ input
const buttons = [
  { id: 'hint', x: 856, y: 442, w: 118, h: 30, label: () => `💡 Hint ×${state.hints}` },
  { id: 'mag', x: 984, y: 442, w: 150, h: 30, label: () => state.magnifier ? '🔍 Magnifier ON' : '🔍 Magnifier' },
  { id: 'restart', x: 1144, y: 442, w: 112, h: 30, label: () => '↻ Restart' },
];

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}

function panelAt(p) {
  for (const [i, o] of [LEFT, RIGHT].entries()) {
    if (p.x >= o.x && p.x < o.x + PANEL_W && p.y >= o.y && p.y < o.y + PANEL_H) {
      return { panel: i, x: p.x - o.x, y: p.y - o.y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toCanvas(ev);
  const hit = panelAt(p);
  if (hit) {
    state.cursor = { ...hit, visible: true, keyboard: false };
  } else {
    state.cursor.visible = false;
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toCanvas(ev);
  sfx('click');
  if (state.mode === 'title') { resetScene(0, false); return; }
  if (state.mode === 'sceneWin') {
    resetScene(Math.min(SCENES.length - 1, state.scene + 1));
    return;
  }
  if (state.mode === 'sceneLose') {
    state.score = Math.max(0, state.score - state.sceneScore);
    resetScene(state.scene);
    return;
  }
  if (state.mode === 'champion') { resetScene(0, false); return; }
  if (state.mode === 'paused') { state.mode = 'play'; return; }
  // scene dots
  for (let i = 0; i < SCENES.length; i++) {
    const dx = 618 + i * 42, dy = 457;
    if (Math.hypot(p.x - dx, p.y - dy) <= 17 && i <= state.unlocked) {
      if (i !== state.scene) resetScene(i);
      return;
    }
  }
  for (const b of buttons) {
    if (p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h) {
      if (b.id === 'hint') useHint();
      else if (b.id === 'mag') state.magnifier = !state.magnifier;
      else if (b.id === 'restart') { state.score = Math.max(0, state.score - state.sceneScore); resetScene(state.scene); }
      return;
    }
  }
  const hit = panelAt(p);
  if (hit) {
    state.cursor = { ...hit, visible: true, keyboard: false };
    guess(hit.x, hit.y);
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) { resetScene(0, false); return; }
  if (k === 'q') { setMuted(!isMuted()); return; }
  if (k === 'p' && (state.mode === 'play' || state.mode === 'paused')) {
    state.mode = state.mode === 'play' ? 'paused' : 'play';
    return;
  }
  if (state.mode !== 'play') {
    if (k === 'enter' || k === ' ') canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, clientY: 0 }));
    return;
  }
  const step = ev.shiftKey ? 4 : 14;
  state.cursor.visible = true;
  state.cursor.keyboard = true;
  if (k === 'arrowleft') state.cursor.x = Math.max(6, state.cursor.x - step);
  else if (k === 'arrowright') state.cursor.x = Math.min(PANEL_W - 6, state.cursor.x + step);
  else if (k === 'arrowup') state.cursor.y = Math.max(6, state.cursor.y - step);
  else if (k === 'arrowdown') state.cursor.y = Math.min(PANEL_H - 6, state.cursor.y + step);
  else if (k === 'tab') { ev.preventDefault(); state.cursor.panel = 1 - state.cursor.panel; }
  else if (k === 'enter' || k === ' ') guess(state.cursor.x, state.cursor.y);
  else if (k === 'h') useHint();
  else if (k === 'm') state.magnifier = !state.magnifier;
  else if (k === 'r') { state.score = Math.max(0, state.score - state.sceneScore); resetScene(state.scene); }
  else if (['1', '2', '3', '4'].includes(k)) {
    const i = Number(k) - 1;
    if (i <= state.unlocked && i !== state.scene) resetScene(i);
  }
});

// ----------------------------------------------------------------- render
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function txt(str, x, y, font, fill, align = 'center') {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

function drawMarkers(origin, now) {
  scene().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    const pulse = 1 + 0.06 * Math.sin(now / 240 + i);
    ctx.beginPath();
    ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(20, d.r * 0.82) * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#37e08b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath();
    ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(20, d.r * 0.82) * pulse + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    // check badge
    const bx = origin.x + d.x + Math.max(20, d.r * 0.82) * 0.72;
    const by = origin.y + d.y - Math.max(20, d.r * 0.82) * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#37e08b'; ctx.fill();
    txt('✓', bx, by + 1, 'bold 13px system-ui, sans-serif', '#0c2b1c');
  });
  // hint ring
  if (state.hintDiff >= 0 && now < state.hintUntil && !state.found.has(state.hintDiff)) {
    const d = scene().diffs[state.hintDiff];
    const r = 34 + 10 * Math.sin(now / 130);
    ctx.beginPath(); ctx.arc(origin.x + d.x, origin.y + d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  // wrong marks
  for (const m of state.wrongMarks) {
    if (now > m.until) continue;
    const a = Math.min(1, (m.until - now) / 500);
    ctx.strokeStyle = `rgba(255,84,104,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origin.x + m.x - 13, origin.y + m.y - 13);
    ctx.lineTo(origin.x + m.x + 13, origin.y + m.y + 13);
    ctx.moveTo(origin.x + m.x + 13, origin.y + m.y - 13);
    ctx.lineTo(origin.x + m.x - 13, origin.y + m.y + 13);
    ctx.stroke();
  }
}

function drawPanel(origin, variant, now) {
  ctx.save();
  rr(origin.x - 3, origin.y - 3, PANEL_W + 6, PANEL_H + 6, 14, '#f7ead2');
  ctx.beginPath(); ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 11); ctx.clip();
  ctx.save();
  ctx.translate(origin.x, origin.y);
  scene().draw(ctx, variant);
  ctx.restore();
  drawMarkers(origin, now);
  ctx.restore();
  txt(variant === 0 ? 'ORIGINAL' : 'TWIN', origin.x + 52, origin.y + 18, 'bold 12px system-ui, sans-serif', 'rgba(255,255,255,0.92)');
  rr(origin.x + 10, origin.y + 8, 84, 20, 10, 'rgba(20,14,40,0.45)');
  txt(variant === 0 ? 'ORIGINAL' : 'TWIN', origin.x + 52, origin.y + 19, 'bold 12px system-ui, sans-serif', '#fff6e3');
}

function drawMagnifier(now) {
  if (!state.magnifier || !state.cursor.visible || state.mode !== 'play') return;
  const origin = state.cursor.panel === 0 ? LEFT : RIGHT;
  const cx = origin.x + state.cursor.x, cy = origin.y + state.cursor.y;
  const R = 72, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-state.cursor.x, -state.cursor.y);
  scene().draw(ctx, state.cursor.panel);
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  drawMarkers({ x: cx - state.cursor.x * zoom, y: cy - state.cursor.y * zoom }, now);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,14,40,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
  ctx.lineTo(cx + R * 0.72 + 34, cy + R * 0.72 + 34);
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
}

function drawHUD(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241543'); g.addColorStop(1, '#17102a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // decorative dots
  ctx.fillStyle = 'rgba(255,209,102,0.16)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 97) % 60;
    ctx.beginPath(); ctx.arc(x, y + 4, 2, 0, Math.PI * 2); ctx.fill();
  }
  txt('PASAR MALAM TWINS', 24, 24, '900 25px system-ui, sans-serif', '#ffd166', 'left');
  txt(`${scene().name} — ${scene().subtitle}`, 24, 50, '600 14px system-ui, sans-serif', '#cfc4ee', 'left');
  // remaining counter, the number the whole game turns on
  rr(512, 8, 256, 50, 25, remaining() === 0 ? '#1f7a4d' : '#e4572e');
  txt(remaining() === 0 ? '✓ ALL FOUND!' : `${remaining()} DIFFERENCES LEFT`, 640, 34, '900 21px system-ui, sans-serif', '#ffffff');
  // found pips
  scene().diffs.forEach((d, i) => {
    ctx.beginPath(); ctx.arc(560 + i * 23, 66, 7, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#37e08b' : 'rgba(255,255,255,0.25)';
    ctx.fill();
  });
  txt(`SCORE ${state.score}`, 1010, 22, '900 21px system-ui, sans-serif', '#ffffff', 'right');
  const streakTxt = state.streak >= 2 ? `🔥 streak ×${state.streak}` : 'streak —';
  txt(streakTxt, 1010, 47, '700 14px system-ui, sans-serif', state.streak >= 2 ? '#ffb84d' : '#9d92c4', 'right');
  txt(`TIME ${fmtTime(state.elapsed)}`, 1256, 22, '900 21px system-ui, sans-serif', '#ffffff', 'right');
  txt('❤'.repeat(Math.max(0, state.hearts)) + '♡'.repeat(Math.max(0, 5 - state.hearts)), 1256, 47, '16px system-ui, sans-serif', '#ff8fa3', 'right');
}

function drawToast(now) {
  if (state.toast && now < state.toastUntil && state.mode === 'play') {
    const w = Math.min(760, 36 + state.toast.length * 8.6);
    rr(640 - w / 2, 76, w, 30, 15, 'rgba(16,10,34,0.9)');
    txt(state.toast, 640, 92, '700 15px system-ui, sans-serif', '#ffe9b8');
  }
}

function drawBottom(now) {
  txt('Click either picture · Arrows + Enter · H hint · M magnifier · P pause', 24, 457, '600 13.5px system-ui, sans-serif', '#9d92c4', 'left');
  for (let i = 0; i < SCENES.length; i++) {
    const dx = 618 + i * 42, dy = 457;
    ctx.beginPath(); ctx.arc(dx, dy, 16, 0, Math.PI * 2);
    ctx.fillStyle = i === state.scene ? '#ffd166' : state.completed.has(i) ? '#37e08b' : i <= state.unlocked ? '#4a3a7a' : '#2c2148';
    ctx.fill();
    txt(state.completed.has(i) ? '✓' : i <= state.unlocked ? String(i + 1) : '🔒', dx, dy + 1, 'bold 13px system-ui, sans-serif', i === state.scene ? '#3a2403' : '#ffffff');
  }
  txt(`Scene ${state.scene + 1}/4`, 772, 457, '700 13.5px system-ui, sans-serif', '#cfc4ee', 'left');
  for (const b of buttons) {
    const active = b.id === 'mag' && state.magnifier;
    rr(b.x, b.y, b.w, b.h, 15, active ? '#e4572e' : '#372a5e');
    txt(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, '700 14px system-ui, sans-serif', '#ffffff');
  }
}

function overlay(title, lines, cta) {
  ctx.fillStyle = 'rgba(14,8,32,0.72)';
  ctx.fillRect(0, 0, W, H);
  rr(340, 96, 600, 288, 24, '#fff6e3');
  txt(title, 640, 150, '900 38px system-ui, sans-serif', '#3a2266');
  lines.forEach((ln, i) => txt(ln, 640, 198 + i * 30, '600 17px system-ui, sans-serif', '#5a4a7a'));
  rr(520, 318, 240, 46, 23, '#e4572e');
  txt(cta, 640, 342, '900 18px system-ui, sans-serif', '#ffffff');
}

function draw(now) {
  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawHUD(now);
  drawPanel(LEFT, 0, now);
  drawPanel(RIGHT, 1, now);
  drawMagnifier(now);
  drawToast(now);
  // keyboard / mouse crosshair
  if (state.cursor.visible && state.mode === 'play' && !state.magnifier) {
    const origin = state.cursor.panel === 0 ? LEFT : RIGHT;
    const cx = origin.x + state.cursor.x, cy = origin.y + state.cursor.y;
    ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy); ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 22, cy);
    ctx.moveTo(cx, cy - 22); ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 22);
    ctx.stroke();
  }
  drawBottom(now);
  ctx.restore();

  if (state.mode === 'title') {
    overlay('Pasar Malam Twins', [
      'Four scenes, two near-identical pictures each,',
      'eight fair differences hiding in every pair.',
      'Click a difference in either picture. Hints and',
      'the magnifier help — wrong clicks cost a heart.',
    ], '▶  START HUNTING');
  } else if (state.mode === 'sceneWin') {
    overlay(`${scene().name} complete!`, [
      `${'★'.repeat(state.stars)}${'☆'.repeat(3 - state.stars)}   bonus +${state.bonus}`,
      `Score ${state.score} · time ${fmtTime(state.elapsed)} · mistakes ${state.mistakes}`,
      `Next: ${SCENES[Math.min(SCENES.length - 1, state.scene + 1)].name}`,
    ], 'NEXT SCENE ▶');
  } else if (state.mode === 'sceneLose') {
    overlay('Out of hearts', [
      `You found ${state.found.size} of ${scene().diffs.length} in ${scene().name}.`,
      'The twins are still out there — try again,',
      'and lean on the magnifier (M) this time.',
    ], '↻  RETRY SCENE');
  } else if (state.mode === 'champion') {
    overlay('Twin Master!', [
      `All four scenes cleared. Final score ${state.score}.`,
      `Best streak ×${state.bestStreak} · total time ${fmtTime(state.totalElapsed)}`,
      'Pasar Malam, harbor, volcano and station —',
      'not one difference escaped you.',
    ], '↻  PLAY AGAIN');
  } else if (state.mode === 'paused') {
    overlay('Paused', ['The twins wait patiently.'], '▶  RESUME');
  }
}

// ------------------------------------------------------------- shot setup
if (shot >= 1 && shot <= SCENES.length) {
  state.scene = shot - 1;
  state.unlocked = SCENES.length - 1;
  state.completed = new Set(SCENES.map((s, i) => i).filter((i) => i < shot - 1));
  state.found = new Set([0, 1, 2]);
  state.score = 420 + shot * 260;
  state.streak = 3;
  state.hearts = 4;
  state.hints = 2;
  state.elapsed = 47 + shot * 13;
  state.toast = `+130  ${scene().diffs[2].label}`;
  state.toastUntil = Infinity;
  if (shot === 2) {
    state.magnifier = true;
    state.cursor = { x: 250, y: 196, panel: 1, visible: true, keyboard: false };
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.mode === 'play' && !shot) {
    state.elapsed += dt;
    state.totalElapsed += dt;
  }
  draw(shot ? 1200 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
