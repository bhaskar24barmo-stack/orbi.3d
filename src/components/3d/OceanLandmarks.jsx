import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function MyWorldLandmark({ lit }) {
  return (
    <group position={[0, 0.3, 0]} scale={1.2}>
      {/* Mini personal planet */}
      <mesh position={[0, 1.35, 0]}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial
          color={lit ? '#6ddc6a' : '#2d4a48'}
          emissive={lit ? '#ffd23f' : '#000000'}
          emissiveIntensity={lit ? 0.25 : 0}
          flatShading
        />
      </mesh>
      {/* Orbiting paint palette */}
      <mesh position={[1.15, 1.4, 0.4]} rotation={[0.3, 0, 0.2]}>
        <cylinderGeometry args={[0.45, 0.45, 0.08, 12]} />
        <meshLambertMaterial color="#e8b87d" />
      </mesh>
      {[
        { pos: [1.0, 1.48, 0.5], c: '#ff70c8' },
        { pos: [1.22, 1.48, 0.55], c: '#ffd23f' },
        { pos: [1.3, 1.48, 0.32], c: '#00e5ff' },
      ].map((d, i) => (
        <mesh key={i} position={d.pos}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshBasicMaterial color={d.c} />
        </mesh>
      ))}
    </group>
  );
}

function FutureMeLandmark({ lit, reducedMotion }) {
  const starRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && starRef.current) {
      starRef.current.rotation.y = clock.elapsedTime * 1.2;
    }
  });
  return (
    <group position={[0, 0.3, 0]} scale={1.2}>
      {/* Mirror Frame */}
      <mesh position={[0, 1.55, 0]}>
        <torusGeometry args={[1.05, 0.16, 10, 24]} />
        <meshStandardMaterial color={lit ? '#ffd23f' : '#6c4cf1'} metalness={0.3} roughness={0.3} />
      </mesh>
      {/* Magic Mirror Glass */}
      <mesh position={[0, 1.55, 0]}>
        <circleGeometry args={[0.95, 24]} />
        <meshStandardMaterial
          color="#c9b6ff"
          emissive={lit ? '#00e5ff' : '#6c4cf1'}
          emissiveIntensity={lit ? 0.8 : 0.3}
          roughness={0.1}
        />
      </mesh>
      {/* Orbiting future star */}
      <group ref={starRef} position={[0, 1.55, 0]}>
        <mesh position={[1.35, 0.2, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>
    </group>
  );
}

function RocketHarbourLandmark({ lit, fireworkActive, reducedMotion }) {
  const flameRef = useRef();
  const fwRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && flameRef.current) {
      flameRef.current.scale.y = 1 + Math.sin(clock.elapsedTime * 12) * 0.2;
    }
    if (!reducedMotion && fwRef.current && fireworkActive) {
      fwRef.current.rotation.y = clock.elapsedTime * 2.5;
      fwRef.current.position.y = 3.2 + Math.sin(clock.elapsedTime * 4) * 0.4;
    }
  });
  return (
    <group position={[0, 0.3, 0]} scale={1.2}>
      {/* Launch pad */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.1, 1.3, 0.25, 10]} />
        <meshLambertMaterial color="#3c4270" />
      </mesh>
      {/* Rocket */}
      <group position={[0, 0.45, 0]} rotation={[0.08, 0, -0.1]}>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.42, 0.48, 1.3, 12]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 1.98, 0]}>
          <coneGeometry args={[0.42, 0.72, 12]} />
          <meshLambertMaterial color={lit ? '#ffd23f' : '#6c4cf1'} />
        </mesh>
        <mesh position={[0, 1.1, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 12]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        <mesh ref={flameRef} position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.28, 0.55, 10]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>
      {/* Firework burst when quest completed */}
      {fireworkActive && (
        <group ref={fwRef} position={[0, 3.2, 0]}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.1, Math.sin(a) * 0.6, Math.sin(a) * 1.1]}>
                <octahedronGeometry args={[0.18, 0]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#ffd23f' : '#ff70c8'} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

function TimeCapsuleLandmark({ lit }) {
  return (
    <group position={[0, 0.3, 0]} scale={1.15}>
      {/* Giant Glowing Bubble */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[1.35, 20, 18]} />
        <meshStandardMaterial
          color="#ff85b3"
          emissive={lit ? '#ffd23f' : '#6c4cf1'}
          emissiveIntensity={lit ? 0.5 : 0.25}
          transparent
          opacity={0.38}
          roughness={0.1}
        />
      </mesh>
      {/* Envelope inside */}
      <group position={[0, 1.5, 0]} rotation={[-0.15, 0.2, 0.08]}>
        <mesh>
          <boxGeometry args={[1.2, 0.8, 0.14]} />
          <meshLambertMaterial color="#fff5fa" />
        </mesh>
        <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 12]} />
          <meshBasicMaterial color="#ffd23f" />
        </mesh>
      </group>
    </group>
  );
}

function MemoryVaultLandmark({ lit }) {
  return (
    <group position={[0, 0.3, 0]} scale={1.2}>
      {/* Bottom Shell */}
      <mesh position={[0, 0.45, 0]} rotation={[0.1, 0, 0]}>
        <cylinderGeometry args={[1.2, 0.7, 0.45, 10]} />
        <meshStandardMaterial
          color="#4fd8c4"
          emissive={lit ? '#00e5ff' : '#103b38'}
          emissiveIntensity={lit ? 0.45 : 0.15}
          flatShading
        />
      </mesh>
      {/* Top Open Shell */}
      <mesh position={[0, 1.35, -0.45]} rotation={[-0.65, 0, 0]}>
        <cylinderGeometry args={[1.2, 0.75, 0.35, 10]} />
        <meshStandardMaterial
          color="#4fd8c4"
          emissive={lit ? '#00e5ff' : '#103b38'}
          emissiveIntensity={lit ? 0.45 : 0.15}
          flatShading
        />
      </mesh>
      {/* Glowing Pearl / Medal inside */}
      <mesh position={[0, 0.95, 0.05]}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          color="#ffd23f"
          emissive="#ffd23f"
          emissiveIntensity={lit ? 0.9 : 0.35}
        />
      </mesh>
    </group>
  );
}

function AiLabLandmark({ lit }) {
  return (
    <group position={[0, 0.3, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <icosahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial
          color={lit ? '#00e5ff' : '#2a2e5c'}
          emissive={lit ? '#00e5ff' : '#1a1e3f'}
          emissiveIntensity={lit ? 0.75 : 0.2}
          transparent
          opacity={0.75}
          flatShading
        />
      </mesh>
      <mesh position={[-3.0, 0.35, 1.8]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <cylinderGeometry args={[0.5, 0.5, 0.14, 5]} />
        <meshLambertMaterial color="#ff70c8" />
      </mesh>
      <mesh position={[3.0, 0.5, 1.6]}>
        <torusGeometry args={[0.5, 0.15, 8, 16]} />
        <meshLambertMaterial color="#00e5ff" />
      </mesh>
    </group>
  );
}

export default function OceanLandmark({ id, lit, fireworkActive, reducedMotion }) {
  switch (id) {
    case 'world':
      return <MyWorldLandmark lit={lit} />;
    case 'future':
      return <FutureMeLandmark lit={lit} reducedMotion={reducedMotion} />;
    case 'quests':
      return (
        <RocketHarbourLandmark
          lit={lit}
          fireworkActive={fireworkActive}
          reducedMotion={reducedMotion}
        />
      );
    case 'capsule':
      return <TimeCapsuleLandmark lit={lit} />;
    case 'vault':
      return <MemoryVaultLandmark lit={lit} />;
    case 'orbi':
      return <AiLabLandmark lit={lit} />;
    default:
      return null;
  }
}
