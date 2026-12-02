#!/usr/bin/env node
/**
 * Zero-dependency static linter & security hygiene check.
 * Verifies:
 * - ES module syntax via `node --check` for all .js / .mjs files
 * - Valid JSON syntax for package.json and vercel.json
 * - Zero inline <script> blocks, zero inline style="", zero on*= event handlers in public/index.html
 * - Zero unsafe DOM/JS sinks (eval, new Function, innerHTML, outerHTML, document.write, debugger)
 * - Zero hardcoded credentials/secret tokens across source & docs
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage']);

const FORBIDDEN_JS_PATTERNS = [
  { name: 'eval()', regex: /\beval\s*\(/ },
  { name: 'new Function()', regex: /\bnew\s+Function\s*\(/ },
  { name: 'innerHTML', regex: /\.innerHTML\b/ },
  { name: 'outerHTML', regex: /\.outerHTML\b/ },
  { name: 'document.write()', regex: /\bdocument\.write\s*\(/ },
  { name: 'debugger statement', regex: /\bdebugger\s*;/ }
];

const SECRET_PATTERNS = [
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'OpenAI Secret Key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'Stripe Live Key', regex: /\bsk_live_[A-Za-z0-9]{16,}\b/ },
  { name: 'Private Key Header', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ }
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  /** @type {string[]} */
  const files = [];
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const files = await walk(ROOT_DIR);
  const errors = [];
  let checkedJs = 0;
  let checkedJson = 0;
  let checkedHtml = 0;

  for (const file of files) {
    const rel = path.relative(ROOT_DIR, file).replaceAll('\\', '/');
    const ext = path.extname(file).toLowerCase();

    if (ext === '.js' || ext === '.mjs') {
      checkedJs += 1;
      try {
        execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
      } catch (err) {
        errors.push(`Syntax error in ${rel}: ${err.stderr?.toString() || err.message}`);
      }

      const content = await readFile(file, 'utf8');
      if (!rel.startsWith('scripts/lint.mjs') && !rel.startsWith('scripts/security-audit.mjs') && !rel.startsWith('tests/')) {
        for (const rule of FORBIDDEN_JS_PATTERNS) {
          if (rule.regex.test(content)) {
            errors.push(`Forbidden JS construct (${rule.name}) found in ${rel}`);
          }
        }
      }
      if (!rel.startsWith('scripts/lint.mjs') && !rel.startsWith('scripts/security-audit.mjs')) {
        for (const secret of SECRET_PATTERNS) {
          if (secret.regex.test(content)) {
            errors.push(`Potential secret (${secret.name}) detected in ${rel}`);
          }
        }
      }
    } else if (ext === '.json') {
      checkedJson += 1;
      try {
        JSON.parse(await readFile(file, 'utf8'));
      } catch (err) {
        errors.push(`Invalid JSON in ${rel}: ${err.message}`);
      }
    } else if (ext === '.html') {
      checkedHtml += 1;
      const html = await readFile(file, 'utf8');
      const inlineScriptMatch = html.match(/<script(?![^>]*\bsrc=)[^>]*>/i);
      if (inlineScriptMatch) {
        errors.push(`Inline <script> tag forbidden by strict CSP in ${rel}`);
      }
      if (/\son[a-z]+\s*=/i.test(html)) {
        errors.push(`Inline event handler attribute (on*=) forbidden in ${rel}`);
      }
      if (/\sstyle\s*=/i.test(html)) {
        errors.push(`Inline style attribute forbidden by strict CSP in ${rel}`);
      }
    } else if (ext === '.md' || ext === '.yaml' || ext === '.yml' || ext === '.css') {
      const text = await readFile(file, 'utf8');
      for (const secret of SECRET_PATTERNS) {
        if (secret.regex.test(text)) {
          errors.push(`Potential secret (${secret.name}) detected in ${rel}`);
        }
      }
    }
  }

  if (errors.length > 0) {
    for (const msg of errors) {
      process.stderr.write(`[LINT FAIL] ${msg}\n`);
    }
    process.exitCode = 1;
    return;
  }

  process.stdout.write(
    `[LINT PASS] Checked ${checkedJs} JS/MJS, ${checkedJson} JSON, and ${checkedHtml} HTML files. 0 errors, 0 forbidden sinks, 0 secret hits.\n`
  );
}

main().catch((err) => {
  process.stderr.write(`[LINT ERROR] ${err.message}\n`);
  process.exitCode = 1;
});
