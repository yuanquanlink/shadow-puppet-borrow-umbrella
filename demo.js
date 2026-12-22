const rod = document.querySelector('#rod');
const demoStage = document.querySelector('#stage');
const board = document.querySelector('.board');
const rodStatus = document.querySelector('#rod-status');
const offer = document.querySelector('#offer');
const withdraw = document.querySelector('#withdraw');
const reset = document.querySelector('#reset');
const steps = [...document.querySelectorAll('.steps li')];
const startingPosition = 8;
let pending = null;

function positionZone() {
  if (rod.valueAsNumber >= 78) return 'inside';
  if (rod.valueAsNumber <= 67) return 'outside';
  return 'edge';
}

function clearPending() {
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
  offer.hidden = scene !== 'WAIT';
  withdraw.hidden = !canWithdraw;
  rod.disabled = playing;
  board.dataset.zone = zone;
  steps.forEach((step, index) => {
    step.classList.toggle('complete', index < activeStep);
    if (index === activeStep) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });

  const location = zone === 'inside' ? '在递伞区' : zone === 'edge' ? '在递伞区边缘'
    : rod.valueAsNumber <= startingPosition ? '在起点' : '在递伞区外';
  rod.setAttribute('aria-valuetext', location);
  rodStatus.textContent = pending?.type === 'OFFER' ? '保持片刻，等待影偶接伞'
    : pending?.type === 'WITHDRAW' ? '正在确认收杆' : `纸杆${location}`;
}

function detectRod() {
  const scene = demoStage.dataset.scene;
  const zone = positionZone();
  const type = scene === 'WAIT' && zone === 'inside' ? 'OFFER'
    : ['TAKE', 'HOLD'].includes(scene) && zone === 'outside' ? 'WITHDRAW' : null;
  if (type !== pending?.type) {
    clearPending();
    if (type) {
      const timer = setTimeout(() => {
        pending = null;
        window.handleAction({ type, at: performance.now() });
        updateDesk();
      }, type === 'OFFER' ? 500 : 200);
      pending = { type, timer };
    }
  }
  updateDesk();
}

function moveRod(value) {
  rod.value = value;
  detectRod();
}

rod.addEventListener('input', detectRod);
offer.addEventListener('click', () => moveRod(94));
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
updateDesk();
