// Tiny procedural WebAudio sounds: no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function sfx(name) {
  if (muted) return;
  if (name === 'found') { tone(880, 0, 0.14); tone(1318, 0.07, 0.18); tone(1760, 0.14, 0.22, 'sine', 0.05); }
  else if (name === 'wrong') { tone(160, 0, 0.18, 'square', 0.045); tone(120, 0.05, 0.2, 'square', 0.04); }
  else if (name === 'hint') { tone(1568, 0, 0.12, 'triangle', 0.06); tone(2093, 0.09, 0.16, 'triangle', 0.05); }
  else if (name === 'click') { tone(660, 0, 0.06, 'triangle', 0.04); }
  else if (name === 'win') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.07)); }
  else if (name === 'lose') { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.06)); }
}
