import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandObject } from './IslandObjects.jsx';

function createLabelTexture(emoji, name, highlighted) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Pill background
  const x = 16;
  const y = 20;
  const w = 480;
  const h = 88;
  const r = 44;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = highlighted ? '#6c4cf1' : 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#ffd23f';
  ctx.stroke();

  // Text
  ctx.fillStyle = highlighted ? '#ffffff' : '#27205c';
  ctx.font = '800 44px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${emoji} ${name}`, 256, 66, 440);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function FloatingIsland({
  island,
  index,
  isSelected,
  isMobile,
  reducedMotion,
  onSelect,
}) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  const defaultTex = useMemo(
    () => createLabelTexture(island.emoji, island.name, false),
    [island.emoji, island.name]
  );
  const activeTex = useMemo(
    () => createLabelTexture(island.emoji, island.name, true),
    [island.emoji, island.name]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.position.y =
        Math.sin(clock.elapsedTime * 1.15 + index * 1.1) * 0.24;
    } else {
      groupRef.current.position.y = 0;
    }

    const targetScale = hovered || isSelected ? 1.07 : 1.0;
    groupRef.current.scale.lerp(
      { x: targetScale, y: targetScale, z: targetScale },
      reducedMotion ? 1 : 0.12
    );
  });

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(island.id);
  };

  const showLabel = !isMobile || isSelected;
  const isHighlighted = hovered || isSelected;

  return (
    <group position={island.position}>
      <group
        ref={groupRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Top grassy/pastel island disc */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[1.9, 1.68, 0.48, 10]} />
          <meshLambertMaterial
            color={island.color}
            emissive={isHighlighted ? island.accent : '#000000'}
            emissiveIntensity={isHighlighted ? 0.35 : 0}
            flatShading
          />
        </mesh>

        {/* Hover / Active Glow Ring */}
        {isHighlighted && (
          <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.82, 2.08, 24]} />
            <meshBasicMaterial color="#ffd23f" transparent opacity={0.85} />
          </mesh>
        )}

        {/* Rocky low-poly underside */}
        <mesh position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[1.65, 1.75, 9]} />
          <meshLambertMaterial color="#9b6a4a" flatShading />
        </mesh>

        {/* Cute low-poly tree on the side */}
        <group position={[-1.12, 0.32, 0.45]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.08, 0.13, 0.52, 7]} />
            <meshLambertMaterial color="#7a4a2a" />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <icosahedronGeometry args={[0.38, 1]} />
            <meshLambertMaterial color="#2fbf71" flatShading />
          </mesh>
        </group>

        {/* Cute decorative flower/pebble on opposite side */}
        <mesh position={[1.18, 0.36, -0.35]}>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshLambertMaterial color={island.accent} flatShading />
        </mesh>

        {/* Large, instantly recognisable 3D object */}
        <IslandObject id={island.id} reducedMotion={reducedMotion} />

        {/* Crisp 3D Sprite Label */}
        {showLabel && (
          <sprite
            position={[0, isMobile ? 2.65 : 2.55, 0]}
            scale={[2.9, 0.72, 1]}
            onClick={handleClick}
          >
            <spriteMaterial
              map={isHighlighted ? activeTex : defaultTex}
              transparent
              depthTest={false}
            />
          </sprite>
        )}
      </group>
    </group>
  );
}
