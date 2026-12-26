const rod = document.querySelector('#rod');
const demoStage = document.querySelector('#stage');
const board = document.querySelector('.board');
const zoneLabel = document.querySelector('#zone-label');
const rodStatus = document.querySelector('#rod-status');
const offer = document.querySelector('#offer');
const guide = document.querySelector('#guide');
const withdraw = document.querySelector('#withdraw');
const reset = document.querySelector('#reset');
const steps = [...document.querySelectorAll('.steps li')];
const targetButtons = [...document.querySelectorAll('.branch-switch button[data-target]')];
const startingPosition = 8;
let target = 'offer'; // 'offer' | 'guide'
let pending = null;
let progressTimer = null;

function positionZone() {
  if (rod.valueAsNumber >= 78) return 'inside';
  if (rod.valueAsNumber <= 67) return 'outside';
  return 'edge';
}

function setTarget(next) {
  target = next === 'guide' ? 'guide' : 'offer';
  board.dataset.target = target;
  zoneLabel.textContent = target === 'guide' ? '指路区' : '递伞区';
  targetButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.target === target));
  });
  updateDesk();
}

function clearPending() {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
  window.setStageProgress?.(0, null);
  if (!pending) return;
  clearTimeout(pending.timer);
  pending = null;
}

function updateDesk() {
  const scene = demoStage.dataset.scene;
  const zone = positionZone();
  const canWithdraw = scene === 'TAKE' || scene === 'HOLD';
  const playing = scene === 'WALK' || scene === 'END';
  const activeStep = { WAIT: 0, TAKE: 1, HOLD: 2, WALK: 3, END: 3 }[scene];
  const zoneName = target === 'guide' ? '指路区' : '递伞区';

  offer.hidden = scene !== 'WAIT';
  if (guide) guide.hidden = scene !== 'WAIT';
  withdraw.hidden = !canWithdraw;
  rod.disabled = playing;
  targetButtons.forEach(btn => { btn.disabled = scene !== 'WAIT'; });
  board.dataset.zone = zone;
  steps.forEach((step, index) => {
    step.classList.toggle('complete', index < activeStep);
    if (index === activeStep) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });

  const location = zone === 'inside' ? `在${zoneName}` : zone === 'edge' ? `在${zoneName}边缘`
    : rod.valueAsNumber <= startingPosition ? '在起点' : `在${zoneName}外`;
  rod.setAttribute('aria-valuetext', location);
  rodStatus.textContent = pending?.type === 'OFFER' ? '保持片刻，等待影偶接伞'
    : pending?.type === 'GUIDE' ? '保持片刻，等待影偶辨路'
    : pending?.type === 'WITHDRAW' ? '正在确认收杆' : `纸杆${location}`;
}

function detectRod() {
  const scene = demoStage.dataset.scene;
  const zone = positionZone();
  const entryType = target === 'guide' ? 'GUIDE' : 'OFFER';
  const type = scene === 'WAIT' && zone === 'inside' ? entryType
    : ['TAKE', 'HOLD'].includes(scene) && zone === 'outside' ? 'WITHDRAW' : null;
  if (type !== pending?.type) {
    clearPending();
    if (type) {
      const duration = type === 'WITHDRAW' ? 200 : 500;
      const mode = type === 'GUIDE' ? 'guide' : type === 'OFFER' ? 'offer' : 'withdraw';
      const started = performance.now();
      progressTimer = setInterval(() => {
        window.setStageProgress?.((performance.now() - started) / duration, mode);
      }, 30);
      const timer = setTimeout(() => {
        clearPending();
        window.handleAction({ type, at: performance.now(), source: '滑杆模拟' });
        updateDesk();
      }, duration);
      pending = { type, timer };
    }
  }
  updateDesk();
}

function moveRod(value) {
  rod.value = value;
  detectRod();
}

targetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    setTarget(btn.dataset.target);
    detectRod();
  });
});
rod.addEventListener('input', detectRod);
offer.addEventListener('click', () => {
  setTarget('offer');
  moveRod(94);
});
guide?.addEventListener('click', () => {
  setTarget('guide');
  moveRod(94);
});
withdraw.addEventListener('click', () => moveRod(startingPosition));
reset.addEventListener('click', () => {
  clearPending();
  rod.value = startingPosition;
  window.resetScene();
  updateDesk();
});
new MutationObserver(updateDesk).observe(demoStage, { attributeFilter: ['data-scene'] });
if (new URLSearchParams(location.search).has('debug')) {
  document.querySelector('#debug').hidden = false;
}
if (new URLSearchParams(location.search).get('exhibition') === '1') {
  window.shadowRecords?.toggleExhibition(true);
}
updateDesk();
