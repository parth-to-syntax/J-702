import * as THREE from 'three';

/**
 * Reusable proximity-based interactive door system (Press E to Open / Close).
 * Updates each door's hinge pivot smoothly and toggles its AABB collider.
 */
export function createDoorSystem(furnitureBoxes = []) {
  const doors = [];

  // Create lightweight HUD prompt
  const promptEl = document.createElement('div');
  promptEl.id = 'door-prompt';
  promptEl.style.cssText =
    'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);padding:8px 16px;' +
    'background:rgba(18,16,14,0.82);color:#f5f2eb;border:1px solid rgba(255,255,255,0.2);' +
    'border-radius:8px;font-family:system-ui,sans-serif;font-size:14px;font-weight:500;' +
    'pointer-events:none;opacity:0;transition:opacity 0.18s ease;z-index:20;';
  document.body.appendChild(promptEl);

  let activeDoor = null;

  /**
   * Registers an interactive door.
   * @param {object} opts
   * @param {THREE.Group} opts.pivot - Hinge pivot group
   * @param {THREE.Mesh} opts.panel - Door panel mesh
   * @param {THREE.Vector3} opts.worldPos - World-space center of doorway
   * @param {number} [opts.closedAngle=0]
   * @param {number} [opts.openAngle=Math.PI * 0.5]
   * @param {string} [opts.label='Door']
   */
  function updateDoorCollider(door) {
    let root = door.panel;
    while (root.parent) root = root.parent;
    root.updateMatrixWorld(true);
    door.colliderBox.setFromObject(door.panel).expandByScalar(0.18);
  }

  function registerDoor({ pivot, panel, worldPos, closedAngle = 0, openAngle = Math.PI * 0.5, label = 'Door' }) {
    const colliderBox = new THREE.Box3();
    furnitureBoxes.push(colliderBox);

    const door = {
      pivot,
      panel,
      worldPos: worldPos.clone(),
      closedAngle,
      openAngle,
      currentAngle: closedAngle,
      isOpen: false,
      label,
      colliderBox,
    };
    updateDoorCollider(door);
    doors.push(door);
    return door;
  }

  const onKeyDown = (e) => {
    if (e.code === 'KeyE' && activeDoor) {
      activeDoor.isOpen = !activeDoor.isOpen;
      if (activeDoor.isOpen) {
        activeDoor.colliderBox.makeEmpty();
      } else {
        activeDoor.pivot.rotation.y = activeDoor.closedAngle;
        updateDoorCollider(activeDoor);
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  function update(delta, playerPos) {
    let nearest = null;
    let nearestDist = 4.2;

    for (const door of doors) {
      const targetAngle = door.isOpen ? door.openAngle : door.closedAngle;
      door.currentAngle = THREE.MathUtils.lerp(door.currentAngle, targetAngle, Math.min(1, delta * 8));
      door.pivot.rotation.y = door.currentAngle;

      const dist = Math.hypot(playerPos.x - door.worldPos.x, playerPos.z - door.worldPos.z);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = door;
      }
    }

    activeDoor = nearest;
    if (activeDoor) {
      promptEl.textContent = `Press E to ${activeDoor.isOpen ? 'Close' : 'Open'} ${activeDoor.label}`;
      promptEl.style.opacity = '1';
    } else {
      promptEl.style.opacity = '0';
    }
  }

  return {
    registerDoor,
    update,
    dispose: () => {
      window.removeEventListener('keydown', onKeyDown);
      promptEl.remove();
    },
  };
}
