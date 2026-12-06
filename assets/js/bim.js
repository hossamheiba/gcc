/* =============================================================================
   GCC — Live Build Simulation · engine
   A scene is assembled by the scroll, phase by phase. The engine owns the renderer,
   light, materials, the phase registry, the blueprint ghost and the camera path;
   each hero option (assets/js/hero-*.js) supplies its phases and builds its scene.
   Plain script; relies on window.THREE (assets/vendor/three.min.js).
   Usage:  const bim = GCCBim.create(canvas, GCCHeroes.complex, { labels, mobile });  bim.set(b, hero);
   ============================================================================= */
(function () {
  'use strict';
  const T = window.THREE;
  if (!T) return;

  /* ---------- helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const EPS = 0.0001;

  /* ---------- canvas textures ---------- */
  function canvasTex(w, h, draw, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const ribs = (base, hi, lo, n = 8, vertical = true) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const step = (vertical ? w : h) / n;
    for (let i = 0; i < n; i++) {
      const p = i * step;
      const grd = vertical ? g.createLinearGradient(p, 0, p + step, 0) : g.createLinearGradient(0, p, 0, p + step);
      grd.addColorStop(0, lo); grd.addColorStop(0.18, base); grd.addColorStop(0.5, hi); grd.addColorStop(0.82, base); grd.addColorStop(1, lo);
      g.fillStyle = grd;
      if (vertical) g.fillRect(p, 0, step, h); else g.fillRect(0, p, w, step);
    }
  };

  /* ---------- merge many parts into one geometry (with vertex colours): fewer draw calls ---------- */
  const _c = new T.Color();
  function merge(parts) {
    let n = 0;
    const list = parts.map(p => {
      const g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
      if (p.m) g.applyMatrix4(p.m);
      n += g.attributes.position.count;
      return { g, c: p.c === undefined ? 0xffffff : p.c };
    });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    let o = 0;
    list.forEach(({ g, c }) => {
      const k = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      _c.set(c);
      for (let i = 0; i < k; i++) { col[(o + i) * 3] = _c.r; col[(o + i) * 3 + 1] = _c.g; col[(o + i) * 3 + 2] = _c.b; }
      o += k; g.dispose();
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    out.setAttribute('color', new T.BufferAttribute(col, 3));
    return out;
  }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S1 = new T.Vector3(1, 1, 1);
  // a placement matrix: position, rotation (radians, XYZ) and scale
  function at(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    return new T.Matrix4().compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  }

  function create(canvas, V, opts) {
    opts = opts || {};
    if (!V || typeof V.build !== 'function') return null;
    const mobile = !!opts.mobile;
    const labelsEl = opts.labels || null;
    const cfg = Object.assign({ far: 1400, fov: 36, fog: [150, 560], shadow: 95, sun: [110, 62, 90], mobileZoom: 1.18, dimsOut: [0.17, 0.26], ghostOut: [0.1, 0.25] }, V.view || {});

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    if (!renderer.getContext()) return null;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = T.PCFShadowMap;

    // no background of its own: the canvas is transparent and the section's colour shows through;
    // the distance fades into that same colour
    const paperCss = (getComputedStyle(document.documentElement).getPropertyValue('--concrete') || '').trim() || '#ebe8e2';
    const scene = new T.Scene();
    scene.background = null;
    scene.fog = new T.Fog(new T.Color(paperCss), cfg.fog[0], cfg.fog[1]);
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.5;

    const camera = new T.PerspectiveCamera(mobile ? cfg.fov + 16 : cfg.fov, 1, 0.5, cfg.far);

    /* ---------- lights ---------- */
    const hemi = new T.HemisphereLight(0xffffff, 0xd8cfbf, 0.7);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0dc, 2.3);
    sun.position.set(cfg.sun[0], cfg.sun[1], cfg.sun[2]);
    sun.castShadow = !mobile;
    if (!mobile) {
      sun.shadow.mapSize.set(2048, 2048);
      const sc = sun.shadow.camera, e = cfg.shadow;
      sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 10; sc.far = Math.hypot(...cfg.sun) + e * 2;
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
    }
    scene.add(sun); scene.add(sun.target);
    const rim = new T.DirectionalLight(0xdfe8ff, 0.45);
    rim.position.set(-cfg.sun[0] * 0.8, cfg.sun[1] * 0.7, -cfg.sun[2] * 0.8);
    scene.add(rim);

    /* ---------- materials (the shared palette; scenes add their own) ---------- */
    const std = (o) => new T.MeshStandardMaterial(o);
    const M = {
      ground: new T.MeshBasicMaterial({ colorWrite: false }),
      soil: std({ color: 0x6f5c45, roughness: 1 }),
      concrete: std({ color: 0x99948a, roughness: 0.9 }),
      slab: std({ color: 0x8c887f, roughness: 0.78 }),
      steel: std({ color: 0xb9c3cf, roughness: 0.36, metalness: 0.78 }),
      steelDark: std({ color: 0x56616d, roughness: 0.45, metalness: 0.7 }),
      crane: std({ color: 0xf2b705, roughness: 0.5, metalness: 0.35 }),
      clad: std({ color: 0xe6eaee, roughness: 0.42, metalness: 0.38, map: canvasTex(128, 8, ribs('#e9edf1', '#ffffff', '#b8c1cb', 8), 3, 1) }),
      roof: std({ color: 0xd3dae2, roughness: 0.5, metalness: 0.45, map: canvasTex(128, 8, ribs('#d7dde4', '#f6f8fa', '#a9b3be', 8), 3, 1) }),
      band: std({ color: 0x134d97, roughness: 0.4, metalness: 0.35 }),
      glass: std({ color: 0x5b93cf, roughness: 0.07, metalness: 0.62, envMapIntensity: 3.2, emissive: 0xffc27a, emissiveIntensity: 0,
        map: canvasTex(128, 128, (g, w, h) => {
          // each pane catches more sky at the top than at the bottom
          const gr = g.createLinearGradient(0, 0, 0, h / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8fa6bd');
          g.fillStyle = gr; g.fillRect(0, 0, w, h / 2);
          g.save(); g.translate(0, h / 2); g.fillStyle = gr; g.fillRect(0, 0, w, h / 2); g.restore();
          g.fillStyle = '#6f7b88'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 5, h); g.fillRect(0, h / 2 - 2, w, 4);
        }, 4, 2) }),
      white: std({ color: 0xf0eeea, roughness: 0.6, metalness: 0.05 }),
      asphalt: std({ color: 0x26292e, roughness: 0.95 }),
      paint: std({ color: 0xf4f4f0, roughness: 0.6 }),
      fabric: std({ color: 0x1f57a8, roughness: 0.75, side: T.DoubleSide }),
      wall: std({ color: 0xd8d2c6, roughness: 0.85 }),
      fire: std({ color: 0xc42a24, roughness: 0.4, metalness: 0.3, emissive: 0xd61f1f, emissiveIntensity: 0.12 }),
      water: std({ color: 0x3a6fc4, roughness: 0.35, metalness: 0.4, emissive: 0x2f7bff, emissiveIntensity: 0.1 }),
      tray: std({ color: 0xd9a03a, roughness: 0.5, metalness: 0.45, emissive: 0xf5a524, emissiveIntensity: 0.08 }),
      duct: std({ color: 0xcdd4dc, roughness: 0.3, metalness: 0.85 }),
      lamp: new T.MeshBasicMaterial({ color: 0x2a2f36 }),
      stake: std({ color: 0xde0403, roughness: 0.5, emissive: 0xde0403, emissiveIntensity: 0.4 }),
      vc: std({ vertexColors: true, roughness: 0.7, metalness: 0.1 }),        // merged parts with their own colours
      vcMetal: std({ vertexColors: true, roughness: 0.38, metalness: 0.7 }),
    };

    /* ---------- phase registry ---------- */
    const PH = Object.fromEntries(V.PHASES.map(p => [p.key, p]));
    const root = new T.Group(); scene.add(root);
    const items = [];
    const ghostSources = [];
    function reg(obj, phase, order, kind, extra) {
      extra = extra || {};
      obj.visible = false;
      const sh = extra.shadow !== false && !mobile;
      obj.traverse(o => { if (o.isMesh) { o.castShadow = sh; o.receiveShadow = !mobile; } });
      root.add(obj);
      obj.updateMatrixWorld(true);
      if (extra.ghost) ghostSources.push(obj);
      const it = { obj, ph: PH[phase], order, kind, base: obj.position.clone(), bs: obj.scale.clone(), dur: extra.dur || 0.28,
        h: extra.h || 14, until: extra.until, count: extra.count || 0, noCount: !!extra.noCount, t: 0 };
      if (!it.ph) throw new Error('unknown phase ' + phase);
      items.push(it);
      return obj;
    }
    // geometry helpers: anchor the geometry so scaling grows from a chosen edge
    const box = (w, h, d, ax = 0, ay = 0, az = 0) => { const g = new T.BoxGeometry(w, h, d); g.translate(ax * w / 2, ay * h / 2, az * d / 2); return g; };
    const cyl = (rt, rb, h, seg = 24, ay = 1) => { const g = new T.CylinderGeometry(rt, rb, h, seg); g.translate(0, ay * h / 2, 0); return g; };
    const mesh = (g, m) => new T.Mesh(g, m);
    const Vec = (x, y, z) => new T.Vector3(x, y, z);
    function rod(from, to, r, mat, seg = 6) {
      const dir = new T.Vector3().subVectors(to, from); const len = dir.length();
      const g = new T.CylinderGeometry(r, r, len, seg); g.translate(0, len / 2, 0);
      const m = mesh(g, mat); m.position.copy(from);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      return m;
    }
    function pipe(points, r, mat, phase, order, seg, dur) {
      const path = new T.CurvePath();
      for (let i = 0; i < points.length - 1; i++) path.add(new T.LineCurve3(points[i], points[i + 1]));
      const g = new T.TubeGeometry(path, seg || 160, r, 8, false);
      const m = mesh(g, mat);
      return reg(m, phase, order, 'draw', { count: g.index.count, dur: dur || 0.34, shadow: false });
    }

    /* ---------- ground and design overlay ---------- */
    const ground = mesh(new T.PlaneGeometry(cfg.far * 1.8, cfg.far * 1.8), M.ground);
    ground.rotation.x = -Math.PI / 2; ground.renderOrder = -1; scene.add(ground);

    const dimPts = [];
    const segL = (a, b) => dimPts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    // a dimension line with ticks, on the ground or vertical
    function dimLine(a, b, tick = 1.2) {
      segL(a, b);
      const d = new T.Vector3().subVectors(b, a).normalize();
      const n = Math.abs(d.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(-d.z, 0, d.x);
      [a, b].forEach(p => segL(p.clone().addScaledVector(n, -tick), p.clone().addScaledVector(n, tick)));
    }
    const labels = [];
    function label(text, pos, cls) {
      if (!labelsEl) return;
      const el = document.createElement('span'); el.className = 'bim-label ' + (cls || ''); el.textContent = text;
      labelsEl.appendChild(el); labels.push({ el, pos });
    }

    /* ---------- night lights: materials that warm up at dusk ---------- */
    // lights that used to switch on at dusk; in daylight they stay off
    function glow(mat, prop, off) { mat[prop].set(off); return mat; }

    /* ---------- a sign drawn as text (an <img> drawn into a canvas would taint it under file://) ---------- */
    const signs = [];
    function sign(w, h, paint, px = 1024) {
      const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); paint(g, c.width, c.height); tex.needsUpdate = true; };
      draw(); signs.push(draw);
      return mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: T.DoubleSide }));
    }
    function brandSign(g, w, h) {
      g.fillStyle = 'rgba(8,18,34,0.94)'; g.fillRect(0, h * 0.12, w, h * 0.76);
      g.fillStyle = '#de0403'; g.fillRect(0, h * 0.12, w, h * 0.035); g.fillRect(0, h * 0.845, w, h * 0.035);
      g.textBaseline = 'middle';
      g.font = `800 ${Math.round(h * 0.58)}px "Archivo", "Arial Black", sans-serif`;
      g.fillStyle = '#de0403'; g.fillText('GCC', w * 0.04, h * 0.51);
      const gw = g.measureText('GCC').width;
      g.fillStyle = '#ffffff'; g.font = `600 ${Math.round(h * 0.28)}px "Archivo", Arial, sans-serif`;
      g.fillText('GULF CONSTRUCTION CO.', w * 0.04 + gw + h * 0.19, h * 0.53);
    }

    /* ---------- texture scale in metres on every face of a box (so mullions and ribs keep their size) ---------- */
    function uvBox(g, w, h, d, uu = 1, vu = 1) {
      const uv = g.attributes.uv, dimsF = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dimsF[f][0] / uu, uv.getY(i) * dimsF[f][1] / vu); }
      uv.needsUpdate = true; return g;
    }
    // glass whose texture repeats per metre (use with uvBox); it warms up at dusk on its own schedule
    function glassMat(night, a = 0.9, b = 1, extra) {
      const m = M.glass.clone(); m.map = M.glass.map.clone(); m.map.repeat.set(1, 1); m.map.needsUpdate = true;
      m.emissive = new T.Color(0x000000); m.emissiveIntensity = 1;
      if (extra) Object.assign(m, extra);
      glow(m, 'emissive', 0x000000, night || 0xb88a55, a, b);
      return m;
    }

    /* ---------- the scene itself ---------- */
    const ctx = {
      T, scene, root, M, PH, mobile, items, reg, box, cyl, mesh, rod, pipe, V: Vec, merge, at, canvasTex, ribs, std,
      segL, dimLine, label, glow, glassMat, uvBox, sign, brandSign, ground, sun,
      clamp, lerp, range, smooth, easeOut,
    };
    const S = V.build(ctx) || {};
    if (!mobile) {
      const catcher = new T.Mesh(ground.geometry, new T.ShadowMaterial({ color: 0x3b3227, opacity: 0.24 }));
      catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.02; catcher.receiveShadow = true; scene.add(catcher);
    }

    /* ---------- blueprint ghost: every edge of the finished scene, drawn like a pen ---------- */
    const gp = [];
    const tv = new T.Vector3();
    ghostSources.forEach(o => {
      o.updateMatrixWorld(true);
      o.traverse(m => {
        if (!m.isMesh) return;
        const eg = new T.EdgesGeometry(m.geometry, 25);
        const pos = eg.attributes.position;
        for (let i = 0; i < pos.count; i++) { tv.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); gp.push(tv.x, tv.y, tv.z); }
        eg.dispose();
      });
    });
    const ghostGeo = new T.BufferGeometry(); ghostGeo.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
    const ghostMat = new T.LineBasicMaterial({ color: 0x1d4f9c, transparent: true, opacity: 0.8, depthWrite: false, fog: false });
    const ghost = new T.LineSegments(ghostGeo, ghostMat); ghost.renderOrder = 2; scene.add(ghost);
    const ghostCount = gp.length / 3;
    let ghostDraw = 0; // 0..1, drawn by intro()

    const dimGeo = new T.BufferGeometry(); dimGeo.setAttribute('position', new T.Float32BufferAttribute(dimPts, 3));
    const dimMat = new T.LineBasicMaterial({ color: 0x1d4f9c, transparent: true, opacity: 0, depthWrite: false });
    const dims = new T.LineSegments(dimGeo, dimMat); scene.add(dims);

    const countable = items.filter(it => !it.noCount).length;

    /* ---------- camera path ---------- */
    const KEYS = S.keys.map(k => ({ b: k.b, p: k.p.clone(), t: k.t.clone(), close: !!k.close }));
    if (mobile) KEYS.forEach(k => { if (!k.close) { const c = k.p.clone().sub(k.t); k.p.copy(k.t).add(c.multiplyScalar(cfg.mobileZoom)); } });
    const camCurve = new T.CatmullRomCurve3(KEYS.map(k => k.p), false, 'centripetal');
    const tgtCurve = new T.CatmullRomCurve3(KEYS.map(k => k.t), false, 'centripetal');
    const camPos = new T.Vector3(), camTgt = new T.Vector3();
    function cameraAt(b, time, hero) {
      let i = 0; while (i < KEYS.length - 2 && b > KEYS[i + 1].b) i++;
      const u = range(b, KEYS[i].b, KEYS[i + 1].b);
      const s = (i + u) / (KEYS.length - 1);
      camCurve.getPoint(s, camPos); tgtCurve.getPoint(s, camTgt);
      // hero: a slow survey orbit around the drawing
      if (hero > 0) {
        const a = Math.sin(time * 0.06) * 0.2 * hero;
        const dx = camPos.x - camTgt.x, dz = camPos.z - camTgt.z;
        camPos.x = camTgt.x + dx * Math.cos(a) - dz * Math.sin(a);
        camPos.z = camTgt.z + dx * Math.sin(a) + dz * Math.cos(a);
      }
      const reach = Math.max(1, camPos.distanceTo(camTgt) / 60);
      camPos.x += pointer.x * 3 * reach; camPos.y += pointer.y * 2 * reach;
      camera.position.copy(camPos); camera.lookAt(camTgt);
    }

    /* ---------- state ---------- */
    let W = 1, H = 1, running = false, raf = 0, dirty = true, bTarget = 0, heroAmt = 1;
    const start = performance.now();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const stats = { built: 0, total: countable };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { signs.forEach(d => d()); dirty = true; });

    function resize() {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      viewShift = -1;
      frame();
      dirty = true;
    }
    // the model sits right of centre on desktop; in the hero it moves further right, clear of the headline
    let viewShift = -1;
    function frame() {
      const narrow = W < 900, k = narrow ? 0 : 0.15 + 0.08 * heroAmt;
      if (Math.abs(k - viewShift) < 0.0005) return;
      viewShift = k;
      if (narrow) camera.setViewOffset(W, H, 0, H * 0.14, W, H); else camera.setViewOffset(W, H, -W * k * (document.documentElement.dir === 'rtl' ? -1 : 1), 0, W, H);
      camera.updateProjectionMatrix();
    }

    function apply(it, t) {
      const o = it.obj, bp = it.base, bs = it.bs;
      switch (it.kind) {
        case 'rise': o.scale.set(bs.x, bs.y * Math.max(EPS, easeOut(t)), bs.z); break;
        case 'unroll': o.scale.set(bs.x, bs.y * Math.max(EPS, smooth(t)), bs.z); break;
        case 'dig': o.scale.set(bs.x, bs.y * Math.max(EPS, 1 - smooth(t)), bs.z); break;
        case 'drop': o.position.set(bp.x, bp.y + it.h * (1 - easeOut(t)), bp.z); break;
        case 'growX': o.scale.set(bs.x * Math.max(EPS, smooth(t)), bs.y, bs.z); break;
        case 'growY': o.scale.set(bs.x, bs.y * Math.max(EPS, smooth(t)), bs.z); break;
        case 'growZ': o.scale.set(bs.x, bs.y, bs.z * Math.max(EPS, smooth(t))); break;
        case 'pop': { const k = Math.max(EPS, easeOut(t)); o.scale.set(bs.x * k, bs.y * k, bs.z * k); break; }
        case 'popXZ': { const k = Math.max(EPS, easeOut(t)); o.scale.set(bs.x * k, bs.y, bs.z * k); break; }
        case 'draw': { const n = Math.floor((it.count * smooth(t)) / 6) * 6; o.geometry.setDrawRange(0, Math.max(6, n)); break; }
      }
    }

    function update(b) {
      let built = 0;
      for (let i = 0; i < items.length; i++) {
        const it = items[i], ph = it.ph, len = ph.b - ph.a;
        const s = ph.a + len * it.order * 0.72, e = s + len * it.dur;
        const t = range(b, s, e);
        it.t = t;
        if (t <= 0 || (it.until !== undefined && b > it.until)) { it.obj.visible = false; continue; }
        it.obj.visible = true;
        if (t >= 1 && !it.noCount) built++;
        apply(it, t);
      }
      stats.built = built;

      // design overlay
      const dv = (1 - heroAmt) * (1 - smooth(range(b, cfg.dimsOut[0], cfg.dimsOut[1])));
      dimMat.opacity = 0.9 * dv; dims.visible = dv > 0.01;
      if (labelsEl) labelsEl.style.opacity = dv.toFixed(3);
      // blueprint ghost: full in the hero and design, gone once construction starts
      ghostMat.opacity = 0.75 * (1 - smooth(range(b, cfg.ghostOut[0], cfg.ghostOut[1])));
      ghost.visible = ghostMat.opacity > 0.005;
      ghost.geometry.setDrawRange(0, Math.floor(ghostCount * ghostDraw / 2) * 2);

      if (S.update) S.update(b, ctx);
    }

    function render(now) {
      const time = (now - start) / 1000;
      ctx.time = time;
      pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
      update(bTarget);
      frame();
      cameraAt(bTarget, time, heroAmt);
      renderer.render(scene, camera);
      if (labelsEl && dims.visible) {
        for (const l of labels) {
          tv.copy(l.pos).project(camera);
          if (tv.z > 1) { l.el.style.visibility = 'hidden'; continue; }
          l.el.style.visibility = '';
          l.el.style.transform = `translate(${((tv.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-tv.y * 0.5 + 0.5) * H).toFixed(1)}px)`;
        }
      }
      dirty = false;
    }
    function loop(now) { if (!running) return; render(now); raf = requestAnimationFrame(loop); }

    resize();
    window.addEventListener('resize', resize);

    return {
      PHASES: V.PHASES,
      set(b, hero) { bTarget = clamp(b); heroAmt = clamp(hero); dirty = true; },
      pointer(x, y) { pointer.tx = x; pointer.ty = y; },
      intro(duration) {
        const d = (duration || 2.6) * 1000, t0 = performance.now();
        const step = (now) => { ghostDraw = easeOut(clamp((now - t0) / d)); if (ghostDraw < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      },
      showGhost() { ghostDraw = 1; },
      start() { if (running) return; running = true; raf = requestAnimationFrame(loop); },
      stop() { running = false; cancelAnimationFrame(raf); },
      renderOnce() { render(performance.now()); },
      // compile every material up front (behind the loader) so no phase stutters when it first appears
      warm() {
        const hidden = [];
        scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
        let p = null;
        try { p = renderer.compileAsync && renderer.extensions.has('KHR_parallel_shader_compile') ? renderer.compileAsync(scene, camera) : (renderer.compile(scene, camera), null); } catch (e) { /* first render compiles instead */ }
        hidden.forEach(o => { o.visible = false; });
        return p ? p.catch(() => {}) : Promise.resolve();
      },
      resize,
      stats: () => stats,
    };
  }

  window.GCCBim = { create };
})();
