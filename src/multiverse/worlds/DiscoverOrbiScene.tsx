import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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
  { id: 'ai_lab', label: '🧠 AI Lab & Discovery Gallery', position: [0, 0, -14], radius: 4.8 },
  { id: 'planet_explorer', label: '🪐 Planet Explorer', position: [-13, 0, -6], radius: 4.2 },
  { id: 'space_station', label: '🛰️ Space Station Deck', position: [13, 0, -6], radius: 4.2 },
  { id: 'journal', label: '📓 Exploration Journal', position: [-12, 0, 10], radius: 4.2 },
  { id: 'hidden_discoveries', label: '💎 Hidden Discoveries', position: [12, 0, 10], radius: 4.2 },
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
  const orreryRef = useRef<THREE.Group>(null);
  const alienTex = useMemo(() => createRockyTextures('#0f172a', '#7c3aed', 88), []);

  useFrame(({ clock }) => {
    if (!reducedMotion && orreryRef.current) {
      orreryRef.current.rotation.y = clock.elapsedTime * 0.6;
    }
  });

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

      {/* A. AI Lab & Discovery Gallery */}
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

      {/* B. Planet Explorer Hologram */}
      <group
        ref={orreryRef}
        position={[-13, 2.0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('orbi');
        }}
      >
        <mesh>
          <sphereGeometry args={[0.9, 16, 14]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
        <mesh position={[2.0, 0.3, 0]}>
          <sphereGeometry args={[0.45, 12, 10]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>

      {/* C. Space Station Deck */}
      <group
        position={[13, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('orbi');
        }}
      >
        <mesh position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.2, 0.35, 10, 24]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* D. Exploration Journal */}
      <group
        position={[-12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('orbi');
        }}
      >
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[2.0, 2.4, 0.5]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.7} />
        </mesh>
        <mesh position={[0, 1.5, 0.3]}>
          <planeGeometry args={[1.6, 1.2]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>

      {/* E. Hidden Discoveries Artifact */}
      <group
        position={[12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('orbi');
        }}
      >
        <mesh position={[0, 1.5, 0]}>
          <octahedronGeometry args={[1.0, 0]} />
          <meshPhysicalMaterial color="#ff8fc7" emissive="#ff8fc7" emissiveIntensity={0.6} clearcoat={1} />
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
