import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function makeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  return tex;
}

export function createConcreteTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#a7adb3';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 135 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgba(${v},${v},${v + 2},0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(70,78,86,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  return makeTexture(c, 4, 4);
}

export function createHatchCoverTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle diamond tread pattern
  ctx.fillStyle = '#3c495e';
  for (let y = 10; y < 246; y += 18) {
    for (let x = 10; x < 246; x += 18) {
      ctx.fillRect(x, y, 8, 3);
      ctx.fillRect(x + 9, y + 9, 3, 8);
    }
  }
  // Outer bevel frame
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);
  // Center recessed handle/latch
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(108, 118, 40, 20);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(114, 124, 28, 8);
  return makeTexture(c, 1, 1);
}

export function createWaterTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0c7ca1');
  grad.addColorStop(0.5, '#1396b8');
  grad.addColorStop(1, '#0d6f8f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft caustics / ripples
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 36;
    ctx.strokeStyle = `rgba(186, 242, 255, ${0.08 + Math.random() * 0.14})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.45, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }
  return makeTexture(c, 3, 3);
}

export function createTileFloorTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#dcd5ca';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#b9b0a4';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  return makeTexture(c, 5, 5);
}

export function createCabinetTexture(withHmi: boolean): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#c8ccd0';
  ctx.fillRect(0, 0, 256, 512);

  // Double door vertical seam & border
  ctx.strokeStyle = '#8b929a';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 496);
  ctx.beginPath();
  ctx.moveTo(128, 12);
  ctx.lineTo(128, 500);
  ctx.stroke();

  // Blue top nameplate
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(54, 24, 36, 14);
  ctx.fillRect(166, 24, 36, 14);

  // Indicator lamps rows
  const colors = ['#22c55e', '#ef4444', '#f59e0b', '#22c55e'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const lx = 26 + col * 22;
      const ly = 64 + row * 40;
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(lx, ly, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors[(row + col) % colors.length];
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (withHmi) {
    // Blue HMI Touch Panel on right door
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(142, 62, 92, 68);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(148, 68, 80, 56);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(154, 74, 32, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(154, 90, 68, 8);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(154, 104, 48, 8);
  } else {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const lx = 148 + col * 22;
        const ly = 64 + row * 40;
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colors[(row * 2 + col + 1) % colors.length];
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Cabinet door latches
  ctx.fillStyle = '#334155';
  ctx.fillRect(114, 240, 8, 36);
  ctx.fillRect(134, 240, 8, 36);

  // Ventilation louvers at bottom
  ctx.fillStyle = '#64748b';
  for (let y = 390; y < 470; y += 10) {
    ctx.fillRect(28, y, 80, 4);
    ctx.fillRect(148, y, 80, 4);
  }

  return makeTexture(c, 1, 1);
}

export function createSwitchFaceplateTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 128);
  ctx.fillStyle = '#141923';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 120);

  // Left brand label
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('VESA-SW8G', 22, 42);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('8-PORT GIGABIT', 22, 64);

  // Power & Link LEDs
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(32, 92, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(54, 92, 6, 0, Math.PI * 2);
  ctx.fill();

  // 8 RJ45 Ports
  for (let i = 0; i < 8; i++) {
    const px = 172 + i * 40;
    ctx.fillStyle = '#090d14';
    ctx.fillRect(px, 34, 30, 32);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, 34, 30, 32);
    // Gold pins inside RJ45
    ctx.fillStyle = '#fbbf24';
    for (let p = 0; p < 5; p++) {
      ctx.fillRect(px + 5 + p * 4, 38, 2, 7);
    }
    // Status LED below each port
    ctx.fillStyle = i < 2 || i === 7 ? '#22d3ee' : '#1e293b';
    ctx.fillRect(px + 8, 76, 14, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px monospace';
    ctx.fillText(`${i + 1}`, px + 11, 102);
  }
  return makeTexture(c, 1, 1);
}

export function createWoodTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#c99e70';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 4) {
    const tone = Math.sin(y * 0.06) * 12;
    ctx.fillStyle = `rgba(${165 + tone}, ${118 + tone}, ${72 + tone}, 0.28)`;
    ctx.fillRect(0, y, 512, 3);
  }
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = 'rgba(110, 72, 38, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const y0 = Math.random() * 512;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + 12, 340, y0 - 12, 512, y0 + 4);
    ctx.stroke();
  }
  return makeTexture(c, 2, 1);
}

export function createVesaPoloTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#15346b';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle fabric weave
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 256, 1);
  }

  // Crisp VESA text on upper back so it stays clearly above chair backrest
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 50px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VESA', 128, 74);

  return makeTexture(c, 1, 1);
}

export function createSkylineWindowTexture(night = false): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  if (night) {
    sky.addColorStop(0, '#07142b');
    sky.addColorStop(0.6, '#0f274d');
    sky.addColorStop(1, '#1e3a5f');
  } else {
    sky.addColorStop(0, '#8cc8f5');
    sky.addColorStop(0.65, '#c8e6fb');
    sky.addColorStop(1, '#e8f4fc');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Hanoi skyline silhouettes
  const buildings = [
    { x: 10, w: 62, h: 250 },
    { x: 78, w: 54, h: 310 },
    { x: 138, w: 72, h: 220 },
    { x: 215, w: 68, h: 350 },
    { x: 290, w: 58, h: 270 },
    { x: 355, w: 76, h: 300 },
    { x: 438, w: 66, h: 240 },
  ];
  for (const b of buildings) {
    const by = 512 - b.h;
    ctx.fillStyle = night ? '#0e1d36' : '#8da9c4';
    ctx.fillRect(b.x, by, b.w, b.h);
    // Windows
    for (let wy = by + 16; wy < 490; wy += 18) {
      for (let wx = b.x + 8; wx < b.x + b.w - 12; wx += 14) {
        if (night) {
          ctx.fillStyle = Math.random() > 0.35 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(56, 189, 248, 0.25)';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        }
        ctx.fillRect(wx, wy, 8, 10);
      }
    }
  }
  return makeTexture(c, 1, 1);
}

/**
 * Creates the VESA VMS TV UI background & sidebar frame texture.
 * Live 3D WebGLRenderTarget feeds sit cleanly inside the two right-hand video bays.
 */
export function createVesaTvUiTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1024, 576);
  // Base dark UI background
  ctx.fillStyle = '#0b1629';
  ctx.fillRect(0, 0, 1024, 576);

  // Left VESA VMS sidebar (0..185px)
  const sideGrad = ctx.createLinearGradient(0, 0, 0, 576);
  sideGrad.addColorStop(0, '#0f2347');
  sideGrad.addColorStop(1, '#091428');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 186, 576);

  // VESA logo header in sidebar
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(36, 40, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('V', 30, 46);
  ctx.font = '800 22px sans-serif';
  ctx.fillText('VESA', 60, 47);

  // Menu items matching reference TV image
  const items = [
    { label: 'Live View', active: true },
    { label: 'Playback', active: false },
    { label: 'Configuration', active: false },
    { label: 'Alarm', active: false },
    { label: 'About', active: false },
  ];
  items.forEach((item, idx) => {
    const y = 84 + idx * 48;
    if (item.active) {
      ctx.fillStyle = '#1d6ce0';
      ctx.fillRect(10, y, 166, 38);
    }
    ctx.fillStyle = item.active ? '#ffffff' : '#94a3b8';
    ctx.font = item.active ? 'bold 17px sans-serif' : '500 16px sans-serif';
    ctx.fillText(item.label, 28, y + 25);
  });

  // Bottom bar inside sidebar
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(28, 536, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px monospace';
  ctx.fillText('HANOI HQ • 24/7', 40, 540);

  // Top bar above video viewports
  ctx.fillStyle = '#0f1c33';
  ctx.fillRect(186, 0, 838, 36);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('CAM 01: Khu vực bể xử lý', 206, 23);
  ctx.fillText('CAM 02: Trong nhà điều hành', 624, 23);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('● LIVE', 948, 23);

  // Bottom playback/grid bar
  ctx.fillStyle = '#0f1c33';
  ctx.fillRect(186, 526, 838, 50);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.strokeRect(430 + i * 44, 538, 28, 24);
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('REC • 1080P H.265', 206, 555);
  ctx.fillText('VESA VMS v4.2', 895, 555);

  return makeTexture(c, 1, 1);
}
