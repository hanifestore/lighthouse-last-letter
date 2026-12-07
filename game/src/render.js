// The painting: everything the player sees is drawn here on one canvas, in code, with no
// loaded images. One coherent palette, a harbour workshop at dusk: sage plaster, warm
// ochre wood, deep sea teal, and the lamp's amber as the single accent. The still parts of
// the room (wall, window, floor, props) are painted once to an offscreen canvas; the lamp
// glow, the beam, Mira's breath of movement and every highlight are painted fresh each
// frame, so the room feels lit rather than pasted.
import {
  VIEW_WIDTH, VIEW_HEIGHT, SCENE_TOP, SCENE_BOTTOM, DIALOGUE_TOP, DIALOGUE_HEIGHT,
  INVENTORY_TOP, INVENTORY_HEIGHT, HOTSPOTS, HOTSPOT_TELESCOPE, HOTSPOT_CHEST,
  HOTSPOT_LAMP, HOTSPOT_MIRA, ITEM_KEY, ITEM_LETTER, ITEM_LENS,
} from './config.js';
import { currentGoal } from './state.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

const INK = '#2b2620';
const PARCHMENT = '#efe6cf';
const PARCHMENT_DARK = '#e2d3ac';
const SAGE = '#8a9a72';
const SAGE_DARK = '#6f7f5c';
const WOOD = '#7a5a38';
const WOOD_DARK = '#5d4326';
const TEAL = '#20504c';
const TEAL_DEEP = '#143836';
const AMBER = '#e8a33d';
const AMBER_DEEP = '#c47f1f';
const BRASS = '#b98a3c';
const BRASS_LIGHT = '#e3c078';

/** Small deterministic random, so the painted texture is the same every run. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let backdrop = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW_WIDTH * dpr;
    canvas.height = VIEW_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---- the still room, painted once ---------------------------------------
  function paintBackdrop() {
    const off = document.createElement('canvas');
    off.width = VIEW_WIDTH;
    off.height = VIEW_HEIGHT;
    const b = off.getContext('2d');
    const rnd = mulberry32(20261206);

    // Sage plaster wall, brushed in long uneven strokes, darker toward the edges.
    b.fillStyle = '#93a37c';
    b.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    for (let i = 0; i < 260; i += 1) {
      const y = rnd() * SCENE_BOTTOM;
      const x = rnd() * VIEW_WIDTH;
      const w = 60 + rnd() * 220;
      b.fillStyle = rnd() > 0.5 ? 'rgba(255,244,214,0.05)' : 'rgba(43,38,32,0.05)';
      b.fillRect(x, y, w, 3 + rnd() * 9);
    }
    // A wainscot line and a framed chart of the harbour, for depth.
    b.fillStyle = '#6f7f5c';
    b.fillRect(0, SCENE_BOTTOM - 96, VIEW_WIDTH, 6);
    b.fillStyle = PARCHMENT_DARK;
    b.fillRect(1150, 88, 106, 100);
    b.strokeStyle = INK;
    b.lineWidth = 3;
    b.strokeRect(1150, 88, 106, 100);
    b.strokeStyle = '#4a6b66';
    b.lineWidth = 1.5;
    b.beginPath();
    b.moveTo(1158, 176); b.bezierCurveTo(1188, 148, 1214, 164, 1248, 132);
    b.moveTo(1158, 156); b.bezierCurveTo(1190, 164, 1220, 142, 1248, 156);
    b.stroke();
    b.fillStyle = INK;
    b.font = 'italic 11px Georgia, serif';
    b.fillText('Harbour, 1898', 1156, 184);

    // Window on the left: dusk sky in flat bands, a low sun, the sea, a far boat.
    const wx = 56, wy = 96, ww = 300, wh = 260;
    b.save();
    b.beginPath();
    b.rect(wx, wy, ww, wh);
    b.clip();
    const sky = b.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#2c5a58');
    sky.addColorStop(0.55, '#c98f4e');
    sky.addColorStop(0.72, '#e8a33d');
    sky.addColorStop(1, '#20504c');
    b.fillStyle = sky;
    b.fillRect(wx, wy, ww, wh);
    b.fillStyle = '#f6d488';
    b.beginPath();
    b.arc(wx + 208, wy + 118, 26, 0, Math.PI * 2);
    b.fill();
    // Sea: teal bands with pale wave strokes, and the boat on the dark tide.
    b.fillStyle = TEAL;
    b.fillRect(wx, wy + 168, ww, wh - 168);
    b.strokeStyle = 'rgba(239,230,207,0.55)';
    b.lineWidth = 2;
    for (let i = 0; i < 9; i += 1) {
      const y = wy + 182 + i * 9;
      b.beginPath();
      b.moveTo(wx + rnd() * 40, y);
      b.bezierCurveTo(wx + 100, y - 3, wx + 200, y + 3, wx + ww - rnd() * 30, y);
      b.stroke();
    }
    b.fillStyle = '#1a2e2c';
    b.beginPath();
    b.moveTo(wx + 96, wy + 168); b.lineTo(wx + 118, wy + 138); b.lineTo(wx + 122, wy + 168);
    b.closePath(); b.fill();
    b.fillRect(wx + 92, wy + 168, 46, 7);
    b.fillStyle = 'rgba(232,163,61,0.8)';
    b.fillRect(wx + 104, wy + 178, 22, 3);
    b.restore();
    // Window frame and sill, wood, with a brass latch.
    b.strokeStyle = WOOD_DARK;
    b.lineWidth = 10;
    b.strokeRect(wx, wy, ww, wh);
    b.beginPath();
    b.moveTo(wx + ww / 2, wy); b.lineTo(wx + ww / 2, wy + wh);
    b.moveTo(wx, wy + wh / 2); b.lineTo(wx + ww, wy + wh / 2);
    b.stroke();
    b.fillStyle = WOOD;
    b.fillRect(wx - 8, wy + wh, ww + 16, 14);

    // Floorboards, warm ochre, with gaps and grain.
    for (let y = SCENE_BOTTOM - 90; y < SCENE_BOTTOM; y += 22) {
      b.fillStyle = (Math.floor(y / 22) % 2 === 0) ? '#8a6a42' : '#7d5f39';
      b.fillRect(0, y, VIEW_WIDTH, 22);
      b.strokeStyle = 'rgba(43,38,32,0.35)';
      b.lineWidth = 1;
      b.beginPath(); b.moveTo(0, y); b.lineTo(VIEW_WIDTH, y); b.stroke();
      for (let i = 0; i < 5; i += 1) {
        b.strokeStyle = 'rgba(43,38,32,0.14)';
        b.beginPath();
        b.moveTo(rnd() * VIEW_WIDTH, y + 5 + rnd() * 12);
        b.lineTo(rnd() * VIEW_WIDTH, y + 5 + rnd() * 12);
        b.stroke();
      }
    }

    // Small props that make the room lived in: rope coil, oil can, books, a rug.
    b.strokeStyle = '#a8874f';
    b.lineWidth = 7;
    for (let r = 34; r > 8; r -= 8) {
      b.beginPath(); b.arc(1200, 566, r, 0, Math.PI * 2); b.stroke();
    }
    b.fillStyle = '#5d6b52';
    b.fillRect(120, 566, 90, 12);
    b.fillStyle = '#7a4a3a';
    b.fillRect(128, 552, 74, 14);
    b.fillStyle = '#3d4a52';
    b.fillRect(136, 538, 58, 14);
    b.fillStyle = '#8c3b2e';
    b.fillRect(760, 566, 120, 18);
    b.fillStyle = '#a34a38';
    b.fillRect(772, 556, 96, 10);

    // The easel and the unfinished painting: a harbour half painted, waiting.
    b.strokeStyle = WOOD_DARK;
    b.lineWidth = 6;
    b.beginPath();
    b.moveTo(420, 330); b.lineTo(400, 560);
    b.moveTo(520, 330); b.lineTo(540, 560);
    b.moveTo(400, 420); b.lineTo(540, 420);
    b.stroke();
    b.fillStyle = PARCHMENT;
    b.fillRect(408, 300, 124, 96);
    b.strokeStyle = INK;
    b.lineWidth = 3;
    b.strokeRect(408, 300, 124, 96);
    b.fillStyle = '#c98f4e';
    b.fillRect(414, 306, 112, 40);
    b.fillStyle = TEAL;
    b.fillRect(414, 346, 112, 44);
    b.fillStyle = INK;
    b.beginPath();
    b.moveTo(452, 346); b.lineTo(466, 322); b.lineTo(470, 346);
    b.closePath(); b.fill();
    b.fillRect(452, 346, 32, 5);

    backdrop = off;
  }

  // ---- the things that change ---------------------------------------------
  function paintTelescope(b, state) {
    // Tripod legs, then the brass tube pointing up at the window.
    b.strokeStyle = WOOD_DARK;
    b.lineWidth = 7;
    b.lineCap = 'round';
    b.beginPath();
    b.moveTo(208, 420); b.lineTo(168, 540);
    b.moveTo(208, 420); b.lineTo(248, 540);
    b.moveTo(208, 420); b.lineTo(208, 544);
    b.stroke();
    b.save();
    b.translate(208, 420);
    b.rotate(-0.62);
    b.fillStyle = BRASS;
    roundRect(b, -14, -118, 28, 190, 12);
    b.fill();
    b.fillStyle = BRASS_LIGHT;
    roundRect(b, -14, -118, 10, 190, 6);
    b.fill();
    b.fillStyle = WOOD_DARK;
    b.fillRect(-18, 58, 36, 16);
    b.fillStyle = '#274b47';
    b.beginPath();
    b.arc(0, -118, 15, 0, Math.PI * 2);
    b.fill();
    b.fillStyle = 'rgba(239,230,207,0.7)';
    b.beginPath();
    b.arc(-4, -122, 5, 0, Math.PI * 2);
    b.fill();
    b.restore();
  }

  function paintChest(b, state) {
    const { x, y, w, h } = HOTSPOTS[HOTSPOT_CHEST];
    const open = !state.chestLocked;
    b.fillStyle = '#6b4a2c';
    roundRect(b, x, y + 22, w, h - 22, 8);
    b.fill();
    b.fillStyle = '#7d5a36';
    roundRect(b, x, y + 22, w, 14, 8);
    b.fill();
    // Lid: closed and domed, or swung open on its back hinge.
    b.fillStyle = '#7d5a36';
    if (open) {
      b.save();
      b.translate(x + 10, y + 24);
      b.rotate(-0.42);
      roundRect(b, 0, -30, w - 20, 32, 12);
      b.fill();
      b.restore();
      b.fillStyle = '#1c1712';
      b.fillRect(x + 12, y + 24, w - 24, 18);
      if (!state.lensFound) {
        b.fillStyle = '#e8e2c8';
        b.fillRect(x + 40, y + 26, w - 80, 12);
      }
    } else {
      roundRect(b, x, y, w, 34, 14);
      b.fill();
      b.fillStyle = '#8a6a42';
      roundRect(b, x, y, w, 12, 12);
      b.fill();
    }
    // Brass bands and the lock.
    b.fillStyle = BRASS;
    b.fillRect(x + 26, y + 18, 12, h - 18);
    b.fillRect(x + w - 38, y + 18, 12, h - 18);
    b.fillStyle = open ? '#8a6d2f' : BRASS_LIGHT;
    b.beginPath();
    b.arc(x + w / 2, y + 30, 11, 0, Math.PI * 2);
    b.fill();
    b.fillStyle = INK;
    b.beginPath();
    b.arc(x + w / 2, y + 30, 4, 0, Math.PI * 2);
    b.fill();
    b.fillRect(x + w / 2 - 2, y + 30, 4, 8);
  }

  /** The beam, sweeping slowly out of the window once the lamp burns. */
  function paintBeam(b, state, cx, cy) {
    const sweep = Math.sin(state.time * 0.35) * 0.22;
    b.save();
    b.globalAlpha = 0.34;
    // The beam is drawn pointing left, out of the window and over the water: rotating
    // by the small sweep only, never by half a turn, or it would shine the wrong way.
    b.translate(cx, cy);
    b.rotate(sweep);
    const beam = b.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,224,150,0.9)');
    beam.addColorStop(1, 'rgba(255,224,150,0)');
    b.fillStyle = beam;
    b.beginPath();
    b.moveTo(0, -14);
    b.lineTo(-560, -150);
    b.lineTo(-560, 150);
    b.lineTo(0, 14);
    b.closePath();
    b.fill();
    b.restore();
  }

  function paintLamp(b, state) {
    const { x, y, w, h } = HOTSPOTS[HOTSPOT_LAMP];
    const cx = x + w / 2;
    const flicker = state.lampLit ? 0.92 + 0.08 * Math.sin(state.time * 7) : 1;
    // Pedestal and brass housing.
    b.fillStyle = WOOD_DARK;
    b.fillRect(cx - 70, y + h - 40, 140, 40);
    b.fillStyle = BRASS;
    b.fillRect(cx - 88, y + h - 52, 176, 16);
    b.fillStyle = '#3a332a';
    roundRect(b, cx - 96, y + 30, 192, 250, 18);
    b.fill();
    // The great lens: a single Fresnel-style glass — one brass rim, a bright
    // centre falling off to amber at the edge, thin horizontal ridges and a
    // diagonal glint. No concentric dark rings: those read as a target.
    const lensCx = cx;
    const lensCy = y + 150;
    const lensR = 104;
    // One brass rim, a single ring.
    b.beginPath();
    b.arc(lensCx, lensCy, lensR + 9, 0, Math.PI * 2);
    b.fillStyle = BRASS;
    b.fill();
    b.beginPath();
    b.arc(lensCx, lensCy, lensR, 0, Math.PI * 2);
    b.save();
    b.clip();
    if (!state.lensFitted) {
      // No lens yet: a dark open socket, with four small brass screws, not rings.
      const socket = b.createRadialGradient(lensCx, lensCy, 8, lensCx, lensCy, lensR);
      socket.addColorStop(0, '#33291c');
      socket.addColorStop(1, '#17120d');
      b.fillStyle = socket;
      b.fillRect(lensCx - lensR, lensCy - lensR, lensR * 2, lensR * 2);
    } else {
      // The glass: bright at the centre, amber toward the edge.
      const glass = b.createRadialGradient(lensCx, lensCy, 6, lensCx, lensCy, lensR);
      if (state.lampLit) {
        glass.addColorStop(0, '#fff6c8');
        glass.addColorStop(0.45, '#ffd166');
        glass.addColorStop(0.8, '#e8a33d');
        glass.addColorStop(1, '#7a4d1c');
      } else {
        glass.addColorStop(0, '#efe3b0');
        glass.addColorStop(0.45, '#d9c184');
        glass.addColorStop(0.8, '#a67c33');
        glass.addColorStop(1, '#5d4326');
      }
      b.fillStyle = glass;
      b.fillRect(lensCx - lensR, lensCy - lensR, lensR * 2, lensR * 2);
      // Thin horizontal Fresnel ridges, straight lines, never circles.
      b.strokeStyle = state.lampLit ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.10)';
      b.lineWidth = 2;
      for (let dy = -72; dy <= 72; dy += 24) {
        const half = Math.sqrt(Math.max(0, lensR * lensR - dy * dy)) - 4;
        b.beginPath();
        b.moveTo(lensCx - half, lensCy + dy);
        b.lineTo(lensCx + half, lensCy + dy);
        b.stroke();
      }
      // A diagonal glint across the glass, top-left to bottom-right.
      b.save();
      b.translate(lensCx, lensCy);
      b.rotate(-0.6);
      b.fillStyle = state.lampLit ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.18)';
      b.fillRect(-16, -lensR - 10, 26, lensR * 2 + 20);
      b.restore();
    }
    b.restore();
    if (!state.lensFitted) {
      // Four small brass screws around the empty socket.
      b.fillStyle = BRASS_LIGHT;
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        b.beginPath();
        b.arc(lensCx + dx * 78, lensCy + dy * 78, 5, 0, Math.PI * 2);
        b.fill();
      }
    }
    // The flame, only once lit, with its warm halo.
    if (state.lampLit) {
      const glow = b.createRadialGradient(cx, y + 150, 10, cx, y + 150, 260 * flicker);
      glow.addColorStop(0, 'rgba(255,214,130,0.55)');
      glow.addColorStop(1, 'rgba(255,214,130,0)');
      b.fillStyle = glow;
      b.fillRect(cx - 280, y - 120, 560, 540);
      // A bright filament bulb at the lens centre, not a ring.
      b.fillStyle = '#fff3c4';
      b.beginPath();
      b.ellipse(cx, y + 150, 12, 22, 0, 0, Math.PI * 2);
      b.fill();
      b.fillStyle = '#f6a83c';
      b.beginPath();
      b.ellipse(cx, y + 158, 7, 14, 0, 0, Math.PI * 2);
      b.fill();
    }
    // The beam, sweeping slowly out of the window once the lamp burns.
    if (state.lampLit) paintBeam(b, state, cx, y + 150);
    // A brass plaque under the housing, so the hotspot reads at a glance.
    b.fillStyle = BRASS;
    b.fillRect(cx - 52, y + h - 26, 104, 20);
    b.fillStyle = INK;
    b.font = '11px Georgia, serif';
    b.textAlign = 'center';
    b.fillText('GREAT LAMP', cx, y + h - 12);
    b.textAlign = 'left';
  }

  function paintMira(b, state) {
    const { x, y, w, h } = HOTSPOTS[HOTSPOT_MIRA];
    const cx = x + w / 2;
    const bob = Math.sin(state.time * 1.4) * 1.5;
    const base = y + h;
    // Long teal coat, ochre scarf, dark hair in a bun, hands clasped.
    b.fillStyle = '#2e5a54';
    b.beginPath();
    b.moveTo(cx - 34, base);
    b.lineTo(cx - 26, y + 96);
    b.quadraticCurveTo(cx, y + 82, cx + 26, y + 96);
    b.lineTo(cx + 34, base);
    b.closePath();
    b.fill();
    b.strokeStyle = '#1d3d39';
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(cx, y + 96); b.lineTo(cx, base - 6);
    b.stroke();
    // Scarf, knotted at the throat, one end over the shoulder.
    b.fillStyle = '#c98f4e';
    b.beginPath();
    b.moveTo(cx - 16, y + 92); b.lineTo(cx + 16, y + 92);
    b.lineTo(cx + 12, y + 108); b.lineTo(cx - 12, y + 108);
    b.closePath(); b.fill();
    b.fillRect(cx + 8, y + 104, 12, 42);
    // Head and hair.
    b.fillStyle = '#e8c39a';
    b.beginPath();
    b.arc(cx, y + 66 + bob, 21, 0, Math.PI * 2);
    b.fill();
    b.fillStyle = '#3a2c22';
    b.beginPath();
    b.arc(cx, y + 58 + bob, 21, Math.PI, Math.PI * 2);
    b.fill();
    b.beginPath();
    b.arc(cx, y + 38 + bob, 9, 0, Math.PI * 2);
    b.fill();
    b.fillStyle = INK;
    b.beginPath(); b.arc(cx - 7, y + 66 + bob, 2, 0, Math.PI * 2); b.fill();
    b.beginPath(); b.arc(cx + 7, y + 66 + bob, 2, 0, Math.PI * 2); b.fill();
    b.strokeStyle = '#a35a44';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(cx, y + 74 + bob, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    b.stroke();
    // Hands, clasped in front of the coat.
    b.fillStyle = '#e8c39a';
    b.beginPath();
    b.ellipse(cx - 4, y + 158 + bob, 8, 6, -0.4, 0, Math.PI * 2);
    b.fill();
    b.beginPath();
    b.ellipse(cx + 4, y + 158 + bob, 8, 6, 0.4, 0, Math.PI * 2);
    b.fill();
    // Boots under the hem.
    b.fillStyle = '#2b2620';
    b.fillRect(cx - 22, base - 10, 18, 10);
    b.fillRect(cx + 4, base - 10, 18, 10);
  }

  function hotspotGlow(b, state) {
    const t = state.time;
    for (const id of [HOTSPOT_TELESCOPE, HOTSPOT_CHEST, HOTSPOT_LAMP, HOTSPOT_MIRA]) {
      const hs = HOTSPOTS[id];
      const active = state.hover === id || state.focus === id;
      const pulse = 0.35 + 0.15 * Math.sin(t * 2.4);
      b.save();
      b.strokeStyle = active ? AMBER : `rgba(232,163,61,${pulse})`;
      b.lineWidth = active ? 4 : 2;
      b.setLineDash([8, 6]);
      roundRect(b, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 14);
      b.stroke();
      b.restore();
      // The label names the chest as it is now, locked or open.
      const label = id === HOTSPOT_CHEST
        ? (state.chestLocked ? 'Locked sea-chest' : 'Open sea-chest')
        : hs.label;
      b.font = 'bold 14px Georgia, serif';
      const tw = b.measureText(label).width;
      const lx = hs.x + hs.w / 2 - tw / 2 - 10;
      const ly = hs.y - 34;
      b.fillStyle = active ? '#f6d488' : PARCHMENT;
      roundRect(b, lx, ly, tw + 20, 24, 12);
      b.fill();
      b.strokeStyle = INK;
      b.lineWidth = 1.5;
      roundRect(b, lx, ly, tw + 20, 24, 12);
      b.stroke();
      b.fillStyle = INK;
      b.textAlign = 'center';
      b.fillText(label, hs.x + hs.w / 2, ly + 17);
      b.textAlign = 'left';
    }
  }

  function paintTopBar(b, state) {
    b.fillStyle = '#22302a';
    b.fillRect(0, 0, VIEW_WIDTH, SCENE_TOP);
    b.fillStyle = PARCHMENT;
    b.font = 'bold 26px Georgia, serif';
    b.fillText("The Lighthouse Keeper's Last Letter", 28, 34);
    b.font = 'italic 15px Georgia, serif';
    b.fillStyle = '#cbbd97';
    b.fillText('A point and click tale in one room, at dusk', 28, 58);
    // The current goal, on the right, so the player always knows the next step.
    b.font = 'bold 15px Georgia, serif';
    b.fillStyle = '#f6d488';
    b.textAlign = 'right';
    b.fillText(`Next: ${currentGoal(state)}`, VIEW_WIDTH - 28, 34);
    b.font = '14px Georgia, serif';
    b.fillStyle = '#cbbd97';
    const done = state.stepsDone;
    b.fillText(`Lamp lit: ${done} of 3 steps done`, VIEW_WIDTH - 28, 58);
    b.textAlign = 'left';
  }

  function paintDialogue(b, state) {
    b.fillStyle = PARCHMENT;
    b.fillRect(0, DIALOGUE_TOP, VIEW_WIDTH, DIALOGUE_HEIGHT);
    b.fillStyle = '#c9b98a';
    b.fillRect(0, DIALOGUE_TOP, VIEW_WIDTH, 3);
    b.fillStyle = INK;
    b.font = 'bold 15px Georgia, serif';
    b.fillText(state.dialogue.speaker, 28, DIALOGUE_TOP + 26);
    b.font = 'italic 18px Georgia, serif';
    const lines = wrapText(b, state.dialogue.text, VIEW_WIDTH - 56);
    lines.slice(0, 2).forEach((line, i) => {
      b.fillText(line, 28, DIALOGUE_TOP + 52 + i * 22);
    });
  }

  function paintItemIcon(b, item, x, y, size) {
    b.save();
    b.translate(x, y);
    if (item.id === ITEM_KEY) {
      b.strokeStyle = BRASS;
      b.lineWidth = 5;
      b.beginPath();
      b.arc(0, -8, 9, 0, Math.PI * 2);
      b.stroke();
      b.beginPath();
      b.moveTo(0, 1); b.lineTo(0, 20);
      b.moveTo(0, 12); b.lineTo(9, 12);
      b.moveTo(0, 20); b.lineTo(9, 20);
      b.stroke();
    } else if (item.id === ITEM_LETTER) {
      b.fillStyle = '#f6efdc';
      b.fillRect(-14, -14, 28, 28);
      b.strokeStyle = INK;
      b.lineWidth = 2;
      b.strokeRect(-14, -14, 28, 28);
      b.beginPath();
      b.moveTo(-14, -2); b.lineTo(0, 8); b.lineTo(14, -2);
      b.stroke();
      b.fillStyle = '#8c3b2e';
      b.beginPath();
      b.arc(0, 4, 4, 0, Math.PI * 2);
      b.fill();
    } else if (item.id === ITEM_LENS) {
      // One brass rim around pale glass, with a diagonal glint — no inner rings.
      b.strokeStyle = BRASS;
      b.lineWidth = 4;
      b.beginPath();
      b.arc(0, 0, 13, 0, Math.PI * 2);
      b.stroke();
      b.fillStyle = 'rgba(180,220,225,0.7)';
      b.beginPath();
      b.arc(0, 0, 13, 0, Math.PI * 2);
      b.fill();
      b.strokeStyle = 'rgba(255,255,255,0.9)';
      b.lineWidth = 2;
      b.beginPath();
      b.moveTo(-7, -4); b.lineTo(2, 5);
      b.stroke();
    }
    b.restore();
  }

  function paintInventory(b, state) {
    b.fillStyle = '#22302a';
    b.fillRect(0, INVENTORY_TOP, VIEW_WIDTH, INVENTORY_HEIGHT);
    b.fillStyle = '#cbbd97';
    b.font = 'bold 13px Georgia, serif';
    b.fillText('INVENTORY', 28, INVENTORY_TOP + 24);
    b.font = '13px Georgia, serif';
    b.fillText(state.selected ? 'Item in hand. Click a hotspot to use it.' : 'Click an object to pick it up.', 28, INVENTORY_TOP + 68);
    state.inventory.forEach((item, i) => {
      const x = 290 + i * 158;
      const y = INVENTORY_TOP + 12;
      const selected = state.selected === item.id;
      const focused = state.focus === `item:${item.id}`;
      b.fillStyle = selected ? '#f6d488' : PARCHMENT_DARK;
      roundRect(b, x, y, 140, 68, 10);
      b.fill();
      b.strokeStyle = selected || focused ? AMBER : INK;
      b.lineWidth = selected || focused ? 4 : 2;
      roundRect(b, x, y, 140, 68, 10);
      b.stroke();
      paintItemIcon(b, item, x + 30, y + 34, 40);
      b.fillStyle = INK;
      b.font = 'bold 13px Georgia, serif';
      b.fillText(item.name, x + 56, y + 30);
      b.font = '12px Georgia, serif';
      b.fillText(selected ? 'in hand' : 'click to take', x + 56, y + 50);
    });
    // A small hint of the puzzle's shape, on the right of the strip.
    b.fillStyle = '#cbbd97';
    b.font = 'italic 14px Georgia, serif';
    b.textAlign = 'right';
    b.fillText('Key opens the chest. Lens fits the lamp. Flame lights the way.', VIEW_WIDTH - 28, INVENTORY_TOP + 68);
    b.textAlign = 'left';
  }

  function paintWin(b, state) {
    // A light dim only: Mira, the chest, the lamp and the beam must stay visible.
    b.fillStyle = 'rgba(20,28,26,0.22)';
    b.fillRect(0, SCENE_TOP, VIEW_WIDTH, SCENE_BOTTOM - SCENE_TOP);
    // The beam still sweeps over the room, so the win is visible, not just told.
    const lamp = HOTSPOTS[HOTSPOT_LAMP];
    paintBeam(b, state, lamp.x + lamp.w / 2, lamp.y + 150);
    // A compact banner in the empty wall space at top-centre (x 420–860, y 88–238):
    // it covers no character, no chest, no lamp and no window — Mira's label sits
    // at y 254, the easel at y 300, the lamp at x 872, all clear of it.
    b.fillStyle = 'rgba(43,38,32,0.35)';
    roundRect(b, 424, 94, 440, 150, 16);
    b.fill();
    b.fillStyle = PARCHMENT;
    roundRect(b, 420, 88, 440, 150, 16);
    b.fill();
    b.strokeStyle = AMBER;
    b.lineWidth = 4;
    roundRect(b, 420, 88, 440, 150, 16);
    b.stroke();
    b.fillStyle = INK;
    b.font = 'bold 30px Georgia, serif';
    b.textAlign = 'center';
    b.fillText('The light is lit.', 640, 126);
    b.font = 'italic 16px Georgia, serif';
    b.fillText('The beam finds the supply boat — the evening is saved.', 640, 154);
    b.fillStyle = AMBER_DEEP;
    roundRect(b, 550, 176, 180, 38, 10);
    b.fill();
    b.fillStyle = '#fff7e0';
    b.font = 'bold 18px Georgia, serif';
    b.fillText('Play again', 640, 201);
    b.textAlign = 'left';
  }

  function draw(state) {
    if (!backdrop) paintBackdrop();
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.drawImage(backdrop, 0, 0);
    paintTelescope(ctx, state);
    paintChest(ctx, state);
    paintMira(ctx, state);
    paintLamp(ctx, state);
    hotspotGlow(ctx, state);
    paintTopBar(ctx, state);
    paintDialogue(ctx, state);
    paintInventory(ctx, state);
    if (state.screen === SCREEN_WON) paintWin(ctx, state);
  }

  resize();
  return { draw, resize };
}
