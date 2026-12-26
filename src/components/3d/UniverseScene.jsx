import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ISLANDS } from '../../data/islands.js';
import FloatingIsland from './FloatingIsland.jsx';
import WorldEnvironment from './WorldEnvironment.jsx';

const OVERVIEW_POS = new THREE.Vector3(0, 8.8, 19.2);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.4, 0);

function CameraRig({ focusedIslandId, mobileIndex, isMobile, reducedMotion }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const desiredPos = useRef(new THREE.Vector3().copy(OVERVIEW_POS));
  const desiredTarget = useRef(new THREE.Vector3().copy(OVERVIEW_TARGET));
  const isFlying = useRef(false);

  useEffect(() => {
    const activeId = isMobile ? ISLANDS[mobileIndex]?.id : focusedIslandId;

    if (activeId) {
      const island = ISLANDS.find((i) => i.id === activeId);
      if (island) {
        const [ix, , iz] = island.position;
        const dir = new THREE.Vector3(ix, 0, iz).normalize();
        const dist = isMobile ? 9.4 : 6.2;
        desiredPos.current.set(
          ix + dir.x * dist,
          isMobile ? 3.4 : 3.2,
          iz + dir.z * dist
        );
        desiredTarget.current.set(ix, isMobile ? 1.35 : 1.0, iz);
        isFlying.current = true;
        return;
      }
    }

    desiredPos.current.copy(OVERVIEW_POS);
    desiredTarget.current.copy(OVERVIEW_TARGET);
    isFlying.current = true;
  }, [focusedIslandId, mobileIndex, isMobile]);

  useFrame((_, delta) => {
    if (!isFlying.current) return;

    const step = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, step);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }

    if (camera.position.distanceTo(desiredPos.current) < 0.04) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      isFlying.current = false;
    }
  });

  if (isMobile) {
    return null;
  }

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      minDistance={5}
      maxDistance={23}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.05}
      onStart={() => {
        isFlying.current = false;
      }}
    />
  );
}

export default function UniverseScene({
  focusedIslandId,
  mobileIndex,
  isMobile,
  reducedMotion,
  onSelectIsland,
  onSwipeMobile,
}) {
  const swipeStartX = useRef(null);

  const handlePointerDown = (e) => {
    if (!isMobile) return;
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (!isMobile || swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 45) {
      onSwipeMobile(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      className="universe-canvas"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 45, near: 0.1, far: 100, position: [0, 8.8, 19.2] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <WorldEnvironment reducedMotion={reducedMotion} />

        {ISLANDS.map((island, index) => (
          <FloatingIsland
            key={island.id}
            island={island}
            index={index}
            isSelected={
              isMobile ? index === mobileIndex : focusedIslandId === island.id
            }
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onSelect={onSelectIsland}
          />
        ))}

        <CameraRig
          focusedIslandId={focusedIslandId}
          mobileIndex={mobileIndex}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
