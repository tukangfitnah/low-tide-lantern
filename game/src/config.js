// Low Tide Lantern — every tuning number, colour and piece of copy in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** How fast Nara walks, in logical pixels per second. */
export const WALK_SPEED = 260;

/** The tide turns this many seconds after the game starts. */
export const TIDE_SECONDS = 720;

/** Warmth drains this fast per second in a cold place; the cottage fire restores it. */
export const COLD_DRAIN = 1.1;
export const FIRE_WARM = 6;

/** Lantern oil drains this fast per second while the lantern is lit. */
export const OIL_DRAIN = 0.9;
export const OIL_DRAIN_STORM = 0.45;

/** The oil drum in the lamp room holds this much oil in total. */
export const DRUM_OIL = 100;
/** One refill of the oil can takes this much from the drum. */
export const CAN_FILL = 50;

/** A gull steals a crumb this often (seconds) while the player lingers near its nest. */
export const GULL_STEAL_EVERY = 8;
/** Feeding a gull drops its mischief by this much; shooing with the storm lantern by this. */
export const GULL_FEED_CALM = 34;
export const GULL_SHOO_CALM = 50;

export const SCORE = {
  oilCrank: 50,
  fitWick: 75,
  lightLamp: 200,
  feedGull: 25,
  gearFound: 25,
  upgrade: 100,
  chest: 150,
  gullFled: 40,
  warmthRescue: -50,
};

/** The four steps that relight the great lamp, in order. */
export const OBJECTIVES = [
  { id: 'crank', label: 'Oil the rusted crank' },
  { id: 'wick', label: 'Fit a new wick' },
  { id: 'flint', label: 'Strike the flint' },
  { id: 'light', label: 'Turn the crank — light the lamp' },
];

export const PALETTE = {
  duskTop: '#1a2340',
  duskMid: '#3a3f6e',
  duskLow: '#c96f3f',
  horizon: '#e8a35c',
  seaDeep: '#16283e',
  seaLight: '#2c4a68',
  moon: '#f4ead2',
  star: '#dfe6ff',
  stone: '#8d8578',
  stoneDark: '#6b6357',
  towerRed: '#a8442f',
  wood: '#6e4f2e',
  woodLight: '#8a653c',
  floor: '#4a3826',
  fire: '#ff9a3c',
  fireHot: '#ffd23c',
  lampGlow: '#ffe9a8',
  text: '#f2ead8',
  muted: '#b9ac93',
  panel: '#1d2438',
  panelEdge: '#4a5578',
  gold: '#e8b64c',
  danger: '#e5534b',
  good: '#7fc97f',
  gull: '#f4f2ea',
  naraCloak: '#2e7f7a',
  naraHood: '#1f5c58',
  bramCoat: '#7a4a2e',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'low-tide-lantern.best';
