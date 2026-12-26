import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GraphicsQuality } from '../../types/graphics.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface FutureMeSceneProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'future' | 'quests') => void;
}

export const FUTURE_ME_ZONES: InteractiveZone[] = [
  { id: 'vision', label: '🔮 Future Vision Room', position: [0, 0, -14], radius: 4.5 },
  { id: 'skills', label: '⚡ Skills Development Center', position: [-14, 0, -4], radius: 4.2 },
  { id: 'goals_center', label: '🎯 Dream Goals Center', position: [14, 0, -4], radius: 4.2 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getFutureMeGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return THREE.MathUtils.smoothstep(d, 27, 35) * 7.0;
}

export default function FutureMeScene({
  quality,
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: FutureMeSceneProps) {
  const flyersRef = useRef<THREE.Group>(null);
  const cityTex = useMemo(() => createRockyTextures('#0f172a', '#312e81', 55), []);

  useFrame(({ clock }) => {
    if (!reducedMotion && flyersRef.current) {
      flyersRef.current.rotation.y = clock.elapsedTime * 0.45;
    }
  });

  const towers = [
    [-16, -14, 12],
    [16, -14, 14],
    [-18, 8, 10],
    [18, 8, 11],
    [-8, -18, 15],
    [8, -18, 13],
  ];

  return (
    <group>
      <color attach="background" args={['#090821']} />
      <fog attach="fog" args={['#090821', 26, 74]} />
      <hemisphereLight args={['#35d6ff', '#1e1b4b', 1.2]} />
      <directionalLight position={[15, 25, 15]} intensity={1.0} color="#c4b5fd" />

      {/* Neon-Lit City Plaza */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[32, 30, 0.8, quality === 'LOW' ? 24 : 40]} />
        <meshStandardMaterial map={cityTex.map} roughness={0.5} metalness={0.45} />
      </mesh>

      {/* Skyscrapers */}
      {towers.map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[3.2, h, 3.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, h + 0.25, 0]}>
            <boxGeometry args={[2.2, 0.3, 2.2]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#35d6ff' : '#ffd23f'} />
          </mesh>
        </group>
      ))}

      {/* Flying Vehicles */}
      <group ref={flyersRef} position={[0, 8, 0]}>
        {[0, 1.6, 3.2, 4.8].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 14, (i % 2) * 2, Math.sin(a) * 14]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.5, 0.25, 1.4]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#35d6ff" emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>

      {/* Future Vision Room */}
      <group
        position={[0, 0, -14]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('future');
        }}
      >
        <mesh position={[0, 2.8, 0]}>
          <torusGeometry args={[2.2, 0.22, 12, 32]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[0, 2.8, 0]}>
          <circleGeometry args={[2.0, 28]} />
          <meshStandardMaterial color="#6c4cf1" emissive="#35d6ff" emissiveIntensity={0.6} metalness={0.8} roughness={0.1} />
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
