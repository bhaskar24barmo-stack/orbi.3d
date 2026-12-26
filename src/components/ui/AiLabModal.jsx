import React, { useState } from 'react';

const ROUND1_TRAIN = [
  { id: 'c1', emoji: '🐠', label: 'Orange Clownfish', answer: 'ocean' },
  { id: 'c2', emoji: '🐡', label: 'Orange Pufferfish', answer: 'ocean' },
  { id: 'c3', emoji: '🌑', label: 'Grey Space Rock', answer: 'space' },
  { id: 'c4', emoji: '🌕', label: 'Pale Moon Stone', answer: 'space' },
];

const ROUND2_EXTRA = [
  { id: 'c5', emoji: '🐙', label: 'Purple Octopus', answer: 'ocean' },
  { id: 'c6', emoji: '🐋', label: 'Blue Whale', answer: 'ocean' },
  { id: 'c7', emoji: '☄️', label: 'Glowing Comet', answer: 'space' },
  { id: 'c8', emoji: '🛸', label: 'Metal Spaceship', answer: 'space' },
];

const TEST_CARDS = [
  { id: 't1', emoji: '🐢', label: 'Green Sea Turtle', answer: 'ocean', tricky: true },
  { id: 't2', emoji: '🐬', label: 'Blue Dolphin', answer: 'ocean', tricky: true },
  { id: 't3', emoji: '💎', label: 'Crystal Meteor', answer: 'space', tricky: true },
  { id: 't4', emoji: '🌑', label: 'Grey Asteroid', answer: 'space', tricky: false },
];

export default function AiLabModal({
  aiLabCompleted,
  onCompleteRound1,
  onCompleteRound2,
  onSetExpression,
  onClose,
}) {
  const [step, setStep] = useState(aiLabCompleted ? 'done' : 'intro');
  const [round1Labels, setRound1Labels] = useState({});
  const [round2Labels, setRound2Labels] = useState({});

  const allRound1Sorted = ROUND1_TRAIN.every((c) => round1Labels[c.id]);
  const allRound2Sorted = ROUND2_EXTRA.every((c) => round2Labels[c.id]);

  const handleRunTest1 = () => {
    onSetExpression('confused');
    onCompleteRound1(2);
    setStep('test1');
  };

  const handleRunTest2 = () => {
    onSetExpression('dancing');
    onCompleteRound2(4);
    setStep('done');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ailab-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="ailab-title">🔬 Discover ORBI: AI Lab</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close AI Lab"
          >
            ✕
          </button>
        </div>

        {step === 'intro' && (
          <div>
            <p style={{ fontSize: 16 }}>
              Welcome to the <strong>AI Lab</strong>! Today you will train{' '}
              <strong>Orbi</strong> to tell <strong>Ocean Friends</strong> apart
              from <strong>Space Objects</strong>.
            </p>
            <div className="card-item">
              🤖 <strong>Orbi says:</strong> “Right now my brain is empty!
              Sort these 4 pictures so I can learn.”
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setStep('train1')}
            >
              Start Training Orbi →
            </button>
          </div>
        )}

        {step === 'train1' && (
          <div>
            <p>
              <strong>Round 1:</strong> Sort all 4 example pictures for Orbi:
            </p>
            <div className="sort-list">
              {ROUND1_TRAIN.map((card) => (
                <div key={card.id} className="sort-row">
                  <div className="sort-card-label">
                    <span style={{ fontSize: 28 }}>{card.emoji}</span>
                    <span>{card.label}</span>
                  </div>
                  <div className="sort-btns">
                    <button
                      type="button"
                      className={`btn-soft ${round1Labels[card.id] === 'ocean' ? 'is-picked' : ''}`}
                      onClick={() =>
                        setRound1Labels((p) => ({ ...p, [card.id]: 'ocean' }))
                      }
                    >
                      🌊 Ocean
                    </button>
                    <button
                      type="button"
                      className={`btn-soft ${round1Labels[card.id] === 'space' ? 'is-picked' : ''}`}
                      onClick={() =>
                        setRound1Labels((p) => ({ ...p, [card.id]: 'space' }))
                      }
                    >
                      🌌 Space
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn-primary"
              disabled={!allRound1Sorted}
              onClick={handleRunTest1}
              style={{ marginTop: 12, opacity: allRound1Sorted ? 1 : 0.5 }}
            >
              Test Orbi! 🧪
            </button>
          </div>
        )}

        {step === 'test1' && (
          <div>
            <div className="card-item" style={{ border: '2px solid #ffd23f' }}>
              😵 <strong>Orbi is confused! Score: 2 / 4</strong>
              <p style={{ margin: '6px 0 0' }}>
                “Oops! I only saw <em>orange</em> fish and <em>grey</em> rocks,
                so I got confused by the Green Sea Turtle, Blue Dolphin,
                and Crystal Meteor!”
              </p>
            </div>

            <div className="sort-list">
              {TEST_CARDS.map((t) => (
                <div key={t.id} className="sort-row">
                  <div className="sort-card-label">
                    <span style={{ fontSize: 26 }}>{t.emoji}</span>
                    <span>{t.label}</span>
                  </div>
                  <span style={{ fontWeight: 800 }}>
                    {t.tricky ? '❓ Orbi guessed wrong!' : '✅ Correct'}
                  </span>
                </div>
              ))}
            </div>

            <p style={{ marginTop: 10 }}>
              <strong>Key AI Lesson:</strong> An AI needs{' '}
              <strong>varied examples</strong> (different colours, shapes, and
              types) to learn accurately!
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onSetExpression('idle');
                setStep('train2');
              }}
            >
              Add Varied Examples →
            </button>
          </div>
        )}

        {step === 'train2' && (
          <div>
            <p>
              <strong>Round 2:</strong> Give Orbi 4 more{' '}
              <em>varied</em> examples:
            </p>
            <div className="sort-list">
              {ROUND2_EXTRA.map((card) => (
                <div key={card.id} className="sort-row">
                  <div className="sort-card-label">
                    <span style={{ fontSize: 28 }}>{card.emoji}</span>
                    <span>{card.label}</span>
                  </div>
                  <div className="sort-btns">
                    <button
                      type="button"
                      className={`btn-soft ${round2Labels[card.id] === 'ocean' ? 'is-picked' : ''}`}
                      onClick={() =>
                        setRound2Labels((p) => ({ ...p, [card.id]: 'ocean' }))
                      }
                    >
                      🌊 Ocean
                    </button>
                    <button
                      type="button"
                      className={`btn-soft ${round2Labels[card.id] === 'space' ? 'is-picked' : ''}`}
                      onClick={() =>
                        setRound2Labels((p) => ({ ...p, [card.id]: 'space' }))
                      }
                    >
                      🌌 Space
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn-primary"
              disabled={!allRound2Sorted}
              onClick={handleRunTest2}
              style={{ marginTop: 12, opacity: allRound2Sorted ? 1 : 0.5 }}
            >
              Re-Test Orbi! 🚀
            </button>
          </div>
        )}

        {step === 'done' && (
          <div>
            <div className="card-item" style={{ border: '2px solid #00e5ff' }}>
              🎉 <strong>4 / 4 Perfect! Orbi learned!</strong>
              <p style={{ margin: '6px 0 0' }}>
                “Woohoo! With varied examples, I recognized the sea turtle,
                blue dolphin, and crystal meteor! You lit up the AI Lab Island and
                earned the <strong>⭐ AI Builder Star</strong> sticker for my
                cap!”
              </p>
            </div>

            <p>
              ORBI helps students, especially from rural areas, go from AI
              learners to AI builders through structured lessons, hands-on
              activities, and real-world challenges.
            </p>

            <div className="row-wrap">
              <a
                href="https://example.com/orbi-platform"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ display: 'inline-block', textDecoration: 'none' }}
              >
                Visit ORBI Platform →
              </a>
              <button
                type="button"
                className="btn-soft"
                onClick={() => setStep('train1')}
              >
                Replay Mini-Game
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
