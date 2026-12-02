import * as THREE from 'three';

interface PulseStream {
  curve: THREE.Curve<THREE.Vector3>;
  meshes: THREE.Mesh[];
  speed: number;
  offsets: number[];
}

export interface NetworkBridgeRefs {
  plantCablesGroup: THREE.Group;
  bridgeGroup: THREE.Group;
  cloudGroup: THREE.Group;
  globeRing: THREE.Mesh;
  globeWire: THREE.Mesh;
  setPacketsVisible: (visible: boolean) => void;
  updateExplode: (plantOffsetY: number, officeOffsetY: number) => void;
  animate: (dt: number, elapsed: number) => void;
  interactiveTargets: { mesh: THREE.Object3D; hotspotId: string }[];
}

function makeRoundedPath(points: THREE.Vector3[], radius = 0.28): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  if (points.length < 2) return path;

  let prevEnd = points[0].clone();
  for (let i = 1; i < points.length - 1; i++) {
    const pPrev = points[i - 1];
    const pCurr = points[i];
    const pNext = points[i + 1];

    const vIn = new THREE.Vector3().subVectors(pCurr, pPrev);
    const vOut = new THREE.Vector3().subVectors(pNext, pCurr);
    const lenIn = vIn.length();
    const lenOut = vOut.length();
    const r = Math.min(radius, lenIn * 0.4, lenOut * 0.4);

    const startCorner = pCurr.clone().addScaledVector(vIn.normalize(), -r);
    const endCorner = pCurr.clone().addScaledVector(vOut.normalize(), r);

    if (prevEnd.distanceTo(startCorner) > 0.001) {
      path.add(new THREE.LineCurve3(prevEnd, startCorner));
    }
    path.add(new THREE.QuadraticBezierCurve3(startCorner, pCurr.clone(), endCorner));
    prevEnd = endCorner;
  }

  const last = points[points.length - 1];
  if (prevEnd.distanceTo(last) > 0.001) {
    path.add(new THREE.LineCurve3(prevEnd, last));
  }
  return path;
}

export function buildNetworkBridge(
  cam1Start: THREE.Vector3,
  cam2Start: THREE.Vector3,
  switchPort1: THREE.Vector3,
  switchPort2: THREE.Vector3,
  switchUplink: THREE.Vector3,
  officeTarget: THREE.Vector3
): NetworkBridgeRefs {
  const plantCablesGroup = new THREE.Group();
  const bridgeGroup = new THREE.Group();
  const interactiveTargets: { mesh: THREE.Object3D; hotspotId: string }[] = [];

  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.2,
  });

  const packetGeo = new THREE.SphereGeometry(0.095, 10, 10);
  const packetMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

  const streams: PulseStream[] = [];
  const createPackets = (
    parent: THREE.Group,
    curve: THREE.Curve<THREE.Vector3>,
    count: number,
    speed: number
  ) => {
    const meshes: THREE.Mesh[] = [];
    const offsets: number[] = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(packetGeo, packetMat);
      parent.add(m);
      meshes.push(m);
      offsets.push(i / count);
    }
    const stream: PulseStream = { curve, meshes, speed, offsets };
    streams.push(stream);
    return stream;
  };

  // 1. Cable 1: Camera 1 -> Pole -> Concrete front edge -> Switch Port 1
  const cam1Path = makeRoundedPath([
    cam1Start.clone(),
    new THREE.Vector3(-10.22, 3.38, 4.1),
    new THREE.Vector3(-10.22, 3.38, 4.45),
    new THREE.Vector3(4.48, 3.38, 4.45),
    new THREE.Vector3(4.48, 3.38, 2.55),
    switchPort1.clone(),
  ]);
  const cam1Cable = new THREE.Mesh(new THREE.TubeGeometry(cam1Path, 96, 0.055, 10, false), cableMat);
  plantCablesGroup.add(cam1Cable);
  createPackets(plantCablesGroup, cam1Path, 5, 0.26);

  // 2. Cable 2: Camera 2 -> Ceiling -> Right Wall Conduit -> Switch Port 2
  const cam2Path = makeRoundedPath([
    cam2Start.clone(),
    new THREE.Vector3(9.2, 8.05, 1.95),
    new THREE.Vector3(9.2, 4.35, 1.95),
    new THREE.Vector3(6.6, 4.35, 2.2),
    switchPort2.clone(),
  ]);
  const cam2Cable = new THREE.Mesh(new THREE.TubeGeometry(cam2Path, 72, 0.052, 10, false), cableMat);
  plantCablesGroup.add(cam2Cable);
  createPackets(plantCablesGroup, cam2Path, 4, 0.32);

  // =========================================================
  // 3D INTERNET CLOUD & GLOBE HUB (y = 1.65, z = 4.3)
  // =========================================================
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(0.0, 1.65, 4.3);

  const cloudShellMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
  });

  const puffs: [number, number, number, number][] = [
    [0, 0.18, 0, 0.68],
    [-0.62, -0.05, 0.08, 0.48],
    [0.62, -0.05, -0.06, 0.5],
    [-0.3, -0.22, 0.15, 0.42],
    [0.32, -0.22, -0.1, 0.42],
  ];
  puffs.forEach(([px, py, pz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), cloudShellMat);
    puff.position.set(px, py, pz);
    cloudGroup.add(puff);
  });

  // Inner spinning network globe wireframe
  const globeWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42, 1),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, wireframe: true })
  );
  globeWire.position.y = 0.08;
  cloudGroup.add(globeWire);

  // Orbital energy ring
  const globeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.025, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  globeRing.rotation.x = Math.PI / 2.25;
  cloudGroup.add(globeRing);

  const cloudLight = new THREE.PointLight(0x38bdf8, 1.2, 7, 1.5);
  cloudGroup.add(cloudLight);

  bridgeGroup.add(cloudGroup);
  interactiveTargets.push({ mesh: cloudGroup, hotspotId: 'internet' });

  // =========================================================
  // BRIDGE UPLINK & DOWNLINK CABLES (Switch -> Internet -> Hanoi TV)
  // =========================================================
  const buildUplinkCurve = (plantOffsetY: number) =>
    makeRoundedPath([
      new THREE.Vector3(switchUplink.x, switchUplink.y + plantOffsetY, switchUplink.z),
      new THREE.Vector3(switchUplink.x, 3.38 + plantOffsetY, 4.45),
      new THREE.Vector3(5.26, 2.35 + plantOffsetY * 0.4, 4.45),
      new THREE.Vector3(1.1, 1.72, 4.35),
      new THREE.Vector3(0.45, 1.65, 4.3),
    ]);

  const buildDownlinkCurve = (officeOffsetY: number) =>
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.25, 4.3),
      new THREE.Vector3(0.18, 0.65, 2.35),
      new THREE.Vector3(0.72, 0.25 + officeOffsetY * 0.65, 0.92),
      new THREE.Vector3(officeTarget.x, officeTarget.y + officeOffsetY, officeTarget.z),
    ]);

  let uplinkCurve = buildUplinkCurve(0);
  let downlinkCurve = buildDownlinkCurve(0);

  const uplinkMesh = new THREE.Mesh(new THREE.TubeGeometry(uplinkCurve, 64, 0.058, 10, false), cableMat);
  const downlinkMesh = new THREE.Mesh(new THREE.TubeGeometry(downlinkCurve, 64, 0.058, 10, false), cableMat);
  bridgeGroup.add(uplinkMesh);
  bridgeGroup.add(downlinkMesh);

  const uplinkStream = createPackets(bridgeGroup, uplinkCurve, 4, 0.35);
  const downlinkStream = createPackets(bridgeGroup, downlinkCurve, 4, 0.35);

  let lastPlantY = 0;
  let lastOfficeY = 0;

  const updateExplode = (plantOffsetY: number, officeOffsetY: number) => {
    if (Math.abs(plantOffsetY - lastPlantY) > 0.002) {
      lastPlantY = plantOffsetY;
      uplinkCurve = buildUplinkCurve(plantOffsetY);
      uplinkMesh.geometry.dispose();
      uplinkMesh.geometry = new THREE.TubeGeometry(uplinkCurve, 64, 0.058, 10, false);
      uplinkStream.curve = uplinkCurve;
    }
    if (Math.abs(officeOffsetY - lastOfficeY) > 0.002) {
      lastOfficeY = officeOffsetY;
      downlinkCurve = buildDownlinkCurve(officeOffsetY);
      downlinkMesh.geometry.dispose();
      downlinkMesh.geometry = new THREE.TubeGeometry(downlinkCurve, 64, 0.058, 10, false);
      downlinkStream.curve = downlinkCurve;
    }
  };

  let packetsVisible = true;
  const setPacketsVisible = (visible: boolean) => {
    packetsVisible = visible;
    streams.forEach((s) => {
      s.meshes.forEach((m) => {
        m.visible = visible;
      });
    });
  };

  const tempPos = new THREE.Vector3();
  const animate = (dt: number, elapsed: number) => {
    globeWire.rotation.y = elapsed * 0.55;
    globeRing.rotation.z = elapsed * 0.4;
    cloudGroup.position.y = 1.65 + Math.sin(elapsed * 1.6) * 0.06;

    if (!packetsVisible) return;
    streams.forEach((stream) => {
      for (let i = 0; i < stream.meshes.length; i++) {
        stream.offsets[i] = (stream.offsets[i] + dt * stream.speed) % 1;
        stream.curve.getPointAt(stream.offsets[i], tempPos);
        stream.meshes[i].position.copy(tempPos);
      }
    });
  };

  return {
    plantCablesGroup,
    bridgeGroup,
    cloudGroup,
    globeRing,
    globeWire,
    setPacketsVisible,
    updateExplode,
    animate,
    interactiveTargets,
  };
}
