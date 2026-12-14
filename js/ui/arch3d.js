'use strict';
// Дома народов. У людей — привычные двускатные крыши; у остальных — своё:
// эльфы живут под листовыми крышами с загнутыми краями, тёмные эльфы — под шпилями с башенками,
// гномы — под плоскими каменными террасами с зубцами, орки и кентавры — в шатрах из шкур,
// полурослики, мышиный и заячий народ — под травяными холмами, ящеры и народ-птицы — под высокими
// тростниковыми конусами, феи — под шляпками грибов, народ моря — под перламутровыми куполами,
// кицунэ — под изогнутыми нефритовыми крышами с бумажными фонарями…
// Здесь же — убранство: фонари у дверей, жаровни, лозы, клыки над входом, флажки, тотемы, руны.
(function (E) {
  const UI = E.UI, U = E.U, Gfx = E.Gfx;
  const A = UI.ARCH = {};
  A.MATWALL = { plaster: ['plaster', ':p'], lacq: ['lacq', ':r'], hide: ['hide', ':h'], reed: ['reedwall', ':e'], darkstone: ['darkstone', ':k'], adobe: ['adobe', ':a'], livewood: ['livewood', ':w'], coral: ['coralwall', ':c'], giant: ['giantstone', ':g'], marble: ['marble', ':m'], ember: ['emberstone', ':x'], birch: ['birch', ':y'] };
  A.ROOFTEX = { turf: 'roof_turf', hide: 'roof_hide', reed: 'roof_reed', leaf: 'roof_leaf', shroom: 'roof_shroom', shell: 'roof_shell', scale: 'roof_scale', jade: 'roof_jade', dark: 'roof_dark', rose: 'roof_rose', felt: 'roof_felt', patch: 'roof_patch', birch: 'roof_birch' };
  // народ → несколько видов дома (какой — решает место дома)
  const R = {
    elf: [
      { mat: 'livewood', roof: 'leaf', shape: 'curve', pitch: 0.78, deco: ['vines', 'lamp:#9ad8ff', 'finial:#d8e8a0'] },
      { mat: 'plaster', roof: 'leaf', shape: 'curve', pitch: 0.95, tall: 1, deco: ['vines', 'lamp:#9ad8ff', 'posts:livewood'] },
      { mat: 'livewood', roof: 'leaf', shape: 'cone', pitch: 1.25, deco: ['vines', 'lamp:#bfe8ff', 'finial:#d8e8a0'] },
    ],
    darkelf: [
      { mat: 'darkstone', roof: 'dark', shape: 'spire', pitch: 1.35, deco: ['turrets', 'runes:#b060ff', 'finial:#9a7ad0'] },
      { mat: 'darkstone', roof: 'dark', shape: 'curve', pitch: 0.95, deco: ['runes:#b060ff', 'lamp:#a050f0'] },
    ],
    dwarf: [
      { mat: 'field', roof: 'slate', shape: 'flat', deco: ['chimney', 'runes:#ffb040', 'brazier'] },
      { mat: 'stone', roof: 'slate', shape: 'flat', deco: ['chimney', 'runes:#ffb040', 'lamp:#ffc070'] },
    ],
    orc: [
      { mat: 'hide', roof: 'hide', shape: 'tent', pitch: 1.05, deco: ['tusks', 'stakes', 'banner:#8a1a14'] },
      { mat: 'log', roof: 'hide', shape: 'hip', pitch: 0.62, deco: ['tusks', 'stakes', 'brazier'] },
    ],
    goblin: [
      { mat: 'daub', roof: 'patch', shape: 'shed', pitch: 0.5, deco: ['pipe', 'lamp:#90ff60', 'awning:#6a7a2a'] },
      { mat: 'log', roof: 'patch', shape: 'shed', pitch: 0.42, deco: ['pipe', 'stakes', 'lamp:#90ff60'] },
    ],
    halfling: [
      { mat: 'plaster', roof: 'turf', shape: 'dome', pitch: 0.62, deco: ['flowers', 'chimney', 'lamp:#ffd080'] },
      { mat: 'daub', roof: 'turf', shape: 'dome', pitch: 0.55, deco: ['flowers', 'chimney'] },
    ],
    mousefolk: [
      { mat: 'daub', roof: 'turf', shape: 'dome', pitch: 0.7, deco: ['flowers', 'chimney'] },
      { mat: 'log', roof: 'thatch', shape: 'cone', pitch: 0.95, deco: ['flowers', 'lamp:#ffd080'] },
    ],
    bunny: [
      { mat: 'plaster', roof: 'turf', shape: 'dome', pitch: 0.66, deco: ['flowers', 'lamp:#ffd8a0', 'pennants'] },
      { mat: 'birch', roof: 'thatch', shape: 'dome', pitch: 0.75, deco: ['flowers', 'chimney'] },
    ],
    lizard: [
      { mat: 'reed', roof: 'reed', shape: 'cone', pitch: 1.3, deco: ['totems', 'reeds'] },
      { mat: 'reed', roof: 'reed', shape: 'hip', pitch: 0.95, deco: ['totems', 'reeds', 'brazier'] },
    ],
    catfolk: [
      { mat: 'adobe', roof: 'felt', shape: 'tent', pitch: 0.8, deco: ['awning:#b03a2a', 'pennants', 'lamp:#ffb060'] },
      { mat: 'adobe', roof: 'felt', shape: 'dome', pitch: 0.62, deco: ['awning:#2a5a8a', 'pennants', 'finial:#e0c060'] },
    ],
    tiefling: [
      { mat: 'ember', roof: 'tiles', shape: 'curve', pitch: 0.72, deco: ['brazier', 'finial:#e0a040', 'runes:#ff5030'] },
      { mat: 'stone', roof: 'tiles', shape: 'hip', pitch: 0.7, deco: ['brazier', 'banner:#6a1020'] },
    ],
    giant: [
      { mat: 'giant', roof: 'shingle', shape: 'gable', pitch: 0.72, tall: 1, deco: ['posts:log', 'chimney'] },
      { mat: 'giant', roof: 'turf', shape: 'hip', pitch: 0.6, tall: 1, deco: ['posts:log', 'brazier'] },
    ],
    taur: [
      { mat: 'hide', roof: 'felt', shape: 'tent', pitch: 1.15, deco: ['poles', 'pennants', 'banner:#2a4a8a'] },
      { mat: 'log', roof: 'hide', shape: 'tent', pitch: 0.95, deco: ['poles', 'brazier'] },
    ],
    femboy: [
      { mat: 'plaster', roof: 'rose', shape: 'gable', pitch: 0.6, deco: ['flowers', 'lamp:#ffc0e0'] },
      { mat: 'timber', roof: 'tiles', shape: 'curve', pitch: 0.6, deco: ['flowers', 'pennants'] },
    ],
    fae: [
      { mat: 'plaster', roof: 'shroom', shape: 'mushroom', pitch: 0.6, deco: ['glowcaps'] },
      { mat: 'livewood', roof: 'shroom', shape: 'mushroom', pitch: 0.7, deco: ['glowcaps', 'vines'] },
    ],
    merfolk: [
      { mat: 'coral', roof: 'shell', shape: 'dome', pitch: 0.62, deco: ['pearl', 'lamp:#80f0f0'] },
      { mat: 'coral', roof: 'shell', shape: 'curve', pitch: 0.8, deco: ['pearl', 'lamp:#80f0f0', 'reeds'] },
    ],
    vampire: [
      { mat: 'darkstone', roof: 'dark', shape: 'spire', pitch: 1.5, tall: 1, deco: ['turrets', 'finial:#c0c0c8', 'lamp:#ff3040'] },
      { mat: 'stone', roof: 'dark', shape: 'spire', pitch: 1.25, deco: ['finial:#c0c0c8', 'lamp:#ff3040'] },
    ],
    wolfkin: [
      { mat: 'log', roof: 'birch', shape: 'hip', pitch: 0.78, deco: ['antlers', 'hides', 'brazier'] },
      { mat: 'birch', roof: 'moss', shape: 'gable', pitch: 0.85, deco: ['antlers', 'hides'] },
    ],
    kitsune: [
      { mat: 'lacq', roof: 'jade', shape: 'curve', pitch: 0.66, deco: ['paper', 'posts:red'] },
      { mat: 'lacq', roof: 'jade', shape: 'curve', pitch: 0.8, tall: 1, deco: ['paper', 'posts:red', 'finial:#e0c060'] },
    ],
    dragonborn: [
      { mat: 'ember', roof: 'scale', shape: 'hip', pitch: 0.82, deco: ['horns', 'brazier'] },
      { mat: 'ember', roof: 'scale', shape: 'curve', pitch: 0.85, deco: ['horns', 'runes:#ff8030'] },
    ],
    dryad: [
      { mat: 'livewood', roof: 'leaf', shape: 'dome', pitch: 0.8, deco: ['vines', 'glowcaps'] },
      { mat: 'livewood', roof: 'leaf', shape: 'curve', pitch: 0.9, deco: ['vines', 'flowers'] },
    ],
    satyr: [
      { mat: 'timber', roof: 'thatch', shape: 'gable', pitch: 0.7, deco: ['vines', 'flowers', 'lamp:#ffc070'] },
      { mat: 'daub', roof: 'thatch', shape: 'cone', pitch: 0.95, deco: ['vines', 'pennants'] },
    ],
    birdfolk: [
      { mat: 'birch', roof: 'reed', shape: 'cone', pitch: 1.6, deco: ['feathers', 'perch'] },
      { mat: 'plaster', roof: 'thatch', shape: 'cone', pitch: 1.4, deco: ['feathers', 'pennants'] },
    ],
    succubus: [
      { mat: 'marble', roof: 'rose', shape: 'spire', pitch: 1.2, deco: ['turrets', 'lamp:#ff70c0', 'finial:#f0c870'] },
      { mat: 'marble', roof: 'rose', shape: 'dome', pitch: 0.7, deco: ['lamp:#ff70c0', 'finial:#f0c870', 'flowers'] },
    ],
  };
  A.RACES = R;
  const KEEP = new Set(['temple', 'chapel', 'palace', 'crypt', 'guard', 'barn']);
  // какой дом у этого народа: по месту дома — всегда один и тот же
  A.pick = function (race, bd) {
    const L = R[race];
    if (!L || !bd || KEEP.has(bd.type)) return null;
    const r = bd.rect, h = (U.hash(r.x * 7 + 3, r.y * 13 + 5, 4111) >>> 0);
    const v = L[h % L.length];
    const out = Object.assign({}, v);
    // у знати — повыше; лачуги — пониже и проще
    if (bd.dist === 'rich' && !['dome', 'mushroom', 'tent'].includes(v.shape)) out.tall = 1;
    if (bd.dist === 'poor') out.tall = 0;
    // торговые и ремесленные дома — без тесных куполов: им нужна высота
    if (bd.type !== 'home' && bd.type !== 'manor' && (v.shape === 'mushroom')) out.shape = 'dome';
    return out;
  };

  // ============================================================
  // Геометрия
  // ============================================================
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const hexc = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  // поверхность по сетке точек: сглаженные нормали, наружу от середины
  function surf(M, G, nu, nv, tex, kind, o) {
    const P3 = Gfx.P3, at = (i, j) => G[j * (nu + 1) + i], cl = o.closed;
    const N = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = at(i, j);
      const i0 = cl ? (i - 1 + nu) % nu : Math.max(0, i - 1), i1 = cl ? (i + 1) % nu : Math.min(nu, i + 1);
      const j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1);
      let du = sub(at(i1, j), at(i0, j)), dv = sub(at(i, j1), at(i, j0));
      if (Math.hypot(...du) < 1e-5) du = sub(at(i1, j0), at(i0, j0));
      let n = nrm(crs(du, dv));
      const c = o.center ? sub(p, o.center) : [0, 1, 0];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
      if (!(Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) > 0.1)) n = [0, 1, 0];
      N.push(n);
    }
    const NN = (i, j) => N[j * (nu + 1) + i];
    // развёртка: вдоль — по длине нижнего ряда, поперёк — по длине ската
    const ul = [0]; for (let i = 1; i <= nu; i++) ul.push(ul[i - 1] + Math.hypot(...sub(at(i, 0), at(i - 1, 0))));
    const vl = [0]; for (let j = 1; j <= nv; j++) vl.push(vl[j - 1] + Math.hypot(...sub(at(0, j), at(0, j - 1))));
    const us = o.uScale || 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const p = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
      if (Math.hypot(...sub(p[0], p[1])) < 1e-5 && Math.hypot(...sub(p[2], p[3])) < 1e-5) continue;
      const k = 1 - (vl[j] / (vl[nv] || 1)) * (o.shrinkU || 0), k1 = 1 - (vl[j + 1] / (vl[nv] || 1)) * (o.shrinkU || 0);
      P3.quadN(M, p, [[ul[i] * us * k1, -vl[j + 1]], [ul[i + 1] * us * k1, -vl[j + 1]], [ul[i + 1] * us * k, -vl[j]], [ul[i] * us * k, -vl[j]]], tex, [NN(i, j + 1), NN(i + 1, j + 1), NN(i + 1, j), NN(i, j)], o.sky == null ? 1 : o.sky, kind, o.tint || null);
    }
    return N;
  }
  // ---- кровля как настоящая конструкция, а не плоскость ----
  // Скат имеет толщину: сверху — покрытие, снизу — подшивка досками (её видно из-под свеса),
  // по открытым краям — лобовые доски, чуть ниже подшивки. Без этого снизу была видна та же черепица,
  // освещённая как будто сверху, а край ската был бесконечно тонким.
  const TRIM = {
    // подшивка, лобовая доска, их оттенок; накладка на конёк: текстура, оттенок, толщина
    def: { sof: 'ceiling_wood', fas: 'planks', ft: [0.78, 0.7, 0.62], cap: null, ct: [0.72, 0.72, 0.72], cr: 0.075 },
    thatch: { fas: 'planks', ft: [0.7, 0.62, 0.52], ct: [0.82, 0.78, 0.7], cr: 0.12 },
    reed: { fas: 'planks', ft: [0.8, 0.74, 0.6], ct: [0.85, 0.8, 0.7], cr: 0.12 },
    turf: { ct: [0.8, 0.9, 0.8], cr: 0.1 },
    moss: { ct: [0.75, 0.85, 0.75], cr: 0.09 },
    jade: { fas: 'plaster', ft: [0.62, 0.16, 0.12], ct: [0.85, 1, 0.9], cr: 0.09 },
    dark: { sof: '$w', fas: '$w', ft: [0.7, 0.7, 0.75], ct: [0.6, 0.6, 0.66] },
    scale: { sof: '$w', fas: '$w', ft: [0.8, 0.7, 0.66] },
    shell: { sof: '$w', fas: '$w', ft: [0.95, 0.95, 0.98], ct: [1, 1, 1] },
    rose: { ft: [0.85, 0.7, 0.66] },
    leaf: { sof: 'ceiling_wood', fas: 'livewood', ft: [0.9, 0.9, 0.9], ct: [0.8, 0.9, 0.8], cr: 0.09 },
    hide: { fas: 'log', ft: [0.75, 0.7, 0.62], cr: 0.09 },
    felt: { fas: 'log', ft: [0.75, 0.7, 0.62] },
    patch: { ft: [0.7, 0.66, 0.6] },
  };
  A.trimOf = (style, wtex) => { const t = Object.assign({}, TRIM.def, TRIM[style] || {}); if (t.sof === '$w') t.sof = wtex; if (t.fas === '$w') t.fas = wtex; return t; };
  // нижняя сторона и торцы ската по сетке G (как у surf). edges: какие края открыты — 'j0','j1','i0','i1'
  function slab(M, G, nu, nv, tex, kind, o) {
    const N = surf(M, G, nu, nv, tex, kind, o), T = o.trim, th = o.thick || 0.085, drop = th + (o.fasDrop == null ? 0.07 : o.fasDrop);
    const P3 = Gfx.P3, ix = (i, j) => j * (nu + 1) + i;
    const off = (k, t) => { const p = G[k], n = N[k]; return [p[0] - n[0] * t, p[1] - n[1] * t, p[2] - n[2] * t]; };
    const D = G.map((_, k) => off(k, th)), DN = N.map((n) => [-n[0], -n[1], -n[2]]);
    const ul = [0]; for (let i = 1; i <= nu; i++) ul.push(ul[i - 1] + Math.hypot(...sub(G[ix(i, 0)], G[ix(i - 1, 0)])));
    const vl = [0]; for (let j = 1; j <= nv; j++) vl.push(vl[j - 1] + Math.hypot(...sub(G[ix(0, j)], G[ix(0, j - 1)])));
    // подшивка: доски поперёк ската, в тени (sky 0.45 — свес закрывает небо)
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = ix(i, j), b = ix(i + 1, j), c = ix(i + 1, j + 1), d = ix(i, j + 1);
      if (Math.hypot(...sub(D[a], D[b])) < 1e-5 && Math.hypot(...sub(D[c], D[d])) < 1e-5) continue;
      P3.quadN(M, [D[a], D[b], D[c], D[d]], [[vl[j], ul[i]], [vl[j], ul[i + 1]], [vl[j + 1], ul[i + 1]], [vl[j + 1], ul[i]]], T.sof, [DN[a], DN[b], DN[c], DN[d]], 0.45, kind, T.st || null);
    }
    // лобовые доски по открытым краям: от покрытия вниз, чуть ниже подшивки
    const edge = (ks, out) => {
      for (let q = 0; q < ks.length - 1; q++) {
        const a = ks[q], b = ks[q + 1], ga = G[a], gb = G[b], da = off(a, drop), db = off(b, drop);
        const L = Math.hypot(...sub(gb, ga)); if (L < 1e-4) continue;
        // наружу: от середины ската к краю, без вертикальной составляющей вдоль нормали
        const on = out(a), n0 = nrm([on[0], on[1] * 0.3, on[2]]);
        P3.quad(M, da, db, gb, ga, [0, drop], [L, 0], T.fas, n0, 0.8, kind, T.ft);
      }
    };
    const eOut = (k, k2) => () => nrm(sub(G[k], G[k2]));
    for (const e of o.edges || []) {
      if (e === 'j0' || e === 'j1') { const j = e === 'j0' ? 0 : nv, jj = e === 'j0' ? 1 : nv - 1; const ks = []; for (let i = 0; i <= nu; i++) ks.push(ix(i, j)); edge(ks, (k) => { const i = k - j * (nu + 1); return nrm(sub(G[k], G[ix(i, jj)])); }); }
      else { const i = e === 'i0' ? 0 : nu, ii = e === 'i0' ? 1 : nu - 1; const ks = []; for (let j = 0; j <= nv; j++) ks.push(ix(i, j)); edge(ks, (k) => { const j = Math.floor(k / (nu + 1)); return nrm(sub(G[k], G[ix(ii, j)])); }); }
    }
    return { N, D };
  }
  // накладка вдоль линии (конёк, ребро вальмы): четырёхгранный брус, приподнятый над кровлей
  function cap(M, pts, T, tex, kind) {
    if (pts.length < 2) return;
    const r = T.cr, lift = r * 0.45;
    const P = pts.map((p) => [p[0], p[1] + lift, p[2]]);
    tube(M, P, P.map(() => r), T.cap || tex, kind, T.ct, 4);
    // заглушки на концах — иначе в торец бруса видно насквозь
    for (const [p, q] of [[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]]) {
      const ax = nrm(sub(p, q)), up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const e1 = nrm(crs(ax, up)), e2 = nrm(crs(ax, e1)), V = [];
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; V.push([p[0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * r, p[1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * r, p[2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * r]); }
      Gfx.P3.quad(M, V[0], V[1], V[2], V[3], [0, 0], [r * 2, r * 2], T.cap || tex, ax, 1, kind, T.ct);
    }
  }
  // наклонный брус (стропило, кронштейн): от a до b, ширина w, высота h (вниз от линии)
  function beam(M, a, b, w, h, tex, kind, tint) {
    const ax = nrm(sub(b, a)), side = nrm(crs(ax, [0, 1, 0])); let dn = nrm(crs(side, ax)); if (dn[1] > 0) dn = [-dn[0], -dn[1], -dn[2]]; // брус висит ВНИЗ от линии
    const L = Math.hypot(...sub(b, a)), P3 = Gfx.P3;
    const c = (p, s, d) => [p[0] + side[0] * s + dn[0] * d, p[1] + side[1] * s + dn[1] * d, p[2] + side[2] * s + dn[2] * d];
    const A0 = c(a, -w / 2, 0), A1 = c(a, w / 2, 0), A2 = c(a, w / 2, h), A3 = c(a, -w / 2, h), B0 = c(b, -w / 2, 0), B1 = c(b, w / 2, 0), B2 = c(b, w / 2, h), B3 = c(b, -w / 2, h);
    P3.quad(M, A1, B1, B2, A2, [0, 0], [L, h], tex, side, 0.5, kind, tint);
    P3.quad(M, B0, A0, A3, B3, [0, 0], [L, h], tex, [-side[0], -side[1], -side[2]], 0.5, kind, tint);
    P3.quad(M, A3, A2, B2, B3, [0, 0], [w, L], tex, dn, 0.4, kind, tint);
    P3.quad(M, B0, B1, B2, B3, [0, 0], [w, h], tex, ax, 0.6, kind, tint);
  }
  // брусок, плоский треугольник
  function box(M, x0, y0, z0, x1, y1, z1, tex, kind, tint, sky) {
    const P3 = Gfx.P3, s = sky == null ? 1 : sky;
    P3.quad(M, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0], [x1 - x0, z1 - z0], tex, [0, 1, 0], s, kind, tint);
    P3.quad(M, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, y1 - y0], [x1 - x0, 0], tex, [0, 0, 1], s, kind, tint);
    P3.quad(M, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, y1 - y0], [x1 - x0, 0], tex, [0, 0, -1], s, kind, tint);
    P3.quad(M, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, y1 - y0], [z1 - z0, 0], tex, [-1, 0, 0], s, kind, tint);
    P3.quad(M, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, y1 - y0], [z1 - z0, 0], tex, [1, 0, 0], s, kind, tint);
  }
  function quadF(M, a, b, c, d, tex, kind, tint, lv) {
    const n = nrm(crs(sub(b, a), sub(d, a)));
    const w = Math.hypot(...sub(b, a)), h = Math.hypot(...sub(d, a));
    Gfx.P3.quad(M, a, b, c, d, [0, lv ? 1 : h], [w, lv ? 0 : 0], tex, n[1] < -0.2 ? [-n[0], -n[1], -n[2]] : n, 1, kind, tint);
  }
  function triF(M, a, b, c, tex, kind, tint) {
    let n = nrm(crs(sub(b, a), sub(c, a)));
    const w = Math.hypot(...sub(b, a)), h = Math.hypot(...sub(c, lerp(a, b, 0.5)));
    Gfx.P3.tri(M, a, b, c, [0, h], [w, h], [w / 2, 0], tex, n, 1, kind, tint);
  }
  // столбик-труба из n граней (башенка, ствол гриба, рог)
  function tube(M, pts, rads, tex, kind, tint, nseg) {
    const n = nseg || 6, G = [];
    for (let j = 0; j < pts.length; j++) {
      const p = pts[j], q = pts[Math.min(pts.length - 1, j + 1)], q0 = pts[Math.max(0, j - 1)];
      const ax = nrm(sub(q, q0)), up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const e1 = nrm(crs(ax, up)), e2 = nrm(crs(ax, e1));
      for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = rads[j]; G.push([p[0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * r, p[1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * r, p[2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * r]); }
    }
    // нормали — от оси
    const P3 = Gfx.P3, at = (i, j) => G[j * (n + 1) + i];
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < n; i++) {
      const ps = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
      const ns = [nrm(sub(ps[0], pts[j + 1])), nrm(sub(ps[1], pts[j + 1])), nrm(sub(ps[2], pts[j])), nrm(sub(ps[3], pts[j]))];
      P3.quadN(M, ps, [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]], tex, ns, 1, kind, tint);
    }
  }
  // скруглённый прямоугольник (суперэллипс): основание купола, конуса, шляпки
  const sq = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
  function squircle(cx, cz, a, c, th, e) { return [cx + a * sq(Math.cos(th), e), cz + c * sq(Math.sin(th), e)]; }

  // стропила: концы балок под свесом, от стены до лобовой доски, шаг ~0.75.
  // sides: {a,b — отрезок стены вдоль оси, along — ось X?, w — координата стены, out — наружу ±1, ov — вынос}
  function rafters(M, sides, yU, kind) {
    for (const s of sides) {
      const n = Math.max(2, Math.round((s.b - s.a) / 0.75));
      for (let k = 0; k <= n; k++) {
        const u = s.a + (s.b - s.a) * (k / n), w0 = s.w - s.out * 0.05, w1 = s.w + s.out * (s.ov - 0.06);
        const pa = s.along ? [u, 0, w0] : [w0, 0, u], pb = s.along ? [u, 0, w1] : [w1, 0, u];
        pa[1] = yU(pa[0], pa[2]) - 0.005; pb[1] = yU(pb[0], pb[2]) - 0.005;
        beam(M, pa, pb, 0.07, 0.085, 'log', kind, [0.7, 0.62, 0.55]);
      }
    }
  }
  // водосточный жёлоб вдоль свеса и трубы до земли (runs — отрезки жёлоба, downs — ломаные труб)
  function gutters(M, runs, downs, kind) {
    const tint = [0.56, 0.56, 0.6];
    for (const [p, q] of runs) tube(M, [p, q], [0.055, 0.055], 'iron', kind, tint, 6);
    for (const d of downs) tube(M, d, d.map(() => 0.04), 'iron', kind, tint, 6);
  }

  // ============================================================
  // Крыши. Возвращает высоту крыши над точкой (для трубы) и верхушку.
  // ============================================================
  A.roof = function (M, rf, g, b, kind, o) {
    const r = rf.rect, sh = rf.shape || 'gable', pk = rf.pitch || 0.5, tex = o.tex, wtex = o.wtex;
    const cx = r.x + r.w / 2, cz = r.y + r.h / 2, short = Math.min(r.w, r.h), long = Math.max(r.w, r.h), alongX = r.w >= r.h;
    // room — сколько места до соседнего дома (половина зазора): свесы не должны врезаться в чужую кровлю
    const room = o.room == null ? 9 : Math.max(0.12, o.room - 0.04), cap0 = (v) => Math.min(v, room);
    const T = A.trimOf(rf.style, wtex), WOODY = /^(thatch|shingle|wood|moss|birch|reed|hide|patch|felt)$/.test(rf.style || ''), GUTTER = /^(tiles|slate|shingle|rose)$/.test(rf.style || '');
    let res = null;
    if (sh === 'dome' || sh === 'mushroom' || sh === 'cone' || sh === 'tent') {
      const shroom = sh === 'mushroom', NS = 28, NR = sh === 'cone' ? 6 : 9, e = 0.32;
      const ov = cap0(shroom ? 0.62 : sh === 'cone' ? 0.42 : sh === 'tent' ? 0.32 : 0.24);
      // основание-суперэллипс должно накрывать углы стен с запасом: прежде у купола (e=0.32)
      // угол дома 6×6 выходил за край кровли на ~0.1 и торчал из-под неё
      const kc = Math.pow(2, e / 2), a = Math.max(r.w / 2 + ov, Math.min(r.w / 2 + room, (r.w / 2 + 0.1) * kc)), c = Math.max(r.h / 2 + ov, Math.min(r.h / 2 + room, (r.h / 2 + 0.1) * kc));
      const by = shroom ? b - 0.28 : sh === 'dome' ? b - 0.12 : b - 0.06;
      const H = sh === 'cone' ? short * pk : sh === 'tent' ? short * pk * 0.9 : shroom ? short * 0.5 * (0.9 + pk * 0.4) : short * 0.5 * pk * 1.25;
      const G = [];
      for (let j = 0; j <= NR; j++) {
        const t = j / NR;
        let s, y;
        if (sh === 'cone') { s = 1 - t; y = by + H * t; }
        else if (sh === 'tent') { s = 1 - t; y = by + H * Math.pow(t, 1.35); }
        else { const ph = t * Math.PI / 2; s = Math.pow(Math.cos(ph), shroom ? 0.55 : 0.7); y = by + H * Math.sin(ph); }
        for (let i = 0; i <= NS; i++) {
          const th = (i / NS) * Math.PI * 2, ee = e + (1 - e) * t;
          const [px, pz] = squircle(cx, cz, a * s, c * s, th, ee);
          G.push([px, y, pz]);
        }
      }
      surf(M, G, NS, NR, tex, kind, { closed: true, center: [cx, by - H * 0.3, cz], shrinkU: sh === 'cone' || sh === 'tent' ? 0.9 : 0.6 });
      // кромка: толщина края (у шляпки — пластинки снизу, у остальных — подрез)
      const rimT = shroom ? 'gills' : tex, rimY = shroom ? 0.0 : 0.1;
      for (let i = 0; i < NS; i++) {
        const t0 = (i / NS) * Math.PI * 2, t1 = ((i + 1) / NS) * Math.PI * 2;
        const [x0, z0] = squircle(cx, cz, a, c, t0, e), [x1, z1] = squircle(cx, cz, a, c, t1, e);
        if (shroom) {
          const [ix0, iz0] = squircle(cx, cz, r.w / 2 + 0.02, r.h / 2 + 0.02, t0, 0.18), [ix1, iz1] = squircle(cx, cz, r.w / 2 + 0.02, r.h / 2 + 0.02, t1, 0.18);
          Gfx.P3.quad(M, [x0, by, z0], [x1, by, z1], [ix1, b - 0.02, iz1], [ix0, b - 0.02, iz0], [0, 0], [0.5, 0.6], rimT, [0, -1, 0], 0.7, kind);
        } else {
          // кромка — лобовая полоса, под ней — подшивка кольцом до стены (снизу не видно изнанки кровли)
          quadF(M, [x0, by - rimY, z0], [x1, by - rimY, z1], [x1, by, z1], [x0, by, z0], sh === 'dome' ? tex : T.fas, kind, sh === 'dome' ? null : T.ft);
          const [ix0, iz0] = squircle(cx, cz, r.w / 2 + 0.03, r.h / 2 + 0.03, t0, 0.12), [ix1, iz1] = squircle(cx, cz, r.w / 2 + 0.03, r.h / 2 + 0.03, t1, 0.12);
          Gfx.P3.quad(M, [x0, by - rimY, z0], [x1, by - rimY, z1], [ix1, by - rimY + 0.04, iz1], [ix0, by - rimY + 0.04, iz0], [0, 0], [0.6, 0.5], T.sof, [0, -1, 0], 0.45, kind);
        }
      }
      const top = by + H;
      res = { top, apex: [[cx, top, cz]], hAt: (x, z) => { const d = Math.min(1, Math.hypot((x - cx) / a, (z - cz) / c)); return sh === 'cone' || sh === 'tent' ? by + H * (1 - d) : by + H * Math.sqrt(Math.max(0, 1 - d * d)); }, corners: [[r.x - ov * 0.6, by, r.y - ov * 0.6], [r.x + r.w + ov * 0.6, by, r.y - ov * 0.6], [r.x + r.w + ov * 0.6, by, r.y + r.h + ov * 0.6], [r.x - ov * 0.6, by, r.y + r.h + ov * 0.6]] };
    } else if (sh === 'hip' || sh === 'curve' || sh === 'spire') {
      const curve = sh === 'curve', o0 = cap0(curve ? 0.42 : 0.26);
      const x0 = r.x - o0, x1 = r.x + r.w + o0, z0 = r.y - o0, z1 = r.y + r.h + o0;
      const half = (alongX ? z1 - z0 : x1 - x0) / 2, top = b + short * pk;
      // конёк: вдоль длинной стороны, концы отступают на половину ширины (у шпиля — к самой середине)
      const ins = sh === 'spire' && long - short < 1.6 ? (alongX ? (x1 - x0) / 2 : (z1 - z0) / 2) : half;
      const ra = alongX ? [x0 + ins, top, cz] : [cx, top, z0 + ins], rb = alongX ? [x1 - ins, top, cz] : [cx, top, z1 - ins];
      const C = [[x0, b, z0], [x1, b, z0], [x1, b, z1], [x0, b, z1]];
      const lift = curve ? 0.34 + short * 0.04 : 0, nu = curve ? 8 : 1, nv = curve ? 6 : 1;
      const prof = (t) => (curve ? Math.pow(t, 1.75) : t);
      // четыре ската: [угол-начало, угол-конец, конёк-начало, конёк-конец]
      const faces = alongX
        ? [[C[0], C[1], ra, rb], [C[2], C[3], rb, ra], [C[3], C[0], ra, ra], [C[1], C[2], rb, rb]]
        : [[C[1], C[2], ra, rb], [C[3], C[0], rb, ra], [C[0], C[1], ra, ra], [C[2], C[3], rb, rb]];
      for (const [e0, e1, r0, r1] of faces) {
        const G = [];
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const u = i / nu, t = j / nv;
          const ep = lerp(e0, e1, u), rp = lerp(r0, r1, u), p = lerp(ep, rp, t);
          const cu = Math.pow(Math.abs(2 * u - 1), 6);
          p[1] = b + (top - b) * prof(t) + lift * (1 - t) * (1 - t) * cu;
          G.push(p);
        }
        // скат с толщиной: подшивка снизу и лобовая доска по свесу
        slab(M, G, nu, nv, tex, kind, { center: [cx, b - 2, cz], trim: T, edges: ['j0'] });
        // ребро вальмы (угол → конёк) — накладка: стык двух скатов закрыт
        const hp = []; for (let j = 0; j <= nv; j++) hp.push(G[j * (nu + 1)]);
        cap(M, hp, T, tex, kind);
      }
      if (Math.hypot(...sub(ra, rb)) > 0.1) cap(M, [ra, rb], T, tex, kind);
      // стропила под свесом у деревянных кровель
      const hipH = (x, z) => { const d = alongX ? Math.abs(z - cz) : Math.abs(x - cx); const de = alongX ? Math.max(0, Math.max(ra[0] - x, x - rb[0])) : Math.max(0, Math.max(ra[2] - z, z - rb[2])); const k = 1 - Math.max(d, de) / half; return b + (top - b) * prof(Math.max(0, k)); };
      if (WOODY && !curve) {
        const yU = (x, z) => hipH(x, z) - 0.12;
        rafters(M, [{ a: r.x + 0.5, b: r.x + r.w - 0.5, along: true, w: r.y, out: -1, ov: o0 }, { a: r.x + 0.5, b: r.x + r.w - 0.5, along: true, w: r.y + r.h, out: 1, ov: o0 }, { a: r.y + 0.5, b: r.y + r.h - 0.5, along: false, w: r.x, out: -1, ov: o0 }, { a: r.y + 0.5, b: r.y + r.h - 0.5, along: false, w: r.x + r.w, out: 1, ov: o0 }], yU, kind);
      }
      if (GUTTER && !curve) {
        const yG = b - 0.2, q = o0 + 0.03, E = [[r.x - q, yG, r.y - q], [r.x + r.w + q, yG, r.y - q], [r.x + r.w + q, yG, r.y + r.h + q], [r.x - q, yG, r.y + r.h + q]];
        gutters(M, [[E[0], E[1]], [E[1], E[2]], [E[2], E[3]], [E[3], E[0]]], [[[r.x + 0.14, yG, r.y - q], [r.x + 0.14, yG - 0.3, r.y - 0.07], [r.x + 0.14, g + 0.12, r.y - 0.07]], [[r.x + r.w - 0.14, yG, r.y + r.h + q], [r.x + r.w - 0.14, yG - 0.3, r.y + r.h + 0.07], [r.x + r.w - 0.14, g + 0.12, r.y + r.h + 0.07]]], kind);
      }
      res = { top, apex: sh === 'spire' || Math.hypot(...sub(ra, rb)) < 0.1 ? [lerp(ra, rb, 0.5)] : [ra, rb], hAt: hipH, corners: curve ? C.map((p) => [p[0], b + lift, p[2]]) : C };
    } else if (sh === 'shed') {
      const o0 = cap0(0.3), x0 = r.x - o0, x1 = r.x + r.w + o0, z0 = r.y - o0, z1 = r.y + r.h + o0, H = short * pk;
      // высокий край — задняя (по оси короткой стороны) стена
      if (alongX) {
        const tvS = 0.085 * Math.sqrt(1 + pk * pk), yb = b + H + o0 * pk + tvS, yf = b - o0 * pk + tvS; // нижняя плоскость — по верху стен
        slab(M, [[x0, yf, z1], [x1, yf, z1], [x0, yb, z0], [x1, yb, z0]], 1, 1, tex, kind, { center: [cx, b - 2, cz], trim: T, edges: ['j0', 'j1', 'i0', 'i1'] });
        Gfx.P3.quad(M, [r.x, b, r.y], [r.x + r.w, b, r.y], [r.x + r.w, b + H, r.y], [r.x, b + H, r.y], [0, H], [r.w, 0], wtex, [0, 0, -1], 1, kind);
        triF(M, [r.x, b, r.y + r.h], [r.x, b, r.y], [r.x, b + H, r.y], wtex, kind);
        triF(M, [r.x + r.w, b, r.y], [r.x + r.w, b, r.y + r.h], [r.x + r.w, b + H, r.y], wtex, kind);
        res = { top: yb, apex: [[x0 + 0.4, yb, z0 + 0.2]], hAt: (x, z) => b + H * (1 - (z - r.y) / r.h), corners: [[x0, yb, z0], [x1, yb, z0], [x1, yf, z1], [x0, yf, z1]] };
      } else {
        const tvS = 0.085 * Math.sqrt(1 + pk * pk), yb = b + H + o0 * pk + tvS, yf = b - o0 * pk + tvS; // нижняя плоскость — по верху стен
        slab(M, [[x1, yf, z0], [x1, yf, z1], [x0, yb, z0], [x0, yb, z1]], 1, 1, tex, kind, { center: [cx, b - 2, cz], trim: T, edges: ['j0', 'j1', 'i0', 'i1'] });
        Gfx.P3.quad(M, [r.x, b, r.y + r.h], [r.x, b, r.y], [r.x, b + H, r.y], [r.x, b + H, r.y + r.h], [0, H], [r.h, 0], wtex, [-1, 0, 0], 1, kind);
        triF(M, [r.x + r.w, b, r.y], [r.x, b, r.y], [r.x, b + H, r.y], wtex, kind);
        triF(M, [r.x, b, r.y + r.h], [r.x + r.w, b, r.y + r.h], [r.x, b + H, r.y + r.h], wtex, kind);
        res = { top: yb, apex: [[x0 + 0.2, yb, z0 + 0.4]], hAt: (x, z) => b + H * (1 - (x - r.x) / r.w), corners: [[x0, yb, z0], [x1, yf, z0], [x1, yf, z1], [x0, yb, z1]] };
      }
    } else if (sh === 'flat') {
      // плоская каменная кровля: плита с выносом, зубцы по краю; на широком доме — второй ярус
      const o0 = 0.14, y1 = b + 0.16;
      box(M, r.x - o0, b - 0.02, r.y - o0, r.x + r.w + o0, y1, r.y + r.h + o0, wtex, kind);
      Gfx.P3.quad(M, [r.x - o0, y1 + 0.003, r.y + r.h + o0], [r.x + r.w + o0, y1 + 0.003, r.y + r.h + o0], [r.x + r.w + o0, y1 + 0.003, r.y - o0], [r.x - o0, y1 + 0.003, r.y - o0], [0, 0], [r.w, r.h], 'flags', [0, 1, 0], 1, kind);
      const merl = (x0, z0, x1, z1) => {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 0.5));
        for (let k = 0; k < n; k++) {
          const t0 = k / n, t1 = (k + 1) / n, hh = k % 2 ? 0.2 : 0.42;
          const ax = x0 + (x1 - x0) * t0, az = z0 + (z1 - z0) * t0, bx = x0 + (x1 - x0) * t1, bz = z0 + (z1 - z0) * t1;
          box(M, Math.min(ax, bx) - 0.09, y1, Math.min(az, bz) - 0.09, Math.max(ax, bx) + 0.09, y1 + hh, Math.max(az, bz) + 0.09, wtex, kind);
        }
      };
      const ex0 = r.x - o0 + 0.09, ex1 = r.x + r.w + o0 - 0.09, ez0 = r.y - o0 + 0.09, ez1 = r.y + r.h + o0 - 0.09;
      merl(ex0, ez0, ex1, ez0); merl(ex1, ez0, ex1, ez1); merl(ex1, ez1, ex0, ez1); merl(ex0, ez1, ex0, ez0);
      let top = y1 + 0.42;
      if (r.w >= 5 && r.h >= 4) {
        const t1 = y1 + 0.85;
        box(M, r.x + 1.1, y1, r.y + 1.1, r.x + r.w - 1.1, t1, r.y + r.h - 1.1, wtex, kind);
        box(M, r.x + 1.0, t1, r.y + 1.0, r.x + r.w - 1.0, t1 + 0.1, r.y + r.h - 1.0, wtex, kind);
        Gfx.P3.quad(M, [r.x + 1.0, t1 + 0.103, r.y + r.h - 1.0], [r.x + r.w - 1.0, t1 + 0.103, r.y + r.h - 1.0], [r.x + r.w - 1.0, t1 + 0.103, r.y + 1.0], [r.x + 1.0, t1 + 0.103, r.y + 1.0], [0, 0], [r.w - 2, r.h - 2], tex, [0, 1, 0], 1, kind);
        top = t1 + 0.1;
      }
      res = { top, apex: [[cx, top, cz]], hAt: () => y1, corners: [[r.x - o0, y1, r.y - o0], [r.x + r.w + o0, y1, r.y - o0], [r.x + r.w + o0, y1, r.y + r.h + o0], [r.x - o0, y1, r.y + r.h + o0]] };
    } else {
      // двускатная: два ската с толщиной, подшивкой и лобовыми досками, конёк закрыт накладкой.
      // Нижняя плоскость ската проходит ровно по верху стены (без щели и без стены, торчащей сквозь кровлю);
      // фронтон — треугольник стены точно под скатами.
      const o0 = cap0(0.26), ex = cap0(0.3), P3 = Gfx.P3, th = 0.085;
      const half = alongX ? r.h / 2 : r.w / 2, top = b + (alongX ? r.h : r.w) * pk, sl = (top - b) / half, tv = th * Math.sqrt(1 + sl * sl);
      const yE = b - sl * o0 + tv, yR = top + tv; // верх кровли у свеса и на коньке
      // точка в мировых координатах: u — вдоль конька (от −ex за фронтоном), v — поперёк (0 у свеса → 1 у конька), side ±1
      const L0 = alongX ? r.x - ex : r.y - ex, L1 = alongX ? r.x + r.w + ex : r.y + r.h + ex, mid = alongX ? cz : cx;
      const P = (u, side, k) => { const d = (half + o0) * (1 - k) * side, y = yE + (yR - yE) * k; return alongX ? [u, y, mid + d] : [mid + d, y, u]; };
      for (const side of [-1, 1]) {
        const G = [P(L0, side, 0), P(L1, side, 0), P(L0, side, 1), P(L1, side, 1)];
        slab(M, G, 1, 1, tex, kind, { center: [cx, b - 2, cz], trim: T, edges: ['j0', 'i0', 'i1'], thick: th });
      }
      cap(M, [P(L0 - 0.03, 1, 1), P(L1 + 0.03, 1, 1)], T, tex, kind);
      // фронтоны
      if (alongX) {
        P3.tri(M, [r.x, b, r.y], [r.x, b, r.y + r.h], [r.x, top, cz], [0, top - b], [r.h, top - b], [r.h / 2, 0], wtex, [-1, 0, 0], 1, kind);
        P3.tri(M, [r.x + r.w, b, r.y + r.h], [r.x + r.w, b, r.y], [r.x + r.w, top, cz], [0, top - b], [r.h, top - b], [r.h / 2, 0], wtex, [1, 0, 0], 1, kind);
      } else {
        P3.tri(M, [r.x + r.w, b, r.y], [r.x, b, r.y], [cx, top, r.y], [0, top - b], [r.w, top - b], [r.w / 2, 0], wtex, [0, 0, -1], 1, kind);
        P3.tri(M, [r.x, b, r.y + r.h], [r.x + r.w, b, r.y + r.h], [cx, top, r.y + r.h], [0, top - b], [r.w, top - b], [r.w / 2, 0], wtex, [0, 0, 1], 1, kind);
      }
      const hTop = (x, z) => { const d = Math.abs((alongX ? z : x) - mid); return yR - (yR - yE) * Math.min(1, d / (half + o0)); };
      // стропила (у деревянных кровель — открытые концы под свесом) и водостоки (у черепицы, сланца, гонта)
      const lo = alongX ? r.x : r.y, hi = alongX ? r.x + r.w : r.y + r.h;
      if (WOODY) rafters(M, [-1, 1].map((sd) => ({ a: lo + 0.25, b: hi - 0.25, along: alongX, w: mid + sd * half, out: sd, ov: o0 })), (x, z) => hTop(x, z) - tv, kind);
      if (GUTTER) {
        const yG = yE - th - 0.12;
        for (const sd of [-1, 1]) {
          const e = mid + sd * (half + o0 + 0.03), wl = mid + sd * (half + 0.07);
          const pt = (u, w, y) => (alongX ? [u, y, w] : [w, y, u]);
          gutters(M, [[pt(L0 + 0.05, e, yG), pt(L1 - 0.05, e, yG)]], [[pt(lo + 0.14, e, yG), pt(lo + 0.14, wl, yG - 0.3), pt(lo + 0.14, wl, g + 0.12)]], kind);
        }
      }
      res = { top: yR, apex: alongX ? [[L0, yR, cz], [L1, yR, cz]] : [[cx, yR, L0], [cx, yR, L1]], gable: alongX ? [[r.x, top, cz, -1, 0], [r.x + r.w, top, cz, 1, 0]] : [[cx, top, r.y, 0, -1], [cx, top, r.y + r.h, 0, 1]], hAt: hTop, corners: alongX ? [[L0, yE, r.y - o0], [L1, yE, r.y - o0], [L1, yE, r.y + r.h + o0], [L0, yE, r.y + r.h + o0]] : [[r.x - o0, yE, L0], [r.x + r.w + o0, yE, L0], [r.x + r.w + o0, yE, L1], [r.x - o0, yE, L1]] };
    }
    // труба над очагом — от кровли вверх
    if (rf.chim && o.chimney && sh !== 'flat') {
      const chx = alongX ? rf.chim.x + 0.5 : cx + 0.6, chz = alongX ? cz - 0.6 : rf.chim.y + 0.5;
      o.chimney(M, chx, res.hAt(chx, chz) - 0.25, chz, kind);
    }
    return res;
  };

  // ============================================================
  // Убранство дома
  // ============================================================
  const TW = (E.T || {});
  A.deco = function (M, rf, g, b, kind, RS, o) {
    const list = rf.deco;
    if (!list || !list.length || !RS) return;
    const P3 = Gfx.P3, r = rf.rect, m = o.m, lights = o.lights, cx = r.x + r.w / 2, cz = r.y + r.h / 2;
    const hsh = (k) => ((U.hash(r.x * 31 + k, r.y * 17 + k * 3, 733) >>> 0) % 1000) / 1000;
    // дверь и куда она смотрит
    const d = rf.door || { x: r.x + (r.w >> 1), y: r.y + r.h - 1 };
    const out = d.y === r.y ? [0, -1] : d.y === r.y + r.h - 1 ? [0, 1] : d.x === r.x ? [-1, 0] : [1, 0];
    const side = [-out[1], out[0]];
    const dc = [d.x + 0.5 + out[0] * 0.5, d.y + 0.5 + out[1] * 0.5]; // середина дверного проёма на внешней грани
    const at = (s, k, y) => [dc[0] + side[0] * s + out[0] * k, y, dc[1] + side[1] * s + out[1] * k];
    const windows = [];
    for (let x = r.x; x < r.x + r.w; x++) for (const y of [r.y, r.y + r.h - 1]) if (m.tiles[y * m.w + x] === TW.WINDOW) windows.push([x, y, 0, y === r.y ? -1 : 1]);
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (const x of [r.x, r.x + r.w - 1]) if (m.tiles[y * m.w + x] === TW.WINDOW) windows.push([x, y, x === r.x ? -1 : 1, 0]);
    const lamp = (p, col, sz) => {
      const c = hexc(col), s = sz || 0.09;
      box(M, p[0] - 0.015, p[1] + s, p[2] - 0.015, p[0] + 0.015, p[1] + s + 0.16, p[2] + 0.015, 'ironbowl', 0);
      box(M, p[0] - s, p[1] - s, p[2] - s, p[0] + s, p[1] + s, p[2] + s, 'plaster', 15, c);
      box(M, p[0] - s * 1.2, p[1] + s, p[2] - s * 1.2, p[0] + s * 1.2, p[1] + s + 0.035, p[2] + s * 1.2, 'ironbowl', 0);
      lights.push({ x: p[0] + out[0] * 0.2, y: p[1], z: p[2] + out[1] * 0.2, r: 4.2, col: c.map((v) => Math.min(1, v * 1.1)), i: 1.05, night: 1, fl: 1 });
    };
    for (const it of list) {
      const [key, arg] = it.split(':');
      if (key === 'lamp') {
        // фонарь на кронштейне сбоку от двери
        const p = at(0.62, 0.22, g + 1.18);
        box(M, p[0] - out[0] * 0.22 - 0.02, p[1] + 0.24, p[2] - out[1] * 0.22 - 0.02, p[0] + 0.02, p[1] + 0.27, p[2] + 0.02, 'ironbowl', 0);
        lamp(p, arg || '#ffc070');
      } else if (key === 'paper') {
        // бумажные фонари: у двери и по углам кровли
        const c = '#ff6a3a';
        for (const s of [-0.7, 0.7]) lamp(at(s, 0.28, g + 1.25), c, 0.12);
        if (RS.corners) for (const p of RS.corners) { const q = [p[0], p[1] - 0.32, p[2]]; box(M, q[0] - 0.01, q[1] + 0.1, q[2] - 0.01, q[0] + 0.01, p[1], q[2] + 0.01, 'ironbowl', kind); box(M, q[0] - 0.1, q[1] - 0.12, q[2] - 0.1, q[0] + 0.1, q[1] + 0.1, q[2] + 0.1, 'plaster', 15, hexc('#ff5a2a')); }
      } else if (key === 'posts') {
        // столбы по углам (красные у кицунэ, брёвна у великанов, живое дерево у эльфов)
        const tint = arg === 'red' ? hexc('#a8281e') : null, tex = arg === 'red' ? 'plaster' : arg === 'livewood' ? 'livewood' : 'log', k = arg === 'red' ? 14 : 0, t = arg === 'log' ? 0.26 : 0.17;
        for (const [px, pz] of [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]]) {
          const sx = px === r.x ? -1 : 1, sz = pz === r.y ? -1 : 1;
          box(M, px - t / 2 + sx * 0.05, g - 0.2, pz - t / 2 + sz * 0.05, px + t / 2 + sx * 0.05, b + 0.06, pz + t / 2 + sz * 0.05, tex, k, tint);
        }
      } else if (key === 'vines') {
        // лозы по стенам: зелёные пряди сверху вниз, мимо окон и двери
        for (let s = 0; s < 4; s++) {
          const hv = hsh(s + 11), wi = Math.floor(hv * 4);
          const sideK = [[0, -1], [1, 0], [0, 1], [-1, 0]][wi];
          const L = sideK[0] ? r.h : r.w, t0 = 0.3 + hsh(s + 21) * (L - 1.0);
          const px = sideK[0] ? (sideK[0] < 0 ? r.x - 0.03 : r.x + r.w + 0.03) : r.x + t0, pz = sideK[1] ? (sideK[1] < 0 ? r.y - 0.03 : r.y + r.h + 0.03) : r.y + t0;
          const tx = Math.floor(px - (sideK[0] > 0 ? 1 : 0) * 0.5), tz = Math.floor(pz - (sideK[1] > 0 ? 1 : 0) * 0.5);
          const ttx = Math.min(r.x + r.w - 1, Math.max(r.x, Math.floor(sideK[0] ? (sideK[0] < 0 ? r.x : r.x + r.w - 1) : px))), ttz = Math.min(r.y + r.h - 1, Math.max(r.y, Math.floor(sideK[1] ? (sideK[1] < 0 ? r.y : r.y + r.h - 1) : pz)));
          const tt = m.tiles[ttz * m.w + ttx];
          if (tt === TW.WINDOW || tt === TW.DOOR || tx < -99) continue;
          const len = 0.7 + hsh(s + 31) * (b - g - 0.6), w = 0.32 + hsh(s + 41) * 0.2;
          const ax = sideK[1] ? 1 : 0, az = sideK[0] ? 1 : 0;
          P3.quad(M, [px - ax * w / 2, b - len, pz - az * w / 2], [px + ax * w / 2, b - len, pz + az * w / 2], [px + ax * w / 2, b + 0.02, pz + az * w / 2], [px - ax * w / 2, b + 0.02, pz - az * w / 2], [0, len], [w, 0], 'roof_leaf', [sideK[0], 0, sideK[1]], 1, 0);
        }
      } else if (key === 'flowers') {
        // ящики с цветами под окнами
        const cols = ['#e05a8a', '#f0d040', '#f0f0f0', '#a070e0', '#ff8a40'].map(hexc);
        for (let wi = 0; wi < windows.length; wi++) {
          const [x, y, ox, oz] = windows[wi];
          if (ox === 0 && oz === 0) continue;
          const fx = x + 0.5 + ox * 0.62, fz = y + 0.5 + oz * 0.62, ax = oz ? 0.38 : 0.11, az = ox ? 0.38 : 0.11, y0 = g + 0.66;
          box(M, fx - ax, y0, fz - az, fx + ax, y0 + 0.13, fz + az, 'log', 0);
          for (let k = 0; k < 5; k++) { const t = (k + 0.5) / 5 * 2 - 1, px = fx + (oz ? t * ax * 0.85 : 0), pz = fz + (ox ? t * az * 0.85 : 0), c = cols[(k + wi + Math.floor(hsh(wi) * 5)) % cols.length], s = 0.055; box(M, px - s, y0 + 0.13, pz - s, px + s, y0 + 0.26 + (k % 2) * 0.04, pz + s, 'plaster', 14, k % 2 ? c : [0.2, 0.5, 0.18]); box(M, px - s * 0.8, y0 + 0.24 + (k % 2) * 0.04, pz - s * 0.8, px + s * 0.8, y0 + 0.3 + (k % 2) * 0.04, pz + s * 0.8, 'plaster', 14, c); }
        }
      } else if (key === 'chimney') {
        if (!rf.chim && RS.hAt) { const px = r.x + r.w * 0.72, pz = r.y + r.h * 0.3, h0 = RS.hAt(px, pz); box(M, px - 0.24, h0 - 0.3, pz - 0.24, px + 0.24, h0 + 0.75, pz + 0.24, rf.shape === 'flat' ? o.wtex : 'brick:s', kind); box(M, px - 0.29, h0 + 0.75, pz - 0.29, px + 0.29, h0 + 0.85, pz + 0.29, 'brick:s', kind); }
      } else if (key === 'runes') {
        // светящиеся руны над дверью: несколько черт
        const c = hexc(arg || '#ffb040'), y0 = g + 1.2, p = at(0, 0.025, y0);
        const segs = [[-0.2, 0, -0.2, 0.22], [-0.2, 0.22, 0, 0.1], [0, 0.1, 0.2, 0.22], [0.2, 0.22, 0.2, 0], [-0.08, 0.05, 0.08, 0.05]];
        for (const [a0, b0, a1, b1] of segs) {
          const p0 = [p[0] + side[0] * a0, p[1] + b0, p[2] + side[1] * a0], p1 = [p[0] + side[0] * a1, p[1] + b1, p[2] + side[1] * a1];
          const w = 0.022, dir = nrm(sub(p1, p0)), perp = [side[0] * -dir[1] * w, dir[0] * w + (side[0] ? 0 : 0), side[1] * -dir[1] * w];
          const pn = Math.abs(dir[1]) > 0.7 ? [side[0] * w, 0, side[1] * w] : [0, w, 0];
          P3.quad(M, sub(p0, pn), sub(p1, pn), [p1[0] + pn[0], p1[1] + pn[1], p1[2] + pn[2]], [p0[0] + pn[0], p0[1] + pn[1], p0[2] + pn[2]], [0, 0], [1, 1], 'plaster', [out[0], 0, out[1]], 1, 15, c);
          void perp;
        }
        lights.push({ x: p[0] + out[0] * 0.4, y: y0 + 0.1, z: p[2] + out[1] * 0.4, r: 2.6, col: c, i: 0.8, night: 1 });
      } else if (key === 'brazier') {
        // жаровни по сторонам двери
        for (const s of [-1.05, 1.05]) {
          const p = at(s, 0.55, g);
          for (const [lx, lz] of [[-0.1, -0.1], [0.1, -0.1], [0, 0.11]]) box(M, p[0] + lx - 0.02, g, p[2] + lz - 0.02, p[0] + lx + 0.02, g + 0.55, p[2] + lz + 0.02, 'ironbowl', 0);
          box(M, p[0] - 0.19, g + 0.55, p[2] - 0.19, p[0] + 0.19, g + 0.7, p[2] + 0.19, 'ironbowl', 0);
          for (const [ux, uz] of [[1, 0], [0, 1]]) P3.quad(M, [p[0] - ux * 0.15, g + 0.7, p[2] - uz * 0.15], [p[0] + ux * 0.15, g + 0.7, p[2] + uz * 0.15], [p[0] + ux * 0.03, g + 1.02, p[2] + uz * 0.03], [p[0] - ux * 0.03, g + 1.02, p[2] - uz * 0.03], [0, 1], [1, 0], 'flame', [0, 0, 1], 0);
          lights.push({ x: p[0], y: g + 1.0, z: p[2], r: 5.5, col: [1, 0.58, 0.25], i: 1.5, fl: 1 });
        }
      } else if (key === 'tusks' || key === 'horns') {
        // клыки над входом (орки) или рога на коньке (драконорождённые)
        const pts0 = key === 'tusks' ? [at(-0.55, 0.12, g + 1.5), at(0.55, 0.12, g + 1.5)] : (RS.apex || []).slice(0, 2).map((p) => [p[0], p[1], p[2]]);
        pts0.forEach((p0, i) => {
          const sgn = key === 'tusks' ? (i ? 1 : -1) : (i ? 1 : -1);
          const dirS = key === 'tusks' ? side : (rf.rect.w >= rf.rect.h ? [1, 0] : [0, 1]);
          const P = [], Rr = [];
          for (let k = 0; k <= 6; k++) {
            const t = k / 6, ang = t * 1.6;
            const sx = Math.sin(ang) * 0.55 * sgn, up = (1 - Math.cos(ang)) * 0.5 + t * (key === 'tusks' ? 0.25 : 0.55);
            P.push(key === 'tusks' ? [p0[0] + dirS[0] * sx + out[0] * t * 0.3, p0[1] + up, p0[2] + dirS[1] * sx + out[1] * t * 0.3] : [p0[0] + dirS[0] * sx * 0.6, p0[1] + up, p0[2] + dirS[1] * sx * 0.6]);
            Rr.push((key === 'tusks' ? 0.085 : 0.11) * (1 - t * 0.92));
          }
          tube(M, P, Rr, 'ivory', key === 'tusks' ? 0 : kind, null, 6);
        });
      } else if (key === 'stakes') {
        // заострённые колья у углов, наклонённые наружу
        for (const [px, pz] of [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]]) {
          const sx = px === r.x ? -1 : 1, sz = pz === r.y ? -1 : 1;
          for (const k of [0, 1]) {
            const bx = px + sx * (0.35 + k * 0.25) + (k ? 0 : sx * 0.1), bz = pz + sz * (0.35 + (1 - k) * 0.25);
            tube(M, [[bx, g - 0.1, bz], [bx + sx * 0.22, g + 0.9, bz + sz * 0.22], [bx + sx * 0.3, g + 1.25, bz + sz * 0.3]], [0.07, 0.065, 0.0], 'log', 0, null, 5);
          }
        }
      } else if (key === 'banner') {
        // знамя на шесте у двери — колышется
        const c = hexc(arg || '#8a1a14'), p = at(-1.05, 0.35, g);
        box(M, p[0] - 0.035, g, p[2] - 0.035, p[0] + 0.035, g + 2.3, p[2] + 0.035, 'log', 0);
        box(M, p[0] - 0.05 - side[0] * 0.02, g + 2.2, p[2] - 0.05 - side[1] * 0.02, p[0] + side[0] * 0.55 + 0.05, g + 2.25, p[2] + side[1] * 0.55 + 0.05, 'log', 0);
        P3.quad(M, [p[0] + side[0] * 0.06, g + 1.25, p[2] + side[1] * 0.06], [p[0] + side[0] * 0.52, g + 1.1, p[2] + side[1] * 0.52], [p[0] + side[0] * 0.52, g + 2.2, p[2] + side[1] * 0.52], [p[0] + side[0] * 0.06, g + 2.2, p[2] + side[1] * 0.06], [0, 1], [1, 0], 'plaster', [out[0], 0, out[1]], 1, 14, c);
      } else if (key === 'awning') {
        // навес над дверью на двух жердях
        const c = hexc(arg || '#b03a2a'), y1 = g + 1.4, y0 = g + 1.12, k0 = 0.02, k1 = 0.85, w = 0.72;
        P3.quad(M, at(-w, k0, y1), at(w, k0, y1), at(w, k1, y0), at(-w, k1, y0), [0, 1], [1, 0], 'roof_felt', [out[0] * 0.4, 0.9, out[1] * 0.4], 1, 0);
        for (const s of [-w + 0.05, w - 0.05]) { const p = at(s, k1 - 0.05, g); box(M, p[0] - 0.03, g, p[2] - 0.03, p[0] + 0.03, y0, p[2] + 0.03, 'log', 0); }
        void c;
      } else if (key === 'pennants') {
        // гирлянда флажков от верхушки к углам
        const cols = ['#d04040', '#f0c040', '#40a0d0', '#60b050', '#d070c0'].map(hexc), ap = (RS.apex && RS.apex[0]) || [cx, b + 1, cz];
        (RS.corners || []).forEach((cp, ci) => {
          if (ci % 2) return;
          const n = 6;
          for (let k = 0; k < n; k++) {
            const t = (k + 0.5) / n, p = lerp(ap, cp, t); p[1] -= Math.sin(t * Math.PI) * 0.25;
            const q = lerp(ap, cp, t + 0.5 / n); q[1] -= Math.sin((t + 0.5 / n) * Math.PI) * 0.25;
            P3.tri(M, p, q, [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 0.2, (p[2] + q[2]) / 2], [0, 0], [1, 0], [0.5, 1], 'plaster', [0, 0, 1], 1, 14, cols[(k + ci) % cols.length]);
          }
        });
      } else if (key === 'totems') {
        // тотемы у входа: столб, раскрашенные пояса, клюв наверху
        for (const s of [-1.15, 1.15]) {
          const p = at(s, 0.45, g), cols = ['#c04a2a', '#2a7a6a', '#e0c050'].map(hexc);
          box(M, p[0] - 0.11, g, p[2] - 0.11, p[0] + 0.11, g + 1.9, p[2] + 0.11, 'log', 0);
          for (let k = 0; k < 3; k++) box(M, p[0] - 0.13, g + 0.55 + k * 0.45, p[2] - 0.13, p[0] + 0.13, g + 0.7 + k * 0.45, p[2] + 0.13, 'plaster', 14, cols[k]);
          box(M, p[0] - 0.05 + out[0] * 0.1, g + 1.62, p[2] - 0.05 + out[1] * 0.1, p[0] + 0.05 + out[0] * 0.3, g + 1.72, p[2] + 0.05 + out[1] * 0.3, 'plaster', 14, hexc('#e0a030'));
        }
      } else if (key === 'reeds') {
        for (let k = 0; k < 5; k++) {
          const t = hsh(k + 51), s = (t - 0.5) * (rf.rect.w + 1.5), p = at(s, 0.7 + hsh(k + 61) * 0.4, g), hgt = 0.7 + hsh(k + 71) * 0.5;
          for (const [ux, uz] of [[1, 0], [0, 1]]) P3.quad(M, [p[0] - ux * 0.16, g, p[2] - uz * 0.16], [p[0] + ux * 0.16, g, p[2] + uz * 0.16], [p[0] + ux * 0.2, g + hgt, p[2] + uz * 0.2], [p[0] - ux * 0.2, g + hgt, p[2] - uz * 0.2], [0, 0], [1, 1], 'plaster', [0, 0, 1], 1, 14, [[0.28, 0.32, 0.14], [0.28, 0.32, 0.14], [0.5, 0.5, 0.24], [0.5, 0.5, 0.24]]);
        }
      } else if (key === 'turrets') {
        // башенки по углам с острыми колпаками
        const corners = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
        corners.forEach(([px, pz], ci) => {
          if (ci % 2 && r.w * r.h < 30) return;
          const rad = 0.36, y0 = b - 0.8, y1 = b + 0.55, H = 1.25, n = 8, P = [], Rr = [];
          tube(M, [[px, y0, pz], [px, y1, pz]], [rad, rad], o.wtex, kind, null, n);
          for (let k = 0; k <= 4; k++) { const t = k / 4; P.push([px, y1 + H * t, pz]); Rr.push((rad + 0.12) * (1 - t)); }
          tube(M, [[px, y1 - 0.06, pz]].concat(P), [rad + 0.12].concat(Rr), o.tex, kind, null, n);
          box(M, px - 0.02, y1 + H - 0.05, pz - 0.02, px + 0.02, y1 + H + 0.35, pz + 0.02, 'ironbowl', kind);
        });
      } else if (key === 'finial') {
        const c = hexc(arg || '#e0c060');
        for (const p of (RS.apex || []).slice(0, 2)) {
          tube(M, [[p[0], p[1] - 0.1, p[2]], [p[0], p[1] + 0.25, p[2]], [p[0], p[1] + 0.38, p[2]], [p[0], p[1] + 0.75, p[2]]], [0.05, 0.05, 0.09, 0.0], 'plaster', kind, c, 6);
        }
      } else if (key === 'pearl') {
        const p = (RS.apex && RS.apex[0]) || [cx, b + 1, cz], c = hexc('#d8f8ff');
        tube(M, [[p[0], p[1] - 0.05, p[2]], [p[0], p[1] + 0.08, p[2]], [p[0], p[1] + 0.24, p[2]], [p[0], p[1] + 0.38, p[2]]], [0.0, 0.16, 0.16, 0.0], 'plaster', 15, c, 8);
        lights.push({ x: p[0], y: p[1] + 0.3, z: p[2], r: 4, col: [0.6, 0.95, 1], i: 0.8, night: 1 });
      } else if (key === 'glowcaps') {
        // светящиеся грибочки у стен
        for (let k = 0; k < 6; k++) {
          const s = (hsh(k + 81) - 0.5) * (r.w + 1), kk = 0.25 + hsh(k + 91) * 0.5, p = k < 3 ? at(s, kk, g) : [r.x - 0.3 - hsh(k) * 0.3, g, r.y + hsh(k + 7) * r.h];
          const hgt = 0.18 + hsh(k + 101) * 0.22, cr = 0.09 + hsh(k + 111) * 0.08, c = hexc(k % 2 ? '#70e0ff' : '#c080ff');
          box(M, p[0] - 0.025, g, p[2] - 0.025, p[0] + 0.025, g + hgt, p[2] + 0.025, 'plaster', 14, [0.85, 0.82, 0.72]);
          tube(M, [[p[0], g + hgt - 0.02, p[2]], [p[0], g + hgt + 0.03, p[2]], [p[0], g + hgt + 0.08, p[2]]], [cr, cr * 0.8, 0.0], 'plaster', 15, c, 7);
          if (k % 3 === 0) lights.push({ x: p[0], y: g + 0.4, z: p[2], r: 2.6, col: c, i: 0.7, night: 1 });
        }
      } else if (key === 'antlers') {
        // скрещённые резные доски на концах конька — «волчьи головы»
        for (const p of (RS.apex || []).slice(0, 2)) {
          const ax = rf.rect.w >= rf.rect.h ? [0, 1] : [1, 0];
          for (const s of [-1, 1]) tube(M, [[p[0] - ax[0] * 0.05 * s, p[1] - 0.25, p[2] - ax[1] * 0.05 * s], [p[0] + ax[0] * 0.25 * s, p[1] + 0.3, p[2] + ax[1] * 0.25 * s], [p[0] + ax[0] * 0.42 * s, p[1] + 0.55, p[2] + ax[1] * 0.42 * s]], [0.06, 0.055, 0.03], 'log', kind, null, 5);
        }
      } else if (key === 'hides') {
        // шкура на раме у стены
        const p = at(1.25, 0.06, g + 0.25), w = 0.42;
        P3.quad(M, [p[0] - side[0] * w, p[1], p[2] - side[1] * w], [p[0] + side[0] * w, p[1], p[2] + side[1] * w], [p[0] + side[0] * w * 0.8, p[1] + 1.0, p[2] + side[1] * w * 0.8], [p[0] - side[0] * w * 0.8, p[1] + 1.0, p[2] - side[1] * w * 0.8], [0, 1], [1, 0], 'hide', [out[0], 0, out[1]], 1, 0);
        for (const s of [-1, 1]) box(M, p[0] + side[0] * w * s - 0.025, g, p[2] + side[1] * w * s - 0.025, p[0] + side[0] * w * s + 0.025, g + 1.35, p[2] + side[1] * w * s + 0.025, 'log', 0);
      } else if (key === 'poles') {
        const p = (RS.apex && RS.apex[0]) || [cx, b + 1, cz];
        for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; tube(M, [[p[0] - Math.cos(a) * 0.12, p[1] - 0.4, p[2] - Math.sin(a) * 0.12], [p[0] + Math.cos(a) * 0.22, p[1] + 0.55, p[2] + Math.sin(a) * 0.22]], [0.045, 0.035], 'log', kind, null, 5); }
      } else if (key === 'feathers') {
        const p = (RS.apex && RS.apex[0]) || [cx, b + 1, cz], cols = ['#e04030', '#30a0e0', '#f0c030'].map(hexc);
        box(M, p[0] - 0.03, p[1] - 0.1, p[2] - 0.03, p[0] + 0.03, p[1] + 0.5, p[2] + 0.03, 'log', kind);
        for (let k = 0; k < 3; k++) { const a = k * 2.1; P3.tri(M, [p[0], p[1] + 0.42, p[2]], [p[0] + Math.cos(a) * 0.1, p[1] + 0.48, p[2] + Math.sin(a) * 0.1], [p[0] + Math.cos(a) * 0.32, p[1] + 1.0, p[2] + Math.sin(a) * 0.32], [0, 0], [1, 0], [1, 1], 'plaster', [Math.cos(a), 0.3, Math.sin(a)], 1, 14, cols[k]); }
      } else if (key === 'perch') {
        const p = at(-1.2, 0.6, g);
        box(M, p[0] - 0.04, g, p[2] - 0.04, p[0] + 0.04, g + 2.1, p[2] + 0.04, 'log', 0);
        box(M, p[0] - side[0] * 0.4 - 0.03, g + 1.9, p[2] - side[1] * 0.4 - 0.03, p[0] + side[0] * 0.4 + 0.03, g + 1.96, p[2] + side[1] * 0.4 + 0.03, 'log', 0);
      } else if (key === 'pipe') {
        // кривая жестяная труба (гоблины)
        const px = r.x + r.w * 0.7, pz = r.y + r.h * 0.4, h0 = RS.hAt ? RS.hAt(px, pz) : b + 0.5;
        tube(M, [[px, h0 - 0.3, pz], [px, h0 + 0.35, pz], [px + 0.18, h0 + 0.6, pz + 0.05], [px + 0.18, h0 + 1.0, pz + 0.05]], [0.09, 0.09, 0.09, 0.12], 'ironbowl', kind, null, 6);
      }
    }
  };
})(window.EOF);
