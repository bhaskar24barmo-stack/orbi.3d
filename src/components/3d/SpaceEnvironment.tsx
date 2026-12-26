import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createAtmosphereMaterial,
  createGasGiantTexture,
  createRockyTextures,
  createSpiralGalaxyTexture,
} from '../../utils/proceduralTextures.ts';

interface SpaceEnvironmentProps {
  lowGraphics: boolean;
  reducedMotion: boolean;
}

const NEBULA_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const NEBULA_FRAG = `
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = dir.y * 0.5 + 0.5;
    float band = exp(-pow((dir.y * 1.45 - dir.x * 0.42), 2.0) * 5.2);
    float swirl = sin(dir.x * 5.2 + dir.z * 3.8) * cos(dir.z * 3.1 - dir.y * 3.4) * 0.5 + 0.5;

    vec3 deepCosmos = vec3(0.014, 0.016, 0.055);
    vec3 slateBlue = vec3(0.04, 0.07, 0.20);
    vec3 nebulaViolet = vec3(0.26, 0.14, 0.58);
    vec3 nebulaCyan = vec3(0.08, 0.46, 0.68);
    vec3 warmGold = vec3(0.55, 0.36, 0.18);

    vec3 col = mix(deepCosmos, slateBlue, smoothstep(0.15, 0.85, h));
    col = mix(col, nebulaViolet, band * 0.52);
    col = mix(col, nebulaCyan, band * swirl * 0.34);
    col = mix(col, warmGold, pow(swirl, 3.0) * band * 0.18);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function NebulaSky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: NEBULA_VERT,
        fragmentShader: NEBULA_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh material={material}>
      <sphereGeometry args={[125, 32, 24]} />
    </mesh>
  );
}

function LayeredStars({ lowGraphics, reducedMotion }: SpaceEnvironmentProps) {
  const farRef = useRef<THREE.Points>(null);
  const midRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);

  const { farGeo, midGeo, dustGeo } = useMemo(() => {
    const farCount = lowGraphics ? 220 : 520;
    const midCount = lowGraphics ? 60 : 160;
    const dustCount = lowGraphics ? 40 : 120;

    const buildStars = (count: number, minR: number, maxR: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = ((i * 137.508) % 360) * (Math.PI / 180);
        const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
        const r = minR + (((i * 29) % 100) / 100) * (maxR - minR);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return g;
    };

    return {
      farGeo: buildStars(farCount, 70, 110),
      midGeo: buildStars(midCount, 30, 62),
      dustGeo: buildStars(dustCount, 10, 26),
    };
  }, [lowGraphics]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (farRef.current) farRef.current.rotation.y = t * 0.004;
    if (midRef.current) midRef.current.rotation.y = -t * 0.009;
    if (dustRef.current) dustRef.current.rotation.y = t * 0.014;
  });

  return (
    <group>
      <points ref={farRef} geometry={farGeo}>
        <pointsMaterial color="#e2e8f0" size={0.28} sizeAttenuation transparent opacity={0.85} />
      </points>
      <points ref={midRef} geometry={midGeo}>
        <pointsMaterial color="#ffd23f" size={0.38} sizeAttenuation transparent opacity={0.82} />
      </points>
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial color="#35d6ff" size={0.14} sizeAttenuation transparent opacity={0.55} />
      </points>
    </group>
  );
}

function AsteroidBelt({
  lowGraphics,
  reducedMotion,
  rockTex,
}: SpaceEnvironmentProps & { rockTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } }) {
  const count = lowGraphics ? 30 : 72;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 24.5 + (i % 6) * 1.45;
      dummy.position.set(
        Math.cos(a) * r,
        ((i % 7) - 3) * 0.85,
        Math.sin(a) * r
      );
      dummy.rotation.set(i * 0.5, i * 0.8, i * 0.3);
      const s = 0.18 + (i % 4) * 0.1;
      dummy.scale.set(s, s * 0.72, s * 1.15);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [count, dummy]);

  useFrame(({ clock }) => {
    if (!reducedMotion && meshRef.current) {
      meshRef.current.rotation.y = clock.elapsedTime * 0.024;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 1]} />
      <meshStandardMaterial
        map={rockTex.map}
        bumpMap={rockTex.bumpMap}
        bumpScale={0.12}
        roughness={0.88}
        metalness={0.15}
      />
    </instancedMesh>
  );
}

function DistantGalaxy({
  position,
  rotation,
  scale,
  tex,
  reducedMotion,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  tex: THREE.CanvasTexture;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.z = clock.elapsedTime * 0.02;
    }
  });

  return (
    <mesh ref={ref} position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[14, 14]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={0.55}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function SpaceEnvironment({
  lowGraphics,
  reducedMotion,
}: SpaceEnvironmentProps) {
  const ringedPlanetRef = useRef<THREE.Group>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const gasTex = useMemo(() => createGasGiantTexture(7), []);
  const galaxyTex = useMemo(() => createSpiralGalaxyTexture(), []);
  const rockTex = useMemo(() => createRockyTextures('#524d7a', '#94a3b8', 3), []);
  const exoTex = useMemo(() => createRockyTextures('#6b3b6e', '#ff8fc7', 11), []);
  const gasAtmoMat = useMemo(() => createAtmosphereMaterial('#35d6ff', 3.0), []);
  const exoAtmoMat = useMemo(() => createAtmosphereMaterial('#ff8fc7', 3.4), []);

  useFrame(({ clock }) => {
    if (!reducedMotion) {
      const t = clock.elapsedTime;
      if (ringedPlanetRef.current) ringedPlanetRef.current.rotation.y = t * 0.05;
      if (moonOrbitRef.current) moonOrbitRef.current.rotation.y = t * 0.22;
      if (keyLightRef.current) {
        keyLightRef.current.intensity = 1.15 + Math.sin(t * 0.4) * 0.1;
      }
    }
  });

  return (
    <group>
      <NebulaSky />
      <fog attach="fog" args={['#09071f', 44, 112]} />

      {/* Natural Cosmic PBR Lighting */}
      <hemisphereLight args={['#7dd3fc', '#14103a', 0.95]} />
      <directionalLight ref={keyLightRef} position={[18, 26, 20]} intensity={1.15} color="#fff7ed" />
      <directionalLight position={[-20, -6, -18]} intensity={0.42} color="#8b5cf6" />

      <LayeredStars lowGraphics={lowGraphics} reducedMotion={reducedMotion} />
      <AsteroidBelt lowGraphics={lowGraphics} reducedMotion={reducedMotion} rockTex={rockTex} />

      {/* Distant Spiral Galaxies */}
      <DistantGalaxy
        position={[-34, 16, -62]}
        rotation={[0.7, 0.3, 0.2]}
        scale={1.4}
        tex={galaxyTex}
        reducedMotion={reducedMotion}
      />
      <DistantGalaxy
        position={[32, -8, -68]}
        rotation={[-0.6, -0.4, 0.5]}
        scale={1.1}
        tex={galaxyTex}
        reducedMotion={reducedMotion}
      />

      {/* Realistic Textured Ringed Gas Giant + Atmospheric Halo + Orbiting Moon */}
      <group position={[20, 8.5, -42]}>
        <group ref={ringedPlanetRef}>
          <mesh>
            <sphereGeometry args={[4.6, lowGraphics ? 18 : 32, lowGraphics ? 14 : 26]} />
            <meshStandardMaterial
              map={gasTex}
              roughness={0.55}
              metalness={0.08}
            />
          </mesh>
          <mesh scale={1.06} material={gasAtmoMat}>
            <sphereGeometry args={[4.6, 24, 18]} />
          </mesh>
          <mesh rotation={[1.38, 0.22, 0]}>
            <ringGeometry args={[6.0, 9.2, 48]} />
            <meshStandardMaterial
              color="#7dd3fc"
              transparent
              opacity={0.42}
              roughness={0.8}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        <group ref={moonOrbitRef}>
          <mesh position={[10.4, 0.9, 0]}>
            <sphereGeometry args={[0.78, 16, 14]} />
            <meshStandardMaterial
              map={rockTex.map}
              bumpMap={rockTex.bumpMap}
              bumpScale={0.08}
              roughness={0.85}
            />
          </mesh>
        </group>
      </group>

      {/* Realistic Cratered Exoplanet with Rim Atmosphere */}
      <group position={[-20, 7, -38]}>
        <mesh>
          <sphereGeometry args={[2.9, lowGraphics ? 16 : 26, lowGraphics ? 12 : 20]} />
          <meshStandardMaterial
            map={exoTex.map}
            bumpMap={exoTex.bumpMap}
            bumpScale={0.14}
            roughness={0.72}
          />
        </mesh>
        <mesh scale={1.07} material={exoAtmoMat}>
          <sphereGeometry args={[2.9, 20, 16]} />
        </mesh>
      </group>

      {/* Distant Star Beacon + Volumetric Light Rays + Aurora Halo */}
      <group position={[0, 14, -56]}>
        <mesh>
          <sphereGeometry args={[3.2, 20, 16]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
        <mesh rotation={[1.2, 0.2, 0]}>
          <torusGeometry args={[6.2, 0.14, 8, 40]} />
          <meshBasicMaterial color="#35d6ff" transparent opacity={0.38} />
        </mesh>
        <mesh rotation={[-1.1, 0.3, 0]}>
          <torusGeometry args={[7.8, 0.1, 8, 40]} />
          <meshBasicMaterial color="#ff8fc7" transparent opacity={0.32} />
        </mesh>
        {!lowGraphics && (
          <mesh rotation={[0.45, 0, 0]} position={[0, -6, 16]}>
            <coneGeometry args={[14, 34, 20, 1, true]} />
            <meshBasicMaterial
              color="#35d6ff"
              transparent
              opacity={0.055}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
