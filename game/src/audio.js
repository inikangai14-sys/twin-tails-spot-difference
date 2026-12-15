// Tiny WebAudio synth: no audio files, no network. Every sound is a few
// oscillators shaped to feel like a wooden toy -- a bright two-note chime
// for a find, a soft thud for a miss, a rising sweep for a hint and a
// little arpeggio when the last difference falls.
let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, startOffset, duration, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
  tone(base * 2, 0.14, 0.18, 'triangle', 0.08);
}

export function playWrong() {
  tone(150, 0, 0.18, 'triangle', 0.14);
  tone(112, 0.05, 0.2, 'triangle', 0.12);
}

export function playHint() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, start);
  osc.frequency.exponentialRampToValueAtTime(1180, start + 0.32);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.1, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 0.42);
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.08);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((freq, i) => {
    tone(freq, i * 0.11, 0.34, 'sine', 0.16);
    tone(freq / 2, i * 0.11, 0.34, 'triangle', 0.06);
  });
}

export function playLose() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.16, 0.3, 'triangle', 0.12));
}
