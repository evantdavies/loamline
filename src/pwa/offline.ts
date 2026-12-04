/**
 * Multiplayer needs the network. When the device has none, say so at once instead of letting a
 * room create or join spin until it times out. (The in-browser `?net=local` test transport needs
 * no network, so it is not blocked.)
 */
import { chooseTransport } from '../net/transports';

export const OFFLINE_ROOM_MESSAGE =
  'You are offline. Multiplayer needs a connection (the internet, or the Loamline LAN host on your network). Solo riding works offline.';

export function roomNeedsNetwork(): boolean {
  if (typeof navigator === 'undefined' || navigator.onLine !== false) return false;
  try {
    return chooseTransport().kind !== 'local';
  } catch {
    return true;
  }
}
