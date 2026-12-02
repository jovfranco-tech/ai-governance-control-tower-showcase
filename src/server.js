/**
 * AI Governance Control Tower — Hardened Local-First Loopback HTTP Server
 *
 * Serves the CSP-safe interactive showcase UI and deterministic local evaluation APIs.
 * - Binds strictly to 127.0.0.1 (loopback-only; zero external network exposure).
 * - Strict CSP (script-src 'self', zero inline scripts), Permissions-Policy payment=().
 * - Allowlisted static asset resolution (immune to directory/path traversal).
 * - Bounded JSON body parsing (max 64 KB) + prototype-pollution defense.
 */

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENGINE_METADATA,
  assertSafeObject,
  evaluatePolicyException,
  evaluatePortfolio,
  evaluateUseCase,
  evaluateVendorRisk
} from './governance-engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const MAX_JSON_BODY_BYTES = 64 * 1024;

export const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'no-store'
});

/**
 * Explicit allowlist of static routes -> relative workspace paths & MIME types.
 * Eliminates filesystem path-traversal vectors entirely.
 */
const STATIC_ROUTE_ALLOWLIST = new Map([
  ['/', { relPath: 'public/index.html', contentType: 'text/html; charset=utf-8' }],
  ['/index.html', { relPath: 'public/index.html', contentType: 'text/html; charset=utf-8' }],
  ['/styles.css', { relPath: 'public/styles.css', contentType: 'text/css; charset=utf-8' }],
  ['/app.js', { relPath: 'public/app.js', contentType: 'application/javascript; charset=utf-8' }],
  ['/src/governance-engine.js', { relPath: 'src/governance-engine.js', contentType: 'application/javascript; charset=utf-8' }],
  ['/assets/control-tower-overview.webp', { relPath: 'assets/control-tower-overview.webp', contentType: 'image/webp' }]
]);

/**
 * Detects traversal, dotfile, null-byte, or malformed URL paths before routing.
 * @param {string} rawUrl
 */
export function validateRequestPath(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/')) {
    return { ok: false, status: 400, reason: 'Malformed request URL.' };
  }
  const queryIdx = rawUrl.indexOf('?');
  const rawPath = queryIdx === -1 ? rawUrl : rawUrl.slice(0, queryIdx);

  if (rawPath.includes('\0') || rawPath.includes('\\')) {
    return { ok: false, status: 400, reason: 'Forbidden character in URL path.' };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return { ok: false, status: 400, reason: 'Invalid URL encoding.' };
  }

  if (
    decoded.includes('\0') ||
    decoded.includes('\\') ||
    decoded.includes('..') ||
    decoded.split('/').some((seg) => seg.startsWith('.') && seg.length > 0)
  ) {
    return { ok: false, status: 403, reason: 'Path traversal or hidden file access denied.' };
  }

  return { ok: true, pathname: decoded };
}

/**
 * Writes a JSON response with full security headers.
 * @param {http.ServerResponse} res
 * @param {number} statusCode
 * @param {unknown} payload
 */
function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

/**
 * Reads and parses a bounded JSON request body.
 * @param {http.IncomingMessage} req
 */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      const err = new Error('Content-Type must be application/json.');
      err.statusCode = 415;
      reject(err);
      return;
    }

    let size = 0;
    let settled = false;
    /** @type {Buffer[]} */
    const chunks = [];

    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_JSON_BODY_BYTES) {
        settled = true;
        const err = new Error(`Payload exceeds ${MAX_JSON_BODY_BYTES} byte limit.`);
        err.statusCode = 413;
        req.resume();
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        if (!raw.trim()) {
          const err = new Error('Request body must not be empty.');
          err.statusCode = 400;
          reject(err);
          return;
        }
        const parsed = JSON.parse(raw);
        assertSafeObject(parsed);
        resolve(parsed);
      } catch (parseErr) {
        const err = new Error(parseErr instanceof Error ? parseErr.message : 'Invalid JSON payload.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (streamErr) => {
      if (settled) return;
      settled = true;
      reject(streamErr);
    });
  });
}

/**
 * Creates the hardened local-first AI Governance Control Tower HTTP server.
 * @param {{rootDir?: string}} [options]
 */
export function createShowcaseServer(options = {}) {
  const rootDir = path.resolve(options.rootDir || ROOT_DIR);

  return http.createServer(async (req, res) => {
    const method = req.method || 'GET';
    const check = validateRequestPath(req.url || '/');

    if (!check.ok) {
      sendJson(res, check.status, { error: check.reason });
      return;
    }

    const { pathname } = check;

    try {
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'ok',
          engine: ENGINE_METADATA,
          productModel: 'SHOWCASE_CANONICAL',
          scope: 'COMPLETE_LOCAL_SCOPE_VERIFIED',
          liveBillingEnabled: false,
          externalTelemetry: false
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/portfolio') {
        sendJson(res, 200, evaluatePortfolio());
        return;
      }

      if (method === 'POST' && pathname === '/api/evaluate') {
        const body = await readJsonBody(req);
        const evaluation = evaluateUseCase(body);
        sendJson(res, 200, evaluation);
        return;
      }

      if (method === 'POST' && pathname === '/api/exceptions/validate') {
        const body = await readJsonBody(req);
        const portfolio = evaluatePortfolio();
        let targetEval = portfolio.useCases.find((u) => u.id === body.useCaseId);
        if (!targetEval && body.useCase && typeof body.useCase === 'object') {
          targetEval = evaluateUseCase(body.useCase);
        }
        if (!targetEval) {
          sendJson(res, 400, { error: 'Unknown useCaseId and no inline useCase provided.' });
          return;
        }
        const exceptionResult = evaluatePolicyException(body, targetEval, body.referenceDateIso || '2026-12-02');
        sendJson(res, 200, exceptionResult);
        return;
      }

      if (method === 'POST' && pathname === '/api/vendors/evaluate') {
        const body = await readJsonBody(req);
        const result = evaluateVendorRisk(body);
        sendJson(res, 200, result);
        return;
      }

      if ((method === 'GET' || method === 'HEAD') && STATIC_ROUTE_ALLOWLIST.has(pathname)) {
        const entry = STATIC_ROUTE_ALLOWLIST.get(pathname);
        const absPath = path.resolve(rootDir, entry.relPath);
        if (!absPath.startsWith(rootDir + path.sep)) {
          sendJson(res, 403, { error: 'Resolved path outside root boundary.' });
          return;
        }
        const content = await readFile(absPath);
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          'Content-Type': entry.contentType,
          'Content-Length': content.length
        });
        if (method === 'HEAD') {
          res.end();
        } else {
          res.end(content);
        }
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'API endpoint not found.' });
        return;
      }

      sendJson(res, 404, { error: 'Resource not found.' });
    } catch (err) {
      const statusCode =
        err && typeof err === 'object' && 'statusCode' in err && typeof err.statusCode === 'number'
          ? err.statusCode
          : err instanceof TypeError || err instanceof RangeError
            ? 400
            : 500;
      sendJson(res, statusCode, {
        error: err instanceof Error ? err.message : 'Internal server error'
      });
    }
  });
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const port = Number(process.env.PORT || 4173);
  const host = '127.0.0.1';
  const server = createShowcaseServer();
  server.listen(port, host, () => {
    const addr = server.address();
    const boundPort = typeof addr === 'object' && addr ? addr.port : port;
    process.stdout.write(
      `AI Governance Control Tower Showcase running locally at http://${host}:${boundPort}\n`
    );
  });
}
