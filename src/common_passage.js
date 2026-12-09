import * as THREE from 'three';

/**
 * Central parametric configuration for the Common Passage (1 unit = 1 ft = 30.48 cm).
 * All values are provisional estimates calibrated against the 5 reference photos
 * and the existing dining room (X: -14..-5, Z: -14..+2).
 */
export const PASSAGE_CONFIG = {
  // Overall corridor bounds
  xMax: -14.0, // Connects to dining room left wall
  width: 6.0, // Clear walking width (X-axis)
  zMin: -2.5, // North (-Z) end: grey feature wall
  zMax: 7.5, // South (+Z) end: washroom wall
  ceilingHeight: 9.5,
  wallThickness: 0.42,
  skirtingHeight: 0.3,
  skirtingDepth: 0.06,

  // Dining-to-passage archway (on X = -14.0)
  archway: {
    zCenter: -0.2,
    width: 3.0,
    height: 7.2,
  },

  // Internal doors
  doorHeight: 6.8,
  bedroomDoorWidth: 2.8,
  washroomDoorWidth: 2.5,
  frameWidth: 0.2,
  frameDepth: 0.46,
  panelThickness: 0.12,

  // Grey feature wall & vertical paintings (on Z = zMin)
  greyWall: {
    paintingSize: 1.15,
    frameBorder: 0.1,
    verticalGap: 0.3,
    topPaintingY: 5.55,
    xOffsetFromCenter: 0.35, // Slightly right of center as in Right_view_common.jpeg
  },
};

/**
 * Builds the realistic, walkable Common Passage immediately after the dining room.
 * @param {THREE.Scene} scene
 * @param {object} shared
 */
export function buildCommonPassage(scene, shared, doorSystem = null) {
  const { floorMat, ceilingMat, creamWallMat, baseboardMat, silverMat, registerObstacle, colliders } = shared;

  const cfg = PASSAGE_CONFIG;
  const xMin = cfg.xMax - cfg.width; // -18.2
  const xCenter = (xMin + cfg.xMax) / 2; // -16.1
  const zLength = cfg.zMax - cfg.zMin; // 8.2
  const zCenter = (cfg.zMin + cfg.zMax) / 2; // +1.9
  const h = cfg.ceilingHeight;
  const wt = cfg.wallThickness;

  const group = new THREE.Group();
  group.name = 'CommonPassage';

  // --- Materials ---
  const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.55 });
  const doorPanelMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.5 });
  const greyWallMat = new THREE.MeshStandardMaterial({ color: 0x5c6063, roughness: 0.88, side: THREE.DoubleSide });
  const frameLightMat = new THREE.MeshStandardMaterial({ color: 0xeae6dc, roughness: 0.6 });
  const darkFloorMat = new THREE.MeshStandardMaterial({ color: 0x222426, roughness: 0.7 });

  // --- 1. Floor & Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(cfg.width, zLength), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(xCenter, 0, zCenter);
  floor.receiveShadow = true;
  group.add(floor);
  colliders.push(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(cfg.width, zLength), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(xCenter, h, zCenter);
  group.add(ceiling);
  colliders.push(ceiling);

  // Ceiling light fixture + warm residential PointLight
  const lightFixture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e4, emissiveIntensity: 0.85 })
  );
  lightFixture.position.set(xCenter, h - 0.04, zCenter);
  group.add(lightFixture);

  const passageLight = new THREE.PointLight(0xfff0db, 1.15, 16, 1.4);
  passageLight.position.set(xCenter, h - 0.4, zCenter);
  group.add(passageLight);

  // Helper to add a solid wall segment with collider
  const addWall = (w, height, d, x, y, z, mat = creamWallMat, blocksPlayer = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    if (blocksPlayer) {
      registerObstacle(mesh);
    } else {
      colliders.push(mesh);
    }
    return mesh;
  };

  // Helper to add a door frame + hinged door panel (rotated around hinge so it doesn't block)
  const addDoorAssembly = ({ x, z, width, rotY = 0, openAngle = 0.35, hingeSide = 'left' }) => {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(x, 0, z);
    doorGroup.rotation.y = rotY;

    const dh = cfg.doorHeight;
    const fw = cfg.frameWidth;
    const fd = cfg.frameDepth;

    // Left jamb, right jamb, top header
    const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(fw, dh, fd), doorFrameMat);
    leftJamb.position.set(-width / 2 - fw / 2, dh / 2, 0);
    const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(fw, dh, fd), doorFrameMat);
    rightJamb.position.set(width / 2 + fw / 2, dh / 2, 0);
    const topHeader = new THREE.Mesh(new THREE.BoxGeometry(width + fw * 2, fw, fd), doorFrameMat);
    topHeader.position.set(0, dh + fw / 2, 0);
    doorGroup.add(leftJamb, rightJamb, topHeader);

    // Hinged door panel pivot
    const hingeX = hingeSide === 'left' ? -width / 2 : width / 2;
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, 0, 0);
    pivot.rotation.y = hingeSide === 'left' ? openAngle : -openAngle;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(width, dh, cfg.panelThickness), doorPanelMat);
    panel.position.set(hingeSide === 'left' ? width / 2 : -width / 2, dh / 2, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;

    // Metallic door handle
    const handleX = hingeSide === 'left' ? width - 0.25 : -width + 0.25;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), silverMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(handleX, 3.2, 0);

    pivot.add(panel, handle);
    doorGroup.add(pivot);
    group.add(doorGroup);
    return { pivot, panel };
  };

  // --- 2. Back Wall (X = -14.0): Dining Archway + Third Room Doorway ---
  // North segment (Z = -2.5 to -1.7)
  addWall(wt, h, 0.8, cfg.xMax, h / 2, -2.1);
  // Archway lintel (Z = -1.7 to +1.3, Y = 7.2 to 9.5) - does NOT block player
  addWall(wt, h - cfg.archway.height, cfg.archway.width, cfg.xMax, cfg.archway.height + (h - cfg.archway.height) / 2, cfg.archway.zCenter, creamWallMat, false);
  // Middle pier between dining archway and 3rd room door (Z = +1.3 to +2.8)
  addWall(wt, h, 1.5, cfg.xMax, h / 2, 2.05);
  // 3rd room door lintel (Z = +2.8 to +5.6, Y = 6.8 to 9.5)
  addWall(wt, h - cfg.doorHeight, cfg.bedroomDoorWidth, cfg.xMax, cfg.doorHeight + (h - cfg.doorHeight) / 2, 4.2);
  // South pier (Z = +5.6 to +7.5)
  addWall(wt, h, 1.9, cfg.xMax, h / 2, 6.55);

  addDoorAssembly({
    x: cfg.xMax,
    z: 4.2,
    width: cfg.bedroomDoorWidth,
    rotY: Math.PI / 2,
    openAngle: 0,
    hingeSide: 'left',
  });

  // --- 3. Front Wall (X = -20.0): Two Bedroom Doors Side-by-Side ---
  // North pier (Z = -2.5 to -1.2)
  addWall(wt, h, 1.3, xMin, h / 2, -1.85);
  // Right bedroom door lintel (Z = -1.2 to +1.6) - does NOT block player
  addWall(wt, h - cfg.doorHeight, cfg.bedroomDoorWidth, xMin, cfg.doorHeight + (h - cfg.doorHeight) / 2, 0.2, creamWallMat, false);
  // Center pier between the two front doors (Z = +1.6 to +2.8)
  addWall(wt, h, 1.2, xMin, h / 2, 2.2);
  // Left bedroom door lintel (Z = +2.8 to +5.6)
  addWall(wt, h - cfg.doorHeight, cfg.bedroomDoorWidth, xMin, cfg.doorHeight + (h - cfg.doorHeight) / 2, 4.2);
  // South pier (Z = +5.6 to +7.5)
  addWall(wt, h, 1.9, xMin, h / 2, 6.55);

  const rightBedroomDoor = addDoorAssembly({
    x: xMin,
    z: 0.2,
    width: cfg.bedroomDoorWidth,
    rotY: -Math.PI / 2,
    openAngle: 0,
    hingeSide: 'left',
  });
  if (doorSystem) {
    doorSystem.registerDoor({
      pivot: rightBedroomDoor.pivot,
      panel: rightBedroomDoor.panel,
      worldPos: new THREE.Vector3(xMin, 0, 0.2),
      closedAngle: 0,
      openAngle: Math.PI * 0.5,
      label: 'Bedroom Door',
    });
  }
  addDoorAssembly({
    x: xMin,
    z: 4.2,
    width: cfg.bedroomDoorWidth,
    rotY: -Math.PI / 2,
    openAngle: 0,
    hingeSide: 'right',
  });

  // --- 4. Left Wall (Z = +7.5): Washroom Doorway ---
  // East pier (X = -15.75 to -14.0)
  addWall(1.75, h, wt, -14.875, h / 2, cfg.zMax);
  // Washroom door lintel (X = -18.25 to -15.75)
  addWall(cfg.washroomDoorWidth, h - cfg.doorHeight, wt, -17.0, cfg.doorHeight + (h - cfg.doorHeight) / 2, cfg.zMax);
  // West pier (X = -20.0 to -18.25)
  addWall(1.75, h, wt, -19.125, h / 2, cfg.zMax);

  addDoorAssembly({
    x: -17.0,
    z: cfg.zMax,
    width: cfg.washroomDoorWidth,
    rotY: 0,
    openAngle: 0,
    hingeSide: 'left',
  });

  // Dark threshold strip just inside washroom doorway
  const washroomThreshold = new THREE.Mesh(new THREE.PlaneGeometry(cfg.washroomDoorWidth, 0.8), darkFloorMat);
  washroomThreshold.rotation.x = -Math.PI / 2;
  washroomThreshold.position.set(-16.55, 0.005, cfg.zMax + 0.4);
  group.add(washroomThreshold);

  // --- 5. Right Wall (Z = -2.2): Grey Feature Wall + Two Vertical Paintings ---
  addWall(cfg.width, h, wt, xCenter, h / 2, cfg.zMin, greyWallMat);

  const pSize = cfg.greyWall.paintingSize;
  const pBorder = cfg.greyWall.frameBorder;
  const pGap = cfg.greyWall.verticalGap;
  const pX = xCenter + cfg.greyWall.xOffsetFromCenter;
  const pZ = cfg.zMin + wt / 2 + 0.03;

  const paintingColors = [0xc96a5b, 0x7b9c6e]; // Warm abstract & botanical tones from Right_view_common.jpeg
  [cfg.greyWall.topPaintingY, cfg.greyWall.topPaintingY - pSize - pGap].forEach((py, idx) => {
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(pSize, pSize, 0.06), frameLightMat);
    outerFrame.position.set(pX, py, pZ);
    const matBoard = new THREE.Mesh(new THREE.BoxGeometry(pSize - pBorder * 2, pSize - pBorder * 2, 0.07), doorFrameMat);
    matBoard.position.set(pX, py, pZ + 0.005);
    const art = new THREE.Mesh(
      new THREE.BoxGeometry(pSize * 0.45, pSize * 0.45, 0.075),
      new THREE.MeshStandardMaterial({ color: paintingColors[idx], roughness: 0.7 })
    );
    art.position.set(pX, py, pZ + 0.01);
    group.add(outerFrame, matBoard, art);
  });

  // --- 6. Skirting / Baseboards ---
  const addSkirting = (w, d, x, z) => {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w, cfg.skirtingHeight, d), baseboardMat);
    bb.position.set(x, cfg.skirtingHeight / 2, z);
    group.add(bb);
  };
  addSkirting(1.3, cfg.skirtingDepth, -14.65, cfg.zMax - wt / 2 - 0.03);
  addSkirting(wt / 2, 1.1, cfg.xMax - wt / 2 - 0.02, 1.85);
  addSkirting(wt / 2, 1.0, xMin + wt / 2 + 0.02, 1.9);

  scene.add(group);
  return { group, bounds: { xMin, xMax: cfg.xMax, zMin: cfg.zMin, zMax: cfg.zMax, ceilingHeight: h } };
}
