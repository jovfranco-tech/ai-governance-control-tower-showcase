#!/usr/bin/env node
/**
 * Zero-dependency strict contract & interface type checker.
 * Validates module exports, enum shapes, catalog invariants, and return-value contracts
 * across src/governance-engine.js, src/cli.js, and src/server.js.
 */

import assert from 'node:assert/strict';
import * as engine from '../src/governance-engine.js';
import * as cli from '../src/cli.js';
import * as server from '../src/server.js';

function assertFunction(mod, name) {
  assert.equal(typeof mod[name], 'function', `Expected export ${name} to be a function`);
}

function assertObject(mod, name) {
  assert.equal(typeof mod[name], 'object', `Expected export ${name} to be an object`);
  assert.notEqual(mod[name], null, `Expected export ${name} to be non-null`);
}

function verifyEngineContracts() {
  assertObject(engine, 'ENGINE_METADATA');
  assert.equal(engine.ENGINE_METADATA.syntheticDataOnly, true);
  assert.equal(engine.ENGINE_METADATA.liveBillingEnabled, false);
  assert.equal(engine.ENGINE_METADATA.humanAuthorityRequired, true);

  assertObject(engine, 'RISK_TIERS');
  assertObject(engine, 'DEPLOYMENT_DECISIONS');
  assert.ok(Array.isArray(engine.CONTROL_CATALOG) && engine.CONTROL_CATALOG.length >= 10);
  assert.ok(Array.isArray(engine.SHOWCASE_USE_CASES) && engine.SHOWCASE_USE_CASES.length >= 6);
  assert.ok(Array.isArray(engine.SHOWCASE_VENDORS) && engine.SHOWCASE_VENDORS.length >= 3);
  assert.ok(Array.isArray(engine.SHOWCASE_EXCEPTIONS) && engine.SHOWCASE_EXCEPTIONS.length >= 2);

  for (const fn of [
    'escapeHtml',
    'sanitizeText',
    'assertSafeObject',
    'computeDeterministicFingerprint',
    'evaluateUseCase',
    'evaluatePolicyException',
    'evaluateVendorRisk',
    'evaluatePortfolio'
  ]) {
    assertFunction(engine, fn);
  }

  for (const ctrl of engine.CONTROL_CATALOG) {
    assert.equal(typeof ctrl.id, 'string');
    assert.equal(typeof ctrl.title, 'string');
    assert.ok(['GOVERN', 'MAP', 'MEASURE', 'MANAGE'].includes(ctrl.nistFunction));
    assert.equal(typeof ctrl.euAiActRef, 'string');
    assert.equal(typeof ctrl.iso42001Ref, 'string');
    assert.ok(Array.isArray(ctrl.applicableTiers));
    assert.equal(typeof ctrl.mandatory, 'boolean');
  }

  const portfolio = engine.evaluatePortfolio();
  assert.equal(typeof portfolio.summary.totalUseCases, 'number');
  assert.equal(typeof portfolio.summary.averageReadinessPct, 'number');
  assert.ok(Array.isArray(portfolio.useCases));
  assert.ok(Array.isArray(portfolio.exceptions));
  assert.ok(Array.isArray(portfolio.vendors));

  for (const uc of portfolio.useCases) {
    assert.equal(typeof uc.id, 'string');
    assert.equal(typeof uc.riskScore, 'number');
    assert.ok(uc.riskScore >= 0 && uc.riskScore <= 100);
    assert.ok(Object.values(engine.RISK_TIERS).includes(uc.riskTier));
    assert.ok(Object.values(engine.DEPLOYMENT_DECISIONS).includes(uc.decision));
    assert.match(uc.auditFingerprint, /^agct-[0-9a-f]{16}$/);
  }
}

function verifyCliAndServerContracts() {
  assertFunction(cli, 'parseCliArgs');
  assertFunction(cli, 'runCli');
  assertFunction(server, 'validateRequestPath');
  assertFunction(server, 'createShowcaseServer');
  assertObject(server, 'SECURITY_HEADERS');
  assert.equal(typeof server.MAX_JSON_BODY_BYTES, 'number');
  assert.ok(server.MAX_JSON_BODY_BYTES > 0 && server.MAX_JSON_BODY_BYTES <= 1024 * 1024);
}

verifyEngineContracts();
verifyCliAndServerContracts();
process.stdout.write('[TYPECHECK PASS] All module exports, control catalog types, and governance contracts verified.\n');
