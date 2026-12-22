const tabletop = document.body.dataset.input === 'tabletop';
const stage = document.querySelector('#stage');
const prompt = document.querySelector('#prompt');
const status = document.querySelector('#status');
const log = document.querySelector('#log');
let scene = 'WAIT';
let generation = 0;
let timers = [];
let withdrawn = false;
let reason = null;
let resetAt = 0;

function record(message) {
  const item = document.createElement('li');
  item.textContent = `${performance.now().toFixed(0)} ms · ${message}`;
  log.prepend(item);
}
function setScene(next, text) {
  scene = next;
  stage.dataset.scene = next;
  status.textContent = next;
  prompt.textContent = text;
  const captions = { WAIT: '雨还在下，他正等着你。', TAKE: '他看见了，伸手来接。', HOLD: '伞已接稳，可以收杆。', WALK: '一把伞，送他走过这场雨。', END: '这场相遇，由你接上。' };
  document.querySelector('#stage-caption').textContent = captions[next];
  document.querySelector('#offer').disabled = next !== 'WAIT';
  document.querySelector('#withdraw').disabled = !['TAKE', 'HOLD'].includes(next);
  record(`状态 ${next}`);
}
function later(callback, delay) {
  const current = generation;
  timers.push(setTimeout(() => { if (current === generation) callback(); }, delay));
}
function walk(cause) {
  if (scene !== 'HOLD') return;
  reason = cause;
  record(`离场原因 ${reason}`);
  stage.dataset.beat = 'open';
  setScene('WALK', '他接稳了伞，正要出发。');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  later(() => { stage.dataset.beat = 'turn'; }, 700);
  later(() => {
    stage.dataset.beat = 'leave';
    prompt.textContent = '影偶撑伞离开了。';
  }, 1100);
  const duration = reducedMotion ? 1900 : 4100;
  later(() => setScene('END', '这一轮结束。点「重来」再演一次。'), duration);
}
function handleAction({ type, at } = {}) {
  if (!Number.isFinite(at) || at < resetAt || !['OFFER', 'WITHDRAW'].includes(type)) {
    record(`无效或过期事件 ${String(type)}`);
    return;
  }
  const accepted = (type === 'OFFER' && scene === 'WAIT') || (type === 'WITHDRAW' && (scene === 'HOLD' || (scene === 'TAKE' && !withdrawn)));
  record(`${type} @ ${at.toFixed(0)} ms · ${accepted ? '接受' : '忽略'}`);
  if (!accepted) return;
  if (type === 'OFFER') {
    setScene('TAKE', '他伸手来接了……');
    later(() => {
      setScene('HOLD', tabletop ? '影偶接稳了。把纸杆收回来。' : '影偶接到伞了。点「模拟收杆」。');
      if (withdrawn) later(() => walk('withdraw'), 150);
      else if (!tabletop) later(() => walk('timeout'), 2000);
    }, 600);
  } else if (scene === 'TAKE') withdrawn = true;
  else walk('withdraw');
}
function resetScene() {
  generation++;
  stage.classList.add('resetting');
  timers.forEach(clearTimeout);
  timers = [];
  withdrawn = false;
  reason = null;
  delete stage.dataset.beat;
  resetAt = performance.now();
  setScene('WAIT', tabletop ? '把纸杆推入递伞区，停一下。' : '点「模拟递伞」，看影偶接伞。');
  stage.getBoundingClientRect();
  stage.classList.remove('resetting');
}

window.handleAction = handleAction;
window.resetScene = resetScene;
resetScene();
