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

  // ~5 ft tall human-proportioned character with white shirt ("Buhna / The / Boss") & walk animation
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2dcc4, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2b3440, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });

  // White shirt texture with 3-line black text: "Buhna / The / Boss"
  const shirtCanvas = document.createElement('canvas');
  shirtCanvas.width = 256;
  shirtCanvas.height = 256;
  const sctx = shirtCanvas.getContext('2d');
  sctx.fillStyle = '#f4f4f2';
  sctx.fillRect(0, 0, 256, 256);
  sctx.fillStyle = '#111111';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  sctx.fillText('Bunha', 128, 84);
  sctx.fillText('The', 128, 132);
  sctx.fillText('Boss', 128, 180);
  const shirtTex = new THREE.CanvasTexture(shirtCanvas);
  shirtTex.colorSpace = THREE.SRGBColorSpace;

  const whiteShirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.65 });
  const shirtFrontMat = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.65 });

  // Pivoted Legs & Shoes (hip at Y = 2.2)
  const createLeg = (x) => {
    const hip = new THREE.Group();
    hip.position.set(x, 2.2, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1.65, 6, 12), pantsMat);
    leg.position.y = -1.0;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.44), shoeMat);
    shoe.position.set(0, -2.08, 0.08);
    shoe.castShadow = true;
    hip.add(leg, shoe);
    avatar.add(hip);
    return hip;
  };
  const leftLeg = createLeg(-0.21);
  const rightLeg = createLeg(0.21);

  // Sculpted Torso (Y = 2.2 to 3.85) + Neck
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.05, 8, 16), whiteShirtMat);
  torso.scale.set(1.18, 1.0, 0.68);
  torso.position.y = 3.02;
  torso.castShadow = true;
  torso.receiveShadow = true;
  avatar.add(torso);

  // Chest & Back print planes
  const chestPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.72), shirtFrontMat);
  chestPrint.position.set(0, 3.12, 0.255);
  const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.72), shirtFrontMat);
  backPrint.position.set(0, 3.12, -0.255);
  backPrint.rotation.y = Math.PI;
  avatar.add(chestPrint, backPrint);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.25, 10), skinMat);
  neck.position.y = 3.92;
  avatar.add(neck);

  // Pivoted Arms & Hands (shoulder at Y = 3.68)
  const createArm = (x) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(x, 3.68, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.35, 6, 10), whiteShirtMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.75, 6, 10), skinMat);
    forearm.position.y = -0.82;
    forearm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
    hand.position.y = -1.32;
    shoulder.add(sleeve, forearm, hand);
    avatar.add(shoulder);
    return shoulder;
  };
  const leftArm = createArm(-0.54);
  const rightArm = createArm(0.54);

  // Head (Y = 4.35)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), skinMat);
  head.position.y = 4.35;
  head.castShadow = true;
  avatar.add(head);

  // Clean M-pattern balding hair
  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  backHair.position.set(0, 4.36, -0.06);
  backHair.rotation.x = -0.45;
  avatar.add(backHair);

  const centerPeak = new THREE.Mesh(
    new THREE.SphereGeometry(0.358, 12, 12, -0.35, 0.7, 0.15, 0.55),
    hairMat
  );
  centerPeak.position.set(0, 4.36, 0.02);
  avatar.add(centerPeak);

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
    frame.position.set(gx, 4.38, 0.34);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.07), lensMat);
    lens.position.set(gx, 4.38, 0.365);
    avatar.add(frame, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), glassFrameMat);
  bridge.position.set(0, 4.39, 0.34);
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

  // Position camera zoomed out for a wide initial view
  camera.position.set(spawn[0] - 1.2, 7.2, spawn[2] - 1.2);

  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.0;
  controls.maxDistance = 14.0;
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

  let walkTime = 0;

  function update(delta) {
    moveDir.set(0, 0, 0);
    let isMoving = false;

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
        isMoving = true;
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

    // Smooth walking limb swing
    if (isMoving) {
      walkTime += delta * 9.0;
      const swing = Math.sin(walkTime) * 0.52;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.75;
      rightArm.rotation.x = swing * 0.75;
    } else {
      const relax = Math.min(1, delta * 10);
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, relax);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, relax);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, relax);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, relax);
    }

    headOrigin.set(avatar.position.x, avatar.position.y + 4.35, avatar.position.z);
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
