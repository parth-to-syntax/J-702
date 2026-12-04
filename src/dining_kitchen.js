import * as THREE from 'three';

/**
 * Builds the Dining Hall (X: -14..-5, Z: -9..+2),
 * Kitchen (X: -14..-5, Z: -14..-9),
 * and Storage Room (X: -5..0, Z: -14..-9),
 * seamlessly connected to the Living Room's open left wall (X = -5, Z = -9..+1.8).
 */
export function buildDiningAndKitchen(scene, shared) {
  const { floorMat, ceilingMat, creamWallMat, baseboardMat, teakMat, darkWoodMat, silverMat, registerObstacle, colliders } =
    shared;

  const group = new THREE.Group();
  group.name = 'DiningAndKitchen';

  // --- 1. Floor & Ceiling for Dining (9x11), Kitchen (9x5), Storage (5x5) ---
  const addPlane = (w, d, x, y, z, rotX, mat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = rotX;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    group.add(m);
    colliders.push(m);
  };

  // Dining + Kitchen combined floor & ceiling: X [-14, -5] (9ft), Z [-14, +2] (16ft)
  addPlane(9, 16, -9.5, 0, -6, -Math.PI / 2, floorMat);
  addPlane(9, 16, -9.5, 10, -6, Math.PI / 2, ceilingMat);

  // Storage room floor & ceiling: X [-5, 0] (5ft), Z [-14, -9] (5ft)
  addPlane(5, 5, -2.5, 0, -11.5, -Math.PI / 2, floorMat);
  addPlane(5, 5, -2.5, 10, -11.5, Math.PI / 2, ceilingMat);

  const addWall = (w, h, d, x, y, z, mat = creamWallMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    registerObstacle(mesh);
    return mesh;
  };

  // --- 2. Perimeter Walls ---
  // Back Dining Wall (Z = +2, X = -14 to -5)
  addWall(9, 10, 0.2, -9.5, 5, 2, creamWallMat);
  // Left Dining + Kitchen Wall (X = -14, Z = -14 to +2) with archway opening at Z = -1.7..+1.3 (Y = 0..7.2)
  addWall(0.2, 10, 12.3, -14, 5, -7.85, creamWallMat);
  addWall(0.2, 10, 0.7, -14, 5, 1.65, creamWallMat);
  // Archway lintel (Y = 7.2..10): add to colliders for camera, NOT furnitureBoxes so player can walk under
  const archLintel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 3.0), creamWallMat);
  archLintel.position.set(-14, 8.6, -0.2);
  archLintel.receiveShadow = true;
  archLintel.castShadow = true;
  group.add(archLintel);
  colliders.push(archLintel);
  // Back Kitchen + Storage Wall (Z = -14, X = -14 to 0)
  addWall(14, 10, 0.2, -7, 5, -14, creamWallMat);

  // Baseboards
  const addBB = (w, d, x, z) => {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), baseboardMat);
    bb.position.set(x, 0.175, z);
    group.add(bb);
  };
  addBB(9, 0.08, -9.5, 1.88);
  addBB(0.08, 12.3, -13.88, -7.85);
  addBB(0.08, 0.7, -13.88, 1.65);
  addBB(14, 0.08, -7, -13.88);

  // --- 3. Dining Hall Fixtures & Furniture ---
  // Dining Ceiling Fan (X = -9.5, Y = 9.2, Z = -3.5)
  const diningFan = new THREE.Group();
  diningFan.position.set(-9.5, 9.2, -3.5);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.4, metalness: 0.2 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12), fanMat);
  rod.position.y = 0.4;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), fanMat);
  diningFan.add(rod, hub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 1.75), fanMat);
    const a = (i * Math.PI * 2) / 3;
    blade.position.set(Math.sin(a) * 1.0, 0, Math.cos(a) * 1.0);
    blade.rotation.y = a;
    diningFan.add(blade);
  }
  group.add(diningFan);

  // Glass & Crystal Chandelier with hanging strings above the white-top platform (X = -9.35, Z = -6.0)
  const chandelierGroup = new THREE.Group();
  chandelierGroup.position.set(-9.35, 9.8, -6.0);
  const chanPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 16), silverMat);
  chandelierGroup.add(chanPlate);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f7ff,
    transmission: 0.85,
    opacity: 0.75,
    transparent: true,
    roughness: 0.05,
    emissive: 0xfff0cc,
    emissiveIntensity: 0.25,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6;
    const r = i % 2 === 0 ? 0.42 : 0.22;
    const len = i % 2 === 0 ? 1.5 : 2.1;
    const sx = Math.cos(angle) * r;
    const sz = Math.sin(angle) * r;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 6), silverMat);
    string.position.set(sx, -len / 2, sz);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), crystalMat);
    crystal.scale.set(0.8, 1.5, 0.8);
    crystal.position.set(sx, -len - 0.12, sz);
    chandelierGroup.add(string, crystal);
  }
  group.add(chandelierGroup);

  // Tube light on the left wall when entering from living room (Z = +1.86)
  const diningTube = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.14, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e4, emissiveIntensity: 0.9 })
  );
  diningTube.position.set(-9.5, 7.8, 1.86);
  group.add(diningTube);

  // Left Dining Wall: 2 paintings + Wi-Fi router (archway at Z = -0.2 leads to Common Passage)

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });
  const artMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.7 });
  for (const pz of [-5.2, -3.0]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.5), frameMat);
    frame.position.set(-13.88, 5.6, pz);
    const art = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.75, 1.25), artMat);
    art.position.set(-13.84, 5.6, pz);
    group.add(frame, art);
  }

  // Wi-Fi Router above top-right of the right painting
  const router = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.18, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x1f2226, roughness: 0.4 })
  );
  router.position.set(-13.82, 6.8, -1.8);
  group.add(router);

  // Dining Table (wider & longer: 2.9ft x 4.6ft) clear of doorway (Z = -0.2), at X = -11.4, Z = -3.4
  // 1 bench on wall side (-X), 2 chairs on living room side (+X)
  const diningTable = new THREE.Group();
  diningTable.position.set(-11.4, 0, -3.4);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 4.6), teakMat);
  tableTop.position.y = 2.45;
  diningTable.add(tableTop);
  for (const lx of [-1.0, 1.0]) {
    for (const lz of [-1.8, 1.8]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), teakMat);
      leg.position.set(lx, 1.2, lz);
      diningTable.add(leg);
    }
  }
  const blueCushionMat = new THREE.MeshStandardMaterial({ color: 0x2c5282, roughness: 0.8 });
  // Bench on wall side (-X)
  const benchBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.3, 3.8), teakMat);
  benchBase.position.set(-1.6, 0.65, 0);
  const benchCushion = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 3.8), blueCushionMat);
  benchCushion.position.set(-1.6, 1.39, 0);
  diningTable.add(benchBase, benchCushion);

  // 2 Chairs on living room side (+X)
  for (const cz of [-1.0, 1.0]) {
    const chair = new THREE.Group();
    chair.position.set(1.55, 0, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.35, 1.0), teakMat);
    base.position.y = 0.68;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 1.05), blueCushionMat);
    seat.position.y = 1.45;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.05), teakMat);
    back.position.set(0.48, 2.2, 0);
    chair.add(base, seat, back);
    diningTable.add(chair);
  }
  diningTable.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  group.add(diningTable);
  registerObstacle(diningTable);

  // Perpendicular Wooden Architecture attached to left wall (X = -14 to -7.7 at Z = -6.0)
  // 6 vertical louvers (8ft tall) + 3.5ft half-height (4ft tall) cabinet with white platform & 3x2 drawers
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 8.0, 0.14), teakMat);
    slat.position.set(-13.7 + i * 0.52, 4.0, -6.0);
    slat.castShadow = true;
    group.add(slat);
  }
  const linedPanel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.0, 0.4), teakMat);
  linedPanel.position.set(-9.35, 2.0, -6.0);
  linedPanel.castShadow = true;
  const panelTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.12, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.4 })
  );
  panelTop.position.set(-9.35, 4.02, -6.0);
  group.add(linedPanel, panelTop);
  // 3x2 drawer separations on the cabinet
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 2; row++) {
      const drawerFace = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 1.65, 0.04),
        darkWoodMat
      );
      drawerFace.position.set(-10.45 + col * 1.1, 1.05 + row * 1.8, -5.79);
      group.add(drawerFace);
    }
  }
  registerObstacle(linedPanel);

  // Compact Fridge behind the 6 poles (X = -12.6, Z = -7.4)
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 3.2, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xd0d5da, roughness: 0.35, metalness: 0.35 })
  );
  fridge.position.set(-12.6, 1.6, -7.4);
  fridge.castShadow = true;
  fridge.receiveShadow = true;
  group.add(fridge);
  registerObstacle(fridge);

  // Platform-height white-top cabinet with 3x2 drawers flush/combined behind the wooden architecture (Z = -6.8, no gap)
  const fridgeSideCab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.7, 1.6), teakMat);
  fridgeSideCab.position.set(-9.35, 1.35, -6.8);
  const fridgeSideTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.12, 1.65),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.4 })
  );
  fridgeSideTop.position.set(-9.35, 2.72, -6.8);
  group.add(fridgeSideCab, fridgeSideTop);
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 2; row++) {
      const dFace = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.1, 0.04), darkWoodMat);
      dFace.position.set(-10.45 + col * 1.1, 0.72 + row * 1.22, -7.62);
      group.add(dFace);
    }
  }
  // Containers on top of the 3x2 drawer platform
  const contColors = [0xd97706, 0xe5e7eb, 0x2563eb];
  [-10.3, -9.35, -8.4].forEach((cx, idx) => {
    const cont = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.48, 12),
      new THREE.MeshStandardMaterial({ color: contColors[idx], roughness: 0.4 })
    );
    cont.position.set(cx, 3.02, -6.8);
    group.add(cont);
  });
  registerObstacle(fridgeSideCab);

  // --- 4. Storage Room (X: -5..0, Z: -14..-9) ---
  // Partition wall between Storage & Kitchen (X = -5, Z = -14 to -11.8, leaving doorway Z = -11.8..-9)
  addWall(0.2, 10, 2.2, -5, 5, -12.9, creamWallMat);
  // 3 drawers below (Y = 0..2.6) & 3 drawers above (Y = 6.2..8.2)
  const storageLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 1.4), teakMat);
  storageLower.position.set(-2.5, 1.3, -13.2);
  const storageUpper = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 1.2), teakMat);
  storageUpper.position.set(-2.5, 7.2, -13.3);
  group.add(storageLower, storageUpper);
  registerObstacle(storageLower);

  // Old washing machine inside storage room
  const washer = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 2.7, 2.0),
    new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.45 })
  );
  washer.position.set(-1.3, 1.35, -10.8);
  const washerDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.1, 16),
    new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.3 })
  );
  washerDrum.rotation.z = Math.PI / 2;
  washerDrum.position.set(-2.32, 1.35, -10.8);
  group.add(washer, washerDrum);
  registerObstacle(washer);

  // --- 5. Kitchen (X: -14..-5, Z: -14..-9) ---
  // Kitchen Platform (Y = 2.7ft) with glossy black tiles & 6 drawer separations
  const blackTileMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.22, metalness: 0.25 });
  const kCounter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.7, 2.0), teakMat);
  kCounter.position.set(-9.6, 1.35, -12.9);
  const kTop = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.14, 2.1), blackTileMat);
  kTop.position.set(-9.6, 2.72, -12.9);
  const kBacksplash = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.8, 0.1), blackTileMat);
  kBacksplash.position.set(-9.6, 3.65, -13.85);
  group.add(kCounter, kTop, kBacksplash);
  for (let d = 0; d < 6; d++) {
    const kDrawer = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.2, 0.05), darkWoodMat);
    kDrawer.position.set(-12.95 + d * 1.34, 1.3, -11.88);
    group.add(kDrawer);
  }
  registerObstacle(kCounter);

  // Recessed Sink ~2ft from the left on the platform (X = -11.8)
  const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.2), silverMat);
  sinkRim.position.set(-11.8, 2.78, -12.9);
  const sinkHole = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.09, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.5 })
  );
  sinkHole.position.set(-11.8, 2.79, -12.9);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8), silverMat);
  faucet.position.set(-11.8, 3.08, -13.4);
  group.add(sinkRim, sinkHole, faucet);

  // Wall-mounted Black & White Water Filter on perpendicular left wall (X = -14, Y = 5.4, Z = -12.6)
  const waterFilterBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 1.4, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.3 })
  );
  waterFilterBody.position.set(-13.6, 5.4, -12.6);
  const waterFilterPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.9, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.3 })
  );
  waterFilterPanel.position.set(-13.28, 5.45, -12.6);
  const utensilPot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.52, 14), silverMat);
  utensilPot.position.set(-12.6, 3.05, -12.9);
  group.add(waterFilterBody, waterFilterPanel, utensilPot);

  // Right of sink: Distinguishable stainless-steel 2-burner Stove
  const stoveBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.18, 1.35),
    new THREE.MeshStandardMaterial({ color: 0xd2d6dc, roughness: 0.25, metalness: 0.7 })
  );
  stoveBody.position.set(-9.6, 2.86, -12.9);
  group.add(stoveBody);
  for (const bx of [-10.05, -9.15]) {
    const burner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.5 })
    );
    burner.position.set(bx, 2.97, -12.9);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.025, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff4500, emissiveIntensity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(bx, 3.0, -12.9);
    group.add(burner, ring);
  }

  // 3 White Glasses & Bright Bottle on the dining table
  const whiteGlassMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.25 });
  for (const gz of [-4.0, -3.45, -2.9]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.28, 12), whiteGlassMat);
    cup.position.set(-11.15, 2.67, gz);
    group.add(cup);
  }
  const diningBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.72, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.2, roughness: 0.2 })
  );
  diningBottle.position.set(-11.55, 2.89, -3.45);
  group.add(diningBottle);

  // Right side of platform: Mixer/Blender + Protein Powder Box + Water Filter
  const mixerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.3 })
  );
  mixerBase.position.set(-7.6, 2.95, -12.9);
  const mixerJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9edf7, transparent: true, opacity: 0.65 })
  );
  mixerJar.position.set(-7.6, 3.4, -12.9);
  const proteinBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.72, 14),
    new THREE.MeshStandardMaterial({ color: 0x1f2429, roughness: 0.4 })
  );
  proteinBox.position.set(-6.8, 3.14, -12.9);
  group.add(mixerBase, mixerJar, proteinBox);

  // Smaller 4.2ft x 2.6ft Kitchen Window (1ft above platform) + roll-up blind container at top
  const kWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xcde6f5, emissive: 0xffe8c4, emissiveIntensity: 0.35 })
  );
  kWindow.position.set(-9.6, 5.0, -13.78);
  const kWindowMullion = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.1), darkWoodMat);
  kWindowMullion.position.set(-9.6, 5.0, -13.76);
  const rollUpBlind = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 4.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8ccb8, roughness: 0.7 })
  );
  rollUpBlind.rotation.z = Math.PI / 2;
  rollUpBlind.position.set(-9.6, 6.45, -13.74);
  group.add(kWindow, kWindowMullion, rollUpBlind);

  // Kitchen Door on left wall (X = -13.88, Z = -10.3, clear of platform)
  const kDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.5, 2.6), darkWoodMat);
  kDoor.position.set(-13.88, 3.25, -10.3);
  group.add(kDoor);

  scene.add(group);
  return { diningFan };
}
