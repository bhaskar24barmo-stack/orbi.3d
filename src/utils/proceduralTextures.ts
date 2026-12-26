import * as THREE from 'three';

function hash(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 13);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

const rockyCache = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();

/** Procedural rocky terrain color & bump texture (cached, 128x128 for fast startup) */
export function createRockyTextures(baseHex: string, accentHex: string, seed = 1) {
  const key = `${baseHex}_${accentHex}_${seed}`;
  const cached = rockyCache.get(key);
  if (cached) return cached;

  const size = 128;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  const base = new THREE.Color(baseHex);
  const accent = new THREE.Color(accentHex);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm((x / size) * 7, (y / size) * 7, seed);
      const ridge = 1 - Math.abs(n * 2 - 1);
      const mixed = base.clone().lerp(accent, ridge * 0.55);
      const idx = (y * size + x) * 4;

      cImg.data[idx] = Math.round(mixed.r * 255);
      cImg.data[idx + 1] = Math.round(mixed.g * 255);
      cImg.data[idx + 2] = Math.round(mixed.b * 255);
      cImg.data[idx + 3] = 255;

      const bump = Math.round(n * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  const result = { map, bumpMap };
  rockyCache.set(key, result);
  return result;
}

/** Procedural banded gas giant texture */
export function createGasGiantTexture(seed = 7) {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  const c1 = new THREE.Color('#1d2d6b');
  const c2 = new THREE.Color('#5a3ec8');
  const c3 = new THREE.Color('#35d6ff');
  const c4 = new THREE.Color('#ffd23f');

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ny = y / h;
      const turb = fbm((x / w) * 6, ny * 10, seed) * 0.18;
      const band = Math.sin((ny + turb) * Math.PI * 10) * 0.5 + 0.5;
      const col = c1.clone().lerp(c2, band);
      if (band > 0.72) col.lerp(c3, (band - 0.72) * 2.5);
      if (band < 0.18) col.lerp(c4, (0.18 - band) * 2.2);

      const idx = (y * w + x) * 4;
      img.data[idx] = Math.round(col.r * 255);
      img.data[idx + 1] = Math.round(col.g * 255);
      img.data[idx + 2] = Math.round(col.b * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/** Procedural spiral galaxy disc texture */
export function createSpiralGalaxyTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - size / 2) / (size / 2);
      const dy = (y - size / 2) / (size / 2);
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const spiral = Math.sin(angle * 2 + r * 8.5) * 0.5 + 0.5;
      const falloff = Math.max(0, 1 - r);
      const core = Math.exp(-r * r * 14);
      const intensity = Math.min(1, core * 1.1 + falloff * falloff * spiral * 0.75);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((0.45 + core * 0.55) * 255);
      img.data[idx + 1] = Math.round((0.62 + core * 0.35) * 255);
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(intensity * 220);
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

/** Atmospheric scattering Fresnel rim material */
export function createAtmosphereMaterial(colorHex: string, power = 3.2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), uPower);
        gl_FragColor = vec4(uColor, fresnel * 0.75);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}
