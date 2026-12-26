import React, { useState } from 'react';

const ROLES = [
  'AI Builder',
  'Scientist',
  'Teacher',
  'Designer',
  'Entrepreneur',
  'Doctor',
  'Engineer',
];

export default function FutureMeModal({ futureMe, onSaveFutureMe, onClose }) {
  const [name, setName] = useState(futureMe?.name || '');
  const [role, setRole] = useState(futureMe?.role || ROLES[0]);
  const [skill, setSkill] = useState(futureMe?.skill || '');
  const [goal, setGoal] = useState(futureMe?.goal || '');
  const [power, setPower] = useState(futureMe?.power || '');
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !skill.trim() || !goal.trim() || !power.trim()) {
      setError('Answer all 5 questions to see your Future Me in the mirror!');
      return;
    }
    setError('');
    onSaveFutureMe({
      name: name.trim(),
      role,
      skill: skill.trim(),
      goal: goal.trim(),
      power: power.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="future-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="future-title">🔮 Future Me: Magic Mirror</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Future Me"
          >
            ✕
          </button>
        </div>

        {futureMe && (
          <div
            className="card-item"
            style={{
              border: '3px solid #ffd23f',
              background: 'linear-gradient(135deg, #2b1d6e, #432371)',
            }}
          >
            <h3 style={{ margin: '0 0 6px', color: '#ffd23f' }}>
              ✨ {futureMe.name}, the {futureMe.role}
            </h3>
            <p style={{ margin: '4px 0' }}>
              In {new Date().getFullYear() + 5}, you use{' '}
              <strong>{futureMe.skill}</strong> to{' '}
              <strong>{futureMe.goal}</strong>.
            </p>
            <p style={{ margin: '4px 0 0' }}>
              <strong>Your Superpower:</strong> {futureMe.power}
            </p>
          </div>
        )}

        {error && <div className="card-item error-box">{error}</div>}

        <form onSubmit={handleSave}>
          <input
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input
            placeholder="A skill you want to master (e.g. Python, AI)"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />
          <input
            placeholder="A problem you want to solve (e.g. help farmers)"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <input
            placeholder="Your strength today (e.g. curiosity, teamwork)"
            value={power}
            onChange={(e) => setPower(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
            Look in Magic Mirror 🔮
          </button>
        </form>
      </div>
    </div>
  );
}
