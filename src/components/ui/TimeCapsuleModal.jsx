import React, { useState } from 'react';
import { todayISO } from '../../utils/profiles.js';

export default function TimeCapsuleModal({
  capsules,
  onUpdateCapsules,
  onSealCapsule,
  onClose,
}) {
  const [letter, setLetter] = useState('');
  const [openDate, setOpenDate] = useState('');
  const [error, setError] = useState('');

  const handleSeal = (e) => {
    e.preventDefault();
    if (!letter.trim() || !openDate) {
      setError('Write your letter and pick an opening date!');
      return;
    }
    setError('');
    onUpdateCapsules([...capsules, { t: letter.trim(), d: openDate }]);
    onSealCapsule();
    setLetter('');
    setOpenDate('');
  };

  const handleDelete = (idx) => {
    const next = [...capsules];
    next.splice(idx, 1);
    onUpdateCapsules(next);
  };

  const today = todayISO();

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="capsule-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="capsule-title">💌 Time Capsule Bubble</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Time Capsule"
          >
            ✕
          </button>
        </div>

        <p style={{ marginTop: 0 }}>
          Write a letter to your future self and seal it in a bubble until your
          chosen date!
        </p>

        {error && <div className="card-item error-box">{error}</div>}

        <form onSubmit={handleSeal}>
          <textarea
            rows={4}
            placeholder="Dear future me..."
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
          />
          <label style={{ display: 'block', marginTop: 6 }}>
            Open on:
            <input
              type="date"
              min={today}
              value={openDate}
              onChange={(e) => setOpenDate(e.target.value)}
            />
          </label>
          <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
            Seal in Bubble 🫧
          </button>
        </form>

        <div style={{ marginTop: 14 }}>
          {capsules.map((c, i) => {
            const unlocked = c.d <= today;
            return (
              <div
                key={i}
                className="card-item"
                style={{
                  border: unlocked ? '2px solid #ffd23f' : '2px solid #6c4cf1',
                }}
              >
                {unlocked ? (
                  <div>
                    <strong>📬 Unlocked ({c.d}):</strong>
                    <div style={{ marginTop: 4 }}>{c.t}</div>
                  </div>
                ) : (
                  <div>
                    🔒 <strong>Sealed Bubble</strong> — opens on{' '}
                    <strong>{c.d}</strong>
                  </div>
                )}
                <button
                  type="button"
                  className="btn-soft"
                  style={{ marginTop: 8, padding: '4px 10px', fontSize: 13 }}
                  onClick={() => handleDelete(i)}
                >
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
