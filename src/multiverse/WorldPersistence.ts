import { IslandId } from '../data/islands.ts';

export type WorldLocationId = 'hub' | IslandId;

const MULTIVERSE_STATE_KEY = 'orbi_multiverse_state_v1';

export interface MultiverseState {
  lastWorld: WorldLocationId;
  discoveredLocations: string[];
}

export function loadMultiverseState(): MultiverseState {
  try {
    const raw = localStorage.getItem(MULTIVERSE_STATE_KEY);
    if (!raw) return { lastWorld: 'hub', discoveredLocations: [] };
    return {
      lastWorld: 'hub',
      discoveredLocations: [],
      ...JSON.parse(raw),
    };
  } catch {
    return { lastWorld: 'hub', discoveredLocations: [] };
  }
}

export function saveMultiverseState(state: MultiverseState): void {
  try {
    localStorage.setItem(MULTIVERSE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clampToWorldBoundary(
  x: number,
  z: number,
  maxRadius: number
): { x: number; z: number; hitBoundary: boolean } {
  const dist = Math.hypot(x, z);
  if (dist <= maxRadius) return { x, z, hitBoundary: false };
  const s = maxRadius / dist;
  return { x: x * s, z: z * s, hitBoundary: true };
}
