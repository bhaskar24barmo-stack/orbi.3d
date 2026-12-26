import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createHoodieLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#161824';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#00e5ff';
  ctx.font = '800 68px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Orbi', 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural 3D Orbi Octopus Mascot matching the reference artwork.
 * Can be replaced with a rigged GLB model (`useGLTF('/models/orbi.glb')`) when ready.
 */
export default function OrbiCharacter({
  expression = 'idle', // 'idle' | 'wink' | 'thumbsUp' | 'dancing' | 'confused'
  isSwimming = false,
  stickers = [],
  reducedMotion = false,
}) {
  const rootRef = useRef();
  const rightArmRef = useRef();
  const leftArmRef = useRef();
  const tentaclesRef = useRef([]);
  const leftEyeRef = useRef();
  const rightEyeOpenRef = useRef();
  const rightEyeWinkRef = useRef();

  const hoodieLogoTex = useMemo(() => createHoodieLogoTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!rootRef.current) return;

    if (!reducedMotion) {
      // Gentle swim/dance bob
      const bobSpeed = expression === 'dancing' ? 7 : isSwimming ? 5 : 2.2;
      const bobAmp = expression === 'dancing' ? 0.14 : 0.06;
      rootRef.current.position.y = Math.sin(t * bobSpeed) * bobAmp;
      rootRef.current.rotation.z =
        expression === 'dancing'
          ? Math.sin(t * 6) * 0.15
          : expression === 'confused'
            ? 0.14
            : 0;

      // Blink every ~3.5 seconds
      const blinkCycle = t % 3.6;
      const isBlinking = blinkCycle > 3.45;
      if (leftEyeRef.current) {
        leftEyeRef.current.scale.y = isBlinking ? 0.12 : 1;
      }

      // Tentacle swimming wave
      tentaclesRef.current.forEach((tent, i) => {
        if (!tent) return;
        const speed = isSwimming ? 7.5 : 2.6;
        tent.rotation.x = Math.sin(t * speed + i * 1.1) * (isSwimming ? 0.38 : 0.18);
        tent.rotation.z = Math.cos(t * speed + i * 0.9) * 0.14;
      });

      // Right arm thumbs-up or wave
      if (rightArmRef.current) {
        if (expression === 'thumbsUp' || expression === 'dancing') {
          rightArmRef.current.rotation.z = -0.35 + Math.sin(t * 5) * 0.08;
          rightArmRef.current.rotation.x = -0.4;
        } else {
          rightArmRef.current.rotation.z = -1.1 + Math.sin(t * 3) * 0.15;
          rightArmRef.current.rotation.x = 0;
        }
      }

      if (leftArmRef.current) {
        leftArmRef.current.rotation.z =
          expression === 'dancing' ? 0.6 + Math.sin(t * 6) * 0.35 : 1.05 + Math.cos(t * 3) * 0.15;
      }
    }
  });

  const isWinking = expression === 'wink' || expression === 'thumbsUp';
  const isConfused = expression === 'confused';

  return (
    <group ref={rootRef} scale={0.95}>
      {/* === HEAD === */}
      <group position={[0, 0.72, 0]}>
        <mesh>
          <sphereGeometry args={[0.56, 20, 18]} />
          <meshStandardMaterial color="#7b2ff7" roughness={0.42} metalness={0.05} />
        </mesh>

        {/* Eyebrows */}
        <mesh
          position={[-0.19, 0.24, 0.49]}
          rotation={[0, 0, isConfused ? -0.35 : 0.15]}
        >
          <boxGeometry args={[0.16, 0.045, 0.04]} />
          <meshBasicMaterial color="#161824" />
        </mesh>
        <mesh
          position={[0.19, 0.24, 0.49]}
          rotation={[0, 0, isConfused ? 0.35 : -0.15]}
        >
          <boxGeometry args={[0.16, 0.045, 0.04]} />
          <meshBasicMaterial color="#161824" />
        </mesh>

        {/* Left Eye (Always Open + Blue Iris) */}
        <group ref={leftEyeRef} position={[-0.19, 0.05, 0.48]}>
          <mesh>
            <sphereGeometry args={[0.15, 14, 14]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <sphereGeometry args={[0.095, 12, 12]} />
            <meshBasicMaterial color="#1b76ff" />
          </mesh>
          <mesh position={[0, 0, 0.14]}>
            <sphereGeometry args={[0.058, 10, 10]} />
            <meshBasicMaterial color="#0b0d17" />
          </mesh>
          <mesh position={[0.035, 0.035, 0.18]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* Right Eye (Open or Wink) */}
        {isWinking ? (
          <mesh ref={rightEyeWinkRef} position={[0.19, 0.05, 0.54]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.1, 0.025, 8, 16, Math.PI]} />
            <meshBasicMaterial color="#161824" />
          </mesh>
        ) : (
          <group ref={rightEyeOpenRef} position={[0.19, 0.05, 0.48]}>
            <mesh>
              <sphereGeometry args={[isConfused ? 0.12 : 0.15, 14, 14]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, isConfused ? 0.02 : 0, 0.09]}>
              <sphereGeometry args={[0.095, 12, 12]} />
              <meshBasicMaterial color="#1b76ff" />
            </mesh>
            <mesh position={[0, isConfused ? 0.02 : 0, 0.14]}>
              <sphereGeometry args={[0.058, 10, 10]} />
              <meshBasicMaterial color="#0b0d17" />
            </mesh>
            <mesh position={[0.035, 0.035, 0.18]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        )}

        {/* Round Silver Glasses */}
        <group position={[0, 0.05, 0.54]}>
          <mesh position={[-0.2, 0, 0]}>
            <torusGeometry args={[0.19, 0.02, 10, 24]} />
            <meshStandardMaterial color="#cfd8e8" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.2, 0, 0]}>
            <torusGeometry args={[0.19, 0.02, 10, 24]} />
            <meshStandardMaterial color="#cfd8e8" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Nose bridge */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.06, 0.022, 0.022]} />
            <meshStandardMaterial color="#cfd8e8" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        {/* Mouth */}
        {isConfused ? (
          <mesh position={[0, -0.19, 0.51]}>
            <torusGeometry args={[0.055, 0.022, 8, 16]} />
            <meshBasicMaterial color="#161824" />
          </mesh>
        ) : (
          <group position={[0, -0.17, 0.5]}>
            <mesh rotation={[0, 0, Math.PI]}>
              <circleGeometry args={[0.11, 14, 0, Math.PI]} />
              <meshBasicMaterial color="#2a0a24" />
            </mesh>
            <mesh position={[0, -0.05, 0.01]}>
              <circleGeometry args={[0.055, 10]} />
              <meshBasicMaterial color="#ff5c7c" />
            </mesh>
          </group>
        )}

        {/* === BACKWARDS BLACK CAP WITH CYAN RING === */}
        <group position={[0, 0.25, -0.02]} rotation={[-0.18, 0, 0]}>
          {/* Cap Crown */}
          <mesh>
            <sphereGeometry args={[0.53, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#161824" roughness={0.7} />
          </mesh>
          {/* Cyan Rim Band */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.525, 0.022, 8, 28]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          {/* Backwards Brim pointing -Z */}
          <mesh position={[0, 0.02, -0.45]} rotation={[0.18, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 0.04, 14, 1, false, Math.PI * 0.65, Math.PI * 0.7]} />
            <meshStandardMaterial color="#161824" roughness={0.7} />
          </mesh>
          {/* Cyan 'O' Ring on front of cap */}
          <mesh position={[0, 0.26, 0.45]} rotation={[-0.35, 0, 0]}>
            <torusGeometry args={[0.12, 0.032, 10, 20]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          {/* Earned Cap Sticker */}
          {stickers.includes('ai-star') && (
            <mesh position={[0.28, 0.2, 0.38]}>
              <octahedronGeometry args={[0.075, 0]} />
              <meshBasicMaterial color="#ffd23f" />
            </mesh>
          )}
        </group>
      </group>

      {/* === BLACK HOODIE TORSO === */}
      <group position={[0, 0.02, 0]}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.44, 0.62, 16]} />
          <meshStandardMaterial color="#161824" roughness={0.75} />
        </mesh>
        {/* Hoodie collar */}
        <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.36, 0.09, 10, 20]} />
          <meshStandardMaterial color="#1d2030" roughness={0.75} />
        </mesh>
        {/* Cyan Drawstrings */}
        <mesh position={[-0.1, 0.14, 0.38]}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        <mesh position={[0.1, 0.14, 0.38]}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        {/* "Orbi" chest print */}
        <mesh position={[0, -0.05, 0.41]} rotation={[-0.1, 0, 0]}>
          <planeGeometry args={[0.42, 0.21]} />
          <meshBasicMaterial map={hoodieLogoTex} />
        </mesh>

        {/* Left Hoodie Arm */}
        <group ref={leftArmRef} position={[-0.42, 0.08, 0.05]} rotation={[0, 0, 1.05]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.11, 0.12, 0.36, 10]} />
            <meshStandardMaterial color="#161824" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.115, 0.025, 8, 16]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#7b2ff7" roughness={0.45} />
          </mesh>
        </group>

        {/* Right Hoodie Arm (Thumbs-Up capable!) */}
        <group ref={rightArmRef} position={[0.42, 0.08, 0.05]} rotation={[0, 0, -1.05]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.11, 0.12, 0.36, 10]} />
            <meshStandardMaterial color="#161824" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.115, 0.025, 8, 16]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#7b2ff7" roughness={0.45} />
          </mesh>
          {/* Thumb */}
          <mesh position={[0.04, -0.56, 0.04]} rotation={[0, 0, -0.25]}>
            <capsuleGeometry args={[0.045, 0.09, 6, 8]} />
            <meshStandardMaterial color="#8c44ff" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* === 6 ANIMATED SWIMMING TENTACLES WITH PINK SUCKERS === */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        const x = Math.sin(angle) * 0.32;
        const z = Math.cos(angle) * 0.32;
        return (
          <group
            key={i}
            ref={(el) => (tentaclesRef.current[i] = el)}
            position={[x, -0.32, z]}
            rotation={[0, angle, 0]}
          >
            <mesh position={[0, -0.18, 0.12]} rotation={[0.45, 0, 0]}>
              <capsuleGeometry args={[0.11, 0.28, 6, 10]} />
              <meshStandardMaterial color="#7b2ff7" roughness={0.42} />
            </mesh>
            {/* Pink suckers underneath */}
            <mesh position={[0, -0.15, 0.03]}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshBasicMaterial color="#f472b6" />
            </mesh>
            <mesh position={[0, -0.28, 0.12]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshBasicMaterial color="#f472b6" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
