import { BikeSpec, BikeUpgrades, LiveryConfig } from '../types';

/**
 * The bikes, in physical terms (see the speed model at the top of src/physics/BikePhysics.ts):
 *   maxSpeed    m/s the bike coasts up to on a smooth 15 % dirt straight (sets its air drag). Speed
 *               comes from the hill: nothing pedals to this.
 *   pedalPower  m/s^2 off the line. spinOut: m/s where pedalling has faded to nothing.
 *   brakePower  m/s^2 at full lever on perfect ground; tyres and balance usually give out first.
 *   grip        tyre grip (friction on dirt is 0.71 * grip^0.6: 0.75 for the hardtail, 0.88 for the downhill bike).
 *   stability   how calm the bike stays when it is rough, steep or landing hard.
 */
export const BIKES: BikeSpec[] = [
  {
    id: 'camber_ht',
    name: 'Sprout',
    category: 'Trail hardtail',
    description: 'The bike everyone starts on. No rear shock, nothing to hide behind: light, lively, and honest about your line choice.',
    cost: 0,
    fullSuspension: false,
    dualCrown: false,
    wheelRadius: 0.365,
    wheelbase: 1.19,
    forkTravel: 0.13,
    shockTravel: 0,
    maxSpeed: 14.3,
    pedalPower: 3.5,
    spinOut: 8.6,
    brakePower: 8.6,
    hopPower: 8.2,
    agility: 1.18,
    grip: 1.1,
    stability: 1.12,
    defaultLivery: {
      primaryColor: '#e9e4d6',
      accentColor: '#e8552d',
      forkColor: '#1b1d21',
      rimColor: '#2a2d33',
      pattern: 'solid',
    },
  },
  {
    id: 'timber_150',
    name: 'Tallgrass 140',
    category: 'Trail full-suspension',
    description: 'A do-everything 140 mm trail bike. Calmer over roots and rocks, more forgiving when a landing goes a bit wrong.',
    cost: 900,
    fullSuspension: true,
    dualCrown: false,
    wheelRadius: 0.37,
    wheelbase: 1.23,
    forkTravel: 0.15,
    shockTravel: 0.14,
    maxSpeed: 14.6,
    pedalPower: 3.3,
    spinOut: 8.6,
    brakePower: 9.0,
    hopPower: 7.9,
    agility: 1.16,
    grip: 1.22,
    stability: 1.28,
    defaultLivery: {
      primaryColor: '#2f6b4f',
      accentColor: '#f2c94c',
      forkColor: '#181a1f',
      rimColor: '#2a2d33',
      pattern: 'stripes',
    },
  },
  {
    id: 'kicker_dj',
    name: 'Popcorn',
    category: 'Dirt jumper',
    description: 'Small, stiff and twitchy. Hops like it is spring-loaded, flips and spins fastest of all — and punishes sloppy landings.',
    cost: 1600,
    fullSuspension: false,
    dualCrown: false,
    wheelRadius: 0.335,
    wheelbase: 1.08,
    forkTravel: 0.1,
    shockTravel: 0,
    maxSpeed: 13.9,
    pedalPower: 3.8,
    spinOut: 7.6,
    brakePower: 8.2,
    hopPower: 9.4,
    agility: 1.42,
    grip: 1.08,
    stability: 1.04,
    defaultLivery: {
      primaryColor: '#3a2f8f',
      accentColor: '#ffd23c',
      forkColor: '#f4f1ea',
      rimColor: '#ffd23c',
      pattern: 'splatter',
    },
  },
  {
    id: 'enduro_170',
    name: 'Scree 170',
    category: 'Enduro',
    description: 'Long, slack and planted. Carries speed through rock gardens and shrugs off drops that would fold a trail bike.',
    cost: 2800,
    fullSuspension: true,
    dualCrown: false,
    wheelRadius: 0.372,
    wheelbase: 1.27,
    forkTravel: 0.17,
    shockTravel: 0.17,
    maxSpeed: 15.2,
    pedalPower: 3.1,
    spinOut: 8.8,
    brakePower: 9.6,
    hopPower: 7.8,
    agility: 1.1,
    grip: 1.32,
    stability: 1.42,
    defaultLivery: {
      primaryColor: '#c2452d',
      accentColor: '#f4f1ea',
      forkColor: '#1b1d21',
      rimColor: '#1b1d21',
      pattern: 'racing',
    },
  },
  {
    id: 'ridge_dh200',
    name: 'Anvil',
    category: 'Downhill',
    description: 'Dual-crown fork, 200 mm of travel, and no interest in going uphill. The fastest thing down First Light.',
    cost: 4500,
    fullSuspension: true,
    dualCrown: true,
    wheelRadius: 0.375,
    wheelbase: 1.3,
    forkTravel: 0.2,
    shockTravel: 0.2,
    maxSpeed: 16.0,
    pedalPower: 2.9,
    spinOut: 9.0,
    brakePower: 10.2,
    hopPower: 7.6,
    agility: 1.04,
    grip: 1.42,
    stability: 1.58,
    defaultLivery: {
      primaryColor: '#1d2228',
      accentColor: '#7bd66a',
      forkColor: '#111418',
      rimColor: '#7bd66a',
      pattern: 'racing',
    },
  },
];

export const UPGRADE_COSTS: Record<number, number> = {
  2: 300,
  3: 700,
};

export const LIVERY_PRESETS: { name: string; livery: LiveryConfig }[] = [
  { name: 'Oat', livery: { primaryColor: '#e9e4d6', accentColor: '#e8552d', forkColor: '#1b1d21', rimColor: '#2a2d33', pattern: 'solid' } },
  { name: 'Night Shift', livery: { primaryColor: '#181d22', accentColor: '#7bd66a', forkColor: '#111418', rimColor: '#7bd66a', pattern: 'racing' } },
  { name: 'Moss', livery: { primaryColor: '#2f6b4f', accentColor: '#f2c94c', forkColor: '#1b2024', rimColor: '#2a2d33', pattern: 'camo' } },
  { name: 'Hazard', livery: { primaryColor: '#f2b233', accentColor: '#111827', forkColor: '#1f2937', rimColor: '#f2b233', pattern: 'stripes' } },
  { name: 'Brick', livery: { primaryColor: '#c2452d', accentColor: '#f4f1ea', forkColor: '#1b1d21', rimColor: '#1b1d21', pattern: 'racing' } },
  { name: 'Glacier', livery: { primaryColor: '#3d8fc4', accentColor: '#e8f4fb', forkColor: '#0f172a', rimColor: '#e8f4fb', pattern: 'splatter' } },
];

export function getBikeById(id: string): BikeSpec {
  return BIKES.find((b) => b.id === id) ?? BIKES[0];
}

export function getEffectiveBikeSpec(spec: BikeSpec, upgrades: BikeUpgrades): BikeSpec {
  const forkMult = 1 + (upgrades.fork - 1) * 0.14;
  const shockMult = 1 + (upgrades.shock - 1) * 0.14;
  const tireMult = 1 + (upgrades.tires - 1) * 0.12;
  const brakeMult = 1 + (upgrades.brakes - 1) * 0.15;

  return {
    ...spec,
    forkTravel: spec.forkTravel * (1 + (upgrades.fork - 1) * 0.08),
    shockTravel: spec.fullSuspension ? spec.shockTravel * (1 + (upgrades.shock - 1) * 0.08) : 0,
    // Faster-rolling tyres and a calmer rear end: a little more rolling speed, not a different bike.
    maxSpeed: spec.maxSpeed * (1 + (upgrades.tires - 1) * 0.02 + (upgrades.shock - 1) * 0.01),
    pedalPower: spec.pedalPower * (1 + (upgrades.tires - 1) * 0.06),
    brakePower: spec.brakePower * brakeMult,
    hopPower: spec.hopPower * (1 + (upgrades.fork - 1) * 0.065),
    agility: spec.agility * (1 + (upgrades.fork - 1) * 0.04),
    grip: spec.grip * tireMult,
    stability: spec.stability * (0.5 * forkMult + 0.5 * shockMult),
  };
}
