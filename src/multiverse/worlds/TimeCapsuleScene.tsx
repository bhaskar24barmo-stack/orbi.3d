import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UniverseData } from '../../utils/storage.ts';
import { createRockyTextures } from '../../utils/proceduralTextures.ts';
import { InteractiveZone } from '../PlayerController.tsx';
import DimensionalPortal from '../PortalSystem.tsx';

interface TimeCapsuleSceneProps {
  data: UniverseData;
  reducedMotion: boolean;
  nearZoneId: string | null;
  onExitToHub: () => void;
  onOpenPanel: (panel: 'capsule') => void;
}

export const TIME_CAPSULE_ZONES: InteractiveZone[] = [
  { id: 'hourglass', label: '⏳ Time Portal & Hourglass', position: [0, 0, -14], radius: 4.8 },
  { id: 'create_capsule', label: '✉️ Create Time Capsule', position: [-13, 0, -6], radius: 4.2 },
  { id: 'future_msg', label: '💌 Future Messages', position: [13, 0, -6], radius: 4.2 },
  { id: 'open_date', label: '📅 Opening Date Dial', position: [-12, 0, 10], radius: 4.2 },
  { id: 'timeline', label: '🕰️ Timeline Explorer', position: [12, 0, 10], radius: 4.2 },
  { id: 'exit_hub', label: '🌌 Return to Central Universe', position: [0, 0, 22], radius: 4.4 },
];

export function getTimeCapsuleGroundHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  return THREE.MathUtils.smoothstep(d, 26, 35) * 6.5;
}

export default function TimeCapsuleScene({
  data,
  reducedMotion,
  nearZoneId,
  onExitToHub,
  onOpenPanel,
}: TimeCapsuleSceneProps) {
  const clockRef = useRef<THREE.Mesh>(null);
  const stoneTex = useMemo(() => createRockyTextures('#3b0764', '#db2777', 51), []);

  useFrame(({ clock }) => {
    if (!reducedMotion && clockRef.current) {
      clockRef.current.rotation.z = -clock.elapsedTime * 0.5;
    }
  });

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

      {/* A. Giant Hourglass Altar */}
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

      {/* B. Create Time Capsule Forge */}
      <group
        position={[-13, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('capsule');
        }}
      >
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.4, 1.8, 2.4, 10]} />
          <meshStandardMaterial color="#6c4cf1" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.8, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>

      {/* C. Future Messages (Floating Bubble Letters for each saved capsule) */}
      <group
        position={[13, 0, -6]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('capsule');
        }}
      >
        <mesh position={[0, 2.2, 0]}>
          <sphereGeometry args={[1.6, 18, 14]} />
          <meshPhysicalMaterial color="#ff8fc7" transparent opacity={0.35} clearcoat={1} />
        </mesh>
        {data.capsules.slice(0, 4).map((c, i) => (
          <mesh key={c.id} position={[-1.2 + i * 0.8, 2.2, 0]}>
            <boxGeometry args={[0.45, 0.3, 0.08]} />
            <meshBasicMaterial color="#ffd23f" />
          </mesh>
        ))}
      </group>

      {/* D. Opening Date Clock Dial */}
      <mesh
        ref={clockRef}
        position={[-12, 2.4, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('capsule');
        }}
      >
        <torusGeometry args={[1.8, 0.2, 10, 28]} />
        <meshStandardMaterial color="#ffd23f" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* E. Timeline Explorer */}
      <group
        position={[12, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPanel('capsule');
        }}
      >
        {[-1.5, 0, 1.5].map((x, i) => (
          <mesh key={i} position={[x, 1.0 + i * 0.5, 0]}>
            <boxGeometry args={[0.7, 2.0 + i, 0.7]} />
            <meshStandardMaterial color="#db2777" emissive="#ff8fc7" emissiveIntensity={0.3} />
          </mesh>
        ))}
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
