// THERMAL POST entry point for make.fun (Node 22+, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory and
// writes dossier.json with the vendored make.fun library. The output directory
// is MAKEFUN_OUTPUT_DIR when set, otherwise ./output under the current working
// directory - never a folder beside this script, so the grader's run and a
// local run from any directory behave the same way.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), 'output');

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps the bounty scorer applies: dossier text budget, at most 4 screenshots of
// at most 256 KiB each, and the game tree size limits.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('THERMAL POST dossier written to ' + join(outDir, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
