import * as THREE from 'three';

/**
 * Sets up warm, cozy interior lighting for the 10ft x 18ft x 10ft living room.
 * @param {THREE.Scene} scene
 */
export function setupLighting(scene) {
  const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x5c534a, 0.95);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  // Soft interior directional bounce (simulating balcony daylight)
  const balconyLight = new THREE.DirectionalLight(0xffe8cc, 1.15);
  balconyLight.position.set(2.5, 8.5, 11);
  balconyLight.castShadow = true;
  balconyLight.shadow.mapSize.set(2048, 2048);
  balconyLight.shadow.camera.near = 0.5;
  balconyLight.shadow.camera.far = 30;
  balconyLight.shadow.camera.left = -8;
  balconyLight.shadow.camera.right = 8;
  balconyLight.shadow.camera.top = 12;
  balconyLight.shadow.camera.bottom = -12;
  balconyLight.shadow.bias = -0.0005;
  scene.add(balconyLight);

  // Warm overhead room fill
  const centerLight = new THREE.PointLight(0xffdfba, 1.2, 26, 1.4);
  centerLight.position.set(0, 8.5, 0);
  scene.add(centerLight);

  // Foyer fill
  const foyerLight = new THREE.PointLight(0xffdfb0, 0.8, 16, 1.5);
  foyerLight.position.set(0, 8.2, -6.5);
  scene.add(foyerLight);

  return { hemiLight, balconyLight, centerLight, foyerLight };
}
