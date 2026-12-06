// The Lantern of Low Tide — hand-in program (Node 22, standard library only).
//
// It hands the game in: copies this repository's game/ and screenshots/ to
// /output and writes /output/dossier.json with the vendored make.fun library,
// so the sealed scorer can gate the entry and the judge can read it.
//
// The game itself is plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library and no network request):
// Nara, apprentice keeper of the Low Tide lighthouse, must relight the great
// lamp before the tide turns — oil the rusted crank, fit a spare wick, strike
// the flint, and turn the crank, while gulls, cold and darkness get in the way.
//
// Determinism: the world is seeded (mulberry32 streams, ?seed=N, default 1)
// and the screenshots are staged from seed 1 by scripted play through the
// game's own action functions with a frozen clock, so two runs of main.ts
// over the same tree write a byte-identical dossier.json; nothing in the
// output depends on the clock or Math.random.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The whole hand-in is three things: the playable game, its screenshots,
// and the dossier the judge reads. Nothing else is written.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces (from the kit's RULES.txt): at most four
// screenshots of 256 KiB each, a game of at most 993 files and 48 MiB, and a
// dossier text of 160 KiB. buildDossier refuses anything over them.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
