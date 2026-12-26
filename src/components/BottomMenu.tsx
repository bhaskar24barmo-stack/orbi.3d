import React from 'react';
import { ISLANDS, IslandId } from '../data/islands.ts';

interface BottomMenuProps {
  selectedId: IslandId | null;
  onSelectIsland: (id: IslandId) => void;
  onHome: () => void;
}

export default function BottomMenu({
  selectedId,
  onSelectIsland,
  onHome,
}: BottomMenuProps) {
  return (
    <nav className="bottom-menu" aria-label="Universe navigation">
      <div className="bottom-menu-inner">
        <button
          type="button"
          className={`menu-btn home-btn ${selectedId === null ? 'is-active' : ''}`}
          onClick={onHome}
          aria-label="Home overview"
        >
          <span aria-hidden="true">🌌</span>
          <span>Home</span>
        </button>

        {ISLANDS.map((island) => (
          <button
            key={island.id}
            type="button"
            className={`menu-btn ${selectedId === island.id ? 'is-active' : ''}`}
            onClick={() => onSelectIsland(island.id)}
          >
            <span aria-hidden="true">{island.emoji}</span>
            <span>{island.name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
