// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh state, using the same click handlers the player uses, so the frame
// is what the game really looks like at that moment, and the same query always gives the
// same frame.
import { HOTSPOT_CHEST, HOTSPOT_LAMP, HOTSPOT_TELESCOPE, ITEM_KEY, ITEM_LENS } from './config.js';
import { createState, SCREEN_PLAY, SCREEN_WON } from './state.js';
import { pickItem, useHotspot } from './input.js';

export { SCREEN_PLAY, SCREEN_WON };

/**
 * Set `state` to the named scene (start, play or end; any other name is start) and return
 * the state to draw.
 */
export function stageShot(name) {
  const state = createState();
  if (name === 'play') {
    // Mid-puzzle: the chest stands open, the spare lens is in hand, and the lamp waits.
    pickItem(state, ITEM_KEY);
    useHotspot(state, HOTSPOT_CHEST);
    state.hover = HOTSPOT_LAMP;
    state.time = 3;
    return state;
  }
  if (name === 'end') {
    // The win: every step done, the lamp lit, the beam sweeping out over the water.
    // (Unlocking the chest already leaves the lens in hand, so the lamp takes it at once.)
    pickItem(state, ITEM_KEY);
    useHotspot(state, HOTSPOT_CHEST);
    useHotspot(state, HOTSPOT_LAMP);
    useHotspot(state, HOTSPOT_LAMP);
    state.time = 6;
    return state;
  }
  // Start: the room at dusk, the telescope catching the eye.
  state.hover = HOTSPOT_TELESCOPE;
  state.time = 1;
  return state;
}
