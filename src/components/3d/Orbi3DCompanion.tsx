import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface Orbi3DCompanionProps {
  targetPosition: [number, number, number];
  moodColor: string;
  reducedMotion: boolean;
}

/**
 * In-world 3D Holographic Orbi Assistant that floats beside the player/explorer
 * and projects a subtle cyan/gold holographic ring in 3D space.
 */
export default function Orbi3DCompanion({
  targetPosition,
  moodColor,
  reducedMotion,
}: Orbi3DCompanionProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const tex = useTexture('/orbi.png');

  const spriteMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.95,
      }),
    [tex]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    const bob = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.22;
    const desired = new THREE.Vector3(
      targetPosition[0] + 1.8,
      targetPosition[1] + 1.35 + bob,
      targetPosition[2] + 1.2
    );
    groupRef.current.position.lerp(desired, reducedMotion ? 1 : 0.08);
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * 1.4;
    }
  });

  return (
    <group ref={groupRef} position={[1.8, 2.5, 13.2]}>
      <sprite scale={[1.45, 1.45, 1]} material={spriteMat} />
      <mesh ref={ringRef} position={[0, -0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.03, 8, 24]} />
        <meshBasicMaterial color={moodColor} transparent opacity={0.75} />
      </mesh>
      <pointLight intensity={1.1} distance={5} color={moodColor} />
    </group>
  );
}
