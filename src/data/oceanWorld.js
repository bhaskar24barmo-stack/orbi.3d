export const ISLANDS = [
  {
    id: 'world',
    name: 'My World',
    emoji: '🎨',
    position: [0, 0, -20],
    color: '#6ddc6a',
    accent: '#ffd23f',
    tagline: 'Decorate your personal planet',
  },
  {
    id: 'future',
    name: 'Future Me',
    emoji: '🔮',
    position: [19, 1.2, -10],
    color: '#b48bff',
    accent: '#00e5ff',
    tagline: 'Look into the magic mirror',
  },
  {
    id: 'quests',
    name: 'My Quests',
    emoji: '🚀',
    position: [19, 0.5, 11],
    color: '#ffc247',
    accent: '#ff70c8',
    tagline: 'Rocket harbour & missions',
  },
  {
    id: 'capsule',
    name: 'Time Capsule',
    emoji: '💌',
    position: [0, 1.0, 20],
    color: '#ff85b3',
    accent: '#ffd23f',
    tagline: 'Seal a letter in a bubble',
  },
  {
    id: 'vault',
    name: 'Memory Vault',
    emoji: '🐚',
    position: [-19, 0.5, 11],
    color: '#4fd8c4',
    accent: '#ffd23f',
    tagline: 'Glowing shell cave gallery',
  },
  {
    id: 'orbi',
    name: 'Discover ORBI',
    emoji: '🔬',
    position: [-19, 1.2, -10],
    color: '#6c4cf1',
    accent: '#00e5ff',
    tagline: 'AI Lab & ORBI platform',
  },
];

export const BOOST_RINGS = [
  { id: 'ring-1', position: [0, 1.6, -9], rotation: [0, 0, 0], boostDir: [0, 0, -1] },
  { id: 'ring-2', position: [10, 1.8, -5], rotation: [0, -1.0, 0], boostDir: [0.85, 0, -0.5] },
  { id: 'ring-3', position: [10, 1.6, 6], rotation: [0, -2.1, 0], boostDir: [0.85, 0, 0.5] },
  { id: 'ring-4', position: [0, 1.6, 10], rotation: [0, Math.PI, 0], boostDir: [0, 0, 1] },
  { id: 'ring-5', position: [-10, 1.6, 6], rotation: [0, 2.1, 0], boostDir: [-0.85, 0, 0.5] },
  { id: 'ring-6', position: [-10, 1.8, -5], rotation: [0, 1.0, 0], boostDir: [-0.85, 0, -0.5] },
];

export const FACT_BUBBLES = [
  {
    id: 'fact-1',
    position: [-6, 2.2, -10],
    fact: 'AI learns patterns from examples — just like you learn by practicing!',
  },
  {
    id: 'fact-2',
    position: [6, 2.5, -10],
    fact: 'Diverse examples help AI work fairly for everyone, everywhere.',
  },
  {
    id: 'fact-3',
    position: [9, 2.4, 0],
    fact: 'You don’t need a fancy computer to start building with AI!',
  },
  {
    id: 'fact-4',
    position: [-9, 2.4, 0],
    fact: 'AI can help farmers check crop health and students learn in any language.',
  },
];

export const JELLYFISH_LANTERNS = [
  { position: [-11, 5.5, -16], color: '#00e5ff' },
  { position: [11, 6.2, -16], color: '#c9b6ff' },
  { position: [-13, 6.4, 16], color: '#ff70c8' },
  { position: [13, 5.8, 16], color: '#00e5ff' },
  { position: [0, 8.5, -28], color: '#ffd23f' },
];

export const BUBBLE_PLANETS = [
  { position: [-30, 10, -28], radius: 3.6, color: '#6c4cf1' },
  { position: [30, 12, -30], radius: 4.2, color: '#00b4d8' },
  { position: [0, 15, -42], radius: 5.5, color: '#432371' },
  { position: [28, 9, 26], radius: 3.8, color: '#ff70c8' },
];
