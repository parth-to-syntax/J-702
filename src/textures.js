import * as THREE from 'three';

/**
 * Optional reference photo textures in public/textures/.
 * Drop matching .jpg files into public/textures/ to override procedural materials.
 */
export const TEXTURE_MAP = {
  blueWall: '/textures/blue_wall.jpg',
  paintings: '/textures/paintings.jpg',
  tvWall: '/textures/tv_unit.jpg',
  curtains: '/textures/curtains.jpg',
  shoeRack: '/textures/shoe_rack.jpg',
  floorTile: '/textures/floor_tile.jpg',
  woodConsole: '/textures/wood_console.jpg',
};

const textureLoader = new THREE.TextureLoader();

/**
 * Loads an optional texture from TEXTURE_MAP with graceful fallback.
 * @param {keyof typeof TEXTURE_MAP} key
 * @param {THREE.Material} targetMaterial
 * @param {{ repeat?: [number, number] }} [opts]
 */
export function applyOptionalTexture(key, targetMaterial, opts = {}) {
  const url = TEXTURE_MAP[key];
  if (!url) return;

  textureLoader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      if (opts.repeat) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(opts.repeat[0], opts.repeat[1]);
      }
      targetMaterial.map = tex;
      targetMaterial.needsUpdate = true;
    },
    undefined,
    () => {
      // Graceful fallback: keep procedural color/texture without error
    }
  );
}

/**
 * Procedural 2ft x 2ft glossy cream/off-white ceramic tile texture.
 */
export function createCeramicTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble/ceramic variation
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(200,190,175,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 40, 12);
  }

  // Grout border (1 tile = 2ft x 2ft)
  ctx.strokeStyle = '#d3cbbd';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 9); // 10ft / 2ft = 5, 18ft / 2ft = 9
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural sheer vertical striped beige/brown curtain texture.
 */
export function createCurtainTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d8ccb8';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(120, 92, 68, 0.28)' : 'rgba(255, 248, 236, 0.25)';
    ctx.fillRect(x, 0, 8, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
