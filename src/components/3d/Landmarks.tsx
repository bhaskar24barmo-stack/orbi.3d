import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandId } from '../../data/islands.ts';
import { createAtmosphereMaterial, createRockyTextures } from '../../utils/proceduralTextures.ts';

interface LandmarkProps {
  id: IslandId;
  lit: boolean;
  revealing: boolean;
  reducedMotion: boolean;
  onStarfishTap?: () => void;
}

function InteractiveStarfish({
  position,
  reducedMotion,
  onTap,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
  onTap?: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [spinUntil, setSpinUntil] = useState(0);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    if (clock.elapsedTime < spinUntil) {
      ref.current.rotation.z += 0.22;
      ref.current.position.y = position[1] + 0.22;
    } else {
      ref.current.position.y = position[1];
    }
  });

  return (
    <mesh
      ref={ref}
      position={position}
      rotation={[-Math.PI / 2, 0, 0.3]}
      onClick={(e) => {
        e.stopPropagation();
        setSpinUntil(performance.now() / 1000 + 1.0);
        onTap?.();
      }}
    >
      <cylinderGeometry args={[0.22, 0.22, 0.08, 5]} />
      <meshStandardMaterial
        color="#ff8fc7"
        emissive="#ff8fc7"
        emissiveIntensity={0.45}
        roughness={0.35}
      />
    </mesh>
  );
}

/** My World: Futuristic Home Planet with Detailed Terrain, Glass Dome & Energy Core */
function MyWorldLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const orbitRef = useRef<THREE.Group>(null);
  const planetTex = useMemo(() => createRockyTextures('#0ea5e9', '#10b981', 21), []);
  const atmoMat = useMemo(() => createAtmosphereMaterial('#35d6ff', 3.0), []);

  useFrame(({ clock }) => {
    if (!reducedMotion && orbitRef.current) {
      orbitRef.current.rotation.y = clock.elapsedTime * (revealing ? 2.0 : 0.45);
    }
  });

  return (
    <group position={[0, 1.25, 0]}>
      <mesh>
        <sphereGeometry args={[0.72, 24, 20]} />
        <meshStandardMaterial
          map={planetTex.map}
          bumpMap={planetTex.bumpMap}
          bumpScale={0.1}
          roughness={0.55}
          metalness={0.12}
        />
      </mesh>
      <mesh scale={1.12} material={atmoMat}>
        <sphereGeometry args={[0.72, 20, 16]} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.98, 24, 20]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          roughness={0.06}
          metalness={0.08}
          clearcoat={1}
          transparent
          opacity={0.32}
        />
      </mesh>
      <group ref={orbitRef}>
        <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[1.25, 0.045, 10, 36]} />
          <meshStandardMaterial
            color={lit ? '#ffd23f' : '#35d6ff'}
            emissive={lit ? '#ffd23f' : '#35d6ff'}
            emissiveIntensity={0.65}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[1.25, 0.14, 0]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>
    </group>
  );
}

/** Future Me: Holographic Monoliths & Liquid-Metal Mirror */
function FutureMeLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const shardsRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && shardsRef.current) {
      shardsRef.current.rotation.z = clock.elapsedTime * (revealing ? 1.8 : 0.45);
    }
  });

  return (
    <group position={[0, 1.32, 0]}>
      {/* Flanking Futuristic Monoliths */}
      {[-1.25, 1.25].map((x, i) => (
        <mesh key={i} position={[x, -0.35, -0.2]}>
          <boxGeometry args={[0.2, 1.35, 0.2]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      <mesh>
        <torusGeometry args={[0.92, 0.1, 14, 32]} />
        <meshStandardMaterial color="#ffd23f" metalness={0.85} roughness={0.18} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.85, 28]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive={lit || revealing ? '#35d6ff' : '#6c4cf1'}
          emissiveIntensity={lit || revealing ? 0.75 : 0.35}
          metalness={0.8}
          roughness={0.08}
        />
      </mesh>
      <group ref={shardsRef}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.15]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial color="#35d6ff" emissive="#35d6ff" emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** My Quests: Adventurous Outpost with Launch Pad & Metallic Rocket */
function MyQuestsLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const rocketRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && rocketRef.current) {
      rocketRef.current.position.y = 1.15 + Math.sin(clock.elapsedTime * (revealing ? 5 : 1.4)) * 0.1;
    }
  });

  return (
    <group position={[0, 0.28, 0]}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.9, 1.05, 0.2, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Glowing Mission Beacons */}
      {[
        [-0.75, 0.35, 0.4],
        [0.75, 0.35, 0.4],
        [0, 0.35, -0.75],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.06, 0.08, 0.45, 8]} />
          <meshStandardMaterial
            color={lit ? '#ffd23f' : '#ff8fc7'}
            emissive={lit ? '#ffd23f' : '#ff8fc7'}
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
      <group ref={rocketRef} position={[0, 1.15, 0]} rotation={[0.08, 0, -0.1]}>
        <mesh>
          <cylinderGeometry args={[0.26, 0.32, 0.95, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <coneGeometry args={[0.26, 0.48, 16]} />
          <meshStandardMaterial color="#6c4cf1" metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 12]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>
    </group>
  );
}

/** Time Capsule: Ancient Cosmic Stone Ring & Time Portal Hourglass */
function TimeCapsuleLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const starRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion) {
      const t = clock.elapsedTime;
      if (starRef.current) starRef.current.position.y = 0.75 + ((t * (revealing ? 1.1 : 0.35)) % 0.9);
      if (portalRef.current) portalRef.current.rotation.z = t * 0.8;
    }
  });

  return (
    <group position={[0, 0.28, 0]}>
      <mesh ref={portalRef} position={[0, 1.15, -0.35]}>
        <torusGeometry args={[1.15, 0.09, 10, 28]} />
        <meshStandardMaterial color="#475569" roughness={0.85} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.68, 0.74, 0.14, 16]} />
        <meshStandardMaterial color="#ffd23f" metalness={0.82} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.74, 0.68, 0.14, 16]} />
        <meshStandardMaterial color="#ffd23f" metalness={0.82} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.58, 0.85, 18]} />
        <meshPhysicalMaterial color="#ff8fc7" transparent opacity={0.42} roughness={0.06} clearcoat={1} />
      </mesh>
      <mesh position={[0, 1.48, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.58, 0.85, 18]} />
        <meshPhysicalMaterial color="#ff8fc7" transparent opacity={0.42} roughness={0.06} clearcoat={1} />
      </mesh>
      <mesh ref={starRef} position={[0, 1.1, 0]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color={lit ? '#ffd23f' : '#35d6ff'} />
      </mesh>
    </group>
  );
}

/** Memory Vault: Crystal Planet with Floating Memory Fragments & Space Whale */
function MemoryVaultLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const whaleRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!reducedMotion) {
      const t = clock.elapsedTime;
      if (whaleRef.current) {
        whaleRef.current.position.y = 1.15 + Math.sin(t * 1.2) * (revealing ? 0.22 : 0.1);
        whaleRef.current.rotation.z = Math.sin(t * 0.9) * 0.04;
      }
      if (tailRef.current) {
        tailRef.current.rotation.z = -0.25 + Math.sin(t * 3.2) * 0.2;
      }
    }
  });

  return (
    <group>
      {/* Crystal Clusters on Surface */}
      {[
        { pos: [-0.95, 0.55, 0.45], h: 0.85, c: '#35d6ff' },
        { pos: [0.95, 0.65, 0.3], h: 1.0, c: '#a855f7' },
      ].map((cr, i) => (
        <mesh key={i} position={cr.pos as [number, number, number]}>
          <coneGeometry args={[0.2, cr.h, 6]} />
          <meshPhysicalMaterial
            color={cr.c}
            emissive={cr.c}
            emissiveIntensity={lit ? 0.65 : 0.3}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      ))}
      <group ref={whaleRef} position={[0, 1.15, 0]}>
        <mesh scale={[1.3, 0.8, 0.9]}>
          <sphereGeometry args={[0.78, 24, 18]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive={lit ? '#0284c7' : '#082f49'}
            emissiveIntensity={0.4}
            roughness={0.28}
            metalness={0.2}
          />
        </mesh>
        <group ref={tailRef} position={[-1.15, 0.12, 0]} rotation={[0, 0, -0.25]}>
          <mesh position={[-0.2, 0, 0.24]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[0.42, 0.07, 0.48]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.35} />
          </mesh>
          <mesh position={[-0.2, 0, -0.24]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.42, 0.07, 0.48]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.35} />
          </mesh>
        </group>
        <mesh position={[0, 0.6, 0]}>
          <dodecahedronGeometry args={[0.44, 0]} />
          <meshPhysicalMaterial
            color={lit ? '#ffd23f' : '#35d6ff'}
            emissive={lit ? '#ffd23f' : '#35d6ff'}
            emissiveIntensity={0.65}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Discover ORBI: Deep-Space Crystal Observatory & Scanner Portal */
function DiscoverOrbiLandmark({ lit, revealing, reducedMotion }: Omit<LandmarkProps, 'id'>) {
  const portalRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && portalRef.current) {
      portalRef.current.rotation.z = clock.elapsedTime * (revealing ? 2.0 : 0.6);
    }
  });

  return (
    <group position={[0, 0.28, 0]}>
      {[
        { pos: [-0.55, 0.55, 0.2], h: 1.0, c: '#6c4cf1' },
        { pos: [0.55, 0.65, -0.1], h: 1.2, c: '#35d6ff' },
        { pos: [0, 0.85, 0], h: 1.5, c: lit ? '#ffd23f' : '#a855f7' },
      ].map((s, i) => (
        <mesh key={i} position={s.pos as [number, number, number]}>
          <coneGeometry args={[0.24, s.h, 6]} />
          <meshPhysicalMaterial
            color={s.c}
            emissive={s.c}
            emissiveIntensity={lit || revealing ? 0.65 : 0.3}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      ))}
      <mesh ref={portalRef} position={[0, 1.35, 0.42]}>
        <torusGeometry args={[0.68, 0.075, 12, 28]} />
        <meshStandardMaterial color="#35d6ff" emissive="#35d6ff" emissiveIntensity={0.75} metalness={0.8} roughness={0.15} />
      </mesh>
    </group>
  );
}

export default function Landmark({
  id,
  lit,
  revealing,
  reducedMotion,
  onStarfishTap,
}: LandmarkProps) {
  return (
    <group>
      {id === 'world' && <MyWorldLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}
      {id === 'future' && <FutureMeLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}
      {id === 'quests' && <MyQuestsLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}
      {id === 'capsule' && <TimeCapsuleLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}
      {id === 'vault' && <MemoryVaultLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}
      {id === 'orbi' && <DiscoverOrbiLandmark lit={lit} revealing={revealing} reducedMotion={reducedMotion} />}

      <InteractiveStarfish
        position={[1.35, 0.28, 0.72]}
        reducedMotion={reducedMotion}
        onTap={onStarfishTap}
      />
    </group>
  );
}
