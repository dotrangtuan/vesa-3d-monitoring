import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { CAMERA_PRESETS, HOTSPOTS, type HotspotInfo, type PresetKey } from '../data/systemData';
import { buildNetworkBridge, type NetworkBridgeRefs } from './buildNetworkBridge';
import { buildOfficeZone, type OfficeZoneRefs } from './buildOfficeZone';
import { buildPlantZone, type PlantZoneRefs } from './buildPlantZone';

export class VesaSceneManager {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private controls: OrbitControls;

  private plant: PlantZoneRefs;
  private office: OfficeZoneRefs;
  private network: NetworkBridgeRefs;

  private cam1RT: THREE.WebGLRenderTarget;
  private cam2RT: THREE.WebGLRenderTarget;
  private cam1ReadRT: THREE.WebGLRenderTarget;
  private cam2ReadRT: THREE.WebGLRenderTarget;
  private pixelBuf1: Uint8Array;
  private pixelBuf2: Uint8Array;
  private readWidth = 640;
  private readHeight = 360;
  private lastModalReadMs = 0;

  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;

  private labelObjects: { obj: CSS2DObject; el: HTMLButtonElement; hotspotId: string }[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = new THREE.Vector2();

  private isNight = false;
  private isExploded = false;
  private explodeFactor = 0;
  private fovVisible = true;
  private labelsVisible = true;
  private vmsModalOpen = false;
  private vmsCanvas1: HTMLCanvasElement | null = null;
  private vmsCanvas2: HTMLCanvasElement | null = null;

  private cam1BaseEuler = new THREE.Euler();
  private cam2BaseEuler = new THREE.Euler();
  private cam1PanOffset = 0;
  private cam2PanOffset = 0;

  private flying = false;
  private flyTargetPos = new THREE.Vector3();
  private flyTargetLook = new THREE.Vector3();

  private clock = new THREE.Clock();
  private rafId = 0;
  private onHotspotSelect: (info: HotspotInfo) => void;

  constructor(container: HTMLElement, onHotspotSelect: (info: HotspotInfo) => void) {
    this.container = container;
    this.onHotspotSelect = onHotspotSelect;

    // Scene & Crisp Daylight Atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.Fog(0xdbeafe, 36, 76);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
    this.camera.position.set(...CAMERA_PRESETS.overview.position);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    // CSS2D Label Overlay Renderer
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(this.labelRenderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.target.set(...CAMERA_PRESETS.overview.target);
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 42;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.addEventListener('start', () => {
      this.flying = false;
    });

    // Lighting
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.52);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    this.sunLight.position.set(-14, 22, 16);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 62;
    const d = 18;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Soft Architectural Studio Floor Grid below everything
    const gridHelper = new THREE.GridHelper(48, 48, 0x94a3b8, 0xcbd5e1);
    gridHelper.position.y = -4.2;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    this.scene.add(gridHelper);

    // Live Render Targets for 55" TV inside 3D scene (Linear working space -> toneMapped in main pass)
    this.cam1RT = new THREE.WebGLRenderTarget(640, 360);
    this.cam2RT = new THREE.WebGLRenderTarget(640, 360);

    // Dedicated compact RenderTargets for HTML VMS Live Modal canvas
    this.cam1ReadRT = new THREE.WebGLRenderTarget(this.readWidth, this.readHeight);
    this.cam2ReadRT = new THREE.WebGLRenderTarget(this.readWidth, this.readHeight);
    this.pixelBuf1 = new Uint8Array(this.readWidth * this.readHeight * 4);
    this.pixelBuf2 = new Uint8Array(this.readWidth * this.readHeight * 4);

    // Build 3D Diorama Zones
    this.plant = buildPlantZone();
    this.cam1BaseEuler.copy(this.plant.cam1Head.rotation);
    this.cam2BaseEuler.copy(this.plant.cam2Head.rotation);
    this.scene.add(this.plant.group);

    this.office = buildOfficeZone(this.cam1RT.texture, this.cam2RT.texture);
    this.scene.add(this.office.group);

    this.network = buildNetworkBridge(
      this.plant.cam1CableStart,
      this.plant.cam2CableStart,
      this.plant.switchPort1,
      this.plant.switchPort2,
      this.plant.switchUplink,
      this.office.cableTargetPoint
    );
    this.plant.group.add(this.network.plantCablesGroup);
    this.scene.add(this.network.bridgeGroup);

    // Build 3D Hotspot Floating Badges (matching the clean blue pills in reference diagram)
    this.buildHotspotLabels();

    // Pointer Interaction on 3D Meshes
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('resize', this.handleResize);

    this.animate();
  }

  private buildHotspotLabels() {
    HOTSPOTS.forEach((spot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-3d-badge';
      btn.innerHTML = `<span class="h-dot"></span><span class="h-text"><strong>${spot.badgeText}</strong>${
        spot.subText ? `<small>${spot.subText}</small>` : ''
      }</span>`;
      btn.style.pointerEvents = 'auto';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectHotspot(spot.id);
      });

      const labelObj = new CSS2DObject(btn);
      labelObj.position.set(...spot.worldPos);

      // Attach to appropriate zone group so labels track exploded view smoothly
      if (spot.id === 'internet') {
        this.network.bridgeGroup.add(labelObj);
      } else if (spot.id === 'office' || spot.id === 'tv55') {
        this.office.group.add(labelObj);
      } else {
        this.plant.group.add(labelObj);
      }

      this.labelObjects.push({ obj: labelObj, el: btn, hotspotId: spot.id });
    });
  }

  public selectHotspot(id: string) {
    const spot = HOTSPOTS.find((h) => h.id === id);
    if (!spot) return;

    this.labelObjects.forEach((l) => {
      l.el.classList.toggle('selected', l.hotspotId === id);
    });

    this.flyToPreset(spot.preset);
    this.onHotspotSelect(spot);
  }

  public clearHotspotHighlight() {
    this.labelObjects.forEach((l) => l.el.classList.remove('selected'));
  }

  public flyToPreset(preset: PresetKey) {
    const cfg = CAMERA_PRESETS[preset];
    this.flyTargetPos.set(...cfg.position);
    this.flyTargetLook.set(...cfg.target);
    this.flying = true;
  }

  public setFovVisible(visible: boolean) {
    this.fovVisible = visible;
    this.plant.cam1FovMesh.visible = visible;
    this.plant.cam2FovMesh.visible = visible;
  }

  public setPacketsVisible(visible: boolean) {
    this.network.setPacketsVisible(visible);
  }

  public setLabelsVisible(visible: boolean) {
    this.labelsVisible = visible;
    this.labelObjects.forEach((l) => {
      l.obj.visible = visible;
      l.el.style.display = visible ? 'inline-flex' : 'none';
    });
  }

  public setExploded(exploded: boolean) {
    this.isExploded = exploded;
  }

  public setNightMode(night: boolean) {
    this.isNight = night;
    const bgHex = night ? 0x071226 : 0xdbeafe;
    this.scene.background = new THREE.Color(bgHex);
    (this.scene.fog as THREE.Fog).color.setHex(bgHex);

    this.ambientLight.intensity = night ? 0.24 : 0.52;
    this.hemiLight.intensity = night ? 0.32 : 0.72;
    this.sunLight.intensity = night ? 0.35 : 1.85;
    this.sunLight.color.setHex(night ? 0x93c5fd : 0xfffbeb);

    this.plant.outdoorSpotLight.intensity = night ? 3.8 : 0.0;
    this.plant.roomLight.intensity = night ? 1.85 : 1.4;
    this.office.officeLight.intensity = night ? 1.75 : 1.35;

    const winMat = this.office.windowSkyMesh.material as THREE.MeshBasicMaterial;
    winMat.map = night ? this.office.windowNightTex : this.office.windowDayTex;
    winMat.needsUpdate = true;

    // Make camera FOV IR cones glow stronger in night mode
    const m1 = this.plant.cam1FovMesh.material as THREE.MeshBasicMaterial;
    const m2 = this.plant.cam2FovMesh.material as THREE.MeshBasicMaterial;
    m1.color.setHex(night ? 0x4ade80 : 0x38bdf8);
    m1.opacity = night ? 0.22 : 0.12;
    m2.color.setHex(night ? 0x4ade80 : 0x38bdf8);
    m2.opacity = night ? 0.2 : 0.11;
  }

  public panCamera(camNum: 1 | 2, dir: 'left' | 'right' | 'center') {
    const step = 0.18;
    if (camNum === 1) {
      this.cam1PanOffset =
        dir === 'center' ? 0 : THREE.MathUtils.clamp(this.cam1PanOffset + (dir === 'left' ? step : -step), -0.55, 0.55);
      this.plant.cam1Head.rotation.set(
        this.cam1BaseEuler.x,
        this.cam1BaseEuler.y + this.cam1PanOffset,
        this.cam1BaseEuler.z
      );
    } else {
      this.cam2PanOffset =
        dir === 'center' ? 0 : THREE.MathUtils.clamp(this.cam2PanOffset + (dir === 'left' ? step : -step), -0.55, 0.55);
      this.plant.cam2Head.rotation.set(
        this.cam2BaseEuler.x,
        this.cam2BaseEuler.y + this.cam2PanOffset,
        this.cam2BaseEuler.z
      );
    }
  }

  public setVmsModalTargets(open: boolean, c1: HTMLCanvasElement | null, c2: HTMLCanvasElement | null) {
    this.vmsModalOpen = open;
    this.vmsCanvas1 = c1;
    this.vmsCanvas2 = c2;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // Ignore orbit drag

    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    const allTargets = [
      ...this.plant.interactiveTargets,
      ...this.office.interactiveTargets,
      ...this.network.interactiveTargets,
    ];
    const meshes = allTargets.map((t) => t.mesh);
    const hits = this.raycaster.intersectObjects(meshes, true);
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        const match = allTargets.find((t) => t.mesh === obj);
        if (match) {
          this.selectHotspot(match.hotspotId);
          return;
        }
        obj = obj.parent;
      }
    }
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
  };

  private static readonly SRGB_LUT = (() => {
    const lut = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      const lin = i / 255;
      const srgb = lin <= 0.0031308 ? lin * 12.92 : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
      lut[i] = Math.min(255, Math.max(0, Math.round(srgb * 255)));
    }
    return lut;
  })();

  private drawReadTargetToCanvas(rt: THREE.WebGLRenderTarget, buf: Uint8Array, canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.renderer.readRenderTargetPixels(rt, 0, 0, this.readWidth, this.readHeight, buf);
    const imgData = ctx.createImageData(this.readWidth, this.readHeight);
    const dst = imgData.data;
    const lut = VesaSceneManager.SRGB_LUT;
    const rowBytes = this.readWidth * 4;
    // Flip Y from WebGL bottom-up coordinates to Canvas top-down and apply Linear->sRGB LUT
    for (let y = 0; y < this.readHeight; y++) {
      const srcRow = (this.readHeight - 1 - y) * rowBytes;
      const dstRow = y * rowBytes;
      for (let x = 0; x < rowBytes; x += 4) {
        dst[dstRow + x] = lut[buf[srcRow + x]];
        dst[dstRow + x + 1] = lut[buf[srcRow + x + 1]];
        dst[dstRow + x + 2] = lut[buf[srcRow + x + 2]];
        dst[dstRow + x + 3] = 255;
      }
    }
    if (canvas.width !== this.readWidth || canvas.height !== this.readHeight) {
      canvas.width = this.readWidth;
      canvas.height = this.readHeight;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  private renderVirtualCameraFeeds(nowMs: number) {
    // Hide FOV cones temporarily so CCTV feeds show clean scene without blue frustum triangles blocking lens
    this.plant.cam1FovMesh.visible = false;
    this.plant.cam2FovMesh.visible = false;

    this.plant.cam1Camera.updateMatrixWorld();
    this.plant.cam2Camera.updateMatrixWorld();

    // Render directly onto 55" 3D TV textures
    this.renderer.setRenderTarget(this.cam1RT);
    this.renderer.render(this.scene, this.plant.cam1Camera);

    this.renderer.setRenderTarget(this.cam2RT);
    this.renderer.render(this.scene, this.plant.cam2Camera);

    // Also update VMS Modal HTML canvases at ~15fps when modal is open
    if (this.vmsModalOpen && this.vmsCanvas1 && this.vmsCanvas2 && nowMs - this.lastModalReadMs > 66) {
      this.lastModalReadMs = nowMs;
      this.renderer.setRenderTarget(this.cam1ReadRT);
      this.renderer.render(this.scene, this.plant.cam1Camera);
      this.drawReadTargetToCanvas(this.cam1ReadRT, this.pixelBuf1, this.vmsCanvas1);

      this.renderer.setRenderTarget(this.cam2ReadRT);
      this.renderer.render(this.scene, this.plant.cam2Camera);
      this.drawReadTargetToCanvas(this.cam2ReadRT, this.pixelBuf2, this.vmsCanvas2);
    }

    this.renderer.setRenderTarget(null);
    this.plant.cam1FovMesh.visible = this.fovVisible;
    this.plant.cam2FovMesh.visible = this.fovVisible;
  }

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const nowMs = performance.now();

    // Smoothly animate Exploded Tier Separation
    const targetExplode = this.isExploded ? 1 : 0;
    if (Math.abs(this.explodeFactor - targetExplode) > 0.001) {
      this.explodeFactor = THREE.MathUtils.lerp(this.explodeFactor, targetExplode, Math.min(1, dt * 6));
      const plantY = this.explodeFactor * 1.15;
      const officeY = -this.explodeFactor * 1.15;
      this.plant.group.position.y = plantY;
      this.office.group.position.y = officeY;
      this.network.updateExplode(plantY, officeY);
    }

    // Water gentle ripple drift
    this.plant.waterTexture.offset.x = (elapsed * 0.025) % 1;
    this.plant.waterTexture.offset.y = (elapsed * 0.015) % 1;

    // Spin blower cooling fans
    this.plant.blowerFans.forEach((fan) => {
      fan.rotation.z += dt * 7.5;
    });

    // Subtle status LED pulse
    this.plant.blinkLeds.forEach((led, idx) => {
      const mat = led.material as THREE.MeshBasicMaterial;
      const on = Math.sin(elapsed * 5 + idx * 1.7) > -0.35;
      mat.opacity = on ? 1.0 : 0.35;
      mat.transparent = true;
    });

    // Animate network data packets & Internet cloud hub
    this.network.animate(dt, elapsed);

    // Smooth camera flight
    if (this.flying) {
      const alpha = Math.min(1, dt * 4.5);
      this.camera.position.lerp(this.flyTargetPos, alpha);
      this.controls.target.lerp(this.flyTargetLook, alpha);
      if (
        this.camera.position.distanceTo(this.flyTargetPos) < 0.04 &&
        this.controls.target.distanceTo(this.flyTargetLook) < 0.04
      ) {
        this.flying = false;
      }
    }

    this.controls.update();

    // Render live CCTV feeds onto 3D TV & optional VMS modal
    this.renderVirtualCameraFeeds(nowMs);

    // Main Scene Render
    this.renderer.render(this.scene, this.camera);
    if (this.labelsVisible) {
      this.labelRenderer.render(this.scene, this.camera);
    }
  };

  public getIsNight(): boolean {
    return this.isNight;
  }

  public dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.cam1RT.dispose();
    this.cam2RT.dispose();
    this.cam1ReadRT.dispose();
    this.cam2ReadRT.dispose();
    this.renderer.dispose();
  }
}
