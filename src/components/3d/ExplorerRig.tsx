import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ISLANDS, IslandId } from '../../data/islands.ts';
import { CameraMode } from '../../types/graphics.ts';
import { getLocalTerrainHeight } from '../../utils/terrain.ts';

interface ExplorerRigProps {
  cameraMode: CameraMode;
  selectedId: IslandId | null;
  reducedMotion: boolean;
  tiltEnabled: boolean;
  isModalOpen: boolean;
  touchMove: { x: number; y: number };
  jumpTrigger: number;
  onPositionUpdate: (pos: [number, number, number]) => void;
  onNearIslandChange: (id: IslandId | null) => void;
}

const OVERVIEW_POS = new THREE.Vector3(0, 32, 74);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0);

export default function ExplorerRig({
  cameraMode,
  selectedId,
  reducedMotion,
  tiltEnabled,
  isModalOpen,
  touchMove,
  jumpTrigger,
  onPositionUpdate,
  onNearIslandChange,
}: ExplorerRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const craftRef = useRef<THREE.Group>(null);

  const desiredPos = useRef(new THREE.Vector3().copy(OVERVIEW_POS));
  const desiredTarget = useRef(new THREE.Vector3().copy(OVERVIEW_TARGET));
  const isFlying = useRef(false);

  const playerPos = useRef(new THREE.Vector3(0, 2.5, 30));
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const yaw = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const nearRef = useRef<IslandId | null>(null);

  const tiltOffset = useRef({ x: 0, y: 0 });
  const mouseParallax = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      mouseParallax.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 1.4,
        y: (e.clientY / window.innerHeight - 0.5) * -0.7,
      };
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  useEffect(() => {
    if (!tiltEnabled) {
      tiltOffset.current = { x: 0, y: 0 };
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0;
      const beta = (e.beta ?? 45) - 45;
      tiltOffset.current = {
        x: THREE.MathUtils.clamp(gamma * 0.05, -2.0, 2.0),
        y: THREE.MathUtils.clamp(beta * 0.04, -1.2, 1.2),
      };
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [tiltEnabled]);

  useEffect(() => {
    if (jumpTrigger > 0 && cameraMode !== 'orbit') {
      velocity.current.y = 11.5;
    }
  }, [jumpTrigger, cameraMode]);

  useEffect(() => {
    const isPhone = size.width < 768;

    if (selectedId) {
      const island = ISLANDS.find((i) => i.id === selectedId);
      if (island) {
        const [ix, iy, iz] = island.position;
        const outward = new THREE.Vector3(ix, 0, iz).normalize();
        const dist = isPhone ? 24 : 20;
        desiredPos.current.set(
          ix + outward.x * dist,
          iy + (isPhone ? 9.5 : 8.0),
          iz + outward.z * dist
        );
        desiredTarget.current.set(ix, iy + 1.8, iz);
        isFlying.current = true;

        // Land explorer craft on the planet's terrain facing its central landmark
        const lx = outward.x * 7.2;
        const lz = outward.z * 7.2;
        const groundY = iy + getLocalTerrainHeight(lx, lz, island.seed) + 0.85;
        playerPos.current.set(ix + lx, groundY, iz + lz);
        yaw.current = Math.atan2(lx, lz);
        velocity.current.set(0, 0, 0);
        return;
      }
    }

    desiredPos.current.set(0, isPhone ? 42 : 32, isPhone ? 88 : 74);
    desiredTarget.current.copy(OVERVIEW_TARGET);
    isFlying.current = true;
  }, [selectedId, size.width]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // === ORBIT EXPLORATION MODE ===
    if (cameraMode === 'orbit') {
      if (!isFlying.current && !reducedMotion && controlsRef.current) {
        const px = tiltEnabled
          ? tiltOffset.current.x
          : selectedId
            ? 0
            : mouseParallax.current.x;
        const py = tiltEnabled
          ? tiltOffset.current.y
          : selectedId
            ? 0
            : mouseParallax.current.y;
        controlsRef.current.target.x = THREE.MathUtils.lerp(
          controlsRef.current.target.x,
          desiredTarget.current.x + px,
          0.05
        );
        controlsRef.current.target.y = THREE.MathUtils.lerp(
          controlsRef.current.target.y,
          desiredTarget.current.y + py,
          0.05
        );
        controlsRef.current.update();
      }

      if (isFlying.current) {
        const alpha = reducedMotion ? 1 : 1 - Math.exp(-3.8 * dt);
        camera.position.lerp(desiredPos.current, alpha);
        if (controlsRef.current) {
          controlsRef.current.target.lerp(desiredTarget.current, alpha);
          controlsRef.current.update();
        }
        if (camera.position.distanceTo(desiredPos.current) < 0.08) {
          camera.position.copy(desiredPos.current);
          isFlying.current = false;
        }
      }
      return;
    }

    // === 1ST & 3RD PERSON EXPLORER PHYSICS MODE ===
    const k = keys.current;
    let forward = 0;
    let turn = 0;
    if (!isModalOpen) {
      if (k.KeyW || k.ArrowUp) forward += 1;
      if (k.KeyS || k.ArrowDown) forward -= 1;
      if (k.KeyA || k.ArrowLeft) turn += 1;
      if (k.KeyD || k.ArrowRight) turn -= 1;
      forward -= touchMove.y;
      turn -= touchMove.x;
    }

    yaw.current += turn * 2.1 * dt;
    const speed = k.ShiftLeft || k.ShiftRight ? 24 : 15;
    const dirX = -Math.sin(yaw.current);
    const dirZ = -Math.cos(yaw.current);

    velocity.current.x = THREE.MathUtils.lerp(
      velocity.current.x,
      dirX * forward * speed,
      6 * dt
    );
    velocity.current.z = THREE.MathUtils.lerp(
      velocity.current.z,
      dirZ * forward * speed,
      6 * dt
    );

    // Check planetary terrain gravity & ground collision
    let nearestPlanet: (typeof ISLANDS)[number] | null = null;
    let nearestDist = Infinity;
    for (const isl of ISLANDS) {
      const d = Math.hypot(
        playerPos.current.x - isl.position[0],
        playerPos.current.z - isl.position[2]
      );
      if (d < nearestDist) {
        nearestDist = d;
        nearestPlanet = isl;
      }
    }

    const onPlanet = nearestPlanet && nearestDist < 15.2;
    if (!isModalOpen && (k.Space || k.KeyE)) {
      velocity.current.y = 10.5;
    } else if (onPlanet) {
      velocity.current.y -= 18 * dt;
    } else {
      // Gentle zero-G hover between planets
      velocity.current.y = THREE.MathUtils.lerp(velocity.current.y, 0, 3 * dt);
    }

    playerPos.current.addScaledVector(velocity.current, dt);

    if (onPlanet && nearestPlanet) {
      const lx = playerPos.current.x - nearestPlanet.position[0];
      const lz = playerPos.current.z - nearestPlanet.position[2];
      const groundY =
        nearestPlanet.position[1] +
        getLocalTerrainHeight(lx, lz, nearestPlanet.seed) +
        0.75;
      if (playerPos.current.y < groundY) {
        playerPos.current.y = groundY;
        if (velocity.current.y < 0) velocity.current.y = 0;
      }
    }

    // Proximity trigger for planet landmarks
    const nextNear =
      nearestPlanet && nearestDist < 6.2 ? nearestPlanet.id : null;
    if (nextNear !== nearRef.current) {
      nearRef.current = nextNear;
      onNearIslandChange(nextNear);
    }

    onPositionUpdate([
      playerPos.current.x,
      playerPos.current.y,
      playerPos.current.z,
    ]);

    if (craftRef.current) {
      craftRef.current.position.copy(playerPos.current);
      craftRef.current.rotation.y = yaw.current;
    }

    if (cameraMode === 'third-person') {
      const camTarget = new THREE.Vector3(
        playerPos.current.x - dirX * 9.5,
        playerPos.current.y + 4.2,
        playerPos.current.z - dirZ * 9.5
      );
      camera.position.lerp(camTarget, reducedMotion ? 1 : 0.12);
      camera.lookAt(
        playerPos.current.x + dirX * 4,
        playerPos.current.y + 1.2,
        playerPos.current.z + dirZ * 4
      );
    } else {
      // First-person cockpit view
      camera.position.set(
        playerPos.current.x,
        playerPos.current.y + 0.85,
        playerPos.current.z
      );
      camera.lookAt(
        playerPos.current.x + dirX * 10,
        playerPos.current.y + 0.6,
        playerPos.current.z + dirZ * 10
      );
    }
  });

  return (
    <group>
      {/* Controllable Futuristic Explorer Hover-Pod */}
      <group
        ref={craftRef}
        position={[0, 2.5, 30]}
        visible={cameraMode !== 'first-person'}
      >
        <mesh>
          <capsuleGeometry args={[0.45, 0.9, 8, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.28, -0.15]}>
          <sphereGeometry args={[0.38, 16, 12]} />
          <meshPhysicalMaterial
            color="#35d6ff"
            roughness={0.08}
            clearcoat={1}
            transparent
            opacity={0.65}
          />
        </mesh>
        <mesh position={[0, -0.1, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.32, 0.06, 8, 16]} />
          <meshBasicMaterial color="#35d6ff" />
        </mesh>
      </group>

      {cameraMode === 'orbit' && (
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableZoom
          enableDamping={!reducedMotion}
          dampingFactor={0.08}
          minDistance={12}
          maxDistance={105}
          minPolarAngle={Math.PI / 8}
          maxPolarAngle={Math.PI / 2.02}
          onStart={() => {
            isFlying.current = false;
          }}
        />
      )}
    </group>
  );
}
