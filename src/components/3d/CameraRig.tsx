import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ISLANDS, IslandId } from '../../data/islands.ts';

interface CameraRigProps {
  selectedId: IslandId | null;
  reducedMotion: boolean;
  tiltEnabled: boolean;
}

const OVERVIEW_POS = new THREE.Vector3(0, 9.5, 22);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.4, 0);

export default function CameraRig({
  selectedId,
  reducedMotion,
  tiltEnabled,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useRef(new THREE.Vector3().copy(OVERVIEW_POS));
  const desiredTarget = useRef(new THREE.Vector3().copy(OVERVIEW_TARGET));
  const isFlying = useRef(false);
  const tiltOffset = useRef({ x: 0, y: 0 });
  const mouseParallax = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouseParallax.current = {
        x: ((e.clientX / window.innerWidth) - 0.5) * 0.9,
        y: ((e.clientY / window.innerHeight) - 0.5) * -0.45,
      };
    };
    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  useEffect(() => {
    if (!tiltEnabled) {
      tiltOffset.current = { x: 0, y: 0 };
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0; // left/right tilt
      const beta = (e.beta ?? 45) - 45; // forward/back tilt
      tiltOffset.current = {
        x: THREE.MathUtils.clamp(gamma * 0.04, -1.6, 1.6),
        y: THREE.MathUtils.clamp(beta * 0.03, -1.0, 1.0),
      };
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [tiltEnabled]);

  useEffect(() => {
    const isPhone = size.width < 768;

    if (selectedId) {
      const island = ISLANDS.find((i) => i.id === selectedId);
      if (island) {
        const [ix, iy, iz] = island.position;
        const outward = new THREE.Vector3(ix, 0, iz).normalize();
        const dist = isPhone ? 8.2 : 6.8;
        desiredPos.current.set(
          ix + outward.x * dist,
          iy + (isPhone ? 3.2 : 2.8),
          iz + outward.z * dist
        );
        desiredTarget.current.set(ix, iy + 0.9, iz);
        isFlying.current = true;
        return;
      }
    }

    desiredPos.current.set(0, isPhone ? 12.5 : 9.5, isPhone ? 27 : 22);
    desiredTarget.current.copy(OVERVIEW_TARGET);
    isFlying.current = true;
  }, [selectedId, size.width]);

  useFrame((_, delta) => {
    if (!isFlying.current && !reducedMotion && controlsRef.current) {
      const px = tiltEnabled ? tiltOffset.current.x : selectedId ? 0 : mouseParallax.current.x;
      const py = tiltEnabled ? tiltOffset.current.y : selectedId ? 0 : mouseParallax.current.y;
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

    if (!isFlying.current) return;

    // Smooth eased camera transition
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-4.2 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, alpha);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, alpha);
      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }

    if (camera.position.distanceTo(desiredPos.current) < 0.05) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      isFlying.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      minDistance={5.5}
      maxDistance={32}
      minPolarAngle={Math.PI / 7}
      maxPolarAngle={Math.PI / 2.05}
      onStart={() => {
        isFlying.current = false;
      }}
    />
  );
}
