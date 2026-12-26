import React, { useState } from 'react';

export default function MyQuestsModal({
  quests,
  onUpdateQuests,
  onQuestCompleted,
  onClose,
}) {
  const [title, setTitle] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  const doneCount = quests.filter((q) => q.done).length;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onUpdateQuests([...quests, { t: title.trim(), done: false }]);
    setTitle('');
  };

  const toggleQuest = (idx, checked) => {
    const next = [...quests];
    next[idx] = { ...next[idx], done: checked };
    onUpdateQuests(next);
    if (checked) {
      setCelebrating(true);
      onQuestCompleted();
      setTimeout(() => setCelebrating(false), 2400);
    }
  };

  const deleteQuest = (idx) => {
    const next = [...quests];
    next.splice(idx, 1);
    onUpdateQuests(next);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quests-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="quests-title">🚀 My Quests: Rocket Harbour</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close My Quests"
          >
            ✕
          </button>
        </div>

        {celebrating && (
          <div
            className="card-item"
            style={{
              border: '3px solid #ffd23f',
              background: 'linear-gradient(135deg, #6c4cf1, #ff70c8)',
              textAlign: 'center',
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            🎆 Firework Launched! Mission Complete! (+20 ⭐) 🎆
          </div>
        )}

        <progress
          max={quests.length || 1}
          value={doneCount}
          style={{ width: '100%', height: 14, accentColor: '#ffd23f' }}
        />
        <p style={{ margin: '4px 0 10px' }}>
          <strong>{doneCount}</strong> of <strong>{quests.length}</strong>{' '}
          missions launched
        </p>

        <form onSubmit={handleAdd} className="row-wrap" style={{ marginBottom: 10 }}>
          <input
            placeholder="New mission (e.g. finish 1 AI lesson)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ flex: 1, minWidth: 180 }}
          />
          <button type="submit" className="btn-primary">
            Add Mission 🚀
          </button>
        </form>

        {quests.length === 0 ? (
          <p>Add your first mission to launch a firework from Rocket Harbour!</p>
        ) : (
          quests.map((q, i) => (
            <div
              key={i}
              className="card-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ width: 20, height: 20 }}
                  checked={Boolean(q.done)}
                  onChange={(e) => toggleQuest(i, e.target.checked)}
                />
                <span style={{ textDecoration: q.done ? 'line-through' : 'none' }}>
                  {q.t} {q.done ? '🏆' : ''}
                </span>
              </label>
              <button
                type="button"
                className="btn-soft"
                onClick={() => deleteQuest(i)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
