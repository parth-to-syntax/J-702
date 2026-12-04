import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Stylized third-person character controller (1 unit = 1 foot).
 * Includes AABB furniture/wall collision and strict interior raycasted camera.
 */
export function createPlayerController({
  scene,
  camera,
  domElement,
  bounds,
  colliders = [],
  furnitureBoxes = [],
  spawn = [0, 0, -6.5],
}) {
  const avatar = new THREE.Group();
  avatar.name = 'PlayerAvatar';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xd98a5b,
    roughness: 0.55,
    metalness: 0.08,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xf2dcc4,
    roughness: 0.5,
    metalness: 0.05,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x2c2a29,
    roughness: 0.3,
    metalness: 0.2,
  });

  // ~3.6 ft tall character
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.2, 8, 16), bodyMat);
  torso.position.y = 1.2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  avatar.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), headMat);
  head.position.y = 2.55;
  head.castShadow = true;
  avatar.add(head);

  // Hair on back & sides, leaving a "Dynamic Island" pill-shaped bald patch on top-front
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });
  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.375, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  backHair.position.set(0, 2.55, -0.05);
  backHair.rotation.x = -0.35;
  avatar.add(backHair);

  // Dynamic Island bald patch on top-center
  const baldIsland = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.16, 6, 12), headMat);
  baldIsland.rotation.x = Math.PI / 2;
  baldIsland.position.set(0, 2.91, 0.06);
  avatar.add(baldIsland);

  // Glasses (left lens, right lens, bridge)
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3, metalness: 0.4 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xa5d8ff,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
  });
  for (const gx of [-0.12, 0.12]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.04), glassFrameMat);
    frame.position.set(gx, 2.58, 0.34);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.07), lensMat);
    lens.position.set(gx, 2.58, 0.365);
    avatar.add(frame, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), glassFrameMat);
  bridge.position.set(0, 2.59, 0.34);
  avatar.add(bridge);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.62, 24),
    new THREE.MeshBasicMaterial({
      color: 0xe8b87d,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  avatar.add(ring);

  avatar.position.set(...spawn);
  scene.add(avatar);

  // Position camera behind player inside foyer
  camera.position.set(spawn[0], 5.5, spawn[2] - 2.2);

  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.0;
  controls.maxDistance = 8.5;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(avatar.position.x, 3.8, avatar.position.z);

  const keys = new Set();
  const touchInput = { x: 0, y: 0 };
  const baseSpeed = 7.5; // ft/s
  const slowSpeed = 3.2; // ft/s with Shift
  const wallBuffer = 0.5;
  const playerRadius = 0.5;

  const onKeyDown = (e) => keys.add(e.code);
  const onKeyUp = (e) => keys.delete(e.code);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const moveDir = new THREE.Vector3();
  const prevAvatarPos = avatar.position.clone();
  const raycaster = new THREE.Raycaster();
  const headOrigin = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  function collidesWithFurniture(x, z) {
    for (const box of furnitureBoxes) {
      if (
        x + playerRadius > box.min.x &&
        x - playerRadius < box.max.x &&
        z + playerRadius > box.min.z &&
        z - playerRadius < box.max.z
      ) {
        return true;
      }
    }
    return false;
  }

  function update(delta) {
    moveDir.set(0, 0, 0);

    const isForward = keys.has('KeyW') || keys.has('ArrowUp');
    const isBackward = keys.has('KeyS') || keys.has('ArrowDown');
    const isLeft = keys.has('KeyA') || keys.has('ArrowLeft');
    const isRight = keys.has('KeyD') || keys.has('ArrowRight');
    const isSlow = keys.has('ShiftLeft') || keys.has('ShiftRight');

    if (isForward || isBackward || isLeft || isRight) {
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      if (isForward) moveDir.add(forward);
      if (isBackward) moveDir.sub(forward);
      if (isRight) moveDir.add(right);
      if (isLeft) moveDir.sub(right);
    }

    if (Math.abs(touchInput.x) > 0.05 || Math.abs(touchInput.y) > 0.05) {
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      moveDir.addScaledVector(forward, -touchInput.y);
      moveDir.addScaledVector(right, touchInput.x);
    }

    if (moveDir.lengthSq() > 0) {
      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        prevAvatarPos.copy(avatar.position);
        const speed = isSlow ? slowSpeed : baseSpeed;

        const nextX = THREE.MathUtils.clamp(
          avatar.position.x + moveDir.x * speed * delta,
          bounds.min.x + wallBuffer,
          bounds.max.x - wallBuffer
        );
        const nextZ = THREE.MathUtils.clamp(
          avatar.position.z + moveDir.z * speed * delta,
          bounds.min.z + wallBuffer,
          bounds.max.z - wallBuffer
        );

        if (!collidesWithFurniture(nextX, avatar.position.z)) {
          avatar.position.x = nextX;
        }
        if (!collidesWithFurniture(avatar.position.x, nextZ)) {
          avatar.position.z = nextZ;
        }
        avatar.position.y = 0;

        const targetAngle = Math.atan2(moveDir.x, moveDir.z);
        let diff = targetAngle - avatar.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        avatar.rotation.y += diff * Math.min(1, delta * 10);

        const deltaMove = avatar.position.clone().sub(prevAvatarPos);
        camera.position.add(deltaMove);
        controls.target.add(deltaMove);
      }
    }

    headOrigin.set(avatar.position.x, avatar.position.y + 2.6, avatar.position.z);
    controls.target.lerp(headOrigin, Math.min(1, delta * 10));
    controls.update();

    // Strict interior camera collision via Raycaster (stop 0.3 ft before surface)
    if (colliders.length > 0) {
      camDir.subVectors(camera.position, headOrigin);
      const desiredDist = camDir.length();
      if (desiredDist > 0.01) {
        camDir.normalize();
        raycaster.set(headOrigin, camDir);
        raycaster.near = 0.1;
        raycaster.far = desiredDist;

        const hits = raycaster.intersectObjects(colliders, false);
        if (hits.length > 0) {
          const safeDist = Math.max(0.8, hits[0].distance - 0.3);
          camera.position.copy(headOrigin).addScaledVector(camDir, safeDist);
        }
      }
    }

    // Hard failsafe clamp inside 10 x 18 x 10 room bounds
    camera.position.x = THREE.MathUtils.clamp(
      camera.position.x,
      bounds.min.x + 0.3,
      bounds.max.x - 0.3
    );
    camera.position.y = THREE.MathUtils.clamp(
      camera.position.y,
      bounds.min.y + 0.3,
      bounds.max.y - 0.3
    );
    camera.position.z = THREE.MathUtils.clamp(
      camera.position.z,
      bounds.min.z + 0.3,
      bounds.max.z - 0.3
    );
  }

  return {
    avatar,
    controls,
    update,
    setTouchMove: (x, y) => {
      touchInput.x = x;
      touchInput.y = y;
    },
    dispose: () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.dispose();
    },
  };
}
