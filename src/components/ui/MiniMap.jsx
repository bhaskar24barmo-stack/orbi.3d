import React from 'react';
import { BOOST_RINGS, FACT_BUBBLES, ISLANDS } from '../../data/oceanWorld.js';

export default function MiniMap({ playerPos, discoveredFacts, litIslands }) {
  // Map world coordinates x: [-28, 28], z: [-28, 28] into a 100x100 SVG
  const toMapX = (x) => Math.max(8, Math.min(92, ((x + 28) / 56) * 100));
  const toMapY = (z) => Math.max(8, Math.min(92, ((z + 28) / 56) * 100));

  return (
    <div className="minimap-card" aria-label="Cosmic ocean mini-map">
      <svg viewBox="0 0 100 100" className="minimap-svg">
        {ISLANDS.map((island) => (
          <circle
            key={island.id}
            cx={toMapX(island.position[0])}
            cy={toMapY(island.position[2])}
            r="7.5"
            fill={litIslands[island.id] ? '#ffd23f' : '#6c4cf1'}
            stroke="#00e5ff"
            strokeWidth="1.6"
          />
        ))}

        {BOOST_RINGS.map((r) => (
          <circle
            key={r.id}
            cx={toMapX(r.position[0])}
            cy={toMapY(r.position[2])}
            r="2.4"
            fill="none"
            stroke="#00e5ff"
            strokeWidth="1.2"
          />
        ))}

        {FACT_BUBBLES.map(
          (f) =>
            !discoveredFacts.includes(f.id) && (
              <circle
                key={f.id}
                cx={toMapX(f.position[0])}
                cy={toMapY(f.position[2])}
                r="2.2"
                fill="#ffd23f"
              />
            )
        )}

        <circle
          cx={toMapX(playerPos.x)}
          cy={toMapY(playerPos.z)}
          r="4.2"
          fill="#ff70c8"
          stroke="#ffffff"
          strokeWidth="1.6"
        />
      </svg>
      <div className="minimap-label">6 Islands</div>
    </div>
  );
}
