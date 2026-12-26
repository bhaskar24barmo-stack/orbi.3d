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
  onOpenPanel: (panel: 'future' | 'quests' | 'vault') => void;
}

export const FUTURE_ME_ZONES: InteractiveZone[] = [
  { id: 'vision', label: '🔮 Future Vision Room', position: [0, 0, -14], radius: 4.5 },
  { id: 'skills', label: '⚡ Skills Development Center', position: [-14, 0, -6], radius: 4.2 },
  { id: 'goals_center', label: '🎯 Dream Goals Center', position: [14, 0, -6], radius: 4.2 },
  { id: 'future_gallery', label: '🏆 Future Achievement Gallery', position: [-12, 0, 10], radius: 4.2 },
  { id: 'future_self', label: '🤖 Future Self Pavilion', position: [12, 0, 10], radius: 4.2 },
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
    [-18, -16, 13],
    [18, -16, 15],
    [-20, 6, 11],
    [20, 6, 12],
    [-9, -20, 16],
    [9, -20, 14],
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

      {/* Glowing Neon Street Grid */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12, 12.35, 36]} />
        <meshBasicMaterial color="#35d6ff" transparent opacity={0.45} />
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

      {/* A. Future Vision Room */}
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

      {/* B. Skills Development Center */}
      <group
        position={[-14, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('future');
        }}
      >
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.6, 2.0, 2.4, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>

      {/* C. Dream Goals Center */}
      <group
        position={[14, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('quests');
        }}
      >
        {[-0.9, 0, 0.9].map((x, i) => (
          <mesh key={i} position={[x, 1.4 + i * 0.4, 0]}>
            <boxGeometry args={[0.55, 2.8 + i * 0.8, 0.55]} />
            <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.35} />
          </mesh>
        ))}
      </group>

      {/* D. Future Achievement Gallery */}
      <group
        position={[-12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[2.2, 2.5, 1.0, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshPhysicalMaterial color="#ffd23f" clearcoat={1} />
        </mesh>
      </group>

      {/* E. Future Self Pavilion */}
      <group
        position={[12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('future');
        }}
      >
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[1.6, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#a855f7" transparent opacity={0.5} clearcoat={1} />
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
