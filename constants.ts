
import { CardType, Rarity, TowerDef, Wave, Point, ElementType } from './types';

// Grid size 16x8 (Wider Board)
export const GRID_W = 16;
export const GRID_H = 8;
export const TILE_SIZE = 64; // Visual size in pixels for calculations if needed

// Define multiple paths for complex routing
// Path 0: The "Looper" - Goes up, circles around a block, then exits.
// Path 1: The "Flank" - Splits down and takes a long detour.
// Both paths now converge at (15, 4) for the Pineapple Base
export const PATHS: Point[][] = [
  // Path 0
  [
    { x: 0, y: 2 }, 
    { x: 3, y: 2 }, 
    { x: 3, y: 1 }, // Loop Start
    { x: 6, y: 1 }, 
    { x: 6, y: 3 }, 
    { x: 3, y: 3 }, 
    { x: 3, y: 2 }, // Loop End (Back at start of loop zone)
    { x: 3, y: 5 }, // Break out of loop downwards
    { x: 8, y: 5 },
    { x: 8, y: 2 },
    { x: 12, y: 2 }, // Extended path
    { x: 12, y: 4 }, // Merge point
    { x: 15, y: 4 }  // Base (shifted right)
  ],
  // Path 1
  [
    { x: 0, y: 2 },
    { x: 2, y: 2 },
    { x: 2, y: 6 }, // Detour down
    { x: 12, y: 6 }, // Long bottom flank
    { x: 12, y: 4 }, // Merge
    { x: 15, y: 4 } // Base
  ]
];

export const TOWERS: TowerDef[] = [
  {
    id: 'pikachu',
    name: 'Pikachu',
    description: 'Fast electric shocks.',
    damage: 30, // Buffed from 20
    range: 3,
    speed: 1.5,
    cost: 50,
    type: CardType.POKEMON,
    element: ElementType.ELECTRIC,
    rarity: Rarity.COMMON,
    tags: ['POKEMON', 'ELECTRIC'],
    color: 'bg-yellow-400',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    ability: {
      name: 'Thunder Storm',
      description: 'Deals 60 damage to all enemies in range.', // Buffed ability
      type: 'damage_aoe',
      value: 60,
      radius: 3,
      cooldown: 5000,
      cost: 25
    }
  },
  {
    id: 'spongebob',
    name: 'SpongeBob',
    description: 'Rapid bubble blast.',
    damage: 15, // Buffed from 12
    range: 3.5,
    speed: 2.0,
    cost: 75,
    type: CardType.SPONGEBOB,
    element: ElementType.WATER,
    rarity: Rarity.COMMON,
    tags: ['SPONGEBOB', 'WATER', 'COOK'],
    color: 'bg-yellow-300',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/3/3b/SpongeBob_SquarePants_character.svg/1200px-SpongeBob_SquarePants_character.svg.png'
  },
  {
    id: 'plankton_bot',
    name: 'Plankton Bot',
    description: 'Reprogrammed drone.',
    damage: 12, // Buffed from 10
    range: 3,
    speed: 1.2,
    cost: 50,
    type: CardType.ROBLOX,
    element: ElementType.WATER,
    rarity: Rarity.COMMON,
    tags: ['ROBLOX', 'ROBOT', 'WATER'],
    color: 'bg-gray-500',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/81.png'
  },
  {
    id: 'sandy',
    name: 'Sandy',
    description: 'Long range lasso.',
    damage: 35, // Buffed from 30
    range: 5.5,
    speed: 0.9,
    cost: 110,
    type: CardType.SPONGEBOB,
    element: ElementType.NORMAL,
    rarity: Rarity.COMMON,
    tags: ['SPONGEBOB', 'MAMMAL', 'KARATE'],
    color: 'bg-gray-400',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png',
    ability: {
      name: 'Lasso Lockdown',
      description: 'Stuns enemies in a small area for 3s.',
      type: 'stun_aoe',
      value: 3000, // 3 seconds
      radius: 2,
      cooldown: 8000,
      cost: 40
    }
  },
  {
    id: 'charizard',
    name: 'Charizard',
    description: 'High damage burn.',
    damage: 120, // Buffed from 90
    range: 4,
    speed: 0.6, // Buffed speed slightly
    cost: 250,
    type: CardType.POKEMON,
    element: ElementType.FIRE,
    rarity: Rarity.RARE,
    tags: ['POKEMON', 'FIRE', 'DRAGON'],
    color: 'bg-orange-500',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png',
    ability: {
      name: 'Inferno',
      description: 'Massive fire damage (200) in area.',
      type: 'damage_aoe',
      value: 200,
      radius: 2.5,
      cooldown: 12000,
      cost: 75
    }
  },
  {
    id: 'squidward',
    name: 'Squidward',
    description: 'Bad music slows.',
    damage: 18,
    range: 4,
    speed: 1.0,
    cost: 160,
    type: CardType.SPONGEBOB,
    element: ElementType.WATER,
    rarity: Rarity.RARE,
    tags: ['SPONGEBOB', 'MUSIC', 'WATER'],
    color: 'bg-teal-300',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8f/Squidward_Tentacles.svg/1200px-Squidward_Tentacles.svg.png',
    specialEffect: 'freeze'
  },
  {
    id: 'mewtwo',
    name: 'Mewtwo',
    description: 'Psychic destruction.',
    damage: 450, // Buffed from 300
    range: 7,
    speed: 0.5,
    cost: 600,
    type: CardType.POKEMON,
    element: ElementType.PSYCHIC,
    rarity: Rarity.LEGENDARY,
    tags: ['POKEMON', 'PSYCHIC', 'LEGENDARY'],
    color: 'bg-purple-600',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png',
    ability: {
      name: 'Psystrike',
      description: 'Obliterate everything nearby (500 DMG).',
      type: 'damage_aoe',
      value: 500,
      radius: 4,
      cooldown: 15000,
      cost: 100
    }
  },
];

export const WAVES: Wave[] = [
  {
    id: 1,
    enemies: [{ type: 'basic', count: 8, interval: 1500 }],
    reward: 100
  },
  {
    id: 2,
    enemies: [
      { type: 'basic', count: 5, interval: 1200 },
      { type: 'fast', count: 6, interval: 1000 }
    ],
    reward: 130
  },
  {
    id: 3,
    enemies: [
      { type: 'tank', count: 3, interval: 3000 },
      { type: 'basic', count: 10, interval: 800 }
    ],
    reward: 180
  },
  {
    id: 4,
    enemies: [
      { type: 'fast', count: 20, interval: 600 }
    ],
    reward: 220
  },
  {
    id: 5,
    enemies: [
      { type: 'boss', count: 1, interval: 2000 },
      { type: 'basic', count: 15, interval: 800 }
    ],
    reward: 350
  },
  {
    id: 6,
    enemies: [
      { type: 'tank', count: 6, interval: 2500 },
      { type: 'fast', count: 15, interval: 500 }
    ],
    reward: 280
  },
  {
    id: 7,
    enemies: [
      { type: 'basic', count: 40, interval: 500 } // Swarm
    ],
    reward: 300
  },
  {
    id: 8,
    enemies: [
      { type: 'tank', count: 10, interval: 2000 },
      { type: 'boss', count: 1, interval: 5000 }
    ],
    reward: 450
  },
  {
    id: 9,
    enemies: [
      { type: 'fast', count: 40, interval: 300 },
      { type: 'basic', count: 20, interval: 500 }
    ],
    reward: 400
  },
  {
    id: 10,
    enemies: [
      { type: 'boss', count: 3, interval: 8000 },
      { type: 'tank', count: 15, interval: 1500 },
      { type: 'fast', count: 25, interval: 400 }
    ],
    reward: 1200
  }
];

export const ENEMY_TYPES = {
  // Drastic HP nerfs for "killable" request
  basic: { name: 'Plankton Bot', hp: 20, speed: 0.8, reward: 5, color: 'bg-green-500', element: ElementType.WATER, tags: ['ROBOT', 'WATER'] }, 
  fast: { name: 'Rocket Grunt', hp: 8, speed: 1.4, reward: 8, color: 'bg-red-500', element: ElementType.FIRE, tags: ['HUMAN', 'FIRE', 'TEAM_ROCKET'] }, 
  tank: { name: 'Big Noob', hp: 60, speed: 0.35, reward: 25, color: 'bg-yellow-600', element: ElementType.NORMAL, tags: ['ROBLOXIAN', 'NORMAL', 'HUMAN'] }, // HP Halved (120 -> 60)
  boss: { name: 'Flying Dutchman', hp: 500, speed: 0.25, reward: 500, color: 'bg-green-300', element: ElementType.GRASS, tags: ['GHOST', 'GRASS', 'FLYING'] }, // HP Halved (1200 -> 500), slowed
};
