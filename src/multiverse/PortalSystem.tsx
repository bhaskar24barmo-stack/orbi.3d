import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DimensionalPortalProps {
  position: [number, number, number];
  rotationY?: number;
  title: string;
  subtitle: string;
  color: string;
  accent: string;
  isNear: boolean;
  reducedMotion: boolean;
  onActivate: () => void;
}

const VORTEX_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VORTEX_FRAG = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uActive;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float a = atan(p.y, p.x);
    float swirl = sin(a * 6.0 - uTime * (2.5 + uActive * 2.5) + r * 20.0) * 0.5 + 0.5;
    float mask = smoothstep(0.5, 0.22, r) * smoothstep(0.02, 0.16, r);
    vec3 col = mix(uColorA, uColorB, swirl);
    col += vec3(0.35) * uActive * mask;
    gl_FragColor = vec4(col, mask * (0.72 + uActive * 0.28));
  }
`;

function createPortalSign(title: string, subtitle: string, active: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 120, 28);
  ctx.fillStyle = active ? 'rgba(108, 76, 241, 0.92)' : 'rgba(14, 12, 42, 0.88)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = active ? '#ffd23f' : '#35d6ff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 38px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 58, 450);

  ctx.fillStyle = active ? '#ffd23f' : '#7dd3fc';
  ctx.font = '700 22px "Nunito", system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 102, 450);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function DimensionalPortal({
  position,
  rotationY = 0,
  title,
  subtitle,
  color,
  accent,
  isNear,
  reducedMotion,
  onActivate,
}: DimensionalPortalProps) {
  const ringRef = useRef<THREE.Mesh>(null);

  const vortexMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color(color) },
          uColorB: { value: new THREE.Color(accent) },
          uActive: { value: 0 },
        },
        vertexShader: VORTEX_VERT,
        fragmentShader: VORTEX_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [color, accent]
  );

  const defaultSign = useMemo(
    () => createPortalSign(title, subtitle, false),
    [title, subtitle]
  );
  const activeSign = useMemo(
    () => createPortalSign(title, subtitle, true),
    [title, subtitle]
  );

  useFrame(({ clock }) => {
    if (!reducedMotion) {
      vortexMat.uniforms.uTime.value = clock.elapsedTime;
      if (ringRef.current) {
        ringRef.current.rotation.z = clock.elapsedTime * (isNear ? 1.4 : 0.4);
      }
    }
    vortexMat.uniforms.uActive.value = THREE.MathUtils.lerp(
      vortexMat.uniforms.uActive.value,
      isNear ? 1 : 0,
      0.12
    );
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onActivate();
      }}
    >
      {/* Stone & Metal Portal Arch Pedestal */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[2.7, 3.1, 0.5, 18]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Outer Metallic Portal Ring */}
      <mesh ref={ringRef} position={[0, 3.1, 0]}>
        <torusGeometry args={[2.45, 0.22, 14, 36]} />
        <meshStandardMaterial
          color={isNear ? '#ffd23f' : color}
          emissive={isNear ? '#ffd23f' : color}
          emissiveIntensity={isNear ? 0.9 : 0.45}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Animated GLSL Dimensional Vortex */}
      <mesh position={[0, 3.1, 0]} material={vortexMat}>
        <circleGeometry args={[2.3, 32]} />
      </mesh>

      <pointLight
        position={[0, 3.1, 1.2]}
        intensity={isNear ? 4.0 : 1.6}
        distance={14}
        color={accent}
      />

      {/* Floating World Sign */}
      <sprite position={[0, 6.4, 0]} scale={[4.8, 1.35, 1]}>
        <spriteMaterial map={isNear ? activeSign : defaultSign} transparent />
      </sprite>
    </group>
  );
}
