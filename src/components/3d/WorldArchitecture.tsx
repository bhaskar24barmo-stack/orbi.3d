import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandId } from '../../data/islands.ts';
import { GraphicsQuality } from '../../types/graphics.ts';
import { getLocalTerrainHeight } from '../../utils/terrain.ts';

interface WorldArchitectureProps {
  id: IslandId;
  seed: number;
  accent: string;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  onCrystalCollect: (id: IslandId) => void;
}

const PORTAL_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAG = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float a = atan(p.y, p.x);
    float swirl = sin(a * 5.0 - uTime * 3.0 + r * 18.0) * 0.5 + 0.5;
    float ring = smoothstep(0.48, 0.25, r) * smoothstep(0.05, 0.22, r);
    vec3 col = mix(vec3(0.42, 0.30, 0.95), vec3(0.21, 0.84, 1.0), swirl);
    col = mix(col, vec3(1.0, 0.82, 0.25), pow(swirl, 3.0) * 0.6);
    gl_FragColor = vec4(col, ring * 0.85);
  }
`;

function CollectibleCrystal({
  position,
  color,
  reducedMotion,
  onCollect,
}: {
  position: [number, number, number];
  color: string;
  reducedMotion: boolean;
  onCollect: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [collected, setCollected] = useState(false);

  useFrame(({ clock }) => {
    if (!ref.current || collected || reducedMotion) return;
    ref.current.rotation.y = clock.elapsedTime * 1.6;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2.4) * 0.15;
  });

  if (collected) return null;

  return (
    <mesh
      ref={ref}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        setCollected(true);
        onCollect();
      }}
    >
      <octahedronGeometry args={[0.38, 0]} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.85}
        roughness={0.08}
        clearcoat={1}
      />
    </mesh>
  );
}

/** MY WORLD: Animated reflective water, glowing trees, futuristic home domes */
function MyWorldEnv({
  seed,
  quality,
  reducedMotion,
}: {
  seed: number;
  quality: GraphicsQuality;
  reducedMotion: boolean;
}) {
  const waterRef = useRef<THREE.Mesh>(null);
  const floraRef = useRef<THREE.Group>(null);
  const fallRef = useRef<THREE.Mesh>(null);

  const sporeGeo = useMemo(() => {
    const count = quality === 'LOW' ? 18 : 48;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 4 + (i % 7) * 1.4;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.6 + (i % 5) * 0.55;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [quality]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (waterRef.current) {
      waterRef.current.position.y = -0.35 + Math.sin(t * 1.2) * 0.04;
    }
    if (floraRef.current) {
      floraRef.current.rotation.z = Math.sin(t * 1.4) * 0.03;
    }
    if (fallRef.current) {
      (fallRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.55 + Math.sin(t * 4) * 0.15;
    }
  });

  const trees: [number, number][] = [
    [-7.5, -5.5],
    [8.2, -4.8],
    [-6.8, 7.2],
    [7.4, 6.8],
    [-10.2, 1.5],
    [9.8, -1.2],
  ];

  return (
    <group>
      {/* Reflective Lake Ring */}
      <mesh ref={waterRef} position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.8, 8.6, quality === 'LOW' ? 24 : 40]} />
        <meshPhysicalMaterial
          color="#0284c7"
          roughness={0.08}
          metalness={0.25}
          clearcoat={1}
          transparent
          opacity={0.76}
        />
      </mesh>

      {/* Futuristic Home Domes */}
      {[
        [-5.2, 4.2],
        [5.6, -4.0],
      ].map(([x, z], i) => {
        const y = getLocalTerrainHeight(x, z, seed);
        return (
          <group key={i} position={[x, y, z]}>
            <mesh position={[0, 0.55, 0]}>
              <sphereGeometry args={[1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshPhysicalMaterial color="#35d6ff" transparent opacity={0.48} roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[1.15, 1.25, 0.22, 16]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Bioluminescent Swaying Trees & Glowing Flowers */}
      <group ref={floraRef}>
        {trees.map(([x, z], i) => {
          const y = getLocalTerrainHeight(x, z, seed);
          return (
            <group key={i} position={[x, y, z]}>
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.12, 0.2, 1.3, 8]} />
                <meshStandardMaterial color="#4a3525" roughness={0.85} />
              </mesh>
              <mesh position={[0, 1.45, 0]}>
                <icosahedronGeometry args={[0.68, 1]} />
                <meshStandardMaterial
                  color="#10b981"
                  emissive="#059669"
                  emissiveIntensity={0.4}
                  roughness={0.5}
                />
              </mesh>
              {/* Glowing Space Flower at tree base */}
              <mesh position={[0.48, 0.15, 0.32]}>
                <octahedronGeometry args={[0.18, 0]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#ffd23f' : '#ff8fc7'} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Cascading Cosmic Waterfall off the rim */}
      <mesh ref={fallRef} position={[0, -2.1, 14.9]} rotation={[0.12, 0, 0]}>
        <planeGeometry args={[2.2, 4.2]} />
        <meshBasicMaterial
          color="#35d6ff"
          transparent
          opacity={0.62}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating Glowing Spores / Fireflies */}
      <points geometry={sporeGeo}>
        <pointsMaterial color="#ffd23f" size={0.18} sizeAttenuation transparent opacity={0.85} />
      </points>
    </group>
  );
}

/** FUTURE ME: Sci-Fi Skyscrapers, Holographic Rings & Flying Vehicles */
function FutureMeEnv({
  seed,
  reducedMotion,
}: {
  seed: number;
  reducedMotion: boolean;
}) {
  const flyersRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && flyersRef.current) {
      flyersRef.current.rotation.y = clock.elapsedTime * 0.65;
    }
  });

  const towers: Array<{ x: number; z: number; h: number }> = [
    { x: -7.5, z: -6.2, h: 5.5 },
    { x: 7.8, z: -5.4, h: 6.4 },
    { x: -8.2, z: 5.5, h: 4.8 },
    { x: 7.2, z: 6.4, h: 5.2 },
    { x: 0, z: -8.8, h: 7.2 },
  ];

  return (
    <group>
      {towers.map((t, i) => {
        const y = getLocalTerrainHeight(t.x, t.z, seed);
        return (
          <group key={i} position={[t.x, y, t.z]}>
            <mesh position={[0, t.h / 2, 0]}>
              <boxGeometry args={[1.3, t.h, 1.3]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.85}
                roughness={0.2}
                emissive="#35d6ff"
                emissiveIntensity={0.12}
              />
            </mesh>
            <mesh position={[0, t.h + 0.15, 0]}>
              <boxGeometry args={[0.9, 0.18, 0.9]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#35d6ff' : '#ffd23f'} />
            </mesh>
          </group>
        );
      })}

      {/* Cruising Flying Vehicles */}
      <group ref={flyersRef} position={[0, 4.6, 0]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 8.5, (i - 1) * 0.8, Math.sin(a) * 8.5]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.35, 0.18, 0.9]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#35d6ff" emissiveIntensity={0.7} metalness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** TIME CAPSULE: Ancient Stone Monoliths & Swirling Time Portal */
function TimeCapsuleEnv({
  seed,
  reducedMotion,
}: {
  seed: number;
  reducedMotion: boolean;
}) {
  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: PORTAL_VERT,
        fragmentShader: PORTAL_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!reducedMotion) shaderMat.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group>
      {/* Massive Swirling Time Portal behind the Hourglass */}
      <mesh position={[0, 3.8, -5.5]} material={shaderMat}>
        <circleGeometry args={[3.4, 32]} />
      </mesh>

      {/* Ancient Stone Monoliths */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * 8.5;
        const z = Math.sin(a) * 8.5;
        const y = getLocalTerrainHeight(x, z, seed);
        return (
          <mesh key={i} position={[x, y + 1.4, z]} rotation={[0, -a, 0.08]}>
            <boxGeometry args={[0.85, 2.9, 0.65]} />
            <meshStandardMaterial color="#334155" roughness={0.9} metalness={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

/** MY QUESTS, MEMORY VAULT, DISCOVER ORBI: Unique Terrain Structures */
function OutpostDetails({
  id,
  seed,
}: {
  id: IslandId;
  seed: number;
}) {
  const spots: [number, number][] = [
    [-7.2, -5.2],
    [7.5, -5.8],
    [-6.5, 6.8],
    [7.8, 6.2],
  ];

  return (
    <group>
      {spots.map(([x, z], i) => {
        const y = getLocalTerrainHeight(x, z, seed);
        if (id === 'vault') {
          return (
            <mesh key={i} position={[x, y + 1.1, z]} rotation={[0.1, i, 0.15]}>
              <coneGeometry args={[0.55, 2.4, 6]} />
              <meshPhysicalMaterial
                color={i % 2 === 0 ? '#35d6ff' : '#a855f7'}
                emissive={i % 2 === 0 ? '#35d6ff' : '#a855f7'}
                emissiveIntensity={0.45}
                roughness={0.1}
                clearcoat={1}
              />
            </mesh>
          );
        }
        if (id === 'orbi') {
          return (
            <group key={i} position={[x, y, z]}>
              <mesh position={[0, 1.4, 0]}>
                <cylinderGeometry args={[0.25, 0.45, 2.8, 10]} />
                <meshStandardMaterial color="#1e1b4b" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[0, 2.9, 0]}>
                <sphereGeometry args={[0.28, 12, 10]} />
                <meshBasicMaterial color="#35d6ff" />
              </mesh>
            </group>
          );
        }
        // My Quests: Ancient ruins + glowing mission pillars
        return (
          <group key={i} position={[x, y, z]}>
            <mesh position={[0, 1.0, 0]}>
              <boxGeometry args={[0.9, 2.0, 0.9]} />
              <meshStandardMaterial color="#475569" roughness={0.88} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshBasicMaterial color="#ffd23f" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function WorldArchitecture({
  id,
  seed,
  accent,
  quality,
  reducedMotion,
  onCrystalCollect,
}: WorldArchitectureProps) {
  const crystalPositions: [number, number, number][] = useMemo(() => {
    const pts: [number, number][] = [
      [-5.5, 4.5],
      [5.5, -4.5],
      [4.8, 5.2],
    ];
    return pts.map(([x, z]) => [x, getLocalTerrainHeight(x, z, seed) + 0.7, z]);
  }, [seed]);

  return (
    <group>
      {id === 'world' && (
        <MyWorldEnv seed={seed} quality={quality} reducedMotion={reducedMotion} />
      )}
      {id === 'future' && (
        <FutureMeEnv seed={seed} reducedMotion={reducedMotion} />
      )}
      {id === 'capsule' && (
        <TimeCapsuleEnv seed={seed} reducedMotion={reducedMotion} />
      )}
      {(id === 'quests' || id === 'vault' || id === 'orbi') && (
        <OutpostDetails id={id} seed={seed} />
      )}

      {/* Interactive Collectible Energy Crystals */}
      {crystalPositions.map((pos, i) => (
        <CollectibleCrystal
          key={i}
          position={pos}
          color={accent}
          reducedMotion={reducedMotion}
          onCollect={() => onCrystalCollect(id)}
        />
      ))}
    </group>
  );
}
