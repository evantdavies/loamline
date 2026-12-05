import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  b64ToBytes,
  baseFromRelay,
  bytesToB64,
  fmtCs,
  isRetryable,
  liveryHex,
  loadPlayerId,
  resolveBase,
  WorldBoardClient,
  type LbErrorCode,
} from '../../src/online/worldBoard';
import { MemStore, mockFetch, PLAYER, reply } from './helpers';

const BASE = 'https://lb.example.test';
const RULES = 'abc123def4567890';

function client(fetch: typeof globalThis.fetch, extra: Partial<ConstructorParameters<typeof WorldBoardClient>[0]> = {}) {
  return new WorldBoardClient({ base: BASE, fetch, player: () => PLAYER, ...extra });
}

// ------------------------------------------------------------------ base URL

test('base URL: wss → https, ws → http, path kept, trailing slash and query dropped', () => {
  assert.equal(baseFromRelay('wss://loamline-relay.example.test'), 'https://loamline-relay.example.test');
  assert.equal(baseFromRelay('ws://127.0.0.1:8787'), 'http://127.0.0.1:8787');
  assert.equal(baseFromRelay('wss://host.test/relay/'), 'https://host.test/relay');
  assert.equal(baseFromRelay('  wss://host.test/?x=1#y '), 'https://host.test');
  assert.equal(baseFromRelay('https://host.test'), 'https://host.test');
  assert.equal(baseFromRelay('http://192.168.1.20:8787/'), 'http://192.168.1.20:8787');
  for (const bad of ['', '   ', 'ftp://host.test', 'host.test', 'javascript:alert(1)', 42, null, undefined]) assert.equal(baseFromRelay(bad), null, String(bad));
});

test('base URL: override, ?net, relay meta, then the build', () => {
  const build = 'wss://public.test';
  assert.equal(resolveBase({ build }), 'https://public.test');
  assert.equal(resolveBase({ build, search: '?trail=gen:2.x' }), 'https://public.test');
  // A page told to keep off the relay keeps off the boards too.
  assert.equal(resolveBase({ build, search: '?net=local' }), null);
  assert.equal(resolveBase({ build, search: '?room=K7MQX&net=p2p' }), null);
  // Served by the relay itself (LAN host): its own origin, or the meta's address.
  assert.equal(resolveBase({ build, meta: '', origin: 'http://192.168.1.20:8787' }), 'http://192.168.1.20:8787');
  assert.equal(resolveBase({ build, meta: 'ws://10.0.0.2:9000' }), 'http://10.0.0.2:9000');
  // The test hook wins over everything; "off" turns the feature off.
  assert.equal(resolveBase({ build, override: 'http://127.0.0.1:5294', search: '?net=local' }), 'http://127.0.0.1:5294');
  assert.equal(resolveBase({ build, override: 'off' }), null);
  assert.equal(resolveBase({ build, override: 'OFF ' }), null);
});

test('the feature hides itself with no relay configured', async () => {
  assert.equal(resolveBase({}), null);
  assert.equal(resolveBase({ build: '' }), null);
  assert.equal(resolveBase({ build: '   ' }), null);
  const m = mockFetch(() => reply(200, { ok: true }));
  const c = new WorldBoardClient({ base: null, fetch: m.fetch, player: () => PLAYER });
  assert.equal(c.enabled, false);
  for (const r of [await c.info(), await c.records('easy'), await c.board({ zone: 'honey_run', sig: 'x', cond: '100000', level: 'easy' }), await c.ghost('abc'), await c.submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES })]) {
    assert.equal(r.ok, false);
    assert.equal(!r.ok && r.code, 'off');
  }
  assert.equal(m.calls.length, 0, 'nothing is sent');
});

// ------------------------------------------------------------------ player id

test('player id: 32 random hex characters, made once and kept', () => {
  const store = new MemStore();
  let n = 0;
  const random = (b: Uint8Array) => {
    n++;
    for (let i = 0; i < b.length; i++) b[i] = (i * 37 + 11) & 255;
  };
  const a = loadPlayerId(store, random);
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.equal(store.getItem('loamline_lb_player'), a);
  assert.equal(loadPlayerId(store, random), a);
  assert.equal(n, 1, 'reused, not remade');
  store.setItem('loamline_lb_player', 'NOT-HEX');
  const b = loadPlayerId(store, (x) => x.fill(0xab));
  assert.equal(b, 'ab'.repeat(16), 'a damaged id is replaced');
  assert.equal(loadPlayerId(new MemStore(), null), '', 'no secure random: no id');
  // Storage that throws: an id for this visit.
  const broken = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); }, removeItem: () => {} };
  assert.match(loadPlayerId(broken, random), /^[0-9a-f]{32}$/);
});

// ------------------------------------------------------------------ response codes

const SERVER_ERRORS: [LbErrorCode, number][] = [
  ['rules', 409],
  ['busy', 503],
  ['rate', 429],
  ['invalid', 422],
  ['name', 422],
  ['ineligible', 422],
  ['bad', 400],
];

test('every server error code comes back as itself, with its reason', async () => {
  for (const [code, status] of SERVER_ERRORS) {
    const m = mockFetch((url) => (url.endsWith('/api/lb/info') ? reply(200, { ok: true, rules: RULES, season: 1, accepting: true }) : reply(status, { ok: false, code, reason: `why ${code}` })));
    const res = await client(m.fetch).submit(new Uint8Array([1, 2, 3]), { name: 'Tester', proofRules: RULES });
    assert.equal(res.ok, false);
    if (res.ok) continue;
    assert.equal(res.code, code);
    assert.equal(res.reason, `why ${code}`);
    assert.equal(res.status, status);
  }
});

test('answers that are not the API map by status; failures never throw', async () => {
  const cases: [() => Promise<Response>, LbErrorCode][] = [
    [() => Promise.resolve(new Response('Not found', { status: 404 })), 'off'],
    [() => Promise.resolve(new Response('<html>oops</html>', { status: 500 })), 'server'],
    [() => Promise.resolve(new Response('<html>busy</html>', { status: 503 })), 'busy'],
    [() => Promise.resolve(new Response('slow down', { status: 429 })), 'rate'],
    [() => Promise.resolve(new Response('{"ok":true}', { status: 200 })), 'server'], // ok but not the shape
    [() => Promise.resolve(new Response('not json', { status: 200 })), 'server'],
    [() => Promise.reject(new TypeError('Failed to fetch')), 'network'],
  ];
  for (const [respond, code] of cases) {
    const m = mockFetch(() => respond());
    const res = await client(m.fetch).records('easy');
    assert.equal(res.ok, false, code);
    assert.equal(!res.ok && res.code, code);
  }
});

test('a relay without boards (404, whatever its code) is "off"; a gone ghost is "missing"', async () => {
  const off = mockFetch(() => reply(404, { ok: false, code: 'bad', reason: 'World boards are not enabled on this server.' }));
  const r = await client(off.fetch).records('easy');
  assert.equal(!r.ok && r.code, 'off');
  assert.equal(!r.ok && r.reason, 'World boards are not enabled on this server.');
  const gone = mockFetch(() => reply(404, { ok: false, code: 'missing', reason: 'That ghost is not on the board any more.' }));
  const g = await client(gone.fetch).ghost('0123456789abcdef');
  assert.equal(!g.ok && g.code, 'missing');
  assert.equal(!g.ok && g.reason, 'That ghost is not on the board any more.');
  const bare = mockFetch(() => Promise.resolve(new Response('nope', { status: 404 })));
  const g2 = await client(bare.fetch).ghost('0123456789abcdef');
  assert.equal(!g2.ok && g2.code, 'missing');
});

test('offline: no request at all; a timeout is its own code', async () => {
  const m = mockFetch(() => reply(200, { ok: true, records: [] }));
  const off = await client(m.fetch, { online: () => false }).records('easy');
  assert.equal(!off.ok && off.code, 'offline');
  assert.equal(m.calls.length, 0);

  const hang = mockFetch(() => new Promise<Response>(() => {}));
  const t0 = Date.now();
  const res = await client(hang.fetch, { timeouts: { read: 60 } }).records('easy');
  assert.equal(!res.ok && res.code, 'timeout');
  assert.ok(Date.now() - t0 < 2000);
  assert.equal(hang.calls[0].init.signal?.aborted, true, 'the request is aborted');

  // A fetch that answers headers then never finishes the body: still a timeout.
  const slowBody = mockFetch(() => Promise.resolve({ ok: true, status: 200, json: () => new Promise(() => {}) } as unknown as Response));
  const r2 = await client(slowBody.fetch, { timeouts: { read: 60 } }).records('easy');
  assert.equal(!r2.ok && r2.code, 'timeout');
});

test('retryable codes are the ones about the server or the line, not the run', () => {
  for (const c of ['busy', 'rate', 'network', 'offline', 'timeout', 'server', 'off'] as LbErrorCode[]) assert.equal(isRetryable(c), true, c);
  for (const c of ['rules', 'invalid', 'name', 'ineligible', 'bad', 'missing'] as LbErrorCode[]) assert.equal(isRetryable(c), false, c);
});

// ------------------------------------------------------------------ submit

test('submit: checks the rules first, then posts the proof with the player headers', async () => {
  const m = mockFetch((url) =>
    url.endsWith('/api/lb/info')
      ? reply(200, { ok: true, rules: RULES, season: 1, accepting: true })
      : reply(200, { ok: true, board: '1|honey_run|abc|100000|easy', timeCs: 8941, rank: 12, total: 340, personalBest: true, previousCs: null, entryId: 'e42' })
  );
  const bytes = new Uint8Array([9, 8, 7, 6]);
  const res = await client(m.fetch).submit(bytes, { name: 'Zoë Rider', livery: '112233445566778899aabbcc03', proofRules: RULES });
  assert.deepEqual(res, { ok: true, board: '1|honey_run|abc|100000|easy', timeCs: 8941, rank: 12, total: 340, personalBest: true, previousCs: null, entryId: 'e42' });
  assert.equal(m.calls.length, 2);
  const post = m.calls[1];
  assert.equal(post.url, `${BASE}/api/lb/submit`);
  assert.equal(post.init.method, 'POST');
  const h = post.init.headers as Record<string, string>;
  assert.equal(h['x-lb-player'], PLAYER);
  assert.equal(h['x-lb-name'], encodeURIComponent('Zoë Rider'));
  assert.equal(decodeURIComponent(h['x-lb-name']), 'Zoë Rider');
  assert.equal(h['x-lb-livery'], '112233445566778899aabbcc03');
  assert.equal(h['content-type'], 'application/octet-stream');
  assert.deepEqual(new Uint8Array(post.init.body as ArrayBuffer), bytes);
  assert.equal(post.init.credentials, 'omit');
});

test('submit: a rules mismatch or a closed board never uploads the proof', async () => {
  const other = mockFetch(() => reply(200, { ok: true, rules: 'someotherhash000', season: 1, accepting: true }));
  const r1 = await client(other.fetch).submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  assert.equal(!r1.ok && r1.code, 'rules');
  assert.equal(other.calls.length, 1, 'info only');

  const closed = mockFetch(() => reply(200, { ok: true, rules: RULES, season: 1, accepting: false }));
  const r2 = await client(closed.fetch).submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  assert.equal(!r2.ok && r2.code, 'busy');
  assert.equal(closed.calls.length, 1);

  const down = mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
  const r3 = await client(down.fetch).submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  assert.equal(!r3.ok && r3.code, 'network');
});

test('submit: no name, no player id or a bad livery are handled before sending', async () => {
  const m = mockFetch((url) => (url.endsWith('/info') ? reply(200, { ok: true, rules: RULES, season: 1, accepting: true }) : reply(200, { ok: true, timeCs: 100, rank: 1, total: 1, personalBest: true, previousCs: null, entryId: 'a' })));
  const r1 = await client(m.fetch).submit(new Uint8Array([1]), { name: '  <>  ', proofRules: RULES });
  assert.equal(!r1.ok && r1.code, 'name');
  const r2 = await client(m.fetch, { player: () => 'short' }).submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  assert.equal(!r2.ok && r2.code, 'bad');
  assert.equal(m.calls.length, 0);
  const r3 = await client(m.fetch).submit(new Uint8Array([1]), { name: 'Tester', livery: 'zz', proofRules: RULES });
  assert.equal(r3.ok, true);
  assert.equal((m.calls[1].init.headers as Record<string, string>)['x-lb-livery'], undefined);
});

test('submit: a rules refusal forgets the cached info (the server may have been updated)', async () => {
  let rules = RULES;
  const m = mockFetch((url) => (url.endsWith('/info') ? reply(200, { ok: true, rules, season: 1, accepting: true }) : reply(409, { ok: false, code: 'rules', reason: 'Update' })));
  const c = client(m.fetch);
  await c.submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  rules = 'newer';
  const r = await c.submit(new Uint8Array([1]), { name: 'Tester', proofRules: RULES });
  assert.equal(!r.ok && r.code, 'rules');
  assert.equal(m.calls.filter((x) => x.url.endsWith('/info')).length, 2, 'info asked again');
});

// ------------------------------------------------------------------ reads

test('reads are cached for about a minute, one request in flight; errors are not cached', async () => {
  let now = 1_000_000;
  const m = mockFetch(() => reply(200, { ok: true, records: [{ zone: 'honey_run', sig: 'abc', cond: '100000', timeCs: 8000, name: 'Ace', id: 'e1' }] }));
  const c = client(m.fetch, { now: () => now });
  const [a, b] = await Promise.all([c.records('easy'), c.records('easy')]);
  assert.equal(m.calls.length, 1, 'shared in-flight request');
  assert.deepEqual(a, b);
  now += 59_000;
  await c.records('easy');
  assert.equal(m.calls.length, 1, 'cached');
  await c.records('normal');
  assert.equal(m.calls.length, 2, 'per level');
  now += 2_000;
  await c.records('easy');
  assert.equal(m.calls.length, 3, 'expired');

  let fail = true;
  const f = mockFetch(() => (fail ? Promise.reject(new TypeError('down')) : reply(200, { ok: true, records: [] })));
  const c2 = client(f.fetch, { now: () => now });
  assert.equal((await c2.records('easy')).ok, false);
  fail = false;
  assert.equal((await c2.records('easy')).ok, true, 'a failure is retried at once');
});

test('board: entries cleaned and sorted, junk dropped, own place read; invalidate drops it', async () => {
  const m = mockFetch((url) => {
    assert.ok(url.startsWith(`${BASE}/api/lb/board?`));
    const q = new URL(url).searchParams;
    assert.equal(q.get('zone'), 'gen:2.d20261205');
    assert.equal(q.get('sig'), 'x0t6l6');
    assert.equal(q.get('cond'), '110200');
    assert.equal(q.get('level'), 'expert');
    assert.equal(q.get('n'), '20');
    assert.equal(q.get('player'), PLAYER);
    return reply(200, {
      ok: true,
      board: 'b',
      total: 3,
      entries: [
        { rank: 2, id: 'e2', name: 'Second‮<script>', timeCs: 9100, bikeId: 'camber_ht', day: '2026-12-05' },
        { rank: 1, id: 'e1', name: 'First', timeCs: 9000, bikeId: 'camber_ht', day: '2026-12-04' },
        { rank: 3, id: 'bad id!', name: 'Junk', timeCs: 9200, bikeId: 'x', day: '2026-12-05' },
        { rank: 3, id: 'e3', name: '', timeCs: -5, bikeId: 'x', day: 'yesterday' },
        'nope',
      ],
      you: { rank: 2, id: 'e2', timeCs: 9100 },
    });
  });
  const c = client(m.fetch);
  const q = { zone: 'gen:2.d20261205', sig: 'x0t6l6', cond: '110200', level: 'expert' as const };
  const res = await c.board(q);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.deepEqual(res.entries.map((e) => e.id), ['e1', 'e2']);
  assert.equal(res.entries[1].name, 'Secondscript', 'control and markup characters removed');
  assert.deepEqual(res.you, { rank: 2, id: 'e2', timeCs: 9100 });
  await c.board(q);
  assert.equal(m.calls.length, 1);
  c.invalidate(q);
  await c.board(q);
  assert.equal(m.calls.length, 2);
  await c.board(q, 20, true);
  assert.equal(m.calls.length, 3, 'fresh read skips the cache');
});

test('ghost: only well-formed ids are asked for; the code is checked', async () => {
  const m = mockFetch((url) => (url.endsWith('/api/lb/ghost/e1') ? reply(200, { ok: true, code: 'AbCdEfGh_-123' }) : reply(200, { ok: true, code: 'bad code!' })));
  const c = client(m.fetch);
  assert.deepEqual(await c.ghost('e1'), { ok: true, code: 'AbCdEfGh_-123' });
  const bad = await c.ghost('../admin');
  assert.equal(!bad.ok && bad.code, 'bad');
  assert.equal(m.calls.length, 1);
  const junk = await c.ghost('e2');
  assert.equal(!junk.ok && junk.code, 'server');
});

// ------------------------------------------------------------------ helpers

test('helpers: times, livery, base64', () => {
  assert.equal(fmtCs(8941), '1:29.41');
  assert.equal(fmtCs(5), '0:00.05');
  assert.equal(fmtCs(360000), '60:00.00');
  assert.equal(liveryHex({ primaryColor: '#E55B34', accentColor: '#111111', forkColor: '#222222', rimColor: '#333333', pattern: 'camo' }), 'e55b3411111122222233333303');
  assert.equal(liveryHex({ primaryColor: '#E55B34', accentColor: '#111111', forkColor: '#222222', rimColor: '#333333', pattern: 'odd' }), 'e55b3411111122222233333300');
  assert.equal(liveryHex({ primaryColor: 'red', accentColor: '#111111', forkColor: '#222222', rimColor: '#333333', pattern: 'solid' }), undefined);
  const big = new Uint8Array(100_000).map((_, i) => (i * 131) & 255);
  assert.deepEqual(b64ToBytes(bytesToB64(big)), big);
  assert.equal(b64ToBytes('***'), null);
});
