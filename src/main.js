import * as THREE from 'three';
import { createSceneContext } from './scene.js';
import { setupLighting } from './lighting.js';
import { buildLivingRoom } from './room.js';
import { createPlayerController } from './player.js';

const appContainer = document.getElementById('app');
const touchPad = document.getElementById('touch-pad');
const touchKnob = document.getElementById('touch-knob');

function init() {
  const { scene, camera, renderer } = createSceneContext(appContainer);
  setupLighting(scene);

  const { fanGroup, diningFan, bedroomFan, doorSystem, colliders, furnitureBoxes, interiorBounds } = buildLivingRoom(scene);

  const player = createPlayerController({
    scene,
    camera,
    domElement: renderer.domElement,
    bounds: interiorBounds,
    colliders,
    furnitureBoxes,
    spawn: [2.5, 0, -12.5],
  });

  // Virtual touch joystick for mobile devices
  if (touchPad && touchKnob) {
    let padActive = false;
    const maxR = 32;
    const updatePad = (clientX, clientY) => {
      const rect = touchPad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      touchKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      player.setTouchMove(dx / maxR, dy / maxR);
    };
    touchPad.addEventListener('pointerdown', (e) => {
      padActive = true;
      touchPad.setPointerCapture(e.pointerId);
      updatePad(e.clientX, e.clientY);
    });
    touchPad.addEventListener('pointermove', (e) => {
      if (padActive) updatePad(e.clientX, e.clientY);
    });
    const resetPad = () => {
      padActive = false;
      touchKnob.style.transform = 'translate(-50%, -50%)';
      player.setTouchMove(0, 0);
    };
    touchPad.addEventListener('pointerup', resetPad);
    touchPad.addEventListener('pointercancel', resetPad);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);

    fanGroup.rotation.y += delta * 1.4;
    if (diningFan) diningFan.rotation.y += delta * 1.2;
    if (bedroomFan) bedroomFan.rotation.y += delta * 1.2;
    if (doorSystem) doorSystem.update(delta, player.avatar.position);

    player.update(delta);
    renderer.render(scene, camera);
  }

  animate();
}

init();
