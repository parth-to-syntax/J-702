import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

export const BATHROOM_CONFIG = {
  xMin: -20.0,
  xMax: -13.0, // 7.0 ft deep (modestly expanded)
  zMin: -11.8,
  zMax: -3.5,  // 8.3 ft wide
  ceilingHeight: 9.5,
  wallThickness: 0.35,
};

/**
 * Builds the Attached Bathroom connected to the Right-Side Bedroom at X = -20.0, Z = -6.8.
 */
export function buildBathroom(scene, shared, doorSystem = null) {
  const { registerObstacle, colliders } = shared;
  const cfg = BATHROOM_CONFIG;
  const wX = cfg.xMax - cfg.xMin; // 7.0
  const wZ = cfg.zMax - cfg.zMin; // 8.3
  const xCenter = (cfg.xMin + cfg.xMax) / 2; // -16.5
  const zCenter = (cfg.zMin + cfg.zMax) / 2; // -7.65
  const h = cfg.ceilingHeight;
  const wt = cfg.wallThickness;

  const group = new THREE.Group();
  group.name = 'AttachedBathroom';

  const darkFloorMat = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.65 });
  const beigeTileMat = new THREE.MeshStandardMaterial({ color: 0xf2ece1, roughness: 0.45, side: THREE.DoubleSide });
  const whiteShowerTileMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.42, side: THREE.DoubleSide });
  const whiteCeilingMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x282828,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const whiteCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf8f8f6, roughness: 0.25 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6e6862, roughness: 0.45 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e6ea, metalness: 0.88, roughness: 0.18 });
  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe8ec,
    transparent: true,
    opacity: 0.36,
    roughness: 0.25,
    side: THREE.DoubleSide,
  });
  const blueWindowMat = new THREE.MeshBasicMaterial({
    color: 0x7ec0ee,
    transparent: true,
    opacity: 0.88,
  });

  // --- 1. Floor & White Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wX, wZ), darkFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(xCenter, 0.005, zCenter);
  floor.receiveShadow = true;
  group.add(floor);
  colliders.push(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(wX, wZ), whiteCeilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(xCenter, h, zCenter);
  group.add(ceiling);
  colliders.push(ceiling);

  // Improved dual residential bathroom lighting
  const bathLight = new THREE.PointLight(0xfff8ec, 1.75, 18, 1.2);
  bathLight.position.set(xCenter, h - 0.5, zCenter);
  const sinkLight = new THREE.PointLight(0xfffaf0, 1.15, 14, 1.3);
  sinkLight.position.set(xCenter, 7.8, -5.0);
  group.add(bathLight, sinkLight);

  const addWall = (w, height, d, x, y, z, mat = beigeTileMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    group.add(mesh);
    registerObstacle(mesh);
    return mesh;
  };

  // Perimeter walls (shower walls are now WHITE)
  addWall(wt, h, 4.7, cfg.xMax, h / 2, -5.85, beigeTileMat); // Z = -8.2 to -3.5
  addWall(wt, h, 3.6, cfg.xMax, h / 2, -10.0, whiteShowerTileMat); // Z = -11.8 to -8.2
  addWall(wX, h, wt, xCenter, h / 2, cfg.zMin, whiteShowerTileMat);
  addWall(wX, h, wt, xCenter, h / 2, cfg.zMax, beigeTileMat);

  // --- 2. Toilet (Fully inside bathroom, zero wall intersection) ---
  const toilet = new THREE.Group();
  toilet.position.set(cfg.xMax - 1.6, 0, -6.4);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 1.2, 14), whiteCeramicMat);
  pedestal.position.set(-0.2, 0.6, 0);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 0.35, 16), whiteCeramicMat);
  bowl.position.set(-0.25, 1.25, 0);
  const cistern = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 1.1), whiteCeramicMat);
  cistern.position.set(0.45, 1.85, 0);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.95), whiteCeramicMat);
  lid.position.set(0.15, 1.85, 0);
  const flushPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.65), chromeMat);
  flushPlate.position.set(0.72, 3.2, 0);
  toilet.add(pedestal, bowl, cistern, lid, flushPlate);
  group.add(toilet);
  registerObstacle(toilet);

  // --- 3. Sink, Full-Span Countertop, Stable Reflector Mirror & Accessories ---
  const counterLen = wX - wt;
  const counterZ = cfg.zMax - wt / 2 - 0.8;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(counterLen, 0.2, 1.6), stoneMat);
  counter.position.set(xCenter, 2.7, counterZ);
  group.add(counter);
  registerObstacle(counter);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.5, 0.25, 18), whiteCeramicMat);
  basin.scale.set(1.2, 1, 0.9);
  basin.position.set(-17.8, 2.72, counterZ);
  group.add(basin);

  const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 12), chromeMat);
  tapBase.position.set(-17.8, 3.01, counterZ + 0.52);
  const tapSpout = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.36), chromeMat);
  tapSpout.position.set(-17.8, 3.18, counterZ + 0.36);
  const tapLever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.08), chromeMat);
  tapLever.position.set(-17.8, 3.24, counterZ + 0.54);
  group.add(tapBase, tapSpout, tapLever);

  // Stable Reflector mirror (cleanly in front of mirrorFrame to prevent Z-fighting)
  const mirror = new Reflector(new THREE.PlaneGeometry(4.8, 3.2), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0xdddddd,
  });
  mirror.rotation.y = Math.PI;
  mirror.position.set(xCenter, 5.1, cfg.zMax - wt / 2 - 0.055);
  group.add(mirror);

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.92, 3.32, 0.02), whiteCeramicMat);
  mirrorFrame.position.set(xCenter, 5.1, cfg.zMax - wt / 2 - 0.02);
  group.add(mirrorFrame);

  // Countertop accessories
  const pumpBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.11, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0xd9738c, roughness: 0.4 })
  );
  pumpBottle.position.set(-17.0, 2.97, counterZ + 0.35);
  const soapDish = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.22), whiteCeramicMat);
  soapDish.position.set(-15.1, 2.825, counterZ + 0.25);
  const soapBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xf2e4c9, roughness: 0.6 })
  );
  soapBar.position.set(-15.1, 2.86, counterZ + 0.25);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.08, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x4b7f9e, roughness: 0.4 })
  );
  cup.position.set(-17.5, 2.92, counterZ + 0.38);
  const skincare = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: 0x6ca878, roughness: 0.4 })
  );
  skincare.position.set(-14.5, 2.94, counterZ + 0.32);
  const lotion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xe8c476, roughness: 0.4 })
  );
  lotion.position.set(-14.1, 2.92, counterZ + 0.32);
  group.add(pumpBottle, soapDish, soapBar, cup, skincare, lotion);

  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.38, 1.1, 14), whiteCeramicMat);
  bucket.position.set(-14.6, 0.55, counterZ);
  group.add(bucket);

  // --- 4. Shower Enclosure (Fixed Glass Partition + Interactive Hinged Glass Door) ---
  const glassPartition = new THREE.Mesh(new THREE.BoxGeometry(3.8, 6.8, 0.08), frostedGlassMat);
  glassPartition.position.set(-14.9, 3.4, -8.2);
  group.add(glassPartition);
  registerObstacle(glassPartition);

  const showerDoorGroup = new THREE.Group();
  showerDoorGroup.position.set(-16.8, 0, -10.0);
  const sPivot = new THREE.Group();
  sPivot.position.set(0, 0, -1.6);
  const sPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.8, 3.2), frostedGlassMat);
  sPanel.position.set(0, 3.4, 1.6);
  const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), chromeMat);
  sHandle.position.set(0, 3.2, 2.8);
  sPivot.add(sPanel, sHandle);
  showerDoorGroup.add(sPivot);
  group.add(showerDoorGroup);

  if (doorSystem) {
    doorSystem.registerDoor({
      pivot: sPivot,
      panel: sPanel,
      worldPos: new THREE.Vector3(-16.8, 0, -10.0),
      closedAngle: 0,
      openAngle: Math.PI * 0.48,
      label: 'Shower Door',
    });
  }

  // Clearly visible overhead shower + TWO side-by-side wall-mounted water taps (Hot & Cold)
  const wallX = cfg.xMax - wt / 2;
  const fixtureMat = new THREE.MeshStandardMaterial({ color: 0xc8cfd6, metalness: 0.55, roughness: 0.25 });
  const nozzleFaceMat = new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: 0.6 });

  const mixerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10), fixtureMat);
  mixerBar.rotation.x = Math.PI / 2;
  mixerBar.position.set(wallX - 0.1, 3.6, -10.0);
  const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 10), fixtureMat);
  showerPipe.position.set(wallX - 0.1, 4.8, -10.0);
  const showerArm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), fixtureMat);
  showerArm.position.set(wallX - 0.45, 6.0, -10.0);

  // Proper round downward-angled shower head
  const showerHeadGroup = new THREE.Group();
  showerHeadGroup.position.set(wallX - 0.82, 5.88, -10.0);
  showerHeadGroup.rotation.z = 0.28;
  const headDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), fixtureMat);
  const headFace = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20), nozzleFaceMat);
  headFace.position.y = -0.045;
  showerHeadGroup.add(headDisc, headFace);
  group.add(mixerBar, showerPipe, showerArm, showerHeadGroup);

  for (const [tz, isHot] of [[-9.4, true], [-10.6, false]]) {
    const tapFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12), fixtureMat);
    tapFlange.rotation.z = Math.PI / 2;
    tapFlange.position.set(wallX - 0.03, 3.0, tz);
    const tapSpout = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.09), fixtureMat);
    tapSpout.position.set(wallX - 0.27, 3.0, tz);
    const tapNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), fixtureMat);
    tapNozzle.position.set(wallX - 0.47, 2.9, tz);
    const tapHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.24), fixtureMat);
    tapHandle.position.set(wallX - 0.22, 3.1, tz);
    const indicator = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8),
      new THREE.MeshBasicMaterial({ color: isHot ? 0xd93838 : 0x2b7de9 })
    );
    indicator.position.set(wallX - 0.22, 3.14, tz);
    group.add(tapFlange, tapSpout, tapNozzle, tapHandle, indicator);
  }

  // Bucket on the shower floor below the two taps
  const showerBucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.36, 1.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b729f, roughness: 0.45 })
  );
  showerBucket.position.set(wallX - 0.55, 0.53, -10.0);
  group.add(showerBucket);

  // Chrome shower storage rack with shampoo, body wash & soap
  const rackShelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.42), chromeMat);
  rackShelf.position.set(-14.6, 4.1, cfg.zMin + wt / 2 + 0.24);
  const shampoo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0x2d6aa3, roughness: 0.4 })
  );
  shampoo.position.set(-14.9, 4.33, cfg.zMin + wt / 2 + 0.24);
  const bodyWash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: 0xd98a3c, roughness: 0.4 })
  );
  bodyWash.position.set(-14.5, 4.3, cfg.zMin + wt / 2 + 0.24);
  const showerSoap = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.06, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: 0.6 })
  );
  showerSoap.position.set(-14.1, 4.15, cfg.zMin + wt / 2 + 0.24);
  group.add(rackShelf, shampoo, bodyWash, showerSoap);

  // --- 5. Larger Geyser (Right side) & Small Window with Grille (EXTREME LEFT corner) ---
  const geyser = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 3.2, 18), whiteCeramicMat);
  geyser.rotation.z = Math.PI / 2;
  geyser.position.set(-14.8, 8.0, cfg.zMin + wt / 2 + 0.85);
  group.add(geyser);

  const winX = -18.7; // Extreme LEFT corner of the shower back wall
  const winY = 7.4;
  const winZ = cfg.zMin + wt / 2 + 0.04;
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.5 });
  const bathWindowFrame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 0.14), winFrameMat);
  bathWindowFrame.position.set(winX, winY, winZ);
  const bathWindowGlass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.16), blueWindowMat);
  bathWindowGlass.position.set(winX, winY, winZ);
  group.add(bathWindowFrame, bathWindowGlass);

  // Black metal grille bars on the window
  for (const gx of [-0.45, 0, 0.45]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.55, 0.18), winFrameMat);
    bar.position.set(winX + gx, winY, winZ);
    group.add(bar);
  }

  scene.add(group);
  return { group, bounds: { xMin: cfg.xMin, xMax: cfg.xMax, zMin: cfg.zMin, zMax: cfg.zMax } };
}
