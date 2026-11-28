import { describe, expect, it } from 'vitest';
import { APP_DEFAULT_SETTINGS } from '../config/appDefaults';
import { breedPair, computeFishBaseValue, evaluateCustomerOffer } from './genetics';
import { FINS_LIST, MAGIC_FISH_LIST, SPECIES_LIST, getMagicFishForCombo } from './geneticsData';
import { getMaxSurvivableTier } from './shopData';
import {
  applyOfflineProgress,
  buyResearchUpgrade,
  buyTank2Expansion,
  createFish,
  createInitialState,
  dropFood,
  moveFishZone,
  registerDiscovery,
  stepPhysics,
  stepSimulation,
} from './simulation';
import { decodeSaveCode, encodeSaveCode } from './storage';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('Pocket Reef Genetics Matrix & Breeding Tree', () => {
  it('defines exactly 21 Species x 21 Fins = 441 unique fish and 7 unique Magic Fish', () => {
    expect(SPECIES_LIST.length).toBe(21);
    expect(FINS_LIST.length).toBe(21);
    expect(SPECIES_LIST.length * FINS_LIST.length).toBe(441);
    expect(MAGIC_FISH_LIST.length).toBe(7);

    for (const m of MAGIC_FISH_LIST) {
      expect(getMagicFishForCombo(m.finId, m.speciesId)?.id).toBe(m.id);
    }
  });

  it('guarantees all 21 Species and all 21 Fins are 100% reachable from Tier 1 starters via breeding recipes', () => {
    const checkReachable = (list: ReadonlyArray<{ id: number; tier: number; parentCombinations: Array<[number, number]> }>) => {
      const unlocked = new Set<number>(list.filter((i) => i.tier === 1).map((i) => i.id));
      let changed = true;
      while (changed) {
        changed = false;
        for (const item of list) {
          if (unlocked.has(item.id)) continue;
          const canMake = item.parentCombinations.some(([a, b]) => unlocked.has(a) && unlocked.has(b));
          if (canMake) {
            unlocked.add(item.id);
            changed = true;
          }
        }
      }
      return unlocked.size;
    };

    expect(checkReachable(SPECIES_LIST)).toBe(21);
    expect(checkReachable(FINS_LIST)).toBe(21);
  });

  it('applies inbreeding penalty when crossing genetically identical visible parents', () => {
    const rng = makeSeededRng(101);
    const state = createInitialState(1000, rng);
    const pA = createFish({ visibleFin: 0, hiddenFin: 0, visibleSpecies: 0, hiddenSpecies: 0, age: 30, rng });
    const pB = createFish({ visibleFin: 0, hiddenFin: 0, visibleSpecies: 0, hiddenSpecies: 0, age: 30, rng });
    const babies = breedPair(pA, pB, state, rng);
    expect(babies.length).toBeGreaterThanOrEqual(1);
    expect(babies.every((b) => b.inbred)).toBe(true);
  });
});

describe('Pocket Reef Simulation, Isolation Box, Environment Gate & Retail Shop', () => {
  it('cross-breeds two adults in the Isolation Box, lays eggs, and hatches fry', () => {
    const rng = makeSeededRng(7);
    let state = createInitialState(1000, rng);
    const [f1, f2] = state.fish;

    const m1 = moveFishZone(state, f1.id, 'iso', 'tank1');
    expect(m1.ok).toBe(true);
    state = m1.state;

    const m2 = moveFishZone(state, f2.id, 'iso', 'tank1');
    expect(m2.ok).toBe(true);
    state = m2.state;

    // One of the parents should now be pregnant
    expect(state.fish.some((f) => f.pregnant)).toBe(true);

    // Advance 40 sim seconds -> egg dropped and hatched!
    const initialCount = state.fish.length;
    for (let i = 0; i < 40; i++) {
      state = stepSimulation(state, 1, rng).state;
    }
    expect(state.fish.length).toBeGreaterThan(initialCount);
  });

  it('drains health of Tier 6 fish in Environment Lv 1 water until Environment Lv 3 is researched', () => {
    const rng = makeSeededRng(99);
    let state = createInitialState(1000, rng);
    const rareFish = createFish({
      visibleFin: 16, // Tier 6 Golden
      hiddenFin: 16,
      visibleSpecies: 18, // Tier 6 Comet
      hiddenSpecies: 18,
      age: 30,
      zone: 'tank1',
      rng,
    });
    state.fish.push(rareFish);

    expect(getMaxSurvivableTier(state.research.environment)).toBe(3);

    const afterToxic = stepSimulation(state, 10, rng).state;
    const damaged = afterToxic.fish.find((f) => f.id === rareFish.id)!;
    expect(damaged.health).toBeLessThan(80);

    // Upgrade Environment to Lv 3 (Tier 6 safe)
    state.coins = 5000;
    state = buyResearchUpgrade(state, 'environment').state; // Lv 2
    state = buyResearchUpgrade(state, 'environment').state; // Lv 3
    expect(getMaxSurvivableTier(state.research.environment)).toBe(6);

    const safeFish = state.fish.find((f) => f.id === rareFish.id)!;
    safeFish.health = 70;
    safeFish.hunger = 10;
    const afterSafe = stepSimulation(state, 10, rng).state;
    const healed = afterSafe.fish.find((f) => f.id === rareFish.id)!;
    expect(healed.health).toBeGreaterThan(70);
  });

  it('evaluates retail price elasticity and sells fairly priced fish to NPC customers', () => {
    const rng = makeSeededRng(202);
    let state = createInitialState(1000, rng);
    const target = state.fish[0];
    const fair = computeFishBaseValue(target);

    // Overpriced -> 0% chance, "Too expensive!"
    target.sellPrice = fair * 3;
    const overpriced = evaluateCustomerOffer(target, state);
    expect(overpriced.purchaseChance).toBe(0);
    expect(overpriced.reaction).toBe('too_expensive');

    // Fair price -> high purchase chance
    const moved = moveFishZone(state, target.id, 'sell', 'tank1');
    state = moved.state;
    const sellTarget = state.fish.find((f) => f.id === target.id)!;
    sellTarget.sellPrice = Math.max(5, Math.round(fair * 0.9));

    const coinsBefore = state.coins;
    let sold = false;
    for (let i = 0; i < 60; i++) {
      const step = stepSimulation(state, 1, rng);
      state = step.state;
      if (state.totalSold > 0) {
        sold = true;
        break;
      }
    }
    expect(sold).toBe(true);
    expect(state.coins).toBeGreaterThan(coinsBefore);
  });

  it('drops food and hungry fish seek and eat flakes during physics step', () => {
    const rng = makeSeededRng(15);
    let state = createInitialState(1000, rng);
    state.fish[0].hunger = 65;
    state.fish[0].x = 0.5;
    state.fish[0].y = 0.25;

    state = dropFood(state, 'tank1', 0.5, 0.22, rng).state;
    expect(state.foodParticles.length).toBeGreaterThan(0);

    let ate = false;
    for (let i = 0; i < 120; i++) {
      const evs = stepPhysics(state, 0.05, rng);
      if (evs.some((e) => e.type === 'eat')) {
        ate = true;
        break;
      }
    }
    expect(ate).toBe(true);
    expect(state.fish[0].hunger).toBeLessThan(65);
  });

  it('applies wall-clock offline progression safely when enabled and skips when disabled', () => {
    const rng = makeSeededRng(33);
    const initial = createInitialState(100_000, rng);
    const ageStart = initial.fish[0].age;

    const skipped = applyOfflineProgress(initial, 400_000, false, rng);
    expect(skipped.simSecondsApplied).toBe(0);
    expect(skipped.state.fish[0].age).toBe(ageStart);

    const progressed = applyOfflineProgress(initial, 400_000, true, rng);
    expect(progressed.simSecondsApplied).toBe(300);
    expect(progressed.state.fish[0].age).toBeGreaterThan(ageStart);
  });

  it('unlocks Tank 2, registers Magic Fish discovery, and round-trips Base64 save codes', () => {
    const rng = makeSeededRng(55);
    let state = createInitialState(1000, rng);
    state.coins = 500;
    const t2 = buyTank2Expansion(state);
    expect(t2.ok).toBe(true);
    state = t2.state;
    expect(state.hardware.tank2Unlocked).toBe(true);

    registerDiscovery(state, 4, 0); // Greenfin Canary -> Magic Fish of Fertility
    expect(state.discoveredMagicFish).toContain('fertility');

    const code = encodeSaveCode(state);
    const decoded = decodeSaveCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.hardware.tank2Unlocked).toBe(true);
    expect(decoded?.discoveredMagicFish).toContain('fertility');
  });

  it('defaults offlineProgressEnabled to false and keeps disease incidence low in clean water', () => {
    expect(APP_DEFAULT_SETTINGS.offlineProgressEnabled).toBe(false);

    const rng = makeSeededRng(777);
    let state = createInitialState(1000, rng);
    let sickEvents = 0;
    for (let i = 0; i < 600; i++) {
      state.waterQuality.tank1 = 95;
      for (const f of state.fish) {
        f.hunger = 15;
      }
      const res = stepSimulation(state, 1, rng);
      state = res.state;
      sickEvents += res.events.filter((e) => e.type === 'disease').length;
    }
    expect(sickEvents).toBeLessThanOrEqual(1);
  });
});
