export type IslandId =
  | 'world'
  | 'future'
  | 'quests'
  | 'capsule'
  | 'vault'
  | 'orbi';

export interface IslandConfig {
  id: IslandId;
  name: string;
  emoji: string;
  color: string;
  terrainHex: string;
  accent: string;
  seed: number;
  position: [number, number, number];
}

export const UNIVERSE_RADIUS = 38;

const RAW_ISLANDS: Array<
  Omit<IslandConfig, 'position'> & { angle: number; yOffset: number }
> = [
  {
    id: 'world',
    name: 'My World',
    emoji: '🌍',
    color: '#0ea5e9',
    terrainHex: '#134e4a',
    accent: '#35d6ff',
    seed: 11,
    angle: 0,
    yOffset: 0,
  },
  {
    id: 'future',
    name: 'Future Me',
    emoji: '🔮',
    color: '#6c4cf1',
    terrainHex: '#1e1b4b',
    accent: '#35d6ff',
    seed: 23,
    angle: Math.PI / 3,
    yOffset: 3.5,
  },
  {
    id: 'quests',
    name: 'My Quests',
    emoji: '🚀',
    color: '#d97706',
    terrainHex: '#451a03',
    accent: '#ffd23f',
    seed: 37,
    angle: (2 * Math.PI) / 3,
    yOffset: -2.0,
  },
  {
    id: 'capsule',
    name: 'Time Capsule',
    emoji: '⏳',
    color: '#db2777',
    terrainHex: '#3b0764',
    accent: '#ff8fc7',
    seed: 51,
    angle: Math.PI,
    yOffset: 2.5,
  },
  {
    id: 'vault',
    name: 'Memory Vault',
    emoji: '🐋',
    color: '#0d9488',
    terrainHex: '#164e63',
    accent: '#35d6ff',
    seed: 67,
    angle: (4 * Math.PI) / 3,
    yOffset: -2.5,
  },
  {
    id: 'orbi',
    name: 'Discover ORBI',
    emoji: '🧠',
    color: '#7c3aed',
    terrainHex: '#2e1065',
    accent: '#ffd23f',
    seed: 83,
    angle: (5 * Math.PI) / 3,
    yOffset: 3.0,
  },
];

export const ISLANDS: IslandConfig[] = RAW_ISLANDS.map((item) => ({
  id: item.id,
  name: item.name,
  emoji: item.emoji,
  color: item.color,
  terrainHex: item.terrainHex,
  accent: item.accent,
  seed: item.seed,
  position: [
    Math.sin(item.angle) * UNIVERSE_RADIUS,
    item.yOffset,
    Math.cos(item.angle) * UNIVERSE_RADIUS,
  ],
}));
