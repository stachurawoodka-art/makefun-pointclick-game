// main.ts — the hand-in program for "The Lantern Keeper".
// One job: copy game/ and screenshots/ into the output directory and
// write /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// It builds OVER the output directory and never deletes it: on the
// grader /output is a mount, and removing it breaks the grade.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

/** Where the game is handed in: the grader's /output, or the local stand-in. */
function outputDir(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  return env && env.length > 0 ? resolve(env) : '/output';
}

/** Copy a directory tree into the output dir, overwriting stale files. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, force: true });
}

function main(): void {
  const repo = resolve(import.meta.dirname);
  const out = outputDir();
  mkdirSync(out, { recursive: true });

  const gameDir = join(repo, 'game');
  const shotsDir = join(repo, 'screenshots');
  if (!existsSync(gameDir)) {
    throw new Error('game/: no such directory — the repository must hold the game');
  }
  if (!existsSync(shotsDir)) {
    throw new Error('screenshots/: no such directory — the repository must hold the screenshots');
  }
  copyTree(gameDir, join(out, 'game'));
  copyTree(shotsDir, join(out, 'screenshots'));

  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused (${err.limit ?? 'input'}): ${err.message}`);
  } else {
    console.error(`hand-in failed: ${(err as Error).message}`);
  }
  process.exit(1);
}
