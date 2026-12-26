import React, { useState } from 'react';
import { todayISO } from '../../utils/profiles.js';

function compressPhoto(file, onDone, onError) {
  if (!file) return onDone('');
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const scale = Math.min(1, 600 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    onDone(canvas.toDataURL('image/jpeg', 0.7));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onError('Could not read that photo. Try a JPG or PNG.');
  };
  img.src = url;
}

export default function MemoryVaultModal({
  vault,
  onUpdateVault,
  onSaveMemory,
  onClose,
}) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    compressPhoto(
      file,
      (img) => {
        const trimmed = text.trim();
        if (!img && !trimmed) return;
        onUpdateVault([{ img, t: trimmed, d: todayISO() }, ...vault]);
        onSaveMemory();
        setText('');
        setFile(null);
        setError('');
      },
      setError
    );
  };

  const handleDelete = (idx) => {
    const next = [...vault];
    next.splice(idx, 1);
    onUpdateVault(next);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="vault-title">🐚 Memory Vault: Shell Cave</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Memory Vault"
          >
            ✕
          </button>
        </div>

        {error && <div className="card-item error-box">{error}</div>}

        <form onSubmit={handleSave}>
          <input
            placeholder="Save a proud memory or achievement..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
            Save to Shell Cave 🐚
          </button>
        </form>

        <div className="vault-grid" style={{ marginTop: 14 }}>
          {vault.length === 0 ? (
            <p>Your glowing shell cave is ready for your first proud moment!</p>
          ) : (
            vault.map((item, i) => (
              <div key={i} className="card-item" style={{ margin: 0 }}>
                {item.img && (
                  <img
                    src={item.img}
                    alt=""
                    style={{
                      width: '100%',
                      borderRadius: 12,
                      marginBottom: 6,
                      display: 'block',
                    }}
                  />
                )}
                {item.t && <div style={{ fontWeight: 700 }}>{item.t}</div>}
                <small style={{ opacity: 0.75 }}>{item.d}</small>
                <div style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn-soft"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => handleDelete(i)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
