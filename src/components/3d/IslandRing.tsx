import React, { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ISLANDS, IslandConfig, IslandId } from '../../data/islands.ts';
import { GraphicsQuality } from '../../types/graphics.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { createPlanetaryTerrainGeometry } from '../../utils/terrain.ts';

const LazyLandmark = lazy(() => import('./Landmarks.tsx'));
const LazyWorldArch = lazy(() => import('./WorldArchitecture.tsx'));

interface IslandRingProps {
  selectedId: IslandId | null;
  revealingId: IslandId | null;
  litMap: Record<IslandId, boolean>;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  playerPosition: [number, number, number];
  onSelectIsland: (id: IslandId) => void;
  onStarfishTap: () => void;
  onCrystalCollect: (id: IslandId) => void;
}

function createLabelTexture(emoji: string, name: string, active: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.beginPath();
  ctx.roundRect(14, 18, 484, 92, 46);
  ctx.fillStyle = active ? 'rgba(108, 76, 241, 0.92)' : 'rgba(12, 10, 38, 0.88)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = active ? '#ffd23f' : '#35d6ff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${emoji} ${name}`, 256, 66, 446);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const TMP_SCALE = new THREE.Vector3();

function ExplorableWorld({
  island,
  isSelected,
  isRevealing,
  lit,
  quality,
  reducedMotion,
  isNear,
  onSelect,
  onStarfishTap,
  onCrystalCollect,
}: {
  island: IslandConfig;
  isSelected: boolean;
  isRevealing: boolean;
  lit: boolean;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  isNear: boolean;
  onSelect: (id: IslandId) => void;
  onStarfishTap: () => void;
  onCrystalCollect: (id: IslandId) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const segments = quality === 'LOW' ? 18 : quality === 'HIGH' ? 28 : 36;
  const terrainGeo = useMemo(
    () => createPlanetaryTerrainGeometry(island.seed, segments),
    [island.seed, segments]
  );

  const rockTex = useMemo(
    () => createRockyTextures(island.terrainHex, island.color, island.seed),
    [island.color, island.terrainHex, island.seed]
  );

  const defaultTex = useMemo(
    () => createLabelTexture(island.emoji, island.name, false),
    [island.emoji, island.name]
  );
  const activeTex = useMemo(
    () => createLabelTexture(island.emoji, island.name, true),
    [island.emoji, island.name]
  );

  useFrame(({ clock }) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.z = clock.elapsedTime * 0.22;
    }
  });

  const highlighted = hovered || isSelected || lit;
  const showDetail = quality !== 'LOW' || isSelected || isNear;

  return (
    <group position={island.position}>
      {/* Sculpted Planetary Landscape */}
      <mesh
        geometry={terrainGeo}
        receiveShadow={quality !== 'LOW'}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(island.id);
        }}
      >
        <meshStandardMaterial
          map={rockTex.map}
          bumpMap={rockTex.bumpMap}
          bumpScale={0.28}
          roughness={0.82}
          metalness={0.14}
        />
      </mesh>

      {/* Deep Planetary Crust Underside */}
      <mesh position={[0, -5.8, 0]} rotation={[Math.PI, 0.3, 0]}>
        <coneGeometry args={[15.5, 9.2, 18]} />
        <meshStandardMaterial
          map={rockTex.map}
          bumpMap={rockTex.bumpMap}
          bumpScale={0.35}
          roughness={0.92}
        />
      </mesh>

      {/* Planetary Atmospheric Orbital Ring */}
      <mesh
        ref={ringRef}
        position={[0, 0.4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[16.2, 16.6, 48]} />
        <meshBasicMaterial
          color={highlighted ? '#ffd23f' : island.accent}
          transparent
          opacity={highlighted ? 0.65 : 0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <pointLight
        position={[0, 7, 0]}
        intensity={lit ? 3.4 : highlighted ? 2.4 : 1.1}
        distance={28}
        color={island.accent}
      />

      {/* Progressive World Detail + Landmarks */}
      <Suspense fallback={null}>
        <LazyLandmark
          id={island.id}
          lit={lit}
          revealing={isRevealing}
          reducedMotion={reducedMotion}
          onStarfishTap={onStarfishTap}
        />
        {showDetail && (
          <LazyWorldArch
            id={island.id}
            seed={island.seed}
            accent={island.accent}
            quality={quality}
            reducedMotion={reducedMotion}
            onCrystalCollect={onCrystalCollect}
          />
        )}
      </Suspense>

      {/* Floating Destination Beacon Label */}
      <sprite position={[0, 6.2, 0]} scale={[6.2, 1.55, 1]}>
        <spriteMaterial
          map={highlighted ? activeTex : defaultTex}
          transparent
          depthTest={false}
        />
      </sprite>
    </group>
  );
}

export default function IslandRing({
  selectedId,
  revealingId,
  litMap,
  quality,
  reducedMotion,
  playerPosition,
  onSelectIsland,
  onStarfishTap,
  onCrystalCollect,
}: IslandRingProps) {
  return (
    <group>
      {ISLANDS.map((island) => {
        const dist = Math.hypot(
          playerPosition[0] - island.position[0],
          playerPosition[2] - island.position[2]
        );
        return (
          <ExplorableWorld
            key={island.id}
            island={island}
            isSelected={selectedId === island.id}
            isRevealing={revealingId === island.id}
            lit={litMap[island.id]}
            quality={quality}
            reducedMotion={reducedMotion}
            isNear={dist < 26}
            onSelect={onSelectIsland}
            onStarfishTap={onStarfishTap}
            onCrystalCollect={onCrystalCollect}
          />
        );
      })}
    </group>
  );
}
