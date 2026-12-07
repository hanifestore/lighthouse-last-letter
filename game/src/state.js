// The game's state and its rules: a three-step puzzle in a lighthouse workshop.
// Step 1: unlock the sea-chest with the brass key, and take the spare lens from it.
// Step 2: fit the lens into the lamp mechanism.
// Step 3: light the lamp. The light is the win.
// Clicking anything else is talk or looking, never a dead end: every hotspot always
// answers with a line, and the wrong item on a hotspot says why it does not fit.
import {
  HOTSPOT_CHEST, HOTSPOT_LAMP, HOTSPOT_MIRA, HOTSPOT_TELESCOPE,
  ITEM_KEY, ITEM_LENS, ITEM_LETTER,
} from './config.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

/** A fresh game: Mira in her workshop at dusk, key and letter already in her pocket. */
export function createState() {
  return {
    screen: SCREEN_PLAY,
    time: 0,
    chestLocked: true,
    lensFound: false,
    lensFitted: false,
    lampLit: false,
    inventory: [
      { id: ITEM_KEY, name: 'Brass key' },
      { id: ITEM_LETTER, name: 'Folded letter' },
    ],
    selected: null,
    hover: null,
    focus: null,
    dialogue: {
      speaker: 'Mira',
      text: 'Dusk already, and the lamp still dark. The letter says the supply boat comes tonight, and a dark lighthouse is no welcome at all.',
    },
    lookedThroughTelescope: false,
    readLetter: false,
    stepsDone: 0,
  };
}

export function currentGoal(state) {
  if (state.lampLit) return 'The light is lit. The boat will find its way home.';
  if (state.lensFitted) return 'Light the lamp.';
  if (state.lensFound) return 'Fit the spare lens into the lamp mechanism.';
  if (!state.chestLocked) return 'Take the lens from the chest.';
  return 'Unlock the sea-chest. The brass key should fit.';
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** The letter, read aloud when the player opens it from the inventory. */
export function readLetter(state) {
  state.readLetter = true;
  state.selected = null;
  say(state, 'Letter, in a careful hand',
    '"Mira, keep the light, and keep the spare lens safe in the chest. The boat comes on the dark tide tonight. Bring her home. - T."');
}

function unlockChest(state) {
  state.chestLocked = false;
  state.lensFound = true;
  state.stepsDone = 1;
  state.inventory.push({ id: ITEM_LENS, name: 'Spare lens' });
  state.selected = ITEM_LENS;
  say(state, 'Mira',
    'The key turns. Inside, wrapped in sailcloth: the spare lens, clean as the day Tomas ground it. Now the lamp can see again.');
}

function fitLens(state) {
  state.lensFitted = true;
  state.stepsDone = 2;
  state.inventory = state.inventory.filter((item) => item.id !== ITEM_LENS);
  state.selected = null;
  say(state, 'Mira',
    'The lens seats into the housing with a soft click, and the glass catches what little light is left. One thing remains: light it.');
}

function lightLamp(state) {
  state.lampLit = true;
  state.stepsDone = 3;
  state.screen = SCREEN_WON;
  say(state, 'Mira',
    'There she burns. Out on the water, the beam finds the boat, and the boat finds the harbour. Tomas would have liked this evening.');
}

/** What happens when the player clicks a hotspot. `selected` is the inventory item in hand, if any. */
export function clickHotspot(state, hotspot, selected) {
  if (state.screen === SCREEN_WON) return;
  if (hotspot === HOTSPOT_TELESCOPE) {
    state.lookedThroughTelescope = true;
    say(state, 'Mira',
      state.lampLit
        ? 'Through the telescope: the supply boat, riding the beam home like a road of gold.'
        : 'Through the telescope: a boat on the dark tide, feeling its way toward a lighthouse that is still dark. Not for long.');
    return;
  }
  if (hotspot === HOTSPOT_MIRA) {
    say(state, 'Mira',
      state.lampLit
        ? 'She stands a little taller now, watching her light work. "That is the whole job," she says. "One light, kept."'
        : 'Mira rubs the cold from her hands and looks at the lamp. "Three things, and then the light. Key, lens, flame. I have done harder evenings."');
    return;
  }
  if (hotspot === HOTSPOT_CHEST) {
    if (!state.chestLocked) {
      say(state, 'Mira', 'The chest stands open, empty now except for the smell of salt and lamp oil.');
      return;
    }
    if (selected === ITEM_KEY) {
      unlockChest(state);
      return;
    }
    if (selected) {
      say(state, 'Mira', 'That will not open a chest. The lock wants the brass key, and nothing else will do.');
      return;
    }
    say(state, 'Mira', 'Locked tight. The brass key in my pocket should fit this lock, if I use it here.');
    return;
  }
  if (hotspot === HOTSPOT_LAMP) {
    if (state.lampLit) return;
    if (!state.lensFitted) {
      if (selected === ITEM_LENS) {
        fitLens(state);
        return;
      }
      if (selected) {
        say(state, 'Mira', 'The lamp housing gapes open where its lens should sit. That is not a lens, and the lamp knows it.');
        return;
      }
      say(state, 'Mira', 'The great lamp, cold and open. Its lens is missing, and without it the flame would scatter like a candle in wind.');
      return;
    }
    lightLamp(state);
  }
}

/** Advance the clock the lamp flicker and the beam sweep run on. */
export function tick(state, dt) {
  state.time += dt;
}
