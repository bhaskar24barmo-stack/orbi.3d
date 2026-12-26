import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function PaintEaselObject({ reducedMotion }) {
  const paletteRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && paletteRef.current) {
      paletteRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5) * 0.08;
    }
  });

  return (
    <group position={[0, 0.35, 0]} scale={1.15}>
      {/* Easel legs */}
      <mesh position={[-0.45, 0.9, 0.1]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.06, 0.07, 2.0, 8]} />
        <meshLambertMaterial color="#9c5a2d" />
      </mesh>
      <mesh position={[0.45, 0.9, 0.1]} rotation={[0, 0, 0.18]}>
        <cylinderGeometry args={[0.06, 0.07, 2.0, 8]} />
        <meshLambertMaterial color="#9c5a2d" />
      </mesh>
      <mesh position={[0, 0.95, -0.45]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 2.05, 8]} />
        <meshLambertMaterial color="#7d441f" />
      </mesh>
      {/* Canvas ledge */}
      <mesh position={[0, 0.72, 0.25]}>
        <boxGeometry args={[1.3, 0.09, 0.16]} />
        <meshLambertMaterial color="#b96f39" />
      </mesh>
      {/* Canvas board */}
      <group position={[0, 1.32, 0.22]} rotation={[-0.12, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.15, 1.15, 0.08]} />
          <meshLambertMaterial color="#fff9f0" />
        </mesh>
        {/* Painted sun & hills */}
        <mesh position={[0.25, 0.28, 0.05]}>
          <circleGeometry args={[0.17, 16]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
        <mesh position={[-0.22, -0.18, 0.05]}>
          <circleGeometry args={[0.28, 16]} />
          <meshBasicMaterial color="#6fd0ff" />
        </mesh>
        <mesh position={[0.18, -0.22, 0.055]}>
          <circleGeometry args={[0.25, 16]} />
          <meshBasicMaterial color="#ff85b3" />
        </mesh>
      </group>
      {/* Floating Paint Palette */}
      <group ref={paletteRef} position={[0.78, 0.65, 0.45]} rotation={[0.3, -0.4, 0.2]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.36, 0.06, 12]} />
          <meshLambertMaterial color="#e8b87d" />
        </mesh>
        {[
          { pos: [-0.15, 0.04, 0.1], color: '#ff5c8d' },
          { pos: [0.05, 0.04, 0.18], color: '#ffd23f' },
          { pos: [0.18, 0.04, 0.02], color: '#6fd0ff' },
          { pos: [0.05, 0.04, -0.16], color: '#6c4cf1' },
        ].map((dab, i) => (
          <mesh key={i} position={dab.pos}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshLambertMaterial color={dab.color} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function CrystalBallObject({ reducedMotion }) {
  const starsRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && starsRef.current) {
      starsRef.current.rotation.y = clock.elapsedTime * 1.1;
    }
  });

  return (
    <group position={[0, 0.35, 0]} scale={1.15}>
      {/* Pedestal */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.55, 0.72, 0.36, 10]} />
        <meshLambertMaterial color="#6c4cf1" />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 0.14, 10]} />
        <meshLambertMaterial color="#ffd23f" />
      </mesh>
      {/* Crystal Sphere */}
      <mesh position={[0, 1.1, 0]}>
        <icosahedronGeometry args={[0.68, 2]} />
        <meshStandardMaterial
          color="#c9b6ff"
          emissive="#6c4cf1"
          emissiveIntensity={0.45}
          roughness={0.15}
          metalness={0.1}
          transparent
          opacity={0.88}
        />
      </mesh>
      {/* Inner glowing core */}
      <mesh position={[0, 1.1, 0]}>
        <icosahedronGeometry args={[0.35, 1]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
      {/* Orbiting mini stars */}
      <group ref={starsRef} position={[0, 1.1, 0]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 0.92, (i - 1) * 0.18, Math.sin(a) * 0.92]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshBasicMaterial color={i === 1 ? '#ffc1df' : '#ffd23f'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function RocketObject({ reducedMotion }) {
  const flameRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && flameRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 12) * 0.15;
      flameRef.current.scale.set(1, s, 1);
    }
  });

  return (
    <group position={[0, 0.55, 0]} rotation={[0.1, 0, -0.15]} scale={1.15}>
      {/* Rocket body */}
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 1.15, 12]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      {/* Nose cone */}
      <mesh position={[0, 1.78, 0]}>
        <coneGeometry args={[0.38, 0.65, 12]} />
        <meshLambertMaterial color="#6c4cf1" />
      </mesh>
      {/* Porthole window */}
      <mesh position={[0, 1.0, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.08, 12]} />
        <meshLambertMaterial color="#ffd23f" />
      </mesh>
      <mesh position={[0, 1.0, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.08, 12]} />
        <meshBasicMaterial color="#6fd0ff" />
      </mesh>
      {/* 3 Fins */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a, i) => (
        <mesh
          key={i}
          position={[Math.sin(a) * 0.45, 0.42, Math.cos(a) * 0.45]}
          rotation={[0, a, 0]}
        >
          <boxGeometry args={[0.1, 0.48, 0.35]} />
          <meshLambertMaterial color="#ff6b9d" />
        </mesh>
      ))}
      {/* Exhaust flame */}
      <mesh ref={flameRef} position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.26, 0.55, 10]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
    </group>
  );
}

export function GiantEnvelopeObject({ reducedMotion }) {
  const sealRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && sealRef.current) {
      sealRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.5) * 0.06);
    }
  });

  return (
    <group position={[0, 1.05, 0]} rotation={[-0.18, 0.15, 0.06]} scale={1.15}>
      {/* Envelope body */}
      <mesh>
        <boxGeometry args={[1.55, 1.02, 0.18]} />
        <meshLambertMaterial color="#fff5fa" />
      </mesh>
      {/* Envelope border trim */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.63, 1.1, 0.14]} />
        <meshLambertMaterial color="#ff85b3" />
      </mesh>
      {/* Top flap triangle */}
      <mesh position={[0, 0.2, 0.1]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.74, 0.55, 3]} />
        <meshLambertMaterial color="#ffc1df" />
      </mesh>
      {/* Golden wax seal */}
      <mesh ref={sealRef} position={[0, -0.02, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.07, 12]} />
        <meshLambertMaterial color="#ffd23f" />
      </mesh>
    </group>
  );
}

export function TreasureChestObject({ reducedMotion }) {
  const medalRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && medalRef.current) {
      medalRef.current.rotation.y = Math.sin(clock.elapsedTime * 1.8) * 0.25;
    }
  });

  return (
    <group position={[0, 0.35, 0]} scale={1.15}>
      {/* Chest base */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.35, 0.72, 0.9]} />
        <meshLambertMaterial color="#9c5a2d" />
      </mesh>
      {/* Gold straps */}
      {[-0.42, 0.42].map((x, i) => (
        <mesh key={i} position={[x, 0.4, 0]}>
          <boxGeometry args={[0.14, 0.75, 0.94]} />
          <meshLambertMaterial color="#ffd23f" />
        </mesh>
      ))}
      {/* Open lid tilted back */}
      <group position={[0, 0.76, -0.4]} rotation={[-0.45, 0, 0]}>
        <mesh position={[0, 0.18, 0.4]}>
          <cylinderGeometry args={[0.45, 0.45, 1.35, 10, 1, false, 0, Math.PI]} />
          <meshLambertMaterial color="#b96f39" />
        </mesh>
        <mesh position={[0, 0.18, 0.4]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.35, 1.38, 0.88]} />
          <meshLambertMaterial color="#8a4b22" />
        </mesh>
      </group>
      {/* Glowing treasure inside */}
      <mesh position={[0, 0.78, 0.05]}>
        <icosahedronGeometry args={[0.25, 0]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
      <mesh position={[-0.32, 0.76, 0.1]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color="#4fd8c4" />
      </mesh>
      <mesh position={[0.32, 0.76, 0.1]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color="#ff85b3" />
      </mesh>
      {/* Golden medal on front */}
      <mesh ref={medalRef} position={[0, 0.42, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.06, 12]} />
        <meshLambertMaterial color="#ffd23f" />
      </mesh>
    </group>
  );
}

export function OrbiRobotObject({ reducedMotion }) {
  const groupRef = useRef();
  const armRef = useRef();

  useFrame(({ clock }) => {
    if (!reducedMotion) {
      if (groupRef.current) {
        groupRef.current.position.y = 0.35 + Math.sin(clock.elapsedTime * 2) * 0.08;
      }
      if (armRef.current) {
        armRef.current.rotation.z = 0.6 + Math.sin(clock.elapsedTime * 4) * 0.35;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.35, 0]} scale={1.15}>
      {/* Torso */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.42, 0.36, 0.72, 12]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      {/* Chest heart/badge */}
      <mesh position={[0, 0.62, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.06, 12]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.28, 0]}>
        <boxGeometry args={[0.85, 0.62, 0.66]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 1.28, 0.31]}>
        <boxGeometry args={[0.68, 0.4, 0.08]} />
        <meshLambertMaterial color="#27205c" />
      </mesh>
      {/* Cute glowing eyes */}
      <mesh position={[-0.16, 1.3, 0.36]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshBasicMaterial color="#6fd0ff" />
      </mesh>
      <mesh position={[0.16, 1.3, 0.36]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshBasicMaterial color="#6fd0ff" />
      </mesh>
      {/* Antenna */}
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
        <meshLambertMaterial color="#6c4cf1" />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
      {/* Left arm */}
      <mesh position={[-0.55, 0.65, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.09, 0.09, 0.52, 8]} />
        <meshLambertMaterial color="#6c4cf1" />
      </mesh>
      {/* Right waving arm */}
      <group ref={armRef} position={[0.48, 0.8, 0]} rotation={[0, 0, 0.6]}>
        <mesh position={[0.18, 0.16, 0]} rotation={[0, 0, -0.6]}>
          <cylinderGeometry args={[0.09, 0.09, 0.52, 8]} />
          <meshLambertMaterial color="#6c4cf1" />
        </mesh>
      </group>
    </group>
  );
}

export function IslandObject({ id, reducedMotion }) {
  switch (id) {
    case 'world':
      return <PaintEaselObject reducedMotion={reducedMotion} />;
    case 'future':
      return <CrystalBallObject reducedMotion={reducedMotion} />;
    case 'quests':
      return <RocketObject reducedMotion={reducedMotion} />;
    case 'capsule':
      return <GiantEnvelopeObject reducedMotion={reducedMotion} />;
    case 'vault':
      return <TreasureChestObject reducedMotion={reducedMotion} />;
    case 'orbi':
      return <OrbiRobotObject reducedMotion={reducedMotion} />;
    default:
      return null;
  }
}
