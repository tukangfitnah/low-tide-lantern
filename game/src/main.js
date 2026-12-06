// Low Tide Lantern — the loop. A fixed 60 Hz simulation, a canvas that paints
// a 1280x720 logical field, and mouse + keyboard play. `?seed=N` repeats the
// world; `?shot=title|cottage|shore|win` stages one frozen frame for the
// screenshots (the clock does not run in shot mode, so the frame repeats
// byte for byte).

import { BEST_KEY, FIELD, STEP } from './config.js';
import { createAudio } from './audio.js';
import {
  ACTION_CONFIRM,
  ACTION_MUTE,
  ACTION_NEXT_HOTSPOT,
  ACTION_PAUSE,
  ACTION_PREV_HOTSPOT,
  ACTION_RESTART,
  createInput,
} from './input.js';
import { draw } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';
import {
  SCREEN_LOSE,
  SCREEN_PAUSE,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  advanceDialogue,
  clickHotspot,
  clickHotspotWithItem,
  createWorld,
  hotspotAt,
  hotspotDefs,
  inventorySlotAt,
  reset,
  step,
  toggleLantern,
  walkTo,
} from './world.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotName = params.get('shot');
const shotMode = shotName !== null;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const audio = createAudio();
const state = createWorld(seed);
try {
  state.best = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
} catch {
  state.best = 0;
}

if (shotMode) {
  const staged = stageShot(shotName, state);
  state.screen = staged.screen;
  state.time = SHOT_TIME;
}

const statusEl = document.getElementById('status');
function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    try {
      localStorage.setItem(BEST_KEY, String(state.best));
    } catch {
      // A browser that refuses storage still plays fine.
    }
  }
}

function startGame() {
  audio.unlock();
  state.screen = SCREEN_PLAY;
  announce('The game has begun. Relight the great lamp before the tide turns.');
}

function selectSlot(index) {
  const item = state.inventory[index];
  if (!item) return;
  // Changing the selection cancels a queued item use: Nara only ever uses
  // the item that was selected when the hotspot was clicked.
  state.pendingItem = null;
  if (item.id === 'lantern' || item.id === 'stormlantern') {
    toggleLantern(state, audio);
    return;
  }
  state.selected = state.selected === item.id ? null : item.id;
  audio.click();
}

function onPointer(pos, button) {
  if (button === -1) {
    // Hover: track the hotspot under the cursor.
    if (state.screen === SCREEN_PLAY) {
      const h = hotspotAt(state, pos.x, pos.y);
      state.hover = h ? h.id : null;
    }
    return;
  }
  if (button !== 0) return;
  audio.unlock();
  if (state.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) return;
  if (state.screen === SCREEN_PAUSE) {
    state.screen = SCREEN_PLAY;
    return;
  }
  if (state.dialogue) {
    // Clicking anywhere advances the dialogue.
    advanceDialogue(state);
    audio.click();
    return;
  }
  const slot = inventorySlotAt(pos.x, pos.y);
  if (slot >= 0) {
    selectSlot(slot);
    return;
  }
  const hotspot = hotspotAt(state, pos.x, pos.y);
  if (hotspot) {
    if (state.selected) {
      // An item is never used from across the room: Nara walks to the
      // hotspot first and the item is used on arrival (world.js step).
      const used = clickHotspotWithItem(state, hotspot, state.selected, audio);
      if (used !== 'walking' && used !== 'no-use') state.selected = null;
    } else {
      clickHotspot(state, hotspot, audio);
    }
    return;
  }
  // Empty floor: walk there (and drop any queued item use).
  state.pending = null;
  state.pendingItem = null;
  walkTo(state, pos.x);
  audio.click();
}

const input = createInput(canvas, onPointer);

function cycleHighlight(dir) {
  const defs = hotspotDefs()[state.scene];
  if (defs.length === 0) return;
  state.highlight = ((state.highlight + dir) % defs.length + defs.length) % defs.length;
  state.hover = defs[state.highlight].id;
  announce(`Hotspot: ${defs[state.highlight].label}`);
}

function handleActions() {
  const actions = input.takeActions();
  const digit = input.takeDigit();
  if (digit > 0 && state.screen === SCREEN_PLAY) selectSlot(digit - 1);
  if (actions & ACTION_MUTE) {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
  if (actions & ACTION_RESTART && (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE)) {
    saveBest();
    reset(state);
    announce('A new night begins.');
    return;
  }
  if (actions & ACTION_CONFIRM) {
    if (state.screen === SCREEN_TITLE) startGame();
    else if (state.dialogue) {
      advanceDialogue(state);
      audio.click();
    } else if (state.screen === SCREEN_PLAY && state.highlight >= 0) {
      const defs = hotspotDefs()[state.scene];
      const h = defs[state.highlight];
      if (state.selected) {
        const used = clickHotspotWithItem(state, h, state.selected, audio);
        if (used !== 'walking' && used !== 'no-use') state.selected = null;
      } else {
        clickHotspot(state, h, audio);
      }
    }
  }
  if (actions & ACTION_PAUSE) {
    if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSE;
    else if (state.screen === SCREEN_PAUSE) state.screen = SCREEN_PLAY;
  }
  if (actions & ACTION_NEXT_HOTSPOT) cycleHighlight(1);
  if (actions & ACTION_PREV_HOTSPOT) cycleHighlight(-1);
  if ((state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) && state.best < state.finalScore) {
    saveBest();
  }
}

let last = performance.now();
let acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (shotMode) {
    // A staged shot never advances: the same seed paints the same frame.
    draw(ctx, state);
    return;
  }
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  handleActions();
  acc += dt;
  while (acc >= STEP) {
    step(state, STEP, audio);
    acc -= STEP;
  }
  draw(ctx, state);
}

requestAnimationFrame(frame);

// A handle for scripted play-tests (CDP): the state, and the world's actions.
window.__game = { state, audio };
