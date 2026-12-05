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
  public signalling, the public site's fallback), `?relay=wss://host` or build-time
  `VITE_RELAY_URL=wss://host` (set in `.env.production` to the online server below).
- It listens on every network interface and only accepts browser pages it served itself.
- The relay forwards the game's messages without reading them, so game modes, spectating and
  reactions need nothing from it. The biggest message is the room snapshot: about 3 KB with eight
  riders on a generated trail (its id can be up to 900 characters), well under the 16 KB limit.
  Spectators send nothing but a heartbeat, so watching costs the racers nothing.
- Every device must run the same build. A page from an older build is refused politely ("reload to
  get the latest version"): rebuild and restart the host after updating, then reload every device.
- Protocol: see the header of `lan-host.mjs`.

## Online server

The public site uses the same relay, hosted as the Render web service `loamline-relay`
(`wss://loamline-relay.onrender.com`, Starter plan, Oregon). `.env.production` points production
builds at it; before a room is made or joined the game checks `GET /relay-info` (5 s limit) and uses
peer-to-peer instead if it doesn't answer.

- **Service:** build `npm ci --include=dev --no-audit --no-fund`, start `node relay/lan-host.mjs`
  (no `dist` there, so relay only), health check `/relay-info`. **One instance only:** rooms live in
  the process's memory, so two instances would split them.
- **Environment:**
  - `RELAY_ORIGINS=https://evantdavies.github.io,http://localhost,http://127.0.0.1`: the live site,
    plus local builds for testing (`vite preview` with the production build uses it too).
  - `TRUST_PROXY=1`: on Render a WebSocket upgrade reaches the relay with the player's address last
    in `X-Forwarded-For`. (Plain HTTP requests show two hops; the caps only look at upgrades.) To find
    the value on another host, set `RELAY_SHOW_FORWARDING=1` and read the `via` field of the
    welcome frame.
  - `NODE_VERSION=22`.
- **Updating:** Render reads the public repo by URL, so a push does not redeploy it. After changing
  anything under `relay/`, use **Manual Deploy → Deploy latest commit** in the Render dashboard (or
  the API). Riders in a room reconnect by themselves within a few seconds.
- **Proxies drop close codes.** Render's proxy delivers a refusal's close as 1005 with no reason, so
  every refusal also sends `{"t":"error","reason","code"}` first, and the client treats an error
  frame with a 40xx code as final.
- **Moving it:** run `node relay/lan-host.mjs` on any host with WebSockets and https, set the env
  above, and change `VITE_RELAY_URL` in `.env.production`. Deleting the service is safe: the site
  falls back to peer-to-peer.
