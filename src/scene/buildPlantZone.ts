import * as THREE from 'three';
import {
  createCabinetTexture,
  createConcreteTexture,
  createHatchCoverTexture,
  createSwitchFaceplateTexture,
  createTileFloorTexture,
  createWaterTexture,
} from './textures';

export interface PlantZoneRefs {
  group: THREE.Group;
  waterTexture: THREE.CanvasTexture;
  cam1Head: THREE.Group;
  cam1Camera: THREE.PerspectiveCamera;
  cam1FovMesh: THREE.Mesh;
  cam1CableStart: THREE.Vector3;
  cam2Head: THREE.Group;
  cam2Camera: THREE.PerspectiveCamera;
  cam2FovMesh: THREE.Mesh;
  cam2CableStart: THREE.Vector3;
  switchPort1: THREE.Vector3;
  switchPort2: THREE.Vector3;
  switchUplink: THREE.Vector3;
  switchMesh: THREE.Group;
  blowerFans: THREE.Object3D[];
  blinkLeds: THREE.Mesh[];
  roomLight: THREE.PointLight;
  outdoorSpotLight: THREE.SpotLight;
  interactiveTargets: { mesh: THREE.Object3D; hotspotId: string }[];
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function createTree(x: number, y: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.8 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.78 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.3, 8), trunkMat);
  trunk.position.y = 0.65;
  trunk.castShadow = true;
  g.add(trunk);

  const puffs: [number, number, number, number, boolean][] = [
    [0, 1.65, 0, 0.85, true],
    [-0.52, 1.45, 0.25, 0.62, false],
    [0.5, 1.5, -0.2, 0.65, false],
    [0.1, 2.1, 0.15, 0.58, true],
  ];
  puffs.forEach(([px, py, pz, r, alt]) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), alt ? leafMat2 : leafMat1);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

export function buildPlantZone(): PlantZoneRefs {
  const group = new THREE.Group();
  const interactiveTargets: { mesh: THREE.Object3D; hotspotId: string }[] = [];
  const blowerFans: THREE.Object3D[] = [];
  const blinkLeds: THREE.Mesh[] = [];

  const concreteTex = createConcreteTexture();
  const hatchTex = createHatchCoverTexture();
  const waterTex = createWaterTexture();
  const tileTex = createTileFloorTexture();

  const slabMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75, metalness: 0.05 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.85 });
  const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x737b84, roughness: 0.9 });
  const stainlessMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.28, metalness: 0.82 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.45, metalness: 0.65 });
  const hatchMat = new THREE.MeshStandardMaterial({ map: hatchTex, roughness: 0.55, metalness: 0.45 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x568d3c, roughness: 0.92 });

  // Main upper architectural slab (y = 2.65 .. 3.2)
  addBox(group, 23.0, 0.55, 11.4, slabMat, 0, 2.925, -0.3, true, true);
  // Dark slate trim band under platform
  addBox(group, 23.1, 0.14, 11.5, darkMetalMat, 0, 2.66, -0.3, false, false);

  // =========================================================
  // LEFT ZONE: OUTDOOR WASTEWATER TREATMENT AREA (x: -11.4 .. -0.2)
  // =========================================================
  // Grassy border strips along back & left
  addBox(group, 11.2, 0.08, 1.5, grassMat, -5.8, 3.24, -5.2, false, true);
  addBox(group, 1.2, 0.08, 9.8, grassMat, -10.85, 3.24, -0.4, false, true);

  // Concrete outdoor basin walls (x: -10.2 .. -0.6, z: -4.2 .. +4.3)
  addBox(group, 9.6, 0.95, 8.4, concreteMat, -5.4, 3.68, 0.05, true, true);
  // Recessed basin water surface
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    roughness: 0.16,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92,
  });
  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 7.6), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.set(-5.4, 4.17, 0.05);
  waterPlane.receiveShadow = true;
  group.add(waterPlane);

  // Concrete basin outer curb rim
  addBox(group, 9.6, 0.18, 0.35, darkConcreteMat, -5.4, 4.24, 4.1, true, true);
  addBox(group, 9.6, 0.18, 0.35, darkConcreteMat, -5.4, 4.24, -4.0, true, true);
  addBox(group, 0.35, 0.18, 8.4, darkConcreteMat, -10.05, 4.24, 0.05, true, true);
  addBox(group, 0.35, 0.18, 8.4, darkConcreteMat, -0.75, 4.24, 0.05, true, true);

  // Concrete deck strips + grid of rectangular manhole/access hatches (matching reference image!)
  for (let row = 0; row < 3; row++) {
    const rz = -2.4 + row * 2.4;
    // Deck walkway beam
    addBox(group, 8.9, 0.12, 1.45, concreteMat, -5.4, 4.21, rz, true, true);
    for (let col = 0; col < 4; col++) {
      const cx = -8.7 + col * 2.2;
      addBox(group, 1.55, 0.09, 1.05, hatchMat, cx, 4.3, rz, true, true);
    }
  }

  // Stainless steel safety railings / catwalk handrails across the tank deck
  const railZPositions = [-3.3, -1.2, 1.2, 3.3];
  railZPositions.forEach((rz) => {
    // Top & mid horizontal rails
    addBox(group, 8.8, 0.045, 0.045, stainlessMat, -5.4, 5.15, rz, true, false);
    addBox(group, 8.8, 0.035, 0.035, stainlessMat, -5.4, 4.72, rz, true, false);
    // Vertical stanchions
    for (let px = -9.6; px <= -1.2; px += 1.4) {
      addBox(group, 0.045, 0.92, 0.045, stainlessMat, px, 4.72, rz, true, false);
    }
  });

  // Small white utility building at rear left (seen in reference photo background)
  const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  addBox(group, 2.6, 1.85, 1.7, whiteWallMat, -7.2, 4.12, -5.0, true, true);
  addBox(group, 2.85, 0.14, 1.9, roofTrimMat, -7.2, 5.1, -5.0, true, true);
  addBox(group, 0.7, 1.3, 0.06, darkMetalMat, -7.2, 3.85, -4.14, false, false);

  // Background lush trees
  group.add(createTree(-10.5, 3.22, -5.0, 1.0));
  group.add(createTree(-9.0, 3.22, -5.1, 0.85));
  group.add(createTree(-4.6, 3.22, -5.1, 1.05));
  group.add(createTree(-2.5, 3.22, -5.0, 0.92));

  // Camera 1 Mounting Pole (front-left corner)
  addBox(group, 0.65, 0.55, 0.65, concreteMat, -10.35, 3.48, 4.1, true, true);
  const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 16), stainlessMat);
  poleMesh.position.set(-10.35, 5.65, 4.1);
  poleMesh.castShadow = true;
  group.add(poleMesh);

  // Camera 1 Bullet IP Camera assembly
  const cam1Arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), stainlessMat);
  cam1Arm.rotation.z = Math.PI / 2;
  cam1Arm.position.set(-10.15, 7.25, 4.1);
  group.add(cam1Arm);

  const cam1Head = new THREE.Group();
  cam1Head.position.set(-9.95, 7.25, 4.1);
  // Orient toward center of treatment tanks
  cam1Head.lookAt(-4.8, 4.1, -0.4);
  group.add(cam1Head);

  const camBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 });
  const camBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 16), camBodyMat);
  camBody.rotation.x = Math.PI / 2;
  camBody.castShadow = true;
  cam1Head.add(camBody);

  // Sun shield hood on bullet camera
  const camHood = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
  );
  camHood.position.set(0, 0.11, 0.05);
  cam1Head.add(camHood);

  // Dark lens ring & glowing IR LED
  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 })
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.z = 0.25;
  cam1Head.add(camLens);

  const cam1StatusLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  cam1StatusLed.position.set(0.07, -0.04, 0.26);
  cam1Head.add(cam1StatusLed);
  blinkLeds.push(cam1StatusLed);

  // Virtual camera 1 (inside Camera 1 lens pointing forward along +Z of cam1Head!)
  // Note: Three.js PerspectiveCamera looks along -Z, so rotate Y by PI
  const cam1Camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.3, 45);
  cam1Camera.position.set(0, 0, 0.3);
  cam1Camera.rotation.y = Math.PI;
  cam1Head.add(cam1Camera);

  // Camera 1 translucent FOV cone
  const fovMat1 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cam1FovMesh = new THREE.Mesh(new THREE.ConeGeometry(2.8, 7.6, 4, 1, true), fovMat1);
  cam1FovMesh.rotation.x = -Math.PI / 2;
  cam1FovMesh.rotation.z = Math.PI / 4;
  cam1FovMesh.position.z = 4.05;
  cam1Head.add(cam1FovMesh);

  // Outdoor Night Floodlight attached near pole top
  const outdoorSpotLight = new THREE.SpotLight(0x93c5fd, 0, 18, Math.PI / 3.2, 0.5, 1.2);
  outdoorSpotLight.position.set(-10.0, 7.3, 4.1);
  outdoorSpotLight.target.position.set(-4.8, 4.1, -0.2);
  group.add(outdoorSpotLight);
  group.add(outdoorSpotLight.target);

  interactiveTargets.push({ mesh: cam1Head, hotspotId: 'cam1' });
  interactiveTargets.push({ mesh: poleMesh, hotspotId: 'cam1' });

  // =========================================================
  // RIGHT ZONE: CUTAWAY INDOOR OPERATIONS HOUSE (x: +0.2 .. +11.3)
  // =========================================================
  const roomWallMat = new THREE.MeshStandardMaterial({ color: 0xeae5dc, roughness: 0.8 });
  const roomExteriorMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.7 });
  const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.55 });

  // Tiled room floor
  addBox(group, 11.0, 0.06, 10.6, tileFloorMat, 5.7, 3.23, -0.2, false, true);

  // Partition wall between outdoor tanks and control room (x = 0.25, leaving front open cutaway)
  addBox(group, 0.22, 5.0, 9.6, roomWallMat, 0.25, 5.72, -0.7, true, true);
  // Back wall
  addBox(group, 11.1, 5.0, 0.24, roomWallMat, 5.75, 5.72, -5.5, true, true);
  // Right wall
  addBox(group, 0.24, 5.0, 9.8, roomWallMat, 11.2, 5.72, -0.6, true, true);
  // Cutaway Ceiling Roof Slab (stops at z = +3.6 so front cutaway stays clean and open)
  addBox(group, 11.2, 0.26, 9.4, roomExteriorMat, 5.75, 8.32, -0.8, true, true);
  // Front roof fascia beam (matches architectural cutaway frame in image)
  addBox(group, 11.2, 0.35, 0.32, roomExteriorMat, 5.75, 8.28, 3.85, true, true);

  // Ceiling LED Light Panels
  const ceilingPanelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.9,
  });
  addBox(group, 2.2, 0.06, 0.8, ceilingPanelMat, 3.6, 8.17, -1.5, false, false);
  addBox(group, 2.2, 0.06, 0.8, ceilingPanelMat, 8.0, 8.17, -1.5, false, false);

  const roomLight = new THREE.PointLight(0xfffbeb, 1.4, 15, 1.3);
  roomLight.position.set(5.8, 7.6, -1.0);
  group.add(roomLight);

  // 3 Industrial PLC Electrical Cabinets along back-left corner angled toward viewer/Cam 2
  const cabSideMat = new THREE.MeshStandardMaterial({ color: 0xbac0c7, roughness: 0.5, metalness: 0.25 });
  const cabFrontRegular = new THREE.MeshStandardMaterial({ map: createCabinetTexture(false), roughness: 0.42, metalness: 0.2 });
  const cabFrontHmi = new THREE.MeshStandardMaterial({ map: createCabinetTexture(true), roughness: 0.42, metalness: 0.2 });

  const cabinetPositions: [number, number, number][] = [
    [1.15, -4.3, 0.34],
    [2.32, -4.45, 0.16],
    [3.48, -4.5, 0.08],
  ];
  cabinetPositions.forEach(([cx, cz, rotY], idx) => {
    const cabGroup = new THREE.Group();
    cabGroup.position.set(cx, 4.75, cz);
    cabGroup.rotation.y = rotY;
    const faceMat = idx === 2 ? cabFrontHmi : cabFrontRegular;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 3.0, 0.78),
      [
        cabSideMat,
        cabSideMat,
        cabSideMat,
        cabSideMat,
        faceMat, // +Z face clearly visible from front overview and Cam 2!
        cabSideMat,
      ]
    );
    body.castShadow = true;
    body.receiveShadow = true;
    cabGroup.add(body);

    // Base plinth
    addBox(cabGroup, 1.1, 0.16, 0.82, darkMetalMat, 0, -1.46, 0, true, true);
    // Glowing indicator LED on top corner
    const ledColor = idx === 2 ? 0x38bdf8 : idx === 0 ? 0x22c55e : 0xf59e0b;
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: ledColor })
    );
    led.position.set(0.36, 1.12, 0.41);
    cabGroup.add(led);
    blinkLeds.push(led);

    group.add(cabGroup);
    interactiveTargets.push({ mesh: cabGroup, hotspotId: 'cabinets' });
  });

  // 2 Twin Roots Air Blowers with tall vertical cylindrical silencers (center-back)
  const blowerBodyMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.36, metalness: 0.72 });
  const motorMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.48, metalness: 0.65 });

  [5.15, 6.85].forEach((bx) => {
    const blower = new THREE.Group();
    blower.position.set(bx, 3.26, -3.55);

    // Heavy skid base
    addBox(blower, 1.35, 0.22, 1.85, darkMetalMat, 0, 0.11, 0, true, true);

    // Horizontal blower rotor drum
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.85, 18), blowerBodyMat);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(-0.1, 0.72, 0.2);
    drum.castShadow = true;
    blower.add(drum);

    // Electric drive motor beside drum
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 16), motorMat);
    motor.rotation.x = Math.PI / 2;
    motor.position.set(0.38, 0.65, 0.25);
    motor.castShadow = true;
    blower.add(motor);

    // Spinning cooling fan wheel at front of blower
    const fanGroup = new THREE.Group();
    fanGroup.position.set(0.38, 0.65, 0.74);
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.02), stainlessMat);
      blade.rotation.z = (b * Math.PI) / 4;
      fanGroup.add(blade);
    }
    blower.add(fanGroup);
    blowerFans.push(fanGroup);

    // Tall vertical cylindrical intake/exhaust silencer stack
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 2.55, 20), stainlessMat);
    stack.position.set(-0.12, 2.15, -0.35);
    stack.castShadow = true;
    blower.add(stack);

    const stackCap = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 20), blowerBodyMat);
    stackCap.position.set(-0.12, 3.42, -0.35);
    blower.add(stackCap);

    group.add(blower);
    interactiveTargets.push({ mesh: blower, hotspotId: 'cabinets' });
  });

  // Chemical Dosing System on the right: Stainless skid + 2 yellow cylindrical tanks + pumps + piping manifold
  const skidGroup = new THREE.Group();
  skidGroup.position.set(9.35, 3.26, -2.6);

  // Stainless steel frame platform
  addBox(skidGroup, 2.7, 0.08, 2.2, stainlessMat, 0, 0.85, 0, true, true);
  [
    [-1.25, -1.0],
    [1.25, -1.0],
    [-1.25, 1.0],
    [1.25, 1.0],
  ].forEach(([lx, lz]) => {
    addBox(skidGroup, 0.08, 0.85, 0.08, stainlessMat, lx, 0.425, lz, true, true);
  });

  const yellowTankMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.32,
    metalness: 0.08,
  });
  const blueValveMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.6 });

  [-0.64, 0.64].forEach((tx) => {
    // Yellow cylindrical tank
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.9, 24), yellowTankMat);
    tank.position.set(tx, 1.85, -0.2);
    tank.castShadow = true;
    tank.receiveShadow = true;
    skidGroup.add(tank);

    // Black screw cap lid
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.14, 16), darkMetalMat);
    cap.position.set(tx, 2.84, -0.2);
    skidGroup.add(cap);

    // White tank spec label
    addBox(skidGroup, 0.36, 0.28, 0.04, whiteWallMat, tx, 2.1, 0.32, false, false);

    // Black chemical dosing pump mounted in front
    addBox(skidGroup, 0.34, 0.42, 0.36, darkMetalMat, tx, 1.12, 0.68, true, true);
    const pumpHead = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 14), blueValveMat);
    pumpHead.rotation.x = Math.PI / 2;
    pumpHead.position.set(tx, 1.15, 0.9);
    skidGroup.add(pumpHead);
  });

  // Piping manifold & blue ball valves between blowers and tanks
  [-1.7, -1.42].forEach((px) => {
    const vPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.7, 12), pipeMat);
    vPipe.position.set(px, 1.5, -0.5);
    skidGroup.add(vPipe);
    // Blue valve handle
    addBox(skidGroup, 0.16, 0.05, 0.05, blueValveMat, px, 1.1, -0.44, false, false);
    // Pressure gauge disc
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 14), whiteWallMat);
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(px, 1.72, -0.43);
    skidGroup.add(gauge);
  });

  group.add(skidGroup);
  interactiveTargets.push({ mesh: skidGroup, hotspotId: 'cabinets' });

  // =========================================================
  // CENTRAL NETWORK SWITCH (Switch mạng 8 cổng)
  // =========================================================
  const switchGroup = new THREE.Group();
  switchGroup.position.set(4.8, 4.35, 1.85);

  // Sleek pedestal stand supporting the Switch clearly in the cutaway view
  addBox(switchGroup, 1.8, 0.08, 0.9, darkMetalMat, 0, -0.18, 0, true, true);
  addBox(switchGroup, 0.18, 0.92, 0.18, stainlessMat, 0, -0.64, 0, true, true);
  addBox(switchGroup, 0.75, 0.06, 0.55, darkMetalMat, 0, -1.07, 0, true, true);

  const switchFaceTex = createSwitchFaceplateTexture();
  const switchChassisMat = new THREE.MeshStandardMaterial({ color: 0x161d29, roughness: 0.35, metalness: 0.75 });
  const switchFrontMat = new THREE.MeshStandardMaterial({ map: switchFaceTex, roughness: 0.3, metalness: 0.5 });

  const switchBox = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.34, 0.72), [
    switchChassisMat,
    switchChassisMat,
    switchChassisMat,
    switchChassisMat,
    switchFrontMat, // +Z front facing viewer
    switchChassisMat,
  ]);
  switchBox.castShadow = true;
  switchGroup.add(switchBox);

  // Glowing port link indicator LEDs on switch front
  [0, 1, 7].forEach((portIdx) => {
    const px = -0.3 + portIdx * 0.125;
    const pLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    pLed.position.set(px, -0.04, 0.37);
    switchGroup.add(pLed);
    blinkLeds.push(pLed);
  });

  group.add(switchGroup);
  interactiveTargets.push({ mesh: switchGroup, hotspotId: 'switch' });

  // =========================================================
  // CAMERA 2: CEILING DOME IP CAMERA (Trong nhà điều hành)
  // =========================================================
  const cam2Mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.12, 20),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  cam2Mount.position.set(9.2, 8.12, 2.35);
  group.add(cam2Mount);

  const cam2Head = new THREE.Group();
  cam2Head.position.set(9.2, 7.9, 2.35);
  // Aim toward cabinets, blowers & chemical tanks
  cam2Head.lookAt(4.8, 4.75, -2.5);
  group.add(cam2Head);

  const domeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 14),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      opacity: 0.82,
    })
  );
  cam2Head.add(domeGlass);

  const cam2StatusLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  cam2StatusLed.position.set(0.14, 0.05, 0.12);
  cam2Head.add(cam2StatusLed);
  blinkLeds.push(cam2StatusLed);

  const cam2Camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.3, 32);
  cam2Camera.position.set(0, -0.05, 0.22);
  cam2Camera.rotation.y = Math.PI;
  cam2Head.add(cam2Camera);

  const fovMat2 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cam2FovMesh = new THREE.Mesh(new THREE.ConeGeometry(2.7, 6.4, 4, 1, true), fovMat2);
  cam2FovMesh.rotation.x = -Math.PI / 2;
  cam2FovMesh.rotation.z = Math.PI / 4;
  cam2FovMesh.position.z = 3.4;
  cam2Head.add(cam2FovMesh);

  interactiveTargets.push({ mesh: cam2Head, hotspotId: 'cam2' });
  interactiveTargets.push({ mesh: cam2Mount, hotspotId: 'cam2' });

  return {
    group,
    waterTexture: waterTex,
    cam1Head,
    cam1Camera,
    cam1FovMesh,
    cam1CableStart: new THREE.Vector3(-10.22, 7.22, 4.1),
    cam2Head,
    cam2Camera,
    cam2FovMesh,
    cam2CableStart: new THREE.Vector3(9.2, 8.08, 2.35),
    switchPort1: new THREE.Vector3(4.48, 4.35, 2.2),
    switchPort2: new THREE.Vector3(4.62, 4.35, 2.2),
    switchUplink: new THREE.Vector3(5.26, 4.35, 2.2),
    switchMesh: switchGroup,
    blowerFans,
    blinkLeds,
    roomLight,
    outdoorSpotLight,
    interactiveTargets,
  };
}
