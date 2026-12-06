/* =============================================================================
   GCC — Gulf Construction Co. · Home — motion
   GSAP 3.13 (ScrollTrigger, SplitText) + Lenis. Each section is one function.
   ============================================================================= */
(function () {
  'use strict';

  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NARROW = () => innerWidth < 900;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const html = document.documentElement;
  // language: strings come from GCC_I18N (i18n.js); DIR flips horizontal motion for Arabic (right to left)
  const I18N = window.GCC_I18N || { lang: 'en', rtl: false, dir: 1, t: (k, d) => d, js: null };
  const RTL = I18N.rtl, DIR = I18N.dir, AJ = I18N.js;
  const TX = (k, en) => (AJ && AJ.misc && AJ.misc[k] != null ? AJ.misc[k] : en);

  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ───────────── smooth scroll ───────────── */
  let lenis = null, vel = 0;
  if (!REDUCED && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on('scroll', (e) => { vel = e.velocity || 0; ScrollTrigger.update(); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  } else {
    let last = scrollY;
    addEventListener('scroll', () => { vel = scrollY - last; last = scrollY; }, { passive: true });
  }
  gsap.ticker.add(() => { vel *= 0.92; });

  /* ───────────── loader: the roller shutter ───────────── */
  let bim = null;
  function runLoader(onOpen) {
    const shutter = $('#shutter'), count = $('#loadCount'), bar = $('#loadBar');
    const s = { v: 0 }; let target = 0, opened = false;
    const draw = () => { count.textContent = pad(Math.round(s.v), 3); bar.style.transform = `scaleX(${s.v / 100})`; };
    const open = () => {
      if (opened) return; opened = true;
      const tl = gsap.timeline({ onComplete: () => { shutter.style.display = 'none'; } });
      tl.to('.shutter__inner', { y: -40, autoAlpha: 0, duration: 0.5, ease: 'power2.in' })
        .to(shutter, { yPercent: -100, duration: 1.25, ease: 'expo.inOut' }, 0.25)
        .add(onOpen, 0.75);
    };
    const to = (t) => {
      target = Math.max(target, t);
      gsap.to(s, { v: target, duration: target >= 100 ? 0.7 : 1.1, ease: 'power2.out', overwrite: true, onUpdate: draw,
        onComplete: () => { if (s.v >= 99.5) setTimeout(open, 180); } });
    };
    to(22);
    // done on fonts, on load or after 1.6 s, whichever comes first, but never sooner than 1.2 s
    const t0 = performance.now(); let done = false;
    const finish = () => { if (done) return; done = true; to(64); setTimeout(() => to(100), Math.max(0, 1200 - (performance.now() - t0))); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(finish);
    if (document.readyState === 'complete') finish(); else addEventListener('load', finish);
    setTimeout(finish, 1600);
  }

  /* ───────────── header, menu, anchors, clock ───────────── */
  let buildST = null;
  function scrollToTarget(hash) {
    let y;
    if (hash === '#top') y = 0;
    else if (hash === '#services' && buildST) y = buildST.start + (buildST.end - buildST.start) * 0.09;
    else {
      const el = $(hash); if (!el) return;
      const sec = el.closest('section') || el;
      y = sec.getBoundingClientRect().top + scrollY;
      const st = ScrollTrigger.getAll().find(t => t.pin && sec.contains(t.pin));
      if (st) y = st.start;
    }
    if (lenis) lenis.scrollTo(y, { duration: Math.min(2.6, 1 + Math.abs(y - scrollY) / 9000) });
    else window.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
  }
  let headerSync = () => {};
  function setupHeader() {
    const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
    let last = 0;
    const onScroll = () => {
      const y = scrollY;
      hdr.classList.toggle('is-solid', y > 40);
      // over the light 3D hero the header turns dark-on-light
      hdr.classList.toggle('is-paper', html.classList.contains('hero-3d') && (!buildST || y < buildST.end - 40));
      if (!html.classList.contains('menu-open')) {
        if (y > 700 && y - last > 6) hdr.classList.add('is-hidden');
        else if (last - y > 6 || y < 700) hdr.classList.remove('is-hidden');
      }
      last = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    headerSync = onScroll;

    const setMenu = (open) => {
      html.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      menu.inert = !open;
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && !REDUCED) gsap.from($$('.menu__nav a'), { y: 50, autoAlpha: 0, stagger: 0.04, duration: 0.9, ease: 'expo.out', delay: 0.15 });
    };
    menu.inert = true;
    burger.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const hash = a.getAttribute('href'); if (hash.length < 2) return;
      e.preventDefault();
      if (html.classList.contains('menu-open')) setMenu(false);
      scrollToTarget(hash);
    });

    const clock = $('#clock');
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()) + ' ' + TX('tz', 'AST'); };
    tick(); setInterval(tick, 15000);
  }

  /* ───────────── magnetic buttons ───────────── */
  function setupMagnetic() {
    if (!FINE || REDUCED) return;
    $$('.magnetic').forEach((el) => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, .45)' });
      const qy = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, .45)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.28); qy((e.clientY - (r.top + r.height / 2)) * 0.36);
      });
      el.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ───────────── headings: masked lines ───────────── */
  function revealTitles() {
    if (REDUCED) return;
    $$('.title, .cta__title').forEach((h) => {
      const s = new SplitText(h, { type: 'lines', mask: 'lines' });
      gsap.from(s.lines, { yPercent: 112, duration: 1.25, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    $$('.eyebrow').forEach((e) => {
      if (e.closest('.hero')) return;
      gsap.from(e, { autoAlpha: 0, x: -24 * DIR, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 92%' } });
    });
    $$('.lead').forEach((e) => gsap.from(e, { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%' } }));
  }

  /* ═════════════ 00 · HERO + LIVE BUILD ═════════════ */
  const HERO_END = 0.06, BUILD_END = 0.955;
  // which hero option is shown: ?hero=1 (industrial complex) · 2 (tower); the project reel is the no-WebGL fallback
  const HERO_IDS = { 1: 'complex', 2: 'tower' };
  const HEROES = window.GCCHeroes || {};
  const heroNo = (() => { const q = +new URLSearchParams(location.search).get('hero'); return HERO_IDS[q] && HEROES[HERO_IDS[q]] ? q : 1; })();
  // an option's words in the page language
  function localize(H) {
    const L = AJ && AJ.heroes && H && AJ.heroes[H.id];
    if (!L || H._l10n) return H;
    H._l10n = true;
    if (L.labels) H.PHASES.forEach((p, i) => { if (L.labels[i]) p.label = L.labels[i]; });
    if (L.content) H.content = H.content.map((c, i) => Object.assign({}, c, L.content[i] || {}));
    if (L.hud) H.hud = Object.assign({}, H.hud, L.hud);
    if (H.clock) { const en = H.clock; H.clock = (b, i) => en(b, i).replace('FILE', TX('file', 'FILE')); }
    return H;
  }
  let HV = localize(HEROES[HERO_IDS[heroNo]] || null);
  let heroSplit = null;
  function setupBuild() {
    const canvas = $('#bim'), pin = $('.build__pin');
    const opts = { labels: $('#bimLabels'), mobile: NARROW() };
    if (HV && HV.engine === 'bim') {
      try { bim = window.GCCBim ? GCCBim.create(canvas, HV, opts) : null; } catch (e) { console.error('3D hero failed:', e); bim = null; }
      if (!bim) { html.classList.add('no-webgl'); HV = localize(HEROES.reel || null); }   // no WebGL: the project reel instead
    }
    if (HV && HV.engine === 'reel') { canvas.style.display = 'none'; html.classList.add('hero-reel'); bim = HV.create(pin, opts); }
    if (!bim) html.classList.add('no-webgl');
    if (bim && HV && HV.engine === 'bim') html.classList.add('hero-3d');   // the calmer, editorial interface
    const PHASES = (HV && HV.PHASES) || [];
    const SWITCH = (HV && HV.SWITCH) || [0];
    const CONTENT = (HV && HV.content) || [];

    // the phase panels for this option
    const word = HV && HV.engine === 'reel' ? TX('file', 'FILE') : TX('phase', 'PHASE');
    $('#phases').innerHTML = CONTENT.map((c, i) => `<article class="phase">
        <p class="phase__no mono"><b>${word} ${pad(i + 1)}</b> / ${pad(CONTENT.length)} — ${c.no}</p>
        <h2 class="phase__title">${c.title}</h2>
        <p class="phase__text">${c.text}</p>
        <ul class="phase__tags mono">${c.tags.map(t => `<li>${t}</li>`).join('')}</ul>
        ${c.img ? `<figure class="phase__photo"><img src="${c.img}" alt="${c.alt || ''}" loading="lazy"></figure>` : ''}
      </article>`).join('');
    if (HV && HV.hud) {
      $('#hudTitle').textContent = HV.hud.title; $('#hudCount').textContent = HV.hud.count;
      $('#hudSite').textContent = HV.hud.site; $('#ganttLabel').textContent = HV.hud.gantt;
    }

    // the programme
    const rows = $('#ganttRows');
    rows.innerHTML = PHASES.map(p => `<div class="grow"><span>${p.label}</span><div class="grow__track"><i class="grow__bar" style="left:${p.a * 100}%;width:${(p.b - p.a) * 100}%"><i class="grow__fill"></i></i></div></div>`).join('') + '<i class="gantt__today" id="ganttToday"></i>';
    const growEls = $$('.grow', rows), fills = $$('.grow__fill', rows), today = $('#ganttToday'), week = $('#ganttWeek');
    let trackL = 94, trackW = 300;
    const measure = () => { const t = $('.grow__track', rows); if (t) { trackL = t.offsetLeft; trackW = t.offsetWidth; } };

    const hero = $('#hero'), cue = $('#scrollcue'), hud = $('#hud'), gantt = $('#gantt'), done = $('#buildDone');
    const hStatus = $('#hudStatus'), hPct = $('#hudPct'), hEl = $('#hudEl'), hSite = $('#hudSite');
    const phases = $$('.phase');
    let active = -1, doneOn = false;

    function showPhase(i) {
      if (i === active) return;
      const prev = active >= 0 ? phases[active] : null;
      active = i;
      if (prev) {
        gsap.to(prev.children, { autoAlpha: 0, y: -22, duration: 0.35, stagger: 0.025, ease: 'power2.in', overwrite: true,
          onComplete: () => { if (phases.indexOf(prev) !== active) prev.classList.remove('is-active'); } });
      }
      if (i >= 0) {
        const el = phases[i];
        el.classList.add('is-active');
        if (CONTENT[i] && CONTENT[i].site) hSite.textContent = CONTENT[i].site;
        gsap.fromTo(el.children, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.06, ease: 'expo.out', delay: prev ? 0.22 : 0, overwrite: true });
      }
    }
    gsap.set($$('.phase > *'), { autoAlpha: 0 });

    function update(p) {
      const heroAmt = 1 - range(p, 0, HERO_END);
      const b = range(p, HERO_END, BUILD_END);
      if (bim) bim.set(b, heroAmt);

      const ho = 1 - range(p, 0.004, HERO_END * 0.8);
      hero.style.opacity = ho.toFixed(3);
      hero.style.transform = `translateY(${(-70 * (1 - ho)).toFixed(1)}px)`;
      hero.style.visibility = ho < 0.01 ? 'hidden' : '';
      cue.style.opacity = (1 - range(p, 0, 0.02)).toFixed(3);
      const ui = range(p, HERO_END * 0.55, HERO_END * 1.1) * (1 - range(p, 0.975, 1));
      hud.style.opacity = gantt.style.opacity = ui.toFixed(3);

      let i = -1;
      if (p > HERO_END * 0.75 && p < 0.985) { i = 0; for (let k = 0; k < SWITCH.length; k++) if (b >= SWITCH[k]) i = k; }
      showPhase(i);

      today.style.left = (trackL + trackW * b).toFixed(1) + 'px';
      PHASES.forEach((ph, k) => {
        const f = range(b, ph.a, ph.b);
        fills[k].style.transform = `scaleX(${f.toFixed(3)})`;
        growEls[k].classList.toggle('is-on', b >= ph.a && b < ph.b);
        growEls[k].classList.toggle('is-done', b >= ph.b);
      });
      week.textContent = HV && HV.clock ? HV.clock(b, i) : TX('week', 'WEEK') + ' ' + pad(Math.round(b * 78)) + ' / 78';
      hStatus.textContent = i >= 0 ? PHASES[i].label.toUpperCase() : TX('ready', 'READY');
      hPct.textContent = pad(Math.round(b * 100)) + '%';

      const isDone = p > 0.962;
      if (isDone !== doneOn) {
        doneOn = isDone;
        gsap.to(done, isDone
          ? { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.45, ease: 'power4.in', overwrite: true }
          : { autoAlpha: 0, scale: 1.6, duration: 0.3, ease: 'power2.out', overwrite: true });
      }
    }

    buildST = ScrollTrigger.create({
      trigger: '.build', start: 'top top', end: () => '+=' + innerHeight * (NARROW() ? 6.2 : 7.2),
      pin: '.build__pin', anticipatePin: 1,
      onUpdate: (s) => update(s.progress),
      onRefresh: (s) => { measure(); update(s.progress); },
      onLeave: () => bim && bim.stop(),
      onEnterBack: () => bim && bim.start(),
    });
    measure(); update(0);
    headerSync();
    // the element count follows what the 3D scene has actually built (it eases behind the scroll)
    if (bim) {
      let lastEl = '', tick = 0;
      gsap.ticker.add(() => {
        if ((tick++ & 7) || !buildST || scrollY > buildST.end) return;
        const st = bim.stats(), txt = pad(st.built, 3) + ' / ' + pad(st.total, 3);
        if (txt !== lastEl) { lastEl = txt; hEl.textContent = txt; }
      });
    }
    // one frame now (compiles the shaders behind the shutter); the loop starts when the shutter opens
    if (bim) { bim.warm(); bim.renderOnce(); }

    if (FINE && bim) {
      $('.build__pin').addEventListener('pointermove', (e) => bim.pointer(e.clientX / innerWidth - 0.5, -(e.clientY / innerHeight - 0.5)));
    }

    // the hero waits behind the shutter
    if (!REDUCED) {
      heroSplit = new SplitText('.hero__line', { type: 'words', mask: 'words' });
      gsap.set(heroSplit.words, { yPercent: 118 });
      gsap.set('[data-hero]', { autoAlpha: 0, y: 30, filter: 'blur(8px)' });
      gsap.set(['.hdr__logo', '.hdr__nav', '.hdr__right'], { y: -30, autoAlpha: 0 });
    } else if (bim) bim.showGhost();
  }
  function heroIntro() {
    if (lenis) lenis.start();
    if (bim && (!buildST || scrollY < buildST.end)) bim.start();
    if (REDUCED) return;
    if (bim) bim.intro(3);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to(['.hdr__logo', '.hdr__nav', '.hdr__right'], { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, clearProps: 'transform' }, 0.1)
      .to(heroSplit.words, { yPercent: 0, duration: 1.5, stagger: 0.075 }, 0.15)
      .to('[data-hero]', { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, stagger: 0.1, clearProps: 'filter' }, 0.45)
      .from('#scrollcue', { autoAlpha: 0, y: 20, duration: 1 }, 1.1)
      .add(() => $('.rail').classList.add('is-on'), 1.2);
  }

  /* ═════════════ 01 · CAPABILITIES ═════════════ */
  function setupCaps() {
    const root = $('#svc'); if (!root) return;
    const list = $('#svcList', root), items = $$('.svc__item', root), figs = $$('.svc__img', root);
    const media = $('#svcMedia'), no = $('#svcNo'), tags = $('#svcTags'), bar = $('#svcBar');
    const pics = figs.map(f => $('img', f));
    if (!REDUCED) gsap.from(items, { y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 85%' } });
    if (NARROW()) {
      // phones: every discipline is its own card; the photo opens as it arrives
      if (!REDUCED) $$('.svc__thumb', root).forEach(t => gsap.fromTo(t, { clipPath: 'inset(12% 8% 12% 8% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none', scrollTrigger: { trigger: t, start: 'top 96%', end: 'top 55%', scrub: true } }));
      return;
    }
    // the stage grows into place as the section arrives
    if (!REDUCED) gsap.fromTo(media, { scale: 0.86, borderRadius: 48 }, { scale: 1, borderRadius: 22, ease: 'none', scrollTrigger: { trigger: root, start: 'top 92%', end: 'top 18%', scrub: true } });
    let cur = 0;
    function show(i) {
      if (i === cur) return;
      const prev = cur, dir = i > prev ? 1 : -1; cur = i;
      items.forEach((li, k) => li.classList.toggle('is-on', k === i));
      no.textContent = pad(i + 1); tags.textContent = items[i].dataset.tags;
      figs.forEach((f, k) => { if (k !== i && k !== prev) gsap.set(f, { zIndex: 0 }); });
      gsap.set(figs[prev], { zIndex: 1 });
      if (REDUCED) { gsap.set(figs[i], { zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' }); return; }
      // the next photo wipes in from the side we are travelling towards, settling from a slight zoom
      gsap.fromTo(figs[i], { zIndex: 2, clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'expo.out', overwrite: true });
      gsap.fromTo(pics[i], { scale: 1.3 }, { scale: 1.02, duration: 1.6, ease: 'expo.out', overwrite: true });
      gsap.to(pics[prev], { scale: 1.14, duration: 1.15, ease: 'expo.out', overwrite: true });
      gsap.fromTo(no, { yPercent: 105 * dir }, { yPercent: 0, duration: 0.9, ease: 'expo.out', overwrite: true });
      gsap.fromTo(tags, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', overwrite: true });
    }
    // the discipline under the middle of the screen is the one on stage
    const pick = () => {
      const line = innerHeight * 0.5; let best = cur, bd = Infinity;
      items.forEach((li, k) => {
        const r = li.getBoundingClientRect();
        const d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
        if (d < bd) { bd = d; best = k; }
      });
      show(best);
    };
    items[0].classList.add('is-on');
    ScrollTrigger.create({ trigger: list, start: 'top 50%', end: 'bottom 50%',
      onUpdate: (st) => { pick(); bar.style.transform = 'scaleX(' + st.progress.toFixed(4) + ')'; }, onRefresh: pick });
    // a click brings that discipline to the middle
    items.forEach((li) => li.addEventListener('click', () => {
      const r = li.getBoundingClientRect(), y = scrollY + r.top + r.height / 2 - innerHeight * 0.5;
      if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: 'smooth' });
    }));
  }

  /* ═════════════ 02 · ABOUT ═════════════ */
  function setupAbout() {
    // who we are: the sentence's subject rolls through four industries while a deck of their projects builds up
    const who = $('#who');
    if (who) {
      const words = $$('.who__w', who), cards = $$('.who__card', who), bars = $$('.who__steps b', who);
      const intro = $$('.who__copy .eyebrow, .who__l, .who__steps, .who__body', who);
      const n = words.length, D = REDUCED ? 0 : 1, side = (k) => (k % 2 ? 1 : -1);
      // every word becomes letters (Arabic: words, so the letters stay joined), so it can arrive out of a soft blur
      const chars = words.map((w) => {
        const t = w.textContent; w.textContent = '';
        return (RTL ? t.split(/(?= )/) : Array.from(t)).map((ch) => { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch.replace(/ /g, '\u00a0'); w.appendChild(c); return c; });
      });
      gsap.set(chars.flat(), { autoAlpha: 0 });
      gsap.set(cards, { yPercent: 125, rotate: (k) => side(k) * 10 });
      if (!REDUCED) gsap.set(intro, { y: 40, autoAlpha: 0 });
      let cur = -1, shown = false, want = 0;
      function go(i) {
        if (i === cur) return;
        const prev = cur, dir = i > prev ? 1 : -1; cur = i;
        // the old word lifts away into a blur, the new one rises out of it letter by letter
        if (prev >= 0) gsap.to(chars[prev], { autoAlpha: 0, yPercent: -55 * dir, filter: 'blur(8px)', duration: 0.45 * D, stagger: 0.012 * D, ease: 'power2.in', overwrite: true });
        gsap.fromTo(chars[i], { autoAlpha: 0, yPercent: 60 * dir, filter: 'blur(12px)' },
          { autoAlpha: 1, yPercent: 0, filter: 'blur(0px)', duration: 1 * D, stagger: 0.024 * D, ease: 'expo.out', delay: prev >= 0 ? 0.14 * D : 0, overwrite: true });
        // cards up to the current one sit in a deck: the newest straight on top, older ones fanned behind and fading back
        cards.forEach((c, k) => {
          if (k > i) { gsap.to(c, { yPercent: 125, y: 0, rotate: side(k) * 10, scale: 1, '--dim': 0, duration: 0.8 * D, ease: 'power3.inOut', overwrite: true }); return; }
          const d = Math.min(i - k, 3);
          gsap.to(c, { yPercent: 0, y: -d * (NARROW() ? 18 : 46), rotate: d ? side(k) * d * 2.2 : 0, scale: 1 - d * 0.065, '--dim': d * 0.2,
            duration: 1.25 * D, ease: 'expo.out', delay: k > prev ? (k - prev - 1) * 0.09 * D : 0, overwrite: true });
          if (k > prev) gsap.fromTo($('img', c), { scale: 1.28 }, { scale: 1, duration: 1.7 * D, ease: 'expo.out', overwrite: true });
        });
      }
      const enter = () => {
        if (shown) return; shown = true;
        if (!REDUCED) gsap.to(intro, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
        go(want);
      };
      const et = ScrollTrigger.create({ trigger: who, start: 'top 62%', end: 'max', onEnter: enter });
      // the stage holds still while the four industries play through, one stretch of scroll each
      ScrollTrigger.create({ trigger: who, start: 'top top', end: '+=' + n * 60 + '%', pin: true, anticipatePin: 1,
        onUpdate: (st) => {
          const f = st.progress * n;
          bars.forEach((b, k) => { b.style.transform = 'scaleX(' + clamp(f - k).toFixed(4) + ')'; });
          want = Math.min(n - 1, Math.floor(f));
          if (shown) go(want);
        } });
      if (et.progress > 0) enter();
    }

    // the headquarters opens from a card to the whole screen, then the caption arrives
    const hq = $('#hq'), media = $('.hq__media', hq), pic = $('img', media), cap = $$('.hq__cap > *', hq);
    if (!REDUCED) {
      if (NARROW()) {
        gsap.fromTo(media, { clipPath: 'inset(8% 6% 8% 6% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: hq, start: 'top 92%', end: 'top 15%', scrub: true } });
        gsap.fromTo(pic, { scale: 1.25 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: hq, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(cap, { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: hq, start: 'top 35%' } });
      } else {
        gsap.timeline({ scrollTrigger: { trigger: hq, start: 'top top', end: '+=95%', pin: true, scrub: 0.6, anticipatePin: 1 } })
          .fromTo(media, { clipPath: 'inset(15% 25% 15% 25% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
          .fromTo(pic, { scale: 1.32 }, { scale: 1.02, ease: 'power2.out', duration: 1 }, 0)
          .fromTo(cap, { y: 46, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.12, duration: 0.42, ease: 'power3.out' }, 0.62);
      }

      // vision and mission rise with a little depth; the vision line unmasks
      const cards = $$('.vm__card');
      gsap.from(cards, { y: 90, scale: 0.95, autoAlpha: 0, duration: 1.3, stagger: 0.14, ease: 'expo.out', scrollTrigger: { trigger: '.vm', start: 'top 82%' } });
      if (!NARROW()) gsap.fromTo(cards[1], { yPercent: 10 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.vm', start: 'top bottom', end: 'bottom top', scrub: true } });
      const big = new SplitText('.vm__big', { type: 'lines', mask: 'lines' });
      gsap.from(big.lines, { yPercent: 112, duration: 1.25, stagger: 0.09, ease: 'expo.out', delay: 0.15, scrollTrigger: { trigger: '.vm', start: 'top 80%' } });
      gsap.from('.vm__sign > *', { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.vm__sign', start: 'top 92%' } });
    }
  }

  /* ═════════════ 03 · NUMBERS · the tower crane ═════════════ */
  function setupCrane() {
    const pin = $('#cranePin'), svg = $('#craneSvg'), ground = $('#craneGround'), blocks = $$('.cblock');
    const nums = blocks.map(b => $('.cblock__n', b));
    const targets = nums.map(n => n.dataset.text ? null : +n.dataset.to);
    const suffix = nums.map(n => n.dataset.suffix || '');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
    const setNum = (i, f) => { if (targets[i] === null) return; nums[i].textContent = Math.round(targets[i] * f) + (f >= 1 ? suffix[i] : ''); };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      html.classList.remove('static-crane');
      let G = {}, trolley, cable, hook, sl1, sl2;
      function layout() {
        const W = pin.clientWidth, H = pin.clientHeight;
        const g = G = { W, H };
        g.groundY = H * 0.88; g.jibY = H * 0.17; g.mastX = W * 0.89;
        g.x0 = W * 0.035; g.x1 = W * 0.735; g.slotW = (g.x1 - g.x0) / 5;
        g.bw = Math.min(260, g.slotW - 14); g.bh = Math.min(g.bw * 0.7, H * 0.22);
        g.pickX = W * 0.79; g.sling = 46; g.carryY = g.groundY - g.bh - g.sling - Math.max(70, H * 0.1);
        g.pickTop = g.groundY - g.bh - g.sling;
        g.slot = i => g.x0 + g.slotW * (i + 0.5);
        blocks.forEach(b => { b.style.setProperty('--bw', g.bw + 'px'); b.style.setProperty('--bh', g.bh + 'px'); });
        ground.style.top = g.groundY + 'px';
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.replaceChildren();
        const jt = g.jibY - 24, jb = g.jibY;
        // jib + counter-jib (lattice)
        let d = `M${W * 0.02},${jt} L${W * 1.1},${jt} M${W * 0.02},${jb} L${W * 1.1},${jb} M${W * 0.02},${jt} L${W * 0.02},${jb}`;
        for (let x = W * 0.02, k = 0; x < W * 1.1; x += 24, k++) d += ` M${x},${k % 2 ? jt : jb} L${x + 24},${k % 2 ? jb : jt}`;
        el('path', { d, class: 'lat-thin' });
        el('path', { d: `M${W * 0.02},${jt} L${W * 1.1},${jt} M${W * 0.02},${jb} L${W * 1.1},${jb}`, class: 'lat' });
        // mast
        const m0 = g.mastX - 16, m1 = g.mastX + 16;
        let md = `M${m0},${jb} L${m0},${g.groundY} M${m1},${jb} L${m1},${g.groundY}`;
        for (let y = jb, k = 0; y < g.groundY; y += 30, k++) md += ` M${k % 2 ? m0 : m1},${y} L${k % 2 ? m1 : m0},${Math.min(y + 30, g.groundY)} M${m0},${y} L${m1},${y}`;
        el('path', { d: md, class: 'lat' });
        // cat head + ties
        const apexY = jt - 96;
        el('path', { d: `M${m0},${jt} L${g.mastX},${apexY} L${m1},${jt}`, class: 'lat' });
        el('line', { x1: g.mastX, y1: apexY, x2: W * 0.3, y2: jt, class: 'tie' });
        el('line', { x1: g.mastX, y1: apexY, x2: W * 0.62, y2: jt, class: 'tie' });
        el('line', { x1: g.mastX, y1: apexY, x2: W * 1.08, y2: jt, class: 'tie' });
        el('circle', { cx: g.mastX, cy: apexY - 4, r: 4, class: 'redlight blink' });
        el('circle', { cx: W * 0.02 + 3, cy: jt - 5, r: 3.5, class: 'redlight blink' });
        // counterweights & cab
        for (let k = 0; k < 3; k++) el('rect', { x: W * 0.985 + k * 18, y: jb, width: 16, height: 46, class: 'cw' });
        el('rect', { x: m0 - 46, y: jb + 2, width: 40, height: 32, rx: 3, class: 'cab' });
        el('rect', { x: m0 - 40, y: jb + 7, width: 24, height: 14, class: 'glass' });
        // base
        el('rect', { x: m0 - 30, y: g.groundY - 10, width: 92, height: 10, class: 'steel' });
        // moving parts
        cable = el('line', { class: 'cable' });
        sl1 = el('line', { class: 'sling' }); sl2 = el('line', { class: 'sling' });
        trolley = el('g', {});
        el('rect', { x: -18, y: 0, width: 36, height: 12, rx: 2, class: 'steel' }, trolley);
        el('circle', { cx: -9, cy: 0, r: 3.5, class: 'cab' }, trolley); el('circle', { cx: 9, cy: 0, r: 3.5, class: 'cab' }, trolley);
        hook = el('g', {});
        el('rect', { x: -11, y: -22, width: 22, height: 16, rx: 3, class: 'hook' }, hook);
        el('path', { d: 'M0,-6 L0,2 C0,10 -8,10 -8,4', class: 'hook', fill: 'none', 'stroke-width': 3 }, hook);
      }

      // the crane's state is a pure function of the scroll: it runs backwards as well as forwards
      const N = blocks.length;
      const seg = (u) => {
        const g = G;
        const k = Math.min(N - 1, Math.floor(u * N)), v = u * N - k;
        const prevX = k === 0 ? g.pickX : g.slot(k - 1);
        let tx, hy;
        if (v < 0.12) tx = lerp(prevX, g.pickX, smooth(v / 0.12));
        else if (v < 0.38) tx = g.pickX;
        else if (v < 0.62) tx = lerp(g.pickX, g.slot(k), smooth((v - 0.38) / 0.24));
        else tx = g.slot(k);
        if (v < 0.12) hy = g.carryY;
        else if (v < 0.26) hy = lerp(g.carryY, g.pickTop, smooth((v - 0.12) / 0.14));
        else if (v < 0.38) hy = lerp(g.pickTop, g.carryY, smooth((v - 0.26) / 0.12));
        else if (v < 0.62) hy = g.carryY;
        else if (v < 0.78) hy = lerp(g.carryY, g.pickTop, smooth((v - 0.62) / 0.16));
        else if (v < 0.9) hy = lerp(g.pickTop, g.carryY, smooth((v - 0.78) / 0.12));
        else hy = g.carryY;
        return { k, v, tx, hy };
      };
      function render(u) {
        u = clamp(u, 0, 0.99999);
        const g = G, s = seg(u), s2 = seg(Math.max(0, u - 0.004));
        const swing = clamp((s.tx - s2.tx) * -0.9, -7, 7);
        trolley.setAttribute('transform', `translate(${s.tx},${g.jibY + 1})`);
        cable.setAttribute('x1', s.tx); cable.setAttribute('y1', g.jibY + 12); cable.setAttribute('x2', s.tx); cable.setAttribute('y2', s.hy - 22);
        hook.setAttribute('transform', `translate(${s.tx},${s.hy})`);
        let carrying = false;
        blocks.forEach((b, i) => {
          let x, y, rot = 0, op = 1, f = 0;
          if (i < s.k || (i === s.k && s.v >= 0.78)) { x = g.slot(i); y = g.groundY - g.bh; f = 1; }
          else if (i === s.k && s.v >= 0.26) {
            x = s.tx; y = s.hy + g.sling; rot = swing; carrying = true;
            f = easeOut(range(s.v, 0.3, 0.76));
          } else if (i === s.k) { x = g.pickX; y = g.groundY - g.bh; }
          else if (i === s.k + 1 && s.v >= 0.3) { const a = easeOut(range(s.v, 0.3, 0.55)); x = g.pickX + (1 - a) * 260; y = g.groundY - g.bh; op = a; }
          else { x = g.pickX + 260; y = g.groundY - g.bh; op = 0; }
          const bx = RTL ? g.W - x : x;
          b.style.transform = `translate3d(${(bx - g.bw / 2).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(rot * DIR).toFixed(2)}deg)`;
          b.style.opacity = op;
          setNum(i, f);
        });
        const showS = carrying ? '' : 'none';
        [sl1, sl2].forEach((l, j) => {
          l.style.display = showS;
          if (!carrying) return;
          l.setAttribute('x1', s.tx); l.setAttribute('y1', s.hy);
          l.setAttribute('x2', s.tx + (j ? 1 : -1) * g.bw * 0.36); l.setAttribute('y2', s.hy + g.sling);
        });
      }
      layout();
      const st = ScrollTrigger.create({
        trigger: pin, start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: true, anticipatePin: 1,
        onUpdate: s => render(range(s.progress, 0.02, 0.97)),
        onRefresh: s => { layout(); render(range(s.progress, 0.02, 0.97)); },
      });
      render(0);
      return () => { svg.replaceChildren(); blocks.forEach(b => { b.style.transform = ''; b.style.opacity = ''; }); st.kill(); };
    });
    mm.add('(max-width: 899px)', () => {
      html.classList.add('static-crane');
      blocks.forEach((b, i) => setNum(i, 1));
      const st = ScrollTrigger.create({ trigger: '#craneBlocks', start: 'top 85%', once: true, onEnter: () => {
        const o = { f: 0 };
        gsap.to(o, { f: 1, duration: 2, ease: 'power3.out', onUpdate: () => blocks.forEach((b, i) => setNum(i, o.f)) });
      } });
      return () => { html.classList.remove('static-crane'); st.kill(); };
    });
  }

  /* ═════════════ 04 · SIGNATURE · SNAM ═════════════ */
  function setupSig() {
    const pin = $('#sigPin'), frame = $('#sigScan .scan__frame'), items = $$('#sigList li'), strip = $$('#sigStrip figure'), pct = $('#sigPct'), big = $('.sig__big');
    const set = (p, withStrip) => {
      const scan = range(p, 0.04, 0.6);
      frame.style.setProperty('--scan', (scan * 100).toFixed(2));
      pct.textContent = Math.round(scan * 100);
      items.forEach((li, i) => li.classList.toggle('is-done', p > 0.06 + i * 0.07));
      if (withStrip) strip.forEach((f, i) => { const t = easeOut(range(p, 0.6 + i * 0.06, 0.8 + i * 0.05)); f.style.opacity = t.toFixed(3); f.style.transform = `translateY(${((1 - t) * 70).toFixed(1)}px)`; });
      big.style.transform = `translateY(${(-p * 90).toFixed(1)}px)`;
    };
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const st = ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => '+=' + innerHeight * 2, pin: true, anticipatePin: 1, onUpdate: s => set(s.progress, true), onRefresh: s => set(s.progress, true) });
      return () => { st.kill(); strip.forEach(f => { f.style.opacity = ''; f.style.transform = ''; }); };
    });
    mm.add('(max-width: 899px)', () => {
      const st = ScrollTrigger.create({ trigger: frame, start: 'top 85%', end: 'bottom 25%', onUpdate: s => set(s.progress, false) });
      return () => st.kill();
    });
  }

  /* ═════════════ 05 · PROJECTS · a gallery that glides sideways ═════════════ */
  function setupWork() {
    const sec = $('#projects'); if (!sec) return;
    const pin = $('#workPin', sec), track = $('#workTrack', sec), intro = $('.work__intro', sec), end = $('.work__end', sec);
    const cards = $$('.work__card', track), no = $('#workNo'), name = $('#workName'), prog = $('#workProg');
    const names = cards.map(c => $('.work__k', c).lastChild.textContent.split('·')[0].trim());
    let idx = 0;
    const mark = (i) => {
      if (i === idx) return; idx = i;
      no.textContent = pad(i + 1); name.textContent = names[i];
      if (!REDUCED) gsap.fromTo([no, name], { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', overwrite: true });
    };
    const nearest = (x) => { let best = 0, bd = Infinity; cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - x); if (d < bd) { bd = d; best = k; } }); return best; };
    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      sec.classList.add('is-glide');
      // how far the row has to travel so its last card ends at the right margin
      let far = 0;
      // (offsets ignore the glide's own transform; the row sits at the start edge of the stage)
      const dist = () => { const L = track.offsetLeft + end.offsetLeft, m = parseFloat(getComputedStyle(intro)[RTL ? 'right' : 'left']);
        return (far = Math.max(0, RTL ? m - L : L + end.offsetWidth - innerWidth + m)); };
      const glide = gsap.to(track, { x: () => -dist() * DIR, ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (st) => { prog.style.transform = 'scaleX(' + st.progress.toFixed(4) + ')'; mark(nearest(innerWidth * 0.5 - track.offsetLeft + DIR * st.progress * far)); } } });
      // the title drifts back and fades as the first cards slide over it
      gsap.to(intro, { x: () => -innerWidth * 0.12 * DIR, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + innerWidth * 0.42, scrub: 0.8, invalidateOnRefresh: true } });
      cards.concat(end).forEach((c) => {
        // each card rises softly into place as it comes in from the right
        gsap.fromTo(c, { y: 70, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: glide, start: RTL ? 'right -2%' : 'left 102%', end: RTL ? 'right 34%' : 'left 66%', scrub: true } });
        const img = $('img', c); if (!img) return;
        // and its photo drifts a little slower than the card, for depth
        gsap.set(img, { scale: 1.16 });
        gsap.fromTo(img, { xPercent: -6 * DIR }, { xPercent: 6 * DIR, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: glide, start: RTL ? 'right left' : 'left right', end: RTL ? 'left right' : 'right left', scrub: true } });
      });
      return () => sec.classList.remove('is-glide');
    });

    mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
      // a row you swipe through; the counter and line follow the swipe
      const onScroll = () => {
        const max = track.scrollWidth - track.clientWidth;
        prog.style.transform = 'scaleX(' + (max > 0 ? Math.abs(track.scrollLeft) / max : 0).toFixed(4) + ')';
        // measured on screen, so it holds in both directions
        const r = track.getBoundingClientRect(), mid = r.left + r.width / 2; let best = 0, bd = Infinity;
        cards.forEach((c, k) => { const b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = k; } });
        mark(best);
      };
      track.addEventListener('scroll', onScroll, { passive: true }); onScroll();
      if (!REDUCED) gsap.from(cards.slice(0, 2), { x: 60 * DIR, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: track, start: 'top 85%' } });
      return () => track.removeEventListener('scroll', onScroll);
    });
  }

  /* ═════════════ 06 · JOURNEY · floor by floor ═════════════ */
  const ERAS_EN = [
    { y: 2001, t: 'The first foundations', p: [['Saudi Chevron — Beach Camp', 'Al Batinah Island'], ['HADEED — Workshop Renovation', 'Jubail'], ['La Caravella — Restaurant', 'Dammam'], ['ALDREES — Fuel Station & Service Complex', 'Al Khobar']] },
    { y: 2010, t: 'Growing with the Eastern Province', p: [['Alargan — Suhool Housing Projects', 'Residential'], ['United Investment — Residential & Commercial Complex', 'Mixed-use'], ['EXTRA — Retail Facility', 'Jubail'], ['KABCO — Residential & Commercial Building', 'Mixed-use'], ['AMWAJ — Horse Riding School', 'Leisure']] },
    { y: 2015, t: 'Trusted by the Kingdom’s majors', p: [['SABIC — Corporate Research & Innovation Center', 'KAUST, Jeddah'], ['HADEED — Gantry Crane Runway & Site Lighting', 'Jubail'], ['TASNEE — SABUCO Building Expansion', 'Jubail'], ['SABIC — Jubail HQ Interior Modification', 'Jubail'], ['Al Bayroni — Turnaround Laydown & Urea Facilities', 'Jubail']] },
    { y: 2020, t: 'Into heavy industry', p: [['YIDELONG · AASIA Steel — Manufacturing Facility', 'Jubail'], ['SINOPEC — BSNEI Fabrication Workshop', 'Petrochemical'], ['SUN ACE Gulf — Storage & Logistics Facility', 'Logistics'], ['Port Services & Storage — Logistics Facility', 'Logistics'], ['SMH — Office Building', 'Commercial']] },
    { y: 2025, t: 'Industrial scale', p: [['Al Qaryan — Factory & E-Waste Plant', 'Industrial'], ['JAL International — Headquarters', 'Jubail'], ['TASNEE — Chalets & Beach Camp', 'Leisure'], ['Al Kadi Motors — Service Center', 'Jubail']] },
    { y: 2026, t: 'Building what’s next', p: [['SNAM — Automotive Manufacturing Plant', 'Jubail'], ['Zain Industries — Marafiq Culvert', 'Infrastructure'], ['Coperion — Factory & Office Complex', 'Jubail'], ['Arabian Pipes — Factory Expansion', 'Riyadh']] },
  ];
  function setupJourney() {
    const ERAS = AJ && AJ.eras ? ERAS_EN.map((e, i) => Object.assign({}, e, AJ.eras[i] || {})) : ERAS_EN;
    const pin = $('#journeyPin'), tower = $('#tower'), digits = $('#elevDigits'), era = $('#elevEra'), list = $('#journeyList');
    // the elevator display: four rolling digit strips
    digits.innerHTML = [0, 1, 2, 3].map(() => `<span class="d"><i>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<span>${n}</span>`).join('')}</i></span>`).join('');
    const strips = $$('.d i', digits);
    const setYear = (Y) => {
      const u = Y % 10, c1 = u > 9 ? u - 9 : 0;
      const tens = Math.floor(Y / 10) % 10 + c1, c2 = tens > 9 ? tens - 9 : 0;
      const hun = Math.floor(Y / 100) % 10 + c2, c3 = hun > 9 ? hun - 9 : 0;
      const th = Math.floor(Y / 1000) % 10 + c3;
      [th, hun, tens, u].forEach((v, i) => { strips[i].style.transform = `translateY(${(-v).toFixed(3)}em)`; });
    };
    // the tower
    const n = ERAS.length;
    tower.innerHTML = `<div class="tower__ground"></div>` + ERAS.map((e, i) => `<div class="floor" style="--i:${i}"><div class="floor__body"></div><span class="floor__yr">${e.y}</span><span class="floor__name">${e.t}</span></div>`).join('') + `<div class="tower__roof" style="--n:${n}"></div>`;
    const floors = $$('.floor', tower), roof = $('.tower__roof', tower);
    const size = () => {
      const H = pin.clientHeight, W = tower.clientWidth;
      const fh = Math.max(46, Math.min(92, (H - (NARROW() ? 300 : 190)) / (n + 1)));
      const w0 = Math.min(NARROW() ? W * 0.7 : 400, W * 0.66);
      tower.style.setProperty('--fh', fh + 'px');
      floors.forEach((f, i) => f.style.setProperty('--w', (w0 * (1 - i * 0.045)) + 'px'));
      roof.style.setProperty('--w', (w0 * (1 - (n - 1) * 0.045)) + 'px');
    };
    let current = -1;
    const renderList = (i) => {
      if (i === current) return; current = i;
      const e = ERAS[Math.max(0, i)];
      era.textContent = e.t;
      list.innerHTML = e.p.map(([a, b]) => `<li>${a}<span>${b}</span></li>`).join('');
      floors.forEach((f, k) => f.classList.toggle('is-on', k === i));
      if (!REDUCED) gsap.from($$('li', list), { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
    };
    const W0 = 0.04, STEP = 0.15, LEN = 0.1;
    const set = (p) => {
      let landed = 0, Y = ERAS[0].y;
      floors.forEach((f, i) => {
        const t = range(p, W0 + i * STEP, W0 + i * STEP + LEN);
        const e = i === 0 ? 1 : easeOut(t);
        const off = i === 0 ? 0 : (1 - e) * -(pin.clientHeight * 0.9);
        f.style.transform = `translate(-50%, ${off.toFixed(1)}px)`;
        f.style.opacity = i === 0 ? 1 : Math.min(1, t * 4).toFixed(3);
        if (i > 0 && t > 0) Y = lerp(ERAS[i - 1].y, ERAS[i].y, smooth(t));
        if (i === 0 || t >= 0.92) landed = i;
      });
      const rt = range(p, W0 + (n - 1) * STEP + LEN, W0 + (n - 1) * STEP + LEN + 0.06);
      roof.style.transform = `translate(-50%, ${((1 - easeOut(rt)) * -(pin.clientHeight * 0.9)).toFixed(1)}px)`;
      roof.style.opacity = rt > 0 ? 1 : 0;
      setYear(Y);
      renderList(landed);
    };
    size(); renderList(0); setYear(ERAS[0].y);
    const mmj = gsap.matchMedia();
    mmj.add('(min-width: 0px)', () => {
      const st = ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: true, anticipatePin: 1,
        onUpdate: s => set(s.progress), onRefresh: s => { size(); set(s.progress); } });
      set(0);
      return () => st.kill();
    });
  }

  /* ═════════════ 07 · LIVE SITES ═════════════ */
  function setupLive() {
    const items = $$('#sites li'), pins = $$('.map__pin'), svg = $('#mapLinks'), preview = $('#sitePreview'), pimg = $('img', preview);
    const NS = 'http://www.w3.org/2000/svg';
    const hx = 0.689 * 800, hy = 0.313 * 741;
    const paths = pins.map((p) => {
      const x = parseFloat(p.style.getPropertyValue('--x')) / 100 * 800, y = parseFloat(p.style.getPropertyValue('--y')) / 100 * 741;
      const path = document.createElementNS(NS, 'path');
      const cx = (hx + x) / 2 + (y - hy) * 0.6, cy = (hy + y) / 2 - Math.abs(x - hx) * 0.3 - 30;
      path.setAttribute('d', `M${hx},${hy} Q${cx},${cy} ${x},${y}`);
      svg.appendChild(path); return path;
    });
    let on = -1, hovering = false;
    const activate = (i) => {
      on = i;
      items.forEach((li, k) => li.classList.toggle('is-on', k === i));
      pins.forEach((p, k) => p.classList.toggle('is-on', +p.dataset.pin === i));
      paths.forEach((p, k) => p.classList.toggle('is-on', k === i));
    };
    const qx = gsap.quickTo(preview, 'x', { duration: 0.55, ease: 'power3' }), qy = gsap.quickTo(preview, 'y', { duration: 0.55, ease: 'power3' });
    items.forEach((li, i) => {
      li.addEventListener('pointerenter', () => {
        hovering = true; activate(i);
        if (FINE && li.dataset.img) { pimg.src = li.dataset.img; preview.classList.add('is-on'); }
      });
      li.addEventListener('pointerleave', () => { hovering = false; preview.classList.remove('is-on'); });
    });
    pins.forEach((p) => p.addEventListener('click', () => activate(+p.dataset.pin)));
    $('#sites').addEventListener('pointermove', (e) => { qx(RTL ? e.clientX - 28 - preview.offsetWidth : e.clientX + 28); qy(e.clientY - 100); });
    addEventListener('scroll', () => preview.classList.remove('is-on'), { passive: true });

    let timer = 0;
    ScrollTrigger.create({ trigger: '#live', start: 'top 60%', end: 'bottom 40%',
      onToggle: (s) => {
        clearInterval(timer);
        if (s.isActive) { if (on < 0) activate(0); if (!REDUCED) timer = setInterval(() => { if (!hovering) activate((on + 1) % items.length); }, 2600); }
      } });
    if (!REDUCED) {
      gsap.from($$('.map__pin i, .map__hq i'), { y: -50, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'bounce.out', scrollTrigger: { trigger: '#map', start: 'top 72%' } });
      gsap.from(items, { x: -34 * DIR, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#sites', start: 'top 82%' } });
      gsap.fromTo('.map__outline', { clipPath: 'circle(0% at 69% 31%)' }, { clipPath: 'circle(150% at 69% 31%)', duration: 2.2, ease: 'expo.inOut', scrollTrigger: { trigger: '#map', start: 'top 75%' } });
    }
  }

  /* ═════════════ 08 · HSE & QUALITY ═════════════ */
  function marquee(track, speed, getOn) {
    let off = 0;
    const dir = speed < 0 ? 1 : -1, base = Math.abs(speed);
    gsap.ticker.add(() => {
      if (!getOn()) return;
      const half = track.scrollWidth / 2; if (!half) return;
      off += dir * (base + Math.min(Math.abs(vel), 60) * 0.18);
      if (off <= -half) off += half; else if (off > 0) off -= half;
      track.style.transform = `translate3d(${off.toFixed(1)}px,0,0)`;
    });
  }
  function setupHSE() {
    const tracks = $$('.tape__track');
    const word = [TX('tapeA', 'SAFETY FIRST · EVERY DAY'), TX('tapeB', 'ZERO HARM · EVERY SITE · EVERY SHIFT')];
    tracks.forEach((t, k) => { t.innerHTML = Array.from({ length: 16 }, () => `<span>${word[k]}</span>`).join(''); });
    let inView = false;
    ScrollTrigger.create({ trigger: '.hse', start: 'top bottom', end: 'bottom top', onToggle: s => { inView = s.isActive; } });
    if (!REDUCED) { marquee(tracks[0], 0.9, () => inView); marquee(tracks[1], -0.7, () => inView); }

    if (!REDUCED) {
      const figs = $$('#mosaic figure');
      gsap.fromTo(figs, { clipPath: RTL ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, stagger: 0.1, ease: 'expo.inOut', scrollTrigger: { trigger: '#mosaic', start: 'top 78%' } });
      gsap.fromTo($$('#mosaic img'), { scale: 1.35 }, { scale: 1, duration: 1.8, stagger: 0.1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: '#mosaic', start: 'top 78%' } });
      gsap.from('.commit li', { x: -30 * DIR, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.commit', start: 'top 80%' } });
    }

    // the inspection: boxes tick as the sheet is read, then the stamp comes down
    const sheet = $('#qaSheet'), rows = $$('.sheet__rows li', sheet), stamp = $('#stamp');
    let stamped = false;
    ScrollTrigger.create({ trigger: sheet, start: 'top 72%', end: 'bottom 55%',
      onUpdate: (s) => {
        rows.forEach((r, i) => r.classList.toggle('is-done', s.progress > (i + 0.6) / (rows.length + 1.2)));
        const want = s.progress > 0.93;
        if (want !== stamped) {
          stamped = want;
          if (want) {
            gsap.fromTo(stamp, { scale: 2.8, autoAlpha: 0, rotation: -26 }, { scale: 1, autoAlpha: 0.95, rotation: -14, duration: 0.42, ease: 'power4.in', overwrite: true,
              onComplete: () => gsap.fromTo(sheet, { x: -5, y: 3 }, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, .3)' }) });
          } else gsap.to(stamp, { autoAlpha: 0, duration: 0.25, overwrite: true });
        }
      } });

    // ISO seals: the ring text runs round the seal
    $$('.seal').forEach((seal, k) => {
      const ring = $('.seal__ring', seal), txt = ring.textContent.trim().replace(/&/g, '&amp;');
      ring.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="sealPath${k}" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs><text><textPath href="#sealPath${k}"${RTL ? '' : ' textLength="500"'}>${txt}</textPath></text></svg>`;
      seal.addEventListener('click', () => openLightbox(seal.dataset.cert));
    });
    if (!REDUCED) gsap.from('.seal', { rotationY: 90, autoAlpha: 0, transformPerspective: 900, stagger: 0.15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#iso', start: 'top 85%' } });
  }
  function openLightbox(src) {
    const dlg = $('#lightbox'), img = $('#lightboxImg');
    img.src = src;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    if (lenis) lenis.stop();
  }
  function setupLightbox() {
    const dlg = $('#lightbox');
    const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    $('#lightboxClose').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => { if (lenis) lenis.start(); });
  }

  /* ═════════════ 09 · FLEET ═════════════ */
  function setupFleet() {
    const track = $('#convoyTrack');
    gsap.fromTo(track, { x: () => innerWidth * 0.3 }, { x: () => -(track.scrollWidth - innerWidth * 0.8), ease: 'none',
      scrollTrigger: { trigger: '#convoy', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    gsap.fromTo('.convoy__road', { backgroundPositionX: 0 }, { backgroundPositionX: -1600, ease: 'none', scrollTrigger: { trigger: '#convoy', start: 'top bottom', end: 'bottom top', scrub: true } });
    const odo = $('.odo');
    ScrollTrigger.create({ trigger: odo, start: 'top 85%', once: true, onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: 60, duration: 1.8, ease: 'power3.out', onUpdate: () => { odo.textContent = Math.round(o.v); } }); } });
    const ticker = $('#ticker');
    const kinds = TX('fleetKinds', ['Excavators', 'Mobile cranes', 'Boom trucks', 'Telehandlers', 'Dump trucks', 'Vibratory rollers', 'Water bowsers', 'Flatbed & cargo trucks', 'Low-bed trailers', 'Generators', 'Lighting towers']);
    ticker.innerHTML = [...kinds, ...kinds].map(k => `<span>${k}</span>`).join('');
    let inView = false;
    ScrollTrigger.create({ trigger: '.fleet', start: 'top bottom', end: 'bottom top', onToggle: s => { inView = s.isActive; } });
    if (!REDUCED) marquee(ticker, 0.6, () => inView);
  }

  /* ═════════════ 10 · CLIENTS · the wall is laid course by course ═════════════ */
  function setupWall() {
    const L = (f, alt) => ({ f, alt });
    const logos = [
      L('aramco', 'Saudi Aramco'), L('sabic', 'SABIC'), L('snam', 'SNAM'), L('tasnee', 'TASNEE'), L('sinopec', 'SINOPEC'), L('hadeed', 'HADEED'), L('chevron', 'Saudi Arabian Chevron'),
      L('sadaf', 'SADAF'), L('albayroni', 'Al Bayroni'), L('aasia', 'AASIA Special Industries'), L('saudi-polymers', 'Saudi Polymers'), L('amco', 'AMCO'), L('sahara', 'Sahara & Sipchem'),
      L('alqaryan', 'Al Qaryan Group'), L('jal', 'JAL International'), L('zain', 'Zain Industries'), L('aldrees', 'Al Drees'), L('alargan', 'Alargan'), L('smh', 'SMH'),
      L('alfaris', 'Al Faris'), L('advanced', 'Advanced Petrochemical'), L('sunace', 'SUNACE'), L('abahussain', 'Aba Hussain Co.'), L('lacaravella', 'La Caravella'),
    ];
    const brick = (l) => `<div class="brick"><img src="assets/img/clients/${l.f}.png" alt="${l.alt}" loading="lazy"></div>`;
    const red = '<div class="brick brick--red"><span>' + TX('brickRed', '<b>100+</b>PROJECTS DELIVERED') + '</span></div>';
    const blue = '<a class="brick brick--blue" href="#contact"><span>' + TX('brickBlue', '<b>You?</b>YOUR PROJECT, NEXT →') + '</span></a>';
    const half = '<div class="brick brick--half" aria-hidden="true"></div>';
    let k = 0; const take = (n) => logos.slice(k, (k += n)).map(brick).join('');
    const rows = [
      take(7),
      half + take(3) + red + take(2) + half,
      take(7),
      half + take(5) + blue + half,
    ];
    const wall = $('#wall');
    wall.innerHTML = rows.map(r => `<div class="wall__row">${r}</div>`).join('');
    if (REDUCED) return;
    // a wall is laid from the bottom course up, by where the bricks actually sit (the mobile wall reflows to 3 columns)
    const bricks = $$('.brick', wall).map(el => ({ el, r: el.getBoundingClientRect() }))
      .sort((a, c) => (c.r.top - a.r.top) || (a.r.left - c.r.left)).map(o => o.el);
    const tl = gsap.timeline({ scrollTrigger: { trigger: wall, start: 'top 88%', end: 'bottom 55%', scrub: 0.7 } });
    tl.from(bricks, { y: -220, autoAlpha: 0, rotation: () => gsap.utils.random(-9, 9), duration: 1, ease: 'power3.out', stagger: 0.07 });
    gsap.from('.vendor__logos img', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.vendor', start: 'top 88%' } });
  }

  /* ═════════════ 11 · CONTACT + FOOTER ═════════════ */
  function setupCta() {
    const bg = $('#ctaBg');
    ScrollTrigger.create({ trigger: '#contact', start: 'top 85%', end: 'top 10%', onUpdate: s => bg.style.setProperty('--scan', (s.progress * 100).toFixed(2)), onRefresh: s => bg.style.setProperty('--scan', (s.progress * 100).toFixed(2)) });
    if (!REDUCED) {
      gsap.fromTo('#ctaBg img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      gsap.from('.ccard, .cta__btn', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.cta__row', start: 'top 90%' } });
      gsap.fromTo('.ftr__mark span', { yPercent: 55 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    }
  }

  /* ═════════════ RAIL & NAV STATE (last, once every pin is in place) ═════════════ */
  const NAVMAP = { top: '#services', capabilities: '#services', about: '#about', numbers: '#about', signature: '#projects', projects: '#projects', live: '#projects', journey: '#journey', hse: '#hse', fleet: '#hse', clients: '#clients' };
  function setupRail() {
    const rail = $('.rail'), mark = $('#railMark'), elv = $('#railEl'), name = $('#railName');
    const navLinks = $$('.hdr__nav a');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
      const y = s.scroll();
      rail.classList.toggle('is-hidden', !!buildST && y > buildST.start + innerHeight * 0.25 && y < buildST.end - 40);
      mark.style.transform = `translateY(${(s.progress * rail.clientHeight).toFixed(1)}px)`;
      elv.textContent = 'EL +' + (s.progress * 142.5).toFixed(1).padStart(5, '0') + ' m';
    } });
    $$('[data-chapter]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: (s) => {
        if (!s.isActive) return;
        name.textContent = sec.dataset.chapter;
        const id = NAVMAP[sec.id] || '';
        navLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === id));
      } }));
  }

  /* ───────────── review switch between the two hero options ───────────── */
  function setupHeroSwitch() {
    const names = TX('heroNames', ['Industrial complex', 'High-rise tower']);
    const shown = HV && HV.id === 'reel' ? 0 : heroNo;
    const q = new URLSearchParams(location.search);
    const href = (k) => { q.set('hero', k); return '?' + q.toString(); };
    const nav = document.createElement('nav');
    nav.className = 'hero-switch'; nav.setAttribute('aria-label', TX('heroSwitch', 'Hero option'));
    nav.innerHTML = `<span class="hero-switch__k">${TX('heroSwitch', 'Hero option')}</span>` +
      [1, 2].map(k => `<a href="${href(k)}"${k === shown ? ' class="is-on" aria-current="page"' : ''}><b>${k}</b>${names[k - 1]}</a>`).join('');
    document.body.appendChild(nav);
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
      if (['1', '2'].includes(e.key) && +e.key !== shown) location.search = href(e.key);
    });
  }

  /* ───────────── start ───────────── */
  function init() {
    setupHeroSwitch();
    setupHeader();
    setupMagnetic();
    setupLightbox();
    setupBuild();
    setupCaps();
    setupAbout();
    setupCrane();
    setupSig();
    setupWork();
    setupJourney();
    setupLive();
    setupHSE();
    setupFleet();
    setupWall();
    setupCta();
    revealTitles();
    setupRail();
    ScrollTrigger.refresh();
    runLoader(heroIntro);
  }
  let started = false;
  const go = () => { if (started) return; started = true; init(); };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 2500); } else go();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
