import * as THREE from 'three';

/** Deterministic terrain height at local (x, z) for a given world seed */
export function getLocalTerrainHeight(x: number, z: number, seed: number): number {
  const dist = Math.hypot(x, z);
  // Flat central plaza (r < 3.2) so landmarks sit cleanly
  const plazaBlend = THREE.MathUtils.smoothstep(dist, 2.8, 6.0);
  // Taper down at outer edge (r > 12) into a craggy planetary cliff
  const edgeDrop = THREE.MathUtils.smoothstep(dist, 11.5, 15.8) * 4.5;

  const ridge =
    Math.sin(x * 0.35 + seed) * Math.cos(z * 0.35 - seed * 0.7) * 1.45 +
    Math.sin((x + z) * 0.6 + seed * 1.3) * 0.55;

  const crater = -Math.exp(-Math.pow(dist - 8.2, 2) / 3.5) * 0.45;
  return (ridge + crater) * plazaBlend - edgeDrop;
}

/** Builds a displaced, high-detail planetary terrain BufferGeometry */
export function createPlanetaryTerrainGeometry(
  seed: number,
  segments = 48
): THREE.BufferGeometry {
  const radius = 15.8;
  const geo = new THREE.CircleGeometry(radius, segments);
  geo.rotateX(-Math.PI / 2);

  // Subdivide radial rings by using a PlaneGeometry masked to a circle for rich vertex detail
  const plane = new THREE.PlaneGeometry(radius * 2, radius * 2, segments, segments);
  plane.rotateX(-Math.PI / 2);

  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > radius) {
      // Pull outer square corners inward to form a circular planetary rim
      const scale = radius / dist;
      const cx = x * scale;
      const cz = z * scale;
      pos.setX(i, cx);
      pos.setZ(i, cz);
      pos.setY(i, getLocalTerrainHeight(cx, cz, seed));
    } else {
      pos.setY(i, getLocalTerrainHeight(x, z, seed));
    }
  }

  plane.computeVertexNormals();
  geo.dispose();
  return plane;
}
