(() => {
  const $ = id => document.getElementById(id);
  const c = calibration.config;
  const width = 320, height = 240;
  const totalPx = width * height;
  const rawMask = new Uint8Array(totalPx);
  const eroded = new Uint8Array(totalPx);
  const mask = new Uint8Array(totalPx);
  const queue = new Int32Array(totalPx);
  const sample = document.createElement('canvas');
  sample.width = width;
  sample.height = height;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  const preview = $('preview').getContext('2d');
  const video = document.querySelector('video');
  let pixels = null;
  let smoothX = 0, smoothY = 0, hadSmooth = false;
  let lastMeasuredArea = 0;
  let fps = 0, lastTickAt = null, lastProcMs = 0;

  function boxDistance(x, y, bx, by, bw, bh) {
    const dx = Math.min(x - bx, bx + bw - x) / bw;
    const dy = Math.min(y - by, by + bh - y) / bh;
    return Math.min(dx, dy);
  }

  function applyOpening() {
    // 3x3 morphological opening removes isolated 1-2px salt/pepper specks before labeling.
    for (let y = 0; y < height; y++) {
      const row = y * width;
      for (let x = 0; x < width; x++) {
        const idx = row + x;
        if (!rawMask[idx]) { eroded[idx] = 0; continue; }
        let keep = 1;
        for (let dy = -1; dy <= 1 && keep; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          const nrow = ny * width;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            if (!rawMask[nrow + nx]) { keep = 0; break; }
          }
        }
        eroded[idx] = keep;
      }
    }
    mask.fill(0);
    for (let y = 0; y < height; y++) {
      const row = y * width;
      for (let x = 0; x < width; x++) {
        const idx = row + x;
        if (!eroded[idx]) continue;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          const nrow = ny * width;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            mask[nrow + nx] = 1;
          }
        }
      }
    }
  }

  function detect(data) {
    const t0 = performance.now();
    for (let i = 0, p = 0; i < totalPx; i++, p += 4) {
      const [h, s, v] = calibration.hsv(data[p], data[p + 1], data[p + 2]);
      const d = Math.abs(h - c.hue);
      rawMask[i] = s >= c.saturation && v >= c.value && Math.min(d, 360 - d) <= c.tolerance ? 1 : 0;
    }
    if (c.denoise) applyOpening();
    else mask.set(rawMask);

    // Keep separate objects separate, even when their average falls inside a box.
    let count = 0, x = 0, y = 0, tail = 0;
    function enqueue(i) {
      if (mask[i] !== 1) return;
      mask[i] = 2;
      queue[tail++] = i;
    }
    for (let i = 0; i < totalPx; i++) {
      if (mask[i] !== 1) continue;
      tail = 0;
      enqueue(i);
      let sx = 0, sy = 0;
      for (let head = 0; head < tail; head++) {
        const j = queue[head], col = j % width;
        sx += col;
        sy += (j - col) / width;
        if (col) enqueue(j - 1);
        if (col < width - 1) enqueue(j + 1);
        if (j >= width) enqueue(j - width);
        if (j < totalPx - width) enqueue(j + width);
      }
      if (tail > count) { count = tail; x = sx / count; y = sy / count; }
    }

    lastMeasuredArea = count;
    if (count >= c.area) {
      const alpha = c.smoothing;
      const jump = hadSmooth ? Math.hypot(x - smoothX, y - smoothY) : Infinity;
      if (hadSmooth && alpha > 0 && jump < 48) {
        smoothX = smoothX * alpha + x * (1 - alpha);
        smoothY = smoothY * alpha + y * (1 - alpha);
      } else {
        smoothX = x;
        smoothY = y;
      }
      hadSmooth = true;
      x = smoothX;
      y = smoothY;
    } else {
      hadSmooth = false;
    }

    const m = c.margin / 100;
    const offerDist = boxDistance(x, y, c.x, c.y, c.w, c.h);
    const guideDist = c.guideEnabled ? boxDistance(x, y, c.guideX, c.guideY, c.guideW, c.guideH) : -Infinity;
    let zone = 'occluded';
    if (count >= c.area) {
      if (offerDist > m) zone = 'offer';
      else if (c.guideEnabled && guideDist > m) zone = 'guide';
      else if (offerDist < -m && (!c.guideEnabled || guideDist < -m)) zone = 'outside';
      else zone = 'edge';
    }
    lastProcMs = performance.now() - t0;
    return { count, x, y, zone };
  }

  function drawZone(bx, by, bw, bh, color, label) {
    const m = c.margin / 100;
    for (const inset of [0, -m, m]) {
      preview.setLineDash(inset ? [4, 3] : []);
      preview.strokeStyle = inset ? '#f5d273' : color;
      preview.lineWidth = inset ? 1 : 2;
      preview.strokeRect(bx + bw * inset, by + bh * inset, bw * (1 - 2 * inset), bh * (1 - 2 * inset));
    }
    preview.setLineDash([]);
    preview.fillStyle = '#0e1717cc';
    preview.fillRect(bx + 3, by + 3, 46, 15);
    preview.fillStyle = color;
    preview.font = '11px "Microsoft YaHei", sans-serif';
    preview.fillText(label, bx + 6, by + 14);
  }

  function draw({ count, x, y, zone }) {
    const fpsText = fps > 0 ? ` · ${fps.toFixed(0)} fps · ${lastProcMs.toFixed(1)} ms` : '';
    $('metrics').textContent = `最大色块 ${count} px · ${zone} · ${state}${fpsText}`;
    if ($('debug').hidden) return;
    const frame = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < totalPx; i++) {
      if (mask[i]) frame.data.set([255, 66, 203], 4 * i);
    }
    preview.putImageData(frame, 0, 0);
    drawZone(c.x, c.y, c.w, c.h, '#ff996b', '递伞区');
    if (c.guideEnabled) drawZone(c.guideX, c.guideY, c.guideW, c.guideH, '#5fd6b1', '指路区');

    if (count >= c.area) {
      preview.fillStyle = '#111';
      preview.fillRect(x - 8, y - 1, 17, 3);
      preview.fillRect(x - 1, y - 8, 3, 17);
      preview.fillStyle = '#fff';
      preview.fillRect(x - 8, y, 17, 1);
      preview.fillRect(x, y - 8, 1, 17);
    }
    if (calibration.drag) {
      const { start: [a, b], end: [u, v], tool } = calibration.drag;
      preview.strokeStyle = tool === 'guide' ? '#5fd6b1' : '#ffffff';
      preview.lineWidth = 2;
      preview.strokeRect(a, b, u - a, v - b);
    }
  }

  let state, since, previous, lastFrame, manual;
  function resetTracker() {
    manual = false;
    state = 'WAIT_CLEAR';
    since = previous = lastFrame = null;
    hadSmooth = false;
    window.setStageProgress?.(0, null);
    record('重来等待归位');
  }
  function restart() {
    if (manual && !stream) $('signal').textContent = '摄像头未开启，可使用模拟按钮。';
    window.resetScene();
    resetTracker();
    if (stream) prompt.textContent = '先把杆头放回起点，停一下。';
    else prompt.textContent = '开启摄像头，或点「模拟递伞 / 模拟指路」体验。';
  }
  function dispatch(type, source) {
    record('输入来源 ' + source);
    state = (type === 'OFFER' || type === 'GUIDE') ? 'WAIT_WITHDRAW' : 'DONE';
    since = null;
    window.setStageProgress?.(0, null);
    window.handleAction({ type, at: performance.now(), source });
    if (state === 'DONE' && $('withdraw')) $('withdraw').disabled = true;
  }

  function advance(zone, now) {
    // Never count invisible time, stalled video, or a drag operation as stable input.
    if (zone !== previous || now - lastFrame > 180 || calibration.drag) since = null;
    if (zone === 'occluded' && previous !== zone) record('遮挡暂停');
    previous = zone;
    lastFrame = now;
    if (calibration.drag || state === 'DONE') {
      window.setStageProgress?.(0, null);
      return;
    }

    const clearing = state === 'WAIT_CLEAR';
    const awaitingEntry = state === 'ARMED' || state === 'OFFER_PENDING' || state === 'GUIDE_PENDING';
    if ((clearing || awaitingEntry) ? scene !== 'WAIT' : !['TAKE', 'HOLD'].includes(scene)) {
      window.setStageProgress?.(0, null);
      return;
    }

    if (clearing || !awaitingEntry) {
      if (zone !== 'outside') {
        since = null;
        if (!clearing) state = 'WAIT_WITHDRAW';
        window.setStageProgress?.(0, null);
        return;
      }
      since ??= now;
      if (!clearing) state = 'WITHDRAW_PENDING';
      const elapsed = now - since;
      window.setStageProgress?.(elapsed / c.withdrawMs, clearing ? null : 'withdraw');
      if (elapsed < c.withdrawMs) return;
      if (clearing) {
        since = null;
        state = 'ARMED';
        calibration.markWizard('armed', true);
        window.setStageProgress?.(0, null);
        if (typeof shadowAudio !== 'undefined') shadowAudio.play('armed');
        prompt.textContent = c.guideEnabled
          ? '把纸杆推入「递伞区」或「指路区」停一下，动作后收回起点。'
          : '把纸杆推到递伞区停一下，等影偶接稳后再收回来。';
        record('归位完成');
      } else {
        dispatch('WITHDRAW', '摄像头');
      }
      return;
    }

    // Entry dwell handling for both offer & guide zones.
    if (zone !== 'offer' && zone !== 'guide') {
      since = null;
      state = 'ARMED';
      window.setStageProgress?.(0, null);
      return;
    }
    const targetState = zone === 'guide' ? 'GUIDE_PENDING' : 'OFFER_PENDING';
    if (state !== targetState) {
      since = now;
      state = targetState;
    }
    since ??= now;
    const elapsed = now - since;
    window.setStageProgress?.(elapsed / c.offerMs, zone);
    if (elapsed < c.offerMs) return;
    dispatch(zone === 'guide' ? 'GUIDE' : 'OFFER', '摄像头');
  }

  const hints = {
    offer: '杆头在递伞区',
    guide: '杆头在指路区',
    edge: '杆头在框边，请移入框中央或起点',
    outside: '杆头在框外',
    occluded: '未看到色标，请露出杆头或校准取色'
  };
  let stream = null, callback = null, lastSample = -Infinity, lastTime = -1;
  const useVideoFrames = !!video.requestVideoFrameCallback;
  function schedule() {
    callback = useVideoFrames ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!stream) return;
    schedule();
    if (video.readyState < 2 || now - lastSample < 49 || video.currentTime === lastTime) return;
    if (lastTickAt != null) {
      const inst = 1000 / Math.max(1, now - lastTickAt);
      fps = fps ? fps * 0.8 + inst * 0.2 : inst;
    }
    lastTickAt = now;
    lastSample = now;
    lastTime = video.currentTime;
    ctx.setTransform(c.flipX ? -1 : 1, 0, 0, c.flipY ? -1 : 1, c.flipX ? width : 0, c.flipY ? height : 0);
    ctx.drawImage(video, 0, 0, width, height);
    pixels = ctx.getImageData(0, 0, width, height).data;
    const result = detect(pixels);
    if (!manual) advance(result.zone, now);
    draw(result);
    const message = manual ? '本轮使用模拟按钮，重来后恢复识别。' : '本机识别中 · ' + hints[result.zone];
    if ($('signal').textContent !== message) $('signal').textContent = message;
    const plateStatus = $('plate-status');
    if (plateStatus) {
      const text = manual ? '手动模拟' : `${hints[result.zone]} · ${fps > 0 ? fps.toFixed(0) + ' fps' : '采集'}`;
      if (plateStatus.textContent !== text) plateStatus.textContent = text;
      plateStatus.dataset.live = String(!manual);
    }
  }

  function stop(message) {
    if (callback != null) {
      if (useVideoFrames) video.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      callback = null;
    }
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    pixels = null;
    fps = 0;
    lastTickAt = null;
    lastMeasuredArea = 0;
    video.srcObject = null;
    preview.clearRect(0, 0, width, height);
    $('metrics').textContent = '等待摄像头画面';
    $('camera').textContent = '开启摄像头';
    $('signal').dataset.live = 'false';
    const plateStatus = $('plate-status');
    if (plateStatus) {
      plateStatus.textContent = '本地识别待机';
      plateStatus.dataset.live = 'false';
    }
    calibration.markWizard('camera', false);
    calibration.markWizard('armed', false);
    restart();
    $('signal').textContent = message;
    record(message);
  }

  async function startCamera(deviceId) {
    if (!navigator.mediaDevices?.getUserMedia || location.protocol === 'file:') {
      return stop('请从 localhost 本地服务打开，或使用下方模拟按钮。');
    }
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    $('camera').disabled = true;
    $('signal').textContent = '请允许浏览器使用摄像头…';
    try {
      const videoConstraint = deviceId
        ? { deviceId: { exact: deviceId }, width: 640, height: 480 }
        : { width: 640, height: 480 };
      const camera = await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
      stream = camera;
      camera.getVideoTracks()[0].onended = () => {
        if (stream === camera) stop('摄像头已断开，请重新连接或用模拟按钮。');
      };
      video.srcObject = camera;
      await video.play();
      if (stream !== camera) return;
      $('camera').textContent = '关闭摄像头';
      $('signal').dataset.live = 'true';
      const plateStatus = $('plate-status');
      if (plateStatus) {
        plateStatus.textContent = '摄像头已连接';
        plateStatus.dataset.live = 'true';
      }
      calibration.markWizard('camera', true);
      calibration.refreshDevices($('cameraSelect'));
      restart();
      schedule();
    } catch (error) {
      const reasons = {
        NotAllowedError: '摄像头未获授权，请在浏览器中允许访问',
        NotFoundError: '未找到摄像头，请检查连接',
        NotReadableError: '摄像头可能被占用，请关闭其他使用它的应用',
        OverconstrainedError: '所选摄像头不可用，请切换为默认摄像头'
      };
      stop((reasons[error.name] || '摄像头启动失败') + '，或使用下方模拟按钮。');
    } finally {
      $('camera').disabled = false;
    }
  }

  $('camera').onclick = async () => {
    if (stream) return stop('摄像头已关闭，可使用模拟按钮。');
    return startCamera(c.cameraId);
  };

  function showSetup(open) {
    $('debug').hidden = !open;
    $('setup').setAttribute('aria-expanded', String(open));
  }
  $('setup').onclick = () => {
    showSetup($('debug').hidden);
    if (!$('debug').hidden) $('debug').scrollIntoView({ block: 'nearest' });
  };
  const params = new URLSearchParams(location.search);
  showSetup(params.get('debug') === '1' || params.get('calibrate') === '1');
  if (params.get('exhibition') === '1') window.shadowRecords?.toggleExhibition(true);

  $('reset').onclick = restart;
  $('offer').onclick = () => {
    manual = true;
    $('signal').textContent = '模拟演示（借伞） · 接稳后点「模拟收杆」。';
    dispatch('OFFER', '模拟按钮');
  };
  if ($('guide')) $('guide').onclick = () => {
    manual = true;
    $('signal').textContent = '模拟演示（指路） · 记稳后点「模拟收杆」。';
    dispatch('GUIDE', '模拟按钮');
  };
  $('withdraw').onclick = () => dispatch('WITHDRAW', '模拟按钮');

  // Acceptance marker buttons & export buttons.
  document.querySelectorAll('[data-mark]').forEach(btn => {
    btn.onclick = () => {
      const note = $('markNote')?.value.trim() || '';
      window.shadowRecords?.logMarker(btn.dataset.mark, note);
      if ($('markNote')) $('markNote').value = '';
    };
  });
  if ($('exportCsv')) $('exportCsv').onclick = () => window.shadowRecords?.exportRecords('csv');
  if ($('exportJson')) $('exportJson').onclick = () => window.shadowRecords?.exportRecords('json');
  if ($('clearRecords')) $('clearRecords').onclick = () => window.shadowRecords?.clearRecords();

  const calHandle = calibration.bind(
    () => pixels,
    () => { record('校准更新'); restart(); },
    () => lastMeasuredArea
  );
  const camSelect = $('cameraSelect');
  if (camSelect) {
    calibration.refreshDevices(camSelect);
    camSelect.onchange = () => {
      calHandle.setCameraId(camSelect.value);
      if (stream) startCamera(camSelect.value);
    };
  }
  window.addEventListener('pagehide', () => stop('已停止采集'));
  restart();
})();
