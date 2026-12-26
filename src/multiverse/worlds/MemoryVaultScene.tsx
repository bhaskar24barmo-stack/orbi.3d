import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseData } from '../../utils/storage.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface MemoryVaultSceneProps {
  data: UniverseData;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'vault') => void;
}

export const MEMORY_VAULT_ZONES: InteractiveZone[] = [
  { id: 'gallery', label: '🖼️ Open Memory Gallery', position: [0, 0, -14], radius: 4.8 },
  { id: 'crystals', label: '💎 Inspect Memory Crystals', position: [-13, 0, -6], radius: 4.2 },
  { id: 'rooms', label: '🏛️ Memory Rooms', position: [13, 0, -6], radius: 4.2 },
  { id: 'timeline', label: '🕰️ Memory Timeline', position: [-12, 0, 10], radius: 4.2 },
  { id: 'create_memory', label: '✨ Create Memory Altar', position: [12, 0, 10], radius: 4.2 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getMemoryVaultGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
}

export default function MemoryVaultScene({
  data,
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: MemoryVaultSceneProps) {
  const whaleRef = useRef<THREE.Group>(null);
  const floorTex = useMemo(() => createRockyTextures('#0f172a', '#0d9488', 71), []);

  useFrame(({ clock }) => {
    if (!reducedMotion && whaleRef.current) {
      const t = clock.elapsedTime * 0.35;
      whaleRef.current.position.set(Math.sin(t) * 14, 9.5 + Math.sin(t * 2) * 0.8, Math.cos(t) * 14);
      whaleRef.current.rotation.y = t + Math.PI / 2;
    }
  });

  return (
    <group>
      <color attach="background" args={['#0d0624']} />
      <fog attach="fog" args={['#0d0624', 24, 68]} />
      <hemisphereLight args={['#5eead4', '#1e1b4b', 1.2]} />
      <directionalLight position={[12, 22, 12]} intensity={0.9} color="#a78bfa" />

      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[31, 29, 0.8, 32]} />
        <meshStandardMaterial map={floorTex.map} roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Swimming Space Whale Overhead */}
      <group ref={whaleRef} position={[0, 9.5, -14]}>
        <mesh scale={[1.4, 0.8, 0.9]}>
          <sphereGeometry args={[1.6, 20, 16]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <dodecahedronGeometry args={[0.8, 0]} />
          <meshPhysicalMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.6} clearcoat={1} />
        </mesh>
      </group>

      {/* A. Memory Gallery Arch */}
      <group
        position={[0, 0, -14]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        <mesh position={[0, 2.8, 0]}>
          <torusGeometry args={[2.5, 0.25, 10, 28, Math.PI]} />
          <meshPhysicalMaterial color="#35d6ff" emissive="#35d6ff" emissiveIntensity={0.5} clearcoat={1} />
        </mesh>
      </group>

      {/* B. Memory Crystals */}
      <group
        position={[-13, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        {[
          [-1, 2.2, 0, '#35d6ff'],
          [0, 3.0, -0.5, '#a855f7'],
          [1, 2.0, 0.5, '#ff8fc7'],
        ].map(([x, h, z, c], i) => (
          <mesh key={i} position={[x as number, (h as number) / 2, z as number]}>
            <coneGeometry args={[0.7, h as number, 6]} />
            <meshPhysicalMaterial color={c as string} emissive={c as string} emissiveIntensity={0.5} clearcoat={1} />
          </mesh>
        ))}
      </group>

      {/* C. Memory Rooms */}
      <group
        position={[13, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[3.5, 3.0, 3.0]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color="#5eead4" />
        </mesh>
      </group>

      {/* D. Memory Timeline Stepping Stones */}
      <group
        position={[-12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        {[-1.5, 0, 1.5].map((x, i) => (
          <mesh key={i} position={[x, 0.25, 0]}>
            <cylinderGeometry args={[0.6, 0.65, 0.4, 12]} />
            <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.4} />
          </mesh>
        ))}
      </group>

      {/* E. Create Memory Altar */}
      <group
        position={[12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[1.4, 1.8, 2.0, 10]} />
          <meshStandardMaterial color="#0d9488" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <icosahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>

      {/* Floating Memory Crystals for saved items */}
      {data.vault.slice(0, 6).map((item, i) => (
        <mesh
          key={item.id}
          position={[-5 + i * 2, 2.5, -8]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenPanel('vault');
          }}
        >
          <octahedronGeometry args={[0.55, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      ))}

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
