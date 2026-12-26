import React, { useState } from 'react';

export default function OrbiWelcomeBanner({ activeIsland, isMobile }) {
  const [minimized, setMinimized] = useState(false);

  if (minimized) {
    return (
      <div className="orbi-guide-wrap">
        <button
          type="button"
          className="orbi-reopen-btn"
          onClick={() => setMinimized(false)}
          aria-label="Show Orbi guide"
        >
          <span>🤖</span>
          <span>Ask Orbi</span>
        </button>
      </div>
    );
  }

  const message = activeIsland
    ? `${activeIsland.emoji} ${activeIsland.name}: ${activeIsland.tagline}!`
    : isMobile
      ? 'Hi! I’m Orbi! Swipe left or right to visit each island, then tap it to open!'
      : 'Hi! I’m Orbi! Drag to spin the universe, click any floating island to fly there, or use the menu below.';

  return (
    <div className="orbi-guide-wrap" role="status" aria-live="polite">
      <div className="orbi-bubble">
        <div className="orbi-avatar" aria-hidden="true">
          🤖
        </div>
        <div className="orbi-bubble-text">
          <strong>Orbi Guide</strong>
          <div>{message}</div>
        </div>
        <button
          type="button"
          className="orbi-close-btn"
          onClick={() => setMinimized(true)}
          aria-label="Hide Orbi message"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
