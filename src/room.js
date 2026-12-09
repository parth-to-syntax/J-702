import * as THREE from 'three';
import {
  applyOptionalTexture,
  createCeramicTileTexture,
  createCurtainTexture,
} from './textures.js';
import { buildDiningAndKitchen } from './dining_kitchen.js';
import { buildCommonPassage } from './common_passage.js';
import { buildRightBedroom } from './right_bedroom.js';
import { buildBathroom } from './bathroom.js';
import { createDoorSystem } from './door_system.js';

/**
 * Builds the mirrored L-shaped living room + front-right entry foyer (1 unit = 1 foot).
 * Main Hall: X [-5, +5], Z [-9, +9], Y [0, 10]
 * Entry Foyer: X [0, +5], Z [-14, -9], Y [0, 10]
 */
export function buildLivingRoom(scene) {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'LivingRoom';

  const colliders = [];
  const furnitureBoxes = [];

  const registerObstacle = (obj) => {
    colliders.push(obj);
    obj.updateMatrixWorld(true);
    furnitureBoxes.push(new THREE.Box3().setFromObject(obj));
  };

  // --- 1. L-Shaped Floor (2ft x 2ft glossy cream ceramic tiles) & Ceiling ---
  const floorMat = new THREE.MeshStandardMaterial({
    map: createCeramicTileTexture(),
    roughness: 0.25,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  applyOptionalTexture('floorTile', floorMat, { repeat: [5, 9] });

  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 18), floorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.receiveShadow = true;
  roomGroup.add(mainFloor);
  colliders.push(mainFloor);

  const foyerFloor = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), floorMat);
  foyerFloor.rotation.x = -Math.PI / 2;
  foyerFloor.position.set(2.5, 0, -11.5);
  foyerFloor.receiveShadow = true;
  roomGroup.add(foyerFloor);
  colliders.push(foyerFloor);

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const mainCeiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 18), ceilingMat);
  mainCeiling.rotation.x = Math.PI / 2;
  mainCeiling.position.y = 10;
  roomGroup.add(mainCeiling);
  colliders.push(mainCeiling);

  const foyerCeiling = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), ceilingMat);
  foyerCeiling.rotation.x = Math.PI / 2;
  foyerCeiling.position.set(2.5, 8.2, -11.5);
  roomGroup.add(foyerCeiling);
  colliders.push(foyerCeiling);

  // Ceiling separation fascia/drop beam between foyer (Y=8.2) and main hall (Y=10)
  const foyerDropBeam = new THREE.Mesh(new THREE.BoxGeometry(5, 1.8, 0.2), ceilingMat);
  foyerDropBeam.position.set(2.5, 9.1, -9);
  roomGroup.add(foyerDropBeam);
  colliders.push(foyerDropBeam);

  // White 3-blade ceiling fan (X = 0, Y = 9.2, Z = +1.5)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, 9.2, 1.5);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.4, metalness: 0.2 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12), fanMat);
  rod.position.y = 0.4;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16), fanMat);
  fanGroup.add(rod, hub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 1.85), fanMat);
    const angle = (i * Math.PI * 2) / 3;
    blade.position.set(Math.sin(angle) * 1.05, 0, Math.cos(angle) * 1.05);
    blade.rotation.y = angle;
    blade.castShadow = true;
    fanGroup.add(blade);
  }
  roomGroup.add(fanGroup);

  // --- 2. Walls & Baseboards ---
  const creamWallMat = new THREE.MeshStandardMaterial({
    color: 0xeceae4,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  applyOptionalTexture('tvWall', creamWallMat);

  const blueWallMat = new THREE.MeshStandardMaterial({
    color: 0x5c6b73,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  applyOptionalTexture('blueWall', blueWallMat);

  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 0.6 });

  const addWall = (w, h, d, x, y, z, mat = creamWallMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    roomGroup.add(mesh);
    registerObstacle(mesh);
    return mesh;
  };

  // Right continuous blue accent wall (X = +5, Z = -14 to +9, 23ft long)
  addWall(0.2, 8.5, 23, 5, 4.25, -2.5, blueWallMat);
  // Upper white ceiling beam above right blue wall (Y = 8.5 to 10)
  addWall(0.35, 1.5, 23, 4.92, 9.25, -2.5, creamWallMat);

  // Foyer back wall (Z = -14, X = 0 to +5)
  addWall(5, 10, 0.2, 2.5, 5, -14, creamWallMat);

  // Left foyer wall (X = 0, Z = -14 to -9)
  addWall(0.2, 10, 5, 0, 5, -11.5, creamWallMat);

  // Front-left TV wall (Z = -9, X = -5 to 0)
  addWall(5, 10, 0.2, -2.5, 5, -9, creamWallMat);

  // Left living room wall (X = -5): open Z = -9 to +1.8 (10.8ft wide), solid Z = +1.8 to +9 (7.2ft)
  // Overhead header beam: add to colliders for camera raycast, NOT furnitureBoxes (so player walks underneath)
  const leftHeaderBeam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.5, 10.8), creamWallMat);
  leftHeaderBeam.position.set(-5, 9.25, -3.6);
  roomGroup.add(leftHeaderBeam);
  colliders.push(leftHeaderBeam);
  addWall(0.2, 10, 7.2, -5, 5, 5.4, creamWallMat); // Solid wall Z = +1.8 to +9

  // Baseboards
  const addBaseboard = (w, d, x, z) => {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), baseboardMat);
    bb.position.set(x, 0.175, z);
    roomGroup.add(bb);
  };
  addBaseboard(0.08, 23, 4.88, -2.5);
  addBaseboard(5, 0.08, 2.5, -13.88);
  addBaseboard(0.08, 5, 0.12, -11.5);
  addBaseboard(5, 0.08, -2.5, -8.88);
  addBaseboard(0.08, 7.2, -4.88, 5.4);

  // --- 3. Entry Foyer Fixtures (X = 0 to +5, Z = -14 to -9) ---
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x7a4e2d, roughness: 0.65 });
  applyOptionalTexture('woodConsole', teakMat);
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x422918, roughness: 0.7 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.3, metalness: 0.8 });

  // Main entry door at Z = -14, X = +3.1 (3.5ft x 7ft)
  const entryDoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 7, 0.18), darkWoodMat);
  entryDoor.position.set(3.1, 3.5, -13.86);
  entryDoor.castShadow = true;
  roomGroup.add(entryDoor);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.22), silverMat);
  doorHandle.position.set(1.7, 3.4, -13.75);
  roomGroup.add(doorHandle);

  // Electrical distribution box parallel to door on the left (X = +0.8, Y = 6.5, Z = -13.88)
  const elecBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.0, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xf0eee9, roughness: 0.45 })
  );
  elecBox.position.set(0.8, 6.5, -13.88);
  roomGroup.add(elecBox);

  // White light switch plate below electrical box (Y = 4.2)
  const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.45, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 })
  );
  switchPlate.position.set(0.8, 4.2, -13.88);
  roomGroup.add(switchPlate);

  // White wall switchboard on right blue wall near start
  const switchboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.55, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 })
  );
  switchboard.position.set(4.88, 4.5, -12.2);
  roomGroup.add(switchboard);

  // 3 small dark-framed square artworks on left foyer wall (X = 0, Y = 6.2)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });
  const artMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.7 });
  applyOptionalTexture('paintings', artMat);

  for (const fz of [-13.0, -11.5, -10.0]) {
    const sqFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 1.0), frameMat);
    sqFrame.position.set(0.12, 6.2, fz);
    const sqArt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.82, 0.82), artMat);
    sqArt.position.set(0.15, 6.2, fz);
    roomGroup.add(sqFrame, sqArt);
  }

  // Shoe Storage along X = 0:
  // 1) Closed shoe cabinet immediately inside door (smaller: 2.2ft long x 2.4ft tall x 1.0ft deep)
  const shoeCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.4, 2.2), darkWoodMat);
  shoeCabinet.position.set(0.55, 1.2, -12.0);
  shoeCabinet.castShadow = true;
  shoeCabinet.receiveShadow = true;
  roomGroup.add(shoeCabinet);
  registerObstacle(shoeCabinet);

  // 2) Open 2-tier metal shoe rack closer to living room (compact: 1.8ft long x 1.3ft tall x 0.9ft deep)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(0.5, 0, -9.6);
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.4, metalness: 0.7 });
  applyOptionalTexture('shoeRack', rackMat);
  for (const ty of [0.3, 1.0]) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 1.8), silverMat);
    tier.position.y = ty;
    rackGroup.add(tier);
  }
  for (const lx of [-0.4, 0.4]) {
    for (const lz of [-0.82, 0.82]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), rackMat);
      leg.position.set(lx, 0.65, lz);
      rackGroup.add(leg);
    }
  }
  // Nike/Adidas-style sneakers & slippers on and beside the rack
  const sneakerMat1 = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.6 });
  const sneakerMat2 = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.6 });
  const slipperMat = new THREE.MeshStandardMaterial({ color: 0x2b5b84, roughness: 0.75 });
  for (const sz of [-0.45, 0.25]) {
    const sneaker = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.28), sneakerMat1);
    sneaker.position.set(0, 1.13, sz);
    rackGroup.add(sneaker);
    const sneaker2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.28), sneakerMat2);
    sneaker2.position.set(0, 0.43, sz + 0.1);
    rackGroup.add(sneaker2);
  }
  // Slippers on the floor beside the rack
  for (const slz of [-0.25, 0.15]) {
    const slipper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.24), slipperMat);
    slipper.position.set(0.65, 0.05, slz);
    rackGroup.add(slipper);
  }
  roomGroup.add(rackGroup);
  registerObstacle(rackGroup);

  // --- 4. Right Feature Wall Details (Paintings, LED Tube, Wall Bulb) ---
  for (const pz of [-3.0, -1.0, 1.0]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.5), frameMat);
    frame.position.set(4.88, 5.6, pz);
    const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.75, 1.25), artMat);
    canvas.position.set(4.84, 5.6, pz);
    roomGroup.add(frame, canvas);
  }

  const ledTube = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e4, emissiveIntensity: 0.9 })
  );
  ledTube.position.set(4.86, 7.8, -1.0);
  roomGroup.add(ledTube);

  const wallBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffdfad, emissiveIntensity: 0.8 })
  );
  wallBulb.position.set(4.82, 7.2, 7.4);
  roomGroup.add(wallBulb);

  // --- 5. Front-Left TV Wall (Z = -9, X = -5 to 0) & Wooden Slat Divider ---
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.6, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.2, metalness: 0.4 })
  );
  tvScreen.position.set(-2.5, 4.6, -8.85);
  roomGroup.add(tvScreen);

  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0xc59b27, roughness: 0.35, metalness: 0.7 })
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(-2.5, 7.0, -8.86);
  roomGroup.add(clockRim);

  const powerStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.18, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 })
  );
  powerStrip.position.set(-2.5, 2.4, -8.86);
  roomGroup.add(powerStrip);

  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.5, 1.4), teakMat);
  tvConsole.position.set(-2.5, 0.75, -8.2);
  tvConsole.castShadow = true;
  tvConsole.receiveShadow = true;
  roomGroup.add(tvConsole);
  registerObstacle(tvConsole);

  // Props on TV console: water bottle, black helmet, blue box, kettle
  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.65, 12),
    new THREE.MeshStandardMaterial({ color: 0x4aa3df, transparent: true, opacity: 0.75 })
  );
  bottle.position.set(-4.2, 1.82, -8.2);
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.25, metalness: 0.3 })
  );
  helmet.position.set(-3.2, 1.88, -8.2);
  const blueBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.45, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.6 })
  );
  blueBox.position.set(-1.9, 1.72, -8.2);
  const kettle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.55, 14),
    silverMat
  );
  kettle.position.set(-0.7, 1.77, -8.2);
  roomGroup.add(bottle, helmet, blueBox, kettle);

  // Floor-to-ceiling vertical teak wooden slat divider parallel to sofa length (along Z)
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 10, 0.22), teakMat);
    slat.position.set(-4.65, 5, -0.8 + i * 0.45);
    slat.castShadow = true;
    roomGroup.add(slat);
  }

  // --- 6. Balcony End (Z = +9, X = -5 to +5) ---
  // White wall above 8ft balcony glass (Y = 8 to 10)
  addWall(10, 2.0, 0.2, 0, 9.0, 9.0, creamWallMat);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc8e8,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const balconyGlass = new THREE.Mesh(new THREE.PlaneGeometry(10, 8.0), glassMat);
  balconyGlass.position.set(0, 4.0, 8.95);
  roomGroup.add(balconyGlass);
  colliders.push(balconyGlass);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.1), silverMat);
  rail.position.set(-3.4, 3.2, 9.4);
  roomGroup.add(rail);

  const curtainMat = new THREE.MeshStandardMaterial({
    map: createCurtainTexture(),
    transparent: true,
    opacity: 0.42,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  applyOptionalTexture('curtains', curtainMat);
  const curtains = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 7.9), curtainMat);
  curtains.position.set(1.5, 3.95, 8.75);
  roomGroup.add(curtains);

  const acUnit = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.9, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.35 })
  );
  acUnit.position.set(0, 8.85, 8.65);
  roomGroup.add(acUnit);

  // --- 7. Main Furniture Layout ---
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x3b3836, roughness: 0.85 });

  const createSofa = (x, z, rotY, length) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(length, 1.15, 2.8), sofaMat);
    base.position.y = 0.575;
    const back = new THREE.Mesh(new THREE.BoxGeometry(length, 1.45, 0.55), sofaMat);
    back.position.set(0, 1.85, -1.12);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 2.8), sofaMat);
    armL.position.set(-length / 2 + 0.22, 0.8, 0);
    const armR = armL.clone();
    armR.position.x = length / 2 - 0.22;
    g.add(base, back, armL, armR);
    g.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    roomGroup.add(g);
    registerObstacle(g);
    return g;
  };

  // Right Long Sofa (X = +3.6, Z = +1.5, closer to the bed, 8ft long, facing -X) + blue water jar
  createSofa(3.6, 1.5, -Math.PI / 2, 8.0);
  const waterJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.85, 16),
    new THREE.MeshStandardMaterial({ color: 0x2b82c9, transparent: true, opacity: 0.82 })
  );
  waterJar.position.set(3.4, 1.55, -1.2);
  roomGroup.add(waterJar);

  // Filled garbage bag near the start of the big sofa (X = +3.5, Z = -3.1)
  const garbageGroup = new THREE.Group();
  garbageGroup.position.set(3.5, 0, -3.1);
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.45, metalness: 0.1 });
  const bagBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 1), bagMat);
  bagBody.scale.set(1.0, 1.15, 1.0);
  bagBody.position.y = 0.65;
  const bagKnot = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 8), bagMat);
  bagKnot.position.y = 1.38;
  garbageGroup.add(bagBody, bagKnot);
  garbageGroup.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  roomGroup.add(garbageGroup);

  // Left Opposing Sofa (X = -3.6, Z = +3.5, 6ft long, facing +X) + TV remotes
  createSofa(-3.6, 3.5, Math.PI / 2, 6.0);

  // Wall inscription on the white wall above the smaller sofa: "Buj (JKB12_12)\nsigning off"
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 768;
  signCanvas.height = 320;
  const sctx = signCanvas.getContext('2d');
  sctx.clearRect(0, 0, 768, 320);
  sctx.fillStyle = '#2c2a29';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.font = '500 78px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  sctx.fillText('Bhuj (JKb_12)', 384, 118);
  sctx.font = '300 56px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  sctx.fillStyle = '#4a4642';
  sctx.fillText('2023-2026', 384, 212);
    sctx.font = '500 78px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  sctx.fillText('Signing Off', 384, 280);

  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.5),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true, depthWrite: false })
  );
  signMesh.position.set(-4.88, 5.4, 3.5);
  signMesh.rotation.y = Math.PI / 2;
  roomGroup.add(signMesh);
  for (const rz of [3.2, 3.5]) {
    const remote = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.4 })
    );
    remote.position.set(-3.4, 1.18, rz);
    roomGroup.add(remote);
  }

  // Red-Top Wooden Daybed / Diwan (X = +1.8, Z = +7.2, 6ft x 3ft x 1.8ft)
  const daybed = new THREE.Group();
  daybed.position.set(1.8, 0, 7.2);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.1, 3.0), darkWoodMat);
  bedBase.position.y = 0.55;
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(5.85, 0.7, 2.85),
    new THREE.MeshStandardMaterial({ color: 0x8b1e24, roughness: 0.8 })
  );
  mattress.position.y = 1.45;
  daybed.add(bedBase, mattress);
  // Open laptop facing toward the player (-Z)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(2.0, 1.83, -0.5);
  laptopGroup.rotation.y = Math.PI;
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.05, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.6, roughness: 0.3 })
  );
  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.75, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x20242a, emissive: 0x3a5a78, emissiveIntensity: 0.45 })
  );
  laptopScreen.position.set(0, 0.37, -0.38);
  laptopScreen.rotation.x = -0.2;
  laptopGroup.add(laptopBase, laptopScreen);

  // Random casual clothes piled on the bed
  const clothColors = [0xc9b79c, 0x4a5d6e, 0x7a3b3b];
  const clothOffsets = [
    [-1.5, 1.9, -0.4, 0.35, 1.1, 0.18, 0.8],
    [-1.8, 1.95, 0.25, -0.4, 0.9, 0.14, 0.7],
    [-1.2, 2.02, 0.1, 0.8, 0.75, 0.12, 0.6],
  ];
  clothOffsets.forEach(([cx, cy, cz, rot, w, h, d], idx) => {
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: clothColors[idx], roughness: 0.92 })
    );
    cloth.position.set(cx, cy, cz);
    cloth.rotation.y = rot;
    daybed.add(cloth);
  });
  daybed.add(laptopGroup);
  daybed.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  roomGroup.add(daybed);
  registerObstacle(daybed);

  // Glass & Teak Teapoy / Coffee Table (smaller: 2.1ft x 1.3ft x 1.2ft tall)
  const teapoy = new THREE.Group();
  teapoy.position.set(-0.6, 0, 4.2);
  for (const sx of [-0.6, 0, 0.6]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 1.18), teakMat);
    slat.position.set(sx, 0.72, 0);
    teapoy.add(slat);
  }
  const teapoyRim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.3), teakMat);
  teapoyRim.position.y = 1.08;
  teapoy.add(teapoyRim);
  for (const lx of [-0.95, 0.95]) {
    for (const lz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), teakMat);
      leg.position.set(lx, 0.55, lz);
      teapoy.add(leg);
    }
  }
  const teapoyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ad8f0,
    transmission: 0.75,
    opacity: 0.58,
    transparent: true,
    roughness: 0.04,
    metalness: 0.15,
    ior: 1.52,
  });
  const glassTop = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 1.34), teapoyGlassMat);
  glassTop.position.y = 1.16;
  const ashtrayGroup = new THREE.Group();
  ashtrayGroup.position.set(-0.22, 1.22, 0.08);
  const ashtrayRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.08, 16),
    teapoyGlassMat
  );
  const ashtrayAsh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.9 })
  );
  ashtrayAsh.position.y = 0.03;
  const cig = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 })
  );
  cig.rotation.z = Math.PI / 2;
  cig.rotation.y = 0.5;
  cig.position.set(0.04, 0.05, 0.02);
  ashtrayGroup.add(ashtrayRim, ashtrayAsh, cig);
  const lighter = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.05, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.3 })
  );
  lighter.position.set(0.18, 1.22, -0.12);
  teapoy.add(glassTop, ashtrayGroup, lighter);
  teapoy.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  roomGroup.add(teapoy);
  registerObstacle(teapoy);

  const shared = {
    floorMat,
    ceilingMat,
    creamWallMat,
    baseboardMat,
    teakMat,
    darkWoodMat,
    silverMat,
    registerObstacle,
    colliders,
  };

  const doorSystem = createDoorSystem(furnitureBoxes);
  const { diningFan } = buildDiningAndKitchen(scene, shared);
  buildCommonPassage(scene, shared, doorSystem);
  const { bedroomFan, bounds: bedroomBounds } = buildRightBedroom(scene, shared, doorSystem);
  buildBathroom(scene, shared, doorSystem);

  scene.add(roomGroup);

  const interiorBounds = new THREE.Box3(
    new THREE.Vector3(bedroomBounds.xMin, 0, -14),
    new THREE.Vector3(5, 10, 9)
  );

  return { roomGroup, fanGroup, diningFan, bedroomFan, doorSystem, colliders, furnitureBoxes, interiorBounds };
}
