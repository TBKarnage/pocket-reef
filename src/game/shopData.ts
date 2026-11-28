import type { GameIconName } from '../components/GameIcon';
import type { DecorationId, ResearchLevels } from './types';

export interface SupplyItemDef {
  id:
    | 'nutritiousFood'
    | 'miracleFood'
    | 'ichMed'
    | 'fungalMed'
    | 'bioCure'
    | 'growthHormone'
    | 'fertilityDrops';
  name: string;
  price: number;
  packSize: number;
  icon: GameIconName;
  category: 'food' | 'medicine' | 'hormone';
  description: string;
}

export const SUPPLY_ITEMS: readonly SupplyItemDef[] = [
  {
    id: 'nutritiousFood',
    name: 'Nutritious Flakes',
    price: 25,
    packSize: 20,
    icon: 'nutritiousFood',
    category: 'food',
    description: 'Relieves moderate hunger and restores +4 HP per flake.',
  },
  {
    id: 'miracleFood',
    name: 'Miracle Food',
    price: 70,
    packSize: 15,
    icon: 'miracleFood',
    category: 'food',
    description: 'Fully fills hunger, restores +12 HP, and accelerates fry growth.',
  },
  {
    id: 'ichMed',
    name: 'Ich Drops',
    price: 35,
    packSize: 1,
    icon: 'ichMed',
    category: 'medicine',
    description: 'Cures white-spot Ich infection in the active tank and heals +15 HP.',
  },
  {
    id: 'fungalMed',
    name: 'Anti-Fungal Tonic',
    price: 50,
    packSize: 1,
    icon: 'fungalMed',
    category: 'medicine',
    description: 'Stops contagious Fungal patches in the active tank and heals +18 HP.',
  },
  {
    id: 'bioCure',
    name: 'Bio-Cure Elixir',
    price: 85,
    packSize: 1,
    icon: 'bioCure',
    category: 'medicine',
    description: 'Cures all diseases in the tank, boosts water quality +25%, and heals +25 HP.',
  },
  {
    id: 'growthHormone',
    name: 'Growth Hormone',
    price: 60,
    packSize: 1,
    icon: 'growthHormone',
    category: 'hormone',
    description: 'Instantly matures a selected Baby/Fry straight into an Adult!',
  },
  {
    id: 'fertilityDrops',
    name: 'Fertility Drops',
    price: 55,
    packSize: 1,
    icon: 'fertilityDrops',
    category: 'hormone',
    description: 'Resets breed cooldown & triggers instant egg laying for a pregnant fish.',
  },
];

export interface ResearchLevelDef {
  level: 1 | 2 | 3 | 4;
  cost: number;
  title: string;
  summary: string;
}

export const RESEARCH_TRACKS: Record<keyof ResearchLevels, readonly ResearchLevelDef[]> = {
  environment: [
    {
      level: 1,
      cost: 0,
      title: 'Freshwater Basics (Lv 1)',
      summary: 'Supports Tiers 1–3 species safely.',
    },
    {
      level: 2,
      cost: 220,
      title: 'Reef Chemistry (Lv 2)',
      summary: 'Unlocks survival viability for Tiers 4–5 fish.',
    },
    {
      level: 3,
      cost: 620,
      title: 'Deep Ocean Habitat (Lv 3)',
      summary: 'Unlocks survival viability for Tier 6 rare species.',
    },
    {
      level: 4,
      cost: 1450,
      title: 'Mystic Biosphere (Lv 4)',
      summary: 'Unlocks survival viability for Tier 7 & Ultimate Magic Fish.',
    },
  ],
  food: [
    {
      level: 1,
      cost: 0,
      title: 'Standard Nutrition (Lv 1)',
      summary: 'Baseline flake nutrition & hunger rate.',
    },
    {
      level: 2,
      cost: 180,
      title: 'Vitamin Enriched (Lv 2)',
      summary: '+25% food efficiency & 15% slower hunger.',
    },
    {
      level: 3,
      cost: 480,
      title: 'Omega Reef Blend (Lv 3)',
      summary: '+50% food efficiency & 30% slower hunger.',
    },
    {
      level: 4,
      cost: 1100,
      title: 'Golden Plankton Formula (Lv 4)',
      summary: '+80% food efficiency & 45% slower hunger.',
    },
  ],
  advertising: [
    {
      level: 1,
      cost: 0,
      title: 'Window Sign (Lv 1)',
      summary: 'Steady neighborhood visitors in the Sell Shop.',
    },
    {
      level: 2,
      cost: 200,
      title: 'Local Aquarium Flyers (Lv 2)',
      summary: 'Faster customer traffic & higher price tolerance.',
    },
    {
      level: 3,
      cost: 540,
      title: 'Reef Radio Ads (Lv 3)',
      summary: 'High foot traffic & collectors pay premium prices.',
    },
    {
      level: 4,
      cost: 1250,
      title: 'National Aqua-Expo (Lv 4)',
      summary: 'Bustling shop & maximum buyer willingness to pay.',
    },
  ],
};

export function getMaxSurvivableTier(envLevel: 1 | 2 | 3 | 4): number {
  switch (envLevel) {
    case 1:
      return 3;
    case 2:
      return 5;
    case 3:
      return 6;
    case 4:
      return 7;
  }
}

export const AERATION_UPGRADES = [
  { level: 1, cost: 140, name: 'Air Stone Bubbler', summary: 'Slows water decay 25% & cuts disease chance.' },
  { level: 2, cost: 360, name: 'Bio-Canister Filter', summary: 'Slows water decay 50% & adds crisp bubble streams.' },
  { level: 3, cost: 820, name: 'UV Reef Purifier', summary: 'Slows water decay 75% & strongly guards against disease.' },
] as const;

export const HEATER_UPGRADES = [
  { level: 1, cost: 130, name: 'Thermal Tube', summary: '+12% mutation odds & warmer tank light.' },
  { level: 2, cost: 340, name: 'Full-Spectrum Lamp', summary: '+24% mutation odds & boosts Sell Shop appeal.' },
  { level: 3, cost: 780, name: 'Solar Reef Array', summary: '+38% mutation odds & radiant caustic sunbeams.' },
] as const;

export const TANK2_COST = 350;

export interface DecorationDef {
  id: DecorationId;
  name: string;
  cost: number;
  icon: GameIconName;
  appealBonus: number;
  description: string;
}

export const DECORATIONS_LIST: readonly DecorationDef[] = [
  {
    id: 'kelp',
    name: 'Emerald Kelp Forest',
    cost: 90,
    icon: 'kelp',
    appealBonus: 1,
    description: 'Swaying underwater kelp that calms fish & boosts shop traffic.',
  },
  {
    id: 'coral',
    name: 'Sunset Coral Arch',
    cost: 170,
    icon: 'coral',
    appealBonus: 2,
    description: 'Vibrant reef arch attracting curious collectors.',
  },
  {
    id: 'castle',
    name: 'Sunken Castle',
    cost: 280,
    icon: 'castle',
    appealBonus: 3,
    description: 'Classic 2000s aquarium centerpiece with passive HP regen.',
  },
  {
    id: 'chest',
    name: 'Bubbling Treasure Chest',
    cost: 420,
    icon: 'chest',
    appealBonus: 4,
    description: 'Opens periodically with bubbles & increases shop appeal.',
  },
  {
    id: 'anemone',
    name: 'Glowing Star Anemone',
    cost: 650,
    icon: 'anemone',
    appealBonus: 5,
    description: 'Bioluminescent reef bloom that keeps fish happy & thriving.',
  },
];
