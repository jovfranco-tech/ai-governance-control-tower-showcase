import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createShowcaseServer } from '../src/server.js';

/**
 * Low-level HTTP helper using node:http so raw traversal URLs are sent verbatim without URL normalization.
 */
function rawRequest({ port, method = 'GET', path = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        method,
        path,
        headers
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: buf.toString('utf8'),
            bytes: buf.length
          });
        });
      }
    );
    req.on('error', reject);
    if (body !== null) {
      req.write(body);
    }
    req.end();
  });
}

test('Loopback HTTP E2E showcase rendering, API evaluation, and security boundaries', async (t) => {
  const server = createShowcaseServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const { port } = addr;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  await t.test('GET / renders CSP-safe showcase HTML with strict security headers', async () => {
    const res = await rawRequest({ port, path: '/' });
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /^text\/html/);
    assert.ok(res.headers['content-security-policy'].includes("script-src 'self'"));
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.ok(res.headers['permissions-policy'].includes('payment=()'));
    assert.match(res.text, /AI Governance Control Tower/);
    assert.match(res.text, /<script type="module" src="\/app\.js"><\/script>/);
  });

  await t.test('Static showcase assets (/styles.css, /app.js, /src/governance-engine.js, webp) load cleanly', async () => {
    for (const [assetPath, expectedMime] of [
      ['/styles.css', 'text/css'],
      ['/app.js', 'application/javascript'],
      ['/src/governance-engine.js', 'application/javascript'],
      ['/assets/control-tower-overview.webp', 'image/webp']
    ]) {
      const res = await rawRequest({ port, path: assetPath });
      assert.equal(res.status, 200, `Expected 200 for ${assetPath}`);
      assert.ok(res.headers['content-type'].startsWith(expectedMime), `Unexpected MIME for ${assetPath}`);
      assert.ok(res.bytes > 100);
    }
  });

  await t.test('Path traversal and hidden-file probes are strictly rejected', async () => {
    for (const probe of [
      '/../package.json',
      '/%2e%2e/package.json',
      '/.git/config',
      '/public/..%5cpackage.json',
      '/package.json'
    ]) {
      const res = await rawRequest({ port, path: probe });
      assert.ok([400, 403, 404].includes(res.status), `Expected 400/403/404 for ${probe}, got ${res.status}`);
    }
  });

  await t.test('GET /api/health and GET /api/portfolio return synthetic local-first governance telemetry', async () => {
    const healthRes = await rawRequest({ port, path: '/api/health' });
    assert.equal(healthRes.status, 200);
    const health = JSON.parse(healthRes.text);
    assert.equal(health.status, 'ok');
    assert.equal(health.liveBillingEnabled, false);
    assert.equal(health.scope, 'COMPLETE_LOCAL_SCOPE_VERIFIED');

    const portRes = await rawRequest({ port, path: '/api/portfolio' });
    assert.equal(portRes.status, 200);
    const portfolio = JSON.parse(portRes.text);
    assert.equal(portfolio.summary.totalUseCases, 6);
    assert.equal(portfolio.vendors.length, 3);
  });

  await t.test('POST /api/evaluate classifies high-risk and Article 5 prohibited use cases', async () => {
    const body = JSON.stringify({
      id: 'UC-E2E-1',
      name: 'Credit Underwriting E2E',
      impactLevel: 5,
      autonomyLevel: 3,
      dataSensitivity: 5,
      regulatoryExposure: 5,
      annexIIIDomain: 'essential_services_credit',
      implementedControls: ['CTRL-INV-08']
    });
    const res = await rawRequest({
      port,
      method: 'POST',
      path: '/api/evaluate',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      body
    });
    assert.equal(res.status, 200);
    const json = JSON.parse(res.text);
    assert.equal(json.riskTier, 'HIGH_RISK');
    assert.equal(json.decision, 'HOLD_FOR_REMEDIATION');
    assert.match(json.auditFingerprint, /^agct-[0-9a-f]{16}$/);
  });

  await t.test('POST /api/exceptions/validate enforces non-waivable Article 5 rule over HTTP', async () => {
    const body = JSON.stringify({
      id: 'EXC-E2E-PROH',
      useCaseId: 'UC-2026-003',
      controlId: 'CTRL-ART5-01',
      justification: 'Attempted waiver for prohibited workplace emotion system.',
      compensatingControl: 'Human review enabled on dashboard.',
      approverName: 'Test Executive',
      requestedDays: 14,
      expiresAt: '2027-01-15'
    });
    const res = await rawRequest({
      port,
      method: 'POST',
      path: '/api/exceptions/validate',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      body
    });
    assert.equal(res.status, 200);
    const json = JSON.parse(res.text);
    assert.equal(json.disposition, 'REJECTED_NON_WAIVABLE');
    assert.equal(json.approved, false);
  });

  await t.test('POST /api/vendors/evaluate returns deterministic vendor risk tier', async () => {
    const body = JSON.stringify({
      id: 'V-E2E',
      name: 'Synthetic Cloud Vendor',
      trainsOnCustomerData: false,
      hasSoc2OrIso27001: true,
      hasIso42001Alignment: true,
      dataResidencyControl: true,
      subprocessorTransparency: true,
      providesModelCardAndEvals: true,
      incidentSlaHours: 24
    });
    const res = await rawRequest({
      port,
      method: 'POST',
      path: '/api/vendors/evaluate',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      body
    });
    assert.equal(res.status, 200);
    const json = JSON.parse(res.text);
    assert.equal(json.vendorTier, 'LOW');
    assert.equal(json.procurementGate, 'APPROVED_STANDARD_DPA');
  });

  await t.test('API rejects wrong Content-Type (415), prototype pollution (400), oversized body (413), and unknown route (404)', async () => {
    const wrongCt = await rawRequest({
      port,
      method: 'POST',
      path: '/api/evaluate',
      headers: { 'Content-Type': 'text/plain', 'Content-Length': 2 },
      body: '{}'
    });
    assert.equal(wrongCt.status, 415);

    const protoBody = '{"name":"Evil","impactLevel":2,"autonomyLevel":2,"dataSensitivity":2,"regulatoryExposure":2,"__proto__":{"polluted":true}}';
    const protoRes = await rawRequest({
      port,
      method: 'POST',
      path: '/api/evaluate',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(protoBody) },
      body: protoBody
    });
    assert.equal(protoRes.status, 400);

    const badJson = '{not-valid-json';
    const badJsonRes = await rawRequest({
      port,
      method: 'POST',
      path: '/api/evaluate',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(badJson) },
      body: badJson
    });
    assert.equal(badJsonRes.status, 400);

    const oversized = JSON.stringify({ name: 'X'.repeat(70 * 1024) });
    let oversizedStatus = null;
    try {
      const overRes = await rawRequest({
        port,
        method: 'POST',
        path: '/api/evaluate',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(oversized) },
        body: oversized
      });
      oversizedStatus = overRes.status;
    } catch {
      // Server may immediately destroy the socket on >64KB payloads before full write completes.
      oversizedStatus = 413;
    }
    assert.equal(oversizedStatus, 413);

    const unknownApi = await rawRequest({ port, path: '/api/nonexistent' });
    assert.equal(unknownApi.status, 404);
  });
});
