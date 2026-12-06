/* =============================================================================
   Hero option 3 — the project reel (no WebGL)
   Seven real projects, one sector each. Each opens as its blueprint; a scan line turns
   the drawing into the photograph; the next project wipes in over it.
   Same interface as the 3D engine: create(pin, opts) → { set, pointer, intro, … }.
   It is also the fallback when WebGL is not available.
   ============================================================================= */
(function () {
  'use strict';
  window.GCCHeroes = window.GCCHeroes || {};
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const SW = [0, 0.14, 0.28, 0.42, 0.56, 0.70, 0.84];
  const L10N = window.GCC_I18N && window.GCC_I18N.js;
  const MODES = (L10N && L10N.misc && L10N.misc.reelModes) || ['BLUEPRINT', 'SCANNING', 'AS BUILT'];
  const LABELS = ['Design', 'Industrial', 'Petrochem', 'Logistics', 'Commercial', 'Residential', 'Mixed-use'];
  const PHASES = SW.map((a, i) => ({ key: 'k' + i, label: LABELS[i], a, b: i < SW.length - 1 ? SW[i + 1] : 1 }));

  const SHOTS = [
    { img: 'office', pos: '50% 46%' }, { img: 'snam', pos: '40% 55%' }, { img: 'sinopec', pos: '44% 50%' }, { img: 'logistics', pos: '55% 52%' },
    { img: 'jal', pos: '50% 40%' }, { img: 'villas', pos: '50% 55%' }, { img: 'abahussain', pos: '52% 55%' },
  ];

  const content = [
    { no: 'FROM DRAWING TO REALITY', title: 'Every project starts as a drawing.',
      text: 'We resolve each building on paper first — then our own crews deliver it exactly as drawn. Even the building that carries our name started this way.',
      tags: ['Design', 'Build', 'Deliver'], site: 'JUBAIL · KSA' },
    { no: 'INDUSTRIAL · AUTOMOTIVE', title: 'SNAM Automotive Plant.',
      text: 'Construction of the Kingdom’s 3rd-largest automobile manufacturing &amp; assembly plant — press, body, paint, component and assembly lines.',
      tags: ['Automotive', 'Industrial', 'Ongoing'], site: 'JUBAIL' },
    { no: 'PETROCHEMICAL', title: 'SINOPEC Pipe Fabrication Workshop.',
      text: 'Workshop infrastructure, foundations, structural steel &amp; PEB, utilities and external works — a complete, fit-for-purpose fabrication facility.',
      tags: ['Petrochemical', 'Workshop'], site: 'SAUDI ARABIA' },
    { no: 'LOGISTICS &amp; WAREHOUSING', title: 'Built for the supply chain.',
      text: 'Warehouses, loading docks and heavy-duty yards — logistics facilities engineered for round-the-clock operations.',
      tags: ['Logistics', 'Warehousing'], site: 'SAUDI ARABIA' },
    { no: 'COMMERCIAL · HEADQUARTERS', title: 'JAL International Headquarters.',
      text: 'Corporate headquarters delivered for one of Jubail’s established industrial service groups.',
      tags: ['Commercial', 'Offices'], site: 'JUBAIL' },
    { no: 'RESIDENTIAL', title: 'Luxurious villas, Al Khobar.',
      text: 'A private residential development — structure, finishes, pools and landscaping, built to a premium standard.',
      tags: ['Residential', 'Ongoing'], site: 'AL KHOBAR' },
    { no: 'MIXED-USE', title: 'ABA Hussain mixed-use building.',
      text: 'A mixed-use development building in Fanateer, Jubail — from foundations to the street-front finishes.',
      tags: ['Mixed-use', 'Ongoing'], site: 'FANATEER · JUBAIL' },
  ];

  function create(pin, opts) {
    opts = opts || {};
    const n = SHOTS.length;
    const wrap = document.createElement('div');
    wrap.className = 'reel'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = SHOTS.map((s, k) => `
      <div class="reel__shot" style="--pos:${s.pos}">
        <div class="reel__img">
          <img class="reel__real" src="assets/img/${s.img}.webp" alt="" ${k > 1 ? 'loading="lazy"' : ''} decoding="async">
          <img class="reel__bp" src="assets/img/${s.img}-blueprint.webp" alt="" ${k > 1 ? 'loading="lazy"' : ''} decoding="async">
        </div>
        <i class="reel__beam"></i>
        <i class="reel__edge"></i>
      </div>`).join('') + `
      <div class="reel__frame"><i></i><i></i><i></i><i></i>
        <span class="reel__file mono"><b id="reelNo">01</b> / ${String(n).padStart(2, '0')}</span>
        <span class="reel__mode mono" id="reelMode">${MODES[0]}</span>
      </div>`;
    const anchor = pin.querySelector('.build__shade');
    pin.insertBefore(wrap, anchor);
    const shots = Array.from(wrap.querySelectorAll('.reel__shot'));
    const parts = shots.map(s => ({ s, img: s.querySelector('.reel__img'), real: s.querySelector('.reel__real'), bp: s.querySelector('.reel__bp'), beam: s.querySelector('.reel__beam'), edge: s.querySelector('.reel__edge') }));
    // images in hidden shots never start loading by themselves: fetch the next two ahead of time
    const prefetch = (k) => { for (let j = k; j < Math.min(n, k + 3); j++) { parts[j].real.loading = 'eager'; parts[j].bp.loading = 'eager'; } };
    const fileNo = wrap.querySelector('#reelNo'), mode = wrap.querySelector('#reelMode');

    let bT = 0, heroAmt = 1, draw = 0, running = false, raf = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const stats = { built: 0, total: n };
    let lastNo = -1, lastMode = '';

    function apply() {
      const b = bT;
      let built = 0, cur = 0;
      for (let k = 0; k < n; k++) {
        const s0 = SW[k], s1 = k < n - 1 ? SW[k + 1] : 1.04, p = parts[k];
        const inA = k === 0 ? -1 : s0 - 0.04, inB = k === 0 ? 0 : s0 + 0.02;
        const visible = b >= inA && (k === n - 1 || b < (k < n - 2 ? SW[k + 2] : 1.1));
        p.s.style.visibility = visible ? '' : 'hidden';
        if (!visible) continue;
        if (b >= s0) cur = k;
        // the wipe in, right to left, with a red edge
        const w = k === 0 ? 1 : smooth(range(b, inA, inB));
        const cut = (1 - w) * 100;
        p.s.style.clipPath = w >= 1 ? 'none' : `inset(0 0 0 ${cut.toFixed(2)}%)`;
        p.edge.style.opacity = w > 0 && w < 1 ? '1' : '0';
        p.edge.style.left = cut.toFixed(2) + '%';
        // blueprint → photograph: the scan runs top to bottom
        const sa = k === 0 ? 0.015 : s0 + 0.02, sb = sa + 0.075;
        const scan = smooth(range(b, sa, sb)) * 100;
        const d = k === 0 ? draw : 1;   // the hero drawing plots in from the left
        p.bp.style.clipPath = `inset(${scan.toFixed(2)}% ${((1 - d) * 100).toFixed(2)}% 0 0)`;
        p.beam.style.top = scan.toFixed(2) + '%';
        p.beam.style.opacity = scan > 0.2 && scan < 99.8 ? '1' : '0';
        if (scan >= 100) built++;
        // a slow push-in across the shot's whole life, and a little parallax with the pointer
        const life = easeOut(range(b, inA, s1 + 0.03));
        const z = 1.18 - 0.16 * life;
        const dx = (k % 2 ? -1 : 1) * (1 - life) * 2.2 + pointer.x * 1.4;
        p.img.style.transform = `translate3d(${dx.toFixed(2)}%, ${(pointer.y * -1.2).toFixed(2)}%, 0) scale(${z.toFixed(4)})`;
      }
      stats.built = built;
      if (cur !== lastNo) { lastNo = cur; prefetch(cur); fileNo.textContent = String(cur + 1).padStart(2, '0'); }
      const sa = cur === 0 ? 0.015 : SW[cur] + 0.02;
      const m = b < sa + 0.002 ? 0 : b < sa + 0.075 ? 1 : 2;
      if (m !== lastMode) { lastMode = m; mode.textContent = MODES[m]; mode.classList.toggle('is-live', m === 2); }
      wrap.style.setProperty('--hero', heroAmt.toFixed(3));
    }
    function loop() {
      if (!running) return;
      pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
      apply();
      raf = requestAnimationFrame(loop);
    }
    apply();

    return {
      PHASES,
      set(b, hero) { bT = clamp(b); heroAmt = clamp(hero); if (!running) apply(); },
      pointer(x, y) { pointer.tx = x; pointer.ty = y; },
      intro(duration) {
        const d = (duration || 2.6) * 1000, t0 = performance.now();
        const step = (now) => { draw = easeOut(clamp((now - t0) / d)); if (!running) apply(); if (draw < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      },
      showGhost() { draw = 1; apply(); },
      start() { if (running) return; running = true; raf = requestAnimationFrame(loop); },
      stop() { running = false; cancelAnimationFrame(raf); },
      renderOnce() { apply(); },
      warm() { return Promise.resolve(); },
      resize() {},
      stats: () => stats,
    };
  }

  window.GCCHeroes.reel = {
    id: 'reel', engine: 'reel', PHASES, content, create,
    SWITCH: SW,
    hud: { title: 'PROJECT FILE', count: 'PROJECTS', site: 'JUBAIL · KSA', gantt: 'PORTFOLIO' },
    clock: (b, i) => 'FILE ' + String(Math.max(0, i) + 1).padStart(2, '0') + ' / ' + String(SW.length).padStart(2, '0'),
  };
})();
