const calibration = (() => {
  const key = 'borrow_umbrella_calibration_v2';
  const legacyKey = 'borrow_umbrella_calibration_v1';
  const defaults = {
    x: 184, y: 24, w: 108, h: 84,
    guideX: 184, guideY: 132, guideW: 108, guideH: 84,
    guideEnabled: true,
    flipX: false, flipY: false,
    hue: 0, tolerance: 18, saturation: 55, value: 30, area: 60,
    offerMs: 500, withdrawMs: 200, margin: 8,
    denoise: true, smoothing: 0.35,
    cameraId: ''
  };
  const presets = {
    red: { label: '哑光正红', hue: 0, tolerance: 18, saturation: 55, value: 30 },
    cyan: { label: '青蓝胶带', hue: 192, tolerance: 20, saturation: 50, value: 32 },
    green: { label: '翠绿胶带', hue: 132, tolerance: 22, saturation: 45, value: 30 },
    yellow: { label: '亮黄胶带', hue: 50, tolerance: 18, saturation: 50, value: 40 }
  };
  const fields = {
    hue: ['色相 °', 0, 359, 1],
    tolerance: ['容差 ±°', 1, 90, 1],
    saturation: ['最低饱和度 %', 5, 100, 1],
    value: ['最低亮度 %', 5, 100, 1],
    area: ['最小像素数', 1, 76800, 1],
    margin: ['缓冲宽度 %', 1, 25, 1],
    offerMs: ['触发停留 ms', 100, 5000, 50],
    withdrawMs: ['收杆停留 ms', 100, 5000, 50],
    smoothing: ['防抖平滑', 0, 0.8, 0.05]
  };
  const byId = id => document.getElementById(id);
  const canvas = byId('preview');
  const saved = byId('saved');
  let config = { ...defaults };
  let drag = null;
  let activeTool = 'offer'; // 'offer' | 'guide' | 'pick'
  let wizardFlags = { camera: false, color: false, box: false, armed: false };

  function validBox(x, y, w, h) {
    return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h)
      && x >= 0 && y >= 0 && w >= 16 && h >= 16 && x + w <= 320 && y + h <= 240;
  }

  function validConfig(c) {
    if (!c || typeof c !== 'object') return false;
    const typeOk = Object.keys(defaults).every(k => typeof c[k] === typeof defaults[k]);
    if (!typeOk) return false;
    if (!validBox(c.x, c.y, c.w, c.h) || !validBox(c.guideX, c.guideY, c.guideW, c.guideH)) return false;
    return Object.entries(fields).every(([k, [, min, max]]) => Number.isFinite(c[k]) && c[k] >= min && c[k] <= max);
  }

  function migrateV1(raw) {
    try {
      const old = JSON.parse(raw);
      if (!old || !validBox(old.x, old.y, old.w, old.h)) return null;
      const roomBelow = 240 - (old.y + old.h);
      const guideY = roomBelow >= 96 ? Math.min(144, old.y + old.h + 18) : Math.max(8, old.y - 96);
      const candidate = {
        ...defaults,
        x: old.x, y: old.y, w: old.w, h: old.h,
        guideX: old.x, guideY, guideW: old.w, guideH: Math.min(84, old.h),
        flipX: Boolean(old.flipX), flipY: Boolean(old.flipY),
        hue: old.hue, tolerance: old.tolerance, saturation: old.saturation,
        value: old.value, area: old.area, offerMs: old.offerMs,
        withdrawMs: old.withdrawMs, margin: old.margin
      };
      return validConfig(candidate) ? candidate : null;
    } catch {
      return null;
    }
  }

  try {
    const rawV2 = localStorage.getItem(key);
    const parsedV2 = rawV2 ? JSON.parse(rawV2) : null;
    if (validConfig(parsedV2)) {
      config = parsedV2;
      wizardFlags.color = true;
      wizardFlags.box = true;
    } else {
      const migrated = migrateV1(localStorage.getItem(legacyKey));
      if (migrated) {
        config = migrated;
        localStorage.setItem(key, JSON.stringify(config));
        wizardFlags.color = true;
        wizardFlags.box = true;
        if (saved) saved.textContent = '已从 V1 迁移校准参数';
      }
    }
  } catch {
    if (saved) saved.textContent = '读取失败，已用默认值';
  }

  // Hue is in degrees. Saturation and value use percentages.
  function hsv(r, g, b) {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (!d) return [0, 0, max / 2.55];
    const h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    return [(h * 60 + 360) % 360, 100 * d / max, max / 2.55];
  }

  function refresh() {
    for (const k in fields) {
      const el = byId(k);
      if (el) el.value = config[k];
    }
    for (const k of ['flipX', 'flipY', 'guideEnabled', 'denoise']) {
      const el = byId(k);
      if (el) el.checked = config[k];
    }
    document.querySelectorAll('[data-tool]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.tool === activeTool));
    });
    const guideBtn = document.querySelector('[data-tool="guide"]');
    if (guideBtn) guideBtn.disabled = !config.guideEnabled;
    if (!config.guideEnabled && activeTool === 'guide') activeTool = 'offer';
  }

  function updateWizardUI() {
    Object.entries(wizardFlags).forEach(([step, done]) => {
      const el = document.querySelector(`[data-wizard="${step}"]`);
      if (el) el.classList.toggle('done', Boolean(done));
    });
  }

  function markWizard(flag, value = true) {
    wizardFlags[flag] = value;
    updateWizardUI();
  }

  function formatMarkdownTable() {
    return [
      '| 参数 | 数值 |',
      '| --- | --- |',
      `| hue / tolerance | ${config.hue}° / ±${config.tolerance}° |`,
      `| saturation / value | ${config.saturation}% / ${config.value}% |`,
      `| area / margin | ${config.area} px / ${config.margin}% |`,
      `| offerMs / withdrawMs | ${config.offerMs} ms / ${config.withdrawMs} ms |`,
      `| denoise / smoothing | ${config.denoise ? '开' : '关'} / ${config.smoothing} |`,
      `| 递伞区 (x,y,w,h) | ${config.x}, ${config.y}, ${config.w}, ${config.h} |`,
      `| 指路区 (${config.guideEnabled ? '开' : '关'}) | ${config.guideX}, ${config.guideY}, ${config.guideW}, ${config.guideH} |`,
      `| 翻转 (X/Y) | ${config.flipX ? '是' : '否'} / ${config.flipY ? '是' : '否'} |`
    ].join('\n');
  }

  async function refreshDevices(selectEl) {
    if (!selectEl || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter(d => d.kind === 'videoinput');
      selectEl.innerHTML = '';
      const auto = document.createElement('option');
      auto.value = '';
      auto.textContent = cams.length ? '默认摄像头' : '未检测到摄像头';
      selectEl.append(auto);
      cams.forEach((cam, idx) => {
        const opt = document.createElement('option');
        opt.value = cam.deviceId;
        opt.textContent = cam.label || `摄像头 ${idx + 1}`;
        selectEl.append(opt);
      });
      selectEl.value = cams.some(c => c.deviceId === config.cameraId) ? config.cameraId : '';
    } catch {}
  }

  function bind(getPixels, onChange, getMeasuredArea) {
    function update(values, { silentRestart = false } = {}) {
      Object.assign(config, values);
      refresh();
      try {
        localStorage.setItem(key, JSON.stringify(config));
        if (saved) saved.textContent = '已在本机保存';
      } catch {
        if (saved) saved.textContent = '无法保存，仅本次有效';
      }
      if (!silentRestart) onChange();
    }

    for (const [k, [title, min, max, step]] of Object.entries(fields)) {
      const label = document.createElement('label');
      label.textContent = title;
      const input = document.createElement('input');
      Object.assign(input, { type: 'number', id: k, min, max, step, required: true });
      input.onchange = () => {
        if (input.checkValidity()) update({ [k]: input.valueAsNumber });
        else {
          refresh();
          if (saved) saved.textContent = `${title} 范围 ${min}–${max}`;
        }
      };
      label.append(input);
      byId('fields')?.append(label);
    }

    const defaultsBtn = byId('defaults');
    if (defaultsBtn) defaultsBtn.onclick = () => {
      wizardFlags.color = false;
      wizardFlags.box = false;
      update(defaults);
      updateWizardUI();
    };

    for (const k of ['flipX', 'flipY', 'guideEnabled', 'denoise']) {
      const el = byId(k);
      if (!el) continue;
      el.onchange = e => {
        const next = { [k]: e.target.checked };
        if (k === 'flipX') {
          next.x = 320 - config.x - config.w;
          next.guideX = 320 - config.guideX - config.guideW;
        } else if (k === 'flipY') {
          next.y = 240 - config.y - config.h;
          next.guideY = 240 - config.guideY - config.guideH;
        }
        update(next);
      };
    }

    document.querySelectorAll('[data-tool]').forEach(btn => {
      btn.onclick = () => {
        activeTool = btn.dataset.tool;
        refresh();
        if (saved) {
          saved.textContent = activeTool === 'pick'
            ? '单击画面中的色标中心取色'
            : activeTool === 'guide'
              ? '拖动框选「指路区」，或单击取色'
              : '拖动框选「递伞区」，或单击取色';
        }
      };
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.onclick = () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        markWizard('color', true);
        update({ hue: p.hue, tolerance: p.tolerance, saturation: p.saturation, value: p.value });
        if (saved) saved.textContent = `已应用预设：${p.label}`;
      };
    });

    const suggestBtn = byId('suggestArea');
    if (suggestBtn) suggestBtn.onclick = () => {
      const measured = getMeasuredArea?.() || 0;
      if (measured < 8) {
        if (saved) saved.textContent = '请先让杆头色标清晰入镜';
        return;
      }
      const nextArea = Math.max(12, Math.min(76800, Math.round(measured * 0.35)));
      update({ area: nextArea });
      if (saved) saved.textContent = `已按实测 ${measured} px 设为 ${nextArea} px`;
    };

    const copyBtn = byId('copyParams');
    if (copyBtn) copyBtn.onclick = async () => {
      const md = formatMarkdownTable();
      try {
        await navigator.clipboard.writeText(md);
        if (saved) saved.textContent = '参数表已复制（可直接贴飞书）';
      } catch {
        if (saved) saved.textContent = '当前环境禁止自动复制，请使用导出 JSON/CSV';
      }
    };

    refresh();
    updateWizardUI();

    function point(e) {
      const rect = canvas.getBoundingClientRect();
      return [
        Math.max(0, Math.min(319, Math.floor((e.clientX - rect.left) * 320 / rect.width))),
        Math.max(0, Math.min(239, Math.floor((e.clientY - rect.top) * 240 / rect.height)))
      ];
    }

    canvas.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      if (!getPixels()) {
        if (saved) saved.textContent = '请先开启摄像头';
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      const pt = point(e);
      drag = { start: pt, end: pt, tool: activeTool };
    };
    canvas.onpointermove = e => {
      if (drag && e.isPrimary) drag.end = point(e);
    };
    canvas.onpointercancel = () => { drag = null; };
    canvas.onpointerup = e => {
      if (!drag || !e.isPrimary) return;
      const [a, b] = drag.start, [x, y] = point(e);
      const tool = drag.tool;
      drag = null;
      const pixels = getPixels();
      if (!pixels) return;
      const w = Math.abs(x - a), h = Math.abs(y - b);
      if (tool !== 'pick' && w >= 16 && h >= 16) {
        markWizard('box', true);
        if (tool === 'guide' && config.guideEnabled) {
          return update({ guideX: Math.min(a, x), guideY: Math.min(b, y), guideW: w, guideH: h });
        }
        return update({ x: Math.min(a, x), y: Math.min(b, y), w, h });
      }
      if (tool !== 'pick' && Math.max(w, h) > 4) {
        if (saved) saved.textContent = '请框选更大的区域';
        return;
      }

      // Circular mean avoids turning a red sample near 360° into cyan.
      let u = 0, v = 0, sat = 0, val = 0, n = 0;
      for (let j = Math.max(0, y - 2); j <= Math.min(239, y + 2); j++) {
        for (let i = Math.max(0, x - 2); i <= Math.min(319, x + 2); i++) {
          const p = (j * 320 + i) * 4;
          const [hDeg, s, l] = hsv(pixels[p], pixels[p + 1], pixels[p + 2]);
          u += Math.cos(hDeg * Math.PI / 180) * s;
          v += Math.sin(hDeg * Math.PI / 180) * s;
          sat += s;
          val += l;
          n++;
        }
      }
      if (Math.hypot(u, v) / n < 25 || val / n < 15) {
        if (saved) saved.textContent = '请点击明亮的纯色色标中心';
        return;
      }
      markWizard('color', true);
      update({
        hue: (Math.round(Math.atan2(v, u) * 180 / Math.PI) + 360) % 360,
        tolerance: 18,
        saturation: Math.max(5, Math.round(sat / n * 0.6)),
        value: Math.max(5, Math.round(val / n * 0.45))
      });
    };

    return {
      setCameraId(id) { update({ cameraId: id || '' }, { silentRestart: true }); }
    };
  }

  return {
    config,
    presets,
    hsv,
    bind,
    markWizard,
    refreshDevices,
    formatMarkdownTable,
    get drag() { return drag; },
    get activeTool() { return activeTool; }
  };
})();
