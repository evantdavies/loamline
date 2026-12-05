import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepForRules, makeItem, MAX_PENDING, outcomeOf, PENDING_KEY, PendingQueue, RULES_GRACE_MS, withItem, type PendingItem } from '../../src/online/pending';
import { WorldBoardClient, type LbErrorCode } from '../../src/online/worldBoard';
import { boardKey } from '../../src/verify/rules';
import { MemStore, mockFetch, PLAYER, reply } from './helpers';

const THIS_BUILD = 'thisbuild0000001';
const HOUR = 60 * 60 * 1000;
const T0 = 1_765_000_000_000;

function run(zoneId: string, timeCs: number, level: 'easy' | 'normal' | 'expert' = 'easy', size = 64) {
  return { bytes: new Uint8Array(size).map((_, i) => (i + timeCs) & 255), zoneId, sig: 'abc', cond: '100000', level, bikeId: 'camber_ht', timeCs };
}
function item(zoneId: string, timeCs: number, at = T0, rules = THIS_BUILD, level: 'easy' | 'normal' | 'expert' = 'easy'): PendingItem {
  return makeItem(run(zoneId, timeCs, level), rules, at, 'e55b3411111122222233333303');
}

/** A server that answers info with `rules` and every submit with `submit()`. */
function server(submit: (n: number, init: RequestInit) => Promise<Response>, rules = THIS_BUILD) {
  let n = 0;
  return mockFetch((url, init) => (url.endsWith('/api/lb/info') ? reply(200, { ok: true, rules, season: 1, accepting: true }) : submit(n++, init)));
}
const okReply = () => reply(200, { ok: true, board: 'b', timeCs: 100, rank: 1, total: 1, personalBest: true, previousCs: null, entryId: 'e1' });
const errReply = (code: LbErrorCode, status: number) => () => reply(status, { ok: false, code, reason: code });

function queue(fetch: typeof globalThis.fetch, store = new MemStore(), opts: { now?: () => number; name?: string | null; enabled?: () => boolean } = {}) {
  const client = new WorldBoardClient({ base: 'https://lb.example.test', fetch, player: () => PLAYER });
  const q = new PendingQueue({
    client,
    store,
    rules: THIS_BUILD,
    now: opts.now ?? (() => T0 + 1000),
    identity: () => (opts.name === null ? null : { name: opts.name ?? 'Tester' }),
    enabled: opts.enabled,
  });
  return { q, store, client };
}

// ------------------------------------------------------------------ pure rules

test('one proof per board (the faster), at most five, oldest dropped', () => {
  let list: PendingItem[] = [];
  list = withItem(list, item('honey_run', 9000, T0));
  list = withItem(list, item('honey_run', 9500, T0 + 1)); // slower: ignored
  assert.equal(list.length, 1);
  assert.equal(list[0].timeCs, 9000);
  list = withItem(list, item('honey_run', 8800, T0 + 2)); // faster: replaces
  assert.equal(list.length, 1);
  assert.equal(list[0].timeCs, 8800);
  list = withItem(list, item('honey_run', 8800, T0 + 3)); // a tie keeps the earlier
  assert.equal(list[0].at, T0 + 2);
  // Levels are separate boards.
  list = withItem(list, item('honey_run', 9900, T0 + 4, THIS_BUILD, 'expert'));
  assert.equal(list.length, 2);
  for (const [i, z] of ['red_mesa', 'mossback', 'tinderbox', 'headland', 'slate_works'].entries()) list = withItem(list, item(z, 9000, T0 + 10 + i));
  assert.equal(list.length, MAX_PENDING);
  assert.deepEqual(list.map((x) => x.zoneId), ['slate_works', 'headland', 'tinderbox', 'mossback', 'red_mesa'], 'newest kept');
  assert.equal(list[0].board, boardKey('slate_works', 'abc', '100000', 'easy'));
});

test('rules mismatch: kept only from this very build and for an hour', () => {
  assert.equal(keepForRules({ rules: THIS_BUILD, at: T0 }, THIS_BUILD, T0 + HOUR - 1), true);
  assert.equal(keepForRules({ rules: THIS_BUILD, at: T0 }, THIS_BUILD, T0 + HOUR), false);
  assert.equal(keepForRules({ rules: 'olderbuild', at: T0 }, THIS_BUILD, T0 + 1), false);
  assert.equal(keepForRules({ rules: THIS_BUILD, at: T0 + 5000 }, THIS_BUILD, T0), false, 'a date in the future is not trusted');
  assert.equal(RULES_GRACE_MS, HOUR);
});

test('what happens to a proof after each answer', () => {
  const it = { rules: THIS_BUILD, at: T0 };
  const e = (code: LbErrorCode) => ({ ok: false as const, code, reason: '' });
  assert.equal(outcomeOf({ ok: true, board: 'b', timeCs: 1, rank: 1, total: 1, personalBest: true, previousCs: null, entryId: 'e' }, it, THIS_BUILD, T0), 'posted');
  for (const c of ['busy', 'rate', 'network', 'offline', 'timeout', 'server', 'off'] as LbErrorCode[]) assert.equal(outcomeOf(e(c), it, THIS_BUILD, T0 + 1), 'keep', c);
  for (const c of ['invalid', 'ineligible', 'name', 'bad'] as LbErrorCode[]) assert.equal(outcomeOf(e(c), it, THIS_BUILD, T0 + 1), 'drop', c);
  assert.equal(outcomeOf(e('rules'), it, THIS_BUILD, T0 + 1), 'keep');
  assert.equal(outcomeOf(e('rules'), it, THIS_BUILD, T0 + HOUR + 1), 'drop');
  assert.equal(outcomeOf(e('rules'), { rules: 'other', at: T0 }, THIS_BUILD, T0 + 1), 'drop');
});

// ------------------------------------------------------------------ the queue

test('stored proofs survive a reload (a new queue on the same storage) and post on flush', async () => {
  const store = new MemStore();
  const down = server(() => Promise.reject(new TypeError('Failed to fetch')));
  const a = queue(down.fetch, store);
  a.q.add(item('honey_run', 9000));
  a.q.add(item('red_mesa', 9100, T0 + 1));
  const r1 = await a.q.flush();
  assert.deepEqual(r1.map((r) => [r.outcome, !r.res.ok && r.res.code]), [['keep', 'network']], 'stopped at the first: the server is down');
  assert.equal(a.q.list().length, 2);
  // "Reload": a new client and queue reading the same storage.
  const up = server(() => okReply());
  const b = queue(up.fetch, store);
  assert.equal(b.q.list().length, 2);
  const stored = b.q.list()[0];
  assert.equal(stored.livery, 'e55b3411111122222233333303');
  const r2 = await b.q.flush();
  assert.deepEqual(r2.map((r) => r.outcome), ['posted', 'posted']);
  assert.equal(b.q.list().length, 0);
  assert.equal(store.getItem(PENDING_KEY), null, 'storage cleared');
  const posts = up.calls.filter((c) => c.url.endsWith('/submit'));
  assert.equal(posts.length, 2);
  assert.deepEqual(new Uint8Array(posts[0].init.body as ArrayBuffer), run('red_mesa', 9100).bytes, 'newest first, bytes intact');
});

test('a flush stops at the first proof the server could not take', async () => {
  const busy = server((n) => (n === 0 ? errReply('busy', 503)() : okReply()));
  const { q } = queue(busy.fetch);
  q.add(item('honey_run', 9000, T0));
  q.add(item('red_mesa', 9000, T0 + 1));
  q.add(item('mossback', 9000, T0 + 2));
  const res = await q.flush();
  assert.equal(res.length, 1);
  assert.equal(res[0].outcome, 'keep');
  assert.equal(q.list().length, 3, 'all still waiting');
});

test('invalid, ineligible, name and bad drop the proof; the rest carry on', async () => {
  const codes: [LbErrorCode, number][] = [['invalid', 422], ['ineligible', 422], ['name', 422], ['bad', 400]];
  const srv = server((n) => (n < codes.length ? errReply(codes[n][0], codes[n][1])() : okReply()));
  const { q } = queue(srv.fetch);
  for (const [i, z] of ['honey_run', 'red_mesa', 'mossback', 'tinderbox', 'headland'].entries()) q.add(item(z, 9000, T0 + i));
  const res = await q.flush();
  assert.deepEqual(res.map((r) => r.outcome), ['drop', 'drop', 'drop', 'drop', 'posted']);
  assert.equal(q.list().length, 0);
});

test('rules: this build waits up to an hour; an older build is dropped; nothing uploaded', async () => {
  let now = T0 + 1000;
  const srv = server(() => okReply(), 'servernewer0000');
  const { q } = queue(srv.fetch, new MemStore(), { now: () => now });
  q.add(item('honey_run', 9000, T0, THIS_BUILD));
  q.add(item('red_mesa', 9000, T0 + 1, 'oldbuild00000000'));
  let res = await q.flush();
  assert.deepEqual(res.map((r) => [r.item.zoneId, r.outcome]), [['red_mesa', 'drop'], ['honey_run', 'keep']]);
  assert.deepEqual(q.list().map((x) => x.zoneId), ['honey_run']);
  assert.equal(srv.calls.filter((c) => c.url.endsWith('/submit')).length, 0, 'no proof uploaded to a server with other rules');
  now = T0 + HOUR + 5;
  res = await q.flush();
  assert.deepEqual(res.map((r) => r.outcome), ['drop']);
  assert.equal(q.list().length, 0);
});

test('a server still on the proof\'s own (older) rules takes it', async () => {
  const srv = server(() => okReply(), 'oldbuild00000000');
  const { q } = queue(srv.fetch);
  q.add(item('red_mesa', 9000, T0, 'oldbuild00000000'));
  const res = await q.flush();
  assert.deepEqual(res.map((r) => r.outcome), ['posted']);
});

test('nothing is sent without a name or with posting switched off', async () => {
  const srv = server(() => okReply());
  const noName = queue(srv.fetch, new MemStore(), { name: null });
  noName.q.add(item('honey_run', 9000));
  assert.equal((await noName.q.flush()).length, 0);
  let on = false;
  const off = queue(srv.fetch, new MemStore(), { enabled: () => on });
  off.q.add(item('honey_run', 9000));
  assert.equal((await off.q.flush()).length, 0);
  assert.equal(srv.calls.length, 0);
  on = true;
  assert.equal((await off.q.flush()).length, 1);
});

test('flushes asked for while one runs fold into one more pass', async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  const srv = server(async () => {
    await gate;
    return okReply();
  });
  const { q } = queue(srv.fetch);
  q.add(item('honey_run', 9000));
  const p1 = q.flush();
  const p2 = q.flush();
  const p3 = q.flush();
  q.add(item('red_mesa', 9000, T0 + 5)); // arrives while the first pass runs
  release();
  const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
  assert.equal(r1, r2);
  assert.equal(r2, r3);
  assert.equal(srv.calls.filter((c) => c.url.endsWith('/submit')).length, 2, 'each proof once');
  assert.equal(q.list().length, 0);
});

test('a full storage keeps what fits; the rest waits in memory for this visit', () => {
  const big = (z: string, at: number) => makeItem(run(z, 9000, 'easy', 30_000), THIS_BUILD, at);
  const store = new MemStore(100_000); // room for about two 40 kB entries
  const { q } = queue(server(() => okReply()).fetch, store);
  q.add(big('honey_run', T0));
  q.add(big('red_mesa', T0 + 1));
  q.add(big('mossback', T0 + 2));
  assert.equal(q.list().length, 3, 'all three this visit');
  const saved = JSON.parse(store.getItem(PENDING_KEY) ?? '[]') as PendingItem[];
  assert.ok(saved.length >= 1 && saved.length < 3, `stored ${saved.length}`);
  assert.equal(saved[0].zoneId, 'mossback', 'the newest is the one stored');
  // Storage that refuses everything: memory only, no throw.
  const none = { getItem: () => null, setItem: () => { throw new Error('denied'); }, removeItem: () => {} };
  const q2 = new PendingQueue({ client: new WorldBoardClient({ base: null }), store: none, rules: THIS_BUILD, identity: () => null });
  q2.add(item('honey_run', 9000));
  assert.equal(q2.list().length, 1);
});

test('damaged or edited storage is read safely', () => {
  const store = new MemStore();
  const good = item('honey_run', 9000);
  store.setItem(
    PENDING_KEY,
    JSON.stringify([
      { ...good, board: 'forged|key' },
      { ...good, b64: 'not base64!' },
      { ...good, level: 'impossible' },
      { ...good, timeCs: -1 },
      { ...good, zoneId: 'bad zone' },
      { ...item('red_mesa', 9000), livery: '<script>' },
      null,
      'x',
    ])
  );
  const { q } = queue(server(() => okReply()).fetch, store);
  const list = q.list();
  assert.deepEqual(list.map((x) => x.zoneId).sort(), ['honey_run', 'red_mesa']);
  const honey = list.find((x) => x.zoneId === 'honey_run')!;
  assert.equal(honey.board, boardKey('honey_run', 'abc', '100000', 'easy'), 'board key recomputed, not trusted');
  assert.equal(list.find((x) => x.zoneId === 'red_mesa')!.livery, undefined, 'a bad livery is left off');
  store.setItem(PENDING_KEY, '{not json');
  assert.deepEqual(q.list(), []);
});
