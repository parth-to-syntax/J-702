import * as THREE from 'three';

/**
 * Creates the core Three.js scene, camera, and renderer with warm nostalgic atmosphere.
 * @param {HTMLElement} container
 */
export function createSceneContext(container) {
  const scene = new THREE.Scene();
  const warmBackdrop = new THREE.Color(0x211b17);
  scene.background = warmBackdrop;
  scene.fog = new THREE.FogExp2(0x211b17, 0.032);

  const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 2.2, 4.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);

  const handleResize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };

  window.addEventListener('resize', handleResize);

  return {
    scene,
    camera,
    renderer,
    dispose: () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    },
  };
}
