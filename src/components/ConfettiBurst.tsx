import React from 'react';

const PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.2 + 3) % 96}%`,
  color: ['#ffd23f', '#35d6ff', '#ff8fc7', '#6c4cf1'][i % 4],
  delay: `${(i % 6) * 0.08}s`,
}));

export default function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {PIECES.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
