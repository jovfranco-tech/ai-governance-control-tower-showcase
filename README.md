# AI Governance Control Tower — Executive Showcase & Local Risk-Policy Validator

<p align="center">
  <img src="assets/control-tower-overview.webp" alt="AI Governance Control Tower — Executive Dashboard Overview" width="840" />
</p>

<p align="center">
  <strong>Enterprise-oriented AI governance decision-support architecture &amp; local-first compliance validator</strong><br />
  EU AI Act (Regulation (EU) 2024/1689) • NIST AI RMF 1.0 • ISO/IEC 42001-inspired alignment
</p>

<p align="center">
  <a href="https://ai-governance-control-tower.vercel.app/"><strong>External Portfolio Demo</strong></a> •
  <a href="https://www.jovanfranco.com"><strong>Website &amp; Executive Insights</strong></a> •
  <a href="https://github.com/jovfranco-tech"><strong>GitHub Profile</strong></a>
</p>

---

## Executive Overview

The **AI Governance Control Tower (AGCT) — Executive Showcase** is an executable, zero-dependency, **local-first interactive web showcase and CLI risk-policy validator** designed for Chief Information Officers (CIOs), Chief AI Officers (CAIOs), and Enterprise Risk Committees. It demonstrates end-to-end AI governance—from use-case intake risk scoring and non-waivable EU AI Act Article 5 hard stops to control readiness mapping, time-bound policy exceptions, third-party AI vendor risk triage, and deterministic audit fingerprints.

> [!NOTE]
> **Local-First Showcase & Synthetic Data Boundary**:
> This repository operates strictly on representative synthetic datasets and deterministic governance scenarios (`COMPLETE_LOCAL_SCOPE_VERIFIED`, `gh_dep = 0`, `NOT_APPLICABLE_BY_PRODUCT_MODEL` for live B2B SaaS billing). It processes zero real tenant data or confidential enterprise metrics, makes zero external telemetry calls, and does **not** imply formal ISO/IEC 42001 certification, statutory regulatory approval, production tenancy, or guaranteed compliance.

---

## High-Level System Architecture

```mermaid
flowchart TD
    A["AI Project Intake"] --> B{"Deterministic Risk Tiering Engine"}
    B -->|"Article 5 Prohibited"| X["Non-Waivable Hard Stop (BLOCK_DEPLOYMENT)"]
    B -->|"Annex III High Risk"| C["Mandatory Human Oversight & Control Library"]
    B -->|"Limited / Minimal Risk"| D["Transparency & Baseline Controls"]
    C --> E["Policy Exception & Vendor Risk Triage"]
    D --> E
    E --> F["Traceable Audit Fingerprint & Evidence Log"]
    F --> G["Executive Control Tower Dashboard & CLI Validator"]
```

---

## Key Executable Capabilities

1. **Deterministic Governance & Risk-Policy Engine (`src/governance-engine.js`)**:
   - **EU AI Act Classification**: Enforces Article 5 prohibited-practice hard blocks (`UNACCEPTABLE_PROHIBITED`), Annex III high-risk domain classification (`HIGH_RISK`), Article 50 generative AI transparency (`LIMITED_RISK`), and baseline inventory tracking (`MINIMAL_RISK`).
   - **NIST AI RMF 1.0 & ISO/IEC 42001 Control Mapping**: Computes readiness percentages across `GOVERN`, `MAP`, `MEASURE`, and `MANAGE` functions and flags missing mandatory controls.
   - **Policy Exception & Vendor Risk Triage**: Rejects non-waivable prohibited waivers (`REJECTED_NON_WAIVABLE`), enforces maximum exception windows (`<= 90d` for High Risk), checks expiration dates, requires named human approvers, and scores third-party AI vendors.
2. **Local CLI Policy Validator (`src/cli.js`)**:
   - Validates the canonical synthetic portfolio (`--demo`) or any custom JSON portfolio (`--file <path.json>`) with optional `--json` and `--strict` gate modes.
3. **Hardened Loopback HTTP Showcase (`src/server.js` + `public/`)**:
   - Serves the CSP-safe interactive dashboard (`0` inline scripts, `0` inline styles, `0` `innerHTML` sinks) and local evaluation APIs (`/api/health`, `/api/portfolio`, `/api/evaluate`, `/api/exceptions/validate`, `/api/vendors/evaluate`) strictly on `127.0.0.1`.

---

## Quick Start (Local-First, Zero Dependencies)

Requires Node.js `>= 20.0.0` (verified on Node.js 24 with `0` third-party npm dependencies):

```bash
# 1. Start the local interactive Control Tower showcase on http://127.0.0.1:4173
npm start

# 2. Run the CLI compliance & risk-policy validator against the synthetic portfolio
npm run validate:policy

# 3. Run full quality, typecheck, build, security boundary, and test verification
npm run lint
npm run typecheck
npm run build
npm run audit:security
npm test
npm audit --omit=dev
```

---

## Verified Repository Architecture & Assurance Docs

- [`src/governance-engine.js`](src/governance-engine.js) — Zero-dependency isomorphic EU AI Act / NIST AI RMF / ISO 42001 policy engine.
- [`src/cli.js`](src/cli.js) — Local CLI risk & compliance validator.
- [`src/server.js`](src/server.js) — Hardened `127.0.0.1` loopback HTTP server with strict CSP, allowlisted static routing, and JSON APIs.
- [`public/index.html`](public/index.html), [`public/styles.css`](public/styles.css), [`public/app.js`](public/app.js) — CSP-safe interactive Control Tower UI.
- [`scripts/`](scripts/) — Zero-dependency `lint.mjs`, `typecheck.mjs`, `build.mjs`, and `security-audit.mjs`.
- [`tests/`](tests/) — Automated `node --test` suites covering unit governance logic, XSS/prototype-pollution/path-traversal security boundaries, CLI gates, and loopback HTTP E2E rendering.
- [`docs/AEAS_CORE_01_ACCEPTANCE_BRIEF.md`](docs/AEAS_CORE_01_ACCEPTANCE_BRIEF.md) — AEAS `CORE-01` acceptance brief & requirements reconciliation.
- [`docs/SECURITY_BOUNDARY_ASSURANCE.md`](docs/SECURITY_BOUNDARY_ASSURANCE.md) — Threat model & 14-control security assurance matrix.
- [`ALORIA_PRODUCT_STATE.yaml`](ALORIA_PRODUCT_STATE.yaml) — Canonical product state contract preserving non-claims and authorization gates.

---

## Responsible AI & Governance Limitations

- **Human-in-the-Loop Authority**: The Control Tower is a decision-support architecture. Final approval, policy exceptions, and risk acceptances always require explicit human authorization.
- **Non-Automated Compliance**: Using this showcase does not automatically satisfy statutory regulatory obligations without formal organizational audit and policy enforcement.
- **Zero Live Billing**: Commercial SaaS billing is out of scope by product model (`NOT_APPLICABLE_BY_PRODUCT_MODEL`).

---

## Intellectual Property & Licensing

© Jovan Franco. All Rights Reserved.  
This repository is provided strictly as a public portfolio showcase and architectural overview. Reproduction, redistribution, or commercial use of this material without prior written consent is strictly prohibited.

## Repository Consolidation (2026-11-25)

This repository keeps `main` as its canonical branch. Historical branch heads are preserved as `archive/20261125/*` tags.  
Content recovered from archived branches is preserved under [docs/history/recovered-20261125/](docs/history/recovered-20261125/INDEX.md) as historical material.
