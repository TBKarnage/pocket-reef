import type { FinDef, MagicFishDef, SpeciesDef } from './types';

/**
 * 21 Body Species across Tiers 1..7.
 * Every Tier 2..7 species has explicit parentCombinations reachable from Tier 1 starters.
 */
export const SPECIES_LIST: readonly SpeciesDef[] = [
  // Tier 1 (Starters: 0..3)
  {
    id: 0,
    key: 'oval',
    name: 'Canary',
    tier: 1,
    basePrice: 16,
    primaryColor: '#ffd54f',
    secondaryColor: '#ffb300',
    accentColor: '#fff8e1',
    parentCombinations: [],
  },
  {
    id: 1,
    key: 'round',
    name: 'Goldfish',
    tier: 1,
    basePrice: 18,
    primaryColor: '#ff8a3d',
    secondaryColor: '#e65100',
    accentColor: '#ffe0b2',
    parentCombinations: [],
  },
  {
    id: 2,
    key: 'slender',
    name: 'Guppy',
    tier: 1,
    basePrice: 17,
    primaryColor: '#4dd0e1',
    secondaryColor: '#0097a7',
    accentColor: '#e0f7fa',
    parentCombinations: [],
  },
  {
    id: 3,
    key: 'deep',
    name: 'Beta',
    tier: 1,
    basePrice: 20,
    primaryColor: '#7e57c2',
    secondaryColor: '#4527a0',
    accentColor: '#ede7f6',
    parentCombinations: [],
  },

  // Tier 2 (4..6)
  {
    id: 4,
    key: 'oval',
    name: 'Carp',
    tier: 2,
    basePrice: 32,
    primaryColor: '#ef6c00',
    secondaryColor: '#fff3e0',
    accentColor: '#d84315',
    parentCombinations: [
      [0, 1],
      [1, 2],
    ],
  },
  {
    id: 5,
    key: 'catfish',
    name: 'Catfish',
    tier: 2,
    basePrice: 34,
    primaryColor: '#78909c',
    secondaryColor: '#455a64',
    accentColor: '#cfd8dc',
    parentCombinations: [
      [1, 3],
      [0, 3],
    ],
  },
  {
    id: 6,
    key: 'leaf',
    name: 'Leaffish',
    tier: 2,
    basePrice: 36,
    primaryColor: '#66bb6a',
    secondaryColor: '#2e7d32',
    accentColor: '#c8e6c9',
    parentCombinations: [
      [0, 2],
      [2, 3],
    ],
  },

  // Tier 3 (7..9)
  {
    id: 7,
    key: 'stick',
    name: 'Stickfish',
    tier: 3,
    basePrice: 52,
    primaryColor: '#a1887f',
    secondaryColor: '#5d4037',
    accentColor: '#d7ccc8',
    parentCombinations: [
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: 8,
    key: 'arrow',
    name: 'Arrowfish',
    tier: 3,
    basePrice: 56,
    primaryColor: '#29b6f6',
    secondaryColor: '#0277bd',
    accentColor: '#e1f5fe',
    parentCombinations: [
      [4, 6],
      [2, 6],
    ],
  },
  {
    id: 9,
    key: 'sunfish',
    name: 'Sunfish',
    tier: 3,
    basePrice: 55,
    primaryColor: '#ffca28',
    secondaryColor: '#f57f17',
    accentColor: '#fffde7',
    parentCombinations: [
      [0, 4],
      [1, 6],
    ],
  },

  // Tier 4 (10..12)
  {
    id: 10,
    key: 'pike',
    name: 'Pike',
    tier: 4,
    basePrice: 82,
    primaryColor: '#81c784',
    secondaryColor: '#33691e',
    accentColor: '#f1f8e9',
    parentCombinations: [
      [7, 8],
      [5, 8],
    ],
  },
  {
    id: 11,
    key: 'shark',
    name: 'Shark',
    tier: 4,
    basePrice: 90,
    primaryColor: '#607d8b',
    secondaryColor: '#263238',
    accentColor: '#eceff1',
    parentCombinations: [
      [7, 9],
      [4, 8],
    ],
  },
  {
    id: 12,
    key: 'angel',
    name: 'Angelfish',
    tier: 4,
    basePrice: 86,
    primaryColor: '#f06292',
    secondaryColor: '#ad1457',
    accentColor: '#fce4ec',
    parentCombinations: [
      [8, 9],
      [6, 9],
    ],
  },

  // Tier 5 (13..15)
  {
    id: 13,
    key: 'snooper',
    name: 'Snooper',
    tier: 5,
    basePrice: 128,
    primaryColor: '#ba68c8',
    secondaryColor: '#6a1b9a',
    accentColor: '#f3e5f5',
    parentCombinations: [
      [10, 11],
      [10, 12],
    ],
  },
  {
    id: 14,
    key: 'fathead',
    name: 'Fathead',
    tier: 5,
    basePrice: 132,
    primaryColor: '#ff7043',
    secondaryColor: '#bf360c',
    accentColor: '#fbe9e7',
    parentCombinations: [
      [11, 12],
      [9, 11],
    ],
  },
  {
    id: 15,
    key: 'quicksilver',
    name: 'Quicksilver',
    tier: 5,
    basePrice: 140,
    primaryColor: '#cfd8dc',
    secondaryColor: '#546e7a',
    accentColor: '#ffffff',
    parentCombinations: [
      [8, 11],
      [10, 12],
    ],
  },

  // Tier 6 (16..18)
  {
    id: 16,
    key: 'manta',
    name: 'Manta',
    tier: 6,
    basePrice: 195,
    primaryColor: '#3949ab',
    secondaryColor: '#1a237e',
    accentColor: '#c5cae9',
    parentCombinations: [
      [13, 14],
      [14, 15],
    ],
  },
  {
    id: 17,
    key: 'spined',
    name: 'Spined',
    tier: 6,
    basePrice: 205,
    primaryColor: '#ec407a',
    secondaryColor: '#880e4f',
    accentColor: '#f8bbd0',
    parentCombinations: [
      [13, 15],
      [11, 14],
    ],
  },
  {
    id: 18,
    key: 'comet',
    name: 'Comet',
    tier: 6,
    basePrice: 215,
    primaryColor: '#ff5252',
    secondaryColor: '#b71c1c',
    accentColor: '#fff176',
    parentCombinations: [
      [14, 15],
      [12, 15],
    ],
  },

  // Tier 7 (19..20)
  {
    id: 19,
    key: 'flash',
    name: 'Flash',
    tier: 7,
    basePrice: 310,
    primaryColor: '#00e5ff',
    secondaryColor: '#006064',
    accentColor: '#ffff8d',
    parentCombinations: [
      [16, 17],
      [16, 18],
    ],
  },
  {
    id: 20,
    key: 'fabled',
    name: 'Fabled',
    tier: 7,
    basePrice: 360,
    primaryColor: '#ffd740',
    secondaryColor: '#8e24aa',
    accentColor: '#ffffff',
    parentCombinations: [
      [17, 18],
      [16, 19],
    ],
  },
] as const;

/**
 * 21 Fin Types across Tiers 1..7.
 * Every Tier 2..7 fin has explicit parentCombinations reachable from Tier 1 starters.
 */
export const FINS_LIST: readonly FinDef[] = [
  // Tier 1 (Starters: 0..3)
  {
    id: 0,
    key: 'common',
    name: 'Common',
    tier: 1,
    basePrice: 12,
    finColor: '#90caf9',
    patternColor: '#e3f2fd',
    parentCombinations: [],
  },
  {
    id: 1,
    key: 'spot',
    name: 'Spot',
    tier: 1,
    basePrice: 14,
    finColor: '#ffcc80',
    patternColor: '#5d4037',
    parentCombinations: [],
  },
  {
    id: 2,
    key: 'tiger',
    name: 'Tiger',
    tier: 1,
    basePrice: 15,
    finColor: '#ffb74d',
    patternColor: '#263238',
    parentCombinations: [],
  },
  {
    id: 3,
    key: 'striped',
    name: 'Striped',
    tier: 1,
    basePrice: 16,
    finColor: '#80deea',
    patternColor: '#004d40',
    parentCombinations: [],
  },

  // Tier 2 (4..6)
  {
    id: 4,
    key: 'greenfin',
    name: 'Greenfin',
    tier: 2,
    basePrice: 28,
    finColor: '#43a047',
    patternColor: '#a5d6a7',
    parentCombinations: [
      [0, 1],
      [0, 3],
    ],
  },
  {
    id: 5,
    key: 'wasp',
    name: 'Wasp',
    tier: 2,
    basePrice: 30,
    finColor: '#fdd835',
    patternColor: '#212121',
    parentCombinations: [
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: 6,
    key: 'speckled',
    name: 'Speckled',
    tier: 2,
    basePrice: 32,
    finColor: '#26a69a',
    patternColor: '#e0f2f1',
    parentCombinations: [
      [1, 3],
      [0, 2],
    ],
  },

  // Tier 3 (7..9)
  {
    id: 7,
    key: 'razor',
    name: 'Razor',
    tier: 3,
    basePrice: 48,
    finColor: '#b0bec5',
    patternColor: '#37474f',
    parentCombinations: [
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: 8,
    key: 'silky',
    name: 'Silky',
    tier: 3,
    basePrice: 52,
    finColor: '#ce93d8',
    patternColor: '#f3e5f5',
    parentCombinations: [
      [4, 6],
      [3, 6],
    ],
  },
  {
    id: 9,
    key: 'sailfin',
    name: 'Sailfin',
    tier: 3,
    basePrice: 50,
    finColor: '#29b6f6',
    patternColor: '#01579b',
    parentCombinations: [
      [0, 4],
      [2, 5],
    ],
  },

  // Tier 4 (10..12)
  {
    id: 10,
    key: 'ribbon',
    name: 'Ribbon',
    tier: 4,
    basePrice: 74,
    finColor: '#ff80ab',
    patternColor: '#fce4ec',
    parentCombinations: [
      [7, 8],
      [8, 9],
    ],
  },
  {
    id: 11,
    key: 'fan',
    name: 'Fan',
    tier: 4,
    basePrice: 78,
    finColor: '#4dd0e1',
    patternColor: '#b2ebf2',
    parentCombinations: [
      [7, 9],
      [6, 8],
    ],
  },
  {
    id: 12,
    key: 'twin',
    name: 'Twin',
    tier: 4,
    basePrice: 82,
    finColor: '#ffab40',
    patternColor: '#fff3e0',
    parentCombinations: [
      [8, 9],
      [5, 7],
    ],
  },

  // Tier 5 (13..15)
  {
    id: 13,
    key: 'crimson',
    name: 'Crimson',
    tier: 5,
    basePrice: 120,
    finColor: '#e53935',
    patternColor: '#ff8a80',
    parentCombinations: [
      [10, 11],
      [10, 12],
    ],
  },
  {
    id: 14,
    key: 'flag',
    name: 'Flag',
    tier: 5,
    basePrice: 125,
    finColor: '#1e88e5',
    patternColor: '#ffeb3b',
    parentCombinations: [
      [11, 12],
      [9, 11],
    ],
  },
  {
    id: 15,
    key: 'plumetail',
    name: 'Plumetail',
    tier: 5,
    basePrice: 130,
    finColor: '#ab47bc',
    patternColor: '#ffe082',
    parentCombinations: [
      [10, 12],
      [8, 12],
    ],
  },

  // Tier 6 (16..18)
  {
    id: 16,
    key: 'golden',
    name: 'Golden',
    tier: 6,
    basePrice: 185,
    finColor: '#ffd700',
    patternColor: '#fff8e1',
    parentCombinations: [
      [13, 14],
      [14, 15],
    ],
  },
  {
    id: 17,
    key: 'diamond',
    name: 'Diamond',
    tier: 6,
    basePrice: 195,
    finColor: '#80d8ff',
    patternColor: '#ffffff',
    parentCombinations: [
      [13, 15],
      [11, 15],
    ],
  },
  {
    id: 18,
    key: 'crown',
    name: 'Crown',
    tier: 6,
    basePrice: 200,
    finColor: '#ff6f00',
    patternColor: '#ffd54f',
    parentCombinations: [
      [14, 15],
      [13, 14],
    ],
  },

  // Tier 7 (19..20)
  {
    id: 19,
    key: 'rainbow',
    name: 'Rainbow',
    tier: 7,
    basePrice: 295,
    finColor: '#ff4081',
    patternColor: '#00e5ff',
    parentCombinations: [
      [16, 17],
      [16, 18],
    ],
  },
  {
    id: 20,
    key: 'imperial',
    name: 'Imperial',
    tier: 7,
    basePrice: 345,
    finColor: '#ffd740',
    patternColor: '#ea80fc',
    parentCombinations: [
      [17, 18],
      [16, 19],
    ],
  },
] as const;

export const MAGIC_FISH_LIST: readonly MagicFishDef[] = [
  {
    id: 'fertility',
    title: 'Magic Fish of Fertility',
    finId: 4, // Greenfin
    speciesId: 0, // Canary
    auraColor: '#69f0ae',
    buffDescription: 'Spawns 4–5 fry per pregnancy & cuts breeding cooldown in half.',
    hint: 'Cross Tier 1 fins (Common + Spot or Striped) onto a Canary body.',
  },
  {
    id: 'sustenance',
    title: 'Magic Fish of Sustenance',
    finId: 6, // Speckled
    speciesId: 6, // Leaffish
    auraColor: '#80cbc4',
    buffDescription: 'Cuts fish hunger rate by 55% across every tank.',
    hint: 'Combine Speckled fins (Spot + Striped) with a Leaffish (Canary + Guppy).',
  },
  {
    id: 'curing',
    title: 'Magic Fish of Curing',
    finId: 13, // Crimson
    speciesId: 18, // Comet
    auraColor: '#ff5252',
    buffDescription: 'Slowly regenerates health for all fish & prevents Ich outbreaks.',
    hint: 'Requires Tier 5 Crimson fins paired with a Tier 6 Comet body.',
  },
  {
    id: 'health',
    title: 'Magic Fish of Health',
    finId: 16, // Golden
    speciesId: 2, // Guppy
    auraColor: '#ffd740',
    buffDescription: 'Eliminates contagious Fungal infections & extends fish lifespan.',
    hint: 'Breed Tier 6 Golden fins back onto a humble Guppy.',
  },
  {
    id: 'growth',
    title: 'Magic Fish of Growth',
    finId: 19, // Rainbow
    speciesId: 8, // Arrowfish
    auraColor: '#e040fb',
    buffDescription: 'Accelerates baby fry maturation speed by +55%.',
    hint: 'Combine Tier 7 Rainbow fins with a swift Tier 3 Arrowfish.',
  },
  {
    id: 'mutations',
    title: 'Magic Fish of Mutations',
    finId: 17, // Diamond
    speciesId: 3, // Beta
    auraColor: '#40c4ff',
    buffDescription: 'Boosts higher-tier mutation probability during breeding.',
    hint: 'Pair sparkling Tier 6 Diamond fins with a Tier 1 Beta.',
  },
  {
    id: 'ultimate',
    title: 'The Ultimate Magic Fish',
    finId: 20, // Imperial
    speciesId: 20, // Fabled
    auraColor: '#ffe57f',
    buffDescription: 'Grants passive ambient income & maximizes customer price tolerance.',
    hint: 'Unite the pinnacle Tier 7 Imperial fin with the Tier 7 Fabled species.',
  },
];

export function getSpecies(id: number): SpeciesDef {
  return SPECIES_LIST[Math.max(0, Math.min(SPECIES_LIST.length - 1, id))];
}

export function getFin(id: number): FinDef {
  return FINS_LIST[Math.max(0, Math.min(FINS_LIST.length - 1, id))];
}

export function getComboKey(finId: number, speciesId: number): string {
  return `${finId}:${speciesId}`;
}

export function getFishFullName(finId: number, speciesId: number): string {
  return `${getFin(finId).name} ${getSpecies(speciesId).name}`;
}

export function getFishTier(finId: number, speciesId: number): number {
  return Math.max(getFin(finId).tier, getSpecies(speciesId).tier);
}

export function getMagicFishForCombo(finId: number, speciesId: number): MagicFishDef | undefined {
  return MAGIC_FISH_LIST.find((m) => m.finId === finId && m.speciesId === speciesId);
}
