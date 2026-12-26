import React from 'react';
import { ISLANDS } from '../../data/islands.js';

export default function BottomNav({
  activeIslandId,
  isMobile,
  onSelectIsland,
  onResetView,
}) {
  return (
    <nav className="bottom-nav" aria-label="Universe sections">
      <div className="bottom-nav-inner">
        {!isMobile && (
          <button
            type="button"
            className={`nav-btn home-btn ${!activeIslandId ? 'is-active' : ''}`}
            onClick={onResetView}
            aria-label="View entire universe"
          >
            <span>🌌</span>
            <span>Universe</span>
          </button>
        )}

        {ISLANDS.map((island) => (
          <button
            key={island.id}
            type="button"
            className={`nav-btn ${activeIslandId === island.id ? 'is-active' : ''}`}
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
