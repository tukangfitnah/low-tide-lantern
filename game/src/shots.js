// The screenshot scenes behind ?shot=title|cottage|shore|win. Each one builds
// its frame from the same state the player reaches — inventory through
// giveItem, objectives through the world's own flags, dialogue through
// talkToBram — then freezes the clock, so the same seed always paints the
// same frame. No randomness is read while staging.

import { FLOOR_Y, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createWorld, giveItem, say, talkToBram } from './world.js';

/** The clock is frozen at this value for every staged shot. */
export const SHOT_TIME = 12.5;

function base(seed) {
  const world = createWorld(seed);
  world.screen = SCREEN_PLAY;
  world.time = SHOT_TIME;
  return world;
}

function cottageShot(world) {
  world.scene = 'cottage';
  world.nara.x = 300;
  world.nara.tx = 300;
  world.nara.y = FLOOR_Y.cottage;
  world.nara.facing = 1;
  // Score a real player could hold here: crank oiled +50, drawer gear +25.
  // (No more: wick taken scores nothing, and only the drawer gear exists yet.)
  world.score = 75;
  world.tide = 660;
  world.objectives.crank = true;
  world.warmth = 82;
  world.oil = 64;
  // Can: 50 - 10 (crank) - 5 (drawer) = 35.
  world.oilInCan = 35;
  world.pantry = 4;
  world.flags.wickTaken = true;
  world.flags.drawerOiled = true;
  world.flags.gearDrawer = true;
  giveItem(world, 'wick', 1);
  giveItem(world, 'crumbs', 2);
  giveItem(world, 'gear', 1);
  world.log = [];
  say(world, 'The crank turns smooth as butter now.');
  say(world, 'Found a spare wick in the workbench drawer.');
  say(world, 'A brass gear was hiding in the drawer!');
  talkToBram(world);
  // Line 4/6 (gears for the storm lantern): the earlier lines claim the crank
  // is still rusted / the wick still in the drawer, which this state contradicts.
  world.dialogue.idx = 3;
  return { screen: SCREEN_PLAY, best: 0 };
}

function shoreShot(world) {
  world.scene = 'shore';
  world.nara.x = 880;
  world.nara.tx = 880;
  world.nara.y = FLOOR_Y.shore;
  world.nara.facing = 1;
  world.lanternLit = true;
  // Score a real player could hold here: crank 50 + wick 75 + drawer gear 25
  // + Pip fed twice 50. (Pip still perched, so no pool gear, no key, no chest,
  // no upgrade — and only the one drawer gear can be held.)
  world.score = 200;
  world.objectives.crank = true;
  world.objectives.wick = true;
  world.warmth = 61;
  world.oil = 28;
  // Can: 50 - 10 (crank) - 5 (drawer) = 35.
  world.oilInCan = 35;
  world.tide = 320;
  world.pantry = 4;
  world.flags.wickTaken = true;
  world.flags.drawerOiled = true;
  world.flags.gearDrawer = true;
  world.flags.driftwoodTaken = true;
  // Crumbs: 2 start + 2 pantry - 2 fed to Pip = 2 (no extra given).
  giveItem(world, 'gear', 1);
  giveItem(world, 'driftwood', 1);
  const pip = world.gulls.find((g) => g.id === 'pip');
  // Mischief after exactly two feeds: 100 - 34 - 34 = 32.
  pip.mischief = 32;
  world.log = [];
  say(world, 'Pip the gull snatches the crumbs.');
  say(world, 'Gathered dry driftwood for the fire.');
  say(world, 'The tide pool glints — something is in there.');
  return { screen: SCREEN_PLAY, best: 0 };
}

function winShot(world) {
  world.scene = 'lamp';
  // Nara stands left of the low end card, so the lit lamp stays visible.
  world.nara.x = 200;
  world.nara.tx = 200;
  world.nara.y = FLOOR_Y.lamp;
  world.nara.facing = 1;
  world.lanternLit = true;
  world.objectives.crank = true;
  world.objectives.wick = true;
  world.objectives.flint = true;
  world.objectives.light = true;
  // Final score a real optimal play can reach at this tide: every action
  // point (crank 50 + wick 75 + 5 feeds 125 + 3 gears 75 + upgrade 100 +
  // chest 150 + 2 gulls fled 80 = 655) + light 200 + tide bonus 595 = 1450.
  // Won at 125 s, so tide 720 - 125 = 595.
  world.score = 1450;
  world.finalScore = 1450;
  world.best = 1450;
  world.wonAt = 125;
  world.warmth = 74;
  world.oil = 41;
  world.tide = 595;
  world.log = [];
  say(world, 'The new wick sits snug in the great lamp.');
  say(world, 'The great lamp is lit! +200, and the tide bonus.');
  world.screen = SCREEN_WIN;
  return { screen: SCREEN_WIN, best: 1450 };
}

/**
 * Set `world` to the named scene (title, cottage, shore or win; any other name
 * is title) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  if (name === 'cottage') return cottageShot(world);
  if (name === 'shore') return shoreShot(world);
  if (name === 'win') return winShot(world);
  world.screen = SCREEN_TITLE;
  world.time = SHOT_TIME;
  return { screen: SCREEN_TITLE, best: 0 };
}

export { base };
