import React, { useState } from 'react';
import { ISLANDS, IslandId } from '../data/islands.ts';
import {
  UniverseData,
  deletePhotoFromIDB,
  resizePhotoFile,
  savePhotoToIDB,
  todayISO,
} from '../utils/storage.ts';

interface PlacePanelProps {
  placeId: IslandId;
  data: UniverseData;
  photos: Record<string, string>;
  onUpdateData: (updater: (prev: UniverseData) => UniverseData) => void;
  onPhotoAdded: (id: string, url: string) => void;
  onPhotoDeleted: (id: string) => void;
  onQuestCompleted: () => void;
  onTrainOrbiMood: (mood: 'confused' | 'celebrate' | 'idle') => void;
  onDeleteAllData: () => void;
  onClose: () => void;
}

const WORLD_BGS = [
  { name: 'Cosmic', grad: 'linear-gradient(135deg, #14103a, #6c4cf1)' },
  { name: 'Sunset', grad: 'linear-gradient(135deg, #ff8fc7, #ffd23f)' },
  { name: 'Ocean', grad: 'linear-gradient(135deg, #0c4a6e, #35d6ff)' },
  { name: 'Meadow', grad: 'linear-gradient(135deg, #14532d, #4fd8c4)' },
];

const STICKERS = ['⭐', '🚀', '🐙', '🌈', '🤖', '💎', '🎨', '🏆'];
const ROLES = ['AI Builder', 'Scientist', 'Teacher', 'Designer', 'Entrepreneur', 'Doctor'];

const DAILY_QUIZZES = [
  {
    q: 'What helps an AI model make fairer, more accurate predictions?',
    options: ['Only 1 example', 'Varied, diverse examples', 'Guessing randomly'],
    answer: 1,
    explain: 'Varied examples help AI learn patterns across different situations!',
  },
  {
    q: 'How can rural students start building with AI?',
    options: ['Only with a supercomputer', 'By learning step-by-step on a phone or laptop', 'Never'],
    answer: 1,
    explain: 'Anyone can start learning AI concepts and building projects right from a phone or laptop!',
  },
];

async function downloadOrbiSelfie(titleText: string, questCount: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 460;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 720, 460);
  grad.addColorStop(0, '#14103a');
  grad.addColorStop(0.55, '#6c4cf1');
  grad.addColorStop(1, '#35d6ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 460);

  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 688, 428);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = '/orbi.png';
  });
  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 36, 95, 250, 250);
  }

  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 36px "Baloo 2", sans-serif';
  ctx.fillText('ORBI – My Universe', 310, 120);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px "Nunito", sans-serif';
  ctx.fillText(titleText, 310, 200, 360);

  ctx.fillStyle = '#35d6ff';
  ctx.font = '700 22px "Nunito", sans-serif';
  ctx.fillText(`⭐ Quests Completed: ${questCount}`, 310, 270);
  ctx.fillText('✨ Built on this device with ORBI', 310, 320);

  const link = document.createElement('a');
  link.download = 'orbi-selfie-postcard.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function PlacePanel({
  placeId,
  data,
  photos,
  onUpdateData,
  onPhotoAdded,
  onPhotoDeleted,
  onQuestCompleted,
  onTrainOrbiMood,
  onDeleteAllData,
  onClose,
}: PlacePanelProps) {
  const island = ISLANDS.find((i) => i.id === placeId)!;
  const [text, setText] = useState('');
  const [dateVal, setDateVal] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  // Future Me fields
  const [fmName, setFmName] = useState(data.futureMe?.name || '');
  const [fmRole, setFmRole] = useState(data.futureMe?.role || ROLES[0]);
  const [fmSkill, setFmSkill] = useState(data.futureMe?.skill || '');
  const [fmGoal, setFmGoal] = useState(data.futureMe?.goal || '');
  const [fmStrength, setFmStrength] = useState(data.futureMe?.strength || '');

  // Train Orbi simulation state
  const [simStep, setSimStep] = useState<'start' | 'r1' | 't1' | 'r2' | 'done'>(
    data.trainOrbiDone ? 'done' : 'start'
  );
  const [r1, setR1] = useState<Record<string, string>>({});
  const [r2, setR2] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const handlePhotoUpload = async (
    onReady: (photoId?: string) => void
  ) => {
    if (!file) {
      onReady(undefined);
      return;
    }
    try {
      const resized = await resizePhotoFile(file);
      const pid = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const ok = await savePhotoToIDB(pid, resized);
      if (!ok) {
        setError('Storage is full or blocked, so this photo could not be saved.');
        return;
      }
      onPhotoAdded(pid, resized);
      onReady(pid);
    } catch {
      setError('Could not read that photo. Please try a JPG or PNG.');
    }
  };

  const completedQuests = data.quests.filter((q) => q.done).length;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="place-title">
            {island.emoji} {island.name}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={`Close ${island.name}`}
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="panel-card error-card" role="alert">
            {error}
          </div>
        )}

        {/* 1. MY WORLD */}
        {placeId === 'world' && (
          <div>
            <div
              className="world-board"
              style={{ background: WORLD_BGS[data.worldBg || 0].grad }}
            >
              {data.worldItems.length === 0 ? (
                <p style={{ margin: 0 }}>
                  Your planet is ready! Add quotes, stickers, or photos below.
                </p>
              ) : (
                data.worldItems.map((item) => (
                  <div key={item.id} className="world-pin">
                    {item.photoId && photos[item.photoId] && (
                      <img src={photos[item.photoId]} alt="" />
                    )}
                    {item.text && <div>{item.text}</div>}
                    <button
                      type="button"
                      className="btn-soft btn-sm"
                      onClick={() => {
                        if (item.photoId) {
                          deletePhotoFromIDB(item.photoId);
                          onPhotoDeleted(item.photoId);
                        }
                        onUpdateData((prev) => ({
                          ...prev,
                          worldItems: prev.worldItems.filter((w) => w.id !== item.id),
                        }));
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="row-wrap">
              {WORLD_BGS.map((bg, i) => (
                <button
                  key={bg.name}
                  type="button"
                  className={`btn-soft ${data.worldBg === i ? 'is-picked' : ''}`}
                  onClick={() =>
                    onUpdateData((prev) => ({ ...prev, worldBg: i }))
                  }
                >
                  {bg.name}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              placeholder="Write a thought or quote…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <div className="row-wrap">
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
              onClick={() => {
                handlePhotoUpload((photoId) => {
                  const trimmed = text.trim();
                  if (!photoId && !trimmed) return;
                  onUpdateData((prev) => ({
                    ...prev,
                    worldItems: [
                      ...prev.worldItems,
                      { id: `w_${Date.now()}`, text: trimmed, photoId },
                    ],
                  }));
                  setText('');
                  setFile(null);
                  setError('');
                });
              }}
            >
              Add to My World ✨
            </button>
          </div>
        )}

        {/* 2. FUTURE ME */}
        {placeId === 'future' && (
          <div>
            {data.futureMe && (
              <div className="panel-card highlight-card">
                <h3 style={{ margin: '0 0 6px', color: '#ffd23f' }}>
                  🔮 {data.futureMe.name}, the {data.futureMe.role}
                </h3>
                <p style={{ margin: '4px 0' }}>
                  In {new Date().getFullYear() + 5}, you use{' '}
                  <strong>{data.futureMe.skill}</strong> to{' '}
                  <strong>{data.futureMe.goal}</strong>.
                </p>
                <p style={{ margin: '4px 0 10px' }}>
                  <strong>Strength:</strong> {data.futureMe.strength}
                </p>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() =>
                    downloadOrbiSelfie(
                      `${data.futureMe!.name}, the ${data.futureMe!.role}`,
                      completedQuests
                    )
                  }
                >
                  📸 Save Orbi Selfie Postcard
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !fmName.trim() ||
                  !fmSkill.trim() ||
                  !fmGoal.trim() ||
                  !fmStrength.trim()
                ) {
                  setError('Please answer all 5 questions.');
                  return;
                }
                setError('');
                onUpdateData((prev) => ({
                  ...prev,
                  futureMe: {
                    name: fmName.trim(),
                    role: fmRole,
                    skill: fmSkill.trim(),
                    goal: fmGoal.trim(),
                    strength: fmStrength.trim(),
                  },
                }));
              }}
            >
              <input
                placeholder="Your first name"
                value={fmName}
                onChange={(e) => setFmName(e.target.value)}
              />
              <select value={fmRole} onChange={(e) => setFmRole(e.target.value)}>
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
                placeholder="A problem you want to solve"
                value={fmGoal}
                onChange={(e) => setFmGoal(e.target.value)}
              />
              <input
                placeholder="Your strength today"
                value={fmStrength}
                onChange={(e) => setFmStrength(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Save Future Profile 🔮
              </button>
            </form>
          </div>
        )}

        {/* 3. MY QUESTS */}
        {placeId === 'quests' && (
          <div>
            <progress
              max={data.quests.length || 1}
              value={completedQuests}
              style={{ width: '100%', height: 14, accentColor: '#ffd23f' }}
            />
            <p>
              <strong>{completedQuests}</strong> of{' '}
              <strong>{data.quests.length}</strong> quests completed (adds stars to
              your Dream Constellation!)
            </p>

            {/* Orbi's Wardrobe unlock bar */}
            <div className="panel-card">
              <strong>👕 Orbi’s Wardrobe:</strong>
              <div className="row-wrap" style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className={`btn-soft ${data.wardrobe === 'classic' ? 'is-picked' : ''}`}
                  onClick={() =>
                    onUpdateData((prev) => ({ ...prev, wardrobe: 'classic' }))
                  }
                >
                  Classic Orbi
                </button>
                <button
                  type="button"
                  disabled={completedQuests < 1}
                  className={`btn-soft ${data.wardrobe === 'gold-cap' ? 'is-picked' : ''}`}
                  onClick={() =>
                    onUpdateData((prev) => ({ ...prev, wardrobe: 'gold-cap' }))
                  }
                >
                  ⭐ Gold Cap {completedQuests < 1 ? '(1 quest)' : ''}
                </button>
                <button
                  type="button"
                  disabled={completedQuests < 3}
                  className={`btn-soft ${data.wardrobe === 'cyber-hoodie' ? 'is-picked' : ''}`}
                  onClick={() =>
                    onUpdateData((prev) => ({ ...prev, wardrobe: 'cyber-hoodie' }))
                  }
                >
                  🚀 Builder Badge {completedQuests < 3 ? '(3 quests)' : ''}
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                onUpdateData((prev) => ({
                  ...prev,
                  quests: [
                    ...prev.quests,
                    { id: `q_${Date.now()}`, title: text.trim(), done: false },
                  ],
                }));
                setText('');
              }}
            >
              <input
                placeholder="New quest, e.g. finish 1 AI lesson"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Add Quest 🚀
              </button>
            </form>

            {data.quests.map((q) => (
              <div
                key={q.id}
                className="panel-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="checkbox"
                    style={{ width: 22, height: 22 }}
                    checked={q.done}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      onUpdateData((prev) => ({
                        ...prev,
                        quests: prev.quests.map((x) =>
                          x.id === q.id ? { ...x, done: checked } : x
                        ),
                      }));
                      if (checked) onQuestCompleted();
                    }}
                  />
                  <span style={{ textDecoration: q.done ? 'line-through' : 'none' }}>
                    {q.title} {q.done ? '🏆' : ''}
                  </span>
                </label>
                <button
                  type="button"
                  className="btn-soft btn-sm"
                  onClick={() =>
                    onUpdateData((prev) => ({
                      ...prev,
                      quests: prev.quests.filter((x) => x.id !== q.id),
                    }))
                  }
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 4. TIME CAPSULE */}
        {placeId === 'capsule' && (
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim() || !dateVal) {
                  setError('Write a letter and choose an opening date.');
                  return;
                }
                setError('');
                onUpdateData((prev) => ({
                  ...prev,
                  capsules: [
                    ...prev.capsules,
                    { id: `c_${Date.now()}`, letter: text.trim(), openDate: dateVal },
                  ],
                }));
                setText('');
                setDateVal('');
              }}
            >
              <textarea
                rows={4}
                placeholder="Dear future me…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <label>
                Open on:
                <input
                  type="date"
                  min={todayISO()}
                  value={dateVal}
                  onChange={(e) => setDateVal(e.target.value)}
                />
              </label>
              <button type="submit" className="btn-primary">
                Seal Letter ⏳
              </button>
            </form>

            {data.capsules.map((c) => {
              const unlocked = c.openDate <= todayISO();
              return (
                <div key={c.id} className="panel-card">
                  {unlocked ? `📬 ${c.letter}` : `🔒 Sealed until ${c.openDate}`}
                  <div style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      className="btn-soft btn-sm"
                      onClick={() =>
                        onUpdateData((prev) => ({
                          ...prev,
                          capsules: prev.capsules.filter((x) => x.id !== c.id),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 5. MEMORY VAULT */}
        {placeId === 'vault' && (
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePhotoUpload((photoId) => {
                  const trimmed = text.trim();
                  if (!photoId && !trimmed) return;
                  onUpdateData((prev) => ({
                    ...prev,
                    vault: [
                      {
                        id: `v_${Date.now()}`,
                        text: trimmed,
                        date: todayISO(),
                        photoId,
                      },
                      ...prev.vault,
                    ],
                  }));
                  setText('');
                  setFile(null);
                  setError('');
                });
              }}
            >
              <input
                placeholder="A proud memory or achievement…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <button type="submit" className="btn-primary">
                Save to Vault 🐋
              </button>
            </form>

            <div className="vault-grid">
              {data.vault.length === 0 ? (
                <p>Save your first proud moment in the crystal cave!</p>
              ) : (
                data.vault.map((v) => (
                  <div key={v.id} className="panel-card" style={{ margin: 0 }}>
                    {v.photoId && photos[v.photoId] && (
                      <img src={photos[v.photoId]} alt="" className="vault-img" />
                    )}
                    {v.text && <div>{v.text}</div>}
                    <small>{v.date}</small>
                    <div style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        className="btn-soft btn-sm"
                        onClick={() => {
                          if (v.photoId) {
                            deletePhotoFromIDB(v.photoId);
                            onPhotoDeleted(v.photoId);
                          }
                          onUpdateData((prev) => ({
                            ...prev,
                            vault: prev.vault.filter((x) => x.id !== v.id),
                          }));
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. DISCOVER ORBI + TRAIN ORBI SIMULATION + STUDENT SAFETY */}
        {placeId === 'orbi' && (
          <div>
            <p>
              ORBI is an AI-powered learning platform that helps students,
              especially from rural areas, go from AI learners to AI builders.
            </p>
            <a
              href="https://example.com/orbi-platform"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'inline-block', textDecoration: 'none', marginBottom: 14 }}
            >
              Visit ORBI Platform →
            </a>

            {/* Train Orbi (Small AI Simulation) */}
            <div className="panel-card highlight-card">
              <h3 style={{ margin: '0 0 6px', color: '#35d6ff' }}>
                🧠 Train Orbi (Small AI Simulation)
              </h3>
              {simStep === 'start' && (
                <div>
                  <p>Sort pictures to train Orbi, test him, and see why varied examples matter!</p>
                  <button type="button" className="btn-primary" onClick={() => setSimStep('r1')}>
                    Start Simulation
                  </button>
                </div>
              )}
              {simStep === 'r1' && (
                <div>
                  <p><strong>Round 1 (Limited Examples):</strong> Sort these 2 items:</p>
                  {[
                    { id: 'f1', label: '🐠 Orange Fish' },
                    { id: 's1', label: '🌑 Grey Rock' },
                  ].map((c) => (
                    <div key={c.id} className="sim-row">
                      <span>{c.label}</span>
                      <div className="row-wrap">
                        <button type="button" className={`btn-soft ${r1[c.id] === 'ocean' ? 'is-picked' : ''}`} onClick={() => setR1((p) => ({ ...p, [c.id]: 'ocean' }))}>Ocean</button>
                        <button type="button" className={`btn-soft ${r1[c.id] === 'space' ? 'is-picked' : ''}`} onClick={() => setR1((p) => ({ ...p, [c.id]: 'space' }))}>Space</button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!r1.f1 || !r1.s1}
                    onClick={() => {
                      onTrainOrbiMood('confused');
                      setSimStep('t1');
                    }}
                  >
                    Test Orbi
                  </button>
                </div>
              )}
              {simStep === 't1' && (
                <div>
                  <p>🤔 Orbi only saw an orange fish and grey rock — he got confused by a 🐋 Blue Whale and ☄️ Comet!</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      onTrainOrbiMood('idle');
                      setSimStep('r2');
                    }}
                  >
                    Add Varied Examples →
                  </button>
                </div>
              )}
              {simStep === 'r2' && (
                <div>
                  <p><strong>Round 2 (Varied Examples):</strong></p>
                  {[
                    { id: 'f2', label: '🐋 Blue Whale' },
                    { id: 's2', label: '☄️ Glowing Comet' },
                  ].map((c) => (
                    <div key={c.id} className="sim-row">
                      <span>{c.label}</span>
                      <div className="row-wrap">
                        <button type="button" className={`btn-soft ${r2[c.id] === 'ocean' ? 'is-picked' : ''}`} onClick={() => setR2((p) => ({ ...p, [c.id]: 'ocean' }))}>Ocean</button>
                        <button type="button" className={`btn-soft ${r2[c.id] === 'space' ? 'is-picked' : ''}`} onClick={() => setR2((p) => ({ ...p, [c.id]: 'space' }))}>Space</button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!r2.f2 || !r2.s2}
                    onClick={() => {
                      onTrainOrbiMood('celebrate');
                      onUpdateData((prev) => ({ ...prev, trainOrbiDone: true }));
                      setSimStep('done');
                    }}
                  >
                    Re-Test Orbi!
                  </button>
                </div>
              )}
              {simStep === 'done' && (
                <div>
                  <p>🎉 Orbi learned! Varied examples help AI recognize new patterns accurately.</p>
                  <button type="button" className="btn-soft" onClick={() => setSimStep('r1')}>
                    Replay Simulation
                  </button>
                </div>
              )}
            </div>

            {/* Daily Student AI Challenge */}
            <div className="panel-card highlight-card" style={{ marginTop: 14 }}>
              <strong>🎓 Daily AI Mini-Challenge (🔥 Streak: {data.quizStreak || 0})</strong>
              <p style={{ margin: '6px 0' }}>
                {DAILY_QUIZZES[new Date().getDate() % DAILY_QUIZZES.length].q}
              </p>
              <div className="row-wrap">
                {DAILY_QUIZZES[new Date().getDate() % DAILY_QUIZZES.length].options.map((opt, idx) => {
                  const quiz = DAILY_QUIZZES[new Date().getDate() % DAILY_QUIZZES.length];
                  return (
                    <button
                      key={opt}
                      type="button"
                      className="btn-soft"
                      onClick={() => {
                        if (idx === quiz.answer) {
                          const today = todayISO();
                          const already = data.lastQuizDate === today;
                          if (!already) {
                            onUpdateData((prev) => ({
                              ...prev,
                              quizStreak: (prev.quizStreak || 0) + 1,
                              lastQuizDate: today,
                            }));
                          }
                          onTrainOrbiMood('celebrate');
                          setQuizFeedback(`✅ Correct! ${quiz.explain}`);
                        } else {
                          onTrainOrbiMood('confused');
                          setQuizFeedback('🤔 Not quite — try another answer!');
                        }
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizFeedback && <p style={{ margin: '6px 0 0', fontWeight: 700 }}>{quizFeedback}</p>}
            </div>

            {/* Student Safety & Delete My Data */}
            <div className="panel-card" style={{ marginTop: 14 }}>
              <strong>🔒 Student Privacy on This Device</strong>
              <p style={{ margin: '6px 0' }}>
                Your data stays on this device only. Anyone else using this same
                phone can see your entries.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => setConfirmDelete(true)}
                >
                  🗑️ Delete my data
                </button>
              ) : (
                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => {
                      onDeleteAllData();
                      setConfirmDelete(false);
                    }}
                  >
                    Yes, delete everything
                  </button>
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
