// RelayTransport against a fake relay that behaves like one behind a hosting proxy: such proxies can
// drop a WebSocket's close code and reason, so a refusal ("room full") must be recognised from the
// error frame that comes just before the close. Ordinary drops must still reconnect.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { after, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import { RelayTransport } from '../../src/net/transports/relay';

// The transport listens for `pagehide`; node has no window.
const g = globalThis as unknown as Record<string, unknown>;
g.addEventListener ??= () => {};
g.removeEventListener ??= () => {};

// Loaded at run time from the repo (not bundled): ws is a dev dependency of the relay.
const { WebSocketServer } = createRequire(`${process.cwd()}/`)('ws') as typeof import('ws');

type Behaviour = (ws: import('ws').WebSocket, n: number) => void;

/** A relay that does `behave` with each connection; counts connections. */
async function fakeRelay(behave: Behaviour): Promise<{ url: string; connections: () => number; close: () => void }> {
  const wss = new WebSocketServer({ port: 0, host: '127.0.0.1' });
  await new Promise<void>((r) => wss.once('listening', () => r()));
  let n = 0;
  wss.on('connection', (ws) => behave(ws, ++n));
  return {
    url: `ws://127.0.0.1:${(wss.address() as AddressInfo).port}`,
    connections: () => n,
    close: () => {
      for (const c of wss.clients) c.terminate();
      wss.close();
    },
  };
}

function join(url: string): { transport: RelayTransport; closed: Promise<string>; opened: () => boolean } {
  const transport = new RelayTransport(url);
  let opened = false;
  const closed = new Promise<string>((resolve) =>
    transport.connect('ROOMX', {
      onOpen: () => {
        opened = true;
      },
      onPeerJoin: () => {},
      onPeerLeave: () => {},
      onMessage: () => {},
      onClose: resolve,
    }),
  );
  return { transport, closed, opened: () => opened };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const within = <T>(p: Promise<T>, ms: number) =>
  Promise.race([p, wait(ms).then(() => 'TIMEOUT' as const)]);

const servers: Array<{ close: () => void }> = [];
after(() => servers.forEach((s) => s.close()));

test('relay transport: a refusal whose close code the proxy dropped is final, with its reason', async () => {
  const relay = await fakeRelay((ws) => {
    ws.send(JSON.stringify({ t: 'error', reason: 'That room is full (8 riders).', code: 4001 }));
    ws.close(); // arrives as 1005, no reason, like through the hosting proxy
  });
  servers.push(relay);
  const { closed } = join(relay.url);
  assert.equal(await within(closed, 3000), 'That room is full (8 riders).');
  await wait(800);
  assert.equal(relay.connections(), 1, 'no reconnect after a refusal');
});

test('relay transport: a real 40xx close code is still final without an error frame', async () => {
  const relay = await fakeRelay((ws) => ws.close(4002, 'That room code is not valid.'));
  servers.push(relay);
  const { closed } = join(relay.url);
  assert.equal(await within(closed, 3000), 'That room code is not valid.');
  await wait(800);
  assert.equal(relay.connections(), 1);
});

test('relay transport: an ordinary drop, or a drop after a non-final error, reconnects', async () => {
  const relay = await fakeRelay((ws, n) => {
    if (n === 1) {
      ws.send(JSON.stringify({ t: 'error', reason: 'message over 16384 bytes dropped' }));
      ws.close();
    } else if (n === 2) {
      ws.close();
    } else {
      ws.send(JSON.stringify({ t: 'welcome', self: 'x', peers: [] }));
    }
  });
  servers.push(relay);
  const { transport, opened } = join(relay.url);
  for (let i = 0; i < 40 && !opened(); i++) await wait(100);
  assert.ok(opened(), 'got into the room on the third connection');
  assert.equal(relay.connections(), 3);
  transport.leave();
});
