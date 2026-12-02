/**
 * AI Governance Control Tower — CSP-Safe Interactive UI Controller
 *
 * Security invariants:
 * - Zero inline scripts or inline event attributes.
 * - Zero innerHTML / outerHTML / document.write usage; all DOM nodes built safely with createElement & textContent.
 * - Communicates exclusively with local same-origin /api/* endpoints with deterministic client-module fallback.
 */

import {
  evaluatePolicyException,
  evaluatePortfolio,
  evaluateUseCase
} from '/src/governance-engine.js';

const state = {
  portfolio: null,
  auditTrail: []
};

/**
 * Helper to create a DOM element with className and textContent.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = String(text);
  }
  return node;
}

function badgeClassForTier(tier) {
  switch (tier) {
    case 'UNACCEPTABLE_PROHIBITED':
    case 'CRITICAL':
    case 'BLOCK_DEPLOYMENT':
    case 'REJECTED_NON_WAIVABLE':
    case 'REJECTED_POLICY_VIOLATION':
    case 'EXPIRED':
      return 'badge badge-prohibited';
    case 'HIGH_RISK':
    case 'HIGH':
    case 'HOLD_FOR_REMEDIATION':
      return 'badge badge-high';
    case 'LIMITED_RISK':
    case 'MODERATE':
      return 'badge badge-limited';
    default:
      return 'badge badge-minimal';
  }
}

function recordAudit(eventType, subject, outcome, fingerprint) {
  state.auditTrail.unshift({
    eventType,
    subject,
    outcome,
    fingerprint
  });
  renderAuditTrail();
}

function renderKpis(summary) {
  const grid = document.getElementById('kpi-grid');
  if (!grid) return;
  grid.replaceChildren();

  const items = [
    ['AI Systems Tracked', String(summary.totalUseCases)],
    ['Prohibited (Art. 5)', String(summary.tierCounts.UNACCEPTABLE_PROHIBITED)],
    ['High-Risk (Annex III)', String(summary.tierCounts.HIGH_RISK)],
    ['Avg Control Readiness', `${summary.averageReadinessPct}%`],
    ['Blocked Deployments', String(summary.blockedCount)],
    ['Critical AI Vendors', String(summary.criticalVendors)]
  ];

  for (const [label, value] of items) {
    const card = el('div', 'kpi-card');
    card.appendChild(el('div', 'kpi-label', label));
    card.appendChild(el('div', 'kpi-value', value));
    grid.appendChild(card);
  }
}

function renderUseCaseDetail(useCase) {
  const card = document.getElementById('detail-card');
  const title = document.getElementById('detail-title');
  const fp = document.getElementById('detail-fingerprint');
  const basis = document.getElementById('detail-basis');
  const rationale = document.getElementById('detail-rationale');
  const nistWrap = document.getElementById('detail-nist');
  const tbody = document.getElementById('detail-controls-tbody');
  if (!card || !title || !fp || !basis || !rationale || !nistWrap || !tbody) return;

  card.hidden = false;
  title.textContent = `${useCase.id} — ${useCase.name} (${useCase.riskTier})`;
  fp.textContent = useCase.auditFingerprint;
  basis.textContent = `Regulatory Basis: ${useCase.euAiActBasis} | HITL Authority: ${useCase.hitlAuthority}`;
  rationale.textContent = `Decision (${useCase.decision}): ${useCase.rationale}`;

  nistWrap.replaceChildren();
  for (const fn of ['GOVERN', 'MAP', 'MEASURE', 'MANAGE']) {
    const bucket = useCase.nistCoverage[fn];
    const cell = el('div', 'nist-cell');
    cell.appendChild(el('div', 'kpi-label', `NIST ${fn}`));
    cell.appendChild(el('div', 'kpi-value', `${bucket.pct}%`));
    cell.appendChild(el('div', 'muted', `${bucket.implemented}/${bucket.required} controls`));
    nistWrap.appendChild(cell);
  }

  tbody.replaceChildren();
  for (const ctrl of useCase.requiredControls) {
    const tr = el('tr');
    tr.appendChild(el('td', 'mono-tag', ctrl.id));
    tr.appendChild(el('td', '', ctrl.title));
    tr.appendChild(el('td', '', `${ctrl.nistFunction} (${ctrl.nistSubcategory})`));
    tr.appendChild(el('td', '', ctrl.euAiActRef));
    tr.appendChild(el('td', '', ctrl.iso42001Ref));
    const statusTd = el('td');
    statusTd.appendChild(
      el('span', ctrl.status === 'EVIDENCED' ? 'badge badge-ok' : 'badge badge-high', ctrl.status)
    );
    tr.appendChild(statusTd);
    tbody.appendChild(tr);
  }
}

function renderPortfolioTable() {
  const tbody = document.getElementById('portfolio-tbody');
  const tierFilter = document.getElementById('tier-filter');
  const searchFilter = document.getElementById('search-filter');
  if (!tbody || !state.portfolio) return;

  const selectedTier = tierFilter ? tierFilter.value : 'ALL';
  const query = searchFilter ? searchFilter.value.trim().toLowerCase() : '';

  const filtered = state.portfolio.useCases.filter((uc) => {
    if (selectedTier !== 'ALL' && uc.riskTier !== selectedTier) {
      return false;
    }
    if (query) {
      const hay = `${uc.id} ${uc.name} ${uc.businessUnit}`.toLowerCase();
      return hay.includes(query);
    }
    return true;
  });

  tbody.replaceChildren();
  for (const uc of filtered) {
    const tr = el('tr');
    tr.appendChild(el('td', '', uc.id));

    const nameTd = el('td');
    nameTd.appendChild(el('div', '', uc.name));
    nameTd.appendChild(el('div', 'muted', `${uc.businessUnit} • ${uc.ownerRole}`));
    tr.appendChild(nameTd);

    const tierTd = el('td');
    tierTd.appendChild(el('span', badgeClassForTier(uc.riskTier), uc.riskTier));
    tr.appendChild(tierTd);

    tr.appendChild(el('td', '', `${uc.riskScore}/100`));
    tr.appendChild(el('td', '', `${uc.controlReadinessPct}%`));

    const decTd = el('td');
    decTd.appendChild(el('span', badgeClassForTier(uc.decision), uc.decision));
    tr.appendChild(decTd);

    const actTd = el('td');
    const inspectBtn = el('button', 'btn-secondary', 'Inspect Controls');
    inspectBtn.type = 'button';
    inspectBtn.addEventListener('click', () => {
      renderUseCaseDetail(uc);
    });
    actTd.appendChild(inspectBtn);
    tr.appendChild(actTd);

    tbody.appendChild(tr);
  }
}

function renderVendors() {
  const tbody = document.getElementById('vendor-tbody');
  if (!tbody || !state.portfolio) return;
  tbody.replaceChildren();

  for (const v of state.portfolio.vendors) {
    const tr = el('tr');
    const nameTd = el('td');
    nameTd.appendChild(el('div', '', v.name));
    nameTd.appendChild(el('div', 'muted', v.category));
    tr.appendChild(nameTd);

    tr.appendChild(el('td', '', `${v.riskScore}/100`));

    const tierTd = el('td');
    tierTd.appendChild(el('span', badgeClassForTier(v.vendorTier), v.vendorTier));
    tr.appendChild(tierTd);

    tr.appendChild(el('td', '', v.procurementGate));
    tbody.appendChild(tr);
  }
}

function renderAuditTrail() {
  const tbody = document.getElementById('audit-tbody');
  if (!tbody) return;
  tbody.replaceChildren();

  for (const item of state.auditTrail) {
    const tr = el('tr');
    tr.appendChild(el('td', '', item.eventType));
    tr.appendChild(el('td', '', item.subject));
    const outcomeTd = el('td');
    outcomeTd.appendChild(el('span', badgeClassForTier(item.outcome), item.outcome));
    tr.appendChild(outcomeTd);
    tr.appendChild(el('td', 'mono-tag', item.fingerprint));
    tbody.appendChild(tr);
  }
}

function populateExceptionTargets() {
  const select = document.getElementById('exc-uc');
  if (!select || !state.portfolio) return;
  select.replaceChildren();
  for (const uc of state.portfolio.useCases) {
    const opt = el('option', '', `${uc.id} — ${uc.name} (${uc.riskTier})`);
    opt.value = uc.id;
    select.appendChild(opt);
  }
}

function renderEvaluationResult(container, evaluation) {
  container.replaceChildren();
  const header = el('div', 'card-header');
  header.appendChild(el('span', badgeClassForTier(evaluation.riskTier), evaluation.riskTier));
  header.appendChild(el('span', 'mono-tag', evaluation.auditFingerprint));
  container.appendChild(header);

  container.appendChild(el('p', '', `Decision Gate: ${evaluation.decision} (Score: ${evaluation.riskScore}/100)`));
  container.appendChild(el('p', 'muted', evaluation.euAiActBasis));
  container.appendChild(el('p', '', `HITL Authority: ${evaluation.hitlAuthority}`));
  container.appendChild(el('p', '', `Rationale: ${evaluation.rationale}`));
  container.appendChild(
    el(
      'p',
      'muted',
      `Mandatory Controls Required: ${evaluation.requiredControls.length} | Missing: ${evaluation.missingMandatoryControls.length}`
    )
  );
}

function renderExceptionResult(container, result) {
  container.replaceChildren();
  const header = el('div', 'card-header');
  header.appendChild(el('span', badgeClassForTier(result.disposition), result.disposition));
  header.appendChild(el('span', 'mono-tag', result.auditFingerprint));
  container.appendChild(header);

  container.appendChild(
    el('p', '', `Use Case: ${result.useCaseId} (${result.riskTier}) | Control: ${result.controlId}`)
  );
  const ul = el('ul');
  for (const reason of result.reasons) {
    ul.appendChild(el('li', '', reason));
  }
  container.appendChild(ul);
}

function setupTabs() {
  const buttons = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      for (const b of buttons) {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      }
      for (const p of panels) {
        const isCurrent = p.id === `panel-${target}`;
        p.classList.toggle('active', isCurrent);
        p.hidden = !isCurrent;
      }
    });
  }
}

async function handleIntakeSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const prohibitedFlags = formData.getAll('prohibitedFlags').map(String);

  const payload = {
    id: `UC-SIM-${Date.now().toString().slice(-4)}`,
    name: String(formData.get('name') || ''),
    businessUnit: String(formData.get('businessUnit') || ''),
    annexIIIDomain: String(formData.get('annexIIIDomain') || 'none'),
    impactLevel: Number(formData.get('impactLevel')),
    autonomyLevel: Number(formData.get('autonomyLevel')),
    dataSensitivity: Number(formData.get('dataSensitivity')),
    regulatoryExposure: Number(formData.get('regulatoryExposure')),
    userFacingGenerative: Boolean(formData.get('userFacingGenerative')),
    prohibitedFlags,
    implementedControls: ['CTRL-INV-08']
  };

  let evaluation;
  try {
    const resp = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    evaluation = await resp.json();
  } catch {
    evaluation = evaluateUseCase(payload);
  }

  const box = document.getElementById('intake-result');
  if (box) {
    renderEvaluationResult(box, evaluation);
  }
  recordAudit('USE_CASE_EVALUATION', `${evaluation.id} — ${evaluation.name}`, evaluation.decision, evaluation.auditFingerprint);
}

async function handleExceptionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const payload = {
    id: `EXC-SIM-${Date.now().toString().slice(-4)}`,
    useCaseId: String(formData.get('useCaseId') || ''),
    controlId: String(formData.get('controlId') || ''),
    requestedDays: Number(formData.get('requestedDays')),
    approverName: String(formData.get('approverName') || ''),
    justification: String(formData.get('justification') || ''),
    compensatingControl: String(formData.get('compensatingControl') || ''),
    expiresAt: '2027-01-31'
  };

  let result;
  try {
    const resp = await fetch('/api/exceptions/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    result = await resp.json();
  } catch {
    const target = state.portfolio.useCases.find((u) => u.id === payload.useCaseId);
    result = evaluatePolicyException(payload, target);
  }

  const box = document.getElementById('exception-result');
  if (box) {
    renderExceptionResult(box, result);
  }
  recordAudit('POLICY_EXCEPTION_CHECK', `${result.useCaseId} (${result.controlId})`, result.disposition, result.auditFingerprint);
}

function exportAuditJson() {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          scope: 'LOCAL_FIRST_SYNTHETIC_SHOWCASE',
          entries: state.auditTrail
        },
        null,
        2
      )
    ],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'agct-audit-trail-synthetic.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

async function init() {
  setupTabs();

  try {
    const resp = await fetch('/api/portfolio');
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    state.portfolio = await resp.json();
  } catch {
    state.portfolio = evaluatePortfolio();
  }

  renderKpis(state.portfolio.summary);
  renderPortfolioTable();
  renderVendors();
  populateExceptionTargets();

  for (const uc of state.portfolio.useCases) {
    recordAudit('PORTFOLIO_BASELINE', `${uc.id} — ${uc.name}`, uc.decision, uc.auditFingerprint);
  }
  for (const exc of state.portfolio.exceptions) {
    recordAudit('BASELINE_EXCEPTION', `${exc.id} (${exc.useCaseId})`, exc.disposition, exc.auditFingerprint);
  }

  const tierFilter = document.getElementById('tier-filter');
  const searchFilter = document.getElementById('search-filter');
  if (tierFilter) tierFilter.addEventListener('change', renderPortfolioTable);
  if (searchFilter) searchFilter.addEventListener('input', renderPortfolioTable);

  const intakeForm = document.getElementById('intake-form');
  if (intakeForm) intakeForm.addEventListener('submit', handleIntakeSubmit);

  const exceptionForm = document.getElementById('exception-form');
  if (exceptionForm) exceptionForm.addEventListener('submit', handleExceptionSubmit);

  const exportBtn = document.getElementById('export-audit-btn');
  if (exportBtn) exportBtn.addEventListener('click', exportAuditJson);
}

init();
