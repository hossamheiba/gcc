/* =============================================================================
   Hero option 1 — the industrial complex
   A whole site, built by the scroll: master plan → roads & foundations → concrete and
   steel structures → tank farm, process unit & stack → services → envelopes → handover.
   ============================================================================= */
(function () {
  'use strict';
  window.GCCHeroes = window.GCCHeroes || {};

  const PHASES = [
    { key: 'design',     label: 'Design',     a: 0.00, b: 0.18 },
    { key: 'civil',      label: 'Civil',      a: 0.12, b: 0.34 },
    { key: 'structure',  label: 'Structure',  a: 0.28, b: 0.52 },
    { key: 'industrial', label: 'Industrial', a: 0.44, b: 0.64 },
    { key: 'mep',        label: 'MEP',        a: 0.52, b: 0.80 },
    { key: 'facade',     label: 'Facade',     a: 0.66, b: 0.88 },
    { key: 'handover',   label: 'Handover',   a: 0.84, b: 1.00 },
  ];

  const content = [
    { no: 'ENGINEERING DESIGN', title: 'Every complex starts as a resolved model.',
      text: 'Master planning, engineering design and detailed drawings — so scope, cost and programme are clear before ground is broken.',
      tags: ['Master plan', 'Engineering', 'Procurement'], img: 'assets/img/svc-design.webp', alt: 'Engineering design workstation' },
    { no: 'CIVIL &amp; INFRASTRUCTURE', title: 'Roads, utilities and groundwork first.',
      text: 'Earthworks, internal roads, duct banks, utility networks and reinforced-concrete foundations — executed by our own crews and fleet.',
      tags: ['Earthworks', 'Roads', 'Utilities', 'RC foundations'], img: 'assets/img/snam-footings.webp', alt: 'Reinforced concrete footings at the SNAM site' },
    { no: 'STRUCTURAL WORKS', title: 'Concrete and steel, rising together.',
      text: 'Reinforced-concrete frames for administration and workshop buildings, structural steel for production halls — erected to programme.',
      tags: ['RC frames', 'Structural steel', 'PEB'], img: 'assets/img/snam-rebar.webp', alt: 'Reinforcement works at the SNAM site' },
    { no: 'INDUSTRIAL CONSTRUCTION', title: 'Built for heavy industry.',
      text: 'Tank farms, process structures, pipe racks and crane runways — for steel, automotive, petrochemical and logistics clients.',
      tags: ['Steel', 'Automotive', 'Petrochemical', 'Logistics'], img: 'assets/img/hadeed.webp', alt: 'Gantry crane runway at HADEED' },
    { no: 'MEP WORKS', title: 'Systems that bring a facility to life.',
      text: 'Mechanical, electrical and plumbing, utility infrastructure, fire protection and building management systems — routed, integrated and commissioned.',
      tags: ['Mechanical', 'Electrical', 'Plumbing', 'Fire protection'], img: 'assets/img/snam-ducts.webp', alt: 'Ductwork installation at the SNAM site' },
    { no: 'FACADE SUPPLY &amp; INSTALLATION', title: 'The envelope, closed with care.',
      text: 'Glass curtain walls, aluminium fins and metal cladding, supplied and installed — finished to perform in the Gulf climate.',
      tags: ['Curtain wall', 'Aluminium', 'Cladding'], img: 'assets/img/svc-facade.webp', alt: 'Glass curtain wall facade' },
    { no: 'PROJECT EPC &amp; HANDOVER', title: 'One contract. One accountable team.',
      text: 'Engineering, procurement and construction under a single A-Grade contractor — landscaping, fuel stations, parking and boundary walls delivered right to handover.',
      tags: ['EPC', 'Site works', 'Handover'], img: 'assets/img/snam.webp', alt: 'SNAM automobile manufacturing plant, Jubail' },
  ];

  function build(c) {
    const { T, M, reg, box, cyl, mesh, rod, pipe, V, merge, at, canvasTex, std, dimLine, segL, label, glow, glassMat, uvBox, sign, brandSign } = c;
    const PI = Math.PI;

    /* ---------- materials ---------- */
    const roadTex = canvasTex(256, 64, (g, w, h) => {
      g.fillStyle = '#2b2e34'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.fillStyle = '#e9e4d8'; g.fillRect(0, 3, w, 2); g.fillRect(0, h - 5, w, 2);
      g.fillStyle = '#f2f0ea'; g.fillRect(0, h / 2 - 1.5, w * 0.5, 3);
    });
    const road = std({ color: 0xffffff, roughness: 0.92, map: roadTex });
    const lawn = std({ color: 0x3b7a3c, roughness: 0.95 });
    const tankMat = std({ color: 0xffffff, roughness: 0.38, metalness: 0.5, map: canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = '#eef1f4'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(120,135,150,.22)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += 21) g.fillRect(0, y, w, 1);
      g.fillStyle = '#134d97'; g.fillRect(0, 14, w, 12);
      g.fillStyle = '#de0403'; g.fillRect(0, 30, w, 3);
    }) });
    const stackMat = std({ color: 0xffffff, roughness: 0.55, metalness: 0.2, map: canvasTex(8, 256, (g, w, h) => {
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#f2f2ee' : '#d4140c'; g.fillRect(0, (i * h) / 9, w, h / 9 + 1); }
    }) });
    const beacon = std({ color: 0x4a0a08, emissive: 0xff2a1f, emissiveIntensity: 0.2 });
    glow(beacon, 'emissive', 0x5a0c08, 0xff2a1f, 0.6, 0.95);
    const hqGlass = glassMat(0xc99a5e, 0.9, 0.99);
    const shopGlass = glassMat(0xe8c9a0, 0.88, 0.97);

    /* ---------- the plan (metres) ---------- */
    const SX0 = -112, SX1 = 112, SZ0 = -70, SZ1 = 74;                  // boundary
    const HX0 = 8, HX1 = 52, HZ0 = 22, HZ1 = 40, HF = 5, FH = 4.2;      // administration building
    const HW = HX1 - HX0, HD = HZ1 - HZ0, HTOP = HF * FH;
    const FX0 = -84, FBAYS = 6, FBAY = 9, FL = FBAYS * FBAY, FZC = -22, FHZ = 18, FE = 11, FR = 14; // production hall
    const FX1 = FX0 + FL;
    const WX0 = -86, WX1 = -48, WZ0 = 24, WZ1 = 42;                     // workshop & stores
    const TANKS = [[30, -46], [50, -46], [70, -46], [30, -26], [50, -26], [70, -26]], TR = 7.5, TH = 13;
    const STACK = [8, -46], STACK_H = 52;
    const RACK_Z = -10, RACK_X0 = 84, RACK_X1 = -28;

    /* ---------- 01 · design: master-plan lines and the overall dimensions ---------- */
    const rect = (x0, z0, x1, z1) => { const y = 0.12; segL(V(x0, y, z0), V(x1, y, z0)); segL(V(x1, y, z0), V(x1, y, z1)); segL(V(x1, y, z1), V(x0, y, z1)); segL(V(x0, y, z1), V(x0, y, z0)); };
    rect(SX0, SZ0, SX1, SZ1); rect(HX0 - 2, HZ0 - 2, HX1 + 2, HZ1 + 2); rect(FX0 - 2, FZC - FHZ - 2, FX1 + 2, FZC + FHZ + 2);
    rect(WX0 - 2, WZ0 - 2, WX1 + 2, WZ1 + 2); rect(20, -56, 80, -16); rect(-18, -58, 14, -22); rect(80, -52, 102, -22); rect(78, 44, 102, 70); rect(4, 46, 56, 62);
    dimLine(V(SX0, 0.12, SZ1 + 10), V(SX1, 0.12, SZ1 + 10), 2.4); label('224.00 m', V(0, 0.12, SZ1 + 15), 'bim-label--dim');
    dimLine(V(SX1 + 10, 0.12, SZ0), V(SX1 + 10, 0.12, SZ1), 2.4); label('144.00 m', V(SX1 + 18, 0.12, 2), 'bim-label--dim');
    dimLine(V(STACK[0] + 6, 0, STACK[1]), V(STACK[0] + 6, STACK_H, STACK[1]), 1.2); label('+' + STACK_H.toFixed(2) + ' m', V(STACK[0] + 6, STACK_H + 4, STACK[1]), 'bim-label--dim');

    /* ---------- 02 · civil: pad, roads, foundations ---------- */
    const pad = mesh(new T.BoxGeometry(SX1 - SX0 + 8, 0.06, SZ1 - SZ0 + 8), std({ color: 0xd9d3c8, roughness: 0.95 })); pad.position.set(0, 0.03, (SZ0 + SZ1) / 2);
    reg(pad, 'civil', 0, 'popXZ', { shadow: false, dur: 0.3, noCount: true });
    // a road strip from (x0,z0) to (x1,z1), growing along its length; its texture repeats every 12 m
    function roadStrip(x0, z0, x1, z1, wd, order) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const g = new T.PlaneGeometry(len, wd); g.translate(len / 2, 0, 0); g.rotateX(-PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 12); uv.needsUpdate = true;
      const m = mesh(g, road); m.position.set(x0, 0.09, z0); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      return reg(m, 'civil', order, 'growX', { shadow: false, dur: 0.22, ghost: true });
    }
    roadStrip(SX0 + 4, 10, SX1 - 4, 10, 10, 0.08);           // spine
    roadStrip(61, SZ1 + 14, 61, 15, 8, 0.16);                 // boulevard, in
    roadStrip(71, 15, 71, SZ1 + 14, 8, 0.18);                 // boulevard, out
    roadStrip(-100, 5, -100, -62, 8, 0.24);                   // west service road
    roadStrip(-100, -62, 104, -62, 8, 0.3);                   // north service road
    roadStrip(104, -62, 104, 5, 8, 0.36);                     // east service road
    roadStrip(30, 15, 30, 21, 8, 0.4);                        // to the administration building
    roadStrip(57, 66, 2, 66, 7, 0.44);                        // parking access
    // foundations
    const footings = (pts, s, h) => mesh(merge(pts.map(([x, z]) => ({ g: box(s, h, s, 0, 1, 0), m: at(x, 0, z), c: 0xaaa59b }))), M.vc);
    const hqCols = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) hqCols.push([HX0 + 0.5 + i * (HW - 1) / 8, HZ0 + 0.5 + j * (HD - 1) / 2]);
    reg(footings(hqCols, 2.4, 0.9), 'civil', 0.42, 'rise', { dur: 0.2 });
    const fFrames = Array.from({ length: FBAYS + 1 }, (_, i) => FX0 + i * FBAY);
    const fCols = []; fFrames.forEach(x => { fCols.push([x, FZC - FHZ + 0.4]); fCols.push([x, FZC + FHZ - 0.4]); });
    reg(footings(fCols, 2.6, 0.9), 'civil', 0.46, 'rise', { dur: 0.2 });
    TANKS.forEach(([x, z], i) => { const f = mesh(cyl(TR + 0.8, TR + 0.8, 0.7, 40), M.concrete); f.position.set(x, 0, z); reg(f, 'civil', 0.5 + i * 0.03, 'rise', { dur: 0.12, ghost: true }); });
    const hqSlab = mesh(box(HW + 0.8, 0.35, HD + 0.8, 1, 1, 0), M.slab); hqSlab.position.set(HX0 - 0.4, 0, (HZ0 + HZ1) / 2);
    reg(hqSlab, 'civil', 0.7, 'growX', { dur: 0.2, ghost: true });
    const fSlab = mesh(box(FL + 0.6, 0.35, 2 * FHZ + 0.6, 1, 1, 0), M.slab); fSlab.position.set(FX0 - 0.3, 0, FZC);
    reg(fSlab, 'civil', 0.76, 'growX', { dur: 0.2, ghost: true });

    /* ---------- 03 · structure: the administration building, floor by floor; the hall's steel frames ---------- */
    for (let f = 0; f < HF; f++) {
      const ch = FH - 0.35;
      const cols = mesh(merge([
        ...hqCols.map(([x, z]) => ({ g: box(0.6, ch, 0.6, 0, 1, 0), m: at(x, 0, z), c: 0x9f9a90 })),
        { g: box(6, ch, 7, 0, 1, 0), m: at(HX0 + 3.5, 0, (HZ0 + HZ1) / 2), c: 0xa29d93 },   // stair & lift core
      ]), M.vc);
      cols.position.y = f * FH + 0.35;
      reg(cols, 'structure', f * 0.15, 'rise', { dur: 0.1, ghost: true });
      const sl = mesh(box(HW + 0.8, 0.35, HD + 0.8, 0, -1, 0), M.slab); sl.position.set((HX0 + HX1) / 2, (f + 1) * FH, (HZ0 + HZ1) / 2);
      reg(sl, 'structure', f * 0.15 + 0.08, 'popXZ', { dur: 0.08, ghost: true });
    }
    const parapet = mesh(merge([
      { g: box(HW + 0.8, 1.2, 0.3, 0, 1, 0), m: at((HX0 + HX1) / 2, 0, HZ0 - 0.25) }, { g: box(HW + 0.8, 1.2, 0.3, 0, 1, 0), m: at((HX0 + HX1) / 2, 0, HZ1 + 0.25) },
      { g: box(0.3, 1.2, HD + 0.8, 0, 1, 0), m: at(HX0 - 0.25, 0, (HZ0 + HZ1) / 2) }, { g: box(0.3, 1.2, HD + 0.8, 0, 1, 0), m: at(HX1 + 0.25, 0, (HZ0 + HZ1) / 2) },
    ].map(p => Object.assign(p, { c: 0xf0eeea }))), M.vc);
    parapet.position.y = HTOP; reg(parapet, 'structure', 0.8, 'rise', { dur: 0.08 });
    // production hall: one merged portal frame per grid line
    const SLOPE = Math.atan2(FR - FE, FHZ), SLEN = Math.hypot(FHZ, FR - FE);
    fFrames.forEach((x, i) => {
      const parts = [];
      [-1, 1].forEach(s => {
        parts.push({ g: box(0.5, FE - 0.8, 0.9, 0, 1, 0), m: at(0, 0.8, s * (FHZ - 0.45)), c: 0xb9c3cf });
        parts.push({ g: new T.BoxGeometry(0.45, 0.9, SLEN + 0.6), m: at(0, (FE + FR) / 2 + 0.35, s * FHZ / 2, s * SLOPE, 0, 0), c: 0xb9c3cf });
      });
      const fr = mesh(merge(parts), M.vcMetal); fr.position.set(x, 0, FZC);
      reg(fr, 'structure', 0.12 + (i / fFrames.length) * 0.6, 'drop', { h: 18, dur: 0.14, ghost: true });
    });
    const purlins = [];
    for (let k = 0; k <= 6; k++) [-1, 1].forEach(s => { if (k === 6 && s === 1) return; purlins.push({ g: box(FL + 1.2, 0.25, 0.18, 1, 0, 0), m: at(-0.6, FE + (FR - FE) * k / 6 + 0.95, s * FHZ * (1 - k / 6), s * SLOPE), c: 0x56616d }); });
    const pur = mesh(merge(purlins), M.vcMetal); pur.position.set(FX0, 0, FZC);
    reg(pur, 'structure', 0.78, 'growX', { dur: 0.16 });
    // workshop: two concrete storeys
    const wCols = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) wCols.push([WX0 + 0.5 + i * (WX1 - WX0 - 1) / 6, WZ0 + 0.5 + j * (WZ1 - WZ0 - 1) / 2]);
    for (let f = 0; f < 2; f++) {
      const cols = mesh(merge(wCols.map(([x, z]) => ({ g: box(0.6, 4.65, 0.6, 0, 1, 0), m: at(x, 0, z), c: 0x9f9a90 }))), M.vc); cols.position.y = f * 5 + 0.35;
      reg(cols, 'structure', 0.4 + f * 0.16, 'rise', { dur: 0.1, ghost: true });
      const sl = mesh(box(WX1 - WX0 + 0.8, 0.35, WZ1 - WZ0 + 0.8, 0, -1, 0), M.slab); sl.position.set((WX0 + WX1) / 2, (f + 1) * 5, (WZ0 + WZ1) / 2);
      reg(sl, 'structure', 0.46 + f * 0.16, 'popXZ', { dur: 0.08, ghost: true });
    }

    /* ---------- 04 · industrial: tank farm, silos, process unit, stack, pipe rack, substation ---------- */
    const capTheta = 0.17 * PI, capR = TR / Math.sin(capTheta);
    TANKS.forEach(([x, z], i) => {
      const t = mesh(cyl(TR, TR, TH, 48), tankMat); t.position.set(x, 0.7, z);
      reg(t, 'industrial', i * 0.07, 'rise', { dur: 0.16, ghost: true });
      const cap = mesh(new T.SphereGeometry(capR, 48, 6, 0, PI * 2, 0, capTheta), M.duct); cap.position.set(x, 0.7 + TH - capR * Math.cos(capTheta), z);
      reg(cap, 'industrial', i * 0.07 + 0.12, 'drop', { h: 8, dur: 0.1, noCount: true });
    });
    [[20, -56, 60, true], [20, -16, 60, true], [20, -56, 40, false], [80, -56, 40, false]].forEach(([x, z, len, ax], k) => {
      const g = ax ? box(len, 1.4, 0.4, 1, 1, 0) : box(0.4, 1.4, len, 0, 1, 1);
      const w = mesh(g, M.wall); w.position.set(x, 0, z); reg(w, 'industrial', 0.05 + k * 0.03, 'rise', { dur: 0.08, noCount: true });
    });
    [[-14, -30], [-3, -30]].forEach(([x, z], i) => {
      const s = mesh(cyl(4.2, 4.2, 24, 36), M.steel); s.position.set(x, 0, z); reg(s, 'industrial', 0.18 + i * 0.06, 'rise', { dur: 0.16, ghost: true });
      const cone = mesh(new T.ConeGeometry(4.3, 3.2, 36), M.steel); cone.position.set(x, 25.6, z); reg(cone, 'industrial', 0.3 + i * 0.06, 'pop', { dur: 0.08, noCount: true });
    });
    // process unit: a steel structure with platforms and vessels
    const PX0 = -16, PX1 = -2, PZ0 = -56, PZ1 = -42;
    const proc = [];
    [[PX0, PZ0], [PX1, PZ0], [PX0, PZ1], [PX1, PZ1], [(PX0 + PX1) / 2, PZ0], [(PX0 + PX1) / 2, PZ1]].forEach(([x, z]) => proc.push({ g: box(0.5, 30, 0.5, 0, 1, 0), m: at(x, 0, z), c: 0x6f7c8a }));
    for (let l = 1; l <= 5; l++) {
      const y = l * 6;
      proc.push({ g: box(PX1 - PX0 + 1, 0.25, PZ1 - PZ0 + 1), m: at((PX0 + PX1) / 2, y, (PZ0 + PZ1) / 2), c: 0x56616d });
      proc.push({ g: box(PX1 - PX0 + 1, 1.1, 0.08, 0, 1, 0), m: at((PX0 + PX1) / 2, y, PZ0 - 0.5), c: 0xf2b705 });
      proc.push({ g: box(PX1 - PX0 + 1, 1.1, 0.08, 0, 1, 0), m: at((PX0 + PX1) / 2, y, PZ1 + 0.5), c: 0xf2b705 });
    }
    [[-12, -49, 1.8, 26], [-6, -51, 1.4, 20], [-7, -45, 1.1, 32]].forEach(([x, z, r, h]) => proc.push({ g: cyl(r, r, h, 20), m: at(x, 0, z), c: 0xe9edf1 }));
    reg(mesh(merge(proc), M.vcMetal), 'industrial', 0.24, 'rise', { dur: 0.2, ghost: true });
    const stack = mesh(cyl(1.6, 2.5, STACK_H, 28), stackMat); stack.position.set(STACK[0], 0, STACK[1]);
    reg(stack, 'industrial', 0.32, 'rise', { dur: 0.24, ghost: true });
    const bc = mesh(new T.SphereGeometry(0.7, 12, 8), beacon); bc.position.set(STACK[0], STACK_H + 0.6, STACK[1]);
    reg(bc, 'industrial', 0.62, 'pop', { dur: 0.06, noCount: true, shadow: false });
    // pipe rack
    for (let x = RACK_X0 - 4, i = 0; x >= RACK_X1 + 4; x -= 10, i++) {
      const fr = mesh(merge([
        { g: box(0.45, 10, 0.45, 0, 1, 0), m: at(0, 0, -2.6) }, { g: box(0.45, 10, 0.45, 0, 1, 0), m: at(0, 0, 2.6) },
        { g: box(0.4, 0.45, 5.8), m: at(0, 6, 0) }, { g: box(0.4, 0.45, 5.8), m: at(0, 9.2, 0) },
      ].map(p => Object.assign(p, { c: 0x8995a3 }))), M.vcMetal);
      fr.position.set(x, 0, RACK_Z);
      reg(fr, 'industrial', 0.4 + i * 0.022, 'rise', { dur: 0.08 });
    }
    const rails = mesh(merge([[6, -2.6], [6, 2.6], [9.2, -2.6], [9.2, 2.6]].map(([y, z]) => ({ g: box(RACK_X0 - RACK_X1, 0.3, 0.3, 1, 0, 0), m: at(0, y + 0.3, z), c: 0x8995a3 }))), M.vcMetal);
    rails.position.set(RACK_X1, 0, RACK_Z); reg(rails, 'industrial', 0.66, 'growX', { dur: 0.14 });
    // substation
    const sub = mesh(box(18, 6, 12, 0, 1, 0), M.white); sub.position.set(91, 0, -44); reg(sub, 'industrial', 0.5, 'rise', { dur: 0.1, ghost: true });
    [85, 91, 97].forEach((x, k) => {
      const tr = mesh(merge([{ g: box(3.4, 3.2, 2.6, 0, 1, 0), m: at(0, 0, 0), c: 0x6f7c8a }, { g: box(3.8, 0.3, 0.2), m: at(0, 3.4, 0), c: 0x9aa6b4 },
        { g: cyl(0.18, 0.18, 1.4, 8), m: at(-0.9, 3.2, 0), c: 0xc7a35a }, { g: cyl(0.18, 0.18, 1.4, 8), m: at(0, 3.2, 0), c: 0xc7a35a }, { g: cyl(0.18, 0.18, 1.4, 8), m: at(0.9, 3.2, 0), c: 0xc7a35a }]), M.vcMetal);
      tr.position.set(x, 0, -29); reg(tr, 'industrial', 0.56 + k * 0.03, 'pop', { dur: 0.08 });
    });

    /* ---------- 05 · MEP: process piping, rooftop plant, street lighting ---------- */
    const pX0 = RACK_X0, pX1 = RACK_X1;
    pipe([V(pX0, 6.75, RACK_Z - 1.4), V(FX1 + 0.3, 6.75, RACK_Z - 1.4)], 0.32, M.water, 'mep', 0.0, 240);
    pipe([V(pX0, 6.75, RACK_Z + 1.4), V(FX1 + 0.3, 6.75, RACK_Z + 1.4)], 0.26, M.fire, 'mep', 0.06, 240);
    pipe([V(pX0, 10.0, RACK_Z - 1.4), V(-8, 10.0, RACK_Z - 1.4), V(-8, 10.0, PZ1 + 0.6)], 0.42, M.duct, 'mep', 0.1, 200);
    pipe([V(pX0, 10.0, RACK_Z + 1.4), V(pX1, 10.0, RACK_Z + 1.4)], 0.3, M.tray, 'mep', 0.14, 200);
    [30, 50, 70].forEach((x, k) => pipe([V(x, 10.0, RACK_Z - 1.4), V(x, 10.0, -17.6), V(x, 1.6, -17.6)], 0.24, M.duct, 'mep', 0.2 + k * 0.04, 40, 0.16));
    [[HX0 + 12, 0], [HX0 + 22, 0], [HX0 + 32, 0]].forEach(([x], k) => {
      const ch = mesh(merge([{ g: box(5.5, 2.2, 3.2, 0, 1, 0), m: at(0, 0, 0), c: 0x8b96a2 }, { g: cyl(1.1, 1.1, 0.2, 18), m: at(-1.4, 2.2, 0), c: 0x2a2f36 }, { g: cyl(1.1, 1.1, 0.2, 18), m: at(1.4, 2.2, 0), c: 0x2a2f36 }]), M.vcMetal);
      ch.position.set(x, HTOP, HZ0 + 6); reg(ch, 'mep', 0.3 + k * 0.05, 'pop', { dur: 0.08 });
    });
    const poles = [];
    for (let x = -96; x <= 96; x += 16) poles.push([x, 3.6]);
    for (let z = 22; z <= SZ1 - 2; z += 12) { poles.push([55.6, z]); poles.push([76.4, z]); }
    poles.forEach(([x, z], i) => {
      reg(rod(V(x, 0, z), V(x, 10, z), 0.16, M.steelDark), 'mep', 0.5 + i * 0.012, 'growY', { dur: 0.06, noCount: true });
      const hd = mesh(new T.BoxGeometry(1.6, 0.32, 0.7), M.lamp); hd.position.set(x, 10.1, z); reg(hd, 'mep', 0.52 + i * 0.012, 'pop', { dur: 0.05, noCount: true, shadow: false });
    });

    /* ---------- 06 · facade: curtain wall floor by floor, aluminium fins, the hall's envelope ---------- */
    for (let f = 0; f < HF; f++) {
      const gh = FH - 0.35, g = uvBox(box(HW - 0.4, gh, HD - 0.4, 0, -1, 0), HW - 0.4, gh, HD - 0.4, 1.6, gh);
      const gl = mesh(g, hqGlass); gl.position.set((HX0 + HX1) / 2, (f + 1) * FH - 0.35, (HZ0 + HZ1) / 2);
      reg(gl, 'facade', f * 0.08, 'unroll', { dur: 0.1, ghost: true });
    }
    const fins = [];
    for (let x = HX0 + 1.6; x < HX1 - 1; x += 3.2) fins.push({ g: box(0.22, HTOP + 1.2, 0.7, 0, 1, 0), m: at(x, 0, HZ1 + 0.2), c: 0xf4f2ee });
    for (let z = HZ0 + 1.6; z < HZ1 - 1; z += 3.2) fins.push({ g: box(0.7, HTOP + 1.2, 0.22, 0, 1, 0), m: at(HX1 + 0.2, 0, z), c: 0xf4f2ee });
    reg(mesh(merge(fins), M.vc), 'facade', 0.44, 'rise', { dur: 0.16 });
    const canopy = mesh(merge([{ g: box(16, 0.6, 5.2), m: at(0, 5.2, 2.6), c: 0xf4f2ee }, { g: box(0.4, 5, 0.4, 0, 1, 0), m: at(-7, 0, 4.6), c: 0xd9d6d0 }, { g: box(0.4, 5, 0.4, 0, 1, 0), m: at(7, 0, 4.6), c: 0xd9d6d0 }]), M.vc);
    canopy.position.set(30, 0.35, HZ1); reg(canopy, 'facade', 0.56, 'pop', { dur: 0.08 });
    // production hall envelope
    const fz = FZC;
    for (let i = 0; i < FBAYS; i++) {
      const xc = FX0 + FBAY * (i + 0.5);
      [-1, 1].forEach(s => {
        const g = new T.BoxGeometry(FBAY + 0.02, 0.1, SLEN + 1.2); g.translate(0, 0, s * (SLEN + 1.2) / 2);
        const r = mesh(g, M.roof); r.position.set(xc, FR + 1.06, fz); r.rotation.x = s * SLOPE;
        reg(r, 'facade', 0.1 + (s < 0 ? 0 : 0.04) + i * 0.03, 'growZ', { dur: 0.12, ghost: true });
        const w = mesh(box(FBAY + 0.02, FE, 0.14, 0, -1, 0), M.clad); w.position.set(xc, FE, fz + s * (FHZ + 0.2));
        reg(w, 'facade', 0.2 + i * 0.03 + (s > 0 ? 0.04 : 0), 'unroll', { dur: 0.12, ghost: true });
      });
    }
    const gable = new T.Shape(); gable.moveTo(-FHZ, 0); gable.lineTo(FHZ, 0); gable.lineTo(FHZ, FE); gable.lineTo(0, FR); gable.lineTo(-FHZ, FE); gable.closePath();
    [-1, 1].forEach((s, j) => {
      const g = new T.ExtrudeGeometry(gable, { depth: 0.14, bevelEnabled: false }); g.translate(0, -FR, 0);
      const gm = mesh(g, M.clad); gm.rotation.y = PI / 2; gm.position.set(s < 0 ? FX0 - 0.25 : FX1 + 0.1, FR, fz);
      reg(gm, 'facade', 0.32 + j * 0.06, 'unroll', { dur: 0.12, ghost: true });
    });
    const bandF = mesh(box(FL + 0.5, 1.4, 0.16, 1, 1, 0), M.band); bandF.position.set(FX0 - 0.25, 0.3, fz + FHZ + 0.32); reg(bandF, 'facade', 0.42, 'growX', { dur: 0.1 });
    [fz - 12, fz].forEach((z, k) => {
      const d = mesh(uvBox(box(0.16, 7, 6, 0, -1, 0), 0.16, 7, 6, 1, 0.5), std({ color: 0xd2160f, roughness: 0.45, metalness: 0.3, map: canvasTex(8, 64, (g, w, h) => { for (let y = 0; y < h; y += 4) { g.fillStyle = '#d81b12'; g.fillRect(0, y, w, 3); g.fillStyle = '#8e0c08'; g.fillRect(0, y + 3, w, 1); } }) }));
      d.position.set(FX1 + 0.3, 7, z); reg(d, 'facade', 0.48 + k * 0.04, 'unroll', { dur: 0.08 });
    });
    // workshop envelope
    const wsh = mesh(uvBox(box(WX1 - WX0 + 0.2, 10, WZ1 - WZ0 + 0.2, 0, -1, 0), WX1 - WX0, 10, WZ1 - WZ0, 6, 10), M.clad); wsh.position.set((WX0 + WX1) / 2, 10.35, (WZ0 + WZ1) / 2);
    reg(wsh, 'facade', 0.6, 'unroll', { dur: 0.12, ghost: true });
    const wgl = mesh(uvBox(box(WX1 - WX0 + 0.4, 1.8, WZ1 - WZ0 + 0.4, 0, -1, 0), WX1 - WX0, 1.8, WZ1 - WZ0, 1.6, 1.8), shopGlass); wgl.position.set((WX0 + WX1) / 2, 8.6, (WZ0 + WZ1) / 2);
    reg(wgl, 'facade', 0.7, 'unroll', { dur: 0.08 });

    /* ---------- 07 · handover: landscape, palms, parking, fuel station, wall, gate, signage ---------- */
    [[30, 43.6, 44, 4.6], [66, 44, 2.2, 58], [-67, 46, 38, 5], [30, 17.5, 44, 4]].forEach(([x, z, w, d], k) => {
      const l = mesh(new T.BoxGeometry(w, 0.12, d), lawn); l.position.set(x, 0.1, z); reg(l, 'handover', 0.02 + k * 0.03, 'popXZ', { dur: 0.12, shadow: false, noCount: true });
    });
    function palm(x, z, h, rot) {
      const parts = [{ g: cyl(0.26, 0.42, h, 7, 1), m: at(0, 0, 0, 0.04, rot, 0.03), c: 0x7a5c3e }];
      for (let k = 0; k < 9; k++) {
        const a = rot + (k / 9) * PI * 2, g = new T.BoxGeometry(1.1, 0.07, 4.8); g.translate(0, 0, 2.3);
        parts.push({ g, m: at(0.2, h, 0.2, 0.42 + (k % 2) * 0.22, a, 0), c: k % 3 ? 0x2f6e33 : 0x3f8240 });
      }
      parts.push({ g: new T.SphereGeometry(0.75, 8, 6), m: at(0.15, h - 0.2, 0.15), c: 0x6b5a2e });
      const p = mesh(merge(parts), M.vc); p.position.set(x, 0, z);
      return p;
    }
    const palmSpots = [];
    for (let z = 20; z <= SZ1 - 4; z += 9) palmSpots.push([66, z]);
    [12, 18.5, 41.5, 48].forEach(x => palmSpots.push([x, 44.6]));
    for (let x = -84; x <= -50; x += 8.5) palmSpots.push([x, 46.5]);
    palmSpots.forEach(([x, z], i) => reg(palm(x, z, 7 + (i % 3) * 1.2, i * 1.7), 'handover', 0.08 + i * 0.012, 'pop', { dur: 0.08, noCount: true }));
    // parking with shades and cars
    const park = mesh(new T.BoxGeometry(52, 0.06, 15), M.asphalt); park.position.set(30, 0.07, 54); reg(park, 'handover', 0.04, 'popXZ', { dur: 0.12, shadow: false });
    reg(mesh(merge(Array.from({ length: 18 }, (_, i) => ({ g: new T.BoxGeometry(0.14, 0.03, 5.4), m: at(5.5 + i * 2.9, 0.12, 51), c: 0xf4f4f0 }))), M.vc), 'handover', 0.12, 'pop', { dur: 0.06, shadow: false, noCount: true });
    [12, 25, 38, 51].forEach((x, i) => {
      const sh = mesh(merge([{ g: box(0.3, 3.6, 0.3, 0, 1, 0), m: at(-5.5, 0, 3), c: 0xb9c3cf }, { g: box(0.3, 3.6, 0.3, 0, 1, 0), m: at(5.5, 0, 3), c: 0xb9c3cf }]), M.vcMetal);
      sh.position.set(x, 0, 51); reg(sh, 'handover', 0.18 + i * 0.03, 'rise', { dur: 0.06, noCount: true });
      const fab = mesh(new T.BoxGeometry(12.6, 0.06, 6.8), M.fabric); fab.position.set(x, 3.5, 51.2); fab.rotation.x = 0.1;
      reg(fab, 'handover', 0.2 + i * 0.03, 'drop', { h: 6, dur: 0.08 });
    });
    const carCols = [0xf4f4f2, 0xc9ced4, 0x1d2228, 0xb3221c, 0x2c4f86, 0xe8e6e0, 0x7d8590];
    const cars = [];
    for (let i = 0; i < 15; i++) {
      if (i % 4 === 2) continue;
      const x = 7 + i * 2.9 + (i > 6 ? 1.2 : 0), col = carCols[(i * 3) % carCols.length];
      cars.push({ g: box(1.85, 0.75, 4.3, 0, 1, 0), m: at(x, 0.3, 51), c: col }, { g: box(1.6, 0.62, 2.3, 0, 1, 0), m: at(x, 1.05, 51.2), c: 0x1b2836 });
    }
    reg(mesh(merge(cars), M.vcMetal), 'handover', 0.34, 'pop', { dur: 0.08, noCount: true });
    // fuel station
    const FSX = 90, FSZ = 52;
    reg(mesh(new T.BoxGeometry(26, 0.06, 20), M.asphalt).translateX(FSX).translateZ(FSZ + 2).translateY(0.07), 'handover', 0.2, 'popXZ', { dur: 0.08, shadow: false, noCount: true });
    const can = mesh(merge([
      { g: box(26, 1.0, 15), m: at(0, 6.5, 0), c: 0xf6f5f2 }, { g: box(26.2, 0.5, 15.2), m: at(0, 6.1, 0), c: 0xde0403 },
      ...[[-8, -4], [8, -4], [-8, 4], [8, 4]].map(([x, z]) => ({ g: box(0.7, 6.0, 0.7, 0, 1, 0), m: at(x, 0, z), c: 0xe9e6e0 })),
      ...[[-8, 0], [-2.7, 0], [2.7, 0], [8, 0]].map(([x, z]) => ({ g: box(1.1, 1.9, 0.7, 0, 1, 0), m: at(x, 0, z), c: 0xde0403 })),
    ]), M.vc);
    can.position.set(FSX, 0, FSZ); reg(can, 'handover', 0.26, 'pop', { dur: 0.1, ghost: true });
    const shop = mesh(merge([{ g: box(16, 4.6, 8, 0, 1, 0), m: at(0, 0, 0), c: 0xf0eeea }, { g: box(16.3, 0.7, 8.3, 0, 1, 0), m: at(0, 4.6, 0), c: 0xde0403 }]), M.vc);
    shop.position.set(FSX, 0, FSZ + 13); reg(shop, 'handover', 0.3, 'rise', { dur: 0.08 });
    const shopFront = mesh(uvBox(box(14, 3, 0.2, 0, 1, 0), 14, 3, 0.2, 1.6, 3), shopGlass); shopFront.position.set(FSX, 0.4, FSZ + 8.9); reg(shopFront, 'handover', 0.34, 'rise', { dur: 0.06 });
    const pylon = mesh(merge([{ g: box(2.4, 10, 0.8, 0, 1, 0), m: at(0, 0, 0), c: 0xde0403 }, { g: box(2.0, 2.2, 0.85, 0, 1, 0), m: at(0, 7.2, 0), c: 0xf6f5f2 }]), M.vc);
    pylon.position.set(FSX - 12, 0, FSZ - 9); reg(pylon, 'handover', 0.32, 'rise', { dur: 0.08 });
    // boundary wall with the gate on the boulevard
    let wk = 0;
    const wallSeg = (x, z, len, alongX) => {
      const m = mesh(alongX ? box(len, 2.6, 0.4, 0, 1, 0) : box(0.4, 2.6, len, 0, 1, 0), M.wall); m.position.set(x, 0, z);
      reg(m, 'handover', 0.3 + (wk++) * 0.006, 'rise', { dur: 0.05, noCount: true });
    };
    const WS = 16;
    for (let x = SX0; x < SX1; x += WS) { wallSeg(x + WS / 2, SZ0, WS, true); const cx = x + WS / 2; if (cx < 52 || cx > 80) wallSeg(cx, SZ1, WS, true); }
    for (let z = SZ0; z < SZ1; z += WS) { wallSeg(SX0, z + WS / 2, WS, false); wallSeg(SX1, z + WS / 2, WS, false); }
    const gate = mesh(merge([{ g: box(2.4, 8, 2.4, 0, 1, 0), m: at(-15, 0, 0), c: 0xf0eeea }, { g: box(2.4, 8, 2.4, 0, 1, 0), m: at(15, 0, 0), c: 0xf0eeea }, { g: box(32.4, 1.8, 1.6, 0, 1, 0), m: at(0, 8, 0), c: 0xf0eeea }]), M.vc);
    gate.position.set(66, 0, SZ1); reg(gate, 'handover', 0.4, 'rise', { dur: 0.08, ghost: true });
    const gs = sign(15, 1.5, brandSign); gs.position.set(66, 8.9, SZ1 + 0.82); reg(gs, 'handover', 0.48, 'pop', { dur: 0.08, shadow: false, noCount: true });
    const hs = sign(19, 3.2, brandSign); hs.position.set(30, HTOP + 2.9, HZ1 + 0.35); reg(hs, 'handover', 0.12, 'pop', { dur: 0.1, shadow: false });

    return {
      // one unhurried move: a high survey of the plan, down across the works, around the tank farm, back out to the whole site
      keys: [
        { b: 0.00, p: V(230, 150, 250), t: V(0, 0, 0) },
        { b: 0.10, p: V(150, 250, 210), t: V(0, 0, 2) },
        { b: 0.26, p: V(205, 105, 195), t: V(4, 2, 6) },
        { b: 0.42, p: V(150, 64, 150),  t: V(18, 8, 14) },
        { b: 0.56, p: V(185, 62, 64),   t: V(28, 10, -18) },
        { b: 0.68, p: V(168, 46, 22),   t: V(14, 10, -12) },
        { b: 0.81, p: V(140, 42, 122),  t: V(28, 12, 26) },
        { b: 0.97, p: V(250, 150, 272), t: V(-8, 0, -4) },
      ],
    };
  }

  window.GCCHeroes.complex = {
    id: 'complex', engine: 'bim', PHASES, content, build,
    SWITCH: [0, 0.13, 0.3, 0.45, 0.56, 0.7, 0.86],
    hud: { title: 'LIVE BUILD SIMULATION', count: 'ELEMENTS', site: '27.01°N · 49.66°E', gantt: 'PROGRAMME' },
    view: { far: 2600, fog: [440, 1800], shadow: 150, sun: [-110, 170, 230], mobileZoom: 1.5, dimsOut: [0.17, 0.27] },
  };
})();
