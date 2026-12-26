import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics, RigidBody, BallCollider } from '@react-three/rapier';
import * as THREE from 'three';
import OrbiCharacter from './OrbiCharacter.jsx';
import CosmicOceanWorld from './CosmicOceanWorld.jsx';

function PlayerAndCamera({
  introPhase,
  joystickVec,
  verticalInput,
  boostTrigger,
  isModalOpen,
  stickers,
  orbiExpression,
  lowGraphics,
  reducedMotion,
  onIntroComplete,
  onPositionUpdate,
  boostImpulseRef,
}) {
  const { camera } = useThree();
  const bodyRef = useRef();
  const meshGroupRef = useRef();
  const keysRef = useRef({});
  const introTimer = useRef(0);
  const [isSwimming, setIsSwimming] = useState(false);

  // Track keyboard WASD / Arrow keys / Space
  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
    };
    const up = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Apply boost impulse from cyan ring portals or boost button
  useEffect(() => {
    boostImpulseRef.current = (dir) => {
      if (!bodyRef.current) return;
      bodyRef.current.applyImpulse(
        { x: dir[0] * 18, y: dir[1] * 6, z: dir[2] * 18 },
        true
      );
    };
  }, [boostImpulseRef]);

  useEffect(() => {
    if (boostTrigger > 0 && bodyRef.current && introPhase === 'playing') {
      const forward = new THREE.Vector3(0, 0, -1);
      if (meshGroupRef.current) {
        forward.applyQuaternion(meshGroupRef.current.quaternion);
      }
      bodyRef.current.applyImpulse(
        { x: forward.x * 13, y: 1.5, z: forward.z * 13 },
        true
      );
    }
  }, [boostTrigger, introPhase]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // === OPENING SEQUENCE ===
    if (introPhase === 'intro') {
      introTimer.current += dt;
      const t = introTimer.current;

      if (bodyRef.current) {
        if (t < 1.2) {
          // Swim up toward camera
          const p = THREE.MathUtils.lerp(4.5, 1.4, t / 1.2);
          bodyRef.current.setNextKinematicTranslation({ x: 0, y: 1.3, z: p });
        } else if (t < 3.4) {
          // Wink + Thumbs-up facing camera
          bodyRef.current.setNextKinematicTranslation({ x: 0, y: 1.3, z: 1.4 });
        } else if (t < 4.6) {
          // Dive into the cosmic ocean
          const dive = (t - 3.4) / 1.2;
          bodyRef.current.setNextKinematicTranslation({
            x: 0,
            y: 1.3 - Math.sin(dive * Math.PI) * 0.6,
            z: THREE.MathUtils.lerp(1.4, -1.5, dive),
          });
        } else {
          onIntroComplete();
        }
      }

      if (meshGroupRef.current) {
        // Face camera during greet, then turn into ocean
        const targetYaw = t < 3.4 ? 0 : Math.PI;
        meshGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          meshGroupRef.current.rotation.y,
          targetYaw,
          0.14
        );
      }

      camera.position.set(0, 1.7, 4.4);
      camera.lookAt(0, 1.4, 0);
      return;
    }

    // === FREE-SWIMMING GAMEPLAY ===
    if (!bodyRef.current) return;

    const k = keysRef.current;
    let moveX = joystickVec.x;
    let moveZ = joystickVec.y;
    let moveY = verticalInput;

    if (k.KeyA || k.ArrowLeft) moveX -= 1;
    if (k.KeyD || k.ArrowRight) moveX += 1;
    if (k.KeyW || k.ArrowUp) moveZ -= 1;
    if (k.KeyS || k.ArrowDown) moveZ += 1;
    if (k.Space || k.KeyE) moveY += 1;
    if (k.KeyQ || k.ControlLeft) moveY -= 1;

    if (isModalOpen) {
      moveX = 0;
      moveY = 0;
      moveZ = 0;
    }

    const len = Math.hypot(moveX, moveZ);
    const swimmingNow = len > 0.05 || Math.abs(moveY) > 0.05;
    if (swimmingNow !== isSwimming) setIsSwimming(swimmingNow);

    const speed = k.ShiftLeft || k.ShiftRight ? 16 : 11;
    if (len > 0.05) {
      const nx = moveX / Math.max(1, len);
      const nz = moveZ / Math.max(1, len);
      bodyRef.current.applyImpulse(
        { x: nx * speed * dt, y: moveY * 8 * dt, z: nz * speed * dt },
        true
      );

      // Face swim direction
      if (meshGroupRef.current) {
        const angle = Math.atan2(nx, nz);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, angle, 0));
        meshGroupRef.current.quaternion.slerp(q, reducedMotion ? 1 : 0.16);
      }
    } else if (Math.abs(moveY) > 0.05) {
      bodyRef.current.applyImpulse({ x: 0, y: moveY * 8 * dt, z: 0 }, true);
    }

    // Clamp Orbi inside ocean bounds
    const pos = bodyRef.current.translation();
    onPositionUpdate(pos.x, pos.y, pos.z);

    // Smooth third-person follow camera
    const desiredCam = new THREE.Vector3(pos.x, pos.y + 2.6, pos.z + 6.8);
    camera.position.lerp(desiredCam, reducedMotion ? 1 : 0.1);
    camera.lookAt(pos.x, pos.y + 0.8, pos.z - 1.5);
  });

  // Determine expression during intro vs gameplay
  let activeExpression = orbiExpression;
  if (introPhase === 'intro') {
    activeExpression = introTimer.current > 1.0 ? 'thumbsUp' : 'wink';
  }

  return (
    <RigidBody
      ref={bodyRef}
      name="orbi-player"
      type={introPhase === 'intro' ? 'kinematicPosition' : 'dynamic'}
      position={[0, 1.3, 4.5]}
      linearDamping={2.4}
      angularDamping={4.0}
      enabledRotations={[false, false, false]}
      colliders={false}
    >
      <BallCollider args={[0.75]} />
      <group ref={meshGroupRef}>
        <OrbiCharacter
          expression={activeExpression}
          isSwimming={isSwimming}
          stickers={stickers}
          reducedMotion={reducedMotion}
        />
      </group>
    </RigidBody>
  );
}

export default function OceanScene({
  introPhase,
  joystickVec,
  verticalInput,
  boostTrigger,
  isModalOpen,
  litIslands,
  fireworkActive,
  discoveredFacts,
  stickers,
  orbiExpression,
  lowGraphics,
  reducedMotion,
  onIntroComplete,
  onPositionUpdate,
  onBoost,
  onCollectFact,
  onEnterIsland,
  onLeaveIsland,
  onOpenIsland,
}) {
  const boostImpulseRef = useRef(null);

  const handleBoost = (dir) => {
    if (boostImpulseRef.current) {
      boostImpulseRef.current(dir);
    }
    onBoost();
  };

  return (
    <div className="universe-canvas">
      <Canvas
        dpr={lowGraphics ? [1, 1] : [1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 120, position: [0, 1.7, 4.4] }}
        gl={{ antialias: !lowGraphics, powerPreference: 'high-performance' }}
      >
        <Physics gravity={[0, 0, 0]}>
          <CosmicOceanWorld
            litIslands={litIslands}
            fireworkActive={fireworkActive}
            discoveredFacts={discoveredFacts}
            lowGraphics={lowGraphics}
            reducedMotion={reducedMotion}
            onBoost={handleBoost}
            onCollectFact={onCollectFact}
            onEnterIsland={onEnterIsland}
            onLeaveIsland={onLeaveIsland}
            onOpenIsland={onOpenIsland}
          />

          <PlayerAndCamera
            introPhase={introPhase}
            joystickVec={joystickVec}
            verticalInput={verticalInput}
            boostTrigger={boostTrigger}
            isModalOpen={isModalOpen}
            stickers={stickers}
            orbiExpression={orbiExpression}
            lowGraphics={lowGraphics}
            reducedMotion={reducedMotion}
            onIntroComplete={onIntroComplete}
            onPositionUpdate={onPositionUpdate}
            boostImpulseRef={boostImpulseRef}
          />
        </Physics>
      </Canvas>
    </div>
  );
}
