// Package the offline Moon Garden with the kit's unchanged canonical dossier builder.
// Node 22.18+: MAKEFUN_OUTPUT_DIR=/tmp/lullock-out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync, lstatSync, readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps
} from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
mkdirSync(output, { recursive: true });
cpSync(join(source, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(source, 'screenshots'))) {
  cpSync(join(source, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(output, 'game', caps, error));
  process.exitCode = 1;
}

// Report all observable refusals, even though buildDossier stops at the first one.
function dossierRefusals(dir: string, root: 'game' | 'app', limits: DossierCaps): string[] {
  const problems: string[] = [];
  const n = (value: number) => value.toLocaleString('en-US');
  const limit = (key: string, fallback: number): number =>
    (limits as unknown as Record<string, number | undefined>)[`${root}_${key}`] ?? fallback;
  const directory = (path: string): boolean => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const listing = (path: string, label: string) => {
    try { return readdirSync(path, { withFileTypes: true }); }
    catch { problems.push(`dossier: ${label} cannot be read`); return []; }
  };
  const tree = join(dir, root);
  if (!directory(tree)) problems.push(`dossier: ${root}/ must be a directory containing static files and index.html`);
  else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    const under = new Map<string, number>();
    const pending = [''];
    let entries = 0;
    const maxPath = limit('path_max_bytes', GAME_PATH_MAX_BYTES);
    while (pending.length) {
      const relative = pending.pop()!;
      for (const entry of listing(join(tree, relative), `${root}/${relative}`)) {
        const path = relative ? `${relative}/${entry.name}` : entry.name;
        const pathBytes = Buffer.byteLength(path);
        entries++;
        if (pathBytes > maxPath) longPaths.push(`dossier cap: ${root}/${path} uses ${n(pathBytes)} path bytes (max ${n(maxPath)})`);
        if (relative) {
          const top = path.split('/')[0]!;
          under.set(top, (under.get(top) ?? 0) + 1);
        }
        const stat = lstatSync(join(tree, path));
        if (stat.isDirectory()) { directories.push(path); pending.push(path); }
        else if (stat.isFile()) files.push({ path, bytes: stat.size });
        else problems.push(`dossier: ${root}/${path} is a link or special file; only regular files and directories are allowed`);
      }
    }
    problems.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) problems.push(`dossier cap: ${n(longPaths.length - 5)} additional paths exceed ${n(maxPath)} bytes`);
    const maxEntries = limit('max_files', Infinity);
    if (entries > maxEntries) {
      const largest = [...under].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([path, count]) => `${root}/${path}/ (${n(count)})`);
      problems.push(`dossier cap: ${root}/ has ${n(entries)} files and directories (max ${n(maxEntries)}); busiest: ${largest.join(', ')}`);
    }
    const bytes = files.reduce((sum, file) => sum + file.bytes, 0);
    const maxBytes = limit('max_bytes', Infinity);
    if (bytes > maxBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
        .map(file => `${root}/${file.path} (${n(file.bytes)} bytes)`);
      problems.push(`dossier cap: ${root}/ contains ${n(bytes)} bytes (max ${n(maxBytes)}); largest: ${largest.join(', ')}`);
    }
    const index = files.find(file => file.path === 'index.html');
    if (directories.includes('index.html')) problems.push(`dossier: ${root}/index.html is a directory instead of a page`);
    else if (!index) problems.push(`dossier: ${root}/index.html is missing`);
    else if (index.bytes > INDEX_HTML_MAX_BYTES) problems.push(`dossier cap: ${root}/index.html has ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }
  const shots = join(dir, 'screenshots');
  if (!directory(shots)) problems.push('dossier: screenshots/ must be a directory of PNG or JPEG browser captures');
  else {
    const names = listing(shots, 'screenshots/').filter(entry => entry.isFile() && !entry.name.startsWith('.'))
      .map(entry => entry.name).sort();
    const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (!names.length) problems.push('dossier: screenshots/ contains no image; the first by name is the cover');
    if (names.length > maxShots) problems.push(`dossier cap: screenshots/ has ${n(names.length)} images (max ${n(maxShots)}): ${names.join(', ')}`);
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    for (const name of names) {
      const path = join(shots, name), bytes = lstatSync(path).size;
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`dossier: screenshots/${name} needs a 1–128 character filename using letters, digits, . _ -, with no leading . or -`);
      if (bytes > maxBytes) problems.push(`dossier cap: screenshots/${name} has ${n(bytes)} bytes (max ${n(maxBytes)})`);
      const header = Buffer.alloc(8), fd = openSync(path, 'r');
      try { readSync(fd, header, 0, 8, 0); } finally { closeSync(fd); }
      if (!header.equals(png) && !(header[0] === 255 && header[1] === 216 && header[2] === 255)) {
        problems.push(`dossier: screenshots/${name} is not PNG or JPEG; keep manifests outside screenshots/`);
      }
    }
  }
  return problems;
}

function refusalReport(dir: string, root: 'game' | 'app', limits: DossierCaps, error: Error): string {
  let problems: string[] = [];
  try { problems = dossierRefusals(dir, root, limits); }
  catch { /* The builder's own diagnostic still survives a file disappearing during inspection. */ }
  if (!problems.length) return `main.ts: dossier.json was not written: ${error.message}`;
  return [
    `main.ts: dossier.json was not written; buildDossier refused the entry (${problems.length} reason${problems.length === 1 ? '' : 's'}):`,
    ...problems.map(problem => `  ${problem}`),
    `(The builder stopped at its first refusal: ${error.message})`
  ].join('\n');
}
