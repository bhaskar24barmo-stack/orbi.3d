import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface DiscoverOrbiSceneProps {
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'orbi') => void;
}

export const DISCOVER_ORBI_ZONES: InteractiveZone[] = [
  { id: 'ai_lab', label: '🧠 Open ORBI AI Lab', position: [0, 0, -14], radius: 4.8 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getDiscoverOrbiGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
}

export default function DiscoverOrbiScene({
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: DiscoverOrbiSceneProps) {
  const alienTex = useMemo(() => createRockyTextures('#0f172a', '#7c3aed', 88), []);

  return (
    <group>
      <color attach="background" args={['#050a1f']} />
      <fog attach="fog" args={['#050a1f', 26, 74]} />
      <hemisphereLight args={['#35d6ff', '#1e1b4b', 1.2]} />
      <directionalLight position={[14, 24, 14]} intensity={1.0} color="#93c5fd" />

      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[32, 30, 0.8, 32]} />
        <meshStandardMaterial map={alienTex.map} roughness={0.75} metalness={0.25} />
      </mesh>

      {/* Deep-Space Observatory Core */}
      <group
        position={[0, 0, -14]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('orbi');
        }}
      >
        <mesh position={[0, 2.5, 0]}>
          <icosahedronGeometry args={[1.8, 1]} />
          <meshPhysicalMaterial
            color="#35d6ff"
            emissive="#6c4cf1"
            emissiveIntensity={0.65}
            clearcoat={1}
            transparent
            opacity={0.82}
          />
        </mesh>
        <mesh position={[0, 2.5, 0]} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[3.1, 0.14, 10, 32]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.85} roughness={0.2} />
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
