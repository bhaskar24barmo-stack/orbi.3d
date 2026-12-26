import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface TimeCapsuleSceneProps {
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'capsule') => void;
}

export const TIME_CAPSULE_ZONES: InteractiveZone[] = [
  { id: 'hourglass', label: '⏳ Open Time Capsule Altar', position: [0, 0, -14], radius: 4.8 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getTimeCapsuleGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
}

export default function TimeCapsuleScene({
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: TimeCapsuleSceneProps) {
  const stoneTex = useMemo(() => createRockyTextures('#3b0764', '#db2777', 51), []);

  return (
    <group>
      <color attach="background" args={['#140724']} />
      <fog attach="fog" args={['#140724', 24, 70]} />
      <hemisphereLight args={['#f472b6', '#3b0764', 1.2]} />
      <directionalLight position={[14, 24, 14]} intensity={1.0} color="#fbcfe8" />

      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[31, 29, 0.8, 32]} />
        <meshStandardMaterial map={stoneTex.map} roughness={0.8} />
      </mesh>

      {/* Giant Hourglass Altar */}
      <group
        position={[0, 0, -14]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('capsule');
        }}
      >
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[2.4, 2.8, 0.8, 16]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 5.2, 0]}>
          <cylinderGeometry args={[2.6, 2.4, 0.6, 16]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <coneGeometry args={[2.0, 2.4, 18]} />
          <meshPhysicalMaterial color="#ff8fc7" transparent opacity={0.45} clearcoat={1} />
        </mesh>
        <mesh position={[0, 4.0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[2.0, 2.4, 18]} />
          <meshPhysicalMaterial color="#ff8fc7" transparent opacity={0.45} clearcoat={1} />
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
