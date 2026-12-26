import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function Cloud({ position, scale = 1, speed = 0.2, reducedMotion }) {
  const ref = useRef();
  const baseX = position[0];

  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.position.x = baseX + Math.sin(clock.elapsedTime * speed) * 0.8;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <icosahedronGeometry args={[0.65, 1]} />
        <meshLambertMaterial color="#ffffff" flatShading />
      </mesh>
      <mesh position={[-0.55, -0.1, 0]}>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshLambertMaterial color="#ffffff" flatShading />
      </mesh>
      <mesh position={[0.55, -0.08, 0.05]}>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshLambertMaterial color="#ffffff" flatShading />
      </mesh>
    </group>
  );
}

export default function WorldEnvironment({ reducedMotion }) {
  const sunRef = useRef();
  const ringRef = useRef();

  const stars = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2;
      const dist = 11 + (i % 5) * 2.4;
      arr.push({
        pos: [
          Math.cos(angle) * dist,
          ((i % 7) - 3) * 1.45,
          Math.sin(angle) * dist,
        ],
        size: 0.07 + (i % 3) * 0.04,
        color: ['#ffffff', '#ffd23f', '#ffc1df'][i % 3],
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!reducedMotion) {
      if (sunRef.current) sunRef.current.rotation.y = clock.elapsedTime * 0.25;
      if (ringRef.current) ringRef.current.rotation.z = clock.elapsedTime * 0.35;
    }
  });

  return (
    <group>
      {/* Lighting */}
      <hemisphereLight args={['#ffffff', '#8866cc', 1.15]} />
      <directionalLight position={[6, 12, 8]} intensity={0.75} color="#fff7e6" />
      <directionalLight position={[-6, -4, -6]} intensity={0.25} color="#c9b6ff" />

      {/* Central Sun Planet & Pink Ring */}
      <group position={[0, 0.4, 0]}>
        <mesh ref={sunRef}>
          <icosahedronGeometry args={[1.35, 1]} />
          <meshStandardMaterial
            color="#ffd23f"
            emissive="#ffaa00"
            emissiveIntensity={0.25}
            flatShading
          />
        </mesh>
        <mesh ref={ringRef} rotation={[1.85, 0.2, 0]}>
          <torusGeometry args={[2.25, 0.13, 8, 36]} />
          <meshLambertMaterial color="#ff85b3" flatShading />
        </mesh>
      </group>

      {/* Fluffy drifting clouds */}
      <Cloud position={[-7.5, 4.2, -5]} scale={1.1} speed={0.22} reducedMotion={reducedMotion} />
      <Cloud position={[7.8, 3.8, -4.5]} scale={0.95} speed={0.18} reducedMotion={reducedMotion} />
      <Cloud position={[0.5, 5.1, -8.5]} scale={1.25} speed={0.15} reducedMotion={reducedMotion} />
      <Cloud position={[-6.5, 3.5, 6.2]} scale={0.85} speed={0.25} reducedMotion={reducedMotion} />
      <Cloud position={[6.8, 4.5, 5.5]} scale={1.0} speed={0.2} reducedMotion={reducedMotion} />

      {/* Stars around the universe */}
      {stars.map((s, i) => (
        <mesh key={i} position={s.pos}>
          <octahedronGeometry args={[s.size, 0]} />
          <meshBasicMaterial color={s.color} />
        </mesh>
      ))}
    </group>
  );
}
