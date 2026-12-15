// Twin Tails boot and game rules. This module owns the state, the clock
// and every consequence of a click: finds score with a streak multiplier,
// misses cost five seconds and break the streak, hints are limited, and
// the clock decides stars. Rendering, input, scenes and sound live in
// their own modules; this one only conducts them.
import { LEVELS, levelById, nextLevelId } from './levels.js';
import { differencesFor, differenceAt } from './differences.js';
import { renderFrame, panelToCanvas } from './render.js';
import { PANELS } from './hud.js';
import { attachInput } from './input.js';
import {
  setMuted, isMuted, playFound, playWrong, playHint, playClick, playWin, playLose,
} from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const PRAISE = [
  'Sharp eyes! Miso approves.',
  'Found it! The twin blushes.',
  'Yes! One less secret.',
  'Miso does a tiny victory wiggle.',
  'Beautiful spot. Keep going!',
  'That one was hiding well!',
];

const state = {
  level: LEVELS[0],
  differences: [],
  found: new Set(),
  foundAt: new Map(),
  phase: 'playing',
  secondsLeft: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  message: 'Compare the twins and click what changed!',
  catMood: 'happy',
  particles: [],
  ripples: [],
  popups: [],
  hint: null,
  shakeUntil: 0,
  stars: 0,
  muted: false,
  frozen: false,
};

function startLevel(levelId) {
  state.level = levelById(levelId);
  state.differences = differencesFor(state.level.id);
  state.found = new Set();
  state.foundAt = new Map();
  state.phase = 'playing';
  state.secondsLeft = state.level.seconds;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hintsLeft = state.level.hints;
  state.hintsUsed = 0;
  state.message = `${state.differences.length} differences hide in ${state.level.name}. Go!`;
  state.catMood = 'happy';
  state.particles = [];
  state.ripples = [];
  state.popups = [];
  state.hint = null;
  state.stars = 0;
}

function burst(canvasPoint, now) {
  const colours = ['#ef476f', '#ffd166', '#7bf1a8', '#6ecbff', '#ff8fab'];
  for (let i = 0; i < 26; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 190;
    state.particles.push({
      x: canvasPoint.x,
      y: canvasPoint.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      r: 3 + Math.random() * 4.5,
      colour: colours[i % colours.length],
      born: now,
    });
  }
}

function registerFind(diff, panelIndex, now) {
  state.found.add(diff.id);
  state.foundAt.set(diff.id, now);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const gained = 100 + (state.streak - 1) * 25;
  state.score += gained;
  state.catMood = state.streak >= 3 ? 'wow' : 'happy';
  state.message = PRAISE[(state.found.size - 1) % PRAISE.length];
  const point = panelToCanvas(PANELS[panelIndex], diff.x, diff.y);
  burst(point, now);
  state.popups.push({ x: point.x, y: point.y - 44, text: `+${gained}`, colour: '#ffd166', born: now });
  if (state.hint && state.hint.diff.id === diff.id) state.hint = null;
  playFound(state.streak);
  if (state.found.size === state.differences.length) {
    state.phase = 'won';
    const timeBonus = Math.round(state.secondsLeft) * 5;
    state.score += timeBonus;
    const fraction = state.secondsLeft / state.level.seconds;
    state.stars = fraction > 0.45 && state.hintsUsed === 0 ? 3 : fraction > 0.2 ? 2 : 1;
    state.message = 'Every secret found. Miso is purring loudly.';
    state.catMood = 'wow';
    playWin();
  }
}

function registerMiss(canvasPoint, now) {
  state.streak = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.catMood = 'oops';
  state.message = 'Nope, that bit matches. Minus 5 seconds!';
  state.ripples.push({ x: canvasPoint.x, y: canvasPoint.y, born: now });
  state.popups.push({ x: canvasPoint.x, y: canvasPoint.y - 30, text: '-5s', colour: '#ff8fab', born: now });
  state.shakeUntil = now + 320;
  playWrong();
  if (state.secondsLeft <= 0) loseLevel();
}

function loseLevel() {
  state.phase = 'lost';
  state.secondsLeft = 0;
  state.catMood = 'sleepy';
  state.message = 'The twins keep their remaining secrets... for now.';
  playLose();
}

function clickPanel(panelPoint, canvasPoint) {
  if (state.phase !== 'playing' || state.frozen) return;
  const now = performance.now();
  const diff = differenceAt(state.level.id, state.found, panelPoint.x, panelPoint.y);
  if (diff) registerFind(diff, panelPoint.panelIndex, now);
  else registerMiss(canvasPoint, now);
}

function useHint() {
  if (state.phase !== 'playing' || state.frozen) return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left. Trust your eyes!';
    state.catMood = 'oops';
    return;
  }
  const remaining = state.differences.filter((diff) => !state.found.has(diff.id));
  if (!remaining.length) return;
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hint = { diff, born: performance.now() };
  state.catMood = 'wink';
  state.message = 'Miso circles one secret for you...';
  playHint();
}

const handlers = {
  phase: () => state.phase,
  clickPanel,
  useHint,
  restart: () => { playClick(); startLevel(state.level.id); },
  nextLevel: () => {
    playClick();
    startLevel(state.level.number === LEVELS.length ? LEVELS[0].id : nextLevelId(state.level.id));
  },
  openSelect: () => { playClick(); state.phase = 'select'; },
  closeSelect: () => { if (state.phase === 'select') state.phase = 'playing'; },
  chooseLevel: (levelId) => { playClick(); startLevel(levelId); },
  toggleMute: () => {
    state.muted = !isMuted();
    setMuted(state.muted);
    if (!state.muted) playClick();
  },
};

attachInput(canvas, handlers);

// Deterministic screenshot staging (?shot=cover|hard|win|levels): a real
// mid-game state, frozen, so the cover shows markers, counter and clock
// exactly as a player would meet them.
function stageShot(name) {
  state.frozen = true;
  const now = performance.now();
  if (name === 'cover') {
    startLevel('village');
    state.frozen = true;
    for (const id of ['roof', 'apple-tree', 'sun-rays', 'mailbox-flag']) {
      state.found.add(id);
      state.foundAt.set(id, now - 900);
    }
    state.secondsLeft = 124;
    state.score = 475;
    state.streak = 3;
    state.bestStreak = 3;
    state.message = 'Four found! Five secrets still hide here.';
    state.catMood = 'wow';
  } else if (name === 'hard') {
    startLevel('camp');
    state.frozen = true;
    for (const id of ['tent-door', 'campfire', 'string-bulb']) {
      state.found.add(id);
      state.foundAt.set(id, now - 900);
    }
    state.secondsLeft = 167;
    state.score = 350;
    state.streak = 2;
    state.bestStreak = 2;
    state.hintsLeft = 1;
    state.hintsUsed = 1;
    state.message = 'Starlight is tricky. Eight still hiding!';
    state.catMood = 'wink';
  } else if (name === 'win') {
    startLevel('harbor');
    state.frozen = true;
    for (const diff of state.differences) {
      state.found.add(diff.id);
      state.foundAt.set(diff.id, now - 900);
    }
    state.secondsLeft = 96;
    state.score = 1890;
    state.streak = 6;
    state.bestStreak = 6;
    state.stars = 3;
    state.phase = 'won';
    state.message = 'Every secret found. Miso is purring loudly.';
    state.catMood = 'wow';
  } else if (name === 'levels') {
    startLevel('village');
    state.frozen = true;
    state.phase = 'select';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  document.body.classList.add('shot');
  stageShot(shot);
}
else startLevel('village');

let lastTick = performance.now();
function frame(now) {
  const elapsed = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.phase === 'playing' && !state.frozen) {
    state.secondsLeft -= elapsed;
    if (state.secondsLeft <= 0) loseLevel();
  }
  state.particles = state.particles.filter((p) => now - p.born < 950);
  state.ripples = state.ripples.filter((r) => now - r.born < 750);
  state.popups = state.popups.filter((p) => now - p.born < 1200);
  renderFrame(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small, honest handle for automated playtests: read the state, click a
// panel the way a pointer would, and ask for a hint.
window.TwinTails = {
  state: () => ({
    level: state.level.id,
    phase: state.phase,
    found: [...state.found],
    total: state.differences.length,
    secondsLeft: state.secondsLeft,
    score: state.score,
    streak: state.streak,
    hintsLeft: state.hintsLeft,
    stars: state.stars,
  }),
  differences: () => state.differences.map((d) => ({ ...d })),
  clickPanel: (panelIndex, x, y) => {
    const point = panelToCanvas(PANELS[panelIndex], x, y);
    clickPanel({ panelIndex, x, y }, point);
  },
  useHint,
  startLevel,
};
