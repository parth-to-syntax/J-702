import * as THREE from 'three';

export const BEDROOM_CONFIG = {
  xMax: -20.0, // Connects to Common Passage front wall
  xMin: -34.0, // Far window wall (14 ft deep for spaciousness)
  zMin: -9.0,  // Right wall (bed & bathroom)
  zMax: 2.5,   // Left wall (11.5 ft wide)
  ceilingHeight: 9.5,
  wallThickness: 0.42,
  skirtingHeight: 0.3,

  // Bathroom doorway on X = -20.0
  bathroomDoor: {
    zCenter: -6.8,
    width: 2.5,
    height: 6.8,
  },

  // Bed
  bed: {
    xCenter: -29.2,
    width: 6.0,
    length: 6.5,
    frameHeight: 1.0,
    mattressHeight: 0.45,
  },

  // Wardrobe & AC on X = -20.0
  wardrobe: {
    zCenter: -3.2,
    width: 3.6,
    depth: 1.8,
    height: 7.0,
  },

  // 3-section window on X = -32.0
  window: {
    zCenter: -3.25,
    width: 7.5,
    height: 4.5,
    yCenter: 5.4,
  },
};

function createFloralBedsheetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Light sky-blue base
  ctx.fillStyle = '#9bb8c9';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fabric fold shading
  for (let i = 0; i < 12; i++) {
    const grad = ctx.createLinearGradient(0, i * 42, 512, i * 42 + 24);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.5, 'rgba(30,45,55,0.08)');
    grad.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, i * 42, 512, 42);
  }

  // Muted dark-yellow / mustard floral & leaf motifs
  const drawFlower = (cx, cy, r) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(184, 148, 72, 0.85)';
    for (let p = 0; p < 5; p++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(r * 0.55, 0, r * 0.45, r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(122, 95, 42, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  for (let y = 24; y < 512; y += 56) {
    for (let x = 24; x < 512; x += 56) {
      const ox = x + ((y * 7) % 19) - 9;
      const oy = y + ((x * 5) % 17) - 8;
      drawFlower(ox, oy, 11);
      ctx.fillStyle = 'rgba(110, 128, 92, 0.55)';
      ctx.beginPath();
      ctx.ellipse(ox + 14, oy + 8, 6, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the Right-Side Bedroom connected to the Common Passage at X = -20.0, Z = 0.2.
 */
export function buildRightBedroom(scene, shared, doorSystem) {
  const { floorMat, ceilingMat, creamWallMat, darkWoodMat, silverMat, registerObstacle, colliders } = shared;
  const cfg = BEDROOM_CONFIG;
  const wX = cfg.xMax - cfg.xMin; // 12.0
  const wZ = cfg.zMax - cfg.zMin; // 10.5
  const xCenter = (cfg.xMin + cfg.xMax) / 2; // -26.0
  const zCenter = (cfg.zMin + cfg.zMax) / 2; // -3.25
  const h = cfg.ceilingHeight;
  const wt = cfg.wallThickness;

  const group = new THREE.Group();
  group.name = 'RightBedroom';

  // --- 1. Floor & Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wX, wZ), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(xCenter, 0, zCenter);
  floor.receiveShadow = true;
  group.add(floor);
  colliders.push(floor);

  const whiteCeilingMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x242424,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(wX, wZ), whiteCeilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(xCenter, h, zCenter);
  group.add(ceiling);
  colliders.push(ceiling);

  // Warm bedroom ceiling light
  const roomLight = new THREE.PointLight(0xfff1dc, 1.25, 22, 1.3);
  roomLight.position.set(xCenter, h - 0.6, zCenter);
  group.add(roomLight);

  const addWall = (w, height, d, x, y, z, mat = creamWallMat, blocksPlayer = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    if (blocksPlayer) registerObstacle(mesh);
    else colliders.push(mesh);
    return mesh;
  };

  // --- 2. Perimeter Walls ---
  // Left wall (Z = +2.0)
  addWall(wX, h, wt, xCenter, h / 2, cfg.zMax);
  // Right wall (Z = -8.5)
  addWall(wX, h, wt, xCenter, h / 2, cfg.zMin);

  // Back wall (X = -20.0): only the north segment with the Bathroom doorway (Z = -8.05..-5.55)
  // (Z = -2.5..+2.0 is already built by Common Passage)
  addWall(wt, h, 0.45, cfg.xMax, h / 2, -8.275); // Z = -8.5 to -8.05
  addWall(wt, h - cfg.bathroomDoor.height, cfg.bathroomDoor.width, cfg.xMax, cfg.bathroomDoor.height + (h - cfg.bathroomDoor.height) / 2, cfg.bathroomDoor.zCenter, creamWallMat, false);
  addWall(wt, h, 3.05, cfg.xMax, h / 2, -4.025); // Z = -5.55 to -2.5

  // Far Window Wall (X = -32.0) with 3-section window opening
  const win = cfg.window;
  const winBottom = win.yCenter - win.height / 2;
  const winTop = win.yCenter + win.height / 2;
  addWall(wt, winBottom, wZ, cfg.xMin, winBottom / 2, zCenter); // Below window
  addWall(wt, h - winTop, wZ, cfg.xMin, winTop + (h - winTop) / 2, zCenter); // Above window
  addWall(wt, win.height, 1.5, cfg.xMin, win.yCenter, -7.75); // Right pier
  addWall(wt, win.height, 1.5, cfg.xMin, win.yCenter, 1.25);  // Left pier

  // Dark aluminium 3-section window frame & roller blinds
  const aluMat = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.4, metalness: 0.6 });
  const blindMat = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.85, side: THREE.DoubleSide });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xd8eef8, transparent: true, opacity: 0.22, roughness: 0.08 });

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(win.width, win.height), glassMat);
  glass.rotation.y = Math.PI / 2;
  glass.position.set(cfg.xMin, win.yCenter, win.zCenter);
  group.add(glass);

  // Mullions & 3 roller blinds
  for (let i = 0; i <= 3; i++) {
    const mz = win.zCenter - win.width / 2 + (i * win.width) / 3;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, win.height, 0.1), aluMat);
    mullion.position.set(cfg.xMin, win.yCenter, mz);
    group.add(mullion);
  }
  const blindDrops = [2.4, 3.6, 3.8]; // Staggered like Room_entrance.jpeg
  for (let i = 0; i < 3; i++) {
    const bz = win.zCenter - win.width / 3 + i * (win.width / 3);
    const drop = blindDrops[i];
    const blind = new THREE.Mesh(new THREE.PlaneGeometry(win.width / 3 - 0.12, drop), blindMat);
    blind.rotation.y = Math.PI / 2;
    blind.position.set(cfg.xMin + 0.15, winTop - drop / 2, bz);
    group.add(blind);
  }

  // Realistic residential outside view behind window (X < -34.0)
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshBasicMaterial({ color: 0xcfe4f5 })
  );
  skyPlane.rotation.y = Math.PI / 2;
  skyPlane.position.set(cfg.xMin - 10, 5.5, zCenter);
  group.add(skyPlane);

  const bldgMat = new THREE.MeshStandardMaterial({ color: 0xd9d4ca, roughness: 0.8 });
  for (const [bx, bz, bw, bh] of [[-40, -6, 3.5, 9], [-42, -1, 4, 11], [-39, 3, 3, 7.5]]) {
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(3, bh, bw), bldgMat);
    bldg.position.set(bx, bh / 2 - 2, bz);
    group.add(bldg);
  }

  // --- 3. Brown Wooden Skirting ---
  const addSkirt = (w, d, x, z) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, cfg.skirtingHeight, d), darkWoodMat);
    s.position.set(x, cfg.skirtingHeight / 2, z);
    group.add(s);
  };
  addSkirt(wX, 0.06, xCenter, cfg.zMax - wt / 2 - 0.03);
  addSkirt(wX, 0.06, xCenter, cfg.zMin + wt / 2 + 0.03);
  addSkirt(0.06, wZ, cfg.xMin + wt / 2 + 0.03, zCenter);

  // --- 4. Bed, Floral Bedsheet, 2 Pillows & 2 Bedside Tables ---
  const bed = cfg.bed;
  const bedGroup = new THREE.Group();
  bedGroup.position.set(bed.xCenter, 0, cfg.zMin + wt / 2 + bed.length / 2 + 0.15);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(bed.width + 0.3, bed.frameHeight, bed.length + 0.3), darkWoodMat);
  frame.position.y = bed.frameHeight / 2;
  frame.castShadow = true;
  frame.receiveShadow = true;
  bedGroup.add(frame);

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(bed.width + 0.3, 2.8, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.8 })
  );
  headboard.position.set(0, 1.4, -bed.length / 2 - 0.05);
  bedGroup.add(headboard);

  const sheetMat = new THREE.MeshStandardMaterial({ map: createFloralBedsheetTexture(), roughness: 0.78 });
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bed.width, bed.mattressHeight, bed.length), sheetMat);
  mattress.position.y = bed.frameHeight + bed.mattressHeight / 2;
  mattress.castShadow = true;
  bedGroup.add(mattress);

  // Two pillows side-by-side
  for (const px of [-1.4, 1.4]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 1.2), sheetMat);
    pillow.position.set(px, bed.frameHeight + bed.mattressHeight + 0.16, -bed.length / 2 + 0.9);
    pillow.castShadow = true;
    bedGroup.add(pillow);
  }
  group.add(bedGroup);
  registerObstacle(bedGroup);

  // Two dark-brown bedside tables
  for (const tx of [bed.xCenter - 4.1, bed.xCenter + 4.1]) {
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.5), darkWoodMat);
    table.position.set(tx, 0.75, cfg.zMin + wt / 2 + 0.85);
    table.castShadow = true;
    table.receiveShadow = true;
    group.add(table);
    registerObstacle(table);
  }

  // Realistic black college backpack with yellow zipper accents beside the bed
  const pack = new THREE.Group();
  pack.position.set(bed.xCenter - 4.1, 1.5, cfg.zMin + wt / 2 + 0.85);
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.88 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xd4a82a, roughness: 0.45 });
  const mainComp = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.52, 6, 12), bagMat);
  mainComp.scale.set(1.15, 1.0, 0.72);
  mainComp.position.y = 0.48;
  const frontPocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.28, 6, 10), bagMat);
  frontPocket.scale.set(1.1, 1.0, 0.55);
  frontPocket.position.set(0, 0.34, 0.24);
  const zipLine = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.04), yellowMat);
  zipLine.position.set(0, 0.52, 0.35);
  for (const sx of [-0.18, 0.18]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.75, 0.06), bagMat);
    strap.position.set(sx, 0.48, -0.24);
    const sidePocket = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 8), bagMat);
    sidePocket.position.set(sx * 2.1, 0.28, 0);
    pack.add(strap, sidePocket);
  }
  pack.add(mainComp, frontPocket, zipLine);
  group.add(pack);

  // --- 5. Wardrobe & Split AC Above ---
  const ward = cfg.wardrobe;
  const wardGroup = new THREE.Group();
  wardGroup.position.set(cfg.xMax - wt / 2 - ward.depth / 2, 0, ward.zCenter);

  const wardBody = new THREE.Mesh(new THREE.BoxGeometry(ward.depth, ward.height, ward.width), darkWoodMat);
  wardBody.position.y = ward.height / 2;
  wardBody.castShadow = true;
  wardGroup.add(wardBody);

  const frostedMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f5, roughness: 0.35 });
  for (const dz of [-ward.width / 4, ward.width / 4]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, ward.height - 0.5, ward.width / 2 - 0.28), frostedMat);
    panel.position.set(-ward.depth / 2 - 0.02, ward.height / 2, dz);
    wardGroup.add(panel);
  }
  group.add(wardGroup);
  registerObstacle(wardGroup);

  // Split AC directly above wardrobe
  const ac = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.95, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.35 })
  );
  ac.position.set(cfg.xMax - wt / 2 - 0.35, 8.1, ward.zCenter);
  group.add(ac);

  // --- 6. White Ceiling Fan ---
  const bedroomFan = new THREE.Group();
  bedroomFan.position.set(xCenter, h - 0.75, zCenter);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.4, metalness: 0.2 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10), fanMat);
  rod.position.y = 0.375;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), fanMat);
  bedroomFan.add(rod, hub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 1.7), fanMat);
    const a = (i * Math.PI * 2) / 3;
    blade.position.set(Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95);
    blade.rotation.y = a;
    bedroomFan.add(blade);
  }
  group.add(bedroomFan);

  // --- 7. Bathroom Door (Interactive) + Doormat ---
  const bDoor = cfg.bathroomDoor;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.55 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.5 });

  const bDoorGroup = new THREE.Group();
  bDoorGroup.position.set(cfg.xMax, 0, bDoor.zCenter);
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, -bDoor.width / 2);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.12, bDoor.height, bDoor.width), panelMat);
  panel.position.set(0, bDoor.height / 2, bDoor.width / 2);
  panel.castShadow = true;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), silverMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 3.2, bDoor.width - 0.25);

  // 3 chrome clothes/towel hooks + hanging towel on inside-facing surface (+X) of bathroom door
  for (const hz of [bDoor.width * 0.3, bDoor.width * 0.5, bDoor.width * 0.7]) {
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), silverMat);
    hook.rotation.z = Math.PI / 2;
    hook.position.set(0.11, 5.2, hz);
    pivot.add(hook);
  }
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.1, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x4b7496, roughness: 0.9 })
  );
  towel.position.set(0.14, 4.65, bDoor.width * 0.5);
  pivot.add(panel, handle, towel);
  bDoorGroup.add(pivot);
  group.add(bDoorGroup);

  if (doorSystem) {
    doorSystem.registerDoor({
      pivot,
      panel,
      worldPos: new THREE.Vector3(cfg.xMax, 0, bDoor.zCenter),
      closedAngle: 0,
      openAngle: Math.PI * 0.48,
      label: 'Bathroom Door',
    });
  }

  // Doormat in front of bathroom door
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.04, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x2a323d, roughness: 0.95 })
  );
  mat.position.set(cfg.xMax - 1.0, 0.02, bDoor.zCenter);
  group.add(mat);

  // --- 8. Switchboards & Wall Lights ---
  const switchMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.4 });
  for (const [sx, sy, sz] of [
    [bed.xCenter + 3.6, 2.8, cfg.zMin + wt / 2 + 0.03],
    [-29.5, 3.0, cfg.zMax - wt / 2 - 0.03],
  ]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.05), switchMat);
    sw.position.set(sx, sy, sz);
    group.add(sw);
  }

  scene.add(group);
  return { group, bedroomFan, bounds: { xMin: cfg.xMin, xMax: cfg.xMax, zMin: cfg.zMin, zMax: cfg.zMax } };
}
