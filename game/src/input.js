// Mouse and keyboard input: the canvas is the whole game, so every control is a region
// of it. Tab walks the hotspots, then the inventory, then the win button; Enter or Space
// uses the focused control; number keys pick up inventory items; Esc puts an item away;
// R starts over. Every control also works with the mouse, and the cursor turns into a
// pointer over anything usable.
import {
  HOTSPOTS, HOTSPOT_TELESCOPE, HOTSPOT_CHEST, HOTSPOT_LAMP, HOTSPOT_MIRA,
} from './config.js';
import { clickHotspot, readLetter, SCREEN_WON } from './state.js';

export const ACTION_NONE = 0;

export const WIN_BUTTON = { x: 550, y: 176, w: 180, h: 38 };
const HOTSPOT_ORDER = [HOTSPOT_TELESCOPE, HOTSPOT_CHEST, HOTSPOT_LAMP, HOTSPOT_MIRA];

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 800 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function inventorySlot(state, index) {
  return { x: 290 + index * 158, y: 712, w: 140, h: 68 };
}

/** The focusable controls in Tab order: hotspots, inventory slots, then the win button. */
export function focusOrder(state) {
  const order = [...HOTSPOT_ORDER];
  state.inventory.forEach((item) => order.push(`item:${item.id}`));
  if (state.screen === SCREEN_WON) order.push('win:again');
  return order;
}

export function createInput(canvas, state, hooks) {
  let mouse = { x: -1, y: -1 };

  function hotspotAt(point) {
    for (const id of HOTSPOT_ORDER) {
      if (inside(point, HOTSPOTS[id])) return id;
    }
    return null;
  }

  function inventoryAt(point) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      if (inside(point, inventorySlot(state, i))) return state.inventory[i];
    }
    return null;
  }

  function useFocused() {
    const focus = state.focus;
    if (!focus) return;
    if (focus === 'win:again') {
      hooks.restart();
      return;
    }
    if (focus.startsWith('item:')) {
      const id = focus.slice(5);
      hooks.pickItem(id);
      return;
    }
    hooks.useHotspot(focus);
  }

  function activate(point) {
    if (state.screen === SCREEN_WON && inside(point, WIN_BUTTON)) {
      hooks.restart();
      return;
    }
    const item = inventoryAt(point);
    if (item) {
      hooks.pickItem(item.id);
      return;
    }
    const hotspot = hotspotAt(point);
    if (hotspot) hooks.useHotspot(hotspot);
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = canvasPoint(canvas, event);
    const hotspot = hotspotAt(mouse);
    state.hover = hotspot;
    const over = hotspot || inventoryAt(mouse) || (state.screen === SCREEN_WON && inside(mouse, WIN_BUTTON));
    canvas.style.cursor = over ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
    mouse = { x: -1, y: -1 };
  });

  canvas.addEventListener('click', (event) => {
    activate(canvasPoint(canvas, event));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const order = focusOrder(state);
      if (order.length === 0) return;
      const index = order.indexOf(state.focus);
      const next = event.shiftKey
        ? (index <= 0 ? order.length - 1 : index - 1)
        : (index + 1) % order.length;
      state.focus = order[next];
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (state.focus) {
        event.preventDefault();
        useFocused();
      }
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      hooks.restart();
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      const index = Number.parseInt(event.key, 10) - 1;
      const item = state.inventory[index];
      if (item) hooks.pickItem(item.id);
    }
  });

  return { mouse };
}

/** Shared by the live game and the screenshot stager: what a click on a hotspot does. */
export function useHotspot(state, hotspot) {
  clickHotspot(state, hotspot, state.selected);
}

/** Shared by the live game and the screenshot stager: picking an inventory item up or down. */
export function pickItem(state, id) {
  if (id === 'letter') {
    readLetter(state);
    return;
  }
  state.selected = state.selected === id ? null : id;
  const item = state.inventory.find((entry) => entry.id === id);
  if (item && state.selected) {
    state.dialogue = { speaker: 'Mira', text: `The ${item.name.toLowerCase()} is in my hand. Now, where does it belong?` };
  }
}

export { SCREEN_WON };
