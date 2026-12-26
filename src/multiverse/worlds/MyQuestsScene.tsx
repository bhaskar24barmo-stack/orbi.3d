import React, { useMemo } from 'react';
import * as THREE from 'three';
import { UniverseData } from '../../utils/storage.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface MyQuestsSceneProps {
  data: UniverseData;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'quests') => void;
}

export const MY_QUESTS_ZONES: InteractiveZone[] = [
  { id: 'mission_board', label: '🚀 Open Mission Board', position: [0, 0, -14], radius: 4.8 },
  { id: 'progress_tower', label: '🏆 Progress Tower', position: [12, 0, -4], radius: 4.2 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getMyQuestsGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return Math.sin(x * 0.2) * Math.cos(z * 0.2) * 0.7 + THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
}

export default function MyQuestsScene({
  data,
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: MyQuestsSceneProps) {
  const rockTex = useMemo(() => createRockyTextures('#451a03', '#d97706', 33), []);
  const doneCount = data.quests.filter((q) => q.done).length;
  const towerHeight = 3 + doneCount * 1.6;

  return (
    <group>
      <color attach="background" args={['#1f0f08']} />
      <fog attach="fog" args={['#1f0f08', 26, 72]} />
      <hemisphereLight args={['#fde68a', '#451a03', 1.25]} />
      <directionalLight position={[18, 28, 12]} intensity={1.1} color="#fef08a" />

      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[32, 30, 0.8, 32]} />
        <meshStandardMaterial map={rockTex.map} roughness={0.85} />
      </mesh>

      {/* Ancient Ruins & Mission Board */}
      <group
        position={[0, 0, -14]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('quests');
        }}
      >
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[4.5, 3.0, 0.4]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.2, 0.25]}>
          <planeGeometry args={[3.9, 2.3]} />
          <meshBasicMaterial color="#ffd23f" transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Progress Tower (grows with completed quests!) */}
      <group
        position={[12, 0, -4]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('quests');
        }}
      >
        <mesh position={[0, towerHeight / 2, 0]}>
          <cylinderGeometry args={[1.2, 1.8, towerHeight, 12]} />
          <meshStandardMaterial color="#d97706" emissive="#ffd23f" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, towerHeight + 0.8, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>

      <DimensionalPortal
        position={[0, 0, 22]}
        rotationY={Math.PI}
        title="🌌 Central Universe"
        subtitle="Return to Multiverse Hub"
        color="#6c4cf1"
        accent="#35d6ff"
        isNear={nearZoneId === 'exit_hub'}
        reducedMotion={reducedMotion}
        onActivate={onExitToHub}
      />
    </group>
  );
}
