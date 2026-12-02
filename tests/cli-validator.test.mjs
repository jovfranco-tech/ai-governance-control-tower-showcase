import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseCliArgs, runCli } from '../src/cli.js';

test('CLI --demo validates synthetic showcase portfolio and returns exit code 0', async () => {
  const res = await runCli(['--demo']);
  assert.equal(res.exitCode, 0);
  assert.match(res.output, /AI GOVERNANCE CONTROL TOWER/);
  assert.match(res.output, /UNACCEPTABLE_PROHIBITED\s*:\s*1/);
  assert.match(res.output, /HIGH_RISK\s*:\s*3/);
});

test('CLI --demo --json emits valid deterministic JSON with summary and fingerprints', async () => {
  const res = await runCli(['--demo', '--json']);
  assert.equal(res.exitCode, 0);
  const parsed = JSON.parse(res.output);
  assert.equal(parsed.status, 'PASS');
  assert.equal(parsed.summary.totalUseCases, 6);
  assert.equal(parsed.metadata.liveBillingEnabled, false);
});

test('CLI --strict returns exit code 2 when an unblocked prohibited practice or missing mandatory control exists', async () => {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'agct-cli-'));
  try {
    const failingFixture = path.join(tmpDir, 'failing.json');
    await writeFile(
      failingFixture,
      JSON.stringify({
        id: 'UC-FAIL-01',
        name: 'Unblocked Social Scoring System',
        lifecycleStage: 'PRODUCTION_ACTIVE',
        impactLevel: 5,
        autonomyLevel: 5,
        dataSensitivity: 5,
        regulatoryExposure: 5,
        prohibitedFlags: ['social_scoring'],
        implementedControls: []
      }),
      'utf8'
    );

    const failRes = await runCli(['--file', failingFixture, '--strict', '--json']);
    assert.equal(failRes.exitCode, 2);
    const failJson = JSON.parse(failRes.output);
    assert.equal(failJson.status, 'STRICT_POLICY_VIOLATION');
    assert.ok(failJson.strictViolations.length >= 1);

    const passingFixture = path.join(tmpDir, 'passing.json');
    await writeFile(
      passingFixture,
      JSON.stringify({
        id: 'UC-PASS-01',
        name: 'Minimal Risk Demand Forecasting',
        lifecycleStage: 'APPROVED_MONITORED',
        impactLevel: 1,
        autonomyLevel: 2,
        dataSensitivity: 1,
        regulatoryExposure: 1,
        annexIIIDomain: 'none',
        implementedControls: ['CTRL-INV-08', 'CTRL-MON-09']
      }),
      'utf8'
    );

    const passRes = await runCli(['--file', passingFixture, '--strict', '--json']);
    assert.equal(passRes.exitCode, 0);
    const passJson = JSON.parse(passRes.output);
    assert.equal(passJson.status, 'PASS');
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

test('CLI rejects unknown arguments and missing --file parameter', () => {
  assert.throws(() => parseCliArgs(['--unknown-flag']), /Unknown argument/);
  assert.throws(() => parseCliArgs(['--file']), /Missing file path/);
});
