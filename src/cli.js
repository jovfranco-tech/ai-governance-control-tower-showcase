#!/usr/bin/env node
/**
 * AI Governance Control Tower — CLI Risk & Compliance Policy Validator
 *
 * Local-first deterministic validator for EU AI Act / NIST AI RMF 1.0 / ISO 42001 portfolios.
 * Usage:
 *   node src/cli.js --demo [--json] [--strict]
 *   node src/cli.js --file <portfolio.json> [--json] [--strict]
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {
  DEPLOYMENT_DECISIONS,
  RISK_TIERS,
  assertSafeObject,
  evaluatePortfolio,
  evaluateUseCase
} from './governance-engine.js';

/**
 * Parses CLI arguments safely without external dependencies.
 * @param {string[]} argv
 */
export function parseCliArgs(argv) {
  const args = {
    demo: false,
    json: false,
    strict: false,
    help: false,
    file: null
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--demo') {
      args.demo = true;
    } else if (token === '--json') {
      args.json = true;
    } else if (token === '--strict') {
      args.strict = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--file' || token === '-f') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('Missing file path after --file.');
      }
      args.file = next;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${token}`);
    }
  }

  if (!args.help && !args.file && !args.demo) {
    args.demo = true;
  }

  return args;
}

/**
 * Runs the CLI validation and returns structured result + exit code.
 * @param {string[]} argv
 * @param {{cwd?: string}} [options]
 */
export async function runCli(argv, options = {}) {
  const parsed = parseCliArgs(argv);
  if (parsed.help) {
    return {
      exitCode: 0,
      output: [
        'AI Governance Control Tower — Policy & Risk Validator (Local-First)',
        '',
        'Usage:',
        '  node src/cli.js --demo [--json] [--strict]',
        '  node src/cli.js --file <path.json> [--json] [--strict]',
        '',
        'Flags:',
        '  --demo    Validate the built-in synthetic showcase portfolio (default)',
        '  --file    Validate a custom JSON use-case or portfolio file',
        '  --json    Emit machine-readable JSON output',
        '  --strict  Exit with code 2 if any prohibited system is active or mandatory controls fail',
        '  --help    Show this help message'
      ].join('\n')
    };
  }

  let report;
  if (parsed.file) {
    if (parsed.file.includes('\0')) {
      throw new Error('Invalid null byte in file path.');
    }
    const baseDir = options.cwd || process.cwd();
    const resolved = path.resolve(baseDir, parsed.file);
    const rawContent = await readFile(resolved, 'utf8');
    if (rawContent.length > 256 * 1024) {
      throw new Error('Input JSON exceeds 256 KB policy validator limit.');
    }
    const data = JSON.parse(rawContent);
    assertSafeObject(data);

    if (Array.isArray(data.useCases)) {
      report = evaluatePortfolio(data);
    } else {
      const single = evaluateUseCase(data);
      report = evaluatePortfolio({ useCases: [data], exceptions: [], vendors: [] });
      report.singleEvaluation = single;
    }
  } else {
    report = evaluatePortfolio();
  }

  const strictViolations = [];
  for (const uc of report.useCases) {
    const isBlocked = uc.riskTier === RISK_TIERS.UNACCEPTABLE_PROHIBITED;
    const isActiveStage = !String(uc.lifecycleStage || '').toUpperCase().includes('BLOCKED');
    if (isBlocked && isActiveStage) {
      strictViolations.push(`${uc.id}: Prohibited EU AI Act Article 5 system is not in a BLOCKED lifecycle stage.`);
    }
    if (uc.decision === DEPLOYMENT_DECISIONS.HOLD_FOR_REMEDIATION && uc.missingMandatoryControls.length > 0) {
      strictViolations.push(
        `${uc.id}: Missing ${uc.missingMandatoryControls.length} mandatory control(s): ${uc.missingMandatoryControls.join(', ')}`
      );
    }
  }

  const exitCode = parsed.strict && strictViolations.length > 0 ? 2 : 0;

  if (parsed.json) {
    return {
      exitCode,
      output: JSON.stringify(
        {
          status: exitCode === 0 ? 'PASS' : 'STRICT_POLICY_VIOLATION',
          strictViolations,
          ...report
        },
        null,
        2
      )
    };
  }

  const lines = [
    '====================================================================',
    ' AI GOVERNANCE CONTROL TOWER — LOCAL COMPLIANCE & RISK VALIDATOR',
    ' Scope: Synthetic Decision-Support | EU AI Act + NIST AI RMF + ISO 42001',
    '====================================================================',
    `Total AI Systems Evaluated : ${report.summary.totalUseCases}`,
    `  UNACCEPTABLE_PROHIBITED  : ${report.summary.tierCounts.UNACCEPTABLE_PROHIBITED}`,
    `  HIGH_RISK                : ${report.summary.tierCounts.HIGH_RISK}`,
    `  LIMITED_RISK             : ${report.summary.tierCounts.LIMITED_RISK}`,
    `  MINIMAL_RISK             : ${report.summary.tierCounts.MINIMAL_RISK}`,
    `Average Control Readiness  : ${report.summary.averageReadinessPct}%`,
    `Blocked Deployments        : ${report.summary.blockedCount}`,
    `Hold for Remediation       : ${report.summary.holdForRemediationCount}`,
    `Exceptions Evaluated       : ${report.summary.totalExceptions} (${report.summary.nonWaivableExceptionsRejected} non-waivable rejected)`,
    `Vendors Assessed           : ${report.summary.totalVendors} (${report.summary.criticalVendors} critical)`,
    '--------------------------------------------------------------------'
  ];

  for (const uc of report.useCases) {
    lines.push(
      `[${uc.id}] ${uc.name} | Tier=${uc.riskTier} | Score=${uc.riskScore} | Readiness=${uc.controlReadinessPct}% | Decision=${uc.decision} | Fingerprint=${uc.auditFingerprint}`
    );
  }

  if (strictViolations.length > 0) {
    lines.push('--------------------------------------------------------------------');
    lines.push(`Policy Findings (${strictViolations.length}):`);
    for (const v of strictViolations) {
      lines.push(`  - ${v}`);
    }
  }

  return {
    exitCode,
    output: lines.join('\n')
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isMain) {
  runCli(process.argv.slice(2))
    .then(({ exitCode, output }) => {
      process.stdout.write(`${output}\n`);
      process.exitCode = exitCode;
    })
    .catch((err) => {
      process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
      process.exitCode = 1;
    });
}
