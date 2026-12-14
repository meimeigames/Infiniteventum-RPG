'use strict';
// Облик оружия: поверх формы вида (js/ui/hand3d.js → weaponLocal) ложится то, что знает сама вещь.
//  • материал (у уникальных: бронза, медь, серебро, кость, обсидиан, звёздный металл, дуб…) — клинок
//    и оковка перекрашиваются в свои ступени, а не просто «тонируются»;
//  • редкость — не свечением, а работой мастера: клеймо, полированный дол, гравировка, позолота,
//    камни в гарде и навершии, надпись по долу;
//  • износ (wr / mw) — зазубрины на кромке, ржавчина и тусклые пятна, растрёпанная обмотка, трещина
//    у сломанного; починка (it.fix — сколько раз чинили) — шов перековки, новое кольцо на рукояти;
//  • чары (it.ench) — руны по клинку цвета стихии и свои следы: окалина у огня, иней у льда…
// Всё размещается пробой расстояния (SDF) по уже построенным частям: где поверхность клинка, где
// кромка, где гарда — поэтому годится для любого вида оружия, а не только для меча.
(function (E) {
  const UI = E.UI, D = E.D;
  const H = UI.HAND_SDF;
  if (!H) return;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sphere = (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
  const ell = (c, r) => { const m = Math.min(r[0], r[1], r[2]); return (x, y, z) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * m; };
  const capsule = (a, b, r) => (x, y, z) => {
    const pa = [x - a[0], y - a[1], z - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2] || 1), 0, 1);
    return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r;
  };
  // детерминированный случай от вещи: один и тот же меч всегда выглядит одинаково
  function rngOf(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- материалы: ступени цвета ----------
  // светлая (клинок) и тёмная (оковка) пара у каждого металла; дерево и кость — своё
  const NEW = {
    iron: [[20, 22, 26], [38, 42, 48], [60, 64, 72], [88, 92, 100], [124, 128, 134], [168, 170, 174], [206, 206, 206]],
    irondark: [[14, 14, 16], [28, 28, 32], [46, 46, 52], [68, 68, 74], [98, 98, 104], [140, 138, 140]],
    bog: [[16, 18, 12], [34, 36, 26], [56, 58, 42], [82, 82, 62], [114, 110, 86], [150, 144, 116]],
    bogdark: [[12, 12, 8], [26, 26, 18], [42, 42, 30], [62, 60, 44], [88, 84, 62], [120, 112, 84]],
    ashsteel: [[24, 20, 20], [46, 40, 38], [74, 66, 62], [108, 98, 92], [148, 138, 130], [192, 184, 176], [232, 226, 220]],
    ashdark: [[16, 12, 12], [32, 26, 26], [52, 44, 42], [76, 66, 62], [106, 94, 88], [146, 134, 126]],
    bronze: [[50, 32, 10], [96, 64, 22], [148, 104, 40], [194, 146, 62], [226, 188, 96], [246, 222, 150], [255, 244, 206]],
    bronzedark: [[30, 16, 6], [60, 34, 12], [96, 58, 24], [132, 86, 38], [168, 120, 60], [204, 164, 100]],
    copper: [[50, 16, 8], [96, 34, 16], [146, 64, 32], [196, 98, 54], [228, 140, 92], [250, 190, 150], [255, 230, 210]],
    copperdark: [[34, 12, 6], [66, 24, 12], [104, 46, 24], [142, 72, 40], [180, 108, 70], [214, 156, 120]],
    silver: [[44, 48, 58], [80, 86, 100], [124, 132, 148], [170, 178, 194], [208, 214, 226], [236, 240, 248], [255, 255, 255]],
    silverdark: [[30, 32, 40], [56, 60, 72], [90, 96, 110], [128, 134, 150], [170, 176, 190], [212, 216, 226]],
    obsidian: [[4, 4, 8], [10, 10, 16], [18, 18, 28], [30, 30, 44], [48, 46, 68], [90, 86, 120], [170, 166, 210]],
    dragon: [[30, 6, 6], [58, 14, 12], [92, 26, 20], [128, 44, 30], [166, 72, 44], [204, 116, 70], [240, 176, 120]],
    saltiron: [[30, 34, 36], [56, 62, 64], [88, 96, 98], [124, 132, 134], [168, 174, 174], [214, 218, 216], [246, 248, 246]],
    horn: [[30, 22, 14], [56, 42, 28], [88, 68, 46], [124, 98, 68], [164, 134, 96], [206, 178, 136]],
    oak: [[30, 20, 12], [52, 36, 22], [78, 56, 34], [106, 78, 50], [138, 106, 70], [172, 140, 98]],
    ashwood: [[60, 46, 30], [100, 80, 54], [140, 116, 82], [178, 152, 112], [210, 188, 146], [236, 220, 184]],
    ebony: [[6, 4, 6], [14, 10, 14], [24, 18, 24], [38, 30, 36], [58, 48, 54], [90, 78, 84]],
    wyrd: [[18, 26, 30], [34, 50, 56], [54, 80, 86], [80, 116, 118], [116, 158, 154], [164, 206, 196]],
    moonm: [[50, 58, 84], [90, 100, 132], [136, 148, 182], [182, 194, 224], [216, 226, 246], [240, 246, 255], [255, 255, 255]],
    coralm: [[60, 18, 14], [110, 36, 28], [166, 66, 52], [208, 104, 86], [236, 150, 130], [252, 200, 184]],
    // износ: ржавчина, тусклые пятна, окалина, иней, руны без свечения
    rustm: [[24, 11, 6], [42, 20, 10], [64, 32, 16], [84, 44, 22], [104, 58, 32], [128, 76, 46]],
    tarnish: [[14, 14, 12], [26, 26, 22], [40, 40, 34], [58, 56, 48], [80, 76, 66], [106, 100, 88]],
    scorch: [[10, 6, 6], [22, 14, 12], [36, 24, 20], [54, 36, 30], [76, 54, 44], [104, 78, 64]],
    frost: [[120, 150, 180], [160, 190, 214], [196, 220, 238], [222, 238, 250], [240, 248, 255], [255, 255, 255]],
    seam: [[10, 10, 14], [22, 22, 28], [38, 38, 46], [58, 58, 68], [84, 84, 96], [118, 118, 130]],
    mark: [[8, 8, 10], [18, 18, 22], [30, 30, 36], [46, 46, 54], [66, 66, 76], [92, 92, 104]],
    polish: [[60, 70, 84], [110, 124, 140], [160, 176, 192], [204, 216, 228], [232, 240, 248], [250, 252, 255], [255, 255, 255]],
    // камни: рубин, сапфир, изумруд, аметист, янтарь — по стихии или по случаю
    ruby: [[60, 6, 14], [120, 14, 28], [180, 30, 46], [226, 72, 86], [255, 160, 170]],
    sapphire: [[8, 16, 70], [18, 36, 130], [40, 70, 190], [90, 130, 240], [180, 210, 255]],
    emerald: [[6, 50, 24], [14, 96, 46], [30, 150, 76], [80, 210, 120], [170, 250, 190]],
    amethyst: [[40, 12, 60], [76, 26, 110], [120, 50, 170], [170, 100, 220], [226, 180, 255]],
    amber: [[70, 30, 4], [130, 64, 8], [190, 110, 20], [236, 160, 50], [255, 214, 130]],
    // руны чар второго-третьего круга — светятся (вид 19)
    runefire: [[120, 30, 8], [200, 70, 20], [250, 130, 40], [255, 190, 100], [255, 236, 190]],
    runeice: [[30, 80, 130], [60, 140, 200], [120, 200, 245], [190, 235, 255], [240, 252, 255]],
    runestorm: [[60, 60, 140], [110, 120, 220], [170, 180, 255], [220, 225, 255], [250, 250, 255]],
    runeholy: [[140, 110, 40], [210, 180, 80], [250, 225, 140], [255, 245, 200], [255, 255, 240]],
    runevoid: [[30, 10, 50], [70, 30, 120], [120, 60, 190], [170, 110, 240], [220, 180, 255]],
    runeacid: [[30, 80, 10], [70, 150, 20], [130, 210, 50], [190, 250, 110], [240, 255, 200]],
  };
  const GLOWING = ['runefire', 'runeice', 'runestorm', 'runeholy', 'runevoid', 'runeacid'];
  const SHINY = ['iron', 'irondark', 'bog', 'bogdark', 'ashsteel', 'ashdark', 'bronze', 'bronzedark', 'copper', 'copperdark', 'silver', 'silverdark', 'obsidian', 'dragon', 'saltiron', 'polish', 'moonm', 'ruby', 'sapphire', 'emerald', 'amethyst', 'amber', 'frost'];
  for (const m of GLOWING) H.EMISSIVE.add(m);
  for (const m of SHINY) H.METAL.add(m);
  const ro0 = H.rampOf;
  H.rampOf = function (mat, L) { return NEW[mat] || ro0(mat, L); };

  // материал вещи → во что перекрасить клинок (steel), оковку (steeldark) и дерево
  const MATS = {
    iron: { b: 'iron', f: 'irondark' },
    bog: { b: 'bog', f: 'bogdark' },
    steel: null,
    ashsteel: { b: 'ashsteel', f: 'ashdark' },
    bronze: { b: 'bronze', f: 'bronzedark', soft: 1 },
    copper: { b: 'copper', f: 'copperdark', soft: 1 },
    silver: { b: 'silver', f: 'silverdark' },
    gold: { b: 'gold', f: 'bronzedark', soft: 1 },
    bone: { b: 'bone', f: 'fang', wood: 'bone', organic: 1 },
    obsidian: { b: 'obsidian', f: 'irondark', glass: 1 },
    glass: { b: 'obsidian', f: 'ashdark', glass: 1 },
    star: { b: 'starsteel', f: 'starsteel' },
    oak: { b: 'oak', f: 'irondark', wood: 'oak', organic: 1 },
    ash_wood: { b: 'ashwood', f: 'irondark', wood: 'ashwood', organic: 1 },
    ebony: { b: 'ebony', f: 'silverdark', wood: 'ebony', organic: 1 },
    wyrdwood: { b: 'wyrd', f: 'bronzedark', wood: 'wyrd', organic: 1 },
    coral: { b: 'coralm', f: 'bronzedark', organic: 1 },
    moonstone: { b: 'moonm', f: 'silverdark' },
    horn: { b: 'horn', f: 'irondark', wood: 'horn', organic: 1 },
    dragonscale: { b: 'dragon', f: 'irondark' },
    whalebone: { b: 'bone', f: 'irondark', wood: 'bone', organic: 1 },
    saltiron: { b: 'saltiron', f: 'irondark' },
  };
  const BRIGHT = new Set(['steel']), DARK = new Set(['steeldark']), WOOD = new Set(['wood', 'wooddark']);
  // у этих — своя, неповторимая модель: материал и редкость на них не накладываются (износ и чары — да)
  const OWN = (b) => /^a_|^heir_|^old_hammer$/.test(b);

  // ---------- что знает вещь: материал, редкость, износ, починка, чары ----------
  // редкость: 0 обычная, 1 добротная, 2 редкая, 3 мастерская (эпическая), 4 легендарная (артефакт)
  function rarityOf(it) {
    if (!it) return 0;
    const b = it.b || '';
    if (OWN(b) && b !== 'old_hammer') return 4;
    let r = 0;
    if (it.uq != null) {
      const base = D.items[b] || {}, m = (D.materials || []).find((x) => x.id === it.mat) || { vm: 1 };
      const t = clamp(Math.round((((it.v || 0) - 20) / Math.max(1, (base.v || 5) * m.vm) - 1) / 0.3), 0, 9);
      r = t < 3 ? 1 : t < 6 ? 2 : 3;
      if (/^(star|dragonscale|moonstone)$/.test(it.mat)) r = Math.min(3, r + 1);
    }
    if (it.ench) r = Math.max(r, clamp(it.ench.lvl | 0, 1, 3));
    return r;
  }
  UI.itemRarity = rarityOf;
  UI.RARITY = [
    { n: 'обычное', w: 'простая', c: '#b8b0a0' }, { n: 'добротное', w: 'добротная', c: '#8ac070' }, { n: 'редкое', w: 'редкая', c: '#70a0e0' },
    { n: 'мастерское', w: 'мастерская', c: '#c088e0' }, { n: 'легендарное', w: 'легендарная', c: '#e8b050' },
  ];
  // состояние: 0 новое, 1 бывалое, 2 потёртое, 3 изношенное, 4 сломанное
  function condOf(it) {
    if (!it || !it.mw || it.mw >= 5000) return 0;
    const k = (it.wr || 0) / it.mw;
    return it.wr <= 0 ? 4 : k < 0.2 ? 3 : k < 0.45 ? 2 : k < 0.72 ? 1 : 0;
  }
  UI.itemCond = condOf;
  UI.COND = ['новое', 'бывалое', 'потёртое', 'изношенное', 'сломанное'];
  const WEAPONY = new Set(['knife', 'dagger', 'sword', 'longsword', 'axe', 'waraxe', 'mace', 'hammer', 'club', 'flail', 'spear', 'trident', 'staff', 'sickle', 'scythe', 'bow', 'crossbow', 'pick', 'shovel', 'sling', 'shield']);

  const io0 = H.itemOpt;
  H.itemOpt = function (kind, it, P) {
    const o = io0(kind, it, P);
    if (!it || !WEAPONY.has(kind) || it._eat) return o;
    const v = { m: OWN(it.b) ? '' : it.mat || '', r: OWN(it.b) ? 0 : rarityOf(it), c: condOf(it), f: Math.min(3, it.fix | 0), e: it.ench ? it.ench.el : '', el: it.ench ? clamp(it.ench.lvl | 0, 1, 3) : 0, bt: it.bent ? 1 : 0, ck: it.crack ? 1 : 0, s: String(it.uq != null ? 'u' + it.uq : it.u || it.b || '') };
    if (v.m || v.r || v.c || v.f || v.e || v.bt || v.ck) { o.arm = v; o.vk = [v.m, v.r, v.c, v.f, v.e, v.el, v.bt, v.ck, v.s].join(','); }
    return o;
  };

  // ---------- пробы по готовым частям ----------
  const uni = (ps) => (x, y, z) => { let d = 1e9; for (const p of ps) { const v = p.f(x, y, z); if (v < d) d = v; } return d; };
  const boxOf = (ps) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of ps) if (p.box) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p.box[i]); b[i + 3] = Math.max(b[i + 3], p.box[i + 3]); } return b; };
  // поверхность со стороны s (+1 к глазу, −1 от глаза) в точке (x, y): идём по z снаружи внутрь
  function faceZ(f, x, y, s, zmax) {
    let z = s * zmax;
    for (let i = 0; i < 80; i++) { const d = f(x, y, z); if (d < 0.004) return d < -0.05 ? null : z; z -= s * Math.max(0.006, d * 0.9); if (s * z < -zmax) return null; }
    return null;
  }
  // кромка на высоте y со стороны s (+x / −x): идём по x от края рамки b к другому её краю при z = 0
  function edgeX(f, y, s, b) {
    let x = s > 0 ? b[3] + 0.3 : b[0] - 0.3;
    const stop = s > 0 ? b[0] - 0.3 : b[3] + 0.3;
    for (let i = 0; i < 120; i++) { const d = f(x, y, 0); if (d < 0.004) return d < -0.05 ? null : x; x -= s * Math.max(0.006, d * 0.9); if (s * (x - stop) < 0) return null; }
    return null;
  }
  // «кожа» на поверхности: та же форма, раздутая на t, но только внутри пятна g — краска, гравировка, ржавчина
  const skin = (f, g, t) => (x, y, z) => Math.max(g(x, y, z), f(x, y, z) - t);
  const shrink = (b, g) => [b[0] - g, b[1] - g, b[2] - g, b[3] + g, b[4] + g, b[5] + g];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2]), Math.min(a[3], b[3]), Math.min(a[4], b[4]), Math.min(a[5], b[5])];

  const wl0 = H.weaponLocal;
  H.weaponLocal = function (kind, b, out, opt) {
    const n0 = out.length;
    wl0(kind, b, out, opt);
    const v = opt && opt.arm;
    if (!v || kind === 'fist') return;
    try { dress(kind, b, out.slice(n0), out, v); } catch (e) { if (window.console) console.warn('armory', b, e); }
  };

  function dress(kind, b, mine, out, v) {
    const R = rngOf(v.s + '|' + kind);
    let id = 400;
    const add = (f, mat, box) => out.push({ f, mat, id: id++, g: 'a' + id, box });
    const M = v.m && MATS[v.m];
    // 1) материал: клинок и оковка в свои ступени, дерево — своей породы
    // 2) что есть что: клинок (плоский металл), прочий металл, рукоять
    const metalM = (m) => H.METAL.has(m) || m === 'bone' || m === 'fang' || m === 'horn' || m === 'oak' || m === 'ashwood' || m === 'ebony' || m === 'wyrd' || m === 'coralm';
    // клинок — плоская пластина: тонкая поперёк (z) и широкая в обе стороны (гарда и навершие сюда не попадают)
    const isBlade = (p) => { if (!p.box || !metalM(p.mat) || H.EMISSIVE.has(p.mat) || p.mat === 'gem') return false; const dx = p.box[3] - p.box[0], dy = p.box[4] - p.box[1], dz = p.box[5] - p.box[2]; return dz < 0.5 && dz <= 0.42 * Math.min(dx, dy) && dx * dy > 0.35; };
    const blades = mine.filter(isBlade);
    // материал: клинок (и топорище-лезвие, и наконечник) — из самого материала, оковка — своя пара, дерево — своей породы
    if (M) for (const p of mine) {
      if (blades.includes(p) && (BRIGHT.has(p.mat) || DARK.has(p.mat))) p.mat = M.b;
      else if (BRIGHT.has(p.mat)) p.mat = M.b;
      else if (DARK.has(p.mat)) p.mat = M.f;
      else if (M.wood && WOOD.has(p.mat)) p.mat = M.wood;
    }
    const grips = mine.filter((p) => p.box && (p.mat === 'wrap' || p.mat === 'strap' || p.mat === 'redcloth') && p.box[1] < 0.5 && p.box[4] > -0.5);
    const fittings = mine.filter((p) => p.box && !blades.includes(p) && (DARK.has(p.mat) || (M && p.mat === M.f) || p.mat === 'gold' || p.mat === 'brass'));
    const organic = M && M.organic;
    const bl = blades.length ? blades.slice().sort((a, c) => (c.box[4] - c.box[1]) * (c.box[3] - c.box[0]) - (a.box[4] - a.box[1]) * (a.box[3] - a.box[0]))[0] : null;
    const bf = bl ? uni(blades) : null, bb = bl ? boxOf(blades) : null;
    if (UI.ARM_DEBUG) UI._armDbg = { blades: blades.map((p) => p.mat + ':' + p.box.map((x) => +x.toFixed(2)).join(',')), grips: grips.length, fit: fittings.length };
    // точки на поверхности клинка: вдоль середины (дол) и у кромок
    const onFace = (x, y, s) => { if (!bf) return null; const z = faceZ(bf, x, y, s, bb[5] + 0.3); return z == null ? null : [x, y, z]; };
    const midX = (y) => { const a = edgeX(bf, y, 1, bb), c = edgeX(bf, y, -1, bb); return a == null || c == null ? null : [(a + c) / 2, (a - c) / 2, a, c]; };
    // полоса по клинку: от y0 до y1 по середине, отступ от кромок
    const spine = (u0, u1) => { const y0 = bb[1] + (bb[4] - bb[1]) * u0, y1 = bb[1] + (bb[4] - bb[1]) * u1; return [y0, y1]; };
    const bladeSkin = (g, gb, mat, t) => { if (!bl) return; const bx = inter(shrink(gb, 0.03), shrink(bb, t + 0.02)); if (bx[0] >= bx[3] || bx[1] >= bx[4]) return; add(skin(bf, g, t), mat, bx); };
    // ---- 3) редкость: работа мастера ----
    const r = v.r;
    if (r >= 1 && bl && !organic) {
      // клеймо мастера у пяты клинка (с обеих сторон) и полированный дол
      const [y0, y1] = spine(0.04, 0.7), m0 = midX(y0 + 0.25);
      if (m0) for (const s of [-1, 1]) {
        const q = onFace(m0[0], y0 + 0.25, s);
        if (q) { const cut = (x, y, z) => Math.max(Math.abs(Math.hypot(x - q[0], y - q[1]) - 0.07) - 0.018, Math.abs(z - q[2]) - 0.05); bladeSkin(cut, [q[0] - 0.1, q[1] - 0.1, q[2] - 0.06, q[0] + 0.1, q[1] + 0.1, q[2] + 0.06], 'mark', 0.016); }
      }
      if (m0 && m0[1] > 0.15) {
        const pts = [];
        for (let i = 0; i <= 6; i++) { const y = y0 + 0.4 + (y1 - y0 - 0.4) * i / 6, m = midX(y); if (m && m[1] > 0.12) pts.push([m[0], y]); }
        for (const s of [-1, 1]) for (let i = 0; i + 1 < pts.length; i++) {
          const a = onFace(pts[i][0], pts[i][1], s), c = onFace(pts[i + 1][0], pts[i + 1][1], s);
          if (!a || !c) continue;
          const g = capsule(a, c, 0.035);
          bladeSkin(g, [Math.min(a[0], c[0]) - 0.05, Math.min(a[1], c[1]) - 0.05, Math.min(a[2], c[2]) - 0.06, Math.max(a[0], c[0]) + 0.05, Math.max(a[1], c[1]) + 0.05, Math.max(a[2], c[2]) + 0.06], 'polish', 0.014);
        }
      }
    }
    if (r >= 1 && grips.length) {
      // проволочные кольца по рукояти: латунь у добротной, серебро у редкой, золото у мастерской
      const gb = boxOf(grips), wm = r >= 3 ? 'gold' : r >= 2 ? 'silver' : 'brass', R0 = (gb[3] - gb[0]) / 2 + 0.012;
      const ys = [gb[1] + (gb[4] - gb[1]) * 0.25, gb[1] + (gb[4] - gb[1]) * 0.75];
      for (const y of ys) add((x, yy, z) => Math.hypot(Math.hypot(x, z) - R0, yy - y) - 0.028, wm, [-R0 - 0.05, y - 0.05, -R0 - 0.05, R0 + 0.05, y + 0.05, R0 + 0.05]);
    }
    if (r >= 2 && bl) {
      // гравировка: вьюн из завитков вдоль клинка, позолоченный (у дерева и кости — резьба)
      const gm = organic ? 'wooddark' : M && M.soft ? 'bronzedark' : r >= 3 ? 'gold' : 'silver';
      const [y0, y1] = spine(0.12, 0.62);
      for (const s of [-1, 1]) {
        let prev = null;
        for (let i = 0; i <= 12; i++) {
          const y = y0 + (y1 - y0) * i / 12, m = midX(y);
          if (!m || m[1] < 0.14) { prev = null; continue; }
          const x = m[0] + Math.sin(i * 1.3 + (s > 0 ? 0 : 1.6)) * m[1] * 0.42, q = onFace(x, y, s);
          if (q && prev) bladeSkin(capsule(prev, q, 0.03), [Math.min(prev[0], q[0]) - 0.04, Math.min(prev[1], q[1]) - 0.04, Math.min(prev[2], q[2]) - 0.05, Math.max(prev[0], q[0]) + 0.04, Math.max(prev[1], q[1]) + 0.04, Math.max(prev[2], q[2]) + 0.05], gm, 0.016);
          // завиток-листок на каждом третьем шаге
          if (q && i % 3 === 1) { const lx = q[0] + (m[0] - q[0] > 0 ? -1 : 1) * 0.08; const lq = onFace(lx, y + 0.06, s); if (lq) bladeSkin(ell(lq, [0.06, 0.035, 0.05]), [lq[0] - 0.08, lq[1] - 0.06, lq[2] - 0.06, lq[0] + 0.08, lq[1] + 0.06, lq[2] + 0.06], gm, 0.016); }
          prev = q;
        }
      }
    }
    if (r >= 3) {
      // мастерская: оковка в позолоте, камни в гарде и навершии в оправе
      for (const p of fittings) if (DARK.has(p.mat) || (M && p.mat === M.f) || p.mat === 'irondark') p.mat = 'gold';
      const gemM = { fire: 'ruby', ice: 'sapphire', storm: 'sapphire', holy: 'amber', void: 'amethyst', dark: 'amethyst', acid: 'emerald' }[v.e] || ['ruby', 'sapphire', 'emerald', 'amethyst', 'amber'][Math.floor(R() * 5)];
      const fit = fittings.length ? uni(fittings) : null, fb = fittings.length ? boxOf(fittings) : null;
      if (fit) {
        const spots = [];
        const gy = bl ? bb[1] - 0.12 : fb[4] - 0.2;
        spots.push([0, gy]);
        if (grips.length) { const gb = boxOf(grips); spots.push([0, gb[1] - 0.3]); }
        for (const [x, y] of spots) for (const s of [1, -1]) {
          const z = faceZ(fit, x, y, s, fb[5] + 0.4);
          if (z == null) continue;
          const c = [x, y, z];
          add((xx, yy, zz) => Math.hypot(Math.hypot(xx - c[0], yy - c[1]) - 0.11, zz - c[2]) - 0.035, 'gold', [c[0] - 0.16, c[1] - 0.16, c[2] - 0.06, c[0] + 0.16, c[1] + 0.16, c[2] + 0.06]);
          add(ell([c[0], c[1], c[2] + s * 0.01], [0.1, 0.1, 0.07]), gemM, [c[0] - 0.12, c[1] - 0.12, c[2] - 0.09, c[0] + 0.12, c[1] + 0.12, c[2] + 0.09]);
        }
      }
    }
    // ---- 4) чары: руны по клинку (по рукояти у дробящего), свои следы стихии ----
    if (v.e) {
      const RM = { fire: 'runefire', ice: 'runeice', storm: 'runestorm', holy: 'runeholy', void: 'runevoid', dark: 'runevoid', acid: 'runeacid' }[v.e] || 'runeholy';
      // первый круг чар — руны выбиты и залиты (не светятся), со второго — горят
      const rm = v.el >= 2 ? RM : { fire: 'copper', ice: 'silver', storm: 'silver', holy: 'gold', void: 'obsidian', dark: 'obsidian', acid: 'bronze' }[v.e] || 'gold';
      const host = bl ? bf : null, hb = bl ? bb : null;
      if (host) {
        const n = 3 + v.el * 2, [y0, y1] = spine(0.18, 0.78);
        for (let i = 0; i < n; i++) {
          const y = y0 + (y1 - y0) * (i + 0.5) / n, m = midX(y);
          if (!m || m[1] < 0.1) continue;
          for (const s of [-1, 1]) {
            const q = onFace(m[0], y, s);
            if (!q) continue;
            // руна: две-три черты в свою сторону (по случаю, но одинаково у одной вещи)
            const k = Math.floor(R() * 4), w = Math.min(0.12, m[1] * 0.5), h = Math.min(0.16, (y1 - y0) / n * 0.42);
            const segs = [[[0, -h], [0, h]], k & 1 ? [[0, h * 0.2], [w, h]] : [[0, -h * 0.4], [-w, h * 0.3]], k & 2 ? [[0, -h * 0.5], [w, -h]] : [[-w * 0.7, -h], [w * 0.7, -h * 0.2]]];
            for (const [a, c] of segs) {
              const pa = onFace(q[0] + a[0], q[1] + a[1], s), pc = onFace(q[0] + c[0], q[1] + c[1], s);
              if (pa && pc) bladeSkin(capsule(pa, pc, 0.026), [Math.min(pa[0], pc[0]) - 0.04, Math.min(pa[1], pc[1]) - 0.04, Math.min(pa[2], pc[2]) - 0.05, Math.max(pa[0], pc[0]) + 0.04, Math.max(pa[1], pc[1]) + 0.04, Math.max(pa[2], pc[2]) + 0.05], rm, 0.013);
            }
          }
        }
        // следы стихии у кромки: окалина у огня, иней у льда, патина у яда
        const trace = { fire: 'scorch', ice: 'frost', acid: 'bronzedark', void: 'obsidian' }[v.e];
        if (trace) for (let i = 0; i < 2 + v.el * 2; i++) {
          const y = hb[1] + (hb[4] - hb[1]) * (0.2 + R() * 0.7), s = R() < 0.5 ? -1 : 1, ex = edgeX(bf, y, s, hb);
          if (ex == null) continue;
          const c = [ex - s * 0.05, y, 0], rr = 0.1 + R() * 0.08;
          bladeSkin(ell(c, [rr, rr * 1.6, 0.4]), [c[0] - rr, c[1] - rr * 1.6, -0.4, c[0] + rr, c[1] + rr * 1.6, 0.4], trace, 0.012);
        }
      } else {
        // нет клинка (булава, молот, посох, лук) — руны кольцами по оковке/древку
        const hostP = fittings.length ? fittings : mine.filter((p) => p.box && WOOD.has(p.mat));
        if (hostP.length) {
          const fb2 = boxOf(hostP), cy = (fb2[1] + fb2[4]) / 2, rr = Math.min(fb2[3] - fb2[0], fb2[5] - fb2[2]) / 2 + 0.02;
          for (let i = 0; i < v.el + 1; i++) { const y = cy + (i - v.el / 2) * 0.25; add((x, yy, z) => Math.hypot(Math.hypot(x, z) - rr, yy - y) - 0.025, rm, [-rr - 0.05, y - 0.05, -rr - 0.05, rr + 0.05, y + 0.05, rr + 0.05]); }
        }
      }
    }
    // ---- 5) починка: шов перековки поперёк клинка, новое кольцо (хомут) на рукояти ----
    if (v.f >= 1 && bl && !organic) {
      const y = bb[1] + (bb[4] - bb[1]) * (0.35 + R() * 0.25), m = midX(y);
      if (m) for (const s of [-1, 1]) {
        const a = onFace(m[2] - 0.02, y - 0.03, s), c = onFace(m[3] + 0.02, y + 0.04, s);
        if (a && c) bladeSkin(capsule(a, c, 0.02), [Math.min(a[0], c[0]) - 0.04, Math.min(a[1], c[1]) - 0.04, Math.min(a[2], c[2]) - 0.05, Math.max(a[0], c[0]) + 0.04, Math.max(a[1], c[1]) + 0.04, Math.max(a[2], c[2]) + 0.05], 'seam', 0.012);
      }
    }
    if (v.f >= 2 && grips.length) {
      const gb = boxOf(grips), R0 = (gb[3] - gb[0]) / 2 + 0.03, y = gb[1] + (gb[4] - gb[1]) * 0.5;
      add((x, yy, z) => Math.max(Math.hypot(x, z) - R0, Math.abs(yy - y) - 0.07), 'irondark', [-R0, y - 0.08, -R0, R0, y + 0.08, R0]);
      for (const s of [-1, 1]) add(sphere([0, y, s * R0], 0.04), 'brass', null);
    }
    if (v.f >= 3) for (const p of grips) if (p.mat === 'wrap') p.mat = 'hemp';
    // ---- 6) износ: зазубрины на кромке, ржавчина и тусклые пятна, обмотка истёрта ----
    const c = v.c;
    if ((c >= 1 || v.ck) && bl) {
      const nick = [0, 2, 4, 7, 10][c];
      const cuts = [];
      for (let i = 0; i < nick; i++) {
        const y = bb[1] + (bb[4] - bb[1]) * (0.15 + R() * 0.78), s = R() < 0.5 ? -1 : 1;
        const ex = edgeX(bf, y, s, bb);
        if (ex == null) continue;
        const rr = [0, 0.05, 0.07, 0.09, 0.11][Math.min(4, c)] + R() * 0.05;
        cuts.push(sphere([ex + s * rr * 0.45, y, 0], rr));
      }
      // сломанное (или треснувшее от удара — it.crack): трещина от кромки вглубь клинка
      if (c >= 4 || v.ck) {
        const y = bb[1] + (bb[4] - bb[1]) * 0.55, ex = edgeX(bf, y, 1, bb);
        if (ex != null) { const m = midX(y); cuts.push(capsule([ex + 0.05, y, 0], [m ? m[0] - m[1] * 0.2 : ex - 0.3, y + 0.25, 0], 0.03)); }
      }
      if (cuts.length) for (const p of blades) {
        const f0 = p.f;
        p.f = (x, y, z) => { let d = f0(x, y, z); for (const g of cuts) { const k = -g(x, y, z); if (k > d) d = k; } return d; };
      }
    }
    if (c >= 1 && bl) {
      // пятна: у металла — ржавчина (у бронзы и меди — тусклая патина), у дерева и кости — грязь
      const soft = M && M.soft, stain = organic ? 'tarnish' : soft ? 'bronzedark' : v.m === 'silver' ? 'tarnish' : 'rustm';
      const n = [0, 2, 4, 7, 10][c];
      for (let i = 0; i < n; i++) {
        const y = bb[1] + (bb[4] - bb[1]) * (0.08 + R() * 0.86), m = midX(y);
        if (!m) continue;
        const s = R() < 0.5 ? -1 : 1, x = m[0] + (R() * 2 - 1) * m[1] * 0.8, q = onFace(x, y, s);
        if (!q) continue;
        const rx = 0.06 + R() * (0.05 + c * 0.03), ry = rx * (0.7 + R() * 0.9);
        bladeSkin(ell(q, [rx, ry, 0.08]), [q[0] - rx, q[1] - ry, q[2] - 0.09, q[0] + rx, q[1] + ry, q[2] + 0.09], stain, 0.011);
        // у сильно изношенного рядом с ржавчиной — мелкие точки-раковины
        if (c >= 3 && !organic) for (let k = 0; k < 2; k++) { const qq = onFace(x + (R() - 0.5) * 0.3, y + (R() - 0.5) * 0.3, s); if (qq) bladeSkin(sphere(qq, 0.03), [qq[0] - 0.04, qq[1] - 0.04, qq[2] - 0.05, qq[0] + 0.04, qq[1] + 0.04, qq[2] + 0.05], 'rustm', 0.012); }
      }
    }
    // погнутое (it.bent — согнул о камень или руками): клинок уходит дугой в сторону от середины
    if (v.bt && bl) {
      const y0 = bb[1], L = Math.max(0.5, bb[4] - bb[1]), k = 0.55;
      const bend = (f) => (x, y, z) => { const u = clamp((y - y0) / L, 0, 1); return f(x - k * u * u, y, z); };
      const moved = out.filter((p) => p.box && (blades.includes(p) || (String(p.g).charAt(0) === 'a' && p.box[1] >= y0 - 0.05)));
      for (const p of moved) { p.f = bend(p.f); p.box = [p.box[0], p.box[1], p.box[2], p.box[3] + k + 0.05, p.box[4], p.box[5]]; }
    }
    if (c >= 2) for (const p of grips) if (p.mat === 'wrap' || p.mat === 'redcloth') p.mat = 'rag';
    if (c >= 3 && !bl) {
      // без клинка: пятна ржавчины на оковке/навершии
      const fp = fittings.length ? fittings : mine.filter((p) => p.box && H.METAL.has(p.mat));
      if (fp.length) {
        const ff = uni(fp), fb = boxOf(fp);
        for (let i = 0; i < 6; i++) {
          const x = fb[0] + (fb[3] - fb[0]) * R(), y = fb[1] + (fb[4] - fb[1]) * R(), s = R() < 0.5 ? -1 : 1, z = faceZ(ff, x, y, s, fb[5] + 0.4);
          if (z == null) continue;
          const q = [x, y, z], rr = 0.08 + R() * 0.08;
          add(skin(ff, sphere(q, rr), 0.011), 'rustm', inter([q[0] - rr, q[1] - rr, q[2] - rr, q[0] + rr, q[1] + rr, q[2] + rr], shrink(fb, 0.03)));
        }
      }
    }
  }

  // ---------- в руке: у зачарованного — редкие искры своей стихии (не перегружая) ----------
  const EFX = { fire: { m: 'rise', c: [2.0, 0.8, 0.25] }, ice: { m: 'fall', c: [0.8, 1.5, 2.0] }, storm: { m: 'twinkle', c: [1.3, 1.4, 2.0] }, holy: { m: 'twinkle', c: [2.0, 1.8, 1.0] }, void: { m: 'swirl', c: [0.7, 0.3, 1.3] }, dark: { m: 'swirl', c: [0.7, 0.3, 1.3] }, acid: { m: 'fall', c: [0.8, 1.8, 0.4] } };
  H.ITEM_FX.$ench = function (it, kind) {
    const e = it && it.ench && EFX[it.ench.el];
    if (!e) return null;
    const lv = clamp(it.ench.lvl | 0, 1, 3), top = H.tipOf(kind, it.b);
    return { m: e.m, c: e.c, n: 1 + lv * 2, y0: top * 0.35, y1: top * 0.9, r: 0.35, s: 0.7 + lv * 0.1, lt: lv >= 2 ? [e.c[0] / 2, e.c[1] / 2, e.c[2] / 2, 0.15 * lv] : null };
  };

  // ---------- починка помнится: сколько раз чинили (виден шов, новое кольцо, обмотка из пеньки) ----------
  UI.markRepaired = function (it) { if (it && it.mw) it.fix = Math.min(9, (it.fix | 0) + 1); };
})(window.EOF);

// ============================================================
// Движения с оружием: достать (с пояса — вниз-влево к бедру, из-за спины — через правое плечо),
// убрать туда же, осмотреть (поднести к глазам и повернуть, показав обе стороны клинка).
// Вызывается из js/ui/hand_gl.js каждый кадр; возвращает, что рисовать и как сдвинуть позу.
// ============================================================
(function (E) {
  const UI = E.UI, H = UI.HAND_SDF;
  if (!H) return;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const BLADED = new Set(['knife', 'dagger', 'sword', 'longsword', 'axe', 'waraxe', 'mace', 'hammer', 'club', 'flail', 'spear', 'trident', 'staff', 'sickle', 'scythe', 'bow', 'crossbow', 'pick', 'shovel', 'sling', 'shield', 'wand', 'rod']);
  const isW = (it) => !!it && !it._eat && BLADED.has(H.weaponKind(it));
  const placeOf = (it) => (E.Belt && E.Belt.placeFor ? E.Belt.placeFor(it) : 'belt');
  const SHEATHE = 280, DRAW = 460, INSPECT = 3600;
  const st = { cur: undefined, prev: null, t: 0, ins: 0 };
  // поза в доле k (0 — в ножнах/за спиной, 1 — в руке): смещение, поворот руки и кисти
  function off(it, k, base) {
    const back = placeOf(it) === 'back', u = 1 - k;
    // лёгкий «дожим» в конце доставания: клинок чуть проходит и возвращается
    const os = k > 0.7 ? Math.sin((k - 0.7) / 0.3 * Math.PI) * 0.06 : 0;
    const d = back ? [0.05 * u, 0.34 * u, 0.06 * u] : [-0.27 * u, -0.36 * u, 0.05 * u];
    return Object.assign({}, base, {
      d: [base.d[0] + d[0], base.d[1] + d[1] - os * 0.05, base.d[2] + d[2]],
      roll: (base.roll || 0) + (back ? -0.95 : 1.25) * u,
      wrist: (base.wrist || 0) + (back ? 0.85 : -0.55) * u + os,
    });
  }
  UI.weaponBeat = function (now, hand, sdy) {
    if (st.cur === undefined) st.cur = hand || null;
    if (hand !== st.cur) {
      // сменилась вещь: убрать прежнее оружие (если было), потом достать новое
      st.prev = isW(st.cur) && now - st.t > SHEATHE ? st.cur : null;
      st.cur = hand || null; st.t = now; st.ins = 0;
      if (UI.sfx) { if (st.prev) UI.sfx('sheathe', st.prev); }
      st.drew = false;
    }
    if (UI.BEAT_FREEZE != null) now = st.t + UI.BEAT_FREEZE; // проверка: застывший кадр доставания
    const dt = now - st.t;
    const unDrop = (b) => Object.assign({}, b, { d: [b.d[0], b.d[1] + (sdy || 0), b.d[2]] });
    const t0 = st.prev ? SHEATHE : 0;
    if (st.prev && dt < SHEATHE) { const k = 1 - sm(dt / SHEATHE); return { it: st.prev, o: (b) => off(st.prev, k, unDrop(b)) }; }
    if (isW(hand) && dt - t0 < DRAW) {
      if (!st.drew && UI.sfx) { st.drew = true; UI.sfx('draw', hand); }
      const k = 1 - Math.pow(1 - clamp((dt - t0) / DRAW, 0, 1), 3);
      return { it: hand, o: (b) => off(hand, k, unDrop(b)) };
    }
    if (UI.INSPECT_U != null && hand) st.ins = now - UI.INSPECT_U * INSPECT; // проверка: застывший кадр осмотра
    if (st.ins && hand && now - st.ins < INSPECT) {
      const u = (now - st.ins) / INSPECT, env = sm(u / 0.14) * (1 - sm((u - 0.86) / 0.14));
      // поднести к глазам, повернуть одной стороной, потом другой; кисть держит клинок стоймя
      // сначала одна сторона, потом кисть медленно переворачивает вещь другой стороной и возвращает
      const spin = Math.PI * (sm((u - 0.3) / 0.3) - sm((u - 0.72) / 0.14)) * 0.92, tip = Math.sin(u * Math.PI * 3) * 0.05;
      return { it: hand, o: (b) => Object.assign({}, b, { d: [b.d[0] - 0.15 * env, b.d[1] + 0.05 * env, b.d[2] + 0.03 * env], spin: spin * env, roll: (b.roll || 0) + (0.12 + tip) * env }) };
    }
    if (st.ins && now - st.ins >= INSPECT) st.ins = 0;
    return null;
  };
  // Y — осмотреть то, что в руке: как сделано, в каком состоянии
  UI.inspectHand = function () {
    const P = E.G.P, it = P && P.eq.hand;
    if (!it) { E.Gm.msg('В руке ничего нет.'); return; }
    st.ins = performance.now();
    UI.animUntil = Math.max(UI.animUntil || 0, st.ins + INSPECT + 50);
    if (UI.sfx) UI.sfx('inspect', it);
    const r = UI.itemRarity ? UI.itemRarity(it) : 0, c = UI.itemCond ? UI.itemCond(it) : 0, D = E.D;
    const bits = [];
    const mat = it.mat && (D.materials || []).find((m) => m.id === it.mat);
    if (mat) bits.push('из ' + mat.gen);
    if (isW(it)) {
      bits.push(['простая работа', 'добротная работа: клеймо мастера, полированный дол', 'редкая работа: гравировка по клинку', 'работа мастера: позолота и камни', 'вещь, каких больше нет'][r]);
      if (it.mw && it.mw < 5000) bits.push(['как новое', 'бывалое: пара зазубрин', 'потёртое: зазубрины и ржавые пятна', 'изношенное: кромка в щербинах, ржавчина', 'сломанное: трещина через клинок'][c]);
      if (it.fix) bits.push(it.fix === 1 ? 'один раз перековано' : 'чинили ' + it.fix + ' раза — видны швы');
      if (it.bent) bits.push('погнуто');
      if (it.crack) bits.push('треснуло');
      if (it.ench) bits.push('по клинку руны ' + (it.ench.n || it.ench.el) + (it.ench.lvl >= 2 ? ' — тлеют' : ''));
    }
    E.Gm.msg('Ты осматриваешь ' + (E.Items.name(it) || '').toLowerCase() + ': ' + bits.join(', ') + '.', (UI.RARITY && UI.RARITY[r] || {}).c);
  };
})(window.EOF);

// ============================================================
// Еда: несвежая и замёрзшая — на самой модели (свежая, жареная, варёная, подгоревшая, надкушенная —
// уже свои формы и цвета в js/ui/food3d.js).
//  • несвежая (срок perish вышел — то же правило, что «понюхать» и «(несвежее)» в имени): цвета тускнеют
//    и уходят в серо-оливковое, по поверхности — пятна плесени (белёсый пушок и тёмные точки);
//  • замёрзшая (несёшь на сильном морозе снаружи): цвета светлеют и синеют, сверху — корка инея.
// ============================================================
(function (E) {
  const UI = E.UI, D = E.D, G = E.G, H = UI.HAND_SDF;
  if (!H) return;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sphere = (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
  // 0 — как есть, 1 — несвежее, 2 — замёрзло
  UI.foodState = function (it) {
    if (!it) return 0;
    const b = D.items[it.b] || {};
    if (b.t !== 'food' && it.b !== 'dish') return 0;
    if (b.spoilt || /moldy|rotten/.test(it.b) || (b.perish && it.t0 && G.S && G.S.time - it.t0 > b.perish * 1440)) return 1;
    const m = G.map;
    if (m && m.outdoor && E.Gm.coldLevel && E.Gm.coldLevel() >= 3 && !(b.drink || it.drink)) return 2;
    return 0;
  };
  const FOODK = new Set(['food', 'drink', 'bowl']);
  const io0 = H.itemOpt;
  H.itemOpt = function (kind, it, P) {
    const o = io0(kind, it, P);
    if (!FOODK.has(kind) || !it) return o;
    const fs = it._fs != null ? it._fs : UI.foodState(it);
    if (fs) { o.fs = fs; o.vk = 'f' + fs; o.fk = (o.fk || '') + '~' + fs; }
    return o;
  };
  const hx = (h) => { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const toHex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  function recolor(mat, fs) {
    const m = /^c:#([0-9a-f]{6})(\/.*)?$/i.exec(mat || '');
    if (!m) return mat;
    let [r, g, b] = hx(m[1]);
    const l = (r + g + b) / 3;
    if (fs === 1) { r = (r * 0.55 + l * 0.45) * 0.8 + 8; g = (g * 0.55 + l * 0.45) * 0.82 + 12; b = (b * 0.55 + l * 0.45) * 0.7; }
    else { r = r * 0.7 + 60; g = g * 0.72 + 66; b = b * 0.7 + 84; }
    return 'c:' + toHex([r, g, b]) + (fs === 2 && m[2] ? m[2].replace(/[lwcp]$/, 'g') : m[2] || '');
  }
  // точка на поверхности: из точки снаружи по лучу к середине
  function surfAt(f, c, dir, R) {
    let t = R;
    for (let i = 0; i < 90; i++) { const p = [c[0] + dir[0] * t, c[1] + dir[1] * t, c[2] + dir[2] * t], d = f(p[0], p[1], p[2]); if (d < 0.004) return d < -0.06 ? null : p; t -= Math.max(0.005, d * 0.9); if (t < 0) return null; }
    return null;
  }
  const wl0 = H.weaponLocal;
  H.weaponLocal = function (kind, b, out, opt) {
    const n0 = out.length;
    wl0(kind, b, out, opt);
    const fs = opt && opt.fs;
    if (!fs || !FOODK.has(kind)) return;
    try {
      const mine = out.slice(n0);
      // посуду (глина, дерево, металл) не трогаем — только то, что едят
      const edible = mine.filter((p) => p.box && !p.keep && /^c:#/.test(p.mat) && !/\/e$/.test(p.mat));
      for (const p of edible) p.mat = recolor(p.mat, fs);
      if (!edible.length) return;
      // пятна — по внешней поверхности всего съедобного (у яйца — по белку, а не по желтку внутри)
      const bx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (const p of edible) for (let i = 0; i < 3; i++) { bx[i] = Math.min(bx[i], p.box[i]); bx[i + 3] = Math.max(bx[i + 3], p.box[i + 3]); }
      const c = [(bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2], R = Math.hypot(bx[3] - bx[0], bx[4] - bx[1], bx[5] - bx[2]) / 2 + 0.2;
      const fs0 = edible.map((p) => p.f), f = (x, y, z) => { let d = 1e9; for (const g of fs0) { const v = g(x, y, z); if (v < d) d = v; } return d; };
      let h = 2166136261; for (const ch of String(b) + fs) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
      const rnd = () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      let id = 600;
      const n = 12;
      for (let i = 0; i < n; i++) {
        // плесень — где угодно; иней — больше сверху и к глазу
        const a = rnd() * Math.PI * 2, e = fs === 2 ? 0.2 + rnd() * 1.2 : (rnd() * 2 - 1) * 1.2;
        const dir = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)];
        const q = surfAt(f, c, dir, R);
        if (!q) continue;
        const rr = (fs === 1 ? 0.09 : 0.1) + rnd() * (fs === 1 ? 0.11 : 0.08);
        const mat = fs === 1 ? ['c:#6f8a5e/c', 'c:#c4c8a8/c', 'c:#2a3420/c'][i % 3] : 'frost';
        // пятно — тонкая «кожа» поверх: та же форма, чуть раздутая, только в круге
        const g = sphere(q, rr), t = fs === 1 && i % 3 !== 2 ? 0.02 : 0.012;
        out.push({ f: (x, y, z) => Math.max(g(x, y, z), f(x, y, z) - t), mat, id: id++, g: 'fs' + id, box: [q[0] - rr - 0.03, q[1] - rr - 0.03, q[2] - rr - 0.03, q[0] + rr + 0.03, q[1] + rr + 0.03, q[2] + rr + 0.03] });
      }
    } catch (e) { if (window.console) console.warn('foodstate', b, e); }
  };
})(window.EOF);
