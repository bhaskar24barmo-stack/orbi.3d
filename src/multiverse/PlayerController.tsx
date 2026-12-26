import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { clampToWorldBoundary } from './WorldPersistence.ts';

export interface InteractiveZone {
  id: string;
  label: string;
  position: [number, number, number];
  radius: number;
}

interface PlayerControllerProps {
  spawnPosition: [number, number, number];
  boundaryRadius: number;
  freeFlight?: boolean;
  getGroundHeight: (x: number, z: number) => number;
  zones: InteractiveZone[];
  isModalOpen: boolean;
  reducedMotion: boolean;
  touchMove: { x: number; y: number };
  jumpTrigger: number;
  onNearZoneChange: (zone: InteractiveZone | null) => void;
  onInteractZone: (zone: InteractiveZone) => void;
  onPositionUpdate: (pos: [number, number, number]) => void;
}

const TMP_CAM = new THREE.Vector3();
const TMP_LOOK = new THREE.Vector3();

export default function PlayerController({
  spawnPosition,
  boundaryRadius,
  freeFlight = false,
  getGroundHeight,
  zones,
  isModalOpen,
  reducedMotion,
  touchMove,
  jumpTrigger,
  onNearZoneChange,
  onInteractZone,
  onPositionUpdate,
}: PlayerControllerProps) {
  const { camera } = useThree();
  const craftRef = useRef<THREE.Group>(null);
  const pos = useRef(new THREE.Vector3(...spawnPosition));
  const vel = useRef(new THREE.Vector3(0, 0, 0));
  const yaw = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const nearZoneRef = useRef<InteractiveZone | null>(null);
  const isGrounded = useRef(true);

  // Reset player to spawn point whenever world changes
  useEffect(() => {
    pos.current.set(...spawnPosition);
    vel.current.set(0, 0, 0);
    yaw.current = 0;
  }, [spawnPosition]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyE' && nearZoneRef.current && !isModalOpen) {
        onInteractZone(nearZoneRef.current);
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [isModalOpen, onInteractZone]);

  useEffect(() => {
    if (jumpTrigger > 0 && isGrounded.current) {
      vel.current.y = 10.5;
      isGrounded.current = false;
    }
  }, [jumpTrigger]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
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

    yaw.current += turn * 2.2 * dt;
    const isRunning = k.ShiftLeft || k.ShiftRight;
    const speed = isRunning ? 19 : 12;
    const dirX = -Math.sin(yaw.current);
    const dirZ = -Math.cos(yaw.current);

    vel.current.x = THREE.MathUtils.lerp(vel.current.x, dirX * forward * speed, 7 * dt);
    vel.current.z = THREE.MathUtils.lerp(vel.current.z, dirZ * forward * speed, 7 * dt);

    if (!isModalOpen && k.Space && (isGrounded.current || freeFlight)) {
      vel.current.y = freeFlight ? 12.0 : 10.5;
      isGrounded.current = false;
    } else if (!isModalOpen && freeFlight && (k.KeyQ || k.ControlLeft)) {
      vel.current.y = -10.0;
    } else if (freeFlight) {
      vel.current.y = THREE.MathUtils.lerp(vel.current.y, 0, 3 * dt);
    } else {
      vel.current.y -= 24 * dt;
    }

    pos.current.addScaledVector(vel.current, dt);
    if (freeFlight) {
      pos.current.y = THREE.MathUtils.clamp(pos.current.y, -12, 28);
    }

    // Clamp to natural world boundary
    const clamped = clampToWorldBoundary(pos.current.x, pos.current.z, boundaryRadius);
    pos.current.x = clamped.x;
    pos.current.z = clamped.z;

    // Ground detection (in hub, only collide with the central plaza r < 23.5)
    const distFromCenter = Math.hypot(pos.current.x, pos.current.z);
    if (!freeFlight || distFromCenter < 23.5) {
      const groundY = getGroundHeight(pos.current.x, pos.current.z) + 0.8;
      if (pos.current.y <= groundY) {
        pos.current.y = groundY;
        if (vel.current.y < 0) vel.current.y = 0;
        isGrounded.current = true;
      } else {
        isGrounded.current = false;
      }
    } else {
      isGrounded.current = false;
    }

    // Proximity zone detection
    let found: InteractiveZone | null = null;
    for (const z of zones) {
      const d = Math.hypot(
        pos.current.x - z.position[0],
        pos.current.z - z.position[2]
      );
      if (d <= z.radius) {
        found = z;
        break;
      }
    }
    if (found?.id !== nearZoneRef.current?.id) {
      nearZoneRef.current = found;
      onNearZoneChange(found);
    }

    onPositionUpdate([pos.current.x, pos.current.y, pos.current.z]);

    if (craftRef.current) {
      craftRef.current.position.copy(pos.current);
      craftRef.current.rotation.y = yaw.current;
    }

    // Smooth 3rd-person chase camera
    TMP_CAM.set(
      pos.current.x - dirX * 9.5,
      pos.current.y + 4.4,
      pos.current.z - dirZ * 9.5
    );
    camera.position.lerp(TMP_CAM, reducedMotion ? 1 : 0.12);
    TMP_LOOK.set(
      pos.current.x + dirX * 4.5,
      pos.current.y + 1.4,
      pos.current.z + dirZ * 4.5
    );
    camera.lookAt(TMP_LOOK);
  });

  return (
    <group ref={craftRef} position={spawnPosition}>
      {/* Playable Futuristic Explorer Pod */}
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
          opacity={0.68}
        />
      </mesh>
      <mesh position={[0, -0.1, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.06, 8, 16]} />
        <meshBasicMaterial color="#35d6ff" />
      </mesh>
    </group>
  );
}
