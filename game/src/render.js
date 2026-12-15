// Frame rendering: background, the two framed twins, found markers with a
// gentle pulse, burst particles, the shrinking hint ring, wrong-click
// ripples and the HUD/overlays from hud.js. Markers are drawn on BOTH
// twins so a found difference reads instantly from across the room.
import { paintScene } from './scenes.js';
import {
  VIEW, PANELS, drawTopBar, drawBottomBar, drawWinCard, drawLoseCard, drawLevelSelect,
} from './hud.js';

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

// Panel-space (600x470) to canvas-space for a given panel.
export function panelToCanvas(panel, px, py) {
  return {
    x: panel.x + (px / 600) * panel.w,
    y: panel.y + (py / 470) * panel.h,
  };
}

function drawPanel(ctx, state, panel, changedIds, label) {
  // Frame with a soft shadow, then the scene clipped inside it.
  rounded(ctx, panel.x - 6, panel.y - 6 + 6, panel.w + 12, panel.h + 12, 22, 'rgba(15,17,44,0.35)');
  rounded(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 22, '#ffffff');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 16);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  ctx.scale(panel.w / 600, panel.h / 470);
  paintScene(ctx, state.level, changedIds);
  ctx.restore();
  // Twin label chip.
  rounded(ctx, panel.x + 14, panel.y + 12, label === 'ORIGINAL' ? 112 : 84, 30, 15, 'rgba(35,37,77,0.82)');
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, panel.x + 14 + (label === 'ORIGINAL' ? 56 : 42), panel.y + 28);
}

function drawMarkers(ctx, state, now) {
  for (const diff of state.differences) {
    if (!state.found.has(diff.id)) continue;
    const age = now - (state.foundAt.get(diff.id) || 0);
    const pop = age < 450 ? 1 + Math.sin((age / 450) * Math.PI) * 0.35 : 1;
    const pulse = 1 + Math.sin(now / 380 + diff.x) * 0.05;
    for (const panel of PANELS) {
      const point = panelToCanvas(panel, diff.x, diff.y);
      const radius = 34 * pop * pulse;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#ef476f';
      ctx.lineWidth = 5;
      ctx.stroke();
      // Check badge at the ring's shoulder.
      const bx = point.x + radius * 0.72;
      const by = point.y - radius * 0.72;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#2fbf71';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.5, by + 4.5);
      ctx.lineTo(bx + 5.5, by - 4.5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
}

function drawEffects(ctx, state, now) {
  // Burst particles from fresh finds.
  for (const particle of state.particles) {
    const age = (now - particle.born) / 1000;
    if (age > 0.9) continue;
    const x = particle.x + particle.vx * age;
    const y = particle.y + particle.vy * age + 130 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.9);
    ctx.beginPath();
    ctx.arc(x, y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = particle.colour;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Wrong-click ripples: an honest red X that fades.
  for (const ripple of state.ripples) {
    const age = (now - ripple.born) / 1000;
    if (age > 0.7) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.7);
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 14 + age * 46, 0, Math.PI * 2);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ripple.x - 9, ripple.y - 9);
    ctx.lineTo(ripple.x + 9, ripple.y + 9);
    ctx.moveTo(ripple.x + 9, ripple.y - 9);
    ctx.lineTo(ripple.x - 9, ripple.y + 9);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Hint ring shrinking onto an unfound difference, both twins.
  if (state.hint) {
    const age = (now - state.hint.born) / 1000;
    if (age < 2.4) {
      const radius = Math.max(40, 150 - age * 58);
      for (const panel of PANELS) {
        const point = panelToCanvas(panel, state.hint.diff.x, state.hint.diff.y);
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(67,97,238,0.95)';
        ctx.lineWidth = 5;
        ctx.setLineDash([12, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(point.x, point.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#4361ee';
        ctx.fill();
      }
    }
  }
  // Floating score popups.
  for (const popup of state.popups) {
    const age = (now - popup.born) / 1000;
    if (age > 1.15) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(35,37,77,0.85)';
    const y = popup.y - age * 52;
    ctx.strokeText(popup.text, popup.x, y);
    ctx.fillStyle = popup.colour;
    ctx.fillText(popup.text, popup.x, y);
  }
  ctx.globalAlpha = 1;
}

export function renderFrame(ctx, state, now) {
  const shake = state.shakeUntil > now
    ? Math.sin(now / 18) * 5 * ((state.shakeUntil - now) / 320)
    : 0;
  ctx.save();
  ctx.translate(shake, 0);
  const backdrop = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  backdrop.addColorStop(0, '#3a3f7d');
  backdrop.addColorStop(0.55, '#4a4e8f');
  backdrop.addColorStop(1, '#23254d');
  ctx.fillStyle = backdrop;
  ctx.fillRect(-12, 0, VIEW.width + 24, VIEW.height);
  const allChanged = new Set(state.differences.map((diff) => diff.id));
  drawPanel(ctx, state, PANELS[0], new Set(), 'ORIGINAL');
  drawPanel(ctx, state, PANELS[1], allChanged, 'TWIN');
  drawMarkers(ctx, state, now);
  drawEffects(ctx, state, now);
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
  if (state.phase === 'won') drawWinCard(ctx, state);
  if (state.phase === 'lost') drawLoseCard(ctx, state);
  if (state.phase === 'select') drawLevelSelect(ctx, state);
  ctx.restore();
}
