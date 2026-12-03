/**
 * Trail layout signatures (`Trail.signature()`), computed once per built world and remembered per
 * trail id for this visit. Ghosts and ghost links carry the signature of the layout they were
 * recorded on; a ghost is only shown on a trail with the same signature.
 * Signatures are only computed where the trail is already built, never to decode a link.
 */
interface SignedWorld {
  zoneId: string;
  trail: { signature(): string };
}

const byWorld = new WeakMap<object, string>();
const known = new Map<string, string>();

/** Signature of a built world's trail (memoised per world). */
export function trailSignature(world: SignedWorld): string {
  let sig = byWorld.get(world);
  if (sig === undefined) {
    try {
      sig = String(world.trail.signature());
    } catch {
      sig = '';
    }
    byWorld.set(world, sig);
  }
  if (sig) known.set(world.zoneId, sig);
  return sig;
}

/** Signature of a trail built earlier in this visit, if any. */
export function knownSignature(zoneId: string): string | undefined {
  return known.get(zoneId);
}
