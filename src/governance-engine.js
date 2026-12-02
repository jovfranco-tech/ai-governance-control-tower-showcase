/**
 * AI Governance Control Tower — Deterministic Risk-Policy & Compliance Engine
 *
 * Isomorphic zero-dependency ES module running identically in Node.js (CLI & local HTTP API)
 * and modern browsers (CSP-safe interactive showcase).
 *
 * Governance Alignment Scope (Decision-Support Only):
 * - EU AI Act (Regulation (EU) 2024/1689): Article 5 prohibited practices, Annex III high-risk domains,
 *   Article 50 limited-risk transparency obligations, minimal-risk baseline.
 * - NIST AI RMF 1.0: GOVERN, MAP, MEASURE, MANAGE core functions.
 * - ISO/IEC 42001-inspired control catalog (A.2–A.10).
 *
 * Non-Claims & Boundaries:
 * - Operates strictly on synthetic data; zero tenant PII, zero external network calls, zero live billing.
 * - Human-in-the-loop (HITL) authority is mandatory for all approvals and exceptions.
 * - Does not constitute formal legal advice, regulatory approval, or third-party certification.
 */

export const ENGINE_METADATA = Object.freeze({
  name: 'ai-governance-control-tower-engine',
  version: '1.0.0',
  mode: 'local-first-showcase',
  frameworks: Object.freeze(['EU_AI_ACT_2024_1689', 'NIST_AI_RMF_1_0', 'ISO_IEC_42001_INSPIRED']),
  syntheticDataOnly: true,
  liveBillingEnabled: false,
  humanAuthorityRequired: true
});

export const RISK_TIERS = Object.freeze({
  UNACCEPTABLE_PROHIBITED: 'UNACCEPTABLE_PROHIBITED',
  HIGH_RISK: 'HIGH_RISK',
  LIMITED_RISK: 'LIMITED_RISK',
  MINIMAL_RISK: 'MINIMAL_RISK'
});

export const EU_PROHIBITED_PRACTICES = Object.freeze([
  'social_scoring',
  'subliminal_manipulation',
  'real_time_biometric_public_surveillance',
  'workplace_emotion_inference',
  'untargeted_facial_scraping',
  'vulnerability_exploitation'
]);

export const ANNEX_III_DOMAINS = Object.freeze([
  'none',
  'biometrics',
  'critical_infrastructure',
  'education_vocational',
  'employment_hr',
  'essential_services_credit',
  'healthcare_clinical',
  'law_enforcement',
  'migration_asylum',
  'justice_democratic'
]);

export const DEPLOYMENT_DECISIONS = Object.freeze({
  BLOCK_DEPLOYMENT: 'BLOCK_DEPLOYMENT',
  HOLD_FOR_REMEDIATION: 'HOLD_FOR_REMEDIATION',
  APPROVE_WITH_HITL_CONTROLS: 'APPROVE_WITH_HITL_CONTROLS',
  APPROVE_STANDARD_MONITORING: 'APPROVE_STANDARD_MONITORING'
});

export const FORBIDDEN_OBJECT_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

/**
 * Canonical Control Library aligned with EU AI Act, NIST AI RMF 1.0, and ISO/IEC 42001.
 * @type {readonly Array<{id: string, title: string, nistFunction: 'GOVERN'|'MAP'|'MEASURE'|'MANAGE', nistSubcategory: string, euAiActRef: string, iso42001Ref: string, applicableTiers: readonly string[], mandatory: boolean}>}
 */
export const CONTROL_CATALOG = Object.freeze([
  Object.freeze({
    id: 'CTRL-ART5-01',
    title: 'Prohibited AI Practice Hard Stop & Legal Escalation',
    nistFunction: 'GOVERN',
    nistSubcategory: 'GOVERN 1.1',
    euAiActRef: 'Article 5',
    iso42001Ref: 'Clause 4.2 / A.2.2',
    applicableTiers: Object.freeze([RISK_TIERS.UNACCEPTABLE_PROHIBITED]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-RM-01',
    title: 'Continuous Lifecycle Risk Management System',
    nistFunction: 'GOVERN',
    nistSubcategory: 'GOVERN 1.3',
    euAiActRef: 'Article 9',
    iso42001Ref: 'Clause 6.1.2',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-DG-02',
    title: 'Training & Evaluation Dataset Governance and Bias Audit',
    nistFunction: 'MAP',
    nistSubcategory: 'MAP 2.3',
    euAiActRef: 'Article 10',
    iso42001Ref: 'A.7.3 / A.7.4',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-TD-03',
    title: 'Technical Documentation, Model Card & Architecture Lineage',
    nistFunction: 'MAP',
    nistSubcategory: 'MAP 1.5',
    euAiActRef: 'Article 11',
    iso42001Ref: 'A.6.2.4',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK, RISK_TIERS.LIMITED_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-LOG-04',
    title: 'Tamper-Evident Automatic Event Logging & Traceability',
    nistFunction: 'MEASURE',
    nistSubcategory: 'MEASURE 2.4',
    euAiActRef: 'Article 12',
    iso42001Ref: 'A.6.2.8',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-HITL-05',
    title: 'Mandatory Human-in-the-Loop Override & Kill-Switch Authority',
    nistFunction: 'MANAGE',
    nistSubcategory: 'MANAGE 2.4',
    euAiActRef: 'Article 14',
    iso42001Ref: 'A.9.3',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-SEC-06',
    title: 'Accuracy, Robustness, Adversarial & Prompt-Injection Resilience',
    nistFunction: 'MEASURE',
    nistSubcategory: 'MEASURE 2.7',
    euAiActRef: 'Article 15',
    iso42001Ref: 'A.6.2.6',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK, RISK_TIERS.LIMITED_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-TR-07',
    title: 'User-Facing AI Interaction Disclosure & Synthetic Content Labeling',
    nistFunction: 'MAP',
    nistSubcategory: 'MAP 3.4',
    euAiActRef: 'Article 50',
    iso42001Ref: 'A.8.2',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK, RISK_TIERS.LIMITED_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-INV-08',
    title: 'Enterprise AI Asset Registry & Owner Accountability',
    nistFunction: 'GOVERN',
    nistSubcategory: 'GOVERN 2.1',
    euAiActRef: 'Voluntary Code / Baseline',
    iso42001Ref: 'A.4.2',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK, RISK_TIERS.LIMITED_RISK, RISK_TIERS.MINIMAL_RISK]),
    mandatory: true
  }),
  Object.freeze({
    id: 'CTRL-MON-09',
    title: 'Post-Deployment Drift & Incident Escalation Runbook',
    nistFunction: 'MANAGE',
    nistSubcategory: 'MANAGE 4.1',
    euAiActRef: 'Article 72',
    iso42001Ref: 'Clause 9.1 / A.10.2',
    applicableTiers: Object.freeze([RISK_TIERS.HIGH_RISK, RISK_TIERS.LIMITED_RISK, RISK_TIERS.MINIMAL_RISK]),
    mandatory: false
  })
]);

/**
 * Representative synthetic enterprise AI use-case portfolio (0 tenant PII).
 */
export const SHOWCASE_USE_CASES = Object.freeze([
  Object.freeze({
    id: 'UC-2026-001',
    name: 'Talent Screening & Candidate Ranking Assistant',
    businessUnit: 'Global Human Resources',
    ownerRole: 'VP Talent Operations',
    lifecycleStage: 'PRE_DEPLOYMENT_REVIEW',
    impactLevel: 5,
    autonomyLevel: 4,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'employment_hr',
    userFacingGenerative: false,
    prohibitedFlags: Object.freeze([]),
    implementedControls: Object.freeze([
      'CTRL-RM-01',
      'CTRL-DG-02',
      'CTRL-TD-03',
      'CTRL-LOG-04',
      'CTRL-HITL-05',
      'CTRL-TR-07',
      'CTRL-INV-08'
    ])
  }),
  Object.freeze({
    id: 'UC-2026-002',
    name: 'Commercial Credit Underwriting Co-Pilot',
    businessUnit: 'Enterprise Lending & Risk',
    ownerRole: 'Chief Credit Risk Officer',
    lifecycleStage: 'CONTROL_VALIDATION',
    impactLevel: 5,
    autonomyLevel: 3,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'essential_services_credit',
    userFacingGenerative: false,
    prohibitedFlags: Object.freeze([]),
    implementedControls: Object.freeze([
      'CTRL-RM-01',
      'CTRL-DG-02',
      'CTRL-TD-03',
      'CTRL-LOG-04',
      'CTRL-HITL-05',
      'CTRL-SEC-06',
      'CTRL-TR-07',
      'CTRL-INV-08',
      'CTRL-MON-09'
    ])
  }),
  Object.freeze({
    id: 'UC-2026-003',
    name: 'Workplace Emotion & Engagement Camera Monitor (Blocked Proposal)',
    businessUnit: 'Facilities Analytics Pilot',
    ownerRole: 'Workplace Operations Lead',
    lifecycleStage: 'INTAKE_BLOCKED',
    impactLevel: 5,
    autonomyLevel: 5,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'employment_hr',
    userFacingGenerative: false,
    prohibitedFlags: Object.freeze(['workplace_emotion_inference']),
    implementedControls: Object.freeze(['CTRL-ART5-01'])
  }),
  Object.freeze({
    id: 'UC-2026-004',
    name: 'Internal Policy & SOP Knowledge Chatbot',
    businessUnit: 'Enterprise IT & Operations',
    ownerRole: 'Director of Workplace Platforms',
    lifecycleStage: 'MONITORED_PILOT',
    impactLevel: 2,
    autonomyLevel: 2,
    dataSensitivity: 3,
    regulatoryExposure: 2,
    annexIIIDomain: 'none',
    userFacingGenerative: true,
    prohibitedFlags: Object.freeze([]),
    implementedControls: Object.freeze([
      'CTRL-TD-03',
      'CTRL-SEC-06',
      'CTRL-TR-07',
      'CTRL-INV-08',
      'CTRL-MON-09'
    ])
  }),
  Object.freeze({
    id: 'UC-2026-005',
    name: 'Warehouse Inventory & Demand Forecasting Model',
    businessUnit: 'Supply Chain Planning',
    ownerRole: 'Head of Supply Chain Analytics',
    lifecycleStage: 'APPROVED_MONITORED',
    impactLevel: 2,
    autonomyLevel: 2,
    dataSensitivity: 1,
    regulatoryExposure: 1,
    annexIIIDomain: 'none',
    userFacingGenerative: false,
    prohibitedFlags: Object.freeze([]),
    implementedControls: Object.freeze(['CTRL-INV-08', 'CTRL-MON-09'])
  }),
  Object.freeze({
    id: 'UC-2026-006',
    name: 'Clinical Intake Triage Prioritization Advisor',
    businessUnit: 'Digital Health Operations',
    ownerRole: 'Chief Medical Informatics Officer',
    lifecycleStage: 'PRE_DEPLOYMENT_REVIEW',
    impactLevel: 5,
    autonomyLevel: 3,
    dataSensitivity: 5,
    regulatoryExposure: 5,
    annexIIIDomain: 'healthcare_clinical',
    userFacingGenerative: true,
    prohibitedFlags: Object.freeze([]),
    implementedControls: Object.freeze([
      'CTRL-RM-01',
      'CTRL-TD-03',
      'CTRL-HITL-05',
      'CTRL-TR-07',
      'CTRL-INV-08'
    ])
  })
]);

export const SHOWCASE_VENDORS = Object.freeze([
  Object.freeze({
    id: 'VND-001',
    name: 'FoundryLLM Enterprise Cloud (Synthetic)',
    category: 'Foundation Model API',
    trainsOnCustomerData: false,
    hasSoc2OrIso27001: true,
    hasIso42001Alignment: true,
    dataResidencyControl: true,
    subprocessorTransparency: true,
    incidentSlaHours: 24,
    providesModelCardAndEvals: true
  }),
  Object.freeze({
    id: 'VND-002',
    name: 'ShadowVision Biometrics SaaS (Synthetic)',
    category: 'Computer Vision SaaS',
    trainsOnCustomerData: true,
    hasSoc2OrIso27001: false,
    hasIso42001Alignment: false,
    dataResidencyControl: false,
    subprocessorTransparency: false,
    incidentSlaHours: 168,
    providesModelCardAndEvals: false
  }),
  Object.freeze({
    id: 'VND-003',
    name: 'DocVector RAG Platform (Synthetic)',
    category: 'Enterprise Retrieval Platform',
    trainsOnCustomerData: false,
    hasSoc2OrIso27001: true,
    hasIso42001Alignment: false,
    dataResidencyControl: true,
    subprocessorTransparency: true,
    incidentSlaHours: 48,
    providesModelCardAndEvals: true
  })
]);

export const SHOWCASE_EXCEPTIONS = Object.freeze([
  Object.freeze({
    id: 'EXC-2026-011',
    useCaseId: 'UC-2026-001',
    controlId: 'CTRL-SEC-06',
    justification: 'Red-team adversarial harness scheduled with external assessor prior to GA.',
    compensatingControl: 'Mandatory dual-recruiter manual review of 100% shortlisted outputs and read-only sandbox mode.',
    approverName: 'Elena Vasquez (CAIO)',
    requestedDays: 45,
    expiresAt: '2027-01-15'
  }),
  Object.freeze({
    id: 'EXC-2026-012',
    useCaseId: 'UC-2026-003',
    controlId: 'CTRL-ART5-01',
    justification: 'Requested temporary waiver for workplace emotion telemetry pilot.',
    compensatingControl: 'Aggregated floor-level metrics only.',
    approverName: 'Facilities Lead',
    requestedDays: 30,
    expiresAt: '2027-01-10'
  })
]);

/**
 * Escapes HTML special characters to prevent XSS in text reports or serialized views.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  const str = String(value ?? '');
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Sanitizes free-form text by stripping control characters and clamping length.
 * @param {unknown} value
 * @param {number} [maxLength=240]
 * @returns {string}
 */
export function sanitizeText(value, maxLength = 240) {
  if (typeof value !== 'string') {
    return '';
  }
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 32 && code !== 127) {
      cleaned += value[i];
    } else if (code === 9 || code === 10 || code === 13) {
      cleaned += ' ';
    }
  }
  return cleaned.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

/**
 * Recursively asserts that an object contains no prototype-pollution keys.
 * @param {unknown} payload
 * @param {number} [depth=0]
 */
export function assertSafeObject(payload, depth = 0) {
  if (depth > 12) {
    throw new TypeError('Payload nesting depth exceeds security boundary (max 12).');
  }
  if (payload === null || typeof payload !== 'object') {
    return;
  }
  if (Array.isArray(payload)) {
    if (payload.length > 250) {
      throw new RangeError('Array payload exceeds maximum allowed length (250).');
    }
    for (const item of payload) {
      assertSafeObject(item, depth + 1);
    }
    return;
  }
  for (const key of Object.keys(payload)) {
    if (FORBIDDEN_OBJECT_KEYS.includes(key)) {
      throw new TypeError(`Forbidden prototype-pollution key detected: ${key}`);
    }
    assertSafeObject(payload[key], depth + 1);
  }
}

/**
 * Deterministic 64-bit FNV-1a hex fingerprint for traceable synthetic audit entries.
 * Works identically across browser and Node.js with zero external crypto dependencies.
 * @param {string} input
 * @returns {string}
 */
export function computeDeterministicFingerprint(input) {
  const str = String(input ?? '');
  let h1 = 0x811c9dc5;
  let h2 = 0xcbf29ce4;
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + i) & 0xff;
    h2 = Math.imul(h2, 0x01000193) >>> 0;
  }
  return `agct-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/**
 * Clamps and validates a 1..5 governance scoring factor.
 * @param {unknown} value
 * @param {string} fieldName
 * @returns {number}
 */
function parseScoreFactor(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 1 || num > 5) {
    throw new RangeError(`${fieldName} must be an integer between 1 and 5.`);
  }
  return num;
}

/**
 * Evaluates an AI use case against EU AI Act, NIST AI RMF 1.0, and ISO/IEC 42001 controls.
 * @param {Record<string, unknown>} rawInput
 */
export function evaluateUseCase(rawInput) {
  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    throw new TypeError('Use-case payload must be a JSON object.');
  }
  assertSafeObject(rawInput);

  const id = sanitizeText(rawInput.id || 'UC-CUSTOM', 40) || 'UC-CUSTOM';
  const name = sanitizeText(rawInput.name, 140);
  if (!name) {
    throw new TypeError('name is required and must be a non-empty string.');
  }

  const businessUnit = sanitizeText(rawInput.businessUnit || 'Enterprise AI Portfolio', 100) || 'Enterprise AI Portfolio';
  const ownerRole = sanitizeText(rawInput.ownerRole || 'AI System Owner', 100) || 'AI System Owner';
  const lifecycleStage = sanitizeText(rawInput.lifecycleStage || 'INTAKE_ASSESSMENT', 60) || 'INTAKE_ASSESSMENT';

  const impactLevel = parseScoreFactor(rawInput.impactLevel, 'impactLevel');
  const autonomyLevel = parseScoreFactor(rawInput.autonomyLevel, 'autonomyLevel');
  const dataSensitivity = parseScoreFactor(rawInput.dataSensitivity, 'dataSensitivity');
  const regulatoryExposure = parseScoreFactor(rawInput.regulatoryExposure, 'regulatoryExposure');

  const annexIIIDomain = typeof rawInput.annexIIIDomain === 'string' ? rawInput.annexIIIDomain.trim() : 'none';
  if (!ANNEX_III_DOMAINS.includes(annexIIIDomain)) {
    throw new RangeError(`Unsupported annexIIIDomain: ${annexIIIDomain}`);
  }

  const userFacingGenerative = Boolean(rawInput.userFacingGenerative);

  const rawProhibited = Array.isArray(rawInput.prohibitedFlags) ? rawInput.prohibitedFlags : [];
  const prohibitedFlags = [];
  for (const flag of rawProhibited) {
    if (typeof flag !== 'string' || !EU_PROHIBITED_PRACTICES.includes(flag)) {
      throw new RangeError(`Unsupported prohibited flag: ${String(flag)}`);
    }
    if (!prohibitedFlags.includes(flag)) {
      prohibitedFlags.push(flag);
    }
  }

  const knownControlIds = new Set(CONTROL_CATALOG.map((c) => c.id));
  const rawImplemented = Array.isArray(rawInput.implementedControls) ? rawInput.implementedControls : [];
  const implementedControls = [];
  for (const ctrlId of rawImplemented) {
    if (typeof ctrlId === 'string' && knownControlIds.has(ctrlId) && !implementedControls.includes(ctrlId)) {
      implementedControls.push(ctrlId);
    }
  }

  const weightedScore = Math.round(
    ((impactLevel * 0.32 + autonomyLevel * 0.20 + dataSensitivity * 0.24 + regulatoryExposure * 0.24) / 5) * 100
  );

  let riskTier = RISK_TIERS.MINIMAL_RISK;
  let riskScore = weightedScore;
  let euAiActBasis = 'Minimal-risk AI system — voluntary codes of conduct and enterprise inventory baseline.';
  let nistMaturityRequired = 'TIER_1_PARTIAL';
  let hitlAuthority = 'DOMAIN_OWNER_SELF_ATTESTATION';
  let exceptionEligible = true;

  if (prohibitedFlags.length > 0) {
    riskTier = RISK_TIERS.UNACCEPTABLE_PROHIBITED;
    riskScore = 100;
    euAiActBasis = `EU AI Act Article 5 Prohibited Practice (${prohibitedFlags.join(', ')}) — deployment strictly forbidden.`;
    nistMaturityRequired = 'PROHIBITED_HARD_STOP';
    hitlAuthority = 'AI_ETHICS_AND_LEGAL_HARD_BLOCK';
    exceptionEligible = false;
  } else if (annexIIIDomain !== 'none' || weightedScore >= 72 || (impactLevel >= 5 && regulatoryExposure >= 4)) {
    riskTier = RISK_TIERS.HIGH_RISK;
    riskScore = Math.max(weightedScore, 75);
    euAiActBasis =
      annexIIIDomain !== 'none'
        ? `EU AI Act Annex III High-Risk Domain (${annexIIIDomain}) — Articles 9–15 conformity & human oversight mandatory.`
        : 'Composite impact/regulatory exposure exceeds high-risk governance threshold (>= 72).';
    nistMaturityRequired = 'TIER_4_ADAPTIVE';
    hitlAuthority = 'CAIO_AND_ENTERPRISE_RISK_COMMITTEE';
  } else if (userFacingGenerative || weightedScore >= 45) {
    riskTier = RISK_TIERS.LIMITED_RISK;
    riskScore = Math.max(weightedScore, 45);
    euAiActBasis = 'EU AI Act Article 50 Limited-Risk Transparency — AI disclosure, robustness, and technical documentation required.';
    nistMaturityRequired = 'TIER_3_REPEATABLE';
    hitlAuthority = 'DOMAIN_OWNER_AND_SECURITY_REVIEW';
  }

  const requiredControls = CONTROL_CATALOG.filter((ctrl) => ctrl.applicableTiers.includes(riskTier));
  const mandatoryControls = requiredControls.filter((ctrl) => ctrl.mandatory);
  const missingMandatoryControls = mandatoryControls.filter((ctrl) => !implementedControls.includes(ctrl.id));
  const satisfiedRequiredCount = requiredControls.filter((ctrl) => implementedControls.includes(ctrl.id)).length;
  const controlReadinessPct =
    requiredControls.length === 0 ? 100 : Math.round((satisfiedRequiredCount / requiredControls.length) * 100);

  /** @type {Record<'GOVERN'|'MAP'|'MEASURE'|'MANAGE', {required: number, implemented: number, pct: number}>} */
  const nistCoverage = {
    GOVERN: { required: 0, implemented: 0, pct: 100 },
    MAP: { required: 0, implemented: 0, pct: 100 },
    MEASURE: { required: 0, implemented: 0, pct: 100 },
    MANAGE: { required: 0, implemented: 0, pct: 100 }
  };

  for (const ctrl of requiredControls) {
    const bucket = nistCoverage[ctrl.nistFunction];
    bucket.required += 1;
    if (implementedControls.includes(ctrl.id)) {
      bucket.implemented += 1;
    }
  }
  for (const fn of Object.keys(nistCoverage)) {
    const b = nistCoverage[fn];
    b.pct = b.required === 0 ? 100 : Math.round((b.implemented / b.required) * 100);
  }

  let decision = DEPLOYMENT_DECISIONS.APPROVE_STANDARD_MONITORING;
  let rationale = 'Baseline governance controls verified; standard post-deployment monitoring applies.';

  if (riskTier === RISK_TIERS.UNACCEPTABLE_PROHIBITED) {
    decision = DEPLOYMENT_DECISIONS.BLOCK_DEPLOYMENT;
    rationale = 'Blocked under EU AI Act Article 5 prohibited practice rule. Policy exceptions are non-waivable.';
  } else if (missingMandatoryControls.length > 0) {
    decision = DEPLOYMENT_DECISIONS.HOLD_FOR_REMEDIATION;
    rationale = `Hold deployment until ${missingMandatoryControls.length} mandatory control(s) are evidenced or covered by an approved time-bound policy exception.`;
  } else if (riskTier === RISK_TIERS.HIGH_RISK) {
    decision = DEPLOYMENT_DECISIONS.APPROVE_WITH_HITL_CONTROLS;
    rationale = 'All mandatory high-risk controls evidenced. Release requires explicit CAIO & Risk Committee human sign-off.';
  }

  const auditFingerprint = computeDeterministicFingerprint(
    `${id}|${riskTier}|${riskScore}|${decision}|${implementedControls.join(',')}`
  );

  return {
    id,
    name,
    businessUnit,
    ownerRole,
    lifecycleStage,
    inputs: {
      impactLevel,
      autonomyLevel,
      dataSensitivity,
      regulatoryExposure,
      annexIIIDomain,
      userFacingGenerative,
      prohibitedFlags
    },
    riskTier,
    riskScore,
    euAiActBasis,
    nistMaturityRequired,
    hitlAuthority,
    exceptionEligible,
    decision,
    rationale,
    controlReadinessPct,
    requiredControls: requiredControls.map((c) => ({
      ...c,
      status: implementedControls.includes(c.id) ? 'EVIDENCED' : 'MISSING'
    })),
    missingMandatoryControls: missingMandatoryControls.map((c) => c.id),
    nistCoverage,
    auditFingerprint
  };
}

/**
 * Validates a policy exception request against hard governance invariants.
 * @param {Record<string, unknown>} rawException
 * @param {ReturnType<typeof evaluateUseCase>} useCaseEvaluation
 * @param {string} [referenceDateIso='2026-12-02']
 */
export function evaluatePolicyException(rawException, useCaseEvaluation, referenceDateIso = '2026-12-02') {
  if (!rawException || typeof rawException !== 'object' || Array.isArray(rawException)) {
    throw new TypeError('Exception payload must be a JSON object.');
  }
  assertSafeObject(rawException);

  if (!useCaseEvaluation || typeof useCaseEvaluation !== 'object' || !useCaseEvaluation.riskTier) {
    throw new TypeError('Valid useCaseEvaluation is required to validate a policy exception.');
  }

  const id = sanitizeText(rawException.id || 'EXC-CUSTOM', 40) || 'EXC-CUSTOM';
  const controlId = sanitizeText(rawException.controlId, 40);
  const justification = sanitizeText(rawException.justification, 300);
  const compensatingControl = sanitizeText(rawException.compensatingControl, 300);
  const approverName = sanitizeText(rawException.approverName, 120);
  const requestedDays = Number(rawException.requestedDays);
  const expiresAt = sanitizeText(rawException.expiresAt, 30);

  if (!controlId) {
    throw new TypeError('controlId is required.');
  }

  const maxAllowedDays = useCaseEvaluation.riskTier === RISK_TIERS.HIGH_RISK ? 90 : 180;
  const reasons = [];
  let disposition = 'APPROVED_CONDITIONAL';

  if (useCaseEvaluation.riskTier === RISK_TIERS.UNACCEPTABLE_PROHIBITED || !useCaseEvaluation.exceptionEligible) {
    disposition = 'REJECTED_NON_WAIVABLE';
    reasons.push('EU AI Act Article 5 prohibited practices are strictly non-waivable; no policy exception can be granted.');
  } else {
    if (!justification || justification.length < 12) {
      reasons.push('Documented business and risk justification (>= 12 chars) is required.');
    }
    if (!compensatingControl || compensatingControl.length < 15) {
      reasons.push('Concrete compensating control (>= 15 chars) is mandatory before conditional sign-off.');
    }
    if (!approverName || approverName.length < 3) {
      reasons.push('Named human approver is mandatory (automated self-approval is forbidden).');
    }
    if (!Number.isFinite(requestedDays) || requestedDays < 1 || requestedDays > maxAllowedDays) {
      reasons.push(`Requested exception window must be between 1 and ${maxAllowedDays} days for ${useCaseEvaluation.riskTier}.`);
    }
    if (expiresAt) {
      const expTime = Date.parse(expiresAt);
      const refTime = Date.parse(referenceDateIso);
      if (Number.isNaN(expTime)) {
        reasons.push('expiresAt must be a valid ISO-8601 date (YYYY-MM-DD).');
      } else if (!Number.isNaN(refTime) && expTime < refTime) {
        disposition = 'EXPIRED';
        reasons.push(`Policy exception expired on ${expiresAt} (reference date: ${referenceDateIso}).`);
      }
    }

    if (disposition !== 'EXPIRED' && reasons.length > 0) {
      disposition = 'REJECTED_POLICY_VIOLATION';
    }
  }

  return {
    id,
    useCaseId: useCaseEvaluation.id,
    riskTier: useCaseEvaluation.riskTier,
    controlId,
    disposition,
    approved: disposition === 'APPROVED_CONDITIONAL',
    maxAllowedDays,
    requestedDays: Number.isFinite(requestedDays) ? requestedDays : null,
    expiresAt: expiresAt || null,
    approverName: approverName || null,
    humanSignOffRequired: true,
    reasons: reasons.length > 0 ? reasons : ['Compensating control, expiration bound, and named human approver verified.'],
    auditFingerprint: computeDeterministicFingerprint(`${id}|${useCaseEvaluation.id}|${controlId}|${disposition}`)
  };
}

/**
 * Evaluates third-party AI vendor supply-chain risk posture.
 * @param {Record<string, unknown>} rawVendor
 */
export function evaluateVendorRisk(rawVendor) {
  if (!rawVendor || typeof rawVendor !== 'object' || Array.isArray(rawVendor)) {
    throw new TypeError('Vendor payload must be a JSON object.');
  }
  assertSafeObject(rawVendor);

  const id = sanitizeText(rawVendor.id || 'VND-CUSTOM', 40) || 'VND-CUSTOM';
  const name = sanitizeText(rawVendor.name, 120);
  if (!name) {
    throw new TypeError('Vendor name is required.');
  }
  const category = sanitizeText(rawVendor.category || 'AI SaaS Vendor', 80) || 'AI SaaS Vendor';

  const trainsOnCustomerData = Boolean(rawVendor.trainsOnCustomerData);
  const hasSoc2OrIso27001 = Boolean(rawVendor.hasSoc2OrIso27001);
  const hasIso42001Alignment = Boolean(rawVendor.hasIso42001Alignment);
  const dataResidencyControl = Boolean(rawVendor.dataResidencyControl);
  const subprocessorTransparency = Boolean(rawVendor.subprocessorTransparency);
  const providesModelCardAndEvals = Boolean(rawVendor.providesModelCardAndEvals);
  const incidentSlaHours = Number(rawVendor.incidentSlaHours ?? 72);

  if (!Number.isFinite(incidentSlaHours) || incidentSlaHours < 1 || incidentSlaHours > 720) {
    throw new RangeError('incidentSlaHours must be a number between 1 and 720.');
  }

  let riskPoints = 0;
  const findings = [];

  if (trainsOnCustomerData) {
    riskPoints += 35;
    findings.push('Vendor retains rights to train models on customer data (high IP & confidentiality exposure).');
  }
  if (!hasSoc2OrIso27001) {
    riskPoints += 25;
    findings.push('Missing SOC 2 Type II or ISO/IEC 27001 baseline security attestation.');
  }
  if (!hasIso42001Alignment) {
    riskPoints += 10;
    findings.push('No documented ISO/IEC 42001 AI Management System alignment.');
  }
  if (!dataResidencyControl) {
    riskPoints += 10;
    findings.push('Lacks enforceable regional data residency controls.');
  }
  if (!subprocessorTransparency) {
    riskPoints += 10;
    findings.push('Subprocessor and foundation-model supply-chain lineage undisclosed.');
  }
  if (!providesModelCardAndEvals) {
    riskPoints += 5;
    findings.push('Model card and safety benchmark evaluation disclosures absent.');
  }
  if (incidentSlaHours > 48) {
    riskPoints += 5;
    findings.push(`Security/AI incident notification SLA (${incidentSlaHours}h) exceeds 48-hour enterprise threshold.`);
  }

  const riskScore = Math.min(100, riskPoints);
  let vendorTier = 'LOW';
  let procurementGate = 'APPROVED_STANDARD_DPA';

  if (riskScore >= 70 || (trainsOnCustomerData && !hasSoc2OrIso27001)) {
    vendorTier = 'CRITICAL';
    procurementGate = 'BLOCK_PROCUREMENT';
  } else if (riskScore >= 40) {
    vendorTier = 'HIGH';
    procurementGate = 'REQUIRE_CAIO_AND_CISO_WAIVER';
  } else if (riskScore >= 20) {
    vendorTier = 'MODERATE';
    procurementGate = 'CONDITIONAL_DPA_ADDENDUM';
  }

  return {
    id,
    name,
    category,
    riskScore,
    vendorTier,
    procurementGate,
    findings: findings.length > 0 ? findings : ['All baseline vendor security, privacy, and AI transparency controls satisfied.'],
    auditFingerprint: computeDeterministicFingerprint(`${id}|${name}|${vendorTier}|${riskScore}`)
  };
}

/**
 * Evaluates a full portfolio of use cases, exceptions, and vendors and produces executive KPIs.
 * @param {{useCases?: readonly Record<string, unknown>[], exceptions?: readonly Record<string, unknown>[], vendors?: readonly Record<string, unknown>[]}} [portfolio]
 */
export function evaluatePortfolio(portfolio = {}) {
  assertSafeObject(portfolio);
  const useCases = Array.isArray(portfolio.useCases) ? portfolio.useCases : SHOWCASE_USE_CASES;
  const exceptions = Array.isArray(portfolio.exceptions) ? portfolio.exceptions : SHOWCASE_EXCEPTIONS;
  const vendors = Array.isArray(portfolio.vendors) ? portfolio.vendors : SHOWCASE_VENDORS;

  const evaluatedUseCases = useCases.map((uc) => evaluateUseCase(uc));
  const useCaseById = new Map(evaluatedUseCases.map((ev) => [ev.id, ev]));

  const evaluatedExceptions = exceptions
    .filter((exc) => exc && typeof exc.useCaseId === 'string' && useCaseById.has(exc.useCaseId))
    .map((exc) => evaluatePolicyException(exc, useCaseById.get(exc.useCaseId)));

  const evaluatedVendors = vendors.map((v) => evaluateVendorRisk(v));

  const tierCounts = {
    [RISK_TIERS.UNACCEPTABLE_PROHIBITED]: 0,
    [RISK_TIERS.HIGH_RISK]: 0,
    [RISK_TIERS.LIMITED_RISK]: 0,
    [RISK_TIERS.MINIMAL_RISK]: 0
  };

  let readinessSum = 0;
  let blockedCount = 0;
  let holdCount = 0;

  for (const ev of evaluatedUseCases) {
    tierCounts[ev.riskTier] += 1;
    readinessSum += ev.controlReadinessPct;
    if (ev.decision === DEPLOYMENT_DECISIONS.BLOCK_DEPLOYMENT) {
      blockedCount += 1;
    } else if (ev.decision === DEPLOYMENT_DECISIONS.HOLD_FOR_REMEDIATION) {
      holdCount += 1;
    }
  }

  const averageReadinessPct =
    evaluatedUseCases.length === 0 ? 100 : Math.round(readinessSum / evaluatedUseCases.length);

  return {
    metadata: ENGINE_METADATA,
    summary: {
      totalUseCases: evaluatedUseCases.length,
      tierCounts,
      blockedCount,
      holdForRemediationCount: holdCount,
      averageReadinessPct,
      totalExceptions: evaluatedExceptions.length,
      nonWaivableExceptionsRejected: evaluatedExceptions.filter((e) => e.disposition === 'REJECTED_NON_WAIVABLE').length,
      totalVendors: evaluatedVendors.length,
      criticalVendors: evaluatedVendors.filter((v) => v.vendorTier === 'CRITICAL').length
    },
    useCases: evaluatedUseCases,
    exceptions: evaluatedExceptions,
    vendors: evaluatedVendors,
    controls: CONTROL_CATALOG
  };
}
