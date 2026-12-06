// The world of Low Tide Lantern: three painted scenes, a click-to-walk heroine,
// hotspots, an inventory, two gulls, a retired keeper who talks, and the four
// steps that relight the great lamp before the tide turns.
//
// Everything the player can do runs through `interact` / `useItemOn` below, so
// the screenshot staging (shots.js) plays the same rules a player does.

import {
  CAN_FILL,
  COLD_DRAIN,
  DRUM_OIL,
  FIRE_WARM,
  GULL_FEED_CALM,
  GULL_SHOO_CALM,
  GULL_STEAL_EVERY,
  OIL_DRAIN,
  OIL_DRAIN_STORM,
  SCORE,
  TIDE_SECONDS,
  WALK_SPEED,
} from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';
export const SCREEN_PAUSE = 'pause';

export const FLOOR_Y = { lamp: 584, cottage: 566, shore: 606 };

const BRAM_LINES = [
  'The lamp has been dark since the storm took the wick. The tide turns in twelve minutes, girl.',
  "Crank's rusted solid. Oil her first — the drum is upstairs, and the can is in your pocket.",
  "Spare wick's in my workbench drawer. Mind the gulls on the shore — they fancy anything shiny.",
  "Three brass gears and I'll fit you a storm lantern. Burns half the oil, and scares gulls proper.",
  "Flint's in the tide pool, if Pip the gull lets you near. Feed her crumbs — or shoo her with a bright light.",
  'When the wick is fitted and the flint struck, turn the crank and the lamp will burn again. Go on, now.',
];

export const ITEMS = {
  lantern: { name: 'Brass Lantern', blurb: 'Click to light it — it keeps the cold off, but drinks oil.' },
  stormlantern: { name: 'Storm Lantern', blurb: 'Burns half the oil and scares gulls. Bram’s finest work.' },
  oilcan: { name: 'Oil Can', blurb: 'Full of lamp oil. Click a rusted thing to oil it.' },
  flint: { name: 'Flint', blurb: 'Strikes a spark. The lamp needs it, once the wick is fitted.' },
  wick: { name: 'Spare Wick', blurb: 'A fresh wick for the great lamp.' },
  crumbs: { name: 'Crumbs', blurb: 'Stale bread. The gulls love these more than shiny things.' },
  gear: { name: 'Brass Gear', blurb: 'One of three. Bram can fit a storm lantern with three.' },
  key: { name: 'Silver Key', blurb: 'Dropped by a fed gull. Opens the keeper’s chest.' },
  driftwood: { name: 'Dry Driftwood', blurb: 'Burns hot. Feed it to the cottage fire for warmth.' },
  spyglass: { name: 'Keeper’s Spyglass', blurb: 'Bram’s old spyglass. Worth a fortune in stories.' },
};

/** The hotspots of each scene: rect, label, and what they do. `when` hides one. */
export function hotspotDefs() {
  return {
    lamp: [
      { id: 'lamp', x: 520, y: 118, w: 240, h: 268, label: 'The Great Lamp', icon: 'lamp' },
      { id: 'crank', x: 820, y: 420, w: 130, h: 140, label: 'The Rusted Crank', icon: 'gear' },
      { id: 'drum', x: 140, y: 420, w: 110, h: 160, label: 'Oil Drum', icon: 'drop' },
      { id: 'window', x: 960, y: 140, w: 160, h: 160, label: 'The Window', icon: 'eye' },
      { id: 'stairs-down', x: 56, y: 380, w: 104, h: 220, label: 'Stairs Down', icon: 'down' },
    ],
    cottage: [
      { id: 'bram', x: 372, y: 352, w: 128, h: 208, label: 'Old Bram', icon: 'talk' },
      { id: 'fire', x: 524, y: 404, w: 116, h: 156, label: 'The Fireplace', icon: 'flame' },
      { id: 'stairs-up', x: 596, y: 226, w: 104, h: 194, label: 'Stairs to the Lamp Room', icon: 'up' },
      { id: 'bench', x: 716, y: 396, w: 204, h: 164, label: "Bram's Workbench", icon: 'bench' },
      { id: 'pantry', x: 976, y: 356, w: 114, h: 204, label: 'The Pantry', icon: 'bread' },
      { id: 'drawer', x: 196, y: 436, w: 104, h: 124, label: 'The Stuck Drawer', icon: 'box' },
      { id: 'chest', x: 1128, y: 470, w: 112, h: 110, label: "The Keeper's Chest", icon: 'chest' },
      { id: 'door-shore', x: 36, y: 380, w: 100, h: 220, label: 'Door to the Shore', icon: 'door' },
    ],
    shore: [
      { id: 'nest', x: 948, y: 416, w: 172, h: 144, label: "Pip's Nest", icon: 'nest' },
      { id: 'pool', x: 700, y: 500, w: 200, h: 120, label: 'The Tide Pool', icon: 'pool' },
      { id: 'driftwood', x: 180, y: 500, w: 200, h: 120, label: 'Dry Driftwood', icon: 'wood' },
      { id: 'sea', x: 1050, y: 250, w: 200, h: 170, label: 'The Coming Tide', icon: 'wave' },
      { id: 'path-back', x: 36, y: 420, w: 104, h: 200, label: 'Path to the Cottage', icon: 'door' },
    ],
  };
}

export function createWorld(seed) {
  const rand = createRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) stars.push({ x: rand() * 1280, y: rand() * 300, r: 0.6 + rand() * 1.4, p: rand() * 6.28 });
  const wavePhase = rand() * 6.28;

  const state = {
    seed,
    stars,
    wavePhase,
    screen: SCREEN_TITLE,
    scene: 'cottage',
    time: 0,
    tide: TIDE_SECONDS,
    warmth: 100,
    oil: 100,
    lanternLit: false,
    score: 0,
    best: 0,
    objectives: { crank: false, wick: false, flint: false, light: false },
    flags: {
      drawerOiled: false, gearDrawer: false, gearPool: false, gearMoss: false,
      wickTaken: false, flintTaken: false, chestOpen: false, upgraded: false,
      driftwoodTaken: false, mossGone: false, pipGone: false,
    },
    inventory: [
      { id: 'lantern', count: 1 },
      { id: 'oilcan', count: 1 },
      { id: 'crumbs', count: 2 },
    ],
    oilInCan: CAN_FILL,
    selected: null,
    nara: { x: 640, y: FLOOR_Y.cottage, tx: 640, facing: 1, walking: false, bob: 0, stepAt: 0 },
    dialogue: null,
    thought: null,
    log: ['The storm took the wick. The tide turns soon.'],
    gulls: [
      { id: 'pip', name: 'PIP', scene: 'shore', x: 1034, y: 452, mischief: 100, state: 'perched', stealAt: GULL_STEAL_EVERY },
      { id: 'moss', name: 'MOSS', scene: 'shore', x: 280, y: 512, mischief: 60, state: 'perched', stealAt: GULL_STEAL_EVERY + 4 },
    ],
    pantry: 6,
    pantryAt: 0,
    drum: DRUM_OIL,
    hover: null,
    highlight: -1,
    pending: null,
    pendingItem: null,
    wonAt: 0,
    finalScore: 0,
  };
  return state;
}

/* ---------------- inventory helpers ---------------- */

export function itemCount(state, id) {
  const found = state.inventory.find((i) => i.id === id);
  return found ? found.count : 0;
}

export function hasItem(state, id) {
  return itemCount(state, id) > 0;
}

export function giveItem(state, id, n) {
  const found = state.inventory.find((i) => i.id === id);
  if (found) found.count += n || 1;
  else state.inventory.push({ id, count: n || 1 });
}

export function takeItem(state, id, n) {
  const found = state.inventory.find((i) => i.id === id);
  if (!found) return false;
  found.count -= n || 1;
  if (found.count <= 0) state.inventory = state.inventory.filter((i) => i.id !== id);
  if (state.selected === id && !hasItem(state, id)) state.selected = null;
  return true;
}

export function addScore(state, points, why) {
  state.score += points;
  if (why) say(state, `+${points} — ${why}`);
}

export function say(state, text) {
  state.log.push(text);
  if (state.log.length > 5) state.log.shift();
}

export function think(state, text) {
  state.thought = { text, until: state.time + 4 };
}

export function objectivesDone(state) {
  return Object.values(state.objectives).filter(Boolean).length;
}

/* ---------------- dialogue ---------------- */

export function talkToBram(state) {
  state.dialogue = { speaker: 'Old Bram', lines: BRAM_LINES, idx: 0 };
}

export function advanceDialogue(state) {
  if (!state.dialogue) return;
  state.dialogue.idx += 1;
  if (state.dialogue.idx >= state.dialogue.lines.length) state.dialogue = null;
}

/* ---------------- movement ---------------- */

export function walkTo(state, x) {
  const floor = FLOOR_Y[state.scene];
  state.nara.tx = Math.max(60, Math.min(1220, x));
  state.nara.y = floor;
  state.nara.walking = true;
}

export function hotspotAt(state, x, y) {
  const defs = hotspotDefs()[state.scene];
  for (const h of defs) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  if (y < 648 || y > 706) return -1;
  const slot = Math.floor((x - 300) / 84);
  return slot >= 0 && slot < 8 ? slot : -1;
}

/* ---------------- the rules: what a hotspot does ---------------- */

export function interact(state, hotspot, audio) {
  const id = hotspot.id;
  const done = (text) => {
    if (audio) audio.click();
    return text;
  };
  switch (id) {
    case 'lamp': {
      if (state.objectives.light) return done('The great lamp burns bright. The ships will see it.');
      if (!state.objectives.crank) return done('The crank is rusted solid. Oil it first, or the lamp can never turn.');
      if (!state.objectives.wick) return done('The lamp has no wick. Bram keeps a spare at his workbench.');
      if (!state.objectives.flint) {
        if (state.selected === 'flint' && hasItem(state, 'flint')) {
          takeItem(state, 'flint', 1);
          if (audio) audio.strike();
          state.objectives.flint = true;
          state.objectives.light = true;
          state.finalScore = state.score + 200 + Math.floor(state.tide);
          state.score = state.finalScore;
          state.screen = SCREEN_WIN;
          state.wonAt = state.time;
          say(state, 'The great lamp is lit! +200, and the tide bonus.');
          if (audio) audio.win();
          return 'lit';
        }
        return done('The wick is fitted. Strike the flint to light it — the flint is in the tide pool.');
      }
      return done('The great lamp burns bright.');
    }
    case 'crank': {
      if (state.objectives.crank) {
        think(state, 'Nara: The crank turns smooth now. One good pull will light the lamp.');
        return done('The crank is oiled and ready.');
      }
      if (state.selected === 'oilcan') return useItemOn(state, 'oilcan', hotspot, audio);
      think(state, 'Nara: Rusted solid. It needs oil — my can is full.');
      return done('The crank will not budge. It needs oil.');
    }
    case 'drum': {
      if (state.drum <= 0) {
        think(state, 'Nara: The drum is empty. The tide will have to wait for no one.');
        return done('The drum is empty.');
      }
      const take = Math.min(CAN_FILL - state.oilInCan, state.drum);
      if (take <= 0) {
        think(state, 'Nara: My can is already full.');
        return done('The can is already full.');
      }
      state.oilInCan += take;
      state.drum -= take;
      if (audio) audio.pour();
      say(state, `Refilled the oil can (${state.oilInCan} oil).`);
      return done('refilled');
    }
    case 'window': {
      think(state, 'Nara: The sea is coming in fast. Twelve minutes, maybe less.');
      return done('The tide creeps up the rocks.');
    }
    case 'stairs-down':
      state.scene = 'cottage';
      state.nara.x = 660;
      state.nara.tx = 660;
      state.nara.y = FLOOR_Y.cottage;
      state.pending = null;
      return done('down');
    case 'stairs-up':
      state.scene = 'lamp';
      state.nara.x = 120;
      state.nara.tx = 120;
      state.nara.y = FLOOR_Y.lamp;
      state.pending = null;
      return done('up');
    case 'door-shore':
      state.scene = 'shore';
      state.nara.x = 120;
      state.nara.tx = 120;
      state.nara.y = FLOOR_Y.shore;
      state.pending = null;
      return done('shore');
    case 'path-back':
      state.scene = 'cottage';
      state.nara.x = 120;
      state.nara.tx = 120;
      state.nara.y = FLOOR_Y.cottage;
      state.pending = null;
      return done('cottage');
    case 'bram':
      talkToBram(state);
      if (audio) audio.talk();
      return done('talk');
    case 'fire': {
      if (state.selected === 'driftwood') return useItemOn(state, 'driftwood', hotspot, audio);
      think(state, 'Nara: The fire is warm. My hands stop shaking near it.');
      return done('The fire crackles.');
    }
    case 'bench': {
      if (!state.flags.wickTaken) {
        state.flags.wickTaken = true;
        giveItem(state, 'wick', 1);
        if (audio) audio.pickup();
        say(state, 'Found a spare wick in the workbench drawer.');
        return done('wick');
      }
      if (state.flags.upgraded) {
        think(state, 'Nara: The storm lantern is the best work Bram ever did.');
        return done('The bench is tidy.');
      }
      if (itemCount(state, 'gear') >= 3) {
        state.flags.upgraded = true;
        takeItem(state, 'gear', 3);
        takeItem(state, 'lantern', 1);
        giveItem(state, 'stormlantern', 1);
        state.lanternLit = false;
        addScore(state, SCORE.upgrade, 'Storm Lantern fitted');
        if (audio) audio.clank();
        say(state, 'Bram fitted the storm lantern — half the oil, and gulls hate it.');
        return done('upgraded');
      }
      think(state, `Nara: Three brass gears and Bram will fit a storm lantern. I have ${itemCount(state, 'gear')}.`);
      return done('The bench waits for three brass gears.');
    }
    case 'pantry': {
      if (state.pantry <= 0) {
        think(state, 'Nara: The pantry is bare. It restocks a little, given time.');
        return done('The pantry is empty for now.');
      }
      const take = Math.min(2, state.pantry);
      state.pantry -= take;
      giveItem(state, 'crumbs', take);
      if (audio) audio.pickup();
      say(state, `Took ${take} crumbs from the pantry.`);
      return done('crumbs');
    }
    case 'drawer': {
      if (!state.flags.drawerOiled) {
        if (state.selected === 'oilcan') return useItemOn(state, 'oilcan', hotspot, audio);
        think(state, 'Nara: Stuck fast. A drop of oil would free it.');
        return done('The drawer is stuck.');
      }
      if (!state.flags.gearDrawer) {
        state.flags.gearDrawer = true;
        giveItem(state, 'gear', 1);
        addScore(state, SCORE.gearFound, 'Brass gear found');
        if (audio) audio.pickup();
        say(state, 'A brass gear was hiding in the drawer!');
        return done('gear');
      }
      think(state, 'Nara: Nothing left but dust and a bent nail.');
      return done('The drawer is empty.');
    }
    case 'chest': {
      if (state.flags.chestOpen) {
        think(state, 'Nara: The spyglass is mine now. Bram will pretend not to mind.');
        return done('The chest stands open.');
      }
      if (state.selected === 'key') return useItemOn(state, 'key', hotspot, audio);
      think(state, 'Nara: Locked. The key is silver — a gull probably has it.');
      return done("The chest is locked.");
    }
    case 'nest': {
      const gull = state.gulls.find((g) => g.id === 'pip');
      if (gull.state === 'fled') {
        think(state, 'Nara: Pip is gone. The nest holds nothing but feathers.');
        return done('The nest is empty.');
      }
      if (state.selected === 'crumbs') return useItemOn(state, 'crumbs', hotspot, audio);
      if (state.selected === 'stormlantern' || (state.selected === 'lantern' && state.flags.upgraded)) {
        return useItemOn(state, 'stormlantern', hotspot, audio);
      }
      think(state, 'Nara: Pip guards the tide pool. Crumbs, or a very bright light, might move her.');
      return done('Pip the gull blocks the way, wings spread.');
    }
    case 'pool': {
      const gull = state.gulls.find((g) => g.id === 'pip');
      if (gull.state !== 'fled') {
        think(state, 'Nara: Pip will peck my hand off if I reach in now.');
        return done('Pip the gull blocks the tide pool.');
      }
      if (!state.flags.flintTaken) {
        state.flags.flintTaken = true;
        giveItem(state, 'flint', 1);
        if (audio) audio.pickup();
        say(state, 'Found the flint in the tide pool.');
      } else if (!state.flags.gearPool) {
        state.flags.gearPool = true;
        giveItem(state, 'gear', 1);
        addScore(state, SCORE.gearFound, 'Brass gear found');
        if (audio) audio.pickup();
        say(state, 'A brass gear glints under the water!');
      } else {
        think(state, 'Nara: Nothing left but anemones and cold water.');
        return done('The pool is picked clean.');
      }
      return done('pool');
    }
    case 'driftwood': {
      const gull = state.gulls.find((g) => g.id === 'moss');
      if (gull.state !== 'fled' && state.selected !== 'crumbs' && !state.flags.driftwoodTaken) {
        think(state, 'Nara: Moss the gull is perched on it, eyeing my crumbs.');
        return done('Moss the gull guards the driftwood.');
      }
      if (state.flags.driftwoodTaken) {
        think(state, 'Nara: Only wet sand where the driftwood was.');
        return done('The driftwood is gone.');
      }
      if (state.selected === 'crumbs') return useItemOn(state, 'crumbs', hotspot, audio);
      state.flags.driftwoodTaken = true;
      giveItem(state, 'driftwood', 1);
      if (audio) audio.pickup();
      say(state, 'Gathered dry driftwood for the fire.');
      return done('driftwood');
    }
    case 'sea': {
      think(state, `Nara: The tide turns in ${Math.ceil(state.tide / 60)} minutes. The ships are out there, blind.`);
      return done('The sea creeps closer.');
    }
    default:
      return done('nothing');
  }
}

/** Use an inventory item on a hotspot. Returns a short tag for the caller. */
export function useItemOn(state, itemId, hotspot, audio) {
  const id = hotspot.id;
  if (itemId === 'oilcan') {
    if (id === 'crank' && !state.objectives.crank) {
      if (state.oilInCan < 10) {
        think(state, 'Nara: Not enough oil in the can. The drum upstairs can fill it.');
        return 'no-oil';
      }
      state.oilInCan -= 10;
      state.objectives.crank = true;
      addScore(state, SCORE.oilCrank, 'Crank oiled');
      if (audio) audio.clank();
      say(state, 'The crank turns smooth as butter now.');
      return 'oiled';
    }
    if (id === 'drawer' && !state.flags.drawerOiled) {
      if (state.oilInCan < 5) {
        think(state, 'Nara: Not enough oil in the can.');
        return 'no-oil';
      }
      state.oilInCan -= 5;
      state.flags.drawerOiled = true;
      if (audio) audio.clank();
      say(state, 'The drawer slides open with a sigh.');
      return 'oiled-drawer';
    }
    think(state, 'Nara: Oil would only make a mess here.');
    return 'no-use';
  }
  if (itemId === 'wick' && id === 'lamp') {
    if (!state.objectives.crank) {
      think(state, 'Nara: The crank is rusted — the wick can wait until it turns.');
      return 'no-use';
    }
    if (state.objectives.wick) {
      think(state, 'Nara: The wick is already fitted.');
      return 'no-use';
    }
    takeItem(state, 'wick', 1);
    state.objectives.wick = true;
    addScore(state, SCORE.fitWick, 'Wick fitted');
    if (audio) audio.pickup();
    say(state, 'The new wick sits snug in the great lamp.');
    return 'wicked';
  }
  if (itemId === 'flint' && id === 'lamp') {
    if (!state.objectives.wick) {
      think(state, 'Nara: No wick to light yet.');
      return 'no-use';
    }
    return interact(state, hotspot, audio);
  }
  if (itemId === 'crumbs' && (id === 'nest' || id === 'driftwood')) {
    const gullId = id === 'nest' ? 'pip' : 'moss';
    const gull = state.gulls.find((g) => g.id === gullId);
    if (!gull || gull.state === 'fled') return 'no-use';
    if (!hasItem(state, 'crumbs')) {
      think(state, 'Nara: No crumbs left. The pantry restocks, given time.');
      return 'no-crumbs';
    }
    takeItem(state, 'crumbs', 1);
    gull.mischief -= GULL_FEED_CALM;
    addScore(state, SCORE.feedGull, `Fed ${gull.name}`);
    if (audio) audio.squawk();
    say(state, `${gull.name} the gull snatches the crumbs.`);
    calmGull(state, gull, audio);
    return 'fed';
  }
  if ((itemId === 'stormlantern' || itemId === 'lantern') && id === 'nest') {
    const gull = state.gulls.find((g) => g.id === 'pip');
    if (!gull || gull.state === 'fled') return 'no-use';
    if (!state.flags.upgraded) {
      think(state, 'Nara: My brass lantern is too dim to scare her. Bram’s storm lantern would.');
      return 'too-dim';
    }
    if (!state.lanternLit) {
      think(state, 'Nara: The storm lantern is dark. Light it first — click it in my pack.');
      return 'dark';
    }
    gull.mischief -= GULL_SHOO_CALM;
    if (audio) audio.squawk();
    say(state, 'The storm lantern’s glare sends Pip hopping back.');
    calmGull(state, gull, audio);
    return 'shooed';
  }
  if (itemId === 'key' && id === 'chest') {
    takeItem(state, 'key', 1);
    state.flags.chestOpen = true;
    giveItem(state, 'spyglass', 1);
    addScore(state, SCORE.chest, 'Keeper’s chest opened');
    if (audio) audio.clank();
    say(state, 'The chest opens: Bram’s old spyglass, wrapped in oilcloth.');
    return 'chest';
  }
  if (itemId === 'driftwood' && id === 'fire') {
    takeItem(state, 'driftwood', 1);
    state.warmth = Math.min(100, state.warmth + 30);
    if (audio) audio.pour();
    say(state, 'The driftwood catches — the fire roars, +30 warmth.');
    return 'burned';
  }
  think(state, `Nara: The ${ITEMS[itemId].name.toLowerCase()} won't help here.`);
  return 'no-use';
}

function calmGull(state, gull, audio) {
  if (gull.mischief > 0) return;
  gull.mischief = 0;
  gull.state = 'fled';
  addScore(state, SCORE.gullFled, `${gull.name} flew off`);
  if (gull.id === 'pip') {
    state.flags.pipGone = true;
    giveItem(state, 'key', 1);
    say(state, 'Pip drops something silver as she flies off — a key!');
  } else {
    state.flags.mossGone = true;
    state.flags.gearMoss = true;
    giveItem(state, 'gear', 1);
    addScore(state, SCORE.gearFound, 'Brass gear found');
    say(state, 'Moss leaves a brass gear behind in the sand!');
  }
  if (audio) audio.squawk();
}

/* ---------------- the clock: one fixed step ---------------- */

export function step(state, dt, audio) {
  if (state.screen !== SCREEN_PLAY) return;
  state.time += dt;

  // The tide never waits.
  state.tide -= dt;
  if (state.tide <= 0) {
    state.tide = 0;
    state.screen = SCREEN_LOSE;
    state.finalScore = state.score;
    if (audio) audio.lose();
    say(state, 'The tide turned. The ships passed in darkness.');
    return;
  }

  // Warmth: cold in the lamp room and on the shore, warm by the cottage fire.
  const cold = state.scene !== 'cottage';
  const lit = state.lanternLit && state.oil > 0;
  if (state.scene === 'cottage') {
    state.warmth = Math.min(100, state.warmth + FIRE_WARM * dt);
  } else if (cold) {
    state.warmth -= COLD_DRAIN * (lit ? 0.5 : 1) * dt;
  }
  if (state.warmth <= 0) {
    state.warmth = 60;
    state.scene = 'cottage';
    state.nara.x = 580;
    state.nara.tx = 580;
    state.nara.y = FLOOR_Y.cottage;
    state.pending = null;
    addScore(state, SCORE.warmthRescue, 'Stumbled back to the fire');
    say(state, 'Too cold — Nara stumbles back to the cottage fire.');
  }

  // Lantern oil burns while lit.
  if (state.lanternLit) {
    const drain = state.flags.upgraded ? OIL_DRAIN_STORM : OIL_DRAIN;
    state.oil = Math.max(0, state.oil - drain * dt);
    if (state.oil <= 0) {
      state.lanternLit = false;
      say(state, 'The lantern sputters out — no oil left.');
    }
  }

  // The pantry restocks a little, given time.
  if (state.time - state.pantryAt > 60 && state.pantry < 6) {
    state.pantry += 1;
    state.pantryAt = state.time;
  }

  // Gulls steal crumbs from a player who lingers near the nest.
  for (const gull of state.gulls) {
    if (gull.state !== 'perched' || gull.scene !== state.scene) continue;
    const near = Math.abs(state.nara.x - gull.x) < 220;
    if (!near) continue;
    gull.stealAt -= dt;
    if (gull.stealAt <= 0) {
      gull.stealAt = GULL_STEAL_EVERY;
      if (hasItem(state, 'crumbs')) {
        takeItem(state, 'crumbs', 1);
        say(state, `${gull.name} the gull snatches a crumb from your pack!`);
        if (audio) audio.squawk();
      }
    }
  }

  // Nara walks toward her target.
  const nara = state.nara;
  if (nara.walking) {
    const dx = nara.tx - nara.x;
    const stepLen = WALK_SPEED * dt;
    if (Math.abs(dx) <= stepLen) {
      nara.x = nara.tx;
      nara.walking = false;
      if (state.pending) {
        const job = state.pending;
        state.pending = null;
        if (state.pendingItem && state.pendingItem.hotspot === job) {
          // Arrived to use an item: use it now, not from across the room.
          const use = state.pendingItem;
          state.pendingItem = null;
          const used = useItemOn(state, use.item, job, audio);
          if (used === 'no-use') interact(state, job, audio);
          else state.selected = null;
        } else {
          state.pendingItem = null;
          interact(state, job, audio);
        }
      }
    } else {
      nara.x += Math.sign(dx) * stepLen;
      nara.facing = Math.sign(dx);
      nara.bob += dt * 10;
      if (Math.floor(nara.bob) !== Math.floor(nara.bob - dt * 10) && audio && Math.abs(dx) > 40) audio.step();
    }
  }

  if (state.thought && state.time > state.thought.until) state.thought = null;
}

/** Click a hotspot: walk there first, then act — unless already close. */
export function clickHotspot(state, hotspot, audio) {
  const cx = hotspot.x + hotspot.w / 2;
  state.pendingItem = null;
  if (Math.abs(state.nara.x - cx) < 110 && !state.nara.walking) {
    interact(state, hotspot, audio);
  } else {
    state.pending = hotspot;
    walkTo(state, cx);
  }
}

/**
 * Click a hotspot with an item selected: walk there first, then use the item
 * on arrival — an item is never used from across the room, so the gulls'
 * crumb-stealing (only within 220 px of the nest) cannot be bypassed by
 * feeding from afar. Returns 'walking' while Nara is on her way, else the
 * useItemOn result ('no-use' falls back to a plain interact).
 */
export function clickHotspotWithItem(state, hotspot, itemId, audio) {
  const cx = hotspot.x + hotspot.w / 2;
  if (Math.abs(state.nara.x - cx) < 110 && !state.nara.walking) {
    const used = useItemOn(state, itemId, hotspot, audio);
    if (used === 'no-use') interact(state, hotspot, audio);
    return used;
  }
  state.pendingItem = { item: itemId, hotspot };
  state.pending = hotspot;
  walkTo(state, cx);
  return 'walking';
}

/** Toggle the lantern lit (clicking it in the inventory). */
export function toggleLantern(state, audio) {
  if (state.oil <= 0) {
    think(state, 'Nara: No oil left. The drum upstairs can fill my can — but the lantern drinks from its own tank.');
    state.oil = Math.min(100, state.oil + state.oilInCan);
    state.oilInCan = 0;
    if (state.oil > 0) say(state, 'Poured the can into the lantern.');
    return;
  }
  state.lanternLit = !state.lanternLit;
  if (audio) audio.click();
  say(state, state.lanternLit ? 'The lantern is lit.' : 'The lantern is dark.');
}

/** Start a fresh game from the title screen. */
export function reset(state) {
  const fresh = createWorld(state.seed);
  fresh.best = state.best;
  Object.keys(fresh).forEach((k) => {
    state[k] = fresh[k];
  });
  state.screen = SCREEN_PLAY;
}
