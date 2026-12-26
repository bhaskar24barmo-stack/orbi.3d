import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GraphicsQuality } from '../../types/graphics.ts';
import { UniverseData } from '../../utils/storage.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface MyWorldSceneProps {
  data: UniverseData;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'world' | 'quests' | 'vault') => void;
}

export const MY_WORLD_ZONES: InteractiveZone[] = [
  { id: 'home', label: '🏡 Enter My Home', position: [-14, 0, -10], radius: 4.5 },
  { id: 'workspace', label: '💻 Open My Workspace', position: [14, 0, -10], radius: 4.2 },
  { id: 'goals', label: '🎯 View My Goals', position: [-14, 0, 10], radius: 4.2 },
  { id: 'achievements', label: '🏆 Achievement Gallery', position: [14, 0, 10], radius: 4.2 },
  { id: 'garden', label: '🌿 Personal Garden', position: [0, 0, -18], radius: 5.0 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getMyWorldGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  const hill = Math.sin(x * 0.18) * Math.cos(z * 0.18) * 0.85 * THREE.MathUtils.smoothstep(d, 6, 16);
  const rimMountain = THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
  return hill + rimMountain;
}

export default function MyWorldScene({
  data,
  quality,
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: MyWorldSceneProps) {
  const waterRef = useRef<THREE.Mesh>(null);
  const doorRef = useRef<THREE.Mesh>(null);

  const groundTex = useMemo(
    () => createRockyTextures('#0f3d2e', '#10b981', 42),
    []
  );

  const terrainGeo = useMemo(() => {
    const seg = quality === 'LOW' ? 24 : 40;
    const plane = new THREE.PlaneGeometry(72, 72, seg, seg);
    plane.rotateX(-Math.PI / 2);
    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getMyWorldGroundHeight(x, z));
    }
    plane.computeVertexNormals();
    return plane;
  }, [quality]);

  useFrame(({ clock }) => {
    if (!reducedMotion && waterRef.current) {
      waterRef.current.position.y = 0.08 + Math.sin(clock.elapsedTime * 1.4) * 0.03;
    }
    if (doorRef.current) {
      const targetY = nearZoneId === 'home' ? 2.8 : 1.1;
      doorRef.current.position.y = THREE.MathUtils.lerp(doorRef.current.position.y, targetY, 0.12);
    }
  });

  return (
    <group>
      {/* Peaceful Teal/Emerald Sky & Atmosphere */}
      <color attach="background" args={['#092338']} />
      <fog attach="fog" args={['#092338', 28, 72]} />
      <hemisphereLight args={['#a7f3d0', '#064e3b', 1.35]} />
      <directionalLight position={[18, 28, 16]} intensity={1.1} color="#fef3c7" />

      {/* Green Rolling Landscape with Natural Mountain Boundaries */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={groundTex.map}
          bumpMap={groundTex.bumpMap}
          bumpScale={0.22}
          roughness={0.82}
        />
      </mesh>

      {/* Peaceful Lake in Center */}
      <mesh ref={waterRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.2, 32]} />
        <meshPhysicalMaterial
          color="#0284c7"
          roughness={0.08}
          metalness={0.2}
          clearcoat={1}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Central Energy Core */}
      <mesh position={[0, 2.2, 0]}>
        <octahedronGeometry args={[0.9, 0]} />
        <meshPhysicalMaterial color="#35d6ff" emissive="#35d6ff" emissiveIntensity={0.8} clearcoat={1} />
      </mesh>

      {/* A. MY HOME (with Proximity Sliding Door!) */}
      <group
        position={[-14, getMyWorldGroundHeight(-14, -10), -10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('world');
        }}
      >
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[4.4, 3.0, 4.0]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 3.3, 0]}>
          <coneGeometry args={[3.4, 1.4, 4]} />
          <meshStandardMaterial color="#0ea5e9" roughness={0.35} />
        </mesh>
        {/* Sliding Futuristic Door */}
        <mesh ref={doorRef} position={[0, 1.1, 2.05]}>
          <boxGeometry args={[1.4, 2.2, 0.14]} />
          <meshStandardMaterial color="#35d6ff" emissive="#35d6ff" emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* B. MY WORKSPACE */}
      <group
        position={[14, getMyWorldGroundHeight(14, -10), -10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('world');
        }}
      >
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[3.2, 1.2, 2.0]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.8, -0.4]}>
          <planeGeometry args={[2.6, 1.2]} />
          <meshBasicMaterial color="#35d6ff" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* C. MY GOALS */}
      <group
        position={[-14, getMyWorldGroundHeight(-14, 10), 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('quests');
        }}
      >
        {[-1.1, 0, 1.1].map((x, i) => (
          <mesh key={i} position={[x, 1.2 + i * 0.4, 0]}>
            <cylinderGeometry args={[0.3, 0.35, 2.4 + i * 0.8, 10]} />
            <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.35} />
          </mesh>
        ))}
      </group>

      {/* D. MY ACHIEVEMENTS GALLERY */}
      <group
        position={[14, getMyWorldGroundHeight(14, 10), 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('vault');
        }}
      >
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[2.4, 2.6, 0.8, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshPhysicalMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.5} clearcoat={1} />
        </mesh>
      </group>

      {/* E. PERSONAL GARDEN (shows saved worldItems as glowing garden orbs!) */}
      <group
        position={[0, getMyWorldGroundHeight(0, -18), -18]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('world');
        }}
      >
        {[-3, -1.5, 0, 1.5, 3].map((x, i) => (
          <group key={i} position={[x, 0, (i % 2) * 1.8]}>
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.14, 0.22, 1.8, 8]} />
              <meshStandardMaterial color="#4a3525" />
            </mesh>
            <mesh position={[0, 1.9, 0]}>
              <icosahedronGeometry args={[0.72, 1]} />
              <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.35} />
            </mesh>
          </group>
        ))}
        {data.worldItems.slice(0, 5).map((item, i) => (
          <mesh key={item.id} position={[-2 + i * 1.0, 2.8, 1.2]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshBasicMaterial color="#ffd23f" />
          </mesh>
        ))}
      </group>

      {/* EXIT PORTAL BACK TO CENTRAL UNIVERSE */}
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
