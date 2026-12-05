// Picks the transport for a room. Each transport lives in its own chunk, loaded only when a player
// actually creates or joins a room, so solo play never downloads any of it.
//
// Selection, first match wins:
//   ?net=local                      BroadcastChannel between tabs of this browser (tests, demos)
//   ?net=p2p                        WebRTC mesh, even if a relay is configured
//   ?relay=ws://host:port           relay at that address (also wss://)
//   <meta name="loamline-relay">    page was served by relay/lan-host.mjs: relay on the same origin
//   VITE_RELAY_URL (build time)     relay at that address (.env.production sets the public one), if
//                                   it answers a quick status check; otherwise the WebRTC mesh
//   otherwise                       WebRTC mesh (public signalling, no account needed)
import { Transport } from '../types';

/** `fallback`: the relay came from the build, not from the player, so if it's down use the mesh. */
export type TransportChoice = { kind: 'local' } | { kind: 'p2p' } | { kind: 'relay'; url: string; fallback?: boolean };

/** How long the status check may take before the relay counts as down. */
const RELAY_CHECK_MS = 5000;

export function chooseTransport(): TransportChoice {
  const params = new URLSearchParams(location.search);
  const net = params.get('net');
  if (net === 'local') return { kind: 'local' };
  if (net === 'p2p') return { kind: 'p2p' };
  const fromQuery = params.get('relay');
  if (fromQuery) return { kind: 'relay', url: normaliseRelayUrl(fromQuery) };
  const meta = document.querySelector<HTMLMetaElement>('meta[name="loamline-relay"]');
  if (meta) {
    const content = meta.content.trim();
    const sameOrigin = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
    return { kind: 'relay', url: normaliseRelayUrl(content || sameOrigin) };
  }
  const fromBuild = import.meta.env.VITE_RELAY_URL;
  if (typeof fromBuild === 'string' && fromBuild.trim()) {
    return { kind: 'relay', url: normaliseRelayUrl(fromBuild.trim()), fallback: true };
  }
  return { kind: 'p2p' };
}

/** Accepts `host:port`, `http(s)://` or `ws(s)://`; returns `ws(s)://host[:port][/path]` with no trailing slash. */
function normaliseRelayUrl(raw: string): string {
  let url = raw.trim();
  if (!/^[a-z]+:\/\//i.test(url)) url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${url}`;
  url = url.replace(/^http(s?):\/\//i, 'ws$1://');
  return url.replace(/\/+$/, '');
}

export async function createTransport(): Promise<Transport> {
  const choice = chooseTransport();
  switch (choice.kind) {
    case 'local': {
      const { LocalTransport } = await import('./local');
      return new LocalTransport();
    }
    case 'relay': {
      if (choice.fallback && !(await relayAnswers(choice.url))) {
        console.warn('[net] multiplayer server not answering; connecting peer-to-peer instead');
        const { P2PTransport } = await import('./p2p');
        return new P2PTransport();
      }
      const { RelayTransport } = await import('./relay');
      return new RelayTransport(choice.url);
    }
    case 'p2p': {
      const { P2PTransport } = await import('./p2p');
      return new P2PTransport();
    }
  }
}

/** True when the relay's status page answers in time (relay/lan-host.mjs `/relay-info`). */
async function relayAnswers(wsUrl: string): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), RELAY_CHECK_MS);
  try {
    const res = await fetch(`${wsUrl.replace(/^ws/i, 'http')}/relay-info`, { cache: 'no-store', signal: ctrl.signal });
    if (!res.ok) return false;
    const info = (await res.json()) as { loamlineRelay?: unknown };
    return info.loamlineRelay === 1;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
