
export enum CardType {
  POKEMON = 'POKEMON',
  SPONGEBOB = 'SPONGEBOB',
  ROBLOX = 'ROBLOX'
}

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export enum Rarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  LEGENDARY = 'LEGENDARY'
}

export enum ElementType {
  NORMAL = 'NORMAL',
  FIRE = 'FIRE',
  WATER = 'WATER',
  ELECTRIC = 'ELECTRIC',
  GRASS = 'GRASS',
  PSYCHIC = 'PSYCHIC'
}

export interface AbilityDef {
  name: string;
  description: string;
  type: 'damage_aoe' | 'stun_aoe';
  value: number; // Damage amount or Duration (ms)
  radius: number; // Tile radius
  cooldown: number; // ms
  cost: number;
}

export interface TowerDef {
  id: string;
  name: string;
  description: string;
  damage: number;
  range: number;
  speed: number; // Attacks per second
  cost: number;
  type: CardType;
  element: ElementType;
  rarity: Rarity;
  tags: string[];
  color: string;
  image?: string;
  specialEffect?: 'freeze';
  ability?: AbilityDef;
}

export interface PlacedTower extends TowerDef {
  instanceId: string;
  x: number;
  y: number;
  lastAttackTime: number;
  lastAbilityTime: number;
  level: number;
  // Synergy stats
  synergyStack: number;
  damageMultiplier: number;
  speedMultiplier: number;
  rangeMultiplier: number;
  // Competitive stats
  totalDamage: number;
  kills: number;
}

export interface Enemy {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  speed: number; // Tiles per second
  element: ElementType;
  tags: string[];
  pathId: number; // Index of the path this enemy follows
  pathIndex: number; // Current progress along the path nodes
  progress: number; // 0.0 to 1.0 between current node and next node
  reward: number;
  color: string;
  frozen?: boolean;
  freezeExpiration?: number;
  stunned?: boolean;
  stunExpiration?: number;
  rotation: number; // Current rotation in radians
  lastHitTime?: number; // Timestamp of last damage taken
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  damage: number;
  element: ElementType;
  speed: number;
  color: string;
  hit: boolean;
  angle: number; // in radians
  effect?: 'freeze';
  sourceId: string; // To track damage back to tower
  isCrit: boolean;
}

export interface VisualEffect {
  id: string;
  x: number;
  y: number;
  type: 'muzzle' | 'hit' | 'upgrade' | 'text' | 'synergy' | 'ability_ring';
  text?: string; // Content for text effects
  startTime: number;
  duration: number;
  color: string;
  radius?: number; // for ability rings
  rotation?: number; // Angle in radians for directional effects
  scale?: number;
}

export interface Wave {
  id: number;
  enemies: {
    type: 'basic' | 'fast' | 'tank' | 'boss';
    count: number;
    interval: number;
  }[];
  reward: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
