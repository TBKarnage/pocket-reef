export type TankZone = 'tank1' | 'tank2' | 'iso' | 'sell';

export type MainViewTab = 'tank1' | 'tank2' | 'sell' | 'lab' | 'fishpedia';

export type GameSpeed = 0 | 1 | 2 | 4;

export type DiseaseState = 'none' | 'ich' | 'fungal';

export type FoodType = 'basic' | 'nutritious' | 'miracle';

export type LifeStage = 'fry' | 'adult' | 'elderly';

export type BodyShapeKey =
  | 'oval'
  | 'round'
  | 'slender'
  | 'dart'
  | 'deep'
  | 'catfish'
  | 'leaf'
  | 'stick'
  | 'arrow'
  | 'pike'
  | 'shark'
  | 'angel'
  | 'snooper'
  | 'fathead'
  | 'quicksilver'
  | 'manta'
  | 'spined'
  | 'comet'
  | 'flash'
  | 'fabled'
  | 'sunfish';

export type FinStyleKey =
  | 'common'
  | 'spot'
  | 'tiger'
  | 'striped'
  | 'greenfin'
  | 'wasp'
  | 'speckled'
  | 'razor'
  | 'silky'
  | 'sailfin'
  | 'ribbon'
  | 'fan'
  | 'twin'
  | 'crimson'
  | 'flag'
  | 'plumetail'
  | 'golden'
  | 'diamond'
  | 'crown'
  | 'rainbow'
  | 'imperial';

export interface SpeciesDef {
  id: number;
  key: BodyShapeKey;
  name: string;
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  basePrice: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  parentCombinations: Array<[number, number]>;
}

export interface FinDef {
  id: number;
  key: FinStyleKey;
  name: string;
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  basePrice: number;
  finColor: string;
  patternColor: string;
  parentCombinations: Array<[number, number]>;
}

export type MagicBuffId =
  | 'fertility'
  | 'sustenance'
  | 'curing'
  | 'health'
  | 'growth'
  | 'mutations'
  | 'ultimate';

export interface MagicFishDef {
  id: MagicBuffId;
  title: string;
  finId: number;
  speciesId: number;
  auraColor: string;
  buffDescription: string;
  hint: string;
}

export interface Fish {
  id: string;
  name?: string;
  visibleFin: number;
  hiddenFin: number;
  visibleSpecies: number;
  hiddenSpecies: number;
  age: number; // 0..100+
  health: number; // 0..100
  hunger: number; // 0..100 (0=full, 100=starving)
  pregnant: boolean;
  pregnancyTimer: number; // sim seconds remaining
  pregnancyPartner?: {
    visibleFin: number;
    hiddenFin: number;
    visibleSpecies: number;
    hiddenSpecies: number;
  };
  breedCooldown: number; // sim seconds before can breed again
  disease: DiseaseState;
  inbred: boolean;
  dead: boolean;
  zone: TankZone;
  isoReturnTank: 'tank1' | 'tank2';
  sellPrice: number;
  // Normalized 0..1 tank coordinates & velocity for smooth rendering
  x: number;
  y: number;
  vx: number;
  vy: number;
  swimPhase: number;
  wanderTimer: number;
  targetX: number;
  targetY: number;
}

export interface FoodParticle {
  id: string;
  zone: 'tank1' | 'tank2' | 'iso' | 'sell';
  foodType: FoodType;
  x: number;
  y: number;
  vy: number;
  wobblePhase: number;
}

export interface EggEntity {
  id: string;
  zone: 'tank1' | 'tank2' | 'iso' | 'sell';
  isoReturnTank: 'tank1' | 'tank2';
  x: number;
  y: number;
  hatchTimer: number; // sim seconds remaining
  offspring: Array<{
    visibleFin: number;
    hiddenFin: number;
    visibleSpecies: number;
    hiddenSpecies: number;
    inbred: boolean;
  }>;
}

export type CustomerReaction = 'browsing' | 'interested' | 'too_expensive' | 'not_interested' | 'bought';

export interface Customer {
  id: string;
  name: string;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  x: number; // 0..1 storefront position
  targetX: number;
  state: 'entering' | 'inspecting' | 'leaving';
  inspectTimer: number;
  reaction: CustomerReaction;
  bubbleText: string;
  inspectedFishIds: string[];
  targetFishId?: string;
}

export interface FloatingToast {
  id: string;
  eventType?: 'eat' | 'breed' | 'hatch' | 'sale' | 'magic' | 'death' | 'disease' | 'info';
  zone: TankZone | 'global';
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

export type DecorationId = 'kelp' | 'coral' | 'castle' | 'chest' | 'anemone';

export interface SuppliesInventory {
  nutritiousFood: number;
  miracleFood: number;
  ichMed: number;
  fungalMed: number;
  bioCure: number;
  growthHormone: number;
  fertilityDrops: number;
}

export interface ResearchLevels {
  environment: 1 | 2 | 3 | 4;
  food: 1 | 2 | 3 | 4;
  advertising: 1 | 2 | 3 | 4;
}

export interface TankHardware {
  aeration: 0 | 1 | 2 | 3;
  heater: 0 | 1 | 2 | 3;
  tank2Unlocked: boolean;
}

export interface GameState {
  version: number;
  coins: number;
  totalEarned: number;
  totalSold: number;
  speed: GameSpeed;
  activeFood: FoodType;
  lastActiveTimestamp: number;
  simTimeSeconds: number;
  waterQuality: {
    tank1: number; // 0..100
    tank2: number; // 0..100
    sell: number; // 0..100
  };
  fish: Fish[];
  foodParticles: FoodParticle[];
  eggs: EggEntity[];
  customers: Customer[];
  customerSpawnTimer: number;
  supplies: SuppliesInventory;
  research: ResearchLevels;
  hardware: TankHardware;
  decorations: DecorationId[];
  discoveredCombos: string[]; // "finId:speciesId"
  discoveredMagicFish: MagicBuffId[];
  saturation: Record<string, number>; // "finId:speciesId" -> recent sales count (decays over time)
  bannerMessage: string | null;
}

export interface FeedbackReport {
  id: string;
  type: 'bug' | 'idea';
  createdAt: string;
  bugCategory?: string;
  activityContext?: string;
  note: string;
  appVersion: string;
}
