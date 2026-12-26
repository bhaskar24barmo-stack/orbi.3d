import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import OceanScene from './components/3d/OceanScene.jsx';
import ProfileModal from './components/ui/ProfileModal.jsx';
import VirtualJoystick from './components/ui/VirtualJoystick.jsx';
import MiniMap from './components/ui/MiniMap.jsx';
import AiLabModal from './components/ui/AiLabModal.jsx';
import MyWorldModal from './components/ui/MyWorldModal.jsx';
import FutureMeModal from './components/ui/FutureMeModal.jsx';
import MyQuestsModal from './components/ui/MyQuestsModal.jsx';
import TimeCapsuleModal from './components/ui/TimeCapsuleModal.jsx';
import MemoryVaultModal from './components/ui/MemoryVaultModal.jsx';
import { ISLANDS } from './data/oceanWorld.js';
import {
  createDefaultProgress,
  createProfile,
  loadActiveProfileId,
  loadProfiles,
  saveActiveProfileId,
  saveProfiles,
} from './utils/profiles.js';
import {
  playBoostSound,
  playBubblePopSound,
  playConfusedSound,
  playSuccessSound,
  speakOrbi,
  stopSpeaking,
} from './utils/sound.js';

export default function App() {
  const [profiles, setProfiles] = useState(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState(() =>
    loadActiveProfileId()
  );
  const [isGuest, setIsGuest] = useState(false);
  const [guestProgress, setGuestProgress] = useState(() =>
    createDefaultProgress()
  );

  const [introPhase, setIntroPhase] = useState('waiting'); // 'waiting' | 'intro' | 'playing'
  const [joystickVec, setJoystickVec] = useState({ x: 0, y: 0 });
  const [verticalInput, setVerticalInput] = useState(0);
  const [boostTrigger, setBoostTrigger] = useState(0);

  const [playerPos, setPlayerPos] = useState({ x: 0, y: 1.3, z: 4.5 });
  const [nearIslandId, setNearIslandId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [fireworkActive, setFireworkActive] = useState(false);
  const [factToast, setFactToast] = useState(null);
  const [orbiExpression, setOrbiExpression] = useState('idle');

  const [muted, setMuted] = useState(false);
  const [lowGraphics, setLowGraphics] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const toastTimerRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeModal) {
        setOrbiExpression('idle');
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || null;
  const hasSession = Boolean(activeProfile) || isGuest;
  const currentProgress = activeProfile
    ? activeProfile.progress
    : guestProgress;

  const litIslands = useMemo(
    () => ({
      world: (currentProgress.worldItems || []).length > 0,
      future: Boolean(currentProgress.futureMe),
      quests: (currentProgress.quests || []).some((q) => q.done),
      capsule: (currentProgress.capsules || []).length > 0,
      vault: (currentProgress.vault || []).length > 0,
      orbi: Boolean(currentProgress.aiLabCompleted),
    }),
    [currentProgress]
  );

  const updateProgress = useCallback(
    (updater) => {
      if (activeProfile) {
        setProfiles((prev) => {
          const next = prev.map((p) =>
            p.id === activeProfile.id
              ? { ...p, progress: updater(p.progress) }
              : p
          );
          saveProfiles(next);
          return next;
        });
      } else {
        setGuestProgress((prev) => updater(prev));
      }
    },
    [activeProfile]
  );

  const startAdventure = useCallback(() => {
    setIntroPhase('intro');
    speakOrbi(
      'Hey there! I am Orbi! Welcome to My Universe. Swim around to explore all six islands!',
      muted
    );
  }, [muted]);

  const handleSelectProfile = (id) => {
    setActiveProfileId(id);
    saveActiveProfileId(id);
    setIsGuest(false);
    startAdventure();
  };

  const handleCreateProfile = (name, pin) => {
    const created = createProfile(name, pin);
    const next = [...profiles, created];
    setProfiles(next);
    saveProfiles(next);
    setActiveProfileId(created.id);
    saveActiveProfileId(created.id);
    setIsGuest(false);
    startAdventure();
  };

  const handleGuestPlay = () => {
    setIsGuest(true);
    setActiveProfileId(null);
    saveActiveProfileId(null);
    startAdventure();
  };

  const handleExitProfile = () => {
    stopSpeaking();
    setActiveModal(null);
    setNearIslandId(null);
    setIsGuest(false);
    setActiveProfileId(null);
    saveActiveProfileId(null);
    setIntroPhase('waiting');
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      if (!prev) stopSpeaking();
      return !prev;
    });
  };

  const handleCollectFact = useCallback(
    (item) => {
      if (currentProgress.discoveredFacts.includes(item.id)) return;
      playBubblePopSound(muted);
      speakOrbi(item.fact, muted);
      updateProgress((prev) => ({
        ...prev,
        stars: prev.stars + 10,
        discoveredFacts: [...prev.discoveredFacts, item.id],
      }));
      setFactToast(item.fact);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setFactToast(null), 5500);
    },
    [currentProgress.discoveredFacts, muted, updateProgress]
  );

  const handleBoost = useCallback(() => {
    playBoostSound(muted);
  }, [muted]);

  useEffect(() => {
    if (activeProfile && introPhase === 'waiting') {
      setIntroPhase('playing');
    }
  }, [activeProfile, introPhase]);

  const nearIsland = ISLANDS.find((i) => i.id === nearIslandId) || null;

  return (
    <main>
      <OceanScene
        introPhase={hasSession ? introPhase : 'waiting'}
        joystickVec={joystickVec}
        verticalInput={verticalInput}
        boostTrigger={boostTrigger}
        isModalOpen={!hasSession || Boolean(activeModal)}
        litIslands={litIslands}
        fireworkActive={fireworkActive}
        discoveredFacts={currentProgress.discoveredFacts}
        stickers={currentProgress.stickers}
        orbiExpression={orbiExpression}
        lowGraphics={lowGraphics}
        reducedMotion={reducedMotion}
        onIntroComplete={() => setIntroPhase('playing')}
        onPositionUpdate={(x, y, z) => setPlayerPos({ x, y, z })}
        onBoost={handleBoost}
        onCollectFact={handleCollectFact}
        onEnterIsland={(id) => setNearIslandId(id)}
        onLeaveIsland={(id) =>
          setNearIslandId((prev) => (prev === id ? null : prev))
        }
        onOpenIsland={(id) => setActiveModal(id)}
      />

      {!hasSession && (
        <ProfileModal
          profiles={profiles}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateProfile}
          onGuestPlay={handleGuestPlay}
        />
      )}

      {hasSession && (
        <header className="ocean-hud-top">
          <div className="hud-left-cluster">
            <div className="hud-pill">
              <span>🐙</span>
              <span>{activeProfile ? activeProfile.name : 'Guest'}</span>
            </div>

            <div className="hud-pill star-pill">
              <span>⭐</span>
              <span>{currentProgress.stars}</span>
            </div>

            <button
              type="button"
              className="hud-pill hud-btn"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            >
              <span>{muted ? '🔇' : '🔊'}</span>
              <span>{muted ? 'Muted' : 'Sound'}</span>
            </button>

            <button
              type="button"
              className="hud-pill hud-btn"
              onClick={() => setLowGraphics((v) => !v)}
            >
              <span>⚡</span>
              <span>{lowGraphics ? 'Low GFX' : 'Full GFX'}</span>
            </button>

            <button
              type="button"
              className="hud-pill hud-btn exit-btn"
              onClick={handleExitProfile}
            >
              <span>🚪</span>
              <span>Exit Profile</span>
            </button>
          </div>

          <MiniMap
            playerPos={playerPos}
            discoveredFacts={currentProgress.discoveredFacts}
            litIslands={litIslands}
          />
        </header>
      )}

      {hasSession && introPhase === 'intro' && (
        <div className="intro-banner">
          <h2>🐙 Hey! I’m Orbi!</h2>
          <p>
            Welcome to our Cosmic Ocean! Swim through cyan rings to visit all 6
            floating islands!
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIntroPhase('playing')}
          >
            Skip Intro →
          </button>
        </div>
      )}

      {factToast && (
        <div className="fact-toast" role="status">
          <strong>💡 AI Fact (+10 ⭐):</strong> {factToast}
        </div>
      )}

      {hasSession && introPhase === 'playing' && nearIsland && !activeModal && (
        <div className="lab-prompt-bar">
          <button
            type="button"
            className="lab-enter-btn"
            onClick={() => setActiveModal(nearIsland.id)}
          >
            {nearIsland.emoji} Open {nearIsland.name}
          </button>
        </div>
      )}

      {hasSession && introPhase === 'playing' && !activeModal && (
        <>
          <div className="quick-islands-bar" aria-label="All 6 islands">
            {ISLANDS.map((island) => (
              <button
                key={island.id}
                type="button"
                className={`quick-island-btn ${litIslands[island.id] ? 'is-lit' : ''}`}
                onClick={() => setActiveModal(island.id)}
              >
                <span>{island.emoji}</span>
                <span>{island.name}</span>
              </button>
            ))}
          </div>

          <VirtualJoystick
            onChange={setJoystickVec}
            onVertical={setVerticalInput}
            onBoost={() => {
              playBoostSound(muted);
              setBoostTrigger((n) => n + 1);
            }}
          />
          <div className="controls-hint">
            Swim: WASD / Arrows or Joystick • Space/E: Up • Shift: Fast
          </div>
        </>
      )}

      {activeModal === 'world' && (
        <MyWorldModal
          worldItems={currentProgress.worldItems || []}
          worldBg={currentProgress.worldBg || 0}
          onUpdateWorld={(items, bg) => {
            const wasEmpty = (currentProgress.worldItems || []).length === 0;
            if (wasEmpty && items.length > 0) playSuccessSound(muted);
            updateProgress((prev) => ({
              ...prev,
              worldItems: items,
              worldBg: bg,
              stars:
                wasEmpty && items.length > 0 ? prev.stars + 20 : prev.stars,
            }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'future' && (
        <FutureMeModal
          futureMe={currentProgress.futureMe}
          onSaveFutureMe={(profile) => {
            const firstTime = !currentProgress.futureMe;
            playSuccessSound(muted);
            updateProgress((prev) => ({
              ...prev,
              futureMe: profile,
              stars: firstTime ? prev.stars + 30 : prev.stars,
            }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'quests' && (
        <MyQuestsModal
          quests={currentProgress.quests || []}
          onUpdateQuests={(quests) =>
            updateProgress((prev) => ({ ...prev, quests }))
          }
          onQuestCompleted={() => {
            playSuccessSound(muted);
            setOrbiExpression('dancing');
            setFireworkActive(true);
            setTimeout(() => {
              setFireworkActive(false);
              setOrbiExpression('idle');
            }, 2500);
            updateProgress((prev) => ({ ...prev, stars: prev.stars + 20 }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'capsule' && (
        <TimeCapsuleModal
          capsules={currentProgress.capsules || []}
          onUpdateCapsules={(capsules) =>
            updateProgress((prev) => ({ ...prev, capsules }))
          }
          onSealCapsule={() => {
            playSuccessSound(muted);
            updateProgress((prev) => ({ ...prev, stars: prev.stars + 25 }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'vault' && (
        <MemoryVaultModal
          vault={currentProgress.vault || []}
          onUpdateVault={(vault) =>
            updateProgress((prev) => ({ ...prev, vault }))
          }
          onSaveMemory={() => {
            playSuccessSound(muted);
            updateProgress((prev) => ({ ...prev, stars: prev.stars + 20 }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'orbi' && (
        <AiLabModal
          aiLabCompleted={currentProgress.aiLabCompleted}
          onSetExpression={(expr) => {
            setOrbiExpression(expr);
            if (expr === 'confused') playConfusedSound(muted);
            if (expr === 'dancing') playSuccessSound(muted);
          }}
          onCompleteRound1={(score) => {
            updateProgress((prev) => ({
              ...prev,
              aiLabRound1Score: score,
            }));
          }}
          onCompleteRound2={(score) => {
            speakOrbi(
              'Woohoo! Varied examples helped me learn! You lit up the AI Lab!',
              muted
            );
            updateProgress((prev) => ({
              ...prev,
              aiLabRound2Score: score,
              aiLabCompleted: true,
              stars: prev.aiLabCompleted ? prev.stars : prev.stars + 50,
              stickers: prev.stickers.includes('ai-star')
                ? prev.stickers
                : [...prev.stickers, 'ai-star'],
            }));
          }}
          onClose={() => {
            setOrbiExpression('idle');
            setActiveModal(null);
          }}
        />
      )}
    </main>
  );
}
