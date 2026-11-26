import {
  FINS_LIST,
  SPECIES_LIST,
  getComboKey,
  getFin,
  getMagicFishForCombo,
  getSpecies,
} from './geneticsData';
import type { Fish, GameState, LifeStage } from './types';

export type RngFn = () => number;

export function getLifeStage(age: number): LifeStage {
  if (age < 20) return 'fry';
  if (age < 70) return 'adult';
  return 'elderly';
}

export function getAgeScale(age: number): number {
  if (age < 20) {
    return 0.42 + (age / 20) * 0.34;
  }
  if (age < 70) {
    return 0.76 + Math.min(1, (age - 20) / 30) * 0.24;
  }
  return 1.0;
}

export function hasMagicBuff(state: GameState, buffId: GameState['discoveredMagicFish'][number]): boolean {
  // Permanent upon discovery (Kid-Friendly Fast Mode) AND clearly shown in Trophy Case
  return state.discoveredMagicFish.includes(buffId);
}

function findMatchingRecipe(
  list: ReadonlyArray<{ id: number; tier: number; parentCombinations: Array<[number, number]> }>,
  alleleA: number,
  alleleB: number,
): number[] {
  const matches: number[] = [];
  for (const item of list) {
    for (const [p1, p2] of item.parentCombinations) {
      if ((p1 === alleleA && p2 === alleleB) || (p1 === alleleB && p2 === alleleA)) {
        matches.push(item.id);
        break;
      }
    }
  }
  return matches;
}

function resolveAxisTrait(
  list: ReadonlyArray<{ id: number; tier: number; parentCombinations: Array<[number, number]> }>,
  pAVisible: number,
  pAHidden: number,
  pBVisible: number,
  pBHidden: number,
  mutationBonus: number,
  rng: RngFn,
): { visible: number; hidden: number } {
  const fromA = rng() < 0.62 ? pAVisible : pAHidden;
  const fromB = rng() < 0.62 ? pBVisible : pBHidden;

  // 1. Check explicit breeding tree combinations across selected alleles (or visible parents)
  const directMatches = findMatchingRecipe(list, fromA, fromB);
  const visibleMatches =
    directMatches.length > 0 ? directMatches : findMatchingRecipe(list, pAVisible, pBVisible);

  const recipeChance = Math.min(0.88, 0.52 + mutationBonus);
  if (visibleMatches.length > 0 && rng() < recipeChance) {
    const mutatedId = visibleMatches[Math.floor(rng() * visibleMatches.length)];
    const hiddenId = rng() < 0.5 ? fromA : fromB;
    return { visible: mutatedId, hidden: hiddenId };
  }

  // 2. Adjacent-tier spontaneous stepping when crossing two distinct same/adjacent-tier traits
  if (fromA !== fromB) {
    const tierA = list[fromA]?.tier ?? 1;
    const tierB = list[fromB]?.tier ?? 1;
    if (Math.abs(tierA - tierB) <= 1) {
      const targetTier = Math.min(7, Math.max(tierA, tierB) + 1);
      const stepChance = Math.min(0.42, 0.14 + mutationBonus * 0.7);
      if (rng() < stepChance) {
        const candidates = list.filter((item) => item.tier === targetTier);
        if (candidates.length > 0) {
          const picked = candidates[Math.floor(rng() * candidates.length)].id;
          return { visible: picked, hidden: rng() < 0.5 ? fromA : fromB };
        }
      }
    }
  }

  // 3. Standard Mendelian inheritance: pick one visible, one hidden
  if (rng() < 0.5) {
    return { visible: fromA, hidden: fromB };
  }
  return { visible: fromB, hidden: fromA };
}

export interface OffspringGenetics {
  visibleFin: number;
  hiddenFin: number;
  visibleSpecies: number;
  hiddenSpecies: number;
  inbred: boolean;
}

export function breedPair(
  parentA: Pick<Fish, 'visibleFin' | 'hiddenFin' | 'visibleSpecies' | 'hiddenSpecies'>,
  parentB: Pick<Fish, 'visibleFin' | 'hiddenFin' | 'visibleSpecies' | 'hiddenSpecies'>,
  state: GameState,
  rng: RngFn = Math.random,
): OffspringGenetics[] {
  const isInbred =
    parentA.visibleFin === parentB.visibleFin &&
    parentA.visibleSpecies === parentB.visibleSpecies;

  const hasFertility = hasMagicBuff(state, 'fertility');
  const hasMutations = hasMagicBuff(state, 'mutations');

  const heaterBonus = state.hardware.heater * 0.08;
  const mutationBonus = (hasMutations ? 0.24 : 0) + heaterBonus - (isInbred ? 0.35 : 0);

  // Offspring count: 1..3 normally (1..2 if inbred), 3..5 with Magic Fish of Fertility
  let count: number;
  if (isInbred) {
    count = rng() < 0.65 ? 1 : 2;
  } else if (hasFertility) {
    count = 3 + Math.floor(rng() * 3); // 3..5
  } else {
    count = 2 + Math.floor(rng() * 2); // 2..3
  }

  const babies: OffspringGenetics[] = [];
  for (let i = 0; i < count; i++) {
    if (isInbred && rng() < 0.8) {
      // Inbreeding discourages stagnant pools: yields identical offspring with vitality penalty
      babies.push({
        visibleFin: parentA.visibleFin,
        hiddenFin: parentA.hiddenFin,
        visibleSpecies: parentA.visibleSpecies,
        hiddenSpecies: parentA.hiddenSpecies,
        inbred: true,
      });
      continue;
    }

    const finResult = resolveAxisTrait(
      FINS_LIST,
      parentA.visibleFin,
      parentA.hiddenFin,
      parentB.visibleFin,
      parentB.hiddenFin,
      Math.max(0, mutationBonus),
      rng,
    );
    const speciesResult = resolveAxisTrait(
      SPECIES_LIST,
      parentA.visibleSpecies,
      parentA.hiddenSpecies,
      parentB.visibleSpecies,
      parentB.hiddenSpecies,
      Math.max(0, mutationBonus),
      rng,
    );

    babies.push({
      visibleFin: finResult.visible,
      hiddenFin: finResult.hidden,
      visibleSpecies: speciesResult.visible,
      hiddenSpecies: speciesResult.hidden,
      inbred: isInbred,
    });
  }

  return babies;
}

/**
 * Specification Base Value formula:
 * BaseValue = (SpeciesTier * 12) + (FinTier * 10) + RarityBonus
 * scaled by Age Multiplier and Health Multiplier.
 */
export function computeFishBaseValue(fish: Pick<Fish, 'visibleFin' | 'visibleSpecies' | 'age' | 'health' | 'disease'>): number {
  const sp = getSpecies(fish.visibleSpecies);
  const fin = getFin(fish.visibleFin);
  const maxTier = Math.max(sp.tier, fin.tier);
  const magic = getMagicFishForCombo(fish.visibleFin, fish.visibleSpecies);

  const rarityBonus =
    Math.round((sp.basePrice + fin.basePrice) * 0.35) +
    (maxTier >= 5 ? (maxTier - 4) * 28 : 0) +
    (magic ? 120 : 0);

  const rawBase = sp.tier * 12 + fin.tier * 10 + rarityBonus;

  const stage = getLifeStage(fish.age);
  const ageMultiplier = stage === 'fry' ? 0.25 : stage === 'adult' ? 1.0 : 0.5;

  const healthFactor =
    fish.disease !== 'none'
      ? 0.25
      : fish.health >= 80
        ? 1.0
        : Math.max(0.2, fish.health / 100);

  return Math.max(5, Math.round(rawBase * ageMultiplier * healthFactor));
}

export interface PriceEvaluation {
  baseValue: number;
  purchaseChance: number;
  reaction: 'interested' | 'too_expensive' | 'not_interested';
  label: string;
}

export function evaluateCustomerOffer(
  fish: Fish,
  state: GameState,
): PriceEvaluation {
  const baseValue = computeFishBaseValue(fish);

  if (fish.dead || fish.disease !== 'none' || fish.health < 35) {
    return {
      baseValue,
      purchaseChance: 0,
      reaction: 'not_interested',
      label: fish.disease !== 'none' ? 'Looks sick...' : 'Looks unwell...',
    };
  }

  const comboKey = getComboKey(fish.visibleFin, fish.visibleSpecies);
  const satCount = state.saturation[comboKey] ?? 0;
  const saturationPenalty = Math.max(0.45, 1 - satCount * 0.1);

  const adLevel = state.research.advertising;
  const hasUltimate = hasMagicBuff(state, 'ultimate');

  // Higher advertising & Ultimate Magic Fish lift price tolerance
  const toleranceShift = (adLevel - 1) * 0.14 + (hasUltimate ? 0.35 : 0);
  const ratio = fish.sellPrice / Math.max(1, baseValue);

  const sweetThreshold = 1.1 + toleranceShift * 0.45;
  const highThreshold = 1.6 + toleranceShift;
  const maxThreshold = 1.8 + toleranceShift * 1.15;

  if (ratio > maxThreshold) {
    return {
      baseValue,
      purchaseChance: 0,
      reaction: 'too_expensive',
      label: 'Too expensive!',
    };
  }

  let chance: number;
  if (ratio <= sweetThreshold) {
    chance = 0.85 + Math.min(0.12, (adLevel - 1) * 0.03);
  } else if (ratio <= highThreshold) {
    const t = (ratio - sweetThreshold) / Math.max(0.01, highThreshold - sweetThreshold);
    chance = 0.7 - t * 0.55; // linearly 70% down to 15%
  } else {
    const t = (ratio - highThreshold) / Math.max(0.01, maxThreshold - highThreshold);
    chance = 0.15 * (1 - t);
  }

  const finalChance = Math.max(0, Math.min(0.97, chance * saturationPenalty));
  if (finalChance < 0.12) {
    return {
      baseValue,
      purchaseChance: finalChance,
      reaction: 'too_expensive',
      label: 'A bit pricey...',
    };
  }

  return {
    baseValue,
    purchaseChance: finalChance,
    reaction: 'interested',
    label: ratio <= 1.05 ? 'Great deal!' : 'Nice fish!',
  };
}
