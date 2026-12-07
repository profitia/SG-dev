import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

// V2 pairs the original HOLD at its accepted baseline with an exact Writer 004 contract.
const repo = fileURLToPath(new URL('../../../', import.meta.url));
const legacyAuthority = 'a9db0bd23d40007fa132d584f67230570fc5739a';
const frozenWriter = 'e8188a5ee261556d01558009323fccc807271a07';
const startupPath = 'apps/sg-runtime/instrumentation.ts';
const legacyTest = 'apps/sg-runtime/tests/registration-finder-hold.test.mjs';
const legacyTestDigest = '83e305ffbae49d54b16c1409aa148dd2c1e35a4f66c23f329672073d6579a934';
const startupDigest = 'b354c219af0e01bec7ec72f0d1dcd6052f0719e828cb307f8c81d76b56aaf0dd';

const read = file => fs.readFileSync(path.join(repo, file), 'utf8');
function assertExact(source, expected, file) {
  assert.equal(createHash('sha256').update(source).digest('hex'), expected, file);
  return source;
}
const bytes = (file, digest) => assertExact(read(file), digest, file);
const startup = bytes(startupPath, startupDigest);
const writer = bytes('apps/sg-runtime/lib/market-data/history-runtime.ts', '1fa34bb43e831783b9dc0dac753e35f2623c645c814fd5f74106dd5c6f25eee8');
const targets = JSON.parse(bytes('apps/sg-runtime/deployment/market-history-targets.json', '3a777075dbe04347f9089d9453ca8a4093085859c3ecf1a63850d3cc378931f9'));
bytes('apps/sg-runtime/prisma-market-data/private-write/004-market-history-coordination.sql', targets.coordinationDigest);
const strippedWriter = stripTypeScriptTypes(writer);

async function fixture(overrides = {}, { provider = 'clerk', blockDiscovery = false, leaseStatus = 'CURRENT' } = {}) {
  const calls = [];
  const sql = [];
  const timers = [];
  const log = [];
  const discovery = Promise.withResolvers();
  const dbUrl = role => `postgresql://${role}:fixture-only@${targets.hosts[0]}/${targets.databaseName}?sslmode=require`;
  const env = {
    NEXT_RUNTIME: 'nodejs',
    PROFITIA_BENCHMARK_DISCOVERY_ENABLED: 'true',
    PROFITIA_MARKET_HISTORY_ENABLED: 'true',
    PROFITIA_ASSISTANT_ENABLED: 'true',
    TARGET_ENVIRONMENT: 'development',
    APP_ENV: 'development',
    RENDER_SERVICE_ID: targets.serviceId,
    RENDER_GIT_COMMIT: frozenWriter,
    PROFITIA_MARKET_HISTORY_CONFIGURATION_VERSION: targets.configurationVersion,
    MACROBOND_CLIENT_ID: 'fixture-only',
    MACROBOND_CLIENT_SECRET: 'fixture-only',
    PROFITIA_MARKET_HISTORY_DATABASE_URL: dbUrl(targets.runtimeRole),
    MARKET_DATA_DATABASE_URL: dbUrl(targets.read.runtimeRole),
    ...overrides,
  };
  const context = vm.createContext({
    process: { env }, URL,
    console: { info: value => log.push(JSON.parse(value)), error: value => log.push(JSON.parse(value)) },
    setTimeout: (_callback, delay) => {
      timers.push(delay);
      return { unref() {} };
    },
  });
  const prisma = class {
    constructor() { calls.push('writer:connect'); }
    async $transaction(callback) {
      return callback({
        $executeRawUnsafe: async statement => { sql.push([statement]); },
        $queryRawUnsafe: async (...statement) => {
          sql.push(statement);
          return [{ result: { status: leaseStatus } }];
        },
      });
    }
    async $disconnect() { calls.push('writer:disconnect'); }
  };
  const stubs = new Map(Object.entries({
    './sentry.server.config': {},
    './sentry.edge.config': {},
    './lib/benchmark/discovery-continuity': { startFinderSourceContinuity: async () => {
      calls.push('discovery:start');
      if (blockDiscovery) await discovery.promise;
      calls.push('discovery:done');
    } },
    './lib/platform/private-runtime': { getSg2SelectionRuntime: () => ({
      provider,
      assistantReady: async () => { calls.push('assistant:ready'); },
    }) },
    '@prisma/client': { PrismaClient: prisma },
    './stored-read': { createStoredMarketHistoryReader: () => assert.fail('startup must not construct Reader') },
    './history-ingestion': { createMarketHistoryIngestion: () => assert.fail('startup must not create an ingestion effect') },
    './history-contract': { MARKET_HISTORY_APPLICATION: 'spendguru-market-history', MarketHistoryUnavailable: Error },
    '@/deployment/market-history-targets.json': { default: targets },
  }));
  const modules = new Map();
  function resolve(specifier) {
    if (modules.has(specifier)) return modules.get(specifier);
    let mod;
    if (specifier === './lib/market-data/history-runtime') {
      mod = new vm.SourceTextModule(strippedWriter, { context, identifier: specifier });
    } else {
      assert.ok(stubs.has(specifier), `unexpected module ${specifier}`);
      const bindings = stubs.get(specifier);
      mod = new vm.SyntheticModule(Object.keys(bindings), function load() {
        for (const [name, value] of Object.entries(bindings)) this.setExport(name, value);
      }, { context, identifier: specifier });
    }
    modules.set(specifier, mod);
    return mod;
  }
  const app = new vm.SourceTextModule(startup, {
    context, identifier: startupPath,
    importModuleDynamically: async specifier => {
      calls.push(specifier);
      const mod = resolve(specifier);
      if (mod.status === 'unlinked') await mod.link(resolve);
      if (mod.status === 'linked') await mod.evaluate();
      return mod;
    },
  });
  await app.link(resolve);
  await app.evaluate();
  return { calls, sql, timers, log, discovery, register: app.namespace.register };
}

const flush = () => new Promise(resolve => setImmediate(resolve));
const writerImport = './lib/market-data/history-runtime';
const wrapperCall = value => value[0].includes('maintain_technical_access');

test('V2 runs the original registration HOLD on its immutable accepted authority', t => {
  bytes(legacyTest, legacyTestDigest);
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-registration-finder-hold-'));
  const checkout = path.join(fixtureRoot, 'source');
  let created = false;
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', legacyAuthority, 'HEAD'], { cwd: repo });
    execFileSync('git', ['worktree', 'add', '--quiet', '--detach', checkout, legacyAuthority], { cwd: repo });
    created = true;

    assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: checkout, encoding: 'utf8' }).trim(), legacyAuthority);
    assertExact(fs.readFileSync(path.join(checkout, legacyTest)), legacyTestDigest, legacyTest);
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    t.diagnostic(execFileSync(process.execPath, ['--test', legacyTest], {
      cwd: checkout, env, encoding: 'utf8',
    }).trim());
  } finally {
    if (created) execFileSync('git', ['worktree', 'remove', '--', checkout], { cwd: repo });
    fs.rmdirSync(fixtureRoot);
  }
});

test('V2 retains the current Finder per-request organisation and UNMETERED boundaries', () => {
  assert.match(read('apps/sg-runtime/lib/benchmark/discovery-http.ts'), /bindSg2RequestRuntime/);
  const runtime = read('apps/sg-runtime/lib/platform/private-runtime.ts');
  assert.match(runtime, /createSg2OrganisationContextReader/);
  assert.match(runtime, /currentOrganisation/);
  const discovery = read('apps/sg-runtime/lib/benchmark/discovery-runtime.ts');
  assert.match(discovery, /benchmarkQuotaSchemaDigest/);
  assert.match(discovery, /requiredQuotaMode/);
});

test('V2 rejects noncontract imports, calls, ordering and writer enablement', () => {
  const cases = [
    ['unadmitted import', startup.replace('./lib/market-data/history-runtime', './lib/market-data/history-ingestion')],
    ['removed Writer hook', startup.replace('      startMarketHistoryContinuity()\n', '')],
    ['extra call', startup.replace('      startMarketHistoryContinuity()\n', '      startMarketHistoryContinuity()\n      startMarketHistoryContinuity()\n')],
    ['order change', startup.replace('      await startFinderSourceContinuity()\n', '').replace('      startMarketHistoryContinuity()\n', '      startMarketHistoryContinuity()\n      await startFinderSourceContinuity()\n')],
    ['flag broadening', startup.replace("process.env.PROFITIA_MARKET_HISTORY_ENABLED === 'true'", 'process.env.PROFITIA_MARKET_HISTORY_ENABLED')],
    ['build guard removal', startup.replace("process.env.NEXT_PHASE !== 'phase-production-build' && ", '')],
    ['edge access', startup.replace("process.env.NEXT_RUNTIME === 'nodejs'", "process.env.NEXT_RUNTIME !== 'edge'")],
  ];
  for (const [label, changed] of cases) {
    assert.notEqual(changed, startup, label);
    assert.throws(() => assertExact(changed, startupDigest, label), { code: 'ERR_ASSERTION' });
  }
});

test('exact mixed startup waits for Discovery, then invokes Writer, then preserves Assistant readiness', async () => {
  const f = await fixture({}, { blockDiscovery: true });
  const registration = f.register();
  await flush();
  assert.deepEqual(f.calls, ['./sentry.server.config', './lib/benchmark/discovery-continuity', 'discovery:start']);
  f.discovery.resolve();
  await registration;
  await flush();
  assert.deepEqual(f.calls.slice(0, 6), ['./sentry.server.config', './lib/benchmark/discovery-continuity', 'discovery:start', 'discovery:done', writerImport, 'writer:connect']);
  assert.ok(f.calls.indexOf('assistant:ready') > f.calls.indexOf(writerImport));
  assert.deepEqual(f.sql.filter(wrapperCall), [[
    'SELECT profitia_market_history.maintain_technical_access($1,$2) AS result', targets.coordinationDigest, targets.sourceContinuityDigest,
  ]]);
  assert.deepEqual(f.timers, [3_600_000]);
});

test('each disabled, absent or invalid Writer flag suppresses the Writer import', async () => {
  for (const flag of [undefined, 'false', 'TRUE', '1']) {
    const f = await fixture({ PROFITIA_MARKET_HISTORY_ENABLED: flag });
    await f.register();
    assert.ok(!f.calls.includes(writerImport), flag);
    assert.equal(f.sql.length, 0);
    assert.ok(f.calls.includes('assistant:ready'));
  }
});

test('production build bypasses Writer and Discovery while preserving the existing Assistant branch', async () => {
  const f = await fixture({ NEXT_PHASE: 'phase-production-build' });
  await f.register();
  assert.deepEqual(f.calls, ['./sentry.server.config', './lib/platform/private-runtime', 'assistant:ready']);
  assert.deepEqual(f.sql, []);
});

test('edge and absent Node runtime do not import Writer dependencies', async () => {
  for (const runtime of ['edge', undefined]) {
    const f = await fixture({ NEXT_RUNTIME: runtime });
    await f.register();
    assert.deepEqual(f.calls, runtime === 'edge' ? ['./sentry.edge.config'] : []);
    assert.deepEqual(f.sql, []);
  }
});

test('Writer continuity runs with Discovery and Assistant disabled, once per runtime module', async () => {
  const f = await fixture({ PROFITIA_BENCHMARK_DISCOVERY_ENABLED: 'false', PROFITIA_ASSISTANT_ENABLED: 'false' });
  await f.register();
  await f.register();
  await flush();
  assert.equal(f.calls.filter(call => call === 'writer:connect').length, 1);
  assert.equal(f.sql.filter(wrapperCall).length, 1);
  assert.deepEqual(f.timers, [3_600_000]);
  assert.ok(!f.calls.includes('assistant:ready') && !f.calls.includes('discovery:start'));
});

test('missing exact service configuration rejects before any Writer database work', async () => {
  const f = await fixture({ RENDER_SERVICE_ID: undefined });
  await assert.rejects(f.register(), /CONFIGURATION_UNAVAILABLE/);
  assert.ok(!f.calls.includes('writer:connect'));
  assert.deepEqual(f.sql, []);
  assert.deepEqual(f.timers, []);
});

test('contended Source lease preserves the short retry without starting an acquisition', async () => {
  const f = await fixture({}, { leaseStatus: 'DEFERRED_ACTIVE_SOURCE_CALL' });
  await f.register();
  await flush();
  assert.equal(f.sql.filter(wrapperCall).length, 1);
  assert.deepEqual(f.timers, [60_000]);
  assert.deepEqual(f.log, []);
});

test('denied lease emits a bounded BLOCKED event and retries without a privileged fallback', async () => {
  const f = await fixture({}, { leaseStatus: 'DENIED' });
  await f.register();
  await flush();
  assert.equal(f.sql.filter(wrapperCall).length, 1);
  assert.deepEqual(f.timers, [60_000]);
  assert.deepEqual(f.log, [{ event: 'MARKET_HISTORY_TECHNICAL_LEASE', status: 'BLOCKED' }]);
});

test('existing Assistant provider rejection still fails closed', async () => {
  const f = await fixture({}, { provider: 'unverified' });
  await assert.rejects(f.register(), /Assistant Development configuration unavailable/);
  assert.ok(!f.calls.includes('assistant:ready'));
});
