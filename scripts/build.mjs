#!/usr/bin/env node
/**
 * Zero-dependency deterministic build pipeline.
 * Produces a clean self-contained bundle in dist/ with 0 sourcemaps and a SHA-256 build manifest.
 */

import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const BUILD_FILES = [
  'public/index.html',
  'public/styles.css',
  'public/app.js',
  'src/governance-engine.js',
  'src/cli.js',
  'src/server.js',
  'assets/control-tower-overview.webp'
];

async function main() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });

  const artifacts = [];
  for (const rel of BUILD_FILES) {
    const src = path.join(ROOT_DIR, rel);
    const dest = path.join(DIST_DIR, rel);
    await mkdir(path.dirname(dest), { recursive: true });
    await copyFile(src, dest);
    const bytes = await readFile(dest);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    artifacts.push({
      path: rel,
      bytes: bytes.length,
      sha256
    });
  }

  const pkg = JSON.parse(await readFile(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const manifest = {
    name: pkg.name,
    version: pkg.version,
    mode: 'local-first-showcase',
    sourcemapCount: 0,
    artifactCount: artifacts.length,
    artifacts
  };

  await writeFile(path.join(DIST_DIR, 'build-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  process.stdout.write(
    `[BUILD PASS] Built ${artifacts.length} artifacts into dist/ with 0 sourcemaps (dist/build-manifest.json).\n`
  );
}

main().catch((err) => {
  process.stderr.write(`[BUILD ERROR] ${err.message}\n`);
  process.exitCode = 1;
});
