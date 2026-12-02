#!/usr/bin/env node
/**
 * Automated Security Boundary & Governance Assurance Audit (14 Controls)
 */

import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  assertSafeObject,
  ENGINE_METADATA,
  evaluatePolicyException,
  evaluateUseCase
} from '../src/governance-engine.js';
import { SECURITY_HEADERS, validateRequestPath } from '../src/server.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function runChecks() {
  const results = [];
  const check = (id, title, passed, detail) => {
    results.push({ id, title, passed: Boolean(passed), detail });
  };

  // 1. Zero active GitHub Actions workflows
  const ghWorkflowsDir = path.join(ROOT_DIR, '.github', 'workflows');
  const hasWorkflows = await exists(ghWorkflowsDir);
  check('SEC-01', 'Zero active GitHub Actions workflows', !hasWorkflows, hasWorkflows ? '.github/workflows exists' : '0 workflows');

  // 2. vercel.json git.deploymentEnabled === false
  const vercelCfg = JSON.parse(await readFile(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  check(
    'SEC-02',
    'Vercel Git auto-deployments explicitly disabled',
    vercelCfg?.git?.deploymentEnabled === false,
    `git.deploymentEnabled=${String(vercelCfg?.git?.deploymentEnabled)}`
  );

  // 3. Strict CSP script-src 'self' (no unsafe-inline / unsafe-eval)
  const csp = SECURITY_HEADERS['Content-Security-Policy'] || '';
  check(
    'SEC-03',
    'Strict CSP without unsafe-inline or unsafe-eval',
    csp.includes("script-src 'self'") && !csp.includes('unsafe-inline') && !csp.includes('unsafe-eval'),
    csp
  );

  // 4. Permissions-Policy blocks payment=()
  const pp = SECURITY_HEADERS['Permissions-Policy'] || '';
  check('SEC-04', 'Permissions-Policy disables payment API', pp.includes('payment=()'), pp);

  // 5. X-Content-Type-Options nosniff & X-Frame-Options DENY
  check(
    'SEC-05',
    'Anti-sniffing and clickjacking headers enforced',
    SECURITY_HEADERS['X-Content-Type-Options'] === 'nosniff' && SECURITY_HEADERS['X-Frame-Options'] === 'DENY',
    'nosniff + DENY'
  );

  // 6. Zero inline scripts or handlers in public/index.html
  const html = await readFile(path.join(ROOT_DIR, 'public/index.html'), 'utf8');
  check(
    'SEC-06',
    'Zero inline scripts, inline styles, or on*= attributes in HTML',
    !/<script(?![^>]*\bsrc=)[^>]*>/i.test(html) && !/\son[a-z]+\s*=/i.test(html) && !/\sstyle\s*=/i.test(html),
    'public/index.html verified'
  );

  // 7. Zero unsafe DOM sinks in public/app.js
  const appJs = await readFile(path.join(ROOT_DIR, 'public/app.js'), 'utf8');
  check(
    'SEC-07',
    'Zero innerHTML / outerHTML / eval in browser controller',
    !/\.(innerHTML|outerHTML)\b|\beval\s*\(|document\.write\s*\(/.test(appJs),
    'public/app.js verified'
  );

  // 8. Path traversal defense verified
  const traversalBlocked =
    !validateRequestPath('/../package.json').ok &&
    !validateRequestPath('/%2e%2e/package.json').ok &&
    !validateRequestPath('/.git/config').ok &&
    !validateRequestPath('/public\\..\\package.json').ok;
  check('SEC-08', 'HTTP path traversal & dotfile access blocked', traversalBlocked, '4/4 traversal vectors rejected');

  // 9. Prototype pollution defense verified
  let protoBlocked = false;
  try {
    assertSafeObject(JSON.parse('{"__proto__":{"polluted":true}}'));
  } catch {
    protoBlocked = true;
  }
  check('SEC-09', 'Prototype pollution payloads rejected', protoBlocked, '__proto__ payload throws TypeError');

  // 10. Non-waivable EU AI Act Article 5 prohibited practice gate
  const prohibitedEval = evaluateUseCase({
    id: 'SEC-TEST',
    name: 'Prohibited Surveillance Test',
    impactLevel: 5,
    autonomyLevel: 5,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'biometrics',
    prohibitedFlags: ['real_time_biometric_public_surveillance']
  });
  const exc = evaluatePolicyException(
    {
      id: 'EXC-SEC',
      controlId: 'CTRL-ART5-01',
      justification: 'Attempt to waive prohibited practice for testing.',
      compensatingControl: 'Supervisor monitoring enabled in test room.',
      approverName: 'Test Approver',
      requestedDays: 10
    },
    prohibitedEval
  );
  check(
    'SEC-10',
    'EU AI Act Article 5 prohibited practices are non-waivable',
    prohibitedEval.decision === 'BLOCK_DEPLOYMENT' && exc.disposition === 'REJECTED_NON_WAIVABLE' && !exc.approved,
    `${prohibitedEval.decision} / ${exc.disposition}`
  );

  // 11. Zero live payment processing or external commercial billing
  check(
    'SEC-11',
    'Live billing disabled by product model',
    ENGINE_METADATA.liveBillingEnabled === false && ENGINE_METADATA.syntheticDataOnly === true,
    'liveBillingEnabled=false, syntheticDataOnly=true'
  );

  // 12. Zero runtime dependencies in package.json
  const pkg = JSON.parse(await readFile(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const depCount = Object.keys(pkg.dependencies || {}).length;
  check('SEC-12', 'Zero external runtime dependencies (0 supply-chain surface)', depCount === 0, `dependencies=${depCount}`);

  // 13. Zero sourcemaps in dist/ (if built)
  let mapCount = 0;
  const distDir = path.join(ROOT_DIR, 'dist');
  if (await exists(distDir)) {
    const scanDist = async (dir) => {
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await scanDist(full);
        else if (entry.name.endsWith('.map')) mapCount += 1;
      }
    };
    await scanDist(distDir);
  }
  check('SEC-13', 'Zero sourcemaps in build output', mapCount === 0, `dist_sourcemaps=${mapCount}`);

  // 14. Required assurance documentation present
  const hasBrief = await exists(path.join(ROOT_DIR, 'docs/AEAS_CORE_01_ACCEPTANCE_BRIEF.md'));
  const hasSecDoc = await exists(path.join(ROOT_DIR, 'docs/SECURITY_BOUNDARY_ASSURANCE.md'));
  check(
    'SEC-14',
    'AEAS CORE-01 acceptance brief & security boundary doc present',
    hasBrief && hasSecDoc,
    `brief=${hasBrief}, security_doc=${hasSecDoc}`
  );

  const failed = results.filter((r) => !r.passed);
  for (const r of results) {
    process.stdout.write(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.id} ${r.title} (${r.detail})\n`);
  }

  process.stdout.write(`Security Controls Passed: ${results.length - failed.length}/${results.length}\n`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

runChecks().catch((err) => {
  process.stderr.write(`[AUDIT ERROR] ${err.message}\n`);
  process.exitCode = 1;
});
