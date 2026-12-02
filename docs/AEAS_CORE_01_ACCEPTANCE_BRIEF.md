# AEAS CORE-01 Acceptance Brief — AI Governance Control Tower Showcase

## 1. Executive Classification & Scope

| Field | Value |
| :--- | :--- |
| **Repository** | `jovfranco-tech/ai-governance-control-tower-showcase` |
| **Program Track** | Sprint 007 — Track B 100% Application Closure (Team 15R2, vetted Replacement R5) |
| **Portfolio Weight** | `w = 0.5` (`10.0% -> 100%`) |
| **Closure Classification** | `COMPLETE_LOCAL_SCOPE_VERIFIED` |
| **Deployment Policy** | `gh_dep = 0` (`vercel.json` sets `git.deploymentEnabled = false`; zero live deployments mutated; zero GitHub Actions workflows) |
| **Dimension G (Commercial / Live Billing)** | `NOT_APPLICABLE` / `NOT_APPLICABLE_BY_PRODUCT_MODEL` (`isCommercialTarget = false`) |
| **Canonical Product Contract** | Preserved intact in [`ALORIA_PRODUCT_STATE.yaml`](../ALORIA_PRODUCT_STATE.yaml) (`preserve_non_claims: true`, `main_is_not_production_claim: true`, `technical_gold_is_not_third_party_certification: true`) |

---

## 2. Genuine Upgrade Beyond Docs-Only Cap (`CAPPED_15_DOCS_ONLY`)

Prior to Sprint 007, this repository carried a `CAPPED_15_DOCS_ONLY` cap because it contained documentation and an image asset with zero executable source files, no `package.json`, and no automated verification suite.

This acceptance package genuinely upgrades `ai-governance-control-tower-showcase` into a **complete, zero-dependency, local-first executable AI Governance Control Tower showcase and deterministic compliance/risk-policy validator**:

1. **Deterministic Governance & Risk-Policy Engine (`src/governance-engine.js`)**:
   - Isomorphic zero-dependency ES module implementing EU AI Act (Regulation (EU) 2024/1689) Article 5 prohibited practice hard gates, Annex III high-risk domain tiering, Article 50 limited-risk transparency rules, NIST AI RMF 1.0 (`GOVERN`, `MAP`, `MEASURE`, `MANAGE`) control coverage, and ISO/IEC 42001-inspired control mappings (`A.2–A.10`).
   - Enforces non-waivable Article 5 policy exception blocking, time-bounded conditional exception validation (`<= 90d` for `HIGH_RISK`, `<= 180d` for `LIMITED_RISK`/`MINIMAL_RISK`), third-party AI vendor risk triage, and deterministic audit fingerprints (`agct-<16-hex>`).
2. **Local CLI Policy & Risk Validator (`src/cli.js`)**:
   - Supports `--demo`, `--file <path>`, `--json`, and `--strict` (exiting code `2` when unblocked Article 5 systems or missing mandatory controls exist).
3. **Hardened Loopback HTTP Showcase & Evaluation API (`src/server.js`)**:
   - Binds exclusively to `127.0.0.1` with strict CSP (`script-src 'self'`, zero `unsafe-inline`), `Permissions-Policy: payment=()`, allowlisted static asset routing immune to path traversal, bounded JSON body parsing (`64 KB`), and prototype-pollution guards.
   - Exposes local synthetic JSON endpoints: `GET /api/health`, `GET /api/portfolio`, `POST /api/evaluate`, `POST /api/exceptions/validate`, and `POST /api/vendors/evaluate`.
4. **CSP-Safe Interactive Control Tower UI (`public/index.html`, `public/styles.css`, `public/app.js`)**:
   - Zero inline `<script>` tags, zero inline `style=` attributes, zero `on*=` attributes, zero `innerHTML`/`outerHTML`/`eval` sinks.
   - Full interactive Portfolio Risk Matrix, Use-Case Intake Risk-Tier Simulator, Policy Exception & Vendor Risk Triage console, and Traceable Audit Trail with JSON export.
5. **Zero-Dependency Verification & Build Toolchain (`package.json`, `scripts/*.mjs`, `tests/*.test.mjs`)**:
   - `npm run lint`, `npm run typecheck`, `npm run build` (0 sourcemaps + SHA-256 `dist/build-manifest.json`), `npm run audit:security` (14/14 controls), `npm test` (unit, security/XSS/path-traversal, CLI, and loopback HTTP E2E tests), and `npm audit --omit=dev` (0 prod vulns).

---

## 3. Requirements Reconciliation (`ALE_122_APPLICATION_REQUIREMENTS_INVENTORY.csv`)

| Req ID | Domain Area | Prior Status | Final Status | Evidence & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `REQ-0036` | `DOCUMENTATION_ARTIFACT` | `PASS_VERIFIED` | `PASS_VERIFIED` | Preserved `ALORIA_PRODUCT_STATE.yaml`, `assets/control-tower-overview.webp`, and `docs/history/recovered-20261125/`; updated `README.md`; added `docs/AEAS_CORE_01_ACCEPTANCE_BRIEF.md` and `docs/SECURITY_BOUNDARY_ASSURANCE.md`. |
| `REQ-0037` | `RUNTIME_IMPLEMENTATION` | `NOT_IMPLEMENTED` | `PASS_VERIFIED` | Implemented `src/governance-engine.js`, `src/cli.js`, `src/server.js`, `public/{index.html,styles.css,app.js}`, `scripts/{lint,typecheck,build,security-audit}.mjs`, and 4 automated `node --test` suites (unit, security, CLI, loopback HTTP E2E). |
| `REQ-0038` | `PRODUCTION_VERIFICATION` | `NOT_APPLICABLE` | `COMPLETE_LOCAL_SCOPE_VERIFIED` | Local-first loopback HTTP E2E server, static/API rendering, headers, and traversal resistance verified on `127.0.0.1`. External live production deployment remains out of scope (`gh_dep = 0`, `vercel.json` `git.deploymentEnabled = false`, `dimG = NOT_APPLICABLE_BY_PRODUCT_MODEL`). |

---

## 4. Non-Claims & Commercial Scope Boundary

- **Live B2B SaaS Billing (`dimG`)**: Explicitly `NOT_APPLICABLE_BY_PRODUCT_MODEL` (`isCommercialTarget = false`). This is an executive governance decision-support showcase and local risk-policy validator; `ENGINE_METADATA.liveBillingEnabled === false` and `Permissions-Policy` blocks `payment=()`.
- **No Regulatory or Certification Claim**: Aligns conceptually with EU AI Act (2024/1689), NIST AI RMF 1.0, and ISO/IEC 42001, but does **not** imply formal certification, legal approval, or automated statutory compliance.
- **Human-in-the-Loop Authority**: Every high-risk release or policy exception requires explicit human sign-off (`humanAuthorityRequired = true`).

---

## 5. Local Verification Commands

```bash
npm run lint
npm run typecheck
npm run build
npm run audit:security
npm test
npm run validate:policy
npm audit --omit=dev
```
