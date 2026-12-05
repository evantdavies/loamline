/**
 * The world-board verifier as the server uses it: the only module the relay imports, bundled by
 * tools/verify/build-server-bundle.mjs into relay/dist/verifier.mjs (Node ESM, three.js included,
 * no DOM; RULES_HASH baked in).
 *
 *   verifyRun(bytes, { nowMs?, worldCache? }) -> VerifyResult    re-run and time a proof (never throws)
 *   RULES_HASH, BOARD_SEASON, boardKey(zoneId, sig, cond, level)
 *   encodeRun(ghostWithNameLiveryDate) -> Promise<string>          a ghost-link code for the board ghost
 *   sanitizeName(raw), nameAllowed(name)                            rider names
 *   new WorldCache(max = 2)                                         built worlds, reused between verifications
 * Importing it installs src/verify/detmath.ts (deterministic Math.sin, cos, ... for the process).
 * Extras: trailBoardReason, isBoardLevel, BOARD_LEVELS, PROOF_VERSION, decodeProof, DRIFT_TOLERANCE.
 */
// First: the same Math as the game's (src/verify/detmath.ts), before anything else is evaluated.
// (It replaces Math's transcendental functions in the whole process; they give the same values to
// within an ulp or two.)
import './detmath';

export { verifyRun, DRIFT_TOLERANCE, type VerifyResult, type VerifyOptions, type VerifyCode } from './verify';
export { RULES_HASH, BOARD_SEASON, BOARD_LEVELS, boardKey, trailBoardReason, isBoardLevel, type BoardLevel } from './rules';
export { encodeRun, type SharedRun } from '../share/codec';
export { sanitizeName, nameAllowed } from './names';
export { WorldCache } from './worldCache';
export { PROOF_VERSION, decodeProof } from './proof';
