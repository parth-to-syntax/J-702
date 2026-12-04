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
  // Left Dining + Kitchen Wall (X = -14, Z = -14 to +2)
  addWall(0.2, 10, 16, -14, 5, -6, creamWallMat);
  // Back Kitchen + Storage Wall (Z = -14, X = -14 to 0)
  addWall(14, 10, 0.2, -7, 5, -14, creamWallMat);

  // Baseboards
  const addBB = (w, d, x, z) => {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), baseboardMat);
    bb.position.set(x, 0.175, z);
    group.add(bb);
  };
  addBB(9, 0.08, -9.5, 1.88);
  addBB(0.08, 16, -13.88, -6);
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

  // Chandelier over dining table (X = -9.5, Y = 8.3, Z = -1.5)
  const chandelier = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.45, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0xffe4b5, emissive: 0xffd28a, emissiveIntensity: 0.7 })
  );
  chandelier.position.set(-9.5, 8.3, -1.5);
  group.add(chandelier);

  // Tube light on left dining wall
  const diningTube = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.14, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5e4, emissiveIntensity: 0.9 })
  );
  diningTube.position.set(-13.86, 7.8, -3.5);
  group.add(diningTube);

  // Left Dining Wall: Door (3ft x 6.5ft) with black screen + 2 paintings + Wi-Fi router
  const blackDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 6.5, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x121315, roughness: 0.5 })
  );
  blackDoor.position.set(-13.88, 3.25, -0.2);
  group.add(blackDoor);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });
  const artMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.7 });
  for (const pz of [-5.2, -3.0]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.5), frameMat);
    frame.position.set(-13.88, 5.6, pz);
    const art = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.75, 1.25), artMat);
    art.position.set(-13.84, 5.6, pz);
    group.add(frame, art);
  }

  // Wi-Fi Router on left dining wall
  const router = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.18, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x1f2226, roughness: 0.4 })
  );
  router.position.set(-13.82, 6.4, -7.0);
  group.add(router);

  // 6ft Wooden Dining Table (X = -9.5, Z = -1.5) + 4 Chairs (2x2) with blue cushions
  const diningTable = new THREE.Group();
  diningTable.position.set(-9.5, 0, -1.5);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 6.0), teakMat);
  tableTop.position.y = 2.45;
  diningTable.add(tableTop);
  for (const lx of [-1.3, 1.3]) {
    for (const lz of [-2.6, 2.6]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), teakMat);
      leg.position.set(lx, 1.2, lz);
      diningTable.add(leg);
    }
  }
  const blueCushionMat = new THREE.MeshStandardMaterial({ color: 0x2c5282, roughness: 0.8 });
  for (const cx of [-1.8, 1.8]) {
    for (const cz of [-1.4, 1.4]) {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 1.3), blueCushionMat);
      seat.position.y = 1.45;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 1.3), teakMat);
      back.position.set(cx > 0 ? 0.58 : -0.58, 2.25, 0);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.35, 1.2), teakMat);
      base.position.y = 0.68;
      chair.add(base, seat, back);
      diningTable.add(chair);
    }
  }
  diningTable.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  group.add(diningTable);
  registerObstacle(diningTable);

  // 6 Vertical Teak Louvers (8ft tall) separating dining table from kitchen passage
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 8.0, 0.22), teakMat);
    slat.position.set(-6.2, 4.0, -4.5 + i * 0.55);
    slat.castShadow = true;
    group.add(slat);
  }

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
  // Kitchen Platform (Y = 2.7ft) along back wall Z = -13.0
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.3, metalness: 0.2 });
  const kCounter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.7, 2.0), teakMat);
  kCounter.position.set(-9.6, 1.35, -12.9);
  const kTop = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.12, 2.1), graniteMat);
  kTop.position.set(-9.6, 2.72, -12.9);
  group.add(kCounter, kTop);
  registerObstacle(kCounter);

  // Overhead kitchen cabinets & containers (Y = 6.2..8.6)
  const kUpper = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.4, 1.3), teakMat);
  kUpper.position.set(-9.6, 7.4, -13.25);
  group.add(kUpper);

  // Kitchen Window on back wall (Z = -13.88, X = -9.5, Y = 4.6)
  const kWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xcde6f5, emissive: 0xffe8c4, emissiveIntensity: 0.35 })
  );
  kWindow.position.set(-9.5, 4.6, -13.88);
  group.add(kWindow);

  // Kitchen Door on left wall (X = -13.88, Z = -11.5)
  const kDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.5, 2.8), darkWoodMat);
  kDoor.position.set(-13.88, 3.25, -11.5);
  group.add(kDoor);

  // Opposite 4ft Wooden Architecture Cabinet with Water Filter & Utensils (X = -5.6, Z = -10.5)
  const kSideCab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.0, 2.8), teakMat);
  kSideCab.position.set(-5.7, 2.0, -10.2);
  group.add(kSideCab);
  registerObstacle(kSideCab);

  const waterFilter = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.3, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.3 })
  );
  waterFilter.position.set(-5.7, 4.65, -10.8);
  const utensilPot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.5, 14), silverMat);
  utensilPot.position.set(-5.7, 4.25, -9.5);
  group.add(waterFilter, utensilPot);

  scene.add(group);
  return { diningFan };
}
