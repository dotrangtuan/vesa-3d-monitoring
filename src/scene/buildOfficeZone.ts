import * as THREE from 'three';
import {
  createSkylineWindowTexture,
  createVesaPoloTexture,
  createVesaTvUiTexture,
  createWoodTexture,
} from './textures';

export interface OfficeZoneRefs {
  group: THREE.Group;
  tvScreenFeed1: THREE.Mesh;
  tvScreenFeed2: THREE.Mesh;
  tvGroup: THREE.Group;
  windowSkyMesh: THREE.Mesh;
  windowDayTex: THREE.CanvasTexture;
  windowNightTex: THREE.CanvasTexture;
  officeLight: THREE.PointLight;
  cableTargetPoint: THREE.Vector3;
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
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

export function buildOfficeZone(
  cam1Texture: THREE.Texture,
  cam2Texture: THREE.Texture
): OfficeZoneRefs {
  const group = new THREE.Group();
  const interactiveTargets: { mesh: THREE.Object3D; hotspotId: string }[] = [];

  const woodTex = createWoodTexture();
  const poloTex = createVesaPoloTexture();
  const tvUiTex = createVesaTvUiTexture();
  const windowDayTex = createSkylineWindowTexture(false);
  const windowNightTex = createSkylineWindowTexture(true);

  const floorSlabMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.68 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
  const deskWoodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48 });

  // Lower Architectural Slab (top y = -3.4)
  addBox(group, 14.8, 0.45, 7.6, floorSlabMat, 0.0, -3.65, 2.1, true, true);
  addBox(group, 14.9, 0.12, 7.7, darkMetalMat, 0.0, -3.88, 2.1, false, false);
  addBox(group, 14.4, 0.05, 7.2, woodFloorMat, 0.0, -3.41, 2.1, false, true);

  // Back Studio Cutaway Wall (low profile so it never obscures Upper Plant Tier!)
  addBox(group, 14.4, 3.6, 0.22, wallMat, 0.0, -1.6, -1.5, true, true);
  // Left Window Wall Frame (x = -7.1)
  addBox(group, 0.22, 3.6, 0.8, wallMat, -7.1, -1.6, -1.1, true, true);
  addBox(group, 0.22, 3.6, 0.8, wallMat, -7.1, -1.6, 5.2, true, true);
  addBox(group, 0.22, 0.7, 6.8, wallMat, -7.1, -3.05, 2.0, true, true);
  addBox(group, 0.22, 0.35, 6.8, wallMat, -7.1, 0.05, 2.0, true, true);

  // Hanoi City Skyline Backdrop inside Left Window
  const windowSkyMat = new THREE.MeshBasicMaterial({ map: windowDayTex });
  const windowSkyMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.75), windowSkyMat);
  windowSkyMesh.rotation.y = Math.PI / 2;
  windowSkyMesh.position.set(-7.12, -1.42, 2.05);
  group.add(windowSkyMesh);

  // Window mullions
  for (let mz = 0.2; mz <= 3.8; mz += 1.8) {
    addBox(group, 0.08, 2.75, 0.08, darkMetalMat, -7.02, -1.42, mz, false, false);
  }

  // Office Ceiling Soft Light
  const officeLight = new THREE.PointLight(0xfff7ed, 1.35, 16, 1.2);
  officeLight.position.set(0.2, 0.1, 2.8);
  group.add(officeLight);

  // =========================================================
  // OFFICE DESK & EQUIPMENT
  // =========================================================
  // Desk Top (y = -2.25)
  addBox(group, 9.4, 0.12, 2.1, deskWoodMat, 0.3, -2.28, 1.25, true, true);
  // Desk legs
  addBox(group, 0.12, 1.08, 1.8, darkMetalMat, -4.1, -2.86, 1.25, true, true);
  addBox(group, 0.12, 1.08, 1.8, darkMetalMat, 4.7, -2.86, 1.25, true, true);

  // Potted Green Plant on left side of desk
  const planter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.48, 18),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  planter.position.set(-3.8, -1.98, 1.35);
  planter.castShadow = true;
  group.add(planter);

  const plantMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.65 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), plantMat);
    leaf.scale.set(0.8, 1.8, 0.4);
    leaf.position.set(-3.8 + Math.cos(angle) * 0.22, -1.58 + (i % 2) * 0.12, 1.35 + Math.sin(angle) * 0.22);
    leaf.rotation.z = -Math.cos(angle) * 0.45;
    leaf.rotation.x = Math.sin(angle) * 0.45;
    leaf.castShadow = true;
    group.add(leaf);
  }

  // Black Desktop Workstation PC Tower
  const pcTower = addBox(group, 0.56, 1.05, 1.05, darkMetalMat, -2.75, -1.7, 1.05, true, true);
  const pcLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.18, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  pcLed.position.set(-2.75, -1.42, 1.59);
  group.add(pcLed);
  interactiveTargets.push({ mesh: pcTower, hotspotId: 'office' });

  // Keyboard & Mouse on desk
  addBox(group, 1.05, 0.04, 0.36, darkMetalMat, -0.3, -2.2, 1.85, true, false);
  addBox(group, 0.16, 0.04, 0.24, darkMetalMat, 0.52, -2.2, 1.88, true, false);

  // =========================================================
  // 55-INCH TV MONITOR (Màn hình TV 55 inch) WITH LIVE DUAL 3D FEEDS
  // =========================================================
  const tvGroup = new THREE.Group();
  tvGroup.position.set(1.45, -1.06, 1.0);
  tvGroup.rotation.y = -0.14; // Angled nicely toward operator & camera

  // TV Bezel Chassis
  const tvBezelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.6 });
  addBox(tvGroup, 4.0, 2.26, 0.1, tvBezelMat, 0, 0, 0, true, true);
  // Stand feet sitting flush on desk (desk top is at y = -2.22, tv center = -1.06 -> feet at y = -1.16 local)
  addBox(tvGroup, 0.1, 0.16, 0.42, darkMetalMat, -1.35, -1.13, 0.04, true, false);
  addBox(tvGroup, 0.1, 0.16, 0.42, darkMetalMat, 1.35, -1.13, 0.04, true, false);

  // VESA VMS Frame Canvas Plane
  const tvUiPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.84, 2.12),
    new THREE.MeshBasicMaterial({ map: tvUiTex, toneMapped: false })
  );
  tvUiPlane.position.z = 0.056;
  tvGroup.add(tvUiPlane);

  // Live RenderTarget Video Feed 1 (Left slot inside VESA VMS UI)
  const feedMat1 = new THREE.MeshBasicMaterial({ map: cam1Texture, toneMapped: true });
  const tvScreenFeed1 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.72), feedMat1);
  tvScreenFeed1.position.set(-0.44, 0.025, 0.062);
  tvGroup.add(tvScreenFeed1);

  // Live RenderTarget Video Feed 2 (Right slot inside VESA VMS UI)
  const feedMat2 = new THREE.MeshBasicMaterial({ map: cam2Texture, toneMapped: true });
  const tvScreenFeed2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.72), feedMat2);
  tvScreenFeed2.position.set(1.11, 0.025, 0.062);
  tvGroup.add(tvScreenFeed2);

  group.add(tvGroup);
  interactiveTargets.push({ mesh: tvGroup, hotspotId: 'tv55' });

  // =========================================================
  // VESA OPERATOR & ERGONOMIC CHAIR (Văn phòng VESA tại Hà Nội)
  // =========================================================
  const operatorGroup = new THREE.Group();
  operatorGroup.position.set(-0.55, -3.38, 2.75);
  operatorGroup.rotation.y = -0.25; // Facing toward the 55" TV!

  // Chair base & seat
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 10), darkMetalMat);
  chairStem.position.y = 0.38;
  operatorGroup.add(chairStem);
  addBox(operatorGroup, 0.85, 0.06, 0.1, darkMetalMat, 0, 0.06, 0, true, false);
  addBox(operatorGroup, 0.1, 0.06, 0.85, darkMetalMat, 0, 0.06, 0, true, false);
  addBox(operatorGroup, 0.72, 0.12, 0.68, chairMat, 0, 0.74, 0, true, true);
  // Chair mesh backrest (compact lumbar height so VESA shirt back is clearly visible!)
  addBox(operatorGroup, 0.62, 0.34, 0.08, chairMat, 0, 0.96, 0.34, true, false);

  // Operator Torso wearing Navy Polo Shirt with "VESA" printed on the back!
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const poloMat = new THREE.MeshStandardMaterial({ color: 0x15346b, roughness: 0.75 });
  const poloBackMat = new THREE.MeshStandardMaterial({ map: poloTex, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.42), [
    poloMat,
    poloMat,
    poloMat,
    poloMat,
    poloBackMat, // +Z back facing viewer!
    poloMat,
  ]);
  torso.position.set(0, 1.24, 0.04);
  torso.castShadow = true;
  operatorGroup.add(torso);

  // Arms reaching forward to desk keyboard/mouse
  const leftArm = addBox(operatorGroup, 0.2, 0.55, 0.2, poloMat, -0.44, 1.18, -0.22, true, false);
  leftArm.rotation.x = 0.72;
  const rightArm = addBox(operatorGroup, 0.2, 0.55, 0.2, poloMat, 0.44, 1.18, -0.22, true, false);
  rightArm.rotation.x = 0.72;

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.18, 12), skinMat);
  neck.position.set(0, 1.72, 0.04);
  operatorGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), skinMat);
  head.position.set(0, 1.94, 0.04);
  head.castShadow = true;
  operatorGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.252, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.set(0, 1.97, 0.05);
  hair.rotation.x = 0.28;
  operatorGroup.add(hair);

  group.add(operatorGroup);
  interactiveTargets.push({ mesh: operatorGroup, hotspotId: 'office' });

  return {
    group,
    tvScreenFeed1,
    tvScreenFeed2,
    tvGroup,
    windowSkyMesh,
    windowDayTex,
    windowNightTex,
    officeLight,
    cableTargetPoint: new THREE.Vector3(1.1, -1.25, 0.75),
    interactiveTargets,
  };
}
