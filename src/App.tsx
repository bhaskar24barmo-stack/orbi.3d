import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import LoadingScreen from './components/LoadingScreen.tsx';
import SpaceEnvironment from './components/3d/SpaceEnvironment.tsx';
import IslandRing from './components/3d/IslandRing.tsx';
import SupportingCharacters from './components/3d/SupportingCharacters.tsx';
import PlayerController, { InteractiveZone } from './multiverse/PlayerController.tsx';
import {
  WorldLocationId,
  loadMultiverseState,
  saveMultiverseState,
} from './multiverse/WorldPersistence.ts';
import { MY_WORLD_ZONES, getMyWorldGroundHeight } from './multiverse/worlds/MyWorldScene.tsx';
import { FUTURE_ME_ZONES, getFutureMeGroundHeight } from './multiverse/worlds/FutureMeScene.tsx';
import {
  MEMORY_VAULT_ZONES,
  getMemoryVaultGroundHeight,
} from './multiverse/worlds/MemoryVaultScene.tsx';
import { MY_QUESTS_ZONES, getMyQuestsGroundHeight } from './multiverse/worlds/MyQuestsScene.tsx';
import {
  TIME_CAPSULE_ZONES,
  getTimeCapsuleGroundHeight,
} from './multiverse/worlds/TimeCapsuleScene.tsx';
import {
  DISCOVER_ORBI_ZONES,
  getDiscoverOrbiGroundHeight,
} from './multiverse/worlds/DiscoverOrbiScene.tsx';
import Orbi3DCompanion from './components/3d/Orbi3DCompanion.tsx';
import AdaptiveFpsMonitor from './components/3d/AdaptiveFpsMonitor.tsx';
import BottomMenu from './components/BottomMenu.tsx';
import OrbiGuide, { OrbiMood } from './components/OrbiGuide.tsx';
import PlacePanel from './components/PlacePanel.tsx';
import ConfettiBurst from './components/ConfettiBurst.tsx';
import VirtualJoystick from './components/VirtualJoystick.tsx';
import { ISLANDS, IslandId } from './data/islands.ts';
import { GraphicsQuality } from './types/graphics.ts';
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

const LazyMyWorld = lazy(() => import('./multiverse/worlds/MyWorldScene.tsx'));
const LazyFutureMe = lazy(() => import('./multiverse/worlds/FutureMeScene.tsx'));
const LazyMemoryVault = lazy(() => import('./multiverse/worlds/MemoryVaultScene.tsx'));
const LazyMyQuests = lazy(() => import('./multiverse/worlds/MyQuestsScene.tsx'));
const LazyTimeCapsule = lazy(() => import('./multiverse/worlds/TimeCapsuleScene.tsx'));
const LazyDiscoverOrbi = lazy(() => import('./multiverse/worlds/DiscoverOrbiScene.tsx'));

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

export default function App() {
  const [loadProgress, setLoadProgress] = useState(20);
  const [ready, setReady] = useState(false);
  const [quality, setQuality] = useState<GraphicsQuality>('HIGH');
  const [muted, setMuted] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);

  const [currentWorld, setCurrentWorld] = useState<WorldLocationId>(
    () => loadMultiverseState().lastWorld
  );
  const [warpLabel, setWarpLabel] = useState<string | null>(null);
  const [nearZone, setNearZone] = useState<InteractiveZone | null>(null);
  const [openPlaceId, setOpenPlaceId] = useState<IslandId | null>(null);

  const [playerPosition, setPlayerPosition] = useState<[number, number, number]>([0, 1, 8]);
  const [touchMove, setTouchMove] = useState({ x: 0, y: 0 });
  const [jumpTrigger, setJumpTrigger] = useState(0);

  const [data, setData] = useState<UniverseData>(() => loadUniverseData());
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [orbiMood, setOrbiMood] = useState<OrbiMood>('idle');
  const [orbiMessage, setOrbiMessage] = useState<string | null>(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number | null>(null);

  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    loadAllPhotosFromIDB().then(setPhotos);
    const timer = window.setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 35);
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (loadProgress >= 100) {
      const doneTimer = window.setTimeout(() => setReady(true), 200);
      return () => window.clearTimeout(doneTimer);
    }
  }, [loadProgress]);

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

  useEffect(() => {
    const onVisChange = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPlaceId(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('keydown', onKeyDown);
      stopAmbientMusic();
    };
  }, []);

  const updateData = useCallback((updater: (prev: UniverseData) => UniverseData) => {
    setData((prev) => {
      const next = updater(prev);
      saveUniverseData(next);
      return next;
    });
  }, []);

  const travelToWorld = useCallback(
    (target: WorldLocationId) => {
      playCometSound(muted);
      setOpenPlaceId(null);
      setNearZone(null);
      const label =
        target === 'hub'
          ? '🌌 Warping to Central Universe Hub…'
          : `✨ Entering ${ISLANDS.find((i) => i.id === target)?.emoji} ${ISLANDS.find((i) => i.id === target)?.name}…`;

      if (!reducedMotion) {
        setWarpLabel(label);
        window.setTimeout(() => setWarpLabel(null), 550);
      }

      setCurrentWorld(target);
      saveMultiverseState({ lastWorld: target, discoveredLocations: [] });
      setOrbiMood(target === 'hub' ? 'wave' : 'swim');
      setOrbiMessage(
        target === 'hub'
          ? 'Welcome to the Central Universe Hub! Walk or tap a portal to enter a world!'
          : `Welcome to ${ISLANDS.find((i) => i.id === target)?.name}! Explore with WASD/Joystick & press E to interact!`
      );
    },
    [muted, reducedMotion]
  );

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

  const handleInteractZone = useCallback(
    (zone: InteractiveZone) => {
      if (zone.id.startsWith('portal_')) {
        const wid = zone.id.replace('portal_', '') as IslandId;
        travelToWorld(wid);
      } else if (zone.id === 'exit_hub') {
        travelToWorld('hub');
      } else if (zone.id === 'goals' || zone.id === 'goals_center') {
        setOpenPlaceId('quests');
      } else if (zone.id === 'achievements' || zone.id === 'future_gallery') {
        setOpenPlaceId('vault');
      } else if (currentWorld !== 'hub') {
        setOpenPlaceId(currentWorld);
      }
    },
    [currentWorld, travelToWorld]
  );

  const worldConfig = useMemo(() => {
    switch (currentWorld) {
      case 'world':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 32,
          getGround: getMyWorldGroundHeight,
          zones: MY_WORLD_ZONES,
        };
      case 'future':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 30,
          getGround: getFutureMeGroundHeight,
          zones: FUTURE_ME_ZONES,
        };
      case 'vault':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 29,
          getGround: getMemoryVaultGroundHeight,
          zones: MEMORY_VAULT_ZONES,
        };
      case 'quests':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 30,
          getGround: getMyQuestsGroundHeight,
          zones: MY_QUESTS_ZONES,
        };
      case 'capsule':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 29,
          getGround: getTimeCapsuleGroundHeight,
          zones: TIME_CAPSULE_ZONES,
        };
      case 'orbi':
        return {
          spawn: [0, 1.5, 15] as [number, number, number],
          boundary: 30,
          getGround: getDiscoverOrbiGroundHeight,
          zones: DISCOVER_ORBI_ZONES,
        };
      default:
        return {
          spawn: [0, 1.5, 8] as [number, number, number],
          boundary: 55,
          freeFlight: true,
          getGround: (_x: number, _z: number) => 0,
          zones: [] as InteractiveZone[],
        };
    }
  }, [currentWorld]);

  const litMap = useMemo(() => getIslandProgressMap(data), [data]);

  return (
    <main>
      {!ready && <LoadingScreen progress={loadProgress} />}
      {warpLabel && <div className="warp-overlay">{warpLabel}</div>}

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
          {currentWorld === 'hub' && (
            <>
              <SpaceEnvironment
                lowGraphics={quality === 'LOW'}
                reducedMotion={reducedMotion}
              />
              <SupportingCharacters
                lowGraphics={quality === 'LOW'}
                reducedMotion={reducedMotion}
                completedQuestsCount={data.quests.filter((q) => q.done).length}
                onCatchComet={() => {
                  playCometSound(muted);
                  const fact =
                    COMET_FACTS[data.collectedFacts.length % COMET_FACTS.length];
                  setOrbiMood('wink');
                  setOrbiMessage(`☄️ Comet Fact: ${fact}`);
                }}
              />
              <IslandRing
                selectedId={null}
                revealingId={null}
                litMap={litMap}
                quality={quality}
                reducedMotion={reducedMotion}
                playerPosition={playerPosition}
                onSelectIsland={(id) => travelToWorld(id)}
                onStarfishTap={() => {
                  playTapSound(muted);
                  setOrbiMood('thumbs-up');
                  setOrbiMessage('🌟 You found a friendly space starfish!');
                }}
                onCrystalCollect={(id) => {
                  playCometSound(muted);
                  setOrbiMood('celebrate');
                  setOrbiMessage(
                    `💎 Energy crystal collected on ${ISLANDS.find((i) => i.id === id)?.name}!`
                  );
                }}
              />
              <OrbitControls
                enablePan={false}
                enableZoom
                enableDamping={!reducedMotion}
                dampingFactor={0.08}
                minDistance={18}
                maxDistance={105}
                minPolarAngle={Math.PI / 8}
                maxPolarAngle={Math.PI / 2.02}
              />
            </>
          )}

          <Suspense fallback={null}>
            {currentWorld === 'world' && (
              <LazyMyWorld
                data={data}
                quality={quality}
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
            {currentWorld === 'future' && (
              <LazyFutureMe
                quality={quality}
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
            {currentWorld === 'vault' && (
              <LazyMemoryVault
                data={data}
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
            {currentWorld === 'quests' && (
              <LazyMyQuests
                data={data}
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
            {currentWorld === 'capsule' && (
              <LazyTimeCapsule
                data={data}
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
            {currentWorld === 'orbi' && (
              <LazyDiscoverOrbi
                reducedMotion={reducedMotion}
                nearZoneId={nearZone?.id || null}
                onExitToHub={() => travelToWorld('hub')}
                onOpenPanel={(p) => setOpenPlaceId(p)}
              />
            )}
          </Suspense>

          {currentWorld !== 'hub' && (
            <>
              <Orbi3DCompanion
                targetPosition={playerPosition}
                moodColor={orbiMood === 'celebrate' ? '#ffd23f' : '#35d6ff'}
                reducedMotion={reducedMotion}
              />

              <PlayerController
                spawnPosition={worldConfig.spawn}
                boundaryRadius={worldConfig.boundary}
                freeFlight={Boolean((worldConfig as { freeFlight?: boolean }).freeFlight)}
                getGroundHeight={worldConfig.getGround}
                zones={worldConfig.zones}
                isModalOpen={Boolean(openPlaceId)}
                reducedMotion={reducedMotion}
                touchMove={touchMove}
                jumpTrigger={jumpTrigger}
                onNearZoneChange={setNearZone}
                onInteractZone={handleInteractZone}
                onPositionUpdate={setPlayerPosition}
              />
            </>
          )}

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
              <span className="brand-full">
                {currentWorld === 'hub'
                  ? 'ORBI – Central Universe'
                  : `ORBI – ${ISLANDS.find((i) => i.id === currentWorld)?.name}`}
              </span>
              <span className="brand-short">ORBI</span>
            </div>

            <div className="hud-actions">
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
            selectedId={currentWorld === 'hub' ? null : currentWorld}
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
                travelToWorld(nextIsland.id);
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

          {nearZone && !openPlaceId && (
            <div className="reveal-bar">
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleInteractZone(nearZone)}
              >
                {nearZone.label} [E]
              </button>
            </div>
          )}

          {!nearZone && currentWorld !== 'hub' && !openPlaceId && (
            <div className="reveal-bar">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setOpenPlaceId(currentWorld)}
              >
                {ISLANDS.find((i) => i.id === currentWorld)?.emoji} Open{' '}
                {ISLANDS.find((i) => i.id === currentWorld)?.name}
              </button>
            </div>
          )}

          {currentWorld !== 'hub' && !openPlaceId && (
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
            selectedId={currentWorld === 'hub' ? null : currentWorld}
            onSelectIsland={(id) => travelToWorld(id)}
            onHome={() => travelToWorld('hub')}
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
