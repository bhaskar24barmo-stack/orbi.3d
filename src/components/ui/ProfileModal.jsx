import React, { useState } from 'react';

export default function ProfileModal({
  profiles,
  onSelectProfile,
  onCreateProfile,
  onGuestPlay,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [newName, setNewName] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(profiles.length === 0);

  const selectedProfile = profiles.find((p) => p.id === selectedId);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (!selectedProfile) return;
    if (pinInput.trim() === selectedProfile.pin) {
      setError('');
      onSelectProfile(selectedProfile.id);
    } else {
      setError('Wrong PIN! Try again.');
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('Please enter your first name.');
      return;
    }
    if (!/^\d{4}$/.test(newPin.trim())) {
      setError('Pick a 4-digit PIN (e.g. 1234).');
      return;
    }
    setError('');
    onCreateProfile(newName.trim(), newPin.trim());
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="profile-title">🐙 Welcome to ORBI – My Universe</h2>
        </div>

        <p style={{ marginTop: 0, fontSize: 15 }}>
          Choose your student profile or create a new one. Your progress stays safely on this device only!
        </p>

        {error && (
          <div className="card-item error-box" role="alert">
            {error}
          </div>
        )}

        {!creating && profiles.length > 0 && !selectedProfile && (
          <div>
            <div className="profile-grid">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="profile-tile"
                  onClick={() => {
                    setSelectedId(p.id);
                    setPinInput('');
                    setError('');
                  }}
                >
                  <span style={{ fontSize: 28 }}>🐙</span>
                  <strong>{p.name}</strong>
                  <small>⭐ {p.progress?.stars || 0} stars</small>
                </button>
              ))}
            </div>

            <div className="row-wrap" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setCreating(true);
                  setError('');
                }}
              >
                + New Student Profile
              </button>
              <button type="button" className="btn-soft" onClick={onGuestPlay}>
                Quick Play (Guest)
              </button>
            </div>
          </div>
        )}

        {selectedProfile && (
          <form onSubmit={handleUnlock}>
            <p>
              Enter 4-digit PIN for <strong>{selectedProfile.name}</strong>:
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="4-digit PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            <div className="row-wrap" style={{ marginTop: 10 }}>
              <button type="submit" className="btn-primary">
                Unlock & Swim 🚀
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  setSelectedId(null);
                  setError('');
                }}
              >
                Back
              </button>
            </div>
          </form>
        )}

        {creating && (
          <form onSubmit={handleCreate}>
            <input
              placeholder="Your first name (e.g. Asha)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="4-digit PIN (e.g. 1234)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
            />
            <div className="row-wrap" style={{ marginTop: 10 }}>
              <button type="submit" className="btn-primary">
                Start My Adventure 🌊
              </button>
              {profiles.length > 0 && (
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => {
                    setCreating(false);
                    setError('');
                  }}
                >
                  Back
                </button>
              )}
              <button type="button" className="btn-soft" onClick={onGuestPlay}>
                Quick Play (Guest)
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
