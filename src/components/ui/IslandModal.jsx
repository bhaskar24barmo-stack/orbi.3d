import React, { useEffect, useState } from 'react';
import { ISLANDS } from '../../data/islands.js';
import { todayISO } from '../../utils/storage.js';

const WORLD_BGS = [
  'linear-gradient(135deg, #bfe9ff, #ffe3f1)',
  'linear-gradient(135deg, #2b1d6e, #8a5cf6)',
  'linear-gradient(135deg, #c9ffd5, #fff3a6)',
  'linear-gradient(135deg, #ffb88a, #ff8fc7)',
];
const WORLD_BG_NAMES = ['Sky', 'Galaxy', 'Meadow', 'Sunset'];
const STICKERS = ['⭐', '🚀', '🌈', '🤖', '🦋', '🎵'];
const ROLES = [
  'AI Builder',
  'Scientist',
  'Teacher',
  'Designer',
  'Entrepreneur',
  'Doctor',
];

function readCompressedPhoto(file, callback, onError) {
  if (!file) {
    callback('');
    return;
  }
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const scale = Math.min(1, 600 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    callback(canvas.toDataURL('image/jpeg', 0.7));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onError('That photo could not be read. Try a JPG or PNG.');
  };
  img.src = url;
}

export default function IslandModal({ islandId, data, onUpdateData, onClose }) {
  const island = ISLANDS.find((i) => i.id === islandId);
  const [textInput, setTextInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [fileObj, setFileObj] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Future Me form state
  const [fmName, setFmName] = useState(data.me?.n || '');
  const [fmRole, setFmRole] = useState(data.me?.r || ROLES[0]);
  const [fmSkill, setFmSkill] = useState(data.me?.s || '');
  const [fmGoal, setFmGoal] = useState(data.me?.g || '');
  const [fmPower, setFmPower] = useState(data.me?.p || '');

  useEffect(() => {
    setTextInput('');
    setDateInput('');
    setFileObj(null);
    setErrorMsg('');
  }, [islandId]);

  useEffect(() => {
    if (!islandId) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [islandId, onClose]);

  if (!island) return null;

  const deleteItem = (key, idx) => {
    const next = [...data[key]];
    next.splice(idx, 1);
    onUpdateData({ ...data, [key]: next });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="modal-title">
            <span>{island.emoji}</span>
            <span>{island.name}</span>
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {errorMsg && (
          <div className="card-item" role="alert">
            {errorMsg}
          </div>
        )}

        {islandId === 'world' && (
          <div>
            <div
              className="world-board"
              style={{ background: WORLD_BGS[data.bg || 0] }}
            >
              {data.world.length === 0 ? (
                <p style={{ margin: 0, color: '#27205c', fontWeight: 700 }}>
                  Your universe is empty. Add your first star!
                </p>
              ) : (
                data.world.map((item, i) => (
                  <div key={i} className="card-item">
                    {item.img && <img src={item.img} alt="" />}
                    {item.t}
                    <div style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        className="btn-soft"
                        onClick={() => deleteItem('world', i)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="row-wrap">
              {WORLD_BG_NAMES.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  className="btn-soft"
                  onClick={() => onUpdateData({ ...data, bg: i })}
                >
                  {name}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder="Write a thought or a quote"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />

            <div className="row-wrap">
              {STICKERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="btn-soft"
                  onClick={() => setTextInput((prev) => prev + s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFileObj(e.target.files?.[0] || null)}
            />

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                readCompressedPhoto(
                  fileObj,
                  (img) => {
                    const trimmed = textInput.trim();
                    if (!img && !trimmed) return;
                    onUpdateData({
                      ...data,
                      world: [...data.world, { img, t: trimmed }],
                    });
                    setTextInput('');
                    setFileObj(null);
                  },
                  setErrorMsg
                );
              }}
            >
              Add to my world
            </button>
          </div>
        )}

        {islandId === 'future' && (
          <div>
            {data.me && (
              <div className="card-item">
                <h3 style={{ margin: '0 0 6px' }}>
                  {data.me.n}, the {data.me.r}
                </h3>
                In {new Date().getFullYear() + 5}, you use {data.me.s} to{' '}
                {data.me.g}.{'\n'}
                Your superpower: {data.me.p}.{'\n'}
                Next step: add one small quest for this goal today.
              </div>
            )}

            <input
              placeholder="Your first name"
              value={fmName}
              onChange={(e) => setFmName(e.target.value)}
            />
            <select
              value={fmRole}
              onChange={(e) => setFmRole(e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              placeholder="A skill you want to master"
              value={fmSkill}
              onChange={(e) => setFmSkill(e.target.value)}
            />
            <input
              placeholder="A problem you want to solve (e.g. help farmers)"
              value={fmGoal}
              onChange={(e) => setFmGoal(e.target.value)}
            />
            <input
              placeholder="Your strength today"
              value={fmPower}
              onChange={(e) => setFmPower(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                const profile = {
                  n: fmName.trim(),
                  r: fmRole,
                  s: fmSkill.trim(),
                  g: fmGoal.trim(),
                  p: fmPower.trim(),
                };
                if (Object.values(profile).some((v) => !v)) {
                  setErrorMsg('Answer all five to meet your future self.');
                  return;
                }
                setErrorMsg('');
                onUpdateData({ ...data, me: profile });
              }}
            >
              Meet future me
            </button>
          </div>
        )}

        {islandId === 'quests' && (
          <div>
            <progress
              max={data.quests.length || 1}
              value={data.quests.filter((q) => q.done).length}
            />
            <p>
              {data.quests.filter((q) => q.done).length} of {data.quests.length}{' '}
              quests completed
            </p>
            <input
              placeholder="New quest, e.g. finish one AI lesson"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (!textInput.trim()) return;
                onUpdateData({
                  ...data,
                  quests: [...data.quests, { t: textInput.trim(), done: false }],
                });
                setTextInput('');
              }}
            >
              Add quest
            </button>

            {data.quests.map((q, i) => (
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
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    style={{ width: 'auto' }}
                    checked={Boolean(q.done)}
                    onChange={(e) => {
                      const next = [...data.quests];
                      next[i] = { ...next[i], done: e.target.checked };
                      onUpdateData({ ...data, quests: next });
                    }}
                  />
                  <span>
                    {q.t} {q.done ? '🏆' : ''}
                  </span>
                </label>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => deleteItem('quests', i)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {islandId === 'capsule' && (
          <div>
            <textarea
              rows={5}
              placeholder="Dear future me…"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <label>
              Open on
              <input
                type="date"
                min={todayISO()}
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (!textInput.trim() || !dateInput) {
                  setErrorMsg('Write your letter and pick a date.');
                  return;
                }
                setErrorMsg('');
                onUpdateData({
                  ...data,
                  capsules: [
                    ...data.capsules,
                    { t: textInput.trim(), d: dateInput },
                  ],
                });
                setTextInput('');
                setDateInput('');
              }}
            >
              Seal letter
            </button>

            {data.capsules.map((c, i) => (
              <div key={i} className="card-item">
                {c.d <= todayISO() ? `📬 ${c.t}` : `🔒 Sealed until ${c.d}`}
                <div style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() => deleteItem('capsules', i)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {islandId === 'vault' && (
          <div>
            <input
              placeholder="A memory or achievement"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFileObj(e.target.files?.[0] || null)}
            />
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                readCompressedPhoto(
                  fileObj,
                  (img) => {
                    const trimmed = textInput.trim();
                    if (!img && !trimmed) return;
                    onUpdateData({
                      ...data,
                      vault: [
                        { img, t: trimmed, d: todayISO() },
                        ...data.vault,
                      ],
                    });
                    setTextInput('');
                    setFileObj(null);
                  },
                  setErrorMsg
                );
              }}
            >
              Save memory
            </button>

            {data.vault.length === 0 ? (
              <p>Save your first proud moment.</p>
            ) : (
              data.vault.map((o, i) => (
                <div key={i} className="card-item">
                  {o.img && <img src={o.img} alt="" />}
                  <div>{o.t}</div>
                  <small>{o.d}</small>
                  <div style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      className="btn-soft"
                      onClick={() => deleteItem('vault', i)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {islandId === 'orbi' && (
          <div>
            <p>
              ORBI is an AI-powered learning platform that helps students,
              especially from rural areas, go from AI learners to AI builders.
            </p>
            <div className="card-item">📚 Structured lessons</div>
            <div className="card-item">🎯 Hands-on activities</div>
            <div className="card-item">
              🏗️ Challenges that build real-world skills
            </div>
            <p>Our vision: AI education that every student can reach.</p>
            <a
              href="https://example.com/orbi-platform"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              Visit ORBI Platform →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
