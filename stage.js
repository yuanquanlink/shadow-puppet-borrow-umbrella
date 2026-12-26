const tabletop = document.body.dataset.input === 'tabletop';
const stage = document.querySelector('#stage');
const prompt = document.querySelector('#prompt');
const status = document.querySelector('#status');
const log = document.querySelector('#log');
const statsKey = 'borrow_umbrella_stats_v2';
const recordsKey = 'borrow_umbrella_records_v2';

let scene = 'WAIT';
let branch = '';
let generation = 0;
let timers = [];
let withdrawn = false;
let reason = null;
let resetAt = 0;
let activeSource = '手动';
let activeTag = '正常';
let currentRound = null;
let lastActionAt = 0;

function loadJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

const stats = Object.assign(
  { total: 0, umbrella: 0, guide: 0, camera: 0, manual: 0, timeout: 0 },
  loadJson(statsKey, {})
);
let records = Array.isArray(loadJson(recordsKey, [])) ? loadJson(recordsKey, []) : [];

function saveMeta() {
  try {
    localStorage.setItem(statsKey, JSON.stringify(stats));
    localStorage.setItem(recordsKey, JSON.stringify(records.slice(0, 80)));
  } catch {}
}

function updateStatsUI() {
  const text = `已演 ${stats.total} 轮 · 借伞 ${stats.umbrella} · 指路 ${stats.guide}`;
  document.querySelectorAll('[data-round-stats]').forEach(el => {
    el.textContent = text;
  });
  const counter = document.getElementById('recordCount');
  if (counter) counter.textContent = String(records.length);
  renderRecords();
}

function renderRecords() {
  const body = document.getElementById('recordBody');
  if (!body) return;
  body.innerHTML = '';
  if (!records.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 6;
    cell.textContent = '尚无记录；完成一轮或点击上方干扰标记后自动写入。';
    row.append(cell);
    body.append(row);
    return;
  }
  records.slice(0, 12).forEach(rec => {
    const row = document.createElement('tr');
    const cols = [
      rec.round ?? '-',
      rec.tag || '正常',
      rec.branch === 'guide' ? '指路' : rec.branch === 'umbrella' ? '借伞' : '-',
      rec.source || '-',
      rec.outcome || '-',
      rec.note || ''
    ];
    cols.forEach(val => {
      const td = document.createElement('td');
      td.textContent = String(val);
      row.append(td);
    });
    body.append(row);
  });
}

function setStamp(activeBranch) {
  const stamp = document.getElementById('stage-stamp');
  if (stamp) stamp.textContent = activeBranch === 'guide' ? '指路' : '借伞';
  const epSeal = document.getElementById('epilogue-seal');
  const epLine = document.getElementById('epilogue-line');
  const epNote = document.getElementById('epilogue-note');
  const epAlt = document.getElementById('epilogue-alt');
  if (epSeal && epLine && epNote && epAlt) {
    const isGuide = activeBranch === 'guide';
    epSeal.textContent = isGuide ? '指路 · 落幕' : '借伞 · 落幕';
    epLine.textContent = isGuide ? '桥那头有光，他拱手拜别。' : '雨幕有尽，赠伞之情留心间。';
    epNote.textContent = isGuide
      ? '这一次，你替他指明了前路。'
      : '这一次，你替他撑起了归途。';
    epAlt.textContent = isGuide ? '换试「借伞」' : '换试「指路」';
    epAlt.dataset.altBranch = isGuide ? 'offer' : 'guide';
  }
}

function setStageProgress(ratio = 0, mode = null) {
  const bar = stage?.querySelector('.stage-progress');
  const fill = stage?.querySelector('.stage-progress-fill');
  if (!bar || !fill) return;
  const clamped = Math.max(0, Math.min(1, ratio));
  bar.dataset.mode = mode || '';
  fill.style.width = `${(clamped * 100).toFixed(1)}%`;
  const label = stage?.querySelector('.stage-progress-label');
  if (label) {
    const names = { offer: '递伞', guide: '指路', withdraw: '收杆' };
    const show = Boolean(mode && names[mode] && clamped > 0.02);
    label.classList.toggle('is-visible', show);
    if (show) label.textContent = `${names[mode]} · ${Math.round(clamped * 100)}%`;
  }
  const zoneFill = document.querySelector('.zone-fill');
  if (zoneFill) zoneFill.style.width = mode === 'withdraw' ? '0%' : `${(clamped * 100).toFixed(1)}%`;
}

function record(message) {
  if (!log) return;
  const item = document.createElement('li');
  item.textContent = `${performance.now().toFixed(0)} ms · ${message}`;
  log.prepend(item);
}

function playCue(cue) {
  if (typeof shadowAudio !== 'undefined' && shadowAudio?.play) {
    shadowAudio.play(cue, branch || 'umbrella');
  }
}

function setScene(next, text) {
  scene = next;
  stage.dataset.scene = next;
  stage.dataset.branch = branch;
  document.body.dataset.branch = branch;
  const order = ['WAIT', 'TAKE', 'HOLD', 'WALK', 'END'];
  const activeIdx = order.indexOf(next);
  document.querySelectorAll('.state-ribbon li[data-state]').forEach(el => {
    const idx = order.indexOf(el.dataset.state);
    el.classList.toggle('is-active', idx === activeIdx);
    el.classList.toggle('is-done', idx < activeIdx);
  });
  if (status) status.textContent = branch ? `${next} · ${branch === 'guide' ? '指路' : '借伞'}` : next;
  if (prompt) prompt.textContent = text;
  setStamp(branch);

  const captions = branch === 'guide'
    ? {
        WAIT: '雨还在下，他在桥畔问路。',
        TAKE: '他循你所指，抬头望去。',
        HOLD: '前路记稳，可以收杆。',
        WALK: '一语指津，他提灯赴桥。',
        END: '桥那头有光，他拱手拜别。'
      }
    : {
        WAIT: '雨还在下，他正等着你。',
        TAKE: '他看见了，伸手来接。',
        HOLD: '伞已接稳，可以收杆。',
        WALK: '一把伞，送他走过这场雨。',
        END: '这场相遇，由你接上。'
      };
  const captionEl = document.querySelector('#stage-caption');
  if (captionEl) captionEl.textContent = captions[next];

  const offerBtn = document.querySelector('#offer');
  const guideBtn = document.querySelector('#guide');
  const withdrawBtn = document.querySelector('#withdraw');
  if (offerBtn) offerBtn.disabled = next !== 'WAIT';
  if (guideBtn) guideBtn.disabled = next !== 'WAIT';
  if (withdrawBtn) withdrawBtn.disabled = !['TAKE', 'HOLD'].includes(next);
  record(`状态 ${next}`);
}

function later(callback, delay) {
  const current = generation;
  timers.push(setTimeout(() => { if (current === generation) callback(); }, delay));
}

function finalizeRound(outcome, note = '') {
  if (!currentRound) return;
  currentRound.outcome = outcome;
  currentRound.reason = reason || '';
  currentRound.endedAt = new Date().toISOString();
  if (note) currentRound.note = note;
  stats.total += 1;
  if (currentRound.branch === 'guide') stats.guide += 1;
  else stats.umbrella += 1;
  if (currentRound.source === '摄像头') stats.camera += 1;
  else stats.manual += 1;
  if (outcome === 'timeout') stats.timeout += 1;
  records.unshift(currentRound);
  currentRound = null;
  saveMeta();
  updateStatsUI();
}

function snapshotConfig() {
  if (typeof calibration === 'undefined' || !calibration?.config) return null;
  const c = calibration.config;
  return {
    hue: c.hue,
    tolerance: c.tolerance,
    saturation: c.saturation,
    value: c.value,
    area: c.area,
    margin: c.margin,
    offerMs: c.offerMs,
    withdrawMs: c.withdrawMs,
    denoise: c.denoise,
    smoothing: c.smoothing
  };
}

function walk(cause) {
  if (scene !== 'HOLD') return;
  reason = cause;
  record(`离场原因 ${reason}`);
  stage.dataset.beat = 'open';
  setStageProgress(0, null);
  playCue('walk');
  setScene('WALK', branch === 'guide' ? '他拱手致谢，正要出发。' : '他接稳了伞，正要出发。');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  later(() => { stage.dataset.beat = 'turn'; }, 700);
  later(() => {
    stage.dataset.beat = 'leave';
    if (prompt) prompt.textContent = branch === 'guide' ? '影偶提灯沿路离开了。' : '影偶撑伞离开了。';
  }, 1100);
  const duration = reducedMotion ? 1900 : 4100;
  later(() => {
    finalizeRound(cause === 'timeout' ? 'timeout' : 'withdraw', currentRound?.earlyWithdraw ? '提前收杆' : '');
    playCue('end');
    setScene('END', branch === 'guide' ? '这一轮指路结束。点「重来」再演一次。' : '这一轮借伞结束。点「重来」再演一次。');
  }, duration);
}

function handleAction({ type, at, source } = {}) {
  if (!Number.isFinite(at) || at < resetAt || !['OFFER', 'GUIDE', 'WITHDRAW'].includes(type)) {
    record(`无效或过期事件 ${String(type)}`);
    return;
  }
  const isEntry = type === 'OFFER' || type === 'GUIDE';
  const accepted = (isEntry && scene === 'WAIT')
    || (type === 'WITHDRAW' && (scene === 'HOLD' || (scene === 'TAKE' && !withdrawn)));
  record(`${type} @ ${at.toFixed(0)} ms · ${accepted ? '接受' : '忽略'}`);
  if (!accepted) return;

  lastActionAt = at;
  if (isEntry) {
    branch = type === 'GUIDE' ? 'guide' : 'umbrella';
    activeSource = source || (tabletop ? '手动' : '模拟');
    currentRound = {
      round: stats.total + 1,
      startedAt: new Date().toISOString(),
      branch,
      source: activeSource,
      tag: activeTag,
      earlyWithdraw: false,
      outcome: '进行中',
      note: '',
      params: snapshotConfig()
    };
    setStageProgress(0, null);
    playCue(branch === 'guide' ? 'guide' : 'offer');
    setScene('TAKE', branch === 'guide' ? '他抬头看你所指……' : '他伸手来接了……');
    later(() => {
      playCue('hold');
      setScene(
        'HOLD',
        branch === 'guide'
          ? (tabletop ? '他记下前路，把纸杆收回来。' : '他记下前路。点「模拟收杆」。')
          : (tabletop ? '影偶接稳了，把纸杆收回来。' : '影偶接到伞了。点「模拟收杆」。')
      );
      if (withdrawn) later(() => walk('withdraw'), 150);
      else if (!tabletop) later(() => walk('timeout'), 2000);
    }, 600);
  } else if (scene === 'TAKE') {
    withdrawn = true;
    if (currentRound) currentRound.earlyWithdraw = true;
  } else {
    walk('withdraw');
  }
}

function resetScene() {
  generation++;
  stage.classList.add('resetting');
  timers.forEach(clearTimeout);
  timers = [];
  withdrawn = false;
  branch = '';
  reason = null;
  currentRound = null;
  delete stage.dataset.beat;
  setStageProgress(0, null);
  resetAt = performance.now();
  playCue('reset');
  setScene('WAIT', tabletop ? '把纸杆推入「递伞区」或「指路区」，停一下。' : '点「模拟递伞」或「模拟指路」，看影偶回应。');
  stage.getBoundingClientRect();
  stage.classList.remove('resetting');
}

function logMarker(tag, note = '') {
  activeTag = tag;
  records.unshift({
    round: stats.total + 1,
    startedAt: new Date().toISOString(),
    branch: branch || '-',
    source: activeSource,
    tag,
    outcome: '观察标记',
    note: note || `状态 ${scene}`,
    params: snapshotConfig()
  });
  saveMeta();
  updateStatsUI();
  record(`验收标记 · ${tag}${note ? `（${note}）` : ''}`);
}

function exportRecords(format = 'csv') {
  const filename = `borrow-umbrella-records.${format}`;
  let content = '';
  let mime = 'text/plain;charset=utf-8';
  if (format === 'json') {
    content = JSON.stringify({ exportedAt: new Date().toISOString(), stats, records }, null, 2);
    mime = 'application/json;charset=utf-8';
  } else {
    const header = ['轮次', '时间', '标记', '分支', '输入来源', '结果', '备注', '色相', '容差', '面积阈值', '递伞ms', '收杆ms', '缓冲%', '去噪'];
    const rows = records.map(r => {
      const p = r.params || {};
      return [
        r.round ?? '', r.startedAt ?? '', r.tag ?? '', r.branch ?? '',
        r.source ?? '', r.outcome ?? '', r.note ?? '',
        p.hue ?? '', p.tolerance ?? '', p.area ?? '',
        p.offerMs ?? '', p.withdrawMs ?? '', p.margin ?? '', p.denoise ?? ''
      ].map(v => `"${String(v).replaceAll('"', '""')}"`).join(',');
    });
    content = '\uFEFF' + [header.join(','), ...rows].join('\n');
    mime = 'text/csv;charset=utf-8';
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { filename, content };
}

function clearRecords() {
  records = [];
  Object.assign(stats, { total: 0, umbrella: 0, guide: 0, camera: 0, manual: 0, timeout: 0 });
  saveMeta();
  updateStatsUI();
  record('已清空统计与验收记录');
}

function toggleExhibition(force) {
  const next = typeof force === 'boolean' ? force : !document.body.classList.contains('exhibition');
  document.body.classList.toggle('exhibition', next);
  document.querySelectorAll('[data-exhibition-toggle]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(next));
    btn.textContent = next ? '退出展览' : '展览模式';
  });
  return next;
}

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea, select')) return;
  if (e.key === 'f' || e.key === 'F') {
    if (document.querySelector('[data-exhibition-toggle]')) toggleExhibition();
  } else if (e.key === 'Escape' && document.body.classList.contains('exhibition')) {
    toggleExhibition(false);
  } else if (e.key === 'm' || e.key === 'M') {
    if (typeof shadowAudio !== 'undefined') shadowAudio.setEnabled(!shadowAudio.enabled);
  } else if ((e.key === 'v' || e.key === 'V') && viewTabs.length) {
    setStageView(stage.dataset.view === 'closeup' ? 'pano' : 'closeup');
  } else if (e.code === 'Space' && !e.target.matches('button, a')) {
    e.preventDefault();
    document.getElementById('reset')?.click();
  }
});

window.handleAction = handleAction;
window.resetScene = resetScene;
window.setStageProgress = setStageProgress;
window.shadowRecords = {
  get stats() { return { ...stats }; },
  get list() { return records.slice(); },
  logMarker,
  exportRecords,
  clearRecords,
  setTag(tag) { activeTag = tag; },
  toggleExhibition
};

if (typeof shadowAudio !== 'undefined') shadowAudio.bindToggle();
document.querySelectorAll('[data-exhibition-toggle]').forEach(btn => {
  btn.onclick = () => toggleExhibition();
});

// Stage view tabs: panoramic Hengshan puppet stage <-> LinkYuan drafting-grid umbrella close-up.
const viewTabs = [...document.querySelectorAll('[data-view-tab]')];
function setStageView(view) {
  const next = view === 'closeup' ? 'closeup' : 'pano';
  stage.dataset.view = next;
  const closeup = document.getElementById('closeup-stage');
  if (closeup) closeup.hidden = next !== 'closeup';
  viewTabs.forEach(tab => {
    tab.setAttribute('aria-selected', String(tab.dataset.viewTab === next));
  });
  window.syncCloseupStage?.();
}
viewTabs.forEach(tab => {
  tab.addEventListener('click', () => setStageView(tab.dataset.viewTab));
});
if (viewTabs.length) setStageView('pano');

document.getElementById('epilogue-replay')?.addEventListener('click', () => {
  document.getElementById('reset')?.click();
});
document.getElementById('epilogue-alt')?.addEventListener('click', e => {
  const want = e.currentTarget.dataset.altBranch === 'guide' ? 'guide' : 'offer';
  document.getElementById('reset')?.click();
  if (typeof setTarget === 'function') {
    setTarget(want);
  } else if (prompt) {
    prompt.textContent = want === 'guide'
      ? '这一轮试试推入「指路区」，或点「模拟指路」。'
      : '这一轮试试推入「递伞区」，或点「模拟递伞」。';
  }
});

updateStatsUI();
resetScene();
