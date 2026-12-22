// The Clockmaker's Last Hour (钟表匠的最后一小时)
// Original escape room game entry for make.fun "Make the best escape room game"
// (slug: best-escape-room-game-20261221-1600).
//
// This Node 22 entrypoint packages the standalone Canvas 2D + WebAudio game under game/
// together with screenshots/ into MAKEFUN_OUTPUT_DIR (default /output) and emits
// dossier.json via the vendored ./vendor/makefun-game.ts helper.
//
// Usage:
//   Local play:    node serve.ts   -> http://localhost:8080
//   Local package: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const GAME_TITLE = "The Clockmaker's Last Hour";
const ENTRY_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryAssets(srcRoot: string, destRoot: string): void {
  mkdirSync(destRoot, { recursive: true });
  cpSync(join(srcRoot, 'game'), join(destRoot, 'game'), { recursive: true });

  const destShots = join(destRoot, 'screenshots');
  mkdirSync(destShots, { recursive: true });
  const srcShots = join(srcRoot, 'screenshots');
  if (existsSync(srcShots)) {
    cpSync(srcShots, destShots, { recursive: true });
  }
}

function collectRefusals(dir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (value: number): string => value.toLocaleString('en-US');

  const isDir = (target: string): boolean => {
    try {
      return lstatSync(target).isDirectory();
    } catch {
      return false;
    }
  };

  const readDirSafe = (target: string, label: string) => {
    try {
      return readdirSync(target, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const gameDir = join(dir, 'game');
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameDir)) {
    issues.push('dossier: game/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const oversizedPaths: string[] = [];
    let entryCount = 0;
    const queue = [''];

    while (queue.length > 0) {
      const rel = queue.pop()!;
      const currentAbs = rel === '' ? gameDir : join(gameDir, rel);
      const label = rel === '' ? 'game/' : `game/${rel}/`;
      for (const item of readDirSafe(currentAbs, label)) {
        const relPath = rel === '' ? item.name : `${rel}/${item.name}`;
        const pathBytes = Buffer.byteLength(relPath);
        if (pathBytes > maxPathBytes) {
          oversizedPaths.push(
            `dossier cap: game/${relPath} path is ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`,
          );
        }
        entryCount += 1;
        const stat = lstatSync(join(gameDir, relPath));
        if (stat.isDirectory()) {
          dirs.push(relPath);
          queue.push(relPath);
        } else if (stat.isFile()) {
          files.push({ path: relPath, bytes: stat.size });
        } else {
          issues.push(`dossier: game/${relPath} is not a regular file or directory`);
        }
      }
    }

    issues.push(...oversizedPaths.slice(0, 5));
    if (oversizedPaths.length > 5) {
      issues.push(`dossier cap: ... and ${fmt(oversizedPaths.length - 5)} more paths over limit`);
    }
    if (entryCount > maxEntries) {
      issues.push(`dossier cap: game/ contains ${fmt(entryCount)} entries (max ${fmt(maxEntries)})`);
    }
    const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);
    if (totalBytes > maxBytes) {
      issues.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
    }
    const indexFile = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html')) {
      issues.push('dossier: game/index.html is a directory, not an HTML file');
    } else if (!indexFile) {
      issues.push('dossier: game/index.html is missing');
    } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(
        `dossier cap: game/index.html is ${fmt(indexFile.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`,
      );
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = readDirSafe(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) {
      issues.push('dossier: screenshots/ has no PNG or JPEG image yet');
    }
    if (names.length > maxShots) {
      issues.push(`dossier cap: screenshots/ has ${fmt(names.length)} images (max ${fmt(maxShots)})`);
    }
    for (const name of names) {
      const fullPath = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const size = lstatSync(fullPath).size;
      if (size > maxShotBytes) {
        issues.push(
          `dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`,
        );
      }
      const header = Buffer.alloc(8);
      const fd = openSync(fullPath, 'r');
      try {
        readSync(fd, header, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = header.equals(pngMagic);
      const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
      if (!isPng && !isJpeg) {
        issues.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
      }
    }
  }

  return issues;
}

function packageEntry(): void {
  copyEntryAssets(ENTRY_ROOT, OUTPUT_DIR);
  try {
    const dossierJson = buildDossier(OUTPUT_DIR, CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierJson);
    console.log(`[${GAME_TITLE}] Packaged game/ and dossier.json to ${OUTPUT_DIR}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    const reasons = collectRefusals(OUTPUT_DIR, CAPS);
    if (reasons.length === 0) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
    } else {
      console.error(
        [
          `main.ts: buildDossier rejected entry (${reasons.length} issue${reasons.length === 1 ? '' : 's'}):`,
          ...reasons.map((r) => `  - ${r}`),
          `First error: ${err.message}`,
        ].join('\n'),
      );
    }
    process.exitCode = 1;
  }
}

packageEntry();
