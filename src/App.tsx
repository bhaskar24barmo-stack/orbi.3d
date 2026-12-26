import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import LoadingScreen from './components/LoadingScreen.tsx';
import SpaceEnvironment from './components/3d/SpaceEnvironment.tsx';
import IslandRing from './components/3d/IslandRing.tsx';
import ExplorerRig from './components/3d/ExplorerRig.tsx';
import Orbi3DCompanion from './components/3d/Orbi3DCompanion.tsx';
import SupportingCharacters from './components/3d/SupportingCharacters.tsx';
import AdaptiveFpsMonitor from './components/3d/AdaptiveFpsMonitor.tsx';
import BottomMenu from './components/BottomMenu.tsx';
import OrbiGuide, { OrbiMood } from './components/OrbiGuide.tsx';
import PlacePanel from './components/PlacePanel.tsx';
import ConfettiBurst from './components/ConfettiBurst.tsx';
import VirtualJoystick from './components/VirtualJoystick.tsx';
import { ISLANDS, IslandId } from './data/islands.ts';
import { CameraMode, GraphicsQuality } from './types/graphics.ts';
import {
  UniverseData,
  clearAllDeviceData,
  createDefaultData,
  getIslandProgressMap,
  loadAllPhotosFromIDB,
  loadUniverseData,
  saveUniverseData,
} from './utils/storage.ts';
import {
  playCelebrateSound,
  playCometSound,
  playTapSound,
  speakBuddy,
  startAmbientMusic,
  stopAmbientMusic,
  stopBuddyVoice,
} from './utils/audio.ts';

const COMET_FACTS = [
  'AI learns patterns from examples — just like you learn by practicing!',
  'More varied examples help AI work fairly for everyone, everywhere.',
  'You can start learning and building AI even on a simple phone!',
  'AI can help farmers spot crop diseases early and save harvests.',
];

const STUDY_TIPS = [
  'Break big goals into tiny 10-minute quests in My Quests!',
  'Teach a friend what you learned today — teaching locks knowledge in!',
  'Stuck on a problem? Try drawing it or explaining it to Orbi!',
  'Celebrate small wins every day — your Dream Constellation grows star by star!',
];

const QUALITY_ORDER: GraphicsQuality[] = ['LOW', 'HIGH', 'ULTRA'];
const CAMERA_ORDER: CameraMode[] = ['orbit', 'third-person', 'first-person'];
const CAMERA_LABEL: Record<CameraMode, string> = {
  orbit: '🛰️ Orbit',
  'third-person': '🚀 3rd Person',
  'first-person': '👁️ 1st Person',
};

export default function App() {
  const [loadProgress, setLoadProgress] = useState(15);
  const [ready, setReady] = useState(false);
  const [quality, setQuality] = useState<GraphicsQuality>('HIGH');
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [muted, setMuted] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);

  const [selectedIslandId, setSelectedIslandId] = useState<IslandId | null>(null);
  const [nearIslandId, setNearIslandId] = useState<IslandId | null>(null);
  const [revealingId, setRevealingId] = useState<IslandId | null>(null);
  const [openPlaceId, setOpenPlaceId] = useState<IslandId | null>(null);

  const [playerPosition, setPlayerPosition] = useState<[number, number, number]>([0, 2.5, 30]);
  const [touchMove, setTouchMove] = useState({ x: 0, y: 0 });
  const [jumpTrigger, setJumpTrigger] = useState(0);

  const [data, setData] = useState<UniverseData>(() => loadUniverseData());
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [orbiMood, setOrbiMood] = useState<OrbiMood>('idle');
  const [orbiMessage, setOrbiMessage] = useState<string | null>(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (focusSecondsLeft === null) return;
    const t = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          playCelebrateSound(muted);
          setOrbiMood('celebrate');
          setOrbiMessage('🎉 15-minute Focus Session complete! Great job studying!');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusSecondsLeft, muted]);

  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const revealTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadAllPhotosFromIDB().then(setPhotos);
    const timer = window.setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 30);
      });
    }, 220);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (loadProgress >= 100) {
      const doneTimer = window.setTimeout(() => setReady(true), 200);
      return () => window.clearTimeout(doneTimer);
    }
  }, [loadProgress]);

  useEffect(() => {
    const onVisChange = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPlaceId(null);
        setRevealingId(null);
        setSelectedIslandId(null);
      } else if (e.key.toLowerCase() === 'c' && !openPlaceId) {
        setCameraMode((prev) => CAMERA_ORDER[(CAMERA_ORDER.indexOf(prev) + 1) % CAMERA_ORDER.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('keydown', onKeyDown);
      stopAmbientMusic();
    };
  }, [openPlaceId]);

  const updateData = useCallback((updater: (prev: UniverseData) => UniverseData) => {
    setData((prev) => {
      const next = updater(prev);
      saveUniverseData(next);
      return next;
    });
  }, []);

  const handleSelectIsland = useCallback(
    (id: IslandId) => {
      playTapSound(muted);
      setSelectedIslandId(id);
      setCameraMode('third-person');
      setOpenPlaceId(null);
      setRevealingId(null);
      setOrbiMood('swim');
      const isl = ISLANDS.find((i) => i.id === id);
      if (isl) {
        setOrbiMessage(
          `Landed on ${isl.emoji} ${isl.name}! Roam with WASD/Joystick, or tap "Open ${isl.name}"!`
        );
      }
    },
    [muted]
  );

  const handleSkipReveal = () => {
    if (!revealingId) return;
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    const id = revealingId;
    setRevealingId(null);
    setOpenPlaceId(id);
    setOrbiMood('idle');
  };

  const handleHome = () => {
    playTapSound(muted);
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    setRevealingId(null);
    setOpenPlaceId(null);
    setSelectedIslandId(null);
    setCameraMode('orbit');
    setOrbiMood('wave');
    setOrbiMessage(null);
  };

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!nextMuted) {
      setAudioUnlocked(true);
      playTapSound(false);
      startAmbientMusic(false);
    } else {
      stopAmbientMusic();
      stopBuddyVoice();
    }
  };

  const handleCatchComet = () => {
    playCometSound(muted);
    const fact = COMET_FACTS[data.collectedFacts.length % COMET_FACTS.length];
    setOrbiMood('wink');
    setOrbiMessage(`☄️ Comet Fact: ${fact}`);
    updateData((prev) => ({
      ...prev,
      collectedFacts: prev.collectedFacts.includes(fact)
        ? prev.collectedFacts
        : [...prev.collectedFacts, fact],
    }));
  };

  const litMap = useMemo(() => getIslandProgressMap(data), [data]);
  const completedQuestsCount = data.quests.filter((q) => q.done).length;
  const nearIsland = ISLANDS.find((i) => i.id === nearIslandId) || null;

  return (
    <main>
      {!ready && <LoadingScreen progress={loadProgress} />}

      <div className="universe-canvas">
        <Canvas
          dpr={quality === 'LOW' ? [1, 1] : [1, 1.5]}
          shadows={quality !== 'LOW'}
          frameloop={isTabVisible ? 'always' : 'never'}
          camera={{ fov: 46, near: 0.1, far: 200, position: [0, 32, 74] }}
          gl={{
            antialias: quality !== 'LOW',
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <SpaceEnvironment
            lowGraphics={quality === 'LOW'}
            reducedMotion={reducedMotion}
          />
          <SupportingCharacters
            lowGraphics={quality === 'LOW'}
            reducedMotion={reducedMotion}
            completedQuestsCount={completedQuestsCount}
            onCatchComet={handleCatchComet}
          />
          <IslandRing
            selectedId={selectedIslandId}
            revealingId={revealingId}
            litMap={litMap}
            quality={quality}
            reducedMotion={reducedMotion}
            playerPosition={playerPosition}
            onSelectIsland={handleSelectIsland}
            onStarfishTap={() => {
              playTapSound(muted);
              setOrbiMood('thumbs-up');
              setOrbiMessage('🌟 You found a friendly space starfish!');
            }}
            onCrystalCollect={(id) => {
              playCometSound(muted);
              setOrbiMood('celebrate');
              setOrbiMessage(`💎 Energy crystal collected on ${ISLANDS.find((i) => i.id === id)?.name}!`);
            }}
          />
          {cameraMode !== 'orbit' && (
            <Orbi3DCompanion
              targetPosition={playerPosition}
              moodColor={orbiMood === 'celebrate' ? '#ffd23f' : '#35d6ff'}
              reducedMotion={reducedMotion}
            />
          )}
          <ExplorerRig
            cameraMode={cameraMode}
            selectedId={selectedIslandId}
            reducedMotion={reducedMotion}
            tiltEnabled={tiltEnabled}
            isModalOpen={Boolean(openPlaceId)}
            touchMove={touchMove}
            jumpTrigger={jumpTrigger}
            onPositionUpdate={setPlayerPosition}
            onNearIslandChange={setNearIslandId}
          />
          <AdaptiveFpsMonitor
            quality={quality}
            onAutoDowngrade={(next) => {
              setQuality(next);
              setOrbiMessage(`⚡ Switched to ${next} graphics for smoother frame rate!`);
            }}
          />
        </Canvas>
      </div>

      {ready && (
        <>
          <header className="top-hud">
            <div className="brand-pill">
              <span>🌌</span>
              <span className="brand-full">ORBI – My Universe</span>
              <span className="brand-short">ORBI</span>
            </div>

            <div className="hud-actions">
              <button
                type="button"
                className="brand-pill"
                style={{ cursor: 'pointer' }}
                onClick={() =>
                  setCameraMode(
                    (prev) =>
                      CAMERA_ORDER[
                        (CAMERA_ORDER.indexOf(prev) + 1) % CAMERA_ORDER.length
                      ]
                  )
                }
              >
                <span>{CAMERA_LABEL[cameraMode]}</span>
              </button>

              <button
                type="button"
                className="brand-pill"
                style={{ cursor: 'pointer' }}
                onClick={handleToggleSound}
                aria-label={muted ? 'Turn sound on' : 'Mute sound'}
              >
                <span>{muted ? '🔇' : '🔊'}</span>
                <span>{muted ? (audioUnlocked ? 'Muted' : 'Sound') : 'On'}</span>
              </button>

              <button
                type="button"
                className="brand-pill"
                style={{ cursor: 'pointer' }}
                onClick={() =>
                  setQuality(
                    (prev) =>
                      QUALITY_ORDER[
                        (QUALITY_ORDER.indexOf(prev) + 1) % QUALITY_ORDER.length
                      ]
                  )
                }
              >
                <span>⚡</span>
                <span>{quality}</span>
              </button>
            </div>
          </header>

          <OrbiGuide
            selectedId={selectedIslandId}
            mood={orbiMood}
            wardrobe={data.wardrobe}
            customMessage={orbiMessage}
            tiltEnabled={tiltEnabled}
            focusSecondsLeft={focusSecondsLeft}
            onTapOrbi={() => {
              playTapSound(muted);
              setOrbiMessage(null);
              setOrbiMood((m) => (m === 'wink' ? 'thumbs-up' : 'wink'));
            }}
            onGuideNext={() => {
              const nextIsland = ISLANDS.find((i) => !litMap[i.id]);
              if (nextIsland) {
                const msg = `Let’s visit ${nextIsland.emoji} ${nextIsland.name} next!`;
                setOrbiMessage(msg);
                speakBuddy(msg, muted);
                handleSelectIsland(nextIsland.id);
              } else {
                const msg = '🌟 Amazing! All 6 worlds are lit up in your universe!';
                setOrbiMood('celebrate');
                setOrbiMessage(msg);
                speakBuddy(msg, muted);
              }
            }}
            onAskFact={() => {
              playCometSound(muted);
              const fact = COMET_FACTS[Math.floor(Math.random() * COMET_FACTS.length)];
              setOrbiMood('think');
              setOrbiMessage(`💡 ${fact}`);
              speakBuddy(fact, muted);
            }}
            onAskStudyTip={() => {
              playTapSound(muted);
              const tip = STUDY_TIPS[Math.floor(Math.random() * STUDY_TIPS.length)];
              setOrbiMood('thumbs-up');
              setOrbiMessage(`🎯 ${tip}`);
              speakBuddy(tip, muted);
            }}
            onToggleTilt={() => {
              playTapSound(muted);
              setTiltEnabled((v) => !v);
            }}
            onToggleFocus={() => {
              playTapSound(muted);
              setFocusSecondsLeft((prev) => (prev === null ? 15 * 60 : null));
            }}
          />

          {revealingId && (
            <div className="reveal-bar">
              <button
                type="button"
                className="btn-primary"
                onClick={handleSkipReveal}
              >
                Open Now →
              </button>
            </div>
          )}

          {(selectedIslandId || nearIsland) && !openPlaceId && (
            <div className="reveal-bar">
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  setOpenPlaceId((selectedIslandId || nearIsland!.id) as IslandId)
                }
              >
                {(ISLANDS.find((i) => i.id === (selectedIslandId || nearIsland?.id))?.emoji || '✨')}{' '}
                Open{' '}
                {ISLANDS.find((i) => i.id === (selectedIslandId || nearIsland?.id))?.name}
              </button>
            </div>
          )}

          {cameraMode !== 'orbit' && !openPlaceId && (
            <VirtualJoystick
              onChange={setTouchMove}
              onVertical={() => {}}
              onBoost={() => {
                playTapSound(muted);
                setJumpTrigger((n) => n + 1);
              }}
            />
          )}

          <BottomMenu
            selectedId={selectedIslandId}
            onSelectIsland={handleSelectIsland}
            onHome={handleHome}
          />
        </>
      )}

      <ConfettiBurst active={confettiActive} />

      {openPlaceId && (
        <PlacePanel
          placeId={openPlaceId}
          data={data}
          photos={photos}
          onUpdateData={updateData}
          onPhotoAdded={(id, url) => setPhotos((p) => ({ ...p, [id]: url }))}
          onPhotoDeleted={(id) =>
            setPhotos((p) => {
              const next = { ...p };
              delete next[id];
              return next;
            })
          }
          onQuestCompleted={() => {
            playCelebrateSound(muted);
            setOrbiMood('celebrate');
            setOrbiMessage('🎉 Woohoo! Another star added to your Dream Constellation!');
            setConfettiActive(true);
            window.setTimeout(() => setConfettiActive(false), 2400);
          }}
          onTrainOrbiMood={(m) => {
            setOrbiMood(m);
            if (m === 'celebrate') playCelebrateSound(muted);
          }}
          onDeleteAllData={async () => {
            await clearAllDeviceData();
            setData(createDefaultData());
            setPhotos({});
            setOrbiMessage('🔒 All local data on this device has been deleted.');
          }}
          onClose={() => {
            setOpenPlaceId(null);
            setOrbiMood('idle');
          }}
        />
      )}
    </main>
  );
}
