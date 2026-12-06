// Keyboard and pointer input. Clicks arrive in logical 1280x720 coordinates
// (the canvas is scaled to the window); one-shot presses are queued as bit
// flags and taken once by the loop, so a press between frames is never lost
// and never counted twice. Tab cycles hotspots, Enter activates, 1-8 pick an
// inventory item, Esc pauses, M mutes, R restarts an ended game.

import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_NEXT_HOTSPOT = 4;
export const ACTION_PREV_HOTSPOT = 8;
export const ACTION_RESTART = 16;
export const ACTION_MUTE = 32;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['Escape', 'KeyP']);
const RESTART = new Set(['KeyR']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas, onPointer) {
  let actions = 0;
  let digit = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Tab') {
      if (!event.repeat) actions |= event.shiftKey ? ACTION_PREV_HOTSPOT : ACTION_NEXT_HOTSPOT;
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (/^Digit[1-8]$/.test(event.code)) {
      digit = Number(event.code.slice(5));
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    onPointer(toLogical(event), event.button);
  });
  canvas.addEventListener('pointermove', (event) => {
    onPointer(toLogical(event), -1);
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** A digit key (1-8) pressed since the last call, or 0. */
    takeDigit() {
      const taken = digit;
      digit = 0;
      return taken;
    },
  };
}
