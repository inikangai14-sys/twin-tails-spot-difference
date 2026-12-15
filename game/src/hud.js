// Heads-up display: the top bar (level, found counter, timer, score,
// streak), the bottom bar (progress dots, hint button, level buttons and
// Miso's speech bubble) and the two overlay cards (win, level select).
// Everything is drawn on the same canvas as the twins so a screenshot
// always shows the full state of the hunt at a glance.
import { LEVELS } from './levels.js';
import { drawCat } from './scenes.js';

export const VIEW = { width: 1280, height: 720 };
export const PANELS = [
  { x: 24, y: 104, w: 604, h: 473 },
  { x: 652, y: 104, w: 604, h: 473 },
];
export const BUTTONS = {
  hint: { x: 1012, y: 612, w: 150, h: 52 },
  menu: { x: 1176, y: 612, w: 80, h: 52 },
  mute: { x: 1176, y: 28, w: 80, h: 44 },
  next: { x: 520, y: 452, w: 240, h: 58 },
  again: { x: 520, y: 500, w: 240, h: 58 },
};

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, value, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function drawTopBar(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 96);
  gradient.addColorStop(0, '#2b2d5c');
  gradient.addColorStop(1, '#3a3f7d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, 96);
  // Title block.
  text(ctx, 'TWIN TAILS', 28, 34, '900 34px system-ui, sans-serif', '#ffffff');
  text(ctx, 'spot the difference', 30, 66, '600 17px system-ui, sans-serif', '#ffd166');
  // Level name.
  rounded(ctx, 292, 22, 238, 56, 16, 'rgba(255,255,255,0.12)');
  text(ctx, `LEVEL ${state.level.number}`, 312, 40, '800 14px system-ui, sans-serif', '#9fd8ff');
  text(ctx, state.level.name, 312, 63, '800 22px system-ui, sans-serif', '#ffffff');
  // Found counter: the number the whole game hangs on.
  const total = state.differences.length;
  const found = state.found.size;
  rounded(ctx, 548, 16, 252, 66, 18, '#ffd166');
  text(ctx, `${found} of ${total} found`, 674, 41, '900 29px system-ui, sans-serif', '#40260f', 'center');
  text(ctx, total - found === 1 ? '1 still hiding' : `${total - found} still hiding`,
    674, 68, '700 16px system-ui, sans-serif', '#7a4a21', 'center');
  // Timer with a draining bar that turns red under thirty seconds.
  const fraction = Math.max(0, state.secondsLeft / state.level.seconds);
  rounded(ctx, 820, 22, 210, 56, 16, 'rgba(255,255,255,0.12)');
  text(ctx, formatClock(state.secondsLeft), 925, 42, '900 27px system-ui, sans-serif',
    state.secondsLeft <= 30 ? '#ff8fab' : '#ffffff', 'center');
  rounded(ctx, 838, 62, 174, 9, 5, 'rgba(255,255,255,0.25)');
  rounded(ctx, 838, 62, Math.max(9, 174 * fraction), 9, 5,
    state.secondsLeft <= 30 ? '#ef476f' : '#7bf1a8');
  // Score and streak.
  text(ctx, 'SCORE', 1052, 34, '800 13px system-ui, sans-serif', '#9fd8ff');
  text(ctx, String(state.score), 1052, 60, '900 27px system-ui, sans-serif', '#ffffff');
  if (state.streak >= 2) {
    rounded(ctx, 1052, 74, 108, 0, 0, 'rgba(0,0,0,0)');
    text(ctx, `streak x${state.streak}`, 1052, 84, '800 15px system-ui, sans-serif', '#ffb703');
  }
  // Mute button.
  const mute = BUTTONS.mute;
  rounded(ctx, mute.x, mute.y, mute.w, mute.h, 14, 'rgba(255,255,255,0.14)');
  text(ctx, state.muted ? 'SOUND OFF' : 'SOUND ON', mute.x + mute.w / 2, mute.y + mute.h / 2,
    '800 13px system-ui, sans-serif', '#ffffff', 'center');
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#23254d';
  ctx.fillRect(0, 590, VIEW.width, 130);
  // Progress dots, one per difference.
  const total = state.differences.length;
  text(ctx, 'FOUND', 28, 616, '800 13px system-ui, sans-serif', '#9fd8ff');
  for (let i = 0; i < total; i++) {
    const x = 42 + i * 34;
    ctx.beginPath();
    ctx.arc(x, 648, 12, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#7bf1a8' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (i < state.found.size) {
      ctx.beginPath();
      ctx.moveTo(x - 5.5, 648);
      ctx.lineTo(x - 1.5, 652.5);
      ctx.lineTo(x + 6, 643.5);
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  text(ctx, 'Click either picture. A wrong click costs 5 seconds.',
    28, 688, '600 16px system-ui, sans-serif', '#c7cdf5');
  // Miso and her speech bubble: the game's heartbeat.
  drawCat(ctx, 636, 640, 0.92, { mood: state.catMood, scarf: '#e4572e' });
  rounded(ctx, 690, 606, 300, 62, 18, '#ffffff');
  ctx.beginPath();
  ctx.moveTo(692, 646);
  ctx.lineTo(672, 656);
  ctx.lineTo(694, 660);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  wrapText(ctx, state.message, 706, 624, 270, 21, '700 17px system-ui, sans-serif', '#2b2d5c');
  // Hint and menu buttons.
  const hint = BUTTONS.hint;
  const hintReady = state.hintsLeft > 0 && state.phase === 'playing';
  rounded(ctx, hint.x, hint.y, hint.w, hint.h, 16, hintReady ? '#4361ee' : 'rgba(255,255,255,0.16)');
  text(ctx, `HINT  (${state.hintsLeft})`, hint.x + hint.w / 2, hint.y + hint.h / 2,
    '900 19px system-ui, sans-serif', '#ffffff', 'center');
  const menu = BUTTONS.menu;
  rounded(ctx, menu.x, menu.y, menu.w, menu.h, 16, 'rgba(255,255,255,0.14)');
  text(ctx, 'LEVELS', menu.x + menu.w / 2, menu.y + menu.h / 2,
    '800 15px system-ui, sans-serif', '#ffffff', 'center');
  text(ctx, 'H hint · R restart · M mute', 1134, 688, '600 14px system-ui, sans-serif', '#8f97c9', 'center');
}

function wrapText(ctx, value, x, y, maxWidth, lineHeight, font, fill) {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = value.split(' ');
  let lineText = '';
  let lineY = y;
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, lineY);
      lineText = word;
      lineY += lineHeight;
    } else {
      lineText = trial;
    }
  }
  if (lineText) ctx.fillText(lineText, x, lineY);
}

function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const radius = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawWinCard(ctx, state) {
  ctx.fillStyle = 'rgba(20,22,54,0.45)';
  ctx.fillRect(0, 96, VIEW.width, 494);
  rounded(ctx, 428, 174, 424, 356, 30, '#ffffff');
  drawCat(ctx, 640, 240, 0.92, { mood: 'wow', scarf: '#e4572e' });
  text(ctx, 'ALL DIFFERENCES FOUND!', 640, 312, '900 27px system-ui, sans-serif', '#2b2d5c', 'center');
  for (let i = 0; i < 3; i++) {
    star(ctx, 580 + i * 60, 354, 24, i < state.stars ? '#ffb703' : '#d8dbe9');
  }
  text(ctx, `${state.level.name} cleared in ${formatClock(state.level.seconds - state.secondsLeft)}`,
    640, 394, '700 19px system-ui, sans-serif', '#4a4e7a', 'center');
  text(ctx, `Score ${state.score}  ·  Streak x${state.bestStreak}  ·  Hints ${state.hintsUsed}`,
    640, 422, '700 17px system-ui, sans-serif', '#7a7fa8', 'center');
  const button = BUTTONS.next;
  rounded(ctx, button.x, button.y, button.w, button.h, 18, '#2fbf71');
  const isLast = state.level.number === LEVELS.length;
  text(ctx, isLast ? 'PLAY AGAIN' : 'NEXT LEVEL', button.x + button.w / 2, button.y + button.h / 2,
    '900 21px system-ui, sans-serif', '#ffffff', 'center');
}

export function drawLoseCard(ctx, state) {
  ctx.fillStyle = 'rgba(20,22,54,0.5)';
  ctx.fillRect(0, 96, VIEW.width, 494);
  rounded(ctx, 390, 196, 500, 374, 30, '#ffffff');
  drawCat(ctx, 640, 276, 1.0, { mood: 'oops', scarf: '#e4572e' });
  text(ctx, "TIME'S UP!", 640, 356, '900 34px system-ui, sans-serif', '#2b2d5c', 'center');
  text(ctx, `${state.found.size} of ${state.differences.length} found on ${state.level.name}.`,
    640, 398, '700 20px system-ui, sans-serif', '#4a4e7a', 'center');
  text(ctx, 'Miso believes in you. One more look?', 640, 430,
    '600 18px system-ui, sans-serif', '#7a7fa8', 'center');
  const button = BUTTONS.again;
  rounded(ctx, button.x, button.y, button.w, button.h, 18, '#4361ee');
  text(ctx, 'TRY AGAIN', button.x + button.w / 2, button.y + button.h / 2,
    '900 21px system-ui, sans-serif', '#ffffff', 'center');
}

export function drawLevelSelect(ctx, state) {
  ctx.fillStyle = 'rgba(20,22,54,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'CHOOSE A SCENE', 640, 118, '900 42px system-ui, sans-serif', '#ffffff', 'center');
  text(ctx, 'Three twins to untangle. Miso supervises every one.',
    640, 160, '600 20px system-ui, sans-serif', '#c7cdf5', 'center');
  LEVELS.forEach((level, i) => {
    const x = 92 + i * 384;
    const active = level.id === state.level.id;
    rounded(ctx, x, 210, 340, 330, 26, active ? '#ffd166' : '#ffffff');
    text(ctx, `LEVEL ${level.number}`, x + 170, 252, '800 15px system-ui, sans-serif', '#7a4a21', 'center');
    text(ctx, level.name, x + 170, 292, '900 30px system-ui, sans-serif', '#2b2d5c', 'center');
    text(ctx, level.subtitle, x + 170, 326, '700 17px system-ui, sans-serif', '#7a7fa8', 'center');
    drawCat(ctx, x + 170, 402, 0.95, {
      mood: ['happy', 'wink', 'sleepy'][i],
      scarf: ['#e4572e', '#2a9d8f', '#7b2d8b'][i],
    });
    wrapText(ctx, level.blurb, x + 42, 470, 256, 22, '600 16px system-ui, sans-serif', '#4a4e7a');
    text(ctx, `${level.seconds / 60} min · ${level.hints} hints`, x + 170, 518,
      '800 16px system-ui, sans-serif', '#4361ee', 'center');
  });
  text(ctx, 'Click a card to play · Esc to go back', 640, 612,
    '600 17px system-ui, sans-serif', '#c7cdf5', 'center');
}

export function levelCardAt(px, py) {
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 92 + i * 384;
    if (px >= x && px <= x + 340 && py >= 210 && py <= 540) return LEVELS[i].id;
  }
  return null;
}
