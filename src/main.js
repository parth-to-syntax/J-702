import * as THREE from 'three';
import { createSceneContext } from './scene.js';
import { setupLighting } from './lighting.js';
import { buildLivingRoom } from './room.js';
import { createPlayerController } from './player.js';

const MEMORIES = [
  {
    id: 'laptop',
    label: 'Inspect open laptop',
    position: [3.8, 2.8, 6.7],
    title: 'Late-Night Playlists',
    note: 'The old laptop on the crimson diwan—half-written notes and quiet playlists by the balcony.',
  },
  {
    id: 'ashtray',
    label: 'Inspect glass teapoy',
    position: [-0.9, 2.0, 4.3],
    title: 'Evening Conversations',
    note: 'The glass-top teak teapoy where chai cups, lighters, and long talks always ended up.',
  },
  {
    id: 'helmet',
    label: 'Inspect helmet on TV console',
    position: [-3.2, 2.5, -8.2],
    title: 'Midnight Rides',
    note: 'Dropped right by the TV console after getting back home through empty streets.',
  },
  {
    id: 'sofa',
    label: 'Inspect right sofa',
    position: [3.4, 2.3, 1.5],
    title: 'Under the Slate-Blue Wall',
    note: 'The cool glow of the tube light and three framed prints watching over lazy Sundays.',
  },
];

const appContainer = document.getElementById('app');
const interactionPrompt = document.getElementById('interaction-prompt');
const interactionText = document.getElementById('interaction-text');
const memoryCard = document.getElementById('memory-card');
const memoryTitle = document.getElementById('memory-title');
const memoryBody = document.getElementById('memory-body');
const memoryClose = document.getElementById('memory-close');
const touchPad = document.getElementById('touch-pad');
const touchKnob = document.getElementById('touch-knob');
const touchInspectBtn = document.getElementById('touch-inspect');

function createInteractiveMarkers(scene, memories) {
  const geo = new THREE.SphereGeometry(0.22, 16, 16);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xe8b87d,
    emissive: 0xe8b87d,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  return memories.map((m) => {
    const basePos = new THREE.Vector3(...m.position);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(basePos);
    scene.add(mesh);
    return { ...m, basePos, mesh };
  });
}

function init() {
  const { scene, camera, renderer } = createSceneContext(appContainer);
  setupLighting(scene);

  const { fanGroup, diningFan, colliders, furnitureBoxes, interiorBounds } = buildLivingRoom(scene);

  const player = createPlayerController({
    scene,
    camera,
    domElement: renderer.domElement,
    bounds: interiorBounds,
    colliders,
    furnitureBoxes,
    spawn: [2.5, 0, -12.5],
  });

  const markers = createInteractiveMarkers(scene, MEMORIES);
  let activeMarker = null;

  const openActiveMemory = () => {
    if (!activeMarker) return;
    memoryTitle.textContent = activeMarker.title;
    memoryBody.textContent = activeMarker.note;
    memoryCard.classList.remove('hidden');
  };

  const closeMemoryCard = (e) => {
    e?.stopPropagation();
    memoryCard.classList.add('hidden');
  };
  memoryClose.addEventListener('click', closeMemoryCard);
  memoryClose.addEventListener('pointerdown', closeMemoryCard);
  touchInspectBtn?.addEventListener('click', openActiveMemory);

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

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && activeMarker) {
      openActiveMemory();
    } else if (e.code === 'Escape') {
      memoryCard.classList.add('hidden');
    }
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Gently rotate ceiling fans
    fanGroup.rotation.y += delta * 1.4;
    if (diningFan) diningFan.rotation.y += delta * 1.2;

    player.update(delta);

    const p = player.avatar.position;
    activeMarker = null;
    for (const marker of markers) {
      marker.mesh.position.y = marker.basePos.y + Math.sin(elapsed * 2.2) * 0.12;
      const dist = p.distanceTo(new THREE.Vector3(marker.basePos.x, 0, marker.basePos.z));
      if (dist < 3.5) {
        activeMarker = marker;
      }
    }

    if (activeMarker) {
      interactionText.textContent = activeMarker.label;
      interactionPrompt.classList.remove('hidden');
      touchInspectBtn?.classList.remove('hidden');
    } else {
      interactionPrompt.classList.add('hidden');
      touchInspectBtn?.classList.add('hidden');
    }

    renderer.render(scene, camera);
  }

  animate();
}

init();
