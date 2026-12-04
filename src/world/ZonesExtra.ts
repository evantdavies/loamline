import type { ZoneId } from '../types';
import type { Trail } from './Trail';

/** Additional trail scripts, merged into ZONE_DESIGNS at load. Same shape as the entries in Zones.ts. */
export const EXTRA_ZONE_DESIGNS: Partial<Record<ZoneId, { theme: string; seed: number; build: () => Trail }>> = {
};
