/* =============================================================================
   Hero option 2 — the tower
   A headquarters tower, built by the scroll: excavation → piles, raft & basements →
   podium and 24 floors (the core leads, the crane climbs) → risers → curtain wall →
   plaza, water and lights → handover at dusk.
   ============================================================================= */
(function () {
  'use strict';
  window.GCCHeroes = window.GCCHeroes || {};

  const PHASES = [
    { key: 'design',    label: 'Design',      a: 0.00, b: 0.16 },
    { key: 'civil',     label: 'Foundations', a: 0.10, b: 0.30 },
    { key: 'structure', label: 'Structure',   a: 0.24, b: 0.58 },
    { key: 'mep',       label: 'MEP',         a: 0.46, b: 0.72 },
    { key: 'facade',    label: 'Facade',      a: 0.56, b: 0.84 },
    { key: 'fitout',    label: 'Fit-out',     a: 0.72, b: 0.92 },
    { key: 'handover',  label: 'Handover',    a: 0.86, b: 1.00 },
  ];

  const content = [
    { no: 'ENGINEERING DESIGN', title: 'Drawn to the last millimetre.',
      text: 'Architecture, structure and services coordinated in one model — before a single bucket of earth is moved.',
      tags: ['Engineering', 'Coordination', 'Procurement'], img: 'assets/img/svc-design.webp', alt: 'Engineering design workstation' },
    { no: 'EXCAVATION &amp; FOUNDATIONS', title: 'Deep groundwork for a tall promise.',
      text: 'Excavation, shoring, piling and a reinforced-concrete raft — then two basements rising back to street level.',
      tags: ['Excavation', 'Piling', 'Raft foundation'], img: 'assets/img/snam-footings.webp', alt: 'Reinforced concrete foundations on site' },
    { no: 'CONCRETE STRUCTURE', title: 'Core first, then floor by floor.',
      text: 'Reinforced-concrete core, columns and slabs, cast in sequence with climbing formwork and a tower crane that rises with the building.',
      tags: ['RC core', 'Columns &amp; slabs', 'Formwork'], img: 'assets/img/snam-rebar.webp', alt: 'Reinforcement works on site' },
    { no: 'MEP WORKS', title: 'Systems that bring a building to life.',
      text: 'Mechanical, electrical and plumbing risers, HVAC plant, fire protection and building management systems — routed, integrated and commissioned.',
      tags: ['Mechanical', 'Electrical', 'Plumbing', 'Fire protection'], img: 'assets/img/svc-mep.webp', alt: 'MEP installation works' },
    { no: 'FACADE SUPPLY &amp; INSTALLATION', title: 'Glass, aluminium and stone.',
      text: 'Curtain walls, aluminium fins and stone cladding, supplied and installed floor by floor — finished to perform in the Gulf climate.',
      tags: ['Curtain wall', 'Aluminium', 'Stone'], img: 'assets/img/svc-facade.webp', alt: 'Glass curtain wall facade' },
    { no: 'FIT-OUT &amp; EXTERNAL WORKS', title: 'Finished inside and out.',
      text: 'Interior fit-out, lighting, paving, landscaping and water features — every detail of the arrival, delivered.',
      tags: ['Fit-out', 'Landscaping', 'Lighting'], img: 'assets/img/sabic-kaust.webp', alt: 'SABIC research centre at dusk' },
    { no: 'PROJECT EPC &amp; HANDOVER', title: 'One contract. One accountable team.',
      text: 'Engineering, procurement and construction under a single A-Grade contractor — from the first survey peg to the keys.',
      tags: ['EPC', 'Commissioning', 'Handover'], img: 'assets/img/jal.webp', alt: 'JAL International headquarters, Jubail' },
  ];

  function build(c) {
    const { T, M, reg, box, cyl, mesh, rod, pipe, V, merge, at, canvasTex, std, dimLine, segL, label, glow, uvBox, sign, brandSign, items, lerp, range, smooth } = c;
    const PI = Math.PI;

    /* ---------- the building (metres) ---------- */
    const PXH = 30, PZH = 22, PF = 3, PFH = 5, PTOP = PF * PFH;                // podium
    const TF = 24, TFH = 3.9;                                                  // tower floors
    const half = (t) => (t < 16 ? 14 : t < 21 ? 12 : 10);                      // setbacks
    const TTOP = PTOP + TF * TFH, CROWN = TTOP + 15, SPIRE = CROWN + 10;
    const BXH = 34, BZH = 26, BD = 9;                                          // basement pit
    const CORE = 5;                                                            // core half-width

    /* ---------- materials ---------- */
    const panel = (w, h, n, draw) => canvasTex(w, h, (g) => { for (let i = 0; i < n; i++) draw(g, i * (w / n), w / n, h); });
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const towerGlass = (k) => {
      const map = panel(256, 32, 8, (g, x, w, h) => { const gr = g.createLinearGradient(0, h * 0.2, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#93a9c0'); g.fillStyle = gr; g.fillRect(x, 0, w, h); g.fillStyle = '#5f6b78'; g.fillRect(x, 0, 2, h); g.fillStyle = '#34404f'; g.fillRect(x, 0, w, h * 0.2); });
      const lit = panel(256, 32, 8, (g, x, w, h) => { const v = rnd(); g.fillStyle = v > 0.5 ? '#000' : v > 0.24 ? '#6e6e6e' : '#ffffff'; g.fillRect(x + 2, h * 0.22, w - 2, h * 0.78); });
      const m = std({ color: 0x5790cc, roughness: 0.06, metalness: 0.64, envMapIntensity: 3.2, map, emissive: 0x000000, emissiveMap: lit, emissiveIntensity: 1.25 });
      glow(m, 'emissive', 0x000000, 0xffcf8a, 0.84 + k * 0.022, 0.9 + k * 0.022);
      return m;
    };
    const GROUPS = 6, glassByGroup = Array.from({ length: GROUPS }, (_, k) => towerGlass(k));
    const stoneMap = panel(256, 64, 4, (g, x, w, h) => {
      g.fillStyle = '#e4d9c6'; g.fillRect(x, 0, w, h); g.fillStyle = 'rgba(120,100,70,.25)'; g.fillRect(x, h * 0.5, w, 1); g.fillRect(x, 0, w, 1);
      g.fillStyle = '#1d2d42'; g.fillRect(x + w * 0.22, h * 0.14, w * 0.56, h * 0.76);
      g.fillStyle = '#5b6878'; g.fillRect(x + w * 0.5 - 1, h * 0.14, 2, h * 0.76);
    });
    const stoneLit = panel(256, 64, 4, (g, x, w, h) => { g.fillStyle = '#000'; g.fillRect(x, 0, w, h); g.fillStyle = '#fff'; g.fillRect(x + w * 0.22, h * 0.14, w * 0.56, h * 0.76); });
    const stone = std({ color: 0xffffff, roughness: 0.7, metalness: 0.05, map: stoneMap, emissive: 0x000000, emissiveMap: stoneLit, emissiveIntensity: 1 });
    glow(stone, 'emissive', 0x000000, 0xffd49a, 0.86, 0.95);
    const shoring = std({ color: 0xffffff, roughness: 0.8, metalness: 0.3, map: canvasTex(64, 8, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = '#4b535c'; g.fillRect(x, 0, 4, h); g.fillStyle = '#353b42'; g.fillRect(x + 4, 0, 4, h); } }, 20, 1) });
    const formwork = std({ color: 0xffffff, roughness: 0.55, metalness: 0.25, transparent: true, opacity: 0.94,
      map: canvasTex(256, 16, (g, w, h) => { g.fillStyle = '#f2b705'; g.fillRect(0, 0, w, h); g.fillStyle = '#c78f00'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); g.fillStyle = '#1b2430'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); }, 4, 1) });
    const paving = std({ color: 0xffffff, roughness: 0.85, map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,80,60,.18)'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); g.fillRect(0, h / 2, w, 1); g.fillRect(w / 2, 0, 1, h); }, 60, 50) });
    const pool = std({ color: 0x1f6fd1, roughness: 0.08, metalness: 0.6, emissive: 0x0b3a7a, emissiveIntensity: 0.4 });
    const lawn = std({ color: 0x3b7a3c, roughness: 0.95 });
    const roadTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#2b2e34'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9e4d8'; g.fillRect(0, 3, w, 2); g.fillRect(0, h - 5, w, 2); g.fillStyle = '#f2f0ea'; g.fillRect(0, h / 2 - 1.5, w * 0.5, 3); });
    const road = std({ color: 0xffffff, roughness: 0.92, map: roadTex });
    const crownLight = std({ color: 0xdfe6ee, roughness: 0.3, metalness: 0.7, emissive: 0x000000 });
    glow(crownLight, 'emissive', 0x000000, 0x9cc8ff, 0.9, 0.99);

    /* ---------- ground with the pit cut into it ---------- */
    const outer = new T.Shape(); const R = 1400;
    outer.moveTo(-R, -R); outer.lineTo(R, -R); outer.lineTo(R, R); outer.lineTo(-R, R); outer.closePath();
    const hole = new T.Shape(); hole.moveTo(-BXH, -BZH); hole.lineTo(-BXH, BZH); hole.lineTo(BXH, BZH); hole.lineTo(BXH, -BZH); hole.closePath();
    outer.holes.push(hole);
    c.ground.geometry.dispose(); c.ground.geometry = new T.ShapeGeometry(outer);
    const pitWalls = [
      [box(BXH * 2 + 1.2, BD, 0.6, 0, -1, 0), 0, -BZH - 0.3], [box(BXH * 2 + 1.2, BD, 0.6, 0, -1, 0), 0, BZH + 0.3],
      [box(0.6, BD, BZH * 2, 0, -1, 0), -BXH - 0.3, 0], [box(0.6, BD, BZH * 2, 0, -1, 0), BXH + 0.3, 0],
    ];
    pitWalls.forEach(([g, x, z]) => { const w = mesh(g, shoring); w.position.set(x, 0, z); w.receiveShadow = true; c.scene.add(w); });
    const pitFloor = mesh(new T.BoxGeometry(BXH * 2, 0.2, BZH * 2), M.soil); pitFloor.position.y = -BD - 0.1; c.scene.add(pitFloor);
    // the soil still in the ground: it is dug away from the top down
    const plug = mesh(box(BXH * 2, BD, BZH * 2, 0, 1, 0), M.ground); plug.position.y = -BD;
    reg(plug, 'civil', 0, 'dig', { dur: 0.36, shadow: false, noCount: true });
    plug.visible = true; plug.renderOrder = -1;
    const plugItem = items[items.length - 1];

    /* ---------- 01 · design: the setting-out and the overall dimensions ---------- */
    dimLine(V(-PXH, 0.1, PZH + 14), V(PXH, 0.1, PZH + 14), 2); label((PXH * 2).toFixed(2) + ' m', V(0, 0.1, PZH + 19), 'bim-label--dim');
    dimLine(V(PXH + 14, 0.1, -PZH), V(PXH + 14, 0.1, PZH), 2); label((PZH * 2).toFixed(2) + ' m', V(PXH + 21, 0.1, 0), 'bim-label--dim');
    dimLine(V(24, 0, 24), V(24, SPIRE, 24), 1.6); label('+' + SPIRE.toFixed(2) + ' m', V(24, SPIRE + 5, 24), 'bim-label--dim');
    [[0, -PZH - 6], [0, PZH + 6]].forEach(([x, z]) => segL(V(-PXH - 6, 0.1, z), V(PXH + 6, 0.1, z)));
    [[-PXH - 6], [PXH + 6]].forEach(([x]) => segL(V(x, 0.1, -PZH - 6), V(x, 0.1, PZH + 6)));

    /* ---------- 02 · foundations: excavators, spoil, piles, raft, basements ---------- */
    function excavator() {
      const y = 0xf2b705, d = 0x2a2f36;
      return mesh(merge([
        { g: box(4.6, 1.0, 3.2, 0, 1, 0), m: at(0, 0, 0), c: d },
        { g: box(3.4, 1.6, 2.8, 0, 1, 0), m: at(-0.2, 1.0, 0), c: y },
        { g: box(1.2, 1.4, 1.1, 0, 1, 0), m: at(0.9, 2.6, 0.7), c: 0x1b2836 },
        { g: box(0.5, 0.5, 5.4), m: at(1.6, 3.4, 2.2, -0.55, 0, 0), c: y },
        { g: box(0.45, 0.45, 3.6), m: at(1.6, 2.6, 5.4, 0.8, 0, 0), c: y },
        { g: box(1.4, 0.9, 0.9), m: at(1.6, 1.1, 6.4), c: d },
      ]), M.vcMetal);
    }
    const ex1 = excavator(); ex1.position.set(-14, 0, -6); ex1.rotation.y = 0.4;
    const ex2 = excavator(); ex2.position.set(16, 0, 8); ex2.rotation.y = 2.6;
    reg(ex1, 'civil', 0.02, 'pop', { dur: 0.06, until: 0.24, noCount: true });
    reg(ex2, 'civil', 0.04, 'pop', { dur: 0.06, until: 0.24, noCount: true });
    const exItems = items.slice(-2);
    const piles = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) piles.push({ g: cyl(0.55, 0.55, 1.6, 10), m: at(-BXH + 3.5 + i * (BXH * 2 - 7) / 8, 0, -BZH + 3.5 + j * (BZH * 2 - 7) / 6), c: 0x9a958b });
    const pileM = mesh(merge(piles), M.vc); pileM.position.y = -BD;
    reg(pileM, 'civil', 0.42, 'rise', { dur: 0.1, noCount: true });
    const raft = mesh(box(BXH * 2, 1.6, BZH * 2, 1, 1, 0), M.concrete); raft.position.set(-BXH, -BD, 0);
    reg(raft, 'civil', 0.54, 'growX', { dur: 0.14, ghost: true });
    const bCols = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) bCols.push([-BXH + 3 + i * (BXH * 2 - 6) / 8, -BZH + 3 + j * (BZH * 2 - 6) / 6]);
    [-BD + 1.6, -BD / 2].forEach((y, k) => {
      const cols = mesh(merge([...bCols.map(([x, z]) => ({ g: box(0.7, k ? 4.45 : 2.5, 0.7, 0, 1, 0), m: at(x, 0, z), c: 0x9f9a90 })),
        { g: box(CORE * 2, k ? 4.45 : 2.5, CORE * 2, 0, 1, 0), m: at(0, 0, 0), c: 0xa29d93 }]), M.vc);
      cols.position.y = y; reg(cols, 'civil', 0.68 + k * 0.12, 'rise', { dur: 0.08, ghost: true });
      const sl = mesh(box(BXH * 2, 0.4, BZH * 2, 0, -1, 0), M.slab); sl.position.y = k ? 0.35 : -BD / 2;
      reg(sl, 'civil', 0.74 + k * 0.12, 'popXZ', { dur: 0.08, ghost: true });
    });

    /* ---------- 03 · structure: podium, then the tower (the core leads, the crane climbs) ---------- */
    const floors = [];  // { y0, h, half }
    for (let f = 0; f < PF; f++) floors.push({ y0: f * PFH, h: PFH, hx: PXH, hz: PZH, podium: true });
    for (let t = 0; t < TF; t++) floors.push({ y0: PTOP + t * TFH, h: TFH, hx: half(t), hz: half(t) });
    const NF = floors.length;
    floors.forEach((fl, k) => {
      const order = (k / NF) * 1.25;
      const pts = [];
      if (fl.podium) { for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) pts.push([-PXH + 1 + i * (PXH * 2 - 2) / 6, -PZH + 1 + j * (PZH * 2 - 2) / 4]); }
      else { const h = fl.hx - 0.6; [-h, -h / 3, h / 3, h].forEach(a => { pts.push([a, -h]); pts.push([a, h]); }); [-h / 3, h / 3].forEach(a => { pts.push([-h, a]); pts.push([h, a]); }); }
      const ch = fl.h - 0.35;
      const cols = mesh(merge(pts.map(([x, z]) => ({ g: box(fl.podium ? 0.9 : 0.8, ch, fl.podium ? 0.9 : 0.8, 0, 1, 0), m: at(x, 0, z), c: 0x9f9a90 }))), M.vc);
      cols.position.y = fl.y0 + 0.35;
      reg(cols, 'structure', order + 0.012, 'rise', { dur: 0.035, ghost: true });
      const core = mesh(box(CORE * 2, fl.h, CORE * 2, 0, 1, 0), M.concrete); core.position.y = fl.y0;
      reg(core, 'structure', Math.max(0, order - 0.13), 'rise', { dur: 0.03, ghost: true });
      const sl = mesh(box(fl.hx * 2 + 0.6, 0.35, fl.hz * 2 + 0.6, 0, -1, 0), M.slab); sl.position.y = fl.y0 + fl.h;
      reg(sl, 'structure', order + 0.03, 'popXZ', { dur: 0.03, ghost: true });
      fl.item = items[items.length - 1];
    });
    const coreTop = mesh(box(CORE * 2, 5, CORE * 2, 0, 1, 0), M.concrete); coreTop.position.y = TTOP;
    reg(coreTop, 'structure', 1.24, 'rise', { dur: 0.03, ghost: true });
    // climbing formwork: a yellow screen around the floor being cast
    const fw = mesh(new T.BoxGeometry(1, 3.2, 1), formwork); fw.visible = false; c.scene.add(fw);
    // the tower crane
    const CR = { x: -24, z: -34 }, MAST = 100;
    const mastParts = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => mastParts.push({ g: box(0.32, MAST, 0.32, 0, 1, 0), m: at(a * 1.1, 0, b * 1.1), c: 0xf2b705 }));
    for (let y = 0; y < MAST; y += 3) [[0, 1.1, 0], [0, -1.1, 0], [1.1, 0, PI / 2], [-1.1, 0, PI / 2]].forEach(([ox, oz, ry]) => mastParts.push({ g: box(0.14, 3.5, 0.14), m: at(ox, y + 1.5, oz, 0, ry, 0.55), c: 0xd9a204 }));
    const mast = mesh(merge(mastParts), M.vcMetal); mast.position.set(CR.x, 0, CR.z);
    const jib = new T.Group();
    const jibParts = [
      { g: box(58, 0.3, 0.3, 1, 0, 0), m: at(0, 0, -0.9), c: 0xf2b705 }, { g: box(58, 0.3, 0.3, 1, 0, 0), m: at(0, 0, 0.9), c: 0xf2b705 }, { g: box(58, 0.3, 0.3, 1, 0, 0), m: at(0, 1.8, 0), c: 0xf2b705 },
      { g: box(18, 0.4, 2.2, -1, 0, 0), m: at(0, 0, 0), c: 0xf2b705 }, { g: box(4, 2.6, 2.4), m: at(-15, 1.4, 0), c: 0x8a8f96 }, { g: box(4, 2.6, 2.4), m: at(-10.5, 1.4, 0), c: 0x8a8f96 },
      { g: box(2.6, 2.4, 2.2), m: at(-1.2, -1.6, 2.2), c: 0xf2b705 }, { g: box(1.8, 6, 1.8, 0, 1, 0), m: at(0, 1.8, 0), c: 0xf2b705 },
    ];
    for (let x = 2; x < 58; x += 3) jibParts.push({ g: box(0.12, 2.1, 0.12), m: at(x + 0.75, 0.9, 0, 0.5, 0, 0.5), c: 0xd9a204 });
    jib.add(mesh(merge(jibParts), M.vcMetal));
    const trolley = mesh(merge([{ g: box(2, 0.6, 2.2), m: at(0, -0.4, 0), c: 0x2a2f36 }, { g: box(0.08, 1, 0.08, 0, -1, 0), m: at(0, -0.6, 0), c: 0x2a2f36 }]), M.vcMetal);
    const hook = mesh(merge([{ g: box(1, 1.2, 0.8), m: at(0, 0, 0), c: 0xf2b705 }, { g: box(5, 1, 1), m: at(0, -1.8, 0), c: 0x8a8f96 }]), M.vcMetal);
    jib.add(trolley); jib.add(hook);
    const crane = new T.Group(); crane.add(mast); jib.position.y = MAST; crane.add(jib);
    crane.position.set(0, 0, 0);
    reg(crane, 'civil', 0.3, 'rise', { dur: 0.1, until: 0.86, noCount: true });
    const cable = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 4).translate(0, -0.5, 0), M.steelDark); jib.add(cable);

    /* ---------- 04 · MEP: risers up the core, plant on the podium roof ---------- */
    [[CORE + 0.4, -2, M.fire], [CORE + 0.4, 0, M.water], [CORE + 0.4, 2, M.duct], [-2, CORE + 0.4, M.tray]].forEach(([x, z, m], k) => {
      pipe([V(x, -BD + 1.6, z), V(x, TTOP + 3, z)], k === 2 ? 0.45 : 0.3, m, 'mep', k * 0.08, 120, 0.5);
    });
    for (let i = 0; i < 6; i++) {
      const u = mesh(merge([{ g: box(6, 2.4, 3.4, 0, 1, 0), m: at(0, 0, 0), c: 0x8b96a2 }, { g: cyl(1.2, 1.2, 0.2, 18), m: at(-1.5, 2.4, 0), c: 0x2a2f36 }, { g: cyl(1.2, 1.2, 0.2, 18), m: at(1.5, 2.4, 0), c: 0x2a2f36 }]), M.vcMetal);
      u.position.set(-PXH + 6 + (i % 3) * 8, PTOP, i < 3 ? -PZH + 4 : PZH - 4); reg(u, 'mep', 0.4 + i * 0.04, 'pop', { dur: 0.06 });
    }

    /* ---------- 05 · facade: stone podium, glass tower floor by floor, fins, crown ---------- */
    const pod = mesh(uvBox(box(PXH * 2 + 0.6, PTOP, PZH * 2 + 0.6, 0, -1, 0), PXH * 2, PTOP, PZH * 2, 8, PFH), stone); pod.position.y = PTOP;
    reg(pod, 'facade', 0.0, 'unroll', { dur: 0.14, ghost: true });
    for (let t = 0; t < TF; t++) {
      const fl = floors[PF + t], s = fl.hx * 2 - 0.2, gh = fl.h - 0.3;
      const gl = mesh(uvBox(box(s, gh, s, 0, -1, 0), s, gh, s, 12.8, gh), glassByGroup[Math.min(GROUPS - 1, Math.floor(t / (TF / GROUPS)))]);
      gl.position.y = fl.y0 + fl.h - 0.3;
      reg(gl, 'facade', 0.08 + (t / TF) * 0.95, 'unroll', { dur: 0.05, ghost: true });
    }
    // aluminium fins up each setback section
    [[0, 16, 14], [16, 21, 12], [21, 24, 10]].forEach(([t0, t1, h], k) => {
      const y0 = PTOP + t0 * TFH, len = (t1 - t0) * TFH, parts = [];
      for (let a = -h + 2; a <= h - 2 + 0.01; a += 4) {
        parts.push({ g: box(0.3, len, 0.9, 0, 1, 0), m: at(a, 0, h + 0.25), c: 0xe8ecf0 }, { g: box(0.3, len, 0.9, 0, 1, 0), m: at(a, 0, -h - 0.25), c: 0xe8ecf0 });
        parts.push({ g: box(0.9, len, 0.3, 0, 1, 0), m: at(h + 0.25, 0, a), c: 0xe8ecf0 }, { g: box(0.9, len, 0.3, 0, 1, 0), m: at(-h - 0.25, 0, a), c: 0xe8ecf0 });
      }
      const fins = mesh(merge(parts), M.vcMetal); fins.position.y = y0;
      reg(fins, 'facade', 0.55 + k * 0.12, 'rise', { dur: 0.12 });
    });
    const crown = mesh(merge([
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ g: box(1.4, CROWN - TTOP, 5, 0, 1, 0), m: at(a * 9.6, 0, b * 7.6), c: 0xdfe6ee })),
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ g: box(5, CROWN - TTOP, 1.4, 0, 1, 0), m: at(a * 7.6, 0, b * 9.6), c: 0xdfe6ee })),
    ]), crownLight);
    crown.position.y = TTOP; reg(crown, 'facade', 0.92, 'rise', { dur: 0.08, ghost: true });
    const spire = mesh(cyl(0.12, 0.7, SPIRE - CROWN + 2, 10), M.steel); spire.position.y = CROWN - 2;
    reg(spire, 'facade', 0.98, 'rise', { dur: 0.06, ghost: true });
    const tip = mesh(new T.SphereGeometry(0.5, 10, 8), std({ color: 0x4a0a08, emissive: 0xff2a1f, emissiveIntensity: 0.4 })); tip.position.y = SPIRE + 0.4;
    reg(tip, 'facade', 1.0, 'pop', { dur: 0.04, shadow: false, noCount: true });
    const entry = mesh(merge([{ g: box(22, 0.8, 9), m: at(0, 7.4, 4.5), c: 0xf2f0ec }, { g: box(0.6, 7, 0.6, 0, 1, 0), m: at(-10, 0, 8.4), c: 0xd9d6d0 }, { g: box(0.6, 7, 0.6, 0, 1, 0), m: at(10, 0, 8.4), c: 0xd9d6d0 }]), M.vc);
    entry.position.set(0, 0, PZH + 0.3); reg(entry, 'facade', 0.3, 'pop', { dur: 0.08 });

    /* ---------- 06 · fit-out & external works: plaza, pool, palms, street ---------- */
    const plaza = mesh(new T.BoxGeometry(150, 0.14, 120), paving); plaza.position.set(0, 0.07, 6);
    reg(plaza, 'fitout', 0.0, 'popXZ', { dur: 0.2, shadow: false, noCount: true });
    const poolM = mesh(new T.BoxGeometry(34, 0.3, 12), pool); poolM.position.set(0, 0.2, PZH + 22);
    reg(poolM, 'fitout', 0.2, 'popXZ', { dur: 0.12, shadow: false });
    const rim2 = mesh(merge([{ g: box(35, 0.6, 0.6), m: at(0, 0.3, -6.3) }, { g: box(35, 0.6, 0.6), m: at(0, 0.3, 6.3) }, { g: box(0.6, 0.6, 13.2), m: at(-17.3, 0.3, 0) }, { g: box(0.6, 0.6, 13.2), m: at(17.3, 0.3, 0) }].map(p => Object.assign(p, { c: 0xf2efe8 }))), M.vc);
    rim2.position.set(0, 0, PZH + 22); reg(rim2, 'fitout', 0.22, 'popXZ', { dur: 0.1, noCount: true });
    [[-54, 6, 16, 70], [54, 6, 16, 70]].forEach(([x, z, w, d], k) => { const l = mesh(new T.BoxGeometry(w, 0.16, d), lawn); l.position.set(x, 0.12, z); reg(l, 'fitout', 0.1 + k * 0.04, 'popXZ', { dur: 0.12, shadow: false, noCount: true }); });
    function palm(x, z, h, rot) {
      const parts = [{ g: cyl(0.26, 0.42, h, 7, 1), m: at(0, 0, 0, 0.04, rot, 0.03), c: 0x7a5c3e }];
      for (let k = 0; k < 9; k++) { const a = rot + (k / 9) * PI * 2, g = new T.BoxGeometry(1.1, 0.07, 4.8); g.translate(0, 0, 2.3); parts.push({ g, m: at(0.2, h, 0.2, 0.42 + (k % 2) * 0.22, a, 0), c: k % 3 ? 0x2f6e33 : 0x3f8240 }); }
      parts.push({ g: new T.SphereGeometry(0.75, 8, 6), m: at(0.15, h - 0.2, 0.15), c: 0x6b5a2e });
      const p = mesh(merge(parts), M.vc); p.position.set(x, 0, z); return p;
    }
    const spots = [];
    for (let z = -26; z <= 38; z += 9) { spots.push([-54, z]); spots.push([54, z]); }
    [-26, -13, 13, 26].forEach(x => spots.push([x, PZH + 34]));
    spots.forEach(([x, z], i) => reg(palm(x, z, 7.5 + (i % 3) * 1.2, i * 1.3), 'fitout', 0.3 + i * 0.016, 'pop', { dur: 0.06, noCount: true }));
    const st = mesh((() => { const g = new T.PlaneGeometry(220, 12); g.translate(110, 0, 0); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 220 / 12); return g; })(), road);
    st.position.set(-110, 0.16, PZH + 48); reg(st, 'fitout', 0.06, 'growX', { dur: 0.16, shadow: false, noCount: true });
    for (let x = -96; x <= 96; x += 16) {
      reg(rod(V(x, 0, PZH + 41), V(x, 9, PZH + 41), 0.15, M.steelDark), 'fitout', 0.5 + (x + 96) / 192 * 0.2, 'growY', { dur: 0.05, noCount: true });
      const hd = mesh(new T.BoxGeometry(1.5, 0.3, 0.6), M.lamp); hd.position.set(x, 9.1, PZH + 41.5); reg(hd, 'fitout', 0.52 + (x + 96) / 192 * 0.2, 'pop', { dur: 0.04, noCount: true, shadow: false });
    }

    /* ---------- 07 · handover: signage and arrivals ---------- */
    const topSign = sign(17, 3.0, brandSign); topSign.position.set(0, TTOP - 3.2, 10.95); reg(topSign, 'handover', 0.05, 'pop', { dur: 0.1, shadow: false });
    const mono = mesh(merge([{ g: box(12, 2.6, 1.4, 0, 1, 0), m: at(0, 0, 0), c: 0x0d1626 }]), M.vc); mono.position.set(-30, 0.1, PZH + 41);
    reg(mono, 'handover', 0.1, 'rise', { dur: 0.08 });
    const monoSign = sign(11.4, 2.0, brandSign); monoSign.position.set(-30, 1.4, PZH + 41.75); reg(monoSign, 'handover', 0.16, 'pop', { dur: 0.06, shadow: false, noCount: true });
    const carCols = [0xf4f4f2, 0xc9ced4, 0x1d2228, 0xb3221c, 0x2c4f86, 0xe8e6e0];
    const cars = [];
    [-70, -44, -12, 22, 48, 80].forEach((x, i) => { const z = PZH + 48 + (i % 2 ? 2.6 : -2.6), col = carCols[i % carCols.length]; cars.push({ g: box(4.3, 0.75, 1.85, 0, 1, 0), m: at(x, 0.3, z), c: col }, { g: box(2.3, 0.62, 1.6, 0, 1, 0), m: at(x - 0.2, 1.05, z), c: 0x1b2836 }); });
    reg(mesh(merge(cars), M.vcMetal), 'handover', 0.2, 'pop', { dur: 0.08, noCount: true });

    /* ---------- per frame: digging, the climbing crane and formwork ---------- */
    const v3 = new T.Vector3();
    function update(b) {
      // the plug of soil stays in place until it is dug (the engine hides items before they start)
      const pt = plugItem.t;
      plug.visible = pt < 1;
      if (pt <= 0) plug.scale.set(1, 1, 1);
      const groundY = -BD * smooth(Math.min(1, pt));
      exItems.forEach(it => { if (it.obj.visible) it.obj.position.y = Math.min(0, groundY) * 0.96; });
      // the highest floor started so far
      let top = PTOP * 0.4, cur = null;
      for (const fl of floors) if (fl.item.t > 0) { top = fl.y0 + fl.h * Math.min(1, fl.item.t); cur = fl; }
      const building = b > PHASES[2].a && b < PHASES[2].b + 0.02;
      fw.visible = !!cur && building && cur.item.t < 1.2;
      if (fw.visible) { fw.position.set(0, top + 0.5, 0); fw.scale.set(cur.hx * 2 + 1.0, 1, cur.hz * 2 + 1.0); }
      // the crane rises with the building and slews over it
      const mh = Math.max(34, top + 16);
      mast.scale.y = mh / MAST;
      jib.position.set(CR.x, mh, CR.z);
      mast.position.set(CR.x, 0, CR.z);
      const time = c.time || 0;
      jib.rotation.y = -0.95 + Math.sin(time * 0.18) * 0.35;
      const tx = 32 + Math.sin(time * 0.3) * 9;
      trolley.position.x = tx; hook.position.x = tx;
      const drop = Math.max(6, mh - top - 4);
      hook.position.y = -drop; cable.position.set(tx, -0.6, 0); cable.scale.y = drop - 1;
    }

    return {
      update,
      keys: [
        // a single slow orbit, right to left, that climbs with the building
        { b: 0.00, p: V(166, 90, 213),  t: V(0, 54, 0) },
        { b: 0.09, p: V(100, 170, 173), t: V(0, 28, 0) },
        { b: 0.21, p: V(60, 64, 142),   t: V(0, -4, 0) },
        { b: 0.37, p: V(36, 64, 168),   t: V(0, 30, 0) },
        { b: 0.53, p: V(0, 112, 192),   t: V(0, 70, 0) },
        { b: 0.67, p: V(-36, 74, 160),  t: V(0, 62, 0) },
        { b: 0.81, p: V(-56, 16, 146),  t: V(0, 44, 0), close: true },
        { b: 0.97, p: V(-140, 82, 244), t: V(0, 58, 0) },
      ],
    };
  }

  window.GCCHeroes.tower = {
    id: 'tower', engine: 'bim', PHASES, content, build,
    SWITCH: [0, 0.11, 0.26, 0.48, 0.6, 0.74, 0.87],
    hud: { title: 'LIVE BUILD SIMULATION', count: 'ELEMENTS', site: '27.01°N · 49.66°E', gantt: 'PROGRAMME' },
    view: { far: 2200, fog: [420, 1600], shadow: 120, sun: [180, 170, 150], mobileZoom: 1.22, dimsOut: [0.15, 0.24], ghostOut: [0.07, 0.16] },
  };
})();
