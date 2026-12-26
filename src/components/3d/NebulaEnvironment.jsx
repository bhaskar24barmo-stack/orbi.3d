import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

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
    float swirl = sin(dir.x * 3.0 + dir.z * 2.5) * 0.5 + 0.5;

    vec3 deepSpace = vec3(0.025, 0.035, 0.13);
    vec3 cosmicPurple = vec3(0.22, 0.10, 0.42);
    vec3 nebulaCyan = vec3(0.04, 0.30, 0.46);
    vec3 warmPink = vec3(0.36, 0.11, 0.34);

    vec3 col = mix(deepSpace, cosmicPurple, smoothstep(0.15, 0.65, h));
    col = mix(col, nebulaCyan, swirl * 0.38 * (1.0 - abs(h - 0.5) * 1.4));
    col = mix(col, warmPink, pow(max(0.0, dir.x * 0.5 + 0.5), 2.0) * 0.25);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function NebulaSkyDome() {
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
      <sphereGeometry args={[95, 24, 18]} />
    </mesh>
  );
}

function LayeredStars({ lowGraphics, reducedMotion }) {
  const farRef = useRef();
  const nearRef = useRef();

  const { farGeo, nearGeo } = useMemo(() => {
    const farCount = lowGraphics ? 140 : 340;
    const nearCount = lowGraphics ? 50 : 120;

    const makeGeo = (count, minR, maxR) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = ((i * 137.5) % 360) * (Math.PI / 180);
        const phi = Math.acos(1 - 2 * (((i + 0.5) / count)));
        const r = minR + ((i * 29) % 100) / 100 * (maxR - minR);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return g;
    };

    return {
      farGeo: makeGeo(farCount, 55, 85),
      nearGeo: makeGeo(nearCount, 26, 50),
    };
  }, [lowGraphics]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (farRef.current) farRef.current.rotation.y = t * 0.008;
    if (nearRef.current) nearRef.current.rotation.y = -t * 0.015;
  });

  return (
    <group>
      <points ref={farRef} geometry={farGeo}>
        <pointsMaterial color="#ffffff" size={0.28} sizeAttenuation transparent opacity={0.85} />
      </points>
      <points ref={nearRef} geometry={nearGeo}>
        <pointsMaterial color="#ffd23f" size={0.36} sizeAttenuation transparent opacity={0.9} />
      </points>
    </group>
  );
}

function DriftingCloud({ position, color, scale = 1, speed = 0.18, reducedMotion }) {
  const ref = useRef();
  const baseX = position[0];

  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.position.x = baseX + Math.sin(clock.elapsedTime * speed) * 1.4;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[1.4, 12, 10]} />
        <meshStandardMaterial color={color} transparent opacity={0.22} roughness={1} depthWrite={false} />
      </mesh>
      <mesh position={[1.2, -0.2, 0.2]}>
        <sphereGeometry args={[1.05, 12, 10]} />
        <meshStandardMaterial color={color} transparent opacity={0.2} roughness={1} depthWrite={false} />
      </mesh>
      <mesh position={[-1.1, -0.15, -0.2]}>
        <sphereGeometry args={[1.1, 12, 10]} />
        <meshStandardMaterial color={color} transparent opacity={0.2} roughness={1} depthWrite={false} />
      </mesh>
    </group>
  );
}

function LightTrail({ points, color, reducedMotion }) {
  const ref = useRef();
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p))
    );
    return new THREE.TubeGeometry(curve, 36, 0.06, 6, false);
  }, [points]);

  useFrame(({ clock }) => {
    if (!reducedMotion && ref.current) {
      ref.current.material.opacity = 0.35 + Math.sin(clock.elapsedTime * 2) * 0.15;
    }
  });

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshBasicMaterial color={color} transparent opacity={0.45} />
    </mesh>
  );
}

export default function NebulaEnvironment({ lowGraphics, reducedMotion }) {
  const planetRef = useRef();

  useFrame(({ clock }) => {
    if (!reducedMotion && planetRef.current) {
      planetRef.current.rotation.y = clock.elapsedTime * 0.08;
    }
  });

  return (
    <group>
      {/* Nebula Sky Dome */}
      <NebulaSkyDome />

      {/* Soft Magical Lighting (no real-time shadows for 30+ fps) */}
      <hemisphereLight args={['#a5f3fc', '#24144d', 1.25]} />
      <directionalLight position={[14, 22, 16]} intensity={0.95} color="#fff7ed" />
      <directionalLight position={[-16, -6, -14]} intensity={0.4} color="#c084fc" />

      {/* Layered Stars */}
      <LayeredStars lowGraphics={lowGraphics} reducedMotion={reducedMotion} />

      {/* Distant Ringed Gas Giant Planet */}
      <group position={[34, 14, -44]} ref={planetRef}>
        <mesh>
          <sphereGeometry args={[5.8, lowGraphics ? 16 : 26, lowGraphics ? 14 : 22]} />
          <meshStandardMaterial
            color="#6c4cf1"
            emissive="#2b1266"
            emissiveIntensity={0.35}
            roughness={0.55}
            metalness={0.1}
          />
        </mesh>
        <mesh rotation={[1.35, 0.25, 0]}>
          <torusGeometry args={[8.8, 0.45, 8, 36]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00b4d8"
            emissiveIntensity={0.35}
            transparent
            opacity={0.65}
          />
        </mesh>
      </group>

      {/* Warm Glowing Moon Planet */}
      <mesh position={[-32, 11, -36]}>
        <sphereGeometry args={[3.6, lowGraphics ? 14 : 22, lowGraphics ? 12 : 18]} />
        <meshStandardMaterial
          color="#ff85b3"
          emissive="#4a154b"
          emissiveIntensity={0.3}
          roughness={0.65}
        />
      </mesh>

      {/* Aqua Bubble Planet */}
      <mesh position={[28, 9, 28]}>
        <sphereGeometry args={[3.8, lowGraphics ? 14 : 20, lowGraphics ? 12 : 18]} />
        <meshStandardMaterial
          color="#4fd8c4"
          emissive="#0c4a6e"
          emissiveIntensity={0.3}
          roughness={0.25}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Drifting Nebula Clouds */}
      {!lowGraphics && (
        <>
          <DriftingCloud position={[-14, 7.5, -24]} color="#c9b6ff" scale={1.8} speed={0.15} reducedMotion={reducedMotion} />
          <DriftingCloud position={[16, 8.2, -22]} color="#6fd0ff" scale={1.6} speed={0.12} reducedMotion={reducedMotion} />
          <DriftingCloud position={[0, 10.5, -34]} color="#ffc1df" scale={2.2} speed={0.1} reducedMotion={reducedMotion} />
          <DriftingCloud position={[-18, 6.8, 16]} color="#6fd0ff" scale={1.5} speed={0.16} reducedMotion={reducedMotion} />
        </>
      )}

      {/* Flowing Light Trails */}
      <LightTrail
        points={[
          [-16, 2.5, -10],
          [-6, 4.2, -18],
          [6, 3.8, -17],
          [17, 2.5, -10],
        ]}
        color="#00e5ff"
        reducedMotion={reducedMotion}
      />
      <LightTrail
        points={[
          [17, 2.0, 10],
          [6, 3.5, 18],
          [-6, 3.2, 18],
          [-17, 2.0, 10],
        ]}
        color="#ffd23f"
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
