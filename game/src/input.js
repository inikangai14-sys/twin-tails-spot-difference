// Pointer and keyboard input. Canvas clicks are converted from CSS pixels
// to the 1280x720 logical view, then routed: overlay buttons first, HUD
// buttons second, and finally the two panels, where a click becomes
// panel-space coordinates the difference table understands.
import { VIEW, PANELS, BUTTONS, levelCardAt } from './hud.js';

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// Which panel a canvas point falls in, and where inside it (600x470).
export function panelPointAt(point) {
  for (let i = 0; i < PANELS.length; i++) {
    const panel = PANELS[i];
    if (inside(point, panel)) {
      return {
        panelIndex: i,
        x: ((point.x - panel.x) / panel.w) * 600,
        y: ((point.y - panel.y) / panel.h) * 470,
      };
    }
  }
  return null;
}

export function attachInput(canvas, handlers) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toView(event);
    const phase = handlers.phase();
    if (phase === 'select') {
      const levelId = levelCardAt(point.x, point.y);
      if (levelId) handlers.chooseLevel(levelId);
      return;
    }
    if (phase === 'won' && inside(point, BUTTONS.next)) {
      handlers.nextLevel();
      return;
    }
    if (phase === 'lost' && inside(point, BUTTONS.again)) {
      handlers.restart();
      return;
    }
    if (inside(point, BUTTONS.mute)) {
      handlers.toggleMute();
      return;
    }
    if (inside(point, BUTTONS.menu)) {
      handlers.openSelect();
      return;
    }
    if (inside(point, BUTTONS.hint)) {
      handlers.useHint();
      return;
    }
    const panelPoint = panelPointAt(point);
    if (panelPoint) handlers.clickPanel(panelPoint, point);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') handlers.useHint();
    else if (key === 'r') handlers.restart();
    else if (key === 'm') handlers.toggleMute();
    else if (key === 'escape') handlers.closeSelect();
    else if (key === '1') handlers.chooseLevel('village');
    else if (key === '2') handlers.chooseLevel('harbor');
    else if (key === '3') handlers.chooseLevel('camp');
  });
}
