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

## World boards

The same process can serve the world leaderboards: one board per trail (at its own conditions) and
rider level, where every time is the server's own. The game sends a *proof* of the run (the input on
every physics step plus a physics snapshot every 2 s); a worker thread rebuilds the trail, re-runs
the physics from those inputs and checks each snapshot, and the board stores the server's time and a
ghost made from the server's re-run. The boards are off unless `LEADERBOARD_DB` is set, so the LAN
host is unchanged (`/api/lb/*` answers 404).

```sh
node tools/verify/build-server-bundle.mjs && LEADERBOARD_DB=/tmp/x.sqlite node relay/lan-host.mjs dist
```

The first command writes `relay/dist/verifier.mjs` (the game's physics, world builder and proof
checker for Node, stamped with the build's rules hash). The server only checks proofs from a build
with the same rules hash, so the site and the server are always deployed from the same commit.
Startup prints `World boards on: <db>, rules <hash>, season <n>, ...`; if the boards can't start
(no bundle, Node too old, unwritable path) it prints `World boards OFF` and the relay runs on.

- **Code:** `leaderboard.mjs` (HTTP API, CORS, rate limits), `leaderboard-store.mjs` (SQLite),
  `leaderboard-queue.mjs` and `leaderboard-worker.mjs` (the checker thread).
- **Storage:** `node:sqlite` (built into Node 22.13 and later; Node 22 prints an
  "experimental" warning once, which is harmless), WAL mode, one file. One row per player per board
  holding their best time and its ghost. SIGTERM closes it cleanly.
- **Checking:** one proof at a time in a worker thread, so the relay never waits on physics (its
  pings stay under 10 ms while a proof is checked). The verifier bundle is only ever loaded in that
  thread: it replaces `Math`'s sine, cosine and so on with its own deterministic versions where it
  is loaded. The worker keeps a cache of built trails. At most 16 proofs queued or running (more
  get `busy`). Each has a time limit (20 s, doubled under a half-CPU container quota) and the
  worker a heap limit; a proof that hits either, throws, or crashes the worker gets a fresh worker
  and `busy` the first time, `invalid` if the same proof does it again.
- **Cost, measured on the dev machine** (one fast core): a 70-140 s run checks in 1.5-3.3 s when
  its trail has to be built and 0.3-0.4 s when the trail is cached (about 25 a minute cold, 150
  warm); a 27-minute proof, near the limit, in 1.8 s / 0.8 s. Proofs are 17-35 KB. Memory: the
  relay alone is 61 MB; with the boards on, 85 MB idle, 180-260 MB with one or two trails cached,
  and up to about 430 MB while proofs keep switching between all ten trails (freed memory stays
  with the allocator), or 350 MB with the Render settings below.
- **Tests:** `npm run test:leaderboard` (the service against a stub verifier, then real recorded
  proofs against the real bundle).

### Environment

| Variable | Meaning |
| --- | --- |
| `LEADERBOARD_DB` | Path of the SQLite file. Turns the boards on. The file and its folder are created if missing. |
| `LB_ADMIN_TOKEN` | Turns the admin endpoints on. Use a long random string (`openssl rand -hex 24`). |
| `TRUST_PROXY_HTTP` | Proxy hops in front of plain HTTP requests, for the per-device rate limits (default: `TRUST_PROXY`). On Render it is `2`: HTTP requests carry one more hop than WebSocket upgrades. |
| `LB_VERIFIER` | The verifier bundle (default `relay/dist/verifier.mjs`). Tests point it at a stub. |
| `LB_VERIFY_TIMEOUT_MS` | Time limit per proof (default 20000, × 2 under a half-CPU container quota). |
| `LB_WORLD_CACHE` | Built trails the checker keeps (default 2, or 1 when the container's memory limit is under 1.5 GB). |
| `LB_WORKER_HEAP_MB` | JS heap limit of the checker thread (default 256; a trail build needs about 150). |

The startup line shows the values in use (`... 40 s per proof, 1 trail cached ...`).

`RELAY_ORIGINS` also decides which pages may call the API (plus pages from this machine), and
`RELAY_SHOW_FORWARDING=1` adds `forwardedFor` and `countedAs` to `/api/lb/info`, to find
`TRUST_PROXY_HTTP` on a new host: `countedAs` must be your own address.

### API

All answers are JSON. Errors are `{ "ok": false, "code", "reason" }`, where `reason` can be shown to
players. Codes: `rules` (409, the game build doesn't match the server: keep the run and retry after
updating), `busy` (503, retry later; has `retry-after`), `rate` (429, has `retry-after`), `invalid`
(422, failed the check: drop it), `ineligible` (422), `name` (422, name refused), `bad` (400, or 404
and 405 for unknown routes and methods; also an upload over 2 MB), `missing` (404, no such
entry or ghost), `auth` (401, admin token wrong).

```sh
B=https://loamline-relay.onrender.com
curl $B/api/lb/info
# {"ok":true,"rules":"3f9c0a1b2c3d4e5f","season":1,"accepting":true}

curl -X POST $B/api/lb/submit --data-binary @run.proof \
  -H 'content-type: application/octet-stream' \
  -H 'x-lb-player: 0f3c...32 lowercase hex...' -H 'x-lb-name: Dusty%20Pete' \
  -H 'x-lb-livery: d23c2cf4c430202020c0c0c003'   # optional: 4 x RGB + pattern byte
# {"ok":true,"board":"1|honey_run|1ilkkf0|100000|normal","timeCs":8342,"rank":3,"total":41,
#  "personalBest":true,"previousCs":8790,"entryId":"9be1c0d2a4f35e17"}

curl "$B/api/lb/board?zone=honey_run&sig=1ilkkf0&cond=100000&level=normal&n=20&player=0f3c..."
# {"ok":true,"board":"...","total":41,"entries":[{"rank":1,"id":"...","name":"Mo","timeCs":8011,
#  "bikeId":"enduro_170","day":"2026-12-05"},...],"you":{"rank":3,"id":"...","timeCs":8342}}

curl "$B/api/lb/records?level=normal"
# {"ok":true,"records":[{"zone":"honey_run","sig":"1ilkkf0","cond":"100000","timeCs":8011,
#  "name":"Mo","id":"..."},...]}

curl $B/api/lb/ghost/9be1c0d2a4f35e17
# {"ok":true,"code":"<ghost-link code, as in #g=...>"}
```

- **Submit** keeps one entry per player per board: a run replaces it only when faster, and the
  name is updated on every accepted run. `rank` and `total` are for the player's best entry. Ranks
  count faster entries; a tie goes to the entry set earlier.
- **Board:** `n` is 1 to 100 (default 20). `player` (or the `x-lb-player` header) adds that
  player's own `you` row. `day` is the UTC date the time was set.
- **Records:** the best entry of every board of the current season at that level: built-in trails,
  plus trails of the day from yesterday on (UTC). Cached for 30 s, refreshed at once by a new best.
- **Ghost:** a normal ghost-link code (`encodeRun`) made from the server's re-run, with the name,
  livery and date given at submit.
- **Limits per device:** 20 submits per 10 minutes and 120 other requests per minute (IPv6 counted
  per /64). Proof at most 2 MB, read as a stream and cut off past that.
- **CORS:** the pages `RELAY_ORIGINS` lists and pages from this machine; preflight allows
  `content-type`, `authorization` and the `x-lb-*` headers. Pages from any other site get 403
  before any work is done. Scripts (no `Origin`) may call it.
- **Admin** (only with `LB_ADMIN_TOKEN`; otherwise 404):
  ```sh
  curl -H "authorization: Bearer $LB_ADMIN_TOKEN" "$B/api/lb/admin/recent?n=50"
  # newest entries: id, board, zone, level, name, timeCs, bikeId, at, player (first 12 hex of the hash)
  curl -X DELETE -H "authorization: Bearer $LB_ADMIN_TOKEN" $B/api/lb/entry/9be1c0d2a4f35e17
  ```
  A deleted player can post again.

### Privacy

- A player is a random id the game makes (32 hex characters, kept in the browser) plus the rider
  name they chose. The server stores only the sha-256 of the id, never the id itself.
- Stored per entry: board, name, time, bike, livery, the date and time it was set, and the ghost.
  Nothing else: no IP addresses, user agents, or request logs.
- The rate limits key on the caller's address in memory only, and drop it once that caller's
  allowance is full again (within 10 minutes). Addresses are never logged; the log lines name the
  trail, level, time and rank.
- The admin view shows only the first 12 hex characters of the player hash, enough to spot one
  player across entries.

### On Render

- **Disk:** add a persistent disk to `loamline-relay` (1 GB is plenty), mounted at e.g.
  `/var/data`. A service with a disk restarts in place on deploy (a few seconds offline; riders in a
  room reconnect by themselves).
- **Build command:** `npm ci --include=dev --no-audit --no-fund && node tools/verify/build-server-bundle.mjs`.
  The bundle is built from `src/`, so if the service's build filter is used, it needs `src/**` and
  `tools/verify/**` besides `relay/**` and the package files.
- **Environment** (besides the relay's):
  - `LEADERBOARD_DB=/var/data/boards.sqlite`
  - `LB_ADMIN_TOKEN=<long random string>` (keep it out of the repo)
  - `TRUST_PROXY_HTTP=2`, then check it once: set `RELAY_SHOW_FORWARDING=1`, open
    `/api/lb/info` and confirm `countedAs` is your own address; remove it again. With the wrong
    value every player shares one rate limit.
  - `LB_WORLD_CACHE=1` and `LB_VERIFY_TIMEOUT_MS=40000` (the defaults pick these by themselves
    when the container shows its limits; setting them makes sure).
  - `MALLOC_ARENA_MAX=2` and `MALLOC_MMAP_THRESHOLD_=131072`: they make the C allocator hand
    freed trail memory back; with `LB_WORLD_CACHE=1` they took the peak from about 430 to 350 MB
    here.
  - `NODE_VERSION=22` works (22.13 or later); `24` also works and has no SQLite warning.
- **Check after deploying:** the log shows `World boards on: ..., rules <hash>, ...`, and
  `/api/lb/info` gives the same `rules` as the site's build. Watch the service's memory graph the
  first days; it should stay under about 380 MB of the 512.
- **Deploy order:** the site and the server must carry the same rules hash, so deploy both from the
  same commit. Until both are live a mismatched game gets `rules` and keeps its runs to post later.
