# Loamline LAN host

Play multiplayer on a local network with no internet and no outside service. One computer serves the
game and relays riders' messages; everyone else opens the address it prints.

```sh
npm install && npm run build   # once, and after every game update
npm run lan                    # or: node relay/lan-host.mjs [distDir] [--port 8787]
```

Open the printed `http://192.168.x.x:8787/` on every device (same Wi-Fi). The game picks the LAN
relay by itself — no settings, no query string. If devices can't connect, allow Node through the
host computer's firewall for that port.

## Details

- Serves `../dist` (or the folder you pass) over plain HTTP and the relay WebSocket on the same port.
  It adds `<meta name="loamline-relay">` to the HTML it serves; that marker is how the game knows to
  use the relay. `GET /relay-info` returns a small JSON status.
- Limits: 8 riders per room, 16 KB per message (larger ones are dropped), 60 messages/s per
  connection with a burst of 120 (a connection that keeps flooding is closed), 200 rooms, and per device 32 connections and 8 rooms. A
  connection silent for 15 s is closed and its peers told.
- Relay only (e.g. while running `vite`): start it without a built `dist`, then open the dev server
  with `?relay=ws://localhost:8787`.
- Other ways to choose a transport: `?net=local` (tabs of one browser), `?net=p2p` (WebRTC via
  public signalling, the default on the public site), `?relay=wss://host` or build-time
  `VITE_RELAY_URL=wss://host`.
- It listens on every network interface and only accepts browser pages it served itself.
- Protocol: see the header of `lan-host.mjs`.
