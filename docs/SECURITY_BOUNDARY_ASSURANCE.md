# Security Boundary Assurance — AI Governance Control Tower Showcase

## 1. Security Posture Summary

`ai-governance-control-tower-showcase` is architected as a **zero-dependency, local-first executive showcase and deterministic risk-policy validator**. Its security boundary ensures:

- **Zero external runtime or dev dependencies** (`0` production vulnerabilities verified by `npm audit --omit=dev`).
- **Zero hardcoded secrets, credentials, API keys, or tenant PII** (synthetic governance scenarios only).
- **Zero external network exposure**: the local HTTP showcase server binds exclusively to `127.0.0.1` and makes zero outbound network or telemetry calls.
- **Zero live billing / payment surface**: `ENGINE_METADATA.liveBillingEnabled === false`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, and zero payment SDKs.
- **Zero automated CI/CD or deployment drift**: zero `.github/workflows/*` files and `vercel.json` enforces `"git": { "deploymentEnabled": false }` (`deployments_delta = 0`).

---

## 2. Enforced Security Controls (14/14 Automated)

Verified programmatically via `npm run audit:security` (`scripts/security-audit.mjs`), `npm run lint` (`scripts/lint.mjs`), and `tests/security-boundary.test.mjs`:

| Control ID | Security Control | Enforcement Mechanism | Verification |
| :--- | :--- | :--- | :--- |
| `SEC-01` | Zero active GitHub Actions workflows | No `.github/workflows/` directory | `scripts/security-audit.mjs`, `tests/security-boundary.test.mjs` |
| `SEC-02` | Vercel Git auto-deployments disabled | `vercel.json` `git.deploymentEnabled: false` | `scripts/security-audit.mjs`, `tests/security-boundary.test.mjs` |
| `SEC-03` | Strict Content Security Policy (CSP) | `default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; frame-ancestors 'none'` (no `unsafe-inline`, no `unsafe-eval`) | `src/server.js`, `vercel.json`, `tests/e2e-http-showcase.test.mjs` |
| `SEC-04` | Payment & sensor hardware blocked | `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` | `src/server.js`, `vercel.json`, `tests/e2e-http-showcase.test.mjs` |
| `SEC-05` | Anti-sniffing & clickjacking protection | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `COOP/CORP: same-origin` | `src/server.js`, `tests/e2e-http-showcase.test.mjs` |
| `SEC-06` | Zero inline scripts, styles, or handlers | `public/index.html` uses external `/styles.css` and `<script type="module" src="/app.js">` only | `scripts/lint.mjs`, `tests/security-boundary.test.mjs` |
| `SEC-07` | XSS-safe DOM construction | `public/app.js` uses `document.createElement` + `textContent` exclusively (0 `innerHTML`, 0 `outerHTML`, 0 `eval`, 0 `document.write`) + `escapeHtml()` helper | `scripts/lint.mjs`, `tests/security-boundary.test.mjs` |
| `SEC-08` | Path traversal & dotfile immunity | `validateRequestPath()` blocks `..`, `%2e%2e`, `\`, `\0`, and hidden dotfiles; static serving uses an explicit route-to-file allowlist plus `path.resolve` root containment | `src/server.js`, `tests/security-boundary.test.mjs`, `tests/e2e-http-showcase.test.mjs` |
| `SEC-09` | Prototype pollution & payload DoS defense | `assertSafeObject()` blocks `__proto__`, `constructor`, `prototype`, nesting depth `> 12`, array length `> 250`; HTTP JSON body capped at `64 KB` with strict `application/json` `Content-Type` | `src/governance-engine.js`, `src/server.js`, `tests/security-boundary.test.mjs` |
| `SEC-10` | Non-waivable EU AI Act Article 5 gate | Prohibited practices always evaluate to `UNACCEPTABLE_PROHIBITED` / `BLOCK_DEPLOYMENT` and reject all policy exceptions with `REJECTED_NON_WAIVABLE` | `src/governance-engine.js`, `tests/unit-governance-engine.test.mjs` |
| `SEC-11` | Commercial/billing non-applicability lock | `liveBillingEnabled: false`, `syntheticDataOnly: true`, `NOT_APPLICABLE_BY_PRODUCT_MODEL` | `src/governance-engine.js`, `scripts/security-audit.mjs` |
| `SEC-12` | Zero third-party runtime dependencies | `package.json` contains `0` runtime dependencies (`npm audit --omit=dev` -> `0` vulns) | `package.json`, `scripts/security-audit.mjs` |
| `SEC-13` | Zero sourcemaps in build artifacts | `scripts/build.mjs` emits `0` `.map` files and records SHA-256 hashes in `dist/build-manifest.json` | `scripts/build.mjs`, `scripts/security-audit.mjs` |
| `SEC-14` | Governance & assurance documentation | `docs/AEAS_CORE_01_ACCEPTANCE_BRIEF.md` & `docs/SECURITY_BOUNDARY_ASSURANCE.md` tracked in repo | `scripts/security-audit.mjs` |

---

## 3. Threat Model & Trust Boundaries

1. **Browser Rendering Boundary**: Untrusted strings entered into the Intake Simulator or Exception Validator are sanitized via `sanitizeText()` and rendered exclusively through `textContent`, preventing DOM-based XSS even under adversarial inputs.
2. **Local HTTP API Boundary**: All `POST /api/*` routes enforce `Content-Type: application/json`, bounded request streaming (`<= 64 KB`), strict schema validation, and recursive prototype-pollution guards.
3. **Filesystem Boundary**: Static file reads never construct paths dynamically from user input; only 6 explicitly allowlisted showcase assets can be served, and canonical path validation rejects traversal before lookup.
4. **Governance Decision Boundary**: Policy exceptions cannot override EU AI Act Article 5 prohibitions and always require a named human approver, compensating controls, and a bounded expiration window.
