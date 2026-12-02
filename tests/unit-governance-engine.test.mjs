import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEPLOYMENT_DECISIONS,
  RISK_TIERS,
  computeDeterministicFingerprint,
  evaluatePolicyException,
  evaluatePortfolio,
  evaluateUseCase,
  evaluateVendorRisk
} from '../src/governance-engine.js';

test('EU AI Act Article 5 prohibited practices force UNACCEPTABLE_PROHIBITED and BLOCK_DEPLOYMENT', () => {
  const result = evaluateUseCase({
    id: 'UC-ART5',
    name: 'Real-Time Public Biometric Tracking',
    impactLevel: 2,
    autonomyLevel: 2,
    dataSensitivity: 2,
    regulatoryExposure: 2,
    annexIIIDomain: 'none',
    prohibitedFlags: ['real_time_biometric_public_surveillance'],
    implementedControls: ['CTRL-ART5-01']
  });

  assert.equal(result.riskTier, RISK_TIERS.UNACCEPTABLE_PROHIBITED);
  assert.equal(result.riskScore, 100);
  assert.equal(result.decision, DEPLOYMENT_DECISIONS.BLOCK_DEPLOYMENT);
  assert.equal(result.exceptionEligible, false);
  assert.equal(result.hitlAuthority, 'AI_ETHICS_AND_LEGAL_HARD_BLOCK');
});

test('EU AI Act Annex III domain classifies as HIGH_RISK and holds deployment when mandatory controls are missing', () => {
  const result = evaluateUseCase({
    id: 'UC-HR-01',
    name: 'Automated Resume Screening Engine',
    impactLevel: 4,
    autonomyLevel: 3,
    dataSensitivity: 4,
    regulatoryExposure: 4,
    annexIIIDomain: 'employment_hr',
    implementedControls: ['CTRL-INV-08', 'CTRL-RM-01']
  });

  assert.equal(result.riskTier, RISK_TIERS.HIGH_RISK);
  assert.ok(result.riskScore >= 75);
  assert.equal(result.decision, DEPLOYMENT_DECISIONS.HOLD_FOR_REMEDIATION);
  assert.ok(result.missingMandatoryControls.includes('CTRL-HITL-05'));
  assert.ok(result.missingMandatoryControls.includes('CTRL-DG-02'));
  assert.equal(result.nistCoverage.GOVERN.required > 0, true);
  assert.equal(result.nistCoverage.MEASURE.required > 0, true);
});

test('High-risk system with all mandatory controls evidenced resolves to APPROVE_WITH_HITL_CONTROLS', () => {
  const result = evaluateUseCase({
    id: 'UC-CREDIT-OK',
    name: 'Audited Credit Risk Advisor',
    impactLevel: 5,
    autonomyLevel: 3,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'essential_services_credit',
    implementedControls: [
      'CTRL-RM-01',
      'CTRL-DG-02',
      'CTRL-TD-03',
      'CTRL-LOG-04',
      'CTRL-HITL-05',
      'CTRL-SEC-06',
      'CTRL-TR-07',
      'CTRL-INV-08'
    ]
  });

  assert.equal(result.riskTier, RISK_TIERS.HIGH_RISK);
  assert.equal(result.missingMandatoryControls.length, 0);
  assert.equal(result.decision, DEPLOYMENT_DECISIONS.APPROVE_WITH_HITL_CONTROLS);
  assert.equal(result.hitlAuthority, 'CAIO_AND_ENTERPRISE_RISK_COMMITTEE');
});

test('User-facing generative AI classifies as LIMITED_RISK with Article 50 transparency obligations', () => {
  const result = evaluateUseCase({
    id: 'UC-GEN-01',
    name: 'Internal Knowledge Q&A Bot',
    impactLevel: 2,
    autonomyLevel: 2,
    dataSensitivity: 2,
    regulatoryExposure: 2,
    annexIIIDomain: 'none',
    userFacingGenerative: true,
    implementedControls: ['CTRL-TD-03', 'CTRL-SEC-06', 'CTRL-TR-07', 'CTRL-INV-08']
  });

  assert.equal(result.riskTier, RISK_TIERS.LIMITED_RISK);
  assert.equal(result.decision, DEPLOYMENT_DECISIONS.APPROVE_STANDARD_MONITORING);
  assert.match(result.euAiActBasis, /Article 50/);
});

test('Minimal-risk internal forecasting model approves with baseline monitoring', () => {
  const result = evaluateUseCase({
    id: 'UC-MIN-01',
    name: 'Demand Forecasting Regression',
    impactLevel: 1,
    autonomyLevel: 2,
    dataSensitivity: 1,
    regulatoryExposure: 1,
    annexIIIDomain: 'none',
    userFacingGenerative: false,
    implementedControls: ['CTRL-INV-08', 'CTRL-MON-09']
  });

  assert.equal(result.riskTier, RISK_TIERS.MINIMAL_RISK);
  assert.equal(result.controlReadinessPct, 100);
  assert.equal(result.decision, DEPLOYMENT_DECISIONS.APPROVE_STANDARD_MONITORING);
});

test('Policy exceptions strictly reject non-waivable Article 5 prohibited use cases', () => {
  const prohibited = evaluateUseCase({
    id: 'UC-PROH',
    name: 'Social Scoring Pilot',
    impactLevel: 5,
    autonomyLevel: 5,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    prohibitedFlags: ['social_scoring']
  });

  const exc = evaluatePolicyException(
    {
      id: 'EXC-BAD',
      controlId: 'CTRL-ART5-01',
      justification: 'Business unit wants a 15-day pilot exception.',
      compensatingControl: 'Manual director oversight for all outputs.',
      approverName: 'Jane Doe (VP)',
      requestedDays: 15,
      expiresAt: '2027-01-01'
    },
    prohibited
  );

  assert.equal(exc.disposition, 'REJECTED_NON_WAIVABLE');
  assert.equal(exc.approved, false);
});

test('Policy exception enforces max 90-day window for HIGH_RISK and flags expired dates', () => {
  const highRisk = evaluateUseCase({
    id: 'UC-HR-EXC',
    name: 'HR Screening System',
    impactLevel: 4,
    autonomyLevel: 3,
    dataSensitivity: 4,
    regulatoryExposure: 4,
    annexIIIDomain: 'employment_hr',
    implementedControls: ['CTRL-INV-08']
  });

  const tooLong = evaluatePolicyException(
    {
      id: 'EXC-LONG',
      controlId: 'CTRL-SEC-06',
      justification: 'Need extended remediation window for adversarial testing.',
      compensatingControl: 'Dual human review in staging environment.',
      approverName: 'Elena Vasquez (CAIO)',
      requestedDays: 120,
      expiresAt: '2027-03-01'
    },
    highRisk,
    '2026-12-02'
  );
  assert.equal(tooLong.disposition, 'REJECTED_POLICY_VIOLATION');
  assert.equal(tooLong.approved, false);

  const expired = evaluatePolicyException(
    {
      id: 'EXC-EXP',
      controlId: 'CTRL-SEC-06',
      justification: 'Short temporary window for external penetration test.',
      compensatingControl: 'Dual human review in staging environment.',
      approverName: 'Elena Vasquez (CAIO)',
      requestedDays: 30,
      expiresAt: '2026-11-01'
    },
    highRisk,
    '2026-12-02'
  );
  assert.equal(expired.disposition, 'EXPIRED');
  assert.equal(expired.approved, false);

  const valid = evaluatePolicyException(
    {
      id: 'EXC-OK',
      controlId: 'CTRL-SEC-06',
      justification: 'Short temporary window for external red-team audit.',
      compensatingControl: '100% dual human verification and read-only mode.',
      approverName: 'Elena Vasquez (CAIO)',
      requestedDays: 45,
      expiresAt: '2027-01-15'
    },
    highRisk,
    '2026-12-02'
  );
  assert.equal(valid.disposition, 'APPROVED_CONDITIONAL');
  assert.equal(valid.approved, true);
});

test('Third-party AI vendor risk triage separates CRITICAL vs LOW risk vendors', () => {
  const critical = evaluateVendorRisk({
    id: 'V-BAD',
    name: 'Untrusted AI Vendor',
    trainsOnCustomerData: true,
    hasSoc2OrIso27001: false,
    hasIso42001Alignment: false,
    dataResidencyControl: false,
    subprocessorTransparency: false,
    providesModelCardAndEvals: false,
    incidentSlaHours: 168
  });
  assert.equal(critical.vendorTier, 'CRITICAL');
  assert.equal(critical.procurementGate, 'BLOCK_PROCUREMENT');

  const safe = evaluateVendorRisk({
    id: 'V-GOOD',
    name: 'Enterprise AI Vendor',
    trainsOnCustomerData: false,
    hasSoc2OrIso27001: true,
    hasIso42001Alignment: true,
    dataResidencyControl: true,
    subprocessorTransparency: true,
    providesModelCardAndEvals: true,
    incidentSlaHours: 24
  });
  assert.equal(safe.vendorTier, 'LOW');
  assert.equal(safe.procurementGate, 'APPROVED_STANDARD_DPA');
  assert.equal(safe.riskScore, 0);
});

test('Canonical synthetic portfolio evaluation is deterministic and produces valid audit fingerprints', () => {
  const p1 = evaluatePortfolio();
  const p2 = evaluatePortfolio();

  assert.equal(p1.summary.totalUseCases, 6);
  assert.equal(p1.summary.tierCounts.UNACCEPTABLE_PROHIBITED, 1);
  assert.equal(p1.summary.tierCounts.HIGH_RISK, 3);
  assert.equal(p1.summary.tierCounts.LIMITED_RISK, 1);
  assert.equal(p1.summary.tierCounts.MINIMAL_RISK, 1);
  assert.equal(p1.summary.nonWaivableExceptionsRejected, 1);
  assert.deepEqual(p1, p2);
  assert.equal(
    computeDeterministicFingerprint('same-input'),
    computeDeterministicFingerprint('same-input')
  );
});
