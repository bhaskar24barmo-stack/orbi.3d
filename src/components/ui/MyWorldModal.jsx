import React, { useState } from 'react';

const BACKGROUNDS = [
  { name: 'Cosmic Ocean', grad: 'linear-gradient(135deg, #161824, #6c4cf1)' },
  { name: 'Sunset Nebula', grad: 'linear-gradient(135deg, #ff70c8, #ffd23f)' },
  { name: 'Aqua Reef', grad: 'linear-gradient(135deg, #00b4d8, #4fd8c4)' },
  { name: 'Starry Sky', grad: 'linear-gradient(135deg, #090d2e, #252954)' },
];

const STICKERS = ['⭐', '🚀', '🐙', '🌈', '🤖', '💎', '🎨', '🏆'];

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
    onError('Could not read that image. Try a JPG or PNG.');
  };
  img.src = url;
}

export default function MyWorldModal({
  worldItems,
  worldBg,
  onUpdateWorld,
  onClose,
}) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const handleAdd = () => {
    compressPhoto(
      file,
      (img) => {
        const trimmed = text.trim();
        if (!img && !trimmed) return;
        onUpdateWorld([...worldItems, { img, text: trimmed }], worldBg);
        setText('');
        setFile(null);
        setError('');
      },
      setError
    );
  };

  const handleDelete = (idx) => {
    const next = [...worldItems];
    next.splice(idx, 1);
    onUpdateWorld(next, worldBg);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card cosmic-modal">
        <div className="modal-header">
          <h2 id="world-title">🎨 My World</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close My World"
          >
            ✕
          </button>
        </div>

        <div
          className="world-board-cosmic"
          style={{ background: BACKGROUNDS[worldBg || 0].grad }}
        >
          {worldItems.length === 0 ? (
            <p style={{ margin: 0, textAlign: 'center', padding: '18px 0' }}>
              Your personal planet is ready! Add your first quote, sticker, or
              photo.
            </p>
          ) : (
            worldItems.map((item, i) => (
              <div key={i} className="world-card-pin">
                {item.img && <img src={item.img} alt="" />}
                {item.text && <div>{item.text}</div>}
                <button
                  type="button"
                  className="btn-soft"
                  style={{ marginTop: 6, padding: '4px 10px', fontSize: 12 }}
                  onClick={() => handleDelete(i)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        <div className="row-wrap" style={{ marginBottom: 8 }}>
          {BACKGROUNDS.map((bg, i) => (
            <button
              key={bg.name}
              type="button"
              className={`btn-soft ${worldBg === i ? 'is-picked' : ''}`}
              onClick={() => onUpdateWorld(worldItems, i)}
            >
              {bg.name}
            </button>
          ))}
        </div>

        {error && <div className="card-item error-box">{error}</div>}

        <textarea
          rows={2}
          placeholder="Write a thought, dream, or favourite quote..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="row-wrap" style={{ margin: '6px 0' }}>
          {STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              className="btn-soft"
              onClick={() => setText((prev) => prev + s)}
            >
              {s}
            </button>
          ))}
        </div>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 8 }}
          onClick={handleAdd}
        >
          Add to My World ✨
        </button>
      </div>
    </div>
  );
}
