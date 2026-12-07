// Fixed numbers for The Lighthouse Keeper's Last Letter: the canvas the scene is painted on,
// the frame rate of the world step, and the three puzzle steps in order.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const STEP = 1 / 60;

// The scene itself sits between the title bar and the dialogue bar.
export const SCENE_TOP = 72;
export const SCENE_BOTTOM = 596;
export const DIALOGUE_TOP = 604;
export const DIALOGUE_HEIGHT = 84;
export const INVENTORY_TOP = 700;
export const INVENTORY_HEIGHT = 92;

// Hotspot ids, in the order Tab walks them.
export const HOTSPOT_TELESCOPE = 'telescope';
export const HOTSPOT_CHEST = 'chest';
export const HOTSPOT_LAMP = 'lamp';
export const HOTSPOT_MIRA = 'mira';

// Inventory item ids.
export const ITEM_KEY = 'key';
export const ITEM_LETTER = 'letter';
export const ITEM_LENS = 'lens';

// Where each hotspot sits in view coordinates, for hit tests and for the labels the
// screenshots must show. Mira is a person to talk to, not a puzzle step, so she is a
// hotspot too, but the puzzle itself runs on the other three.
export const HOTSPOTS = {
  [HOTSPOT_TELESCOPE]: { x: 96, y: 300, w: 224, h: 236, label: 'Brass telescope' },
  [HOTSPOT_CHEST]: { x: 330, y: 452, w: 236, h: 132, label: 'Locked sea-chest' },
  [HOTSPOT_LAMP]: { x: 872, y: 132, w: 320, h: 380, label: 'Lamp mechanism' },
  [HOTSPOT_MIRA]: { x: 612, y: 288, w: 128, h: 296, label: 'Mira, the keeper' },
};
