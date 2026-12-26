(() => {
  const STAGE_SVG = `<svg class="scene-art" viewBox="0 0 1200 600" role="img" aria-label="古墨烟雨山水中，一名皮影行客在桥畔等候你递伞或指路">
<defs>
  <radialGradient id="guide-wash" cx="78%" cy="34%" r="68%">
    <stop offset="0%" stop-color="#c8ddd6" stop-opacity=".56"/>
    <stop offset="52%" stop-color="#5d8479" stop-opacity=".22"/>
    <stop offset="100%" stop-color="#1d3530" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lamp-halo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fff8e0" stop-opacity=".62"/>
    <stop offset="45%" stop-color="#f2cf84" stop-opacity=".20"/>
    <stop offset="100%" stop-color="#f2cf84" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe7ad" stop-opacity=".86"/>
    <stop offset="52%" stop-color="#c94b28" stop-opacity=".26"/>
    <stop offset="100%" stop-color="#c94b28" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="vignette-h" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#1a1d1b" stop-opacity=".26"/>
    <stop offset="12%" stop-color="#1a1d1b" stop-opacity="0"/>
    <stop offset="88%" stop-color="#1a1d1b" stop-opacity="0"/>
    <stop offset="100%" stop-color="#1a1d1b" stop-opacity=".28"/>
  </linearGradient>
  <linearGradient id="vignette-v" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#181b19" stop-opacity=".20"/>
    <stop offset="14%" stop-color="#181b19" stop-opacity="0"/>
    <stop offset="86%" stop-color="#181b19" stop-opacity="0"/>
    <stop offset="100%" stop-color="#181b19" stop-opacity=".32"/>
  </linearGradient>
  <linearGradient id="canopy-grad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#c84028"/>
    <stop offset="58%" stop-color="#a83121"/>
    <stop offset="100%" stop-color="#762015"/>
  </linearGradient>
  <linearGradient id="robe-grad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#3a332d"/>
    <stop offset="58%" stop-color="#22211e"/>
    <stop offset="100%" stop-color="#141514"/>
  </linearGradient>
  <pattern id="rain-far" width="118" height="140" patternUnits="userSpaceOnUse">
    <path d="M18 0L4 38M72 34L61 68M104 82L92 118M42 96L32 132" stroke="#363c39" stroke-width=".9" opacity=".16"/>
  </pattern>
  <pattern id="rain-near" width="160" height="180" patternUnits="userSpaceOnUse">
    <path d="M36 0L10 64M116 42L94 98M70 112L46 172" stroke="#282d2b" stroke-width="1.25" opacity=".24"/>
  </pattern>
  <clipPath id="screen-clip"><rect x="0" y="0" width="1200" height="600"/></clipPath>
</defs>

<g clip-path="url(#screen-clip)">
  <!-- Bespoke Song-dynasty splashed-ink Hengshan painting (local offline WebP) -->
  <image href="assets/ink-landscape-rain.webp" x="0" y="0" width="1200" height="600" preserveAspectRatio="xMidYMid slice"/>
  <rect class="guide-sky" width="1200" height="600" fill="url(#guide-wash)"/>
  <g class="lamp-core">
    <circle cx="330" cy="186" r="175" fill="url(#lamp-halo)"/>
  </g>

  <!-- Far right ink-wash arched stone bridge & signpost (illuminates in guide branch) -->
  <g class="bridge-group" opacity=".52">
    <path d="M876 472Q952 442 1030 442Q1108 442 1200 468V496H876Z" fill="#2e3330"/>
    <path d="M976 496A54 38 0 0 1 1084 496Z" fill="#ede8db" opacity=".78"/>
    <path d="M884 466Q952 436 1030 436Q1110 436 1196 462" fill="none" stroke="#222624" stroke-width="2.6"/>
    <path d="M916 453V465M946 445V458M978 439V451M1012 436V448M1046 436V448M1080 439V452M1114 445V458M1146 452V465" stroke="#222624" stroke-width="2.2"/>
    <g class="bridge-beacon">
      <circle cx="1096" cy="406" r="56" fill="url(#lantern-glow)"/>
      <path d="M1096 458V398M1096 400L1112 406" stroke="#222624" stroke-width="2.8" fill="none"/>
      <rect x="1105" y="407" width="14" height="19" rx="5" fill="#b83622" stroke="#361c16" stroke-width="1.6"/>
      <rect x="1108" y="411" width="8" height="11" rx="3" fill="#ffe9ad" opacity=".9"/>
    </g>
    <g class="signpost">
      <path d="M916 488V364" stroke="#252927" stroke-width="5.5"/>
      <path d="M896 382H958L970 393L958 404H896Z" fill="#323734" stroke="#1b1e1c" stroke-width="1.8"/>
      <path d="M906 393H952" stroke="#d9c698" stroke-width="1.4" opacity=".78"/>
      <path d="M926 418H878L868 428L878 438H926Z" fill="#2b2f2d" stroke="#1b1e1c" stroke-width="1.8"/>
    </g>
  </g>

  <!-- Left ink pavilion eave & hanging vermilion lantern -->
  <g class="eave-group">
    <path d="M-10 144Q92 142 162 110Q192 96 226 68Q204 114 148 148Q78 176 -10 178Z" fill="#1d201e"/>
    <path d="M-6 172Q78 168 146 140Q188 122 216 86" fill="none" stroke="#9e875c" stroke-width="1.8" opacity=".68"/>
    <path d="M44 166V488" stroke="#1b1e1c" stroke-width="15"/>
    <path d="M38 166V488" stroke="#535754" stroke-width="1.8" opacity=".45"/>
    <path d="M56 170L102 222" stroke="#1d201e" stroke-width="4.5"/>
    <g class="hanging-lantern">
      <circle cx="152" cy="214" r="68" fill="url(#lantern-glow)" class="lantern-aura"/>
      <path d="M152 142V182" stroke="#222523" stroke-width="2"/>
      <rect x="142" y="180" width="20" height="5" rx="2" fill="#1a1c1b"/>
      <ellipse cx="152" cy="209" rx="19" ry="25" fill="#a83121" stroke="#361812" stroke-width="1.8"/>
      <path d="M152 184V234M141 188Q136 209 141 230M163 188Q168 209 163 230" fill="none" stroke="#f0c87d" stroke-width="1.2" opacity=".68"/>
      <ellipse cx="152" cy="209" rx="9" ry="15" fill="#ffeba8" opacity=".64"/>
      <rect x="142" y="232" width="20" height="5" rx="2" fill="#1a1c1b"/>
      <path d="M152 237V256M148 256L152 268L156 256" stroke="#862417" stroke-width="2" fill="none"/>
    </g>
  </g>

  <!-- Subtle ink shoreline & lantern reflection -->
  <path d="M0 492Q220 486 440 494T860 492T1200 494" fill="none" stroke="#343835" stroke-width="1.6" opacity=".32"/>
  <ellipse cx="152" cy="526" rx="46" ry="7" fill="#c94b28" opacity=".11"/>
  <ellipse cx="1096" cy="518" rx="40" ry="6" fill="#d97236" opacity=".14" class="beacon-reflect"/>

  <g class="ripples" fill="none" stroke="#3a403d" stroke-width="1.15">
    <ellipse class="ripple r1" cx="268" cy="526" rx="22" ry="4.5"/>
    <ellipse class="ripple r2" cx="468" cy="542" rx="28" ry="5"/>
    <ellipse class="ripple r3" cx="624" cy="518" rx="20" ry="4"/>
    <ellipse class="ripple r4" cx="892" cy="536" rx="26" ry="4.8"/>
    <ellipse class="ripple r5" cx="1014" cy="552" rx="18" ry="3.6"/>
  </g>

  <g class="rain rain-far-layer"><rect width="1280" height="760" x="-40" y="-140" fill="url(#rain-far)"/></g>
  <g class="rain rain-near-layer"><rect width="1280" height="760" x="-40" y="-140" fill="url(#rain-near)"/></g>

  <ellipse cx="755" cy="498" rx="78" ry="10" fill="#3c2b1d" opacity=".25" class="floor-shadow"/>

  <g class="traveler" transform="translate(695 168)">
    <g class="facing">
      <g class="figure">
        <g class="puppet-rods" stroke="#2c2117" stroke-width="1.5" opacity=".24" fill="none">
          <path d="M58 214L72 442"/>
          <path d="M36 196L-18 442"/>
        </g>

        <g class="back-leg">
          <path d="M44 230L36 298L19 317Q14 328 34 328L61 320L68 242Z" fill="#2e241f" stroke="#221915" stroke-width="2"/>
          <path d="M44 246L52 250L44 300M25 319Q37 315 53 316" fill="none" stroke="#b68d55" stroke-width="1.8"/>
          <circle cx="52" cy="240" r="3" fill="#cfa262"/>
        </g>

        <g class="front-leg">
          <path d="M72 231L83 298L104 312Q112 322 98 326L74 322L52 246Z" fill="#3c2922" stroke="#221915" stroke-width="2"/>
          <path d="M68 246L77 298M78 316L96 318" fill="none" stroke="#c0965c" stroke-width="1.8"/>
          <circle cx="67" cy="240" r="3" fill="#cfa262"/>
        </g>

        <g class="robe">
          <path class="robe-body" d="M46 92Q74 78 92 102L108 219Q78 251 15 227L33 142Z" fill="url(#robe-grad)" stroke="#1f140f" stroke-width="2.6"/>
          <path d="M88 112Q114 146 119 212L102 222L88 148Z" fill="#301c16" stroke="#1f140f" stroke-width="2"/>
          <path d="M48 103L65 131L90 98M65 132L57 221M24 203Q62 219 102 203" fill="none" stroke="#cca164" stroke-width="2.6"/>
          <path d="M35 162Q64 172 95 162" fill="none" stroke="#b33820" stroke-width="5" opacity=".88"/>
          <path d="M68 168L64 204M68 168L73 200" stroke="#cca164" stroke-width="2"/>
          <path d="M36 154Q47 142 54 156Q44 162 39 175M76 170Q89 158 96 175M34 191L43 184L49 193L41 200Z" fill="none" stroke="#d4aa6d" stroke-width="1.8"/>
          <path d="M40 218Q47 211 54 218Q61 225 68 218Q75 211 82 218" fill="none" stroke="#e2bd7e" stroke-width="1.6" opacity=".75"/>
          <path d="M78 108Q96 122 92 154L78 158L72 126Z" fill="#462a20" stroke="#1f140f" stroke-width="2"/>
        </g>

        <g class="head-group">
          <path d="M49 91L51 74Q37 71 34 59L26 57L34 46Q29 20 48 13Q81 2 89 31L84 63Q81 81 69 83L70 94Z" fill="#35241e" stroke="#1f1611" stroke-width="2"/>
          <path d="M12 37Q54 -4 108 32Q72 28 54 24Q34 30 12 37Z" fill="#422d21" stroke="#1f1611" stroke-width="2"/>
          <path d="M22 33Q56 8 96 30" fill="none" stroke="#cc9f62" stroke-width="2"/>
          <path d="M36 47L44 44" stroke="#f5dfaf" stroke-width="2.6"/>
          <path d="M39 62Q46 65 49 60" stroke="#d8b37b" stroke-width="1.8" fill="none"/>
          <circle cx="58" cy="84" r="3" fill="#cfa262"/>
        </g>

        <g class="reach-arm">
          <path d="M44 107Q23 106 23 125L21 169L30 194L45 190L43 161L57 125Z" fill="#593528" stroke="#221712" stroke-width="2.6"/>
          <path d="M26 154L44 155M28 163L43 164" stroke="#d5a86a" stroke-width="2.4"/>
          <path d="M30 189L31 205Q38 215 45 204L44 188Z" fill="#37251d" stroke="#1f1510" stroke-width="1.8"/>
          <circle cx="43" cy="116" r="4.5" fill="#d7ad6b" stroke="#2c1d15" stroke-width="1.2"/>
          <circle cx="35" cy="158" r="2.8" fill="#d7ad6b"/>

          <g class="umbrella-prop">
            <path class="umbrella-tip" d="M38 33V-44" fill="none" stroke="#36241a" stroke-width="4"/>
            <path class="shaft" d="M38 202V32M38 202Q38 215 48 209" fill="none" stroke="#36241a" stroke-width="4"/>
            <path class="tassel" d="M46 210L48 228M44 228H52L48 242Z" fill="#b33820" stroke="#6d2113" stroke-width="1.2"/>
            <g class="closed-canopy">
              <path d="M38 35Q17 58 29 154L42 168L49 153Q57 65 38 35Z" fill="url(#canopy-grad)" stroke="#622316" stroke-width="2"/>
              <path d="M38 42L37 157" stroke="#f0bb73" stroke-width="2"/>
            </g>
            <g class="open-canopy">
              <path d="M-76 66Q-25-36 38-37Q105-33 152 66Q125 49 104 66Q81 48 60 66Q38 48 17 66Q-5 48-28 66Q-50 49-76 66Z" fill="url(#canopy-grad)" stroke="#5c2115" stroke-width="3"/>
              <path d="M38-37Q3 1-28 66M38-37Q31 8 17 66M38-37Q53 9 60 66M38-37Q81 0 104 66" fill="none" stroke="#e9b269" stroke-width="2"/>
              <path d="M-64 56Q38 32 140 56" fill="none" stroke="#f5cb86" stroke-width="1.4" opacity=".65"/>
            </g>
          </g>

          <g class="guide-lantern-prop">
            <path d="M38 196L12 166" stroke="#3c2a1d" stroke-width="3"/>
            <circle cx="8" cy="196" r="46" fill="url(#lantern-glow)"/>
            <path d="M12 166V180" stroke="#3c2a1d" stroke-width="2"/>
            <ellipse cx="8" cy="196" rx="12" ry="16" fill="#d45526" stroke="#452418" stroke-width="2"/>
            <ellipse cx="8" cy="196" rx="6" ry="10" fill="#fff0be" opacity=".88"/>
          </g>
        </g>
      </g>
    </g>
  </g>

  <rect width="1200" height="600" fill="url(#vignette-h)" pointer-events="none"/>
  <rect width="1200" height="600" fill="url(#vignette-v)" pointer-events="none"/>
  <g stroke="#9a7e4b" stroke-width="1.8" fill="none" opacity=".58" pointer-events="none">
    <path d="M14 48V14H48M1152 14H1186V48M14 552V586H48M1152 586H1186V552"/>
  </g>
</g>
</svg>`;

  const CLOSEUP_HTML = `<div class="closeup-stage" id="closeup-stage" hidden>
  <canvas class="closeup-rain" id="closeup-rain" aria-hidden="true"></canvas>
  <svg class="closeup-svg" viewBox="0 0 792 528" role="img" aria-label="古墨宣纸上一把朱红油纸伞与等待接伞的影手，可向右拖动伞柄递伞">
    <g class="water-idle" transform="translate(306 458)" aria-hidden="true">
      <ellipse rx="204" ry="33" fill="none" stroke="#B89A7C" stroke-opacity=".34" stroke-width="1"/>
      <ellipse rx="164" ry="26" fill="none" stroke="#B89A7C" stroke-opacity=".38" stroke-width="1"/>
      <ellipse rx="124" ry="19" fill="none" stroke="#B33820" stroke-opacity=".28" stroke-width="1"/>
      <ellipse rx="84" ry="13" fill="none" stroke="#B33820" stroke-opacity=".34" stroke-width="1"/>
      <circle r="2.8" fill="#B33820"/>
    </g>
    <g class="water-received" transform="translate(492 458)" aria-hidden="true">
      <image href="assets/water-ring.webp" x="-304" y="-57" width="608" height="114" preserveAspectRatio="xMidYMid meet"/>
    </g>
    <g class="umbrella-rig" id="closeup-rig" transform="translate(362 96) rotate(13) scale(0.70) translate(-384 -48)">
      <image href="assets/umbrella.webp" x="0" y="0" width="768" height="512" preserveAspectRatio="xMidYMid meet"/>
    </g>
    <g class="hand-group" id="closeup-hand" transform="translate(595 410)">
      <g class="hand-reach" transform="scale(0.87) translate(-32 -48)">
        <image href="assets/hand-reach.webp" x="0" y="0" width="256" height="96" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <g class="hand-catch" transform="scale(0.87) translate(-32 -48)">
        <image href="assets/hand-catch.webp" x="0" y="0" width="256" height="96" preserveAspectRatio="xMidYMid meet"/>
      </g>
    </g>
    <path class="try-arrow" d="M366 436 C438 418 504 416 558 428" fill="none" stroke="#B33820" stroke-width="1.6" stroke-dasharray="6 5" stroke-linecap="round"/>
    <path class="try-arrow" d="M550 420 L560 429 L548 433" fill="none" stroke="#B33820" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="grab-cue" aria-hidden="true">
      <circle class="grab-pulse" cx="290" cy="396" r="14" fill="none" stroke="#B33820" stroke-width="1.6"/>
      <circle cx="290" cy="396" r="4.5" fill="#B33820"/>
    </g>
    <circle class="handle-hit" id="closeup-handle" cx="292" cy="396" r="56" fill="transparent"/>
  </svg>
  <p class="closeup-hint" id="closeup-hint">向右拖动伞柄，或点下方按钮递伞</p>
</div>`;

  document.querySelectorAll('[data-stage-art]').forEach(slot => {
    slot.innerHTML = STAGE_SVG;
  });
  document.querySelectorAll('[data-closeup-slot]').forEach(slot => {
    slot.innerHTML = CLOSEUP_HTML;
  });

  // Subtle paper-rain canvas + interactive draggable handle for the LinkYuan close-up view.
  const stageEl = document.getElementById('stage');
  const closeupEl = document.getElementById('closeup-stage');
  const rainCanvas = document.getElementById('closeup-rain');
  const rigEl = document.getElementById('closeup-rig');
  const handEl = document.getElementById('closeup-hand');
  const handleEl = document.getElementById('closeup-handle');
  const hintEl = document.getElementById('closeup-hint');
  if (!stageEl || !closeupEl || !rigEl || !handleEl) return;

  let dragging = false;
  let startX = 0;
  let dragOffset = 0;

  function applyRigTransform(progress = 0) {
    // Interpolate from resting tilt above left water ripple to cradled inside hand-catch palm.
    const t = Math.max(0, Math.min(1, progress));
    const tx = 362 + (542 - 362) * t;
    const ty = 96 + (112 - 96) * t;
    const rot = 13 * (1 - t);
    const sc = 0.70 - 0.02 * t;
    rigEl.setAttribute(
      'transform',
      `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)}) translate(-384 -48)`
    );
    if (handEl) {
      const hx = 595 + (542 - 595) * Math.pow(t, 1.15);
      handEl.setAttribute('transform', `translate(${hx.toFixed(1)} 410)`);
    }
  }

  function syncCloseupPose() {
    const s = stageEl.dataset.scene;
    const b = stageEl.dataset.branch;
    if (dragging) return;
    if (s === 'WAIT') {
      applyRigTransform(0);
      if (hintEl) hintEl.textContent = '向右拖动伞柄，或点下方按钮递伞';
    } else if (s === 'TAKE') {
      applyRigTransform(0.68);
      if (hintEl) hintEl.textContent = b === 'guide' ? '他循你所指望去…' : '正在递向影手…';
    } else if (s === 'HOLD') {
      applyRigTransform(1);
      if (hintEl) hintEl.textContent = b === 'guide' ? '前路记稳，向左拖动或点收杆' : '伞递到了，向左拖或点收杆';
    } else if (s === 'WALK') {
      applyRigTransform(1);
      if (hintEl) hintEl.textContent = b === 'guide' ? '他已拱手提灯赴桥' : '影偶撑伞走入雨幕';
    } else {
      applyRigTransform(1);
      if (hintEl) hintEl.textContent = '这一幕结束，点「重来」再来一次';
    }
  }

  new MutationObserver(syncCloseupPose).observe(stageEl, { attributeFilter: ['data-scene', 'data-branch'] });
  syncCloseupPose();

  const svgEl = closeupEl.querySelector('.closeup-svg');
  handleEl.style.cursor = 'grab';
  handleEl.addEventListener('pointerdown', e => {
    const s = stageEl.dataset.scene;
    if (!['WAIT', 'TAKE', 'HOLD'].includes(s)) return;
    dragging = true;
    startX = e.clientX;
    dragOffset = s === 'WAIT' ? 0 : 1;
    handleEl.style.cursor = 'grabbing';
    handleEl.setPointerCapture?.(e.pointerId);
  });
  handleEl.addEventListener('pointermove', e => {
    if (!dragging) return;
    const width = svgEl?.getBoundingClientRect().width || 792;
    const dx = (e.clientX - startX) * (792 / Math.max(1, width));
    applyRigTransform(dragOffset + dx / 180);
  });
  function releaseDrag(e) {
    if (!dragging) return;
    const width = svgEl?.getBoundingClientRect().width || 792;
    const dx = (e.clientX - startX) * (792 / Math.max(1, width));
    const s = stageEl.dataset.scene;
    dragging = false;
    handleEl.style.cursor = 'grab';
    if (s === 'WAIT' && dx > 62) {
      window.handleAction?.({ type: 'OFFER', at: performance.now(), source: '纸伞拖控' });
    } else if ((s === 'TAKE' || s === 'HOLD') && dx < -54) {
      window.handleAction?.({ type: 'WITHDRAW', at: performance.now(), source: '纸伞拖控' });
    }
    syncCloseupPose();
  }
  handleEl.addEventListener('pointerup', releaseDrag);
  handleEl.addEventListener('pointercancel', () => {
    dragging = false;
    handleEl.style.cursor = 'grab';
    syncCloseupPose();
  });

  // Gentle slanted rain lines matching LinkYuan's drafting-paper close-up stage.
  const ctx = rainCanvas?.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const drops = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 10 + Math.random() * 14,
    speed: 0.35 + Math.random() * 0.45,
    alpha: 0.08 + Math.random() * 0.14
  }));
  let raf = 0;

  function resizeRain() {
    if (!rainCanvas) return;
    const r = closeupEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    rainCanvas.width = Math.round(r.width * dpr);
    rainCanvas.height = Math.round(r.height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function stepRain() {
    raf = 0;
    if (!ctx || closeupEl.hidden) return;
    const r = closeupEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    ctx.clearRect(0, 0, r.width, r.height);
    for (const d of drops) {
      if (!reduced.matches) {
        d.x -= d.speed * 0.0022;
        d.y += d.speed * 0.012;
        if (d.y > 1.05 || d.x < -0.05) {
          d.x = Math.random() * 1.15;
          d.y = -0.05;
        }
      }
      ctx.strokeStyle = `rgba(116,96,76,${d.alpha.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const px = d.x * r.width;
      const py = d.y * r.height;
      ctx.moveTo(px, py);
      ctx.lineTo(px - d.len * 0.2, py + d.len);
      ctx.stroke();
    }
    if (!reduced.matches) raf = requestAnimationFrame(stepRain);
  }

  window.syncCloseupStage = () => {
    resizeRain();
    syncCloseupPose();
    if (!closeupEl.hidden && !raf) raf = requestAnimationFrame(stepRain);
  };
  addEventListener('resize', () => { if (!closeupEl.hidden) resizeRain(); });
})();
