// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between two screens:
// play and won, and the win panel's button starts it over.
//
// ?shot=start|play|end stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createState, tick } from './state.js';
import { createRenderer } from './render.js';
import { createInput, pickItem, useHotspot } from './input.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const sound = createSound();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const state = stageShot(name);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = createState();

  // Restart fills the same state object with a fresh game, so the input handlers that
  // already hold it keep working.
  function restart() {
    const fresh = createState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
    announce('A new evening. The lamp is dark, the chest is locked, and the letter waits in your pocket.');
  }

  function onUseHotspot(hotspot) {
    const before = state.stepsDone;
    const wasLit = state.lampLit;
    useHotspot(state, hotspot);
    announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
    if (state.lampLit && !wasLit) sound.win();
    else if (state.stepsDone > before) sound.chime();
    else sound.click();
  }

  function onPickItem(id) {
    const before = state.dialogue.text;
    pickItem(state, id);
    if (state.dialogue.text !== before) announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
    sound.click();
  }

  createInput(canvas, state, {
    restart,
    useHotspot: onUseHotspot,
    pickItem: onPickItem,
  });

  let last = performance.now();
  let accumulator = 0;
  const MAX_FRAME = 0.25;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      tick(state, STEP);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  window.addEventListener('resize', () => renderer.resize());

  announce('The Lighthouse Keeper\'s Last Letter. Click the telescope, the sea-chest, or the lamp. Tab moves between them.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
