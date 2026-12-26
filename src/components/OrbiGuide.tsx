import React, { useState } from 'react';
import { ISLANDS, IslandId } from '../data/islands.ts';

export type OrbiMood =
  | 'idle'
  | 'swim'
  | 'wave'
  | 'wink'
  | 'thumbs-up'
  | 'celebrate'
  | 'think'
  | 'confused';

interface OrbiGuideProps {
  selectedId: IslandId | null;
  mood: OrbiMood;
  wardrobe: string;
  customMessage: string | null;
  tiltEnabled: boolean;
  focusSecondsLeft: number | null;
  onTapOrbi: () => void;
  onGuideNext: () => void;
  onAskFact: () => void;
  onAskStudyTip: () => void;
  onToggleTilt: () => void;
  onToggleFocus: () => void;
}

const GENERAL_TIPS = [
  'Hi! I’m Orbi! Tap any floating island to fly there!',
  'Every completed quest adds a star to your Dream Constellation!',
  'Spot a shooting comet? Tap it to collect an AI fact!',
  'Everything you create stays safely on this device.',
];

const MOOD_BADGE: Record<OrbiMood, string> = {
  idle: '✨',
  swim: '🌊',
  wave: '👋',
  wink: '😉',
  'thumbs-up': '👍',
  celebrate: '🎉',
  think: '💭',
  confused: '🤔',
};

export default function OrbiGuide({
  selectedId,
  mood,
  wardrobe,
  customMessage,
  tiltEnabled,
  focusSecondsLeft,
  onTapOrbi,
  onGuideNext,
  onAskFact,
  onAskStudyTip,
  onToggleTilt,
  onToggleFocus,
}: OrbiGuideProps) {
  const [minimized, setMinimized] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const selectedIsland = ISLANDS.find((i) => i.id === selectedId);
  const bubbleText =
    customMessage ||
    (selectedIsland
      ? `${selectedIsland.emoji} ${selectedIsland.name}: Tap "Open Now" or explore!`
      : GENERAL_TIPS[tipIndex]);

  const handleOrbiClick = () => {
    setTipIndex((i) => (i + 1) % GENERAL_TIPS.length);
    setMinimized(false);
    onTapOrbi();
  };

  return (
    <div className="orbi-companion-wrap">
      <button
        type="button"
        className={`orbi-companion-btn mood-${mood} wardrobe-${wardrobe}`}
        onClick={handleOrbiClick}
        aria-label="Tap Orbi for a tip"
      >
        <img
          src="/orbi.png"
          alt="Orbi"
          className="orbi-companion-img"
        />
        <span className="orbi-mood-badge" aria-hidden="true">
          {MOOD_BADGE[mood]}
        </span>
        {wardrobe === 'gold-cap' && (
          <span className="orbi-wardrobe-badge" title="Gold Star Cap">
            ⭐
          </span>
        )}
        {wardrobe === 'cyber-hoodie' && (
          <span className="orbi-wardrobe-badge" title="AI Builder Badge">
            🚀
          </span>
        )}
      </button>

      {!minimized && (
        <div className="orbi-speech-bubble" role="status" aria-live="polite">
          <div className="orbi-speech-top">
            <div className="orbi-speech-text">{bubbleText}</div>
            <button
              type="button"
              className="orbi-bubble-close"
              onClick={() => setMinimized(true)}
              aria-label="Hide Orbi speech"
            >
              ✕
            </button>
          </div>

          <div className="orbi-ultra-actions">
            <button
              type="button"
              className="orbi-ultra-chip"
              onClick={onGuideNext}
            >
              🧭 Guide Me
            </button>
            <button
              type="button"
              className="orbi-ultra-chip"
              onClick={onAskFact}
            >
              💡 AI Fact
            </button>
            <button
              type="button"
              className="orbi-ultra-chip"
              onClick={onAskStudyTip}
            >
              🎯 Study Tip
            </button>
            <button
              type="button"
              className={`orbi-ultra-chip ${tiltEnabled ? 'is-on' : ''}`}
              onClick={onToggleTilt}
            >
              📱 Tilt {tiltEnabled ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className={`orbi-ultra-chip ${focusSecondsLeft !== null ? 'is-on' : ''}`}
              onClick={onToggleFocus}
            >
              ⏱️{' '}
              {focusSecondsLeft !== null
                ? `${Math.floor(focusSecondsLeft / 60)}:${String(focusSecondsLeft % 60).padStart(2, '0')}`
                : '15m Focus'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
