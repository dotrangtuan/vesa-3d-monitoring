import './style.css';
import { HOTSPOTS, TOUR_STEPS, type HotspotInfo, type PresetKey } from './data/systemData';
import { VesaSceneManager } from './scene/VesaSceneManager';

const canvasContainer = document.getElementById('canvas-container')!;
const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));

const inspectorCard = document.getElementById('inspector-card')!;
const inspectorZone = document.getElementById('inspector-zone')!;
const inspectorTitle = document.getElementById('inspector-title')!;
const inspectorDesc = document.getElementById('inspector-desc')!;
const inspectorSpecs = document.getElementById('inspector-specs')!;
const inspectorActions = document.getElementById('inspector-actions')!;

const tourStepBadge = document.getElementById('tour-step-badge')!;
const tourDotsContainer = document.getElementById('tour-dots')!;
const tourTitle = document.getElementById('tour-title')!;
const tourDesc = document.getElementById('tour-desc')!;
const tourPrevBtn = document.getElementById('tour-prev')!;
const tourNextBtn = document.getElementById('tour-next')!;
const tourAutoBtn = document.getElementById('tour-auto')!;
const tourAutoIcon = document.getElementById('tour-auto-icon')!;
const tourAutoLabel = document.getElementById('tour-auto-label')!;

const vmsModal = document.getElementById('vms-modal')!;
const vmsGrid = document.getElementById('vms-grid')!;
const vmsBox1 = document.getElementById('vms-box-1')!;
const vmsBox2 = document.getElementById('vms-box-2')!;
const vmsSubpanel = document.getElementById('vms-subpanel')!;
const vmsCanvas1 = document.getElementById('vms-canvas-1') as HTMLCanvasElement;
const vmsCanvas2 = document.getElementById('vms-canvas-2') as HTMLCanvasElement;
const vmsClock = document.getElementById('vms-clock')!;
const introModal = document.getElementById('intro-modal')!;
const introCompGrid = document.getElementById('intro-comp-grid')!;

let currentStepIdx = 0;
let autoPlayTimer: number | null = null;
let fovVisible = true;
let packetsVisible = true;
let labelsVisible = true;
let isExploded = false;

function setActivePresetButton(preset: PresetKey) {
  presetButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === preset);
  });
}

function showInspector(spot: HotspotInfo) {
  inspectorZone.textContent = spot.zone;
  inspectorTitle.textContent = spot.title;
  inspectorDesc.textContent = spot.description;
  inspectorSpecs.innerHTML = spot.specs
    .map(
      (s) => `
      <div class="spec-box">
        <span>${s.label}</span>
        <strong>${s.value}</strong>
      </div>`
    )
    .join('');

  inspectorActions.innerHTML = '';
  if (spot.canOpenVms) {
    const vmsBtn = document.createElement('button');
    vmsBtn.className = 'inspector-btn';
    vmsBtn.textContent = 'Mở Live View TV 55"';
    vmsBtn.onclick = () => openVmsModal();
    inspectorActions.appendChild(vmsBtn);
  }
  if (spot.canToggleDayNight) {
    const irBtn = document.createElement('button');
    irBtn.className = 'inspector-btn secondary';
    irBtn.textContent = sceneManager.getIsNight() ? 'Chuyển Ban ngày' : 'Thử Hồng ngoại Đêm';
    irBtn.onclick = () => {
      toggleNightMode();
      irBtn.textContent = sceneManager.getIsNight() ? 'Chuyển Ban ngày' : 'Thử Hồng ngoại Đêm';
    };
    inspectorActions.appendChild(irBtn);
  }
  inspectorCard.classList.remove('hidden');
  setActivePresetButton(spot.preset);
}

const sceneManager = new VesaSceneManager(canvasContainer, (spot) => {
  showInspector(spot);
});

// Preset Bar Events
presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAutoTour();
    const preset = btn.dataset.preset as PresetKey;
    setActivePresetButton(preset);
    sceneManager.flyToPreset(preset);
    if (preset === 'overview') {
      inspectorCard.classList.add('hidden');
      sceneManager.clearHotspotHighlight();
    }
  });
});

document.getElementById('btn-close-inspector')?.addEventListener('click', () => {
  inspectorCard.classList.add('hidden');
  sceneManager.clearHotspotHighlight();
});

// Benefits Card Collapse
document.getElementById('btn-toggle-benefits')?.addEventListener('click', (e) => {
  const card = document.getElementById('benefits-card')!;
  card.classList.toggle('collapsed');
  (e.currentTarget as HTMLButtonElement).textContent = card.classList.contains('collapsed') ? '+' : '−';
});

// Right Toolbar Visual Toggles
const toggleFovBtn = document.getElementById('toggle-fov')!;
toggleFovBtn.addEventListener('click', () => {
  fovVisible = !fovVisible;
  sceneManager.setFovVisible(fovVisible);
  toggleFovBtn.classList.toggle('active', fovVisible);
});

const togglePacketsBtn = document.getElementById('toggle-packets')!;
togglePacketsBtn.addEventListener('click', () => {
  packetsVisible = !packetsVisible;
  sceneManager.setPacketsVisible(packetsVisible);
  togglePacketsBtn.classList.toggle('active', packetsVisible);
});

const toggleLabelsBtn = document.getElementById('toggle-labels')!;
toggleLabelsBtn.addEventListener('click', () => {
  labelsVisible = !labelsVisible;
  sceneManager.setLabelsVisible(labelsVisible);
  toggleLabelsBtn.classList.toggle('active', labelsVisible);
});

const toggleNightBtn = document.getElementById('toggle-night')!;
function toggleNightMode() {
  const next = !sceneManager.getIsNight();
  sceneManager.setNightMode(next);
  document.body.classList.toggle('night-mode', next);
  toggleNightBtn.classList.toggle('active', next);
}
toggleNightBtn.addEventListener('click', toggleNightMode);

const toggleExplodeBtn = document.getElementById('toggle-explode')!;
toggleExplodeBtn.addEventListener('click', () => {
  isExploded = !isExploded;
  sceneManager.setExploded(isExploded);
  toggleExplodeBtn.classList.toggle('active', isExploded);
});

document.getElementById('btn-reset-view')?.addEventListener('click', () => {
  stopAutoTour();
  setActivePresetButton('overview');
  sceneManager.flyToPreset('overview');
  sceneManager.clearHotspotHighlight();
  inspectorCard.classList.add('hidden');
});

// =========================================
// GUIDED PRESENTATION TOUR
// =========================================
function renderTourDots() {
  tourDotsContainer.innerHTML = TOUR_STEPS.map(
    (_, idx) =>
      `<button class="step-dot ${idx === currentStepIdx ? 'active' : ''}" data-step="${idx}" aria-label="Bước ${
        idx + 1
      }"></button>`
  ).join('');
  tourDotsContainer.querySelectorAll<HTMLButtonElement>('.step-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      stopAutoTour();
      applyTourStep(Number(dot.dataset.step));
    });
  });
}

function applyTourStep(idx: number) {
  currentStepIdx = (idx + TOUR_STEPS.length) % TOUR_STEPS.length;
  const step = TOUR_STEPS[currentStepIdx];
  tourStepBadge.textContent = `BƯỚC ${currentStepIdx + 1} / ${TOUR_STEPS.length}`;
  tourTitle.textContent = step.title;
  tourDesc.textContent = step.description;
  renderTourDots();

  if (step.hotspotId) {
    sceneManager.selectHotspot(step.hotspotId);
  } else {
    setActivePresetButton(step.preset);
    sceneManager.flyToPreset(step.preset);
    sceneManager.clearHotspotHighlight();
    inspectorCard.classList.add('hidden');
  }
}

function stopAutoTour() {
  if (autoPlayTimer !== null) {
    window.clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    tourAutoBtn.classList.remove('playing');
    tourAutoIcon.textContent = '▶';
    tourAutoLabel.textContent = 'Tự động';
  }
}

tourPrevBtn.addEventListener('click', () => {
  stopAutoTour();
  applyTourStep(currentStepIdx - 1);
});

tourNextBtn.addEventListener('click', () => {
  stopAutoTour();
  applyTourStep(currentStepIdx + 1);
});

tourAutoBtn.addEventListener('click', () => {
  if (autoPlayTimer !== null) {
    stopAutoTour();
    return;
  }
  tourAutoBtn.classList.add('playing');
  tourAutoIcon.textContent = '⏸';
  tourAutoLabel.textContent = 'Tạm dừng';
  applyTourStep(currentStepIdx + 1);
  autoPlayTimer = window.setInterval(() => {
    applyTourStep(currentStepIdx + 1);
  }, 4800);
});

renderTourDots();

// =========================================
// VESA VMS LIVE MONITOR MODAL
// =========================================
function openVmsModal() {
  stopAutoTour();
  vmsModal.classList.remove('hidden');
  sceneManager.setVmsModalTargets(true, vmsCanvas1, vmsCanvas2);
}

function closeVmsModal() {
  vmsModal.classList.add('hidden');
  sceneManager.setVmsModalTargets(false, null, null);
}

document.getElementById('btn-open-vms')?.addEventListener('click', openVmsModal);
document.getElementById('btn-close-vms')?.addEventListener('click', closeVmsModal);
vmsModal.addEventListener('click', (e) => {
  if (e.target === vmsModal) closeVmsModal();
});

const vmsNavItems = Array.from(document.querySelectorAll<HTMLButtonElement>('.vms-nav-item'));
vmsNavItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    vmsNavItems.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.vmsView;

    if (view === 'split') {
      vmsSubpanel.classList.add('hidden');
      vmsGrid.classList.remove('hidden', 'single');
      vmsGrid.classList.add('split');
      vmsBox1.classList.remove('hidden');
      vmsBox2.classList.remove('hidden');
    } else if (view === 'cam1') {
      vmsSubpanel.classList.add('hidden');
      vmsGrid.classList.remove('hidden', 'split');
      vmsGrid.classList.add('single');
      vmsBox1.classList.remove('hidden');
      vmsBox2.classList.add('hidden');
    } else if (view === 'cam2') {
      vmsSubpanel.classList.add('hidden');
      vmsGrid.classList.remove('hidden', 'split');
      vmsGrid.classList.add('single');
      vmsBox1.classList.add('hidden');
      vmsBox2.classList.remove('hidden');
    } else if (view === 'playback') {
      vmsGrid.classList.add('hidden');
      vmsSubpanel.classList.remove('hidden');
      vmsSubpanel.innerHTML = `
        <h3>Ghi hình &amp; Lưu trữ dữ liệu (NVR Playback)</h3>
        <p style="font-size:13px;color:#cbd5e1;margin-bottom:14px;">
          Hệ thống tự động ghi hình liên tục 24/7 theo chuẩn nén H.265 từ cả 2 kênh Camera tại trạm xử lý và đồng bộ chỉ mục thời gian về văn phòng VESA Hà Nội.
        </p>
        <div class="alarm-list">
          <div class="alarm-row"><span><strong>CAM 01 — Bể xử lý</strong> • Bản ghi liên tục hôm nay</span><span style="color:#4ade80;">00:00 → Hiện tại (1080p)</span></div>
          <div class="alarm-row"><span><strong>CAM 02 — Nhà điều hành</strong> • Bản ghi liên tục hôm nay</span><span style="color:#4ade80;">00:00 → Hiện tại (1080p)</span></div>
          <div class="alarm-row"><span><strong>Chính sách lưu trữ</strong> • Vòng lặp thông minh</span><span style="color:#7dd3fc;">30 ngày (Ổ cứng 4TB)</span></div>
        </div>
      `;
    } else if (view === 'alarm') {
      vmsGrid.classList.add('hidden');
      vmsSubpanel.classList.remove('hidden');
      vmsSubpanel.innerHTML = `
        <h3>Nhật ký Cảnh báo &amp; Trạng thái Thiết bị (Alarm)</h3>
        <div class="alarm-list">
          <div class="alarm-row"><span><strong>[Bình thường]</strong> Switch mạng 8 cổng kết nối Internet ổn định (142 ms)</span><span style="color:#4ade80;">ONLINE</span></div>
          <div class="alarm-row"><span><strong>[Camera 1]</strong> Phát hiện chuyển động khu vực lan can bể xử lý</span><span style="color:#7dd3fc;">Đã lưu clip 30s</span></div>
          <div class="alarm-row"><span><strong>[Camera 2]</strong> Tủ điện PLC #3 &amp; 2 Máy thổi khí vận hành bình thường</span><span style="color:#4ade80;">OK</span></div>
        </div>
      `;
    }
  });
});

// Interactive PTZ Test inside VMS Modal (rotates the actual 3D camera meshes!)
document.querySelectorAll<HTMLButtonElement>('.ptz-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cam = Number(btn.dataset.cam) as 1 | 2;
    const dir = btn.dataset.dir as 'left' | 'right' | 'center';
    sceneManager.panCamera(cam, dir);
  });
});

window.setInterval(() => {
  const now = new Date();
  vmsClock.textContent = now.toLocaleTimeString('vi-VN', { hour12: false });
}, 1000);

// =========================================
// SYSTEM INTRO & ARCHITECTURE MODAL
// =========================================
function populateIntroComponents() {
  introCompGrid.innerHTML = HOTSPOTS.map(
    (h) => `
    <div class="comp-item" data-jump-hotspot="${h.id}">
      <strong>${h.title}</strong>
      <p>${h.description}</p>
    </div>`
  ).join('');

  introCompGrid.querySelectorAll<HTMLElement>('.comp-item').forEach((item) => {
    item.addEventListener('click', () => {
      const id = item.dataset.jumpHotspot!;
      introModal.classList.add('hidden');
      sceneManager.selectHotspot(id);
    });
  });
}

populateIntroComponents();

document.getElementById('btn-open-intro')?.addEventListener('click', () => {
  stopAutoTour();
  introModal.classList.remove('hidden');
});
document.getElementById('btn-close-intro')?.addEventListener('click', () => {
  introModal.classList.add('hidden');
});
introModal.addEventListener('click', (e) => {
  if (e.target === introModal) introModal.classList.add('hidden');
});

// Escape closes active modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeVmsModal();
    introModal.classList.add('hidden');
  }
});
