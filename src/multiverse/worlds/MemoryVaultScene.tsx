import React, { useMemo } from 'react';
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
  { id: 'crystals', label: '💎 Inspect Memory Crystals', position: [-12, 0, -4], radius: 4.2 },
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
  const floorTex = useMemo(() => createRockyTextures('#0f172a', '#0d9488', 71), []);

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

      {/* Massive Crystal Spires */}
      {[
        [-14, -12, 6.5, '#35d6ff'],
        [14, -12, 7.2, '#a855f7'],
        [-16, 8, 5.8, '#5eead4'],
        [16, 8, 6.0, '#ff8fc7'],
        [0, -14, 5.2, '#ffd23f'],
      ].map(([x, z, h, c], i) => (
        <mesh
          key={i}
          position={[x as number, (h as number) / 2, z as number]}
          rotation={[0.1, i, 0.08]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenPanel('vault');
          }}
        >
          <coneGeometry args={[1.3, h as number, 6]} />
          <meshPhysicalMaterial
            color={c as string}
            emissive={c as string}
            emissiveIntensity={0.45}
            roughness={0.1}
            clearcoat={1}
          />
        </mesh>
      ))}

      {/* Floating Memory Crystals for each saved Vault item */}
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
