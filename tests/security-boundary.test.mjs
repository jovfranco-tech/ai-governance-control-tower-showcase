import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  assertSafeObject,
  escapeHtml,
  evaluateUseCase,
  sanitizeText
} from '../src/governance-engine.js';
import { SECURITY_HEADERS, validateRequestPath } from '../src/server.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('escapeHtml neutralizes XSS script and attribute injection vectors', () => {
  const payload = `<script>alert("xss")</script><img src=x onerror='steal()'>&`;
  const escaped = escapeHtml(payload);
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('"'), false);
  assert.equal(escaped.includes("'"), false);
  assert.match(escaped, /&lt;script&gt;/);
});

test('sanitizeText strips ASCII control characters and enforces max length', () => {
  const dirty = 'Hello\u0000\u0007\u001b\nWorld\t\tTest';
  assert.equal(sanitizeText(dirty, 50), 'Hello World Test');
  assert.equal(sanitizeText('A'.repeat(400), 40).length, 40);
});

test('assertSafeObject blocks prototype pollution keys (__proto__, constructor, prototype)', () => {
  const protoPayload = JSON.parse('{"name":"Test","__proto__":{"isAdmin":true}}');
  assert.throws(() => assertSafeObject(protoPayload), /Forbidden prototype-pollution key/);

  const ctorPayload = JSON.parse('{"nested":{"constructor":{"prototype":{"x":1}}}}');
  assert.throws(() => assertSafeObject(ctorPayload), /Forbidden prototype-pollution key/);

  assert.throws(
    () =>
      evaluateUseCase(
        JSON.parse(
          '{"name":"X","impactLevel":2,"autonomyLevel":2,"dataSensitivity":2,"regulatoryExposure":2,"__proto__":{"polluted":true}}'
        )
      ),
    /Forbidden prototype-pollution key/
  );
});

test('assertSafeObject blocks excessive nesting depth and oversized arrays', () => {
  let deep = {};
  let cursor = deep;
  for (let i = 0; i < 16; i += 1) {
    cursor.next = {};
    cursor = cursor.next;
  }
  assert.throws(() => assertSafeObject(deep), /nesting depth exceeds security boundary/);

  const hugeArr = new Array(300).fill('x');
  assert.throws(() => assertSafeObject({ items: hugeArr }), /exceeds maximum allowed length/);
});

test('validateRequestPath rejects path traversal, encoded traversal, Windows backslashes, null bytes, and dotfiles', () => {
  const attacks = [
    '/../package.json',
    '/%2e%2e/package.json',
    '/%2e%2e%2fpackage.json',
    '/public/..\\package.json',
    '/.git/config',
    '/.env',
    '/index.html%00.txt',
    '/%zz'
  ];

  for (const url of attacks) {
    const res = validateRequestPath(url);
    assert.equal(res.ok, false, `Expected traversal/malformed path to be blocked: ${url}`);
    assert.ok(res.status === 400 || res.status === 403);
  }
});

test('Static CSP & Zero-Inline-Script hygiene verified in public/index.html and public/app.js', async () => {
  const html = await readFile(path.join(ROOT_DIR, 'public/index.html'), 'utf8');
  assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), false, 'HTML must have 0 inline scripts');
  assert.equal(/\son[a-z]+\s*=/i.test(html), false, 'HTML must have 0 inline event handlers');
  assert.equal(/\sstyle\s*=/i.test(html), false, 'HTML must have 0 inline styles');

  const appJs = await readFile(path.join(ROOT_DIR, 'public/app.js'), 'utf8');
  assert.equal(/\.innerHTML\b|\.outerHTML\b|document\.write\s*\(|\beval\s*\(/.test(appJs), false);

  const csp = SECURITY_HEADERS['Content-Security-Policy'];
  assert.ok(csp.includes("script-src 'self'"));
  assert.equal(csp.includes('unsafe-inline'), false);
  assert.equal(csp.includes('unsafe-eval'), false);
  assert.ok(SECURITY_HEADERS['Permissions-Policy'].includes('payment=()'));
});

test('Repository deployment guardrails: vercel.json disables git deployments and 0 GitHub Actions workflows exist', async () => {
  const vercelCfg = JSON.parse(await readFile(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  assert.equal(vercelCfg.git.deploymentEnabled, false);

  let workflowsExist = true;
  try {
    await access(path.join(ROOT_DIR, '.github', 'workflows'));
  } catch {
    workflowsExist = false;
  }
  assert.equal(workflowsExist, false, 'Zero GitHub Actions workflows permitted');
});
