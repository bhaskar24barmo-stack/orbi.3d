import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const JELLYFISH_POSITIONS: [number, number, number][] = [
  [-5.5, 2.2, 5.5],
  [5.5, 2.5, 5.5],
  [7.8, 2.6, 0],
  [5.5, 2.4, -5.5],
  [-5.5, 2.4, -5.5],
  [-7.8, 2.6, 0],
];

function JellyfishLantern({
  position,
  index,
  reducedMotion,
}: {
  position: [number, number, number];
  index: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.position.y =
        position[1] + Math.sin(clock.elapsedTime * 1.3 + index) * 0.25;
    }
  });

  const color = index % 2 === 0 ? '#35d6ff' : '#ff8fc7';

  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.32, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent
          opacity={0.88}
        />
      </mesh>
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={i} position={[x, -0.35, 0]}>
          <cylinderGeometry args={[0.015, 0.008, 0.55, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/** Dream Constellation: each completed quest adds a glowing star to a sky shape */
export function DreamConstellation({ count }: { count: number }) {
  const pts: [number, number, number][] = useMemo(
    () => [
      [-6, 9.5, -18],
      [-3, 11.2, -18],
      [0, 9.8, -18],
      [3.2, 11.4, -18],
      [6, 9.5, -18],
      [0, 13.0, -18],
    ],
    []
  );

  const visibleCount = Math.min(count, pts.length);
  if (visibleCount === 0) return null;

  return (
    <group>
      {pts.slice(0, visibleCount).map((p, i) => (
        <mesh key={i} position={p}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      ))}
    </group>
  );
}

/** Catch a Comet: tap comets streaking across the sky to collect AI facts */
export function CatchableComet({
  reducedMotion,
  onCatch,
}: {
  reducedMotion: boolean;
  onCatch: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hiddenUntil, setHiddenUntil] = useState(0);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    if (t < hiddenUntil) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    if (!reducedMotion) {
      const cycle = (t * 0.14) % 1;
      ref.current.position.set(
        THREE.MathUtils.lerp(-16, 16, cycle),
        6.5 + Math.sin(cycle * Math.PI) * 2.2,
        -11
      );
    } else {
      ref.current.position.set(0, 7.5, -11);
    }
  });

  return (
    <group
      ref={ref}
      position={[0, 7.5, -11]}
      onClick={(e) => {
        e.stopPropagation();
        setHiddenUntil(performance.now() / 1000 + 4);
        onCatch();
      }}
    >
      <mesh>
        <icosahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial
          color="#ffd23f"
          emissive="#ffd23f"
          emissiveIntensity={0.9}
        />
      </mesh>
      <mesh position={[-0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.25, 1.3, 8]} />
        <meshBasicMaterial color="#35d6ff" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

export default function SupportingCharacters({
  lowGraphics,
  reducedMotion,
  completedQuestsCount,
  onCatchComet,
}: {
  lowGraphics: boolean;
  reducedMotion: boolean;
  completedQuestsCount: number;
  onCatchComet: () => void;
}) {
  return (
    <group>
      {!lowGraphics &&
        JELLYFISH_POSITIONS.map((pos, idx) => (
          <JellyfishLantern
            key={idx}
            position={pos}
            index={idx}
            reducedMotion={reducedMotion}
          />
        ))}
      <DreamConstellation count={completedQuestsCount} />
      <CatchableComet reducedMotion={reducedMotion} onCatch={onCatchComet} />
    </group>
  );
}
