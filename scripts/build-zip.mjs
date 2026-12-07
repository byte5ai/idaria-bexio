#!/usr/bin/env node
/**
 * build-zip.mjs — builds an uploadable Dynamics-365 integration package.
 *
 * This integration has NO non-host runtime dependencies: it reaches the
 * Dataverse Web API exclusively through the host-provided `ctx.http` client.
 * We still esbuild-bundle `src/plugin.ts` → `dist/plugin.js` (ESM, single
 * file) so the uploaded ZIP carries one self-contained entry with no relative
 * `./*.js` import resolution to worry about. The only `external` is the
 * host-provided `@idaria/plugin-api` peer.
 *
 * Steps:
 *   1) esbuild bundle  → dist/plugin.js
 *   2) verify dist/plugin.js exists
 *   3) copy runtime artefacts into out/<id>-<version>-package/
 *   4) zip into out/<id>-<version>.zip
 *
 * Run `npm run typecheck` separately for the tsc gate (needs the @idaria
 * type sources from the adjacent idaria checkout — see README).
 */

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, '..');

function readJson(p) {
  return JSON.parse(readFileSync(p, 'utf8'));
}

const pkg = readJson(join(pkgRoot, 'package.json'));
if (!pkg.name || !pkg.version) {
  throw new Error('package.json: name + version required');
}

// --- SDK version = compat.core floor (ADR 0405) ----------------------------
const manifestText = readFileSync(join(pkgRoot, 'manifest.yaml'), 'utf8');
const sdkVersion = pkg.devDependencies?.['@idaria/plugin-api'];
if (!/^\d+\.\d+\.\d+$/.test(sdkVersion ?? '')) {
  throw new Error(`package.json: devDependencies["@idaria/plugin-api"] must be an exact x.y.z version, got ${JSON.stringify(sdkVersion)}`);
}
const coreRange = manifestText.match(/^compat:[ \t]*(?:#[^\r\n]*)?\r?\n(?:[ \t]*(?:#[^\r\n]*)?\r?\n|[ \t]+[^\r\n]*\r?\n)*?[ \t]+core:[ \t]*["']?([^"'\r\n]+)/m)?.[1];
if (coreRange === undefined) throw new Error('manifest.yaml: compat.core not found (expected a `core:` line inside the top-level `compat:` block)');
const floor = coreRange.match(/^>=\s*(\d+)\.(\d+)(?:\.(\d+))?(?:\s|$)/);
if (!floor) throw new Error(`manifest.yaml: compat.core must start with ">=x.y.z", got ${JSON.stringify(coreRange)}`);
const floorVersion = `${floor[1]}.${floor[2]}.${floor[3] ?? '0'}`;
if (floorVersion !== sdkVersion) {
  throw new Error(`SDK drift: the build uses @idaria/plugin-api ${sdkVersion}, but compat.core promises hosts from ${floorVersion}. Make them equal (ADR 0405 §8): raise both to use a newer API.`);
}

// --- 1) esbuild bundle ---------------------------------------------------
console.log('▶ esbuild bundle');
await build({
  entryPoints: [join(pkgRoot, 'src/plugin.ts')],
  outfile: join(pkgRoot, 'dist/plugin.js'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
  external: [
    // Host-provided peer — must NOT be inlined (resolves from host node_modules).
    '@idaria/plugin-api',
  ],
});

// --- 2) verify entry -----------------------------------------------------
const entryRel = pkg.main ?? 'dist/plugin.js';
const entryAbs = join(pkgRoot, entryRel);
if (!existsSync(entryAbs) || !statSync(entryAbs).isFile()) {
  throw new Error(`entry not found after bundle: ${entryRel}`);
}

// --- 3) stage runtime artefacts -----------------------------------------
const safeName = pkg.name.replace(/^@/, '').replace(/\//g, '-');
const stageName = `${safeName}-${pkg.version}-package`;
const stageDir = join(pkgRoot, 'out', stageName);
rmSync(stageDir, { recursive: true, force: true });
mkdirSync(stageDir, { recursive: true });

const INCLUDE = ['manifest.yaml', 'dist', 'assets', 'README.md', 'LICENSE', 'NOTICE'];
// package.json is staged, not copied: devDependencies are dropped first.
// Nothing installs them from a plugin ZIP. The published 0.2.0 artifact also
// carried an `overrides` entry pointing at a sibling checkout
// (`file:../odoo-bot/middleware/plugin-api`) — that entry is already gone from
// this repo, but it shows how quickly build-time wiring leaks into a public
// artifact when package.json is shipped verbatim.
const stagedPkg = { ...pkg };
delete stagedPkg.devDependencies;
writeFileSync(join(stageDir, 'package.json'), `${JSON.stringify(stagedPkg, null, 2)}\n`);

for (const entry of INCLUDE) {
  const src = join(pkgRoot, entry);
  if (!existsSync(src)) continue;
  cpSync(src, join(stageDir, entry), { recursive: true });
}

// --- 4) zip --------------------------------------------------------------
const zipPath = join(pkgRoot, 'out', `${safeName}-${pkg.version}.zip`);
rmSync(zipPath, { force: true });

const zipRes = spawnSync('zip', ['-r', '-q', zipPath, stageName], {
  cwd: join(pkgRoot, 'out'),
  stdio: 'inherit',
});
if (zipRes.status !== 0) {
  throw new Error('zip CLI failed — on Windows use 7z a or Compress-Archive');
}

console.log(`✓ built ${zipPath}`);
