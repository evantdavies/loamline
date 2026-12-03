/**
 * Ghost links in the address bar: `…/#g=<code>`. The code lives in the fragment so it is never
 * sent to a web server. Precedence when a URL carries several things: a multiplayer `?room=`
 * invite wins, then a ghost, then a `?trail=`.
 */

/** The address as the page was opened, captured before anything rewrites it. */
const INITIAL = (() => {
  try {
    return { search: window.location.search, hash: window.location.hash };
  } catch {
    return { search: '', hash: '' };
  }
})();

/** The ghost code in a fragment such as `#g=AbC…`, or null. */
export function ghostCodeFromHash(hash: string): string | null {
  if (!hash || hash.length < 4) return null;
  try {
    const v = new URLSearchParams(hash.replace(/^#/, '')).get('g');
    return v ? v.trim() : null;
  } catch {
    return null;
  }
}

/** True when the page was opened with a ghost link (other start-up link handlers should defer). */
export function ghostLinkPresent(): boolean {
  return ghostCodeFromHash(INITIAL.hash) !== null && !roomInvitePresent();
}

/** True when the page was opened with a multiplayer invite, which outranks a ghost. */
export function roomInvitePresent(): boolean {
  try {
    return new URLSearchParams(INITIAL.search).has('room');
  } catch {
    return false;
  }
}

export function initialGhostCode(): string | null {
  return ghostCodeFromHash(INITIAL.hash);
}

/** Remove the ghost from the address bar (and a `?trail=`, which the ghost outranks). */
export function stripGhostFromUrl(alsoTrail: boolean): void {
  try {
    const url = new URL(window.location.href);
    url.hash = '';
    if (alsoTrail) url.searchParams.delete('trail');
    window.history.replaceState(window.history.state, '', url.pathname + url.search);
  } catch {
    // an address we cannot rewrite is harmless
  }
}

/** The link to send: this page, no query, the run in the fragment. */
export function ghostUrl(code: string): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#g=${code}`;
}
