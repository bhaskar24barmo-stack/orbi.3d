import React, { useMemo } from 'react';
import { ISLANDS, IslandId } from '../data/islands.ts';
import { GraphicsQuality } from '../types/graphics.ts';
import SpaceEnvironment from '../components/3d/SpaceEnvironment.tsx';
import DimensionalPortal from './PortalSystem.tsx';
import { InteractiveZone } from './PlayerController.tsx';
import { createRockyTextures } from '../utils/proceduralTextures.ts';

interface CentralUniverseSceneProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onEnterPortal: (worldId: IslandId) => void;
}

const PORTAL_RADIUS = 19;

const WORLD_DESCRIPTIONS: Record<IslandId, string> = {
  world: 'Peaceful home planet, garden & studio',
  future: 'Sci-fi city, flying craft & goals',
  quests: 'Adventure ruins, missions & towers',
  capsule: 'Ancient hourglass & time portals',
  vault: 'Crystal caverns & saved memories',
  orbi: 'Cosmic observatory & AI discoveries',
};

export const HUB_ZONES: InteractiveZone[] = ISLANDS.map((isl, idx) => {
  const a = (idx / ISLANDS.length) * Math.PI * 2;
  return {
    id: `portal_${isl.id}`,
    label: `Enter ${isl.emoji} ${isl.name}`,
    position: [Math.sin(a) * PORTAL_RADIUS, 0, Math.cos(a) * PORTAL_RADIUS],
    radius: 4.4,
  };
});

export function getHubGroundHeight(_x: number, _z: number): number {
  return 0;
}

export default function CentralUniverseScene({
  quality,
  reducedMotion,
  nearZoneId,
  onEnterPortal,
}: CentralUniverseSceneProps) {
  const plazaTex = useMemo(
    () => createRockyTextures('#14103a', '#312e81', 99),
    []
  );

  return (
    <group>
      <SpaceEnvironment
        lowGraphics={quality === 'LOW'}
        reducedMotion={reducedMotion}
      />

      {/* Central Cosmic Hub Platform */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[24, 21, 0.8, 36]} />
        <meshStandardMaterial
          map={plazaTex.map}
          bumpMap={plazaTex.bumpMap}
          bumpScale={0.18}
          roughness={0.72}
          metalness={0.22}
        />
      </mesh>

      {/* Central Navigation Spire */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[2.4, 3.0, 0.8, 16]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <octahedronGeometry args={[1.1, 0]} />
          <meshPhysicalMaterial
            color="#35d6ff"
            emissive="#6c4cf1"
            emissiveIntensity={0.65}
            roughness={0.1}
            clearcoat={1}
          />
        </mesh>
        <pointLight position={[0, 3.0, 0]} intensity={2.6} distance={18} color="#35d6ff" />
      </group>

      {/* Floating Open-Space Ring Gates */}
      {[
        [0, 6, -32],
        [30, 5, 0],
        [-30, 5, 0],
        [0, 6, 32],
      ].map(([x, y, z], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          rotation={[0, (i % 2) * (Math.PI / 2), 0]}
        >
          <torusGeometry args={[3.2, 0.16, 10, 32]} />
          <meshStandardMaterial
            color="#35d6ff"
            emissive="#35d6ff"
            emissiveIntensity={0.7}
          />
        </mesh>
      ))}

      {/* Glowing Pathways to the 6 Dimensional Portals */}
      {ISLANDS.map((isl, idx) => {
        const a = (idx / ISLANDS.length) * Math.PI * 2;
        const px = Math.sin(a) * PORTAL_RADIUS;
        const pz = Math.cos(a) * PORTAL_RADIUS;
        return (
          <group key={isl.id}>
            <mesh
              position={[Math.sin(a) * 10, 0.03, Math.cos(a) * 10]}
              rotation={[-Math.PI / 2, 0, -a]}
            >
              <planeGeometry args={[1.2, 16]} />
              <meshBasicMaterial color={isl.accent} transparent opacity={0.28} />
            </mesh>

            <DimensionalPortal
              position={[px, 0, pz]}
              rotationY={a + Math.PI}
              title={`${isl.emoji} ${isl.name}`}
              subtitle={WORLD_DESCRIPTIONS[isl.id]}
              color={isl.color}
              accent={isl.accent}
              isNear={nearZoneId === `portal_${isl.id}`}
              reducedMotion={reducedMotion}
              onActivate={() => onEnterPortal(isl.id)}
            />
          </group>
        );
      })}
    </group>
  );
}
