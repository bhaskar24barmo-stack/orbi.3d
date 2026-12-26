import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider, BallCollider } from '@react-three/rapier';
import * as THREE from 'three';
import {
  BOOST_RINGS,
  FACT_BUBBLES,
  ISLANDS,
  JELLYFISH_LANTERNS,
} from '../../data/oceanWorld.js';
import OceanLandmark from './OceanLandmarks.jsx';
import NebulaEnvironment from './NebulaEnvironment.jsx';

function createIslandSignTexture(emoji, name, lit) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(14, 18, 484, 92, 46);
  ctx.fillStyle = lit ? '#ffd23f' : '#1b1d3a';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#00e5ff';
  ctx.stroke();

  ctx.fillStyle = lit ? '#161824' : '#ffffff';
  ctx.font = '800 40px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${emoji} ${name}`, 256, 66, 450);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function JellyfishLantern({ position, color, reducedMotion, index }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.position.y =
        position[1] + Math.sin(clock.elapsedTime * 1.1 + index) * 0.45;
    }
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.65}
          transparent
          opacity={0.85}
        />
      </mesh>
      {[-0.3, 0, 0.3].map((x, i) => (
        <mesh key={i} position={[x, -0.75, 0]}>
          <cylinderGeometry args={[0.03, 0.015, 1.3, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function BoostRing({ ring, onBoost, reducedMotion }) {
  const ringRef = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.z = clock.elapsedTime * 1.4;
    }
  });

  return (
    <group position={ring.position} rotation={ring.rotation}>
      <RigidBody
        type="fixed"
        sensor
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject?.name === 'orbi-player') {
            onBoost(ring.boostDir);
          }
        }}
      >
        <BallCollider args={[1.6]} />
      </RigidBody>
      <mesh ref={ringRef}>
        <torusGeometry args={[1.7, 0.14, 10, 28]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.9}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[1.45, 0.05, 8, 24]} />
        <meshBasicMaterial color="#ffd23f" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function FactBubble({ item, collected, onCollect, reducedMotion }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.position.y =
        item.position[1] + Math.sin(clock.elapsedTime * 1.8) * 0.25;
    }
  });

  if (collected) return null;

  return (
    <group ref={ref} position={item.position}>
      <RigidBody
        type="fixed"
        sensor
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject?.name === 'orbi-player') {
            onCollect(item);
          }
        }}
      >
        <BallCollider args={[0.95]} />
      </RigidBody>
      <mesh>
        <sphereGeometry args={[0.72, 16, 16]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#6c4cf1"
          emissiveIntensity={0.45}
          transparent
          opacity={0.48}
          roughness={0.1}
        />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
    </group>
  );
}

function IslandNode({
  island,
  lit,
  fireworkActive,
  reducedMotion,
  onEnter,
  onLeave,
  onOpenIsland,
}) {
  const litTex = useMemo(
    () => createIslandSignTexture(island.emoji, island.name, true),
    [island.emoji, island.name]
  );
  const dimTex = useMemo(
    () => createIslandSignTexture(island.emoji, island.name, false),
    [island.emoji, island.name]
  );

  return (
    <group position={island.position}>
      <RigidBody type="fixed">
        <CuboidCollider args={[5.2, 0.5, 5.2]} position={[0, -0.4, 0]} />
      </RigidBody>

      <RigidBody
        type="fixed"
        sensor
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject?.name === 'orbi-player') onEnter(island.id);
        }}
        onIntersectionExit={({ other }) => {
          if (other.rigidBodyObject?.name === 'orbi-player') onLeave(island.id);
        }}
      >
        <BallCollider args={[5.5]} position={[0, 1.5, 0]} />
      </RigidBody>

      <group
        onClick={(e) => {
          e.stopPropagation();
          onOpenIsland(island.id);
        }}
      >
        {/* Island Platform */}
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[5.4, 4.6, 1.0, 12]} />
          <meshStandardMaterial
            color={lit ? island.color : '#1b1d3a'}
            emissive={lit ? island.color : '#0b0d20'}
            emissiveIntensity={lit ? 0.32 : 0.15}
            flatShading
          />
        </mesh>

        {/* Rocky Underside */}
        <mesh position={[0, -2.35, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[4.5, 3.1, 10]} />
          <meshLambertMaterial color="#271c4a" flatShading />
        </mesh>

        {/* Glowing Rim */}
        <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.05, 5.5, 24]} />
          <meshBasicMaterial
            color={lit ? '#ffd23f' : '#00e5ff'}
            transparent
            opacity={lit ? 0.95 : 0.45}
          />
        </mesh>

        <OceanLandmark
          id={island.id}
          lit={lit}
          fireworkActive={fireworkActive}
          reducedMotion={reducedMotion}
        />

        <sprite position={[0, 4.3, 0]} scale={[5.0, 1.25, 1]}>
          <spriteMaterial map={lit ? litTex : dimTex} transparent />
        </sprite>
      </group>
    </group>
  );
}

export default function CosmicOceanWorld({
  litIslands,
  fireworkActive,
  discoveredFacts,
  lowGraphics,
  reducedMotion,
  onBoost,
  onCollectFact,
  onEnterIsland,
  onLeaveIsland,
  onOpenIsland,
}) {
  return (
    <group>
      <fog attach="fog" args={['#090d2e', 32, 88]} />
      <NebulaEnvironment lowGraphics={lowGraphics} reducedMotion={reducedMotion} />

      {!lowGraphics &&
        JELLYFISH_LANTERNS.map((j, i) => (
          <JellyfishLantern
            key={i}
            index={i}
            position={j.position}
            color={j.color}
            reducedMotion={reducedMotion}
          />
        ))}

      {BOOST_RINGS.map((ring) => (
        <BoostRing
          key={ring.id}
          ring={ring}
          onBoost={onBoost}
          reducedMotion={reducedMotion}
        />
      ))}

      {FACT_BUBBLES.map((item) => (
        <FactBubble
          key={item.id}
          item={item}
          collected={discoveredFacts.includes(item.id)}
          onCollect={onCollectFact}
          reducedMotion={reducedMotion}
        />
      ))}

      {ISLANDS.map((island) => (
        <IslandNode
          key={island.id}
          island={island}
          lit={Boolean(litIslands[island.id])}
          fireworkActive={island.id === 'quests' && fireworkActive}
          reducedMotion={reducedMotion}
          onEnter={onEnterIsland}
          onLeave={onLeaveIsland}
          onOpenIsland={onOpenIsland}
        />
      ))}
    </group>
  );
}
