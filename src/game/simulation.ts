import {
  breedPair,
  computeFishBaseValue,
  evaluateCustomerOffer,
  getLifeStage,
  hasMagicBuff,
  type RngFn,
} from './genetics';
import {
  getComboKey,
  getFishFullName,
  getFishTier,
  getMagicFishForCombo,
} from './geneticsData';
import {
  AERATION_UPGRADES,
  DECORATIONS_LIST,
  HEATER_UPGRADES,
  RESEARCH_TRACKS,
  SUPPLY_ITEMS,
  TANK2_COST,
  getMaxSurvivableTier,
} from './shopData';
import type {
  Customer,
  DecorationId,
  EggEntity,
  Fish,
  FoodType,
  GameState,
  MagicBuffId,
  ResearchLevels,
  TankZone,
} from './types';

export const TANK_CAPACITY = 20;
export const ISO_CAPACITY = 3;
export const SELL_CAPACITY = 16;

// Kid-Friendly Fast Mode tuning:
// At 1x speed: Fry (0..20) takes ~2.5 min (150s), Adult (20..70) ~6.25 min, Elderly (70..95) ~3 min
const AGE_PER_SIM_SEC = 20 / 150;
const BASE_HUNGER_PER_SIM_SEC = 0.24; // ~0 -> 75 in ~5.2 minutes at 1x
const PREGNANCY_DURATION_SEC = 22;
const EGG_INCUBATION_SEC = 8;
const BREED_COOLDOWN_SEC = 28;
const MAX_OFFLINE_SIM_SECONDS = 900; // 15 minutes safe cap

export interface SimEvent {
  type: 'eat' | 'breed' | 'hatch' | 'sale' | 'magic' | 'death' | 'disease' | 'info';
  zone: TankZone | 'global';
  x: number;
  y: number;
  text: string;
  color: string;
}

const CUSTOMER_NAMES = [
  'Maya', 'Leo', 'Sam', 'Chloe', 'Owen', 'Nora', 'Toby', 'Zoe', 'Eli', 'Ruby',
];
const SHIRT_COLORS = ['#ef5350', '#42a5f5', '#66bb6a', '#ab47bc', '#ffa726', '#26a69a'];
const HAIR_COLORS = ['#3e2723', '#5d4037', '#ffb300', '#212121', '#8d6e63', '#bf360c'];
const SKIN_COLORS = ['#ffe0bd', '#f1c27d', '#e0ac69', '#c68642', '#8d5524'];

let uidCounter = 1;
export function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter.toString(36)}`;
}

export function createFish(params: {
  visibleFin: number;
  hiddenFin: number;
  visibleSpecies: number;
  hiddenSpecies: number;
  age?: number;
  zone?: TankZone;
  isoReturnTank?: 'tank1' | 'tank2';
  inbred?: boolean;
  x?: number;
  y?: number;
  rng?: RngFn;
}): Fish {
  const rng = params.rng ?? Math.random;
  const age = params.age ?? 0;
  const zone = params.zone ?? 'tank1';
  const health = params.inbred ? 78 : 100;
  const fish: Fish = {
    id: nextId('fish'),
    visibleFin: params.visibleFin,
    hiddenFin: params.hiddenFin,
    visibleSpecies: params.visibleSpecies,
    hiddenSpecies: params.hiddenSpecies,
    age,
    health,
    hunger: 12 + Math.floor(rng() * 14),
    pregnant: false,
    pregnancyTimer: 0,
    breedCooldown: 0,
    disease: 'none',
    inbred: Boolean(params.inbred),
    dead: false,
    zone,
    isoReturnTank: params.isoReturnTank ?? 'tank1',
    sellPrice: 20,
    x: params.x ?? 0.18 + rng() * 0.64,
    y: params.y ?? (zone === 'iso' ? 0.5 : 0.28 + rng() * 0.52),
    vx: (rng() < 0.5 ? -1 : 1) * (0.045 + rng() * 0.035),
    vy: (rng() - 0.5) * 0.015,
    swimPhase: rng() * Math.PI * 2,
    wanderTimer: 1.5 + rng() * 2.5,
    targetX: 0.2 + rng() * 0.6,
    targetY: 0.3 + rng() * 0.5,
  };
  fish.sellPrice = computeFishBaseValue(fish);
  return fish;
}

export function registerDiscovery(
  state: GameState,
  finId: number,
  speciesId: number,
  events?: SimEvent[],
  zone: TankZone = 'tank1',
  x = 0.5,
  y = 0.45,
): void {
  const key = getComboKey(finId, speciesId);
  if (!state.discoveredCombos.includes(key)) {
    state.discoveredCombos.push(key);
  }
  const magic = getMagicFishForCombo(finId, speciesId);
  if (magic && !state.discoveredMagicFish.includes(magic.id)) {
    state.discoveredMagicFish.push(magic.id);
    state.bannerMessage = `Discovered ${magic.title} (${getFishFullName(finId, speciesId)})! ${magic.buffDescription}`;
    events?.push({
      type: 'magic',
      zone,
      x,
      y,
      text: `${magic.title}!`,
      color: '#ffe57f',
    });
  }
}

export function createInitialState(nowMs = Date.now(), rng: RngFn = Math.random): GameState {
  // Four diverse Tier 1 adult starters so players can immediately breed Tier 2 traits & Magic Fish #1!
  const starters: Fish[] = [
    createFish({
      visibleFin: 0, // Common
      hiddenFin: 1, // Spot
      visibleSpecies: 0, // Canary
      hiddenSpecies: 1, // Goldfish
      age: 26,
      zone: 'tank1',
      x: 0.26,
      y: 0.42,
      rng,
    }),
    createFish({
      visibleFin: 1, // Spot
      hiddenFin: 3, // Striped
      visibleSpecies: 1, // Goldfish
      hiddenSpecies: 2, // Guppy
      age: 29,
      zone: 'tank1',
      x: 0.52,
      y: 0.54,
      rng,
    }),
    createFish({
      visibleFin: 2, // Tiger
      hiddenFin: 0, // Common
      visibleSpecies: 2, // Guppy
      hiddenSpecies: 3, // Beta
      age: 24,
      zone: 'tank1',
      x: 0.72,
      y: 0.38,
      rng,
    }),
    createFish({
      visibleFin: 3, // Striped
      hiddenFin: 2, // Tiger
      visibleSpecies: 3, // Beta
      hiddenSpecies: 0, // Canary
      age: 31,
      zone: 'tank1',
      x: 0.42,
      y: 0.68,
      rng,
    }),
  ];

  const state: GameState = {
    version: 1,
    coins: 180,
    totalEarned: 0,
    totalSold: 0,
    speed: 1,
    activeFood: 'basic',
    lastActiveTimestamp: nowMs,
    simTimeSeconds: 0,
    waterQuality: {
      tank1: 96,
      tank2: 100,
      sell: 98,
    },
    fish: starters,
    foodParticles: [],
    eggs: [],
    customers: [],
    customerSpawnTimer: 5,
    supplies: {
      nutritiousFood: 5,
      miracleFood: 0,
      ichMed: 1,
      fungalMed: 0,
      bioCure: 0,
      growthHormone: 1,
      fertilityDrops: 0,
    },
    research: {
      environment: 1,
      food: 1,
      advertising: 1,
    },
    hardware: {
      aeration: 0,
      heater: 0,
      tank2Unlocked: false,
    },
    decorations: ['kelp'],
    discoveredCombos: [],
    discoveredMagicFish: [],
    saturation: {},
    bannerMessage: 'Welcome to Pocket Reef! Feed your fish or drag 2 adults into the Isolation Box to breed.',
  };

  for (const fish of starters) {
    registerDiscovery(state, fish.visibleFin, fish.visibleSpecies);
  }

  return state;
}

export function getTankAppeal(state: GameState): number {
  const decoAppeal = state.decorations.reduce((sum, id) => {
    const def = DECORATIONS_LIST.find((d) => d.id === id);
    return sum + (def?.appealBonus ?? 0);
  }, 0);
  return decoAppeal + state.hardware.heater * 1.5;
}

export function getZoneCapacity(zone: TankZone): number {
  if (zone === 'iso') return ISO_CAPACITY;
  if (zone === 'sell') return SELL_CAPACITY;
  return TANK_CAPACITY;
}

export function countFishInZone(state: GameState, zone: TankZone): number {
  return state.fish.filter((f) => f.zone === zone).length;
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    waterQuality: { ...state.waterQuality },
    fish: state.fish.map((f) => ({
      ...f,
      pregnancyPartner: f.pregnancyPartner ? { ...f.pregnancyPartner } : undefined,
    })),
    foodParticles: state.foodParticles.map((p) => ({ ...p })),
    eggs: state.eggs.map((e) => ({
      ...e,
      offspring: e.offspring.map((o) => ({ ...o })),
    })),
    customers: state.customers.map((c) => ({
      ...c,
      inspectedFishIds: [...c.inspectedFishIds],
    })),
    supplies: { ...state.supplies },
    research: { ...state.research },
    hardware: { ...state.hardware },
    decorations: [...state.decorations],
    discoveredCombos: [...state.discoveredCombos],
    discoveredMagicFish: [...state.discoveredMagicFish],
    saturation: { ...state.saturation },
  };
}

function getZoneWaterKey(zone: TankZone, isoReturnTank: 'tank1' | 'tank2'): 'tank1' | 'tank2' | 'sell' {
  if (zone === 'sell') return 'sell';
  if (zone === 'tank2') return 'tank2';
  if (zone === 'iso') return isoReturnTank;
  return 'tank1';
}

export function tryBreedInIsolation(state: GameState, events: SimEvent[], rng: RngFn = Math.random): boolean {
  const isoAdults = state.fish.filter(
    (f) =>
      f.zone === 'iso' &&
      !f.dead &&
      f.disease === 'none' &&
      f.health >= 45 &&
      getLifeStage(f.age) !== 'fry' &&
      !f.pregnant &&
      f.breedCooldown <= 0,
  );

  if (isoAdults.length < 2) return false;

  const parentA = isoAdults[0];
  const parentB = isoAdults[1];

  // Elderly fish have reduced fertility
  const elderlyPenalty =
    (getLifeStage(parentA.age) === 'elderly' ? 0.45 : 1) *
    (getLifeStage(parentB.age) === 'elderly' ? 0.45 : 1);

  if (rng() > elderlyPenalty) {
    parentA.breedCooldown = 8;
    parentB.breedCooldown = 8;
    return false;
  }

  const hasFertility = hasMagicBuff(state, 'fertility');
  const cooldown = hasFertility ? BREED_COOLDOWN_SEC * 0.5 : BREED_COOLDOWN_SEC;

  parentA.pregnant = true;
  parentA.pregnancyTimer = hasFertility ? PREGNANCY_DURATION_SEC * 0.65 : PREGNANCY_DURATION_SEC;
  parentA.pregnancyPartner = {
    visibleFin: parentB.visibleFin,
    hiddenFin: parentB.hiddenFin,
    visibleSpecies: parentB.visibleSpecies,
    hiddenSpecies: parentB.hiddenSpecies,
  };
  parentA.breedCooldown = cooldown;
  parentB.breedCooldown = cooldown;

  events.push({
    type: 'breed',
    zone: 'iso',
    x: (parentA.x + parentB.x) * 0.5,
    y: (parentA.y + parentB.y) * 0.5,
    text: 'Expecting Eggs!',
    color: '#ff80ab',
  });
  return true;
}

function spawnCustomer(state: GameState, rng: RngFn): Customer {
  const name = CUSTOMER_NAMES[Math.floor(rng() * CUSTOMER_NAMES.length)];
  const shirtColor = SHIRT_COLORS[Math.floor(rng() * SHIRT_COLORS.length)];
  const hairColor = HAIR_COLORS[Math.floor(rng() * HAIR_COLORS.length)];
  const skinColor = SKIN_COLORS[Math.floor(rng() * SKIN_COLORS.length)];
  const occupiedSlots = state.customers.map((c) => c.targetX);
  let targetX = 0.22 + rng() * 0.56;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = 0.18 + rng() * 0.64;
    if (occupiedSlots.every((ox) => Math.abs(ox - candidate) > 0.18)) {
      targetX = candidate;
      break;
    }
  }
  const fromLeft = rng() < 0.5;
  return {
    id: nextId('cust'),
    name,
    shirtColor,
    hairColor,
    skinColor,
    x: fromLeft ? -0.08 : 1.08,
    targetX,
    state: 'entering',
    inspectTimer: 3.5 + rng() * 2.5,
    reaction: 'browsing',
    bubbleText: 'Looking around...',
    inspectedFishIds: [],
  };
}

export function stepSimulation(
  inputState: GameState,
  dtSimSeconds: number,
  rng: RngFn = Math.random,
): { state: GameState; events: SimEvent[] } {
  const events: SimEvent[] = [];
  if (dtSimSeconds <= 0) {
    return { state: inputState, events };
  }

  const state = cloneState(inputState);
  state.simTimeSeconds += dtSimSeconds;

  const hasSustenance = hasMagicBuff(state, 'sustenance');
  const hasCuring = hasMagicBuff(state, 'curing');
  const hasHealth = hasMagicBuff(state, 'health');
  const hasGrowth = hasMagicBuff(state, 'growth');
  const hasUltimate = hasMagicBuff(state, 'ultimate');

  // Passive income from Ultimate Magic Fish
  if (hasUltimate) {
    const prevTick = Math.floor((state.simTimeSeconds - dtSimSeconds) / 10);
    const currTick = Math.floor(state.simTimeSeconds / 10);
    if (currTick > prevTick) {
      const bonus = (currTick - prevTick) * 18;
      state.coins += bonus;
      state.totalEarned += bonus;
    }
  }

  // Decay market saturation gently over time
  for (const key of Object.keys(state.saturation)) {
    const nextVal = state.saturation[key] - dtSimSeconds * 0.008;
    if (nextVal <= 0.05) {
      delete state.saturation[key];
    } else {
      state.saturation[key] = nextVal;
    }
  }

  // Water quality degradation per tank (slowed by Aeration, lightly buffered by decorations)
  const aerationFactor = 1 - state.hardware.aeration * 0.24; // 1.0 down to 0.28
  const decoHealthBonus = state.decorations.includes('castle') ? 0.14 : 0;
  const anemoneBonus = state.decorations.includes('anemone') ? 0.12 : 0;

  for (const tk of ['tank1', 'tank2', 'sell'] as const) {
    if (tk === 'tank2' && !state.hardware.tank2Unlocked) continue;
    const livingCount = state.fish.filter(
      (f) => !f.dead && getZoneWaterKey(f.zone, f.isoReturnTank) === tk,
    ).length;
    const deadCount = state.fish.filter(
      (f) => f.dead && getZoneWaterKey(f.zone, f.isoReturnTank) === tk,
    ).length;
    const wasteRate = (livingCount * 0.009 + deadCount * 0.24) * aerationFactor;
    const naturalRecovery = livingCount === 0 && deadCount === 0 ? 0.3 : 0;
    state.waterQuality[tk] = Math.max(
      15,
      Math.min(100, state.waterQuality[tk] - wasteRate * dtSimSeconds + naturalRecovery * dtSimSeconds),
    );
  }

  const maxViableTier = getMaxSurvivableTier(state.research.environment);
  const foodResearchHungerScale = 1 - (state.research.food - 1) * 0.15;
  const sustenanceScale = hasSustenance ? 0.45 : 1;
  const hungerDelta = BASE_HUNGER_PER_SIM_SEC * foodResearchHungerScale * sustenanceScale * dtSimSeconds;

  // Fungal contagion check per tank zone (Isolation Box stays isolated!)
  const fungalZones = new Set<TankZone>();
  for (const f of state.fish) {
    if (!f.dead && f.disease === 'fungal') {
      fungalZones.add(f.zone);
    }
  }

  // Update each fish
  for (const fish of state.fish) {
    if (fish.dead) continue;

    // 1. Aging
    const stageBefore = getLifeStage(fish.age);
    const growthMult = stageBefore === 'fry' && hasGrowth ? 1.55 : 1;
    fish.age += AGE_PER_SIM_SEC * growthMult * dtSimSeconds;

    // 2. Hunger
    fish.hunger = Math.min(100, fish.hunger + hungerDelta);

    // 3. Cooldowns
    if (fish.breedCooldown > 0) {
      fish.breedCooldown = Math.max(0, fish.breedCooldown - dtSimSeconds);
    }

    // 4. Water / Environment / Disease / Health calculations
    const waterKey = getZoneWaterKey(fish.zone, fish.isoReturnTank);
    const waterQ = state.waterQuality[waterKey];
    const fishTier = getFishTier(fish.visibleFin, fish.visibleSpecies);

    let healthDelta = 0;

    // Toxic water if fish tier exceeds Environment Research!
    if (fishTier > maxViableTier) {
      healthDelta -= (fishTier - maxViableTier) * 1.45;
    }

    // Hunger decay
    if (fish.hunger > 75) {
      healthDelta -= 1.05;
    } else if (fish.hunger > 70) {
      healthDelta -= 0.35;
    } else if (fish.hunger < 45 && fish.disease === 'none' && waterQ >= 60 && fishTier <= maxViableTier) {
      healthDelta += 0.25 + decoHealthBonus + anemoneBonus;
    }

    // Poor water quality decay
    if (waterQ < 45) {
      healthDelta -= ((45 - waterQ) / 45) * 0.9;
    }

    // Disease drain (gentle enough for players to spot and cure)
    if (fish.disease === 'ich') {
      healthDelta -= 0.25;
    } else if (fish.disease === 'fungal') {
      healthDelta -= 0.48;
    }

    // Magic Fish of Curing regenerates health & clears Ich
    if (hasCuring) {
      healthDelta += 0.38;
      if (fish.disease === 'ich') {
        fish.disease = 'none';
      }
    }

    // Magic Fish of Health eliminates fungal infections & extends lifespan
    if (hasHealth && fish.disease === 'fungal') {
      fish.disease = 'none';
    }

    // Elderly natural decay
    const maxLifeAge = (hasHealth ? 112 : 92) - (fish.inbred ? 12 : 0);
    if (fish.age >= 70) {
      const over70 = fish.age - 70;
      const decayRate = over70 > maxLifeAge - 70 ? 1.8 : 0.16;
      healthDelta -= decayRate;
    }

    // Spontaneous disease & fungal contagion (toned down so sickness is occasional)
    if (fish.disease === 'none') {
      const diseaseRiskScale = Math.max(0.18, 1 - state.hardware.aeration * 0.25);
      const waterStress = waterQ >= 75 ? 0.5 : waterQ < 50 ? 2.2 : 1;
      if (!hasCuring && rng() < 0.00012 * diseaseRiskScale * waterStress * dtSimSeconds) {
        fish.disease = 'ich';
        events.push({
          type: 'disease',
          zone: fish.zone,
          x: fish.x,
          y: fish.y,
          text: 'Caught Ich!',
          color: '#fff59d',
        });
      } else if (
        !hasHealth &&
        fungalZones.has(fish.zone) &&
        rng() < 0.002 * diseaseRiskScale * dtSimSeconds
      ) {
        fish.disease = 'fungal';
        events.push({
          type: 'disease',
          zone: fish.zone,
          x: fish.x,
          y: fish.y,
          text: 'Fungal spread!',
          color: '#ffcc80',
        });
      } else if (
        !hasHealth &&
        waterQ < 42 &&
        rng() < 0.00014 * diseaseRiskScale * dtSimSeconds
      ) {
        fish.disease = 'fungal';
        events.push({
          type: 'disease',
          zone: fish.zone,
          x: fish.x,
          y: fish.y,
          text: 'Fungal infection!',
          color: '#ffcc80',
        });
      }
    }

    fish.health = Math.max(0, Math.min(100, fish.health + healthDelta * dtSimSeconds));

    if (fish.health <= 0) {
      fish.dead = true;
      fish.pregnant = false;
      events.push({
        type: 'death',
        zone: fish.zone,
        x: fish.x,
        y: fish.y,
        text: `${getFishFullName(fish.visibleFin, fish.visibleSpecies)} passed away`,
        color: '#ef9a9a',
      });
      continue;
    }

    // 5. Pregnancy countdown -> spawn incubating EggEntity
    if (fish.pregnant) {
      fish.pregnancyTimer -= dtSimSeconds;
      if (fish.pregnancyTimer <= 0) {
        fish.pregnant = false;
        fish.pregnancyTimer = 0;
        const partner = fish.pregnancyPartner ?? {
          visibleFin: fish.visibleFin,
          hiddenFin: fish.hiddenFin,
          visibleSpecies: fish.visibleSpecies,
          hiddenSpecies: fish.hiddenSpecies,
        };
        const babies = breedPair(fish, partner, state, rng);
        fish.pregnancyPartner = undefined;

        const targetDropZone: EggEntity['zone'] =
          fish.zone === 'iso' ? fish.isoReturnTank : fish.zone;
        const egg: EggEntity = {
          id: nextId('egg'),
          zone: targetDropZone,
          isoReturnTank: fish.isoReturnTank,
          x: Math.max(0.14, Math.min(0.86, fish.x)),
          y: Math.max(0.68, Math.min(0.84, 0.72 + rng() * 0.1)),
          hatchTimer: EGG_INCUBATION_SEC,
          offspring: babies,
        };
        state.eggs.push(egg);
        events.push({
          type: 'info',
          zone: targetDropZone,
          x: egg.x,
          y: egg.y,
          text: `Laid ${babies.length} eggs!`,
          color: '#ffe082',
        });
      }
    }
  }

  // Isolation Box automatic cross-breeding
  tryBreedInIsolation(state, events, rng);

  // Incubate & hatch eggs
  const remainingEggs: EggEntity[] = [];
  for (const egg of state.eggs) {
    egg.hatchTimer -= dtSimSeconds;
    if (egg.hatchTimer > 0) {
      remainingEggs.push(egg);
      continue;
    }

    const spawnZone: TankZone = egg.zone;
    const cap = getZoneCapacity(spawnZone);
    let currentCount = countFishInZone(state, spawnZone);
    let hatchedCount = 0;

    for (const gene of egg.offspring) {
      if (currentCount >= cap) break;
      const fry = createFish({
        visibleFin: gene.visibleFin,
        hiddenFin: gene.hiddenFin,
        visibleSpecies: gene.visibleSpecies,
        hiddenSpecies: gene.hiddenSpecies,
        age: 0,
        zone: spawnZone,
        isoReturnTank: egg.isoReturnTank,
        inbred: gene.inbred,
        x: Math.max(0.1, Math.min(0.9, egg.x + (rng() - 0.5) * 0.14)),
        y: Math.max(0.35, Math.min(0.8, egg.y - 0.08 - rng() * 0.1)),
        rng,
      });
      state.fish.push(fry);
      registerDiscovery(state, fry.visibleFin, fry.visibleSpecies, events, spawnZone, fry.x, fry.y);
      currentCount += 1;
      hatchedCount += 1;
    }

    if (hatchedCount > 0) {
      events.push({
        type: 'hatch',
        zone: spawnZone,
        x: egg.x,
        y: egg.y,
        text: `${hatchedCount} fry hatched!`,
        color: '#80deea',
      });
    }
  }
  state.eggs = remainingEggs;

  // Retail Sell Tank: NPC Customers AI & Dynamic Pricing
  const sellFish = state.fish.filter((f) => f.zone === 'sell' && !f.dead);
  const appeal = getTankAppeal(state);
  const spawnInterval = Math.max(
    3.2,
    13.5 - (state.research.advertising - 1) * 2.4 - appeal * 0.35,
  );
  const maxCustomers = Math.min(4, 1 + state.research.advertising);

  state.customerSpawnTimer -= dtSimSeconds;
  if (
    state.customerSpawnTimer <= 0 &&
    sellFish.length > 0 &&
    state.customers.length < maxCustomers
  ) {
    state.customers.push(spawnCustomer(state, rng));
    state.customerSpawnTimer = spawnInterval * (0.75 + rng() * 0.5);
  }

  const activeCustomers: Customer[] = [];
  for (const cust of state.customers) {
    if (cust.state === 'entering') {
      const diff = cust.targetX - cust.x;
      const step = 0.22 * dtSimSeconds;
      if (Math.abs(diff) <= step + 0.01) {
        cust.x = cust.targetX;
        cust.state = 'inspecting';
        cust.inspectTimer = 2.4 + rng() * 2.0;
      } else {
        cust.x += Math.sign(diff) * step;
      }
      activeCustomers.push(cust);
      continue;
    }

    if (cust.state === 'inspecting') {
      cust.inspectTimer -= dtSimSeconds;
      if (cust.inspectTimer > 0) {
        activeCustomers.push(cust);
        continue;
      }

      const candidates = state.fish.filter(
        (f) => f.zone === 'sell' && !f.dead && !cust.inspectedFishIds.includes(f.id),
      );

      if (candidates.length === 0 || cust.inspectedFishIds.length >= 3) {
        cust.state = 'leaving';
        cust.targetX = cust.x < 0.5 ? -0.15 : 1.15;
        if (cust.reaction === 'browsing') {
          cust.reaction = 'not_interested';
          cust.bubbleText = 'Not what I need.';
        }
        activeCustomers.push(cust);
        continue;
      }

      const picked = candidates[Math.floor(rng() * candidates.length)];
      cust.inspectedFishIds.push(picked.id);
      cust.targetFishId = picked.id;

      const evalRes = evaluateCustomerOffer(picked, state);
      if (evalRes.purchaseChance > 0 && rng() < evalRes.purchaseChance) {
        // Sale!
        const paid = Math.max(1, Math.round(picked.sellPrice));
        state.coins += paid;
        state.totalEarned += paid;
        state.totalSold += 1;

        const key = getComboKey(picked.visibleFin, picked.visibleSpecies);
        state.saturation[key] = (state.saturation[key] ?? 0) + 1;

        state.fish = state.fish.filter((f) => f.id !== picked.id);

        cust.reaction = 'bought';
        cust.bubbleText = `I'll take it! ($${paid})`;
        cust.state = 'leaving';
        cust.targetX = cust.x < 0.5 ? -0.15 : 1.15;

        events.push({
          type: 'sale',
          zone: 'sell',
          x: picked.x,
          y: picked.y,
          text: `+$${paid} Sold!`,
          color: '#ffd54f',
        });
      } else {
        cust.reaction = evalRes.reaction;
        cust.bubbleText = evalRes.label;
        if (cust.inspectedFishIds.length >= 2) {
          cust.state = 'leaving';
          cust.targetX = cust.x < 0.5 ? -0.15 : 1.15;
        } else {
          cust.inspectTimer = 2.4 + rng() * 1.8;
        }
      }
      activeCustomers.push(cust);
      continue;
    }

    // Leaving
    const dir = Math.sign(cust.targetX - cust.x) || 1;
    cust.x += dir * 0.25 * dtSimSeconds;
    if (cust.x > -0.14 && cust.x < 1.14) {
      activeCustomers.push(cust);
    }
  }
  state.customers = activeCustomers;

  return { state, events };
}

/**
 * Wall-Clock Delta Offline Progression (runs in discrete 5-second ticks up to safety cap).
 */
export function applyOfflineProgress(
  inputState: GameState,
  nowMs: number,
  offlineEnabled: boolean,
  rng: RngFn = Math.random,
): { state: GameState; elapsedRealSeconds: number; simSecondsApplied: number } {
  const deltaRealSec = Math.max(0, Math.floor((nowMs - inputState.lastActiveTimestamp) / 1000));
  if (!offlineEnabled || inputState.speed === 0 || deltaRealSec < 8) {
    return {
      state: { ...inputState, lastActiveTimestamp: nowMs },
      elapsedRealSeconds: deltaRealSec,
      simSecondsApplied: 0,
    };
  }

  const cappedSimSec = Math.min(MAX_OFFLINE_SIM_SECONDS, deltaRealSec);
  const tickSize = 5;
  let current = cloneState(inputState);
  let applied = 0;

  while (applied < cappedSimSec) {
    const dt = Math.min(tickSize, cappedSimSec - applied);
    const res = stepSimulation(current, dt, rng);
    current = res.state;
    applied += dt;
  }

  current.lastActiveTimestamp = nowMs;
  if (applied >= 20) {
    const mins = Math.max(1, Math.round(applied / 60));
    current.bannerMessage = `Welcome back! Simulated ${mins} min of reef time while you were away.`;
  }

  return {
    state: current,
    elapsedRealSeconds: deltaRealSec,
    simSecondsApplied: applied,
  };
}

/**
 * Real-time smooth 60fps Boids-lite movement, food seeking, and flake eating.
 */
export function stepPhysics(
  state: GameState,
  dtRealSeconds: number,
  rng: RngFn = Math.random,
): SimEvent[] {
  const events: SimEvent[] = [];
  const dt = Math.min(0.08, Math.max(0.001, dtRealSeconds));
  const simMult = state.speed === 0 ? 0.15 : Math.min(2.2, 0.7 + state.speed * 0.35);

  // Move falling food particles
  const survivingFood = [];
  for (const food of state.foodParticles) {
    food.wobblePhase += dt * 3.5;
    food.y += food.vy * dt * (state.speed === 0 ? 0 : 1);
    food.x += Math.sin(food.wobblePhase) * 0.008 * dt;
    food.x = Math.max(0.06, Math.min(0.94, food.x));
    if (food.y < 0.89) {
      survivingFood.push(food);
    }
  }
  state.foodParticles = survivingFood;

  const foodEfficiency = 1 + (state.research.food - 1) * 0.25;

  // Move fish with horizontal-biased wandering + high-priority SeekTarget for food
  for (const fish of state.fish) {
    fish.swimPhase += dt * (fish.dead ? 0.5 : 6.2 * simMult);

    if (fish.dead) {
      fish.y = Math.max(0.11, fish.y - 0.09 * dt);
      fish.vx *= 0.94;
      fish.vy = 0;
      continue;
    }

    if (state.speed === 0) continue;

    // Look for nearest food in same zone when hunger > 25
    let seekFood = null as (typeof state.foodParticles)[number] | null;
    if (fish.hunger > 25) {
      let bestDist = Infinity;
      for (const food of state.foodParticles) {
        if (food.zone !== fish.zone) continue;
        const dx = food.x - fish.x;
        const dy = food.y - fish.y;
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          seekFood = food;
        }
      }
    }

    if (seekFood) {
      const dx = seekFood.x - fish.x;
      const dy = seekFood.y - fish.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.048) {
        // Eat the flake!
        state.foodParticles = state.foodParticles.filter((p) => p.id !== seekFood!.id);
        if (seekFood.foodType === 'basic') {
          fish.hunger = Math.max(0, fish.hunger - 22 * foodEfficiency);
        } else if (seekFood.foodType === 'nutritious') {
          fish.hunger = Math.max(0, fish.hunger - 46 * foodEfficiency);
          fish.health = Math.min(100, fish.health + 4);
        } else {
          // Miracle food
          fish.hunger = 0;
          fish.health = Math.min(100, fish.health + 12);
          if (fish.age < 20) {
            fish.age = Math.min(20, fish.age + 2.5);
          }
        }
        events.push({
          type: 'eat',
          zone: fish.zone,
          x: fish.x,
          y: fish.y,
          text: seekFood.foodType === 'miracle' ? 'Yum!' : 'Nom!',
          color: seekFood.foodType === 'miracle' ? '#ffe57f' : '#b2ff59',
        });
      } else {
        const speed = 0.22 * simMult;
        fish.vx += ((dx / dist) * speed - fish.vx) * Math.min(1, dt * 5);
        fish.vy += ((dy / dist) * speed - fish.vy) * Math.min(1, dt * 5);
      }
    } else {
      fish.wanderTimer -= dt;
      if (fish.wanderTimer <= 0) {
        fish.wanderTimer = 1.6 + rng() * 3.0;
        const minY = fish.zone === 'iso' ? 0.24 : 0.2;
        const maxY = fish.zone === 'iso' ? 0.78 : 0.8;
        fish.targetX = 0.1 + rng() * 0.8;
        fish.targetY = minY + rng() * (maxY - minY);
      }

      const dx = fish.targetX - fish.x;
      const dy = fish.targetY - fish.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const cruise = (fish.zone === 'iso' ? 0.06 : 0.095) * simMult;
      const desiredVx = (dx / dist) * cruise;
      const desiredVy = (dy / dist) * cruise * 0.55; // horizontal bias
      fish.vx += (desiredVx - fish.vx) * Math.min(1, dt * 2.2);
      fish.vy += (desiredVy - fish.vy) * Math.min(1, dt * 2.2);
    }

    fish.x += fish.vx * dt;
    fish.y += fish.vy * dt;

    // Boundary avoidance
    const padX = fish.zone === 'iso' ? 0.12 : 0.07;
    const minY = fish.zone === 'iso' ? 0.22 : 0.16;
    const maxY = fish.zone === 'iso' ? 0.82 : 0.84;

    if (fish.x < padX) {
      fish.x = padX;
      fish.vx = Math.abs(fish.vx) + 0.02;
    } else if (fish.x > 1 - padX) {
      fish.x = 1 - padX;
      fish.vx = -Math.abs(fish.vx) - 0.02;
    }

    if (fish.y < minY) {
      fish.y = minY;
      fish.vy = Math.abs(fish.vy);
    } else if (fish.y > maxY) {
      fish.y = maxY;
      fish.vy = -Math.abs(fish.vy);
    }
  }

  return events;
}

// --- Player Actions ---

export function dropFood(
  inputState: GameState,
  zone: 'tank1' | 'tank2' | 'iso' | 'sell',
  x: number,
  y: number,
  rng: RngFn = Math.random,
): { state: GameState; ok: boolean; reason?: string } {
  const state = cloneState(inputState);
  let foodType: FoodType = state.activeFood;

  if (foodType === 'nutritious') {
    if (state.supplies.nutritiousFood <= 0) {
      foodType = 'basic';
      state.activeFood = 'basic';
    } else {
      state.supplies.nutritiousFood -= 1;
    }
  } else if (foodType === 'miracle') {
    if (state.supplies.miracleFood <= 0) {
      foodType = 'basic';
      state.activeFood = 'basic';
    } else {
      state.supplies.miracleFood -= 1;
    }
  }

  // Drop a neat pinch of 3 flakes
  const count = foodType === 'miracle' ? 2 : 3;
  for (let i = 0; i < count; i++) {
    state.foodParticles.push({
      id: nextId('food'),
      zone,
      foodType,
      x: Math.max(0.08, Math.min(0.92, x + (rng() - 0.5) * 0.07)),
      y: Math.max(0.09, Math.min(0.45, y + (rng() - 0.5) * 0.04)),
      vy: 0.052 + rng() * 0.022,
      wobblePhase: rng() * Math.PI * 2,
    });
  }

  // Cap active food particles so tanks don't get spammed
  if (state.foodParticles.length > 40) {
    state.foodParticles = state.foodParticles.slice(-40);
  }

  return { state, ok: true };
}

export function moveFishZone(
  inputState: GameState,
  fishId: string,
  targetZone: TankZone,
  activeMainTank: 'tank1' | 'tank2',
): { state: GameState; ok: boolean; message?: string; events: SimEvent[] } {
  const events: SimEvent[] = [];
  const state = cloneState(inputState);
  const fish = state.fish.find((f) => f.id === fishId);
  if (!fish) return { state: inputState, ok: false, message: 'Fish not found.', events };
  if (fish.zone === targetZone) return { state, ok: true, events };

  if (targetZone === 'tank2' && !state.hardware.tank2Unlocked) {
    return { state: inputState, ok: false, message: 'Unlock Main Tank 2 in the Lab first!', events };
  }

  const cap = getZoneCapacity(targetZone);
  if (countFishInZone(state, targetZone) >= cap) {
    return {
      state: inputState,
      ok: false,
      message: `${targetZone === 'iso' ? 'Isolation Box' : 'Target tank'} is full (${cap}/${cap}).`,
      events,
    };
  }

  if (targetZone === 'iso') {
    fish.isoReturnTank = fish.zone === 'tank2' ? 'tank2' : activeMainTank;
    fish.x = 0.25 + Math.random() * 0.5;
    fish.y = 0.48;
  } else {
    fish.x = 0.2 + Math.random() * 0.6;
    fish.y = 0.35 + Math.random() * 0.4;
  }

  fish.zone = targetZone;
  if (targetZone === 'sell') {
    fish.sellPrice = computeFishBaseValue(fish);
  }

  if (targetZone === 'iso') {
    tryBreedInIsolation(state, events);
  }

  return { state, ok: true, events };
}

export function setFishSellPrice(inputState: GameState, fishId: string, price: number): GameState {
  const state = cloneState(inputState);
  const fish = state.fish.find((f) => f.id === fishId);
  if (fish) {
    fish.sellPrice = Math.max(1, Math.min(9999, Math.round(price)));
  }
  return state;
}

export function scoopDeadFish(inputState: GameState, fishId: string): GameState {
  const state = cloneState(inputState);
  state.fish = state.fish.filter((f) => f.id !== fishId);
  return state;
}

export function refreshTankWater(inputState: GameState, tankKey: 'tank1' | 'tank2' | 'sell'): GameState {
  const state = cloneState(inputState);
  state.waterQuality[tankKey] = 100;
  return state;
}

export function applyMedicineToZone(
  inputState: GameState,
  med: 'ichMed' | 'fungalMed' | 'bioCure',
  zone: TankZone,
): { state: GameState; ok: boolean; message: string } {
  const state = cloneState(inputState);
  if (state.supplies[med] <= 0) {
    return { state: inputState, ok: false, message: 'Out of stock! Buy more in Supplies & Lab.' };
  }

  const affected = state.fish.filter(
    (f) => !f.dead && (f.zone === zone || (zone !== 'sell' && f.zone === 'iso')),
  );
  if (affected.length === 0) {
    return { state: inputState, ok: false, message: 'No living fish in this tank.' };
  }

  state.supplies[med] -= 1;
  let curedCount = 0;

  for (const f of affected) {
    if (med === 'ichMed') {
      if (f.disease === 'ich') {
        f.disease = 'none';
        curedCount += 1;
      }
      f.health = Math.min(100, f.health + 15);
    } else if (med === 'fungalMed') {
      if (f.disease === 'fungal') {
        f.disease = 'none';
        curedCount += 1;
      }
      f.health = Math.min(100, f.health + 18);
    } else {
      if (f.disease !== 'none') {
        f.disease = 'none';
        curedCount += 1;
      }
      f.health = Math.min(100, f.health + 25);
    }
  }

  if (med === 'bioCure') {
    const wKey = zone === 'sell' ? 'sell' : zone === 'tank2' ? 'tank2' : 'tank1';
    state.waterQuality[wKey] = Math.min(100, state.waterQuality[wKey] + 25);
  }

  return {
    state,
    ok: true,
    message: curedCount > 0 ? `Treated tank & cured ${curedCount} fish!` : 'Applied tonic & boosted fish health!',
  };
}

export function applyHormoneToFish(
  inputState: GameState,
  hormone: 'growthHormone' | 'fertilityDrops',
  fishId: string,
): { state: GameState; ok: boolean; message: string } {
  const state = cloneState(inputState);
  if (state.supplies[hormone] <= 0) {
    return { state: inputState, ok: false, message: 'Out of stock! Buy more in Supplies & Lab.' };
  }

  const fish = state.fish.find((f) => f.id === fishId && !f.dead);
  if (!fish) {
    return { state: inputState, ok: false, message: 'Select a living fish first.' };
  }

  if (hormone === 'growthHormone') {
    if (fish.age >= 20) {
      return { state: inputState, ok: false, message: 'This fish is already an adult!' };
    }
    state.supplies.growthHormone -= 1;
    fish.age = 22;
    fish.sellPrice = computeFishBaseValue(fish);
    return { state, ok: true, message: 'Instant growth! Fish matured to Adult.' };
  }

  // Fertility drops
  state.supplies.fertilityDrops -= 1;
  fish.breedCooldown = 0;
  if (fish.pregnant) {
    fish.pregnancyTimer = 0.2;
    return { state, ok: true, message: 'Eggs are dropping right now!' };
  }
  return { state, ok: true, message: 'Fertility boosted! Ready to breed immediately.' };
}

export function buySupplyItem(
  inputState: GameState,
  itemId: (typeof SUPPLY_ITEMS)[number]['id'],
): { state: GameState; ok: boolean; message: string } {
  const def = SUPPLY_ITEMS.find((s) => s.id === itemId);
  if (!def) return { state: inputState, ok: false, message: 'Item not found.' };
  if (inputState.coins < def.price) {
    return { state: inputState, ok: false, message: `Need $${def.price} (you have $${inputState.coins}).` };
  }
  const state = cloneState(inputState);
  state.coins -= def.price;
  state.supplies[itemId] += def.packSize;
  if (itemId === 'nutritiousFood') state.activeFood = 'nutritious';
  if (itemId === 'miracleFood') state.activeFood = 'miracle';
  return { state, ok: true, message: `Bought ${def.name} (+${def.packSize})!` };
}

export function buyResearchUpgrade(
  inputState: GameState,
  track: keyof ResearchLevels,
): { state: GameState; ok: boolean; message: string } {
  const currentLevel = inputState.research[track];
  if (currentLevel >= 4) {
    return { state: inputState, ok: false, message: 'Already at max level!' };
  }
  const nextLevel = (currentLevel + 1) as 2 | 3 | 4;
  const def = RESEARCH_TRACKS[track].find((r) => r.level === nextLevel);
  if (!def) return { state: inputState, ok: false, message: 'Upgrade not found.' };
  if (inputState.coins < def.cost) {
    return { state: inputState, ok: false, message: `Need $${def.cost}.` };
  }
  const state = cloneState(inputState);
  state.coins -= def.cost;
  state.research[track] = nextLevel;
  return { state, ok: true, message: `Unlocked ${def.title}!` };
}

export function buyAerationUpgrade(inputState: GameState): { state: GameState; ok: boolean; message: string } {
  const nextLv = inputState.hardware.aeration + 1;
  const def = AERATION_UPGRADES.find((a) => a.level === nextLv);
  if (!def) return { state: inputState, ok: false, message: 'Filtration already maxed!' };
  if (inputState.coins < def.cost) return { state: inputState, ok: false, message: `Need $${def.cost}.` };
  const state = cloneState(inputState);
  state.coins -= def.cost;
  state.hardware.aeration = nextLv as 1 | 2 | 3;
  return { state, ok: true, message: `Installed ${def.name}!` };
}

export function buyHeaterUpgrade(inputState: GameState): { state: GameState; ok: boolean; message: string } {
  const nextLv = inputState.hardware.heater + 1;
  const def = HEATER_UPGRADES.find((h) => h.level === nextLv);
  if (!def) return { state: inputState, ok: false, message: 'Lighting & Heater already maxed!' };
  if (inputState.coins < def.cost) return { state: inputState, ok: false, message: `Need $${def.cost}.` };
  const state = cloneState(inputState);
  state.coins -= def.cost;
  state.hardware.heater = nextLv as 1 | 2 | 3;
  return { state, ok: true, message: `Installed ${def.name}!` };
}

export function buyTank2Expansion(inputState: GameState): { state: GameState; ok: boolean; message: string } {
  if (inputState.hardware.tank2Unlocked) {
    return { state: inputState, ok: false, message: 'Tank 2 is already unlocked!' };
  }
  if (inputState.coins < TANK2_COST) {
    return { state: inputState, ok: false, message: `Need $${TANK2_COST}.` };
  }
  const state = cloneState(inputState);
  state.coins -= TANK2_COST;
  state.hardware.tank2Unlocked = true;
  return { state, ok: true, message: 'Unlocked Main Tank 2 (+20 fish capacity)!' };
}

export function buyDecoration(
  inputState: GameState,
  decoId: DecorationId,
): { state: GameState; ok: boolean; message: string } {
  if (inputState.decorations.includes(decoId)) {
    return { state: inputState, ok: false, message: 'Already placed in your tanks!' };
  }
  const def = DECORATIONS_LIST.find((d) => d.id === decoId);
  if (!def) return { state: inputState, ok: false, message: 'Decoration not found.' };
  if (inputState.coins < def.cost) return { state: inputState, ok: false, message: `Need $${def.cost}.` };
  const state = cloneState(inputState);
  state.coins -= def.cost;
  state.decorations.push(decoId);
  return { state, ok: true, message: `Added ${def.name} to your aquariums!` };
}

export function buyStarterEgg(
  inputState: GameState,
  rng: RngFn = Math.random,
): { state: GameState; ok: boolean; message: string } {
  const living = inputState.fish.filter((f) => !f.dead).length;
  const freeRescue = living === 0 && inputState.eggs.length === 0 && inputState.coins < 25;
  const price = freeRescue ? 0 : 25;
  if (inputState.coins < price) {
    return { state: inputState, ok: false, message: `Need $${price}.` };
  }
  if (countFishInZone(inputState, 'tank1') >= TANK_CAPACITY) {
    return { state: inputState, ok: false, message: 'Tank 1 is full!' };
  }

  const state = cloneState(inputState);
  state.coins -= price;
  const finA = Math.floor(rng() * 4);
  const finB = Math.floor(rng() * 4);
  const spA = Math.floor(rng() * 4);
  const spB = Math.floor(rng() * 4);
  const fish = createFish({
    visibleFin: finA,
    hiddenFin: finB,
    visibleSpecies: spA,
    hiddenSpecies: spB,
    age: 20,
    zone: 'tank1',
    rng,
  });
  state.fish.push(fish);
  registerDiscovery(state, fish.visibleFin, fish.visibleSpecies);
  return {
    state,
    ok: true,
    message: freeRescue
      ? `Rescue ${getFishFullName(finA, spA)} added to Tank 1!`
      : `Adopted adult ${getFishFullName(finA, spA)} in Tank 1!`,
  };
}

export function getActiveMagicBuffCount(state: GameState): number {
  return state.discoveredMagicFish.length;
}

export function hasDiscoveredMagic(state: GameState, id: MagicBuffId): boolean {
  return state.discoveredMagicFish.includes(id);
}
