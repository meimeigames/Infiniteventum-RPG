'use strict';
// Видимая магия в 3D: искры и обломки, следы снарядов, вспышки попаданий, лучи и молнии (ломаные),
// кольца по земле, облака яда и тлена, стены огня, инея, камня и шипов, сферы, что кружат вокруг героя.
// Всё светится само (особый вид вершин, kind 16) и даёт свет вокруг. Строится заново каждый кадр.
(function (E) {
  const UI = E.UI, G = E.G, Gfx = E.Gfx, U = E.U;
  let H = null, last = 0;
  const W = [1, 1, 1];
  UI.vfxMesh = function (nowMs, lights, ox, oz) {
    const P3 = Gfx.P3, RT = E.RT, SC = E.Schools, V3 = UI.V3, P = G.P, m = G.map;
    if (H) { P3.free(H); H = null; }
    if (!RT || !SC || !V3 || !V3.camPos || !m) return null;
    const VFX = RT.vfx || [];
    const now = nowMs / 1000, dt = Math.min(0.05, last ? now - last : 0.016);
    last = now;
    const COL = SC.COL;
    const v = V3.view || { gox: 0, goz: 0 };
    const gy = (x, z) => (UI.Hgt && UI.Hgt.groundAt ? UI.Hgt.groundAt(v.gox + x, v.goz + z) : 0);
    const cam = V3.camPos, yaw = V3.yaw || 0, R = [Math.cos(yaw), 0, Math.sin(yaw)];
    const M = P3.mesh();
    let nq = 0;
    const tint = (c, k) => [Math.min(2, c[0] * k), Math.min(2, c[1] * k), Math.min(2, c[2] * k)];
    // квадрат лицом к камере
    const sprite = (x, y, z, s0, col) => { if (s0 <= 0.004) return; const s = s0 * 1.35; nq++; P3.quad(M, [x - R[0] * s, y - s, z - R[2] * s], [x + R[0] * s, y - s, z + R[2] * s], [x + R[0] * s, y + s, z + R[2] * s], [x - R[0] * s, y + s, z - R[2] * s], [0, 0], [1, 1], 'flame', [0, 1, 0], 1, 16, col); };
    // плоский квадрат на земле
    const flat = (x, y, z, s0, col) => { const s = s0 * 1.35; nq++; P3.quad(M, [x - s, y, z + s], [x + s, y, z + s], [x + s, y, z - s], [x - s, y, z - s], [0, 0], [1, 1], 'flame', [0, 1, 0], 1, 16, col); };
    // отрезок-лента лицом к камере
    const strip = (a, b, w, col) => {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], mid = [(a[0] + b[0]) / 2 - cam.x, (a[1] + b[1]) / 2 - cam.y, (a[2] + b[2]) / 2 - cam.z];
      let s = [d[1] * mid[2] - d[2] * mid[1], d[2] * mid[0] - d[0] * mid[2], d[0] * mid[1] - d[1] * mid[0]];
      const l = Math.hypot(s[0], s[1], s[2]) || 1; s = [s[0] / l * w, s[1] / l * w, s[2] / l * w];
      nq++; P3.quad(M, [a[0] - s[0], a[1] - s[1], a[2] - s[2]], [a[0] + s[0], a[1] + s[1], a[2] + s[2]], [b[0] + s[0], b[1] + s[1], b[2] + s[2]], [b[0] - s[0], b[1] - s[1], b[2] - s[2]], [2, 0], [2.999, 1], 'flame', [0, 1, 0], 1, 16, col);
    };
    // матовые частицы (вид 23): освещены, как земля, а не светятся; в целой части loc.x — непрозрачность
    const opN = (op) => Math.max(0, Math.min(8, Math.round(op * 8)));
    const msprite = (x, y, z, s0, col, op) => { const n = opN(op); if (s0 <= 0.004 || !n) return; const s = s0 * 1.35; nq++; P3.quad(M, [x - R[0] * s, y - s, z - R[2] * s], [x + R[0] * s, y - s, z + R[2] * s], [x + R[0] * s, y + s, z + R[2] * s], [x - R[0] * s, y + s, z - R[2] * s], [n, 0], [n + 0.999, 1], 'flame', [0, 0, 1], 1, 23, col); };
    const mflat = (x, y, z, sx, sz, a, col, op) => { const n = opN(op); if (!n) return; const c = Math.cos(a), si = Math.sin(a); const P = (u, v) => [x + u * c - v * si, y, z + u * si + v * c]; nq++; P3.quad(M, P(-sx, sz), P(sx, sz), P(sx, -sz), P(-sx, -sz), [n, 2], [n + 0.999, 2.999], 'flame', [0, 1, 0], 1, 23, col); };
    stepFx(now, dt, m, gy);
    const light = (x, y, z, col, r, i) => { if (lights.length < 40) lights.unshift({ x: ox + x, y, z: oz + z, r, col, i }); };
    // ---------- частицы и прочее ----------
    for (let i = VFX.length - 1; i >= 0; i--) {
      const f = VFX[i], age = now - f.t0, k = age / f.life;
      if (k >= 1 || age < -1) { VFX.splice(i, 1); continue; }
      if (f.k === 'p') {
        f.vy -= (f.grav == null ? 1.5 : f.grav) * dt;
        if (f.drag) { const dk = Math.max(0, 1 - f.drag * dt); f.vx *= dk; f.vy *= dk; f.vz *= dk; }
        f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
        const g = gy(f.x, f.z); if (f.y < g + 0.02) { f.y = g + 0.02; f.vy *= -0.3; f.vx *= 0.6; f.vz *= 0.6; }
        if (f.matte) { msprite(f.x, f.y, f.z, f.size * (1 + k * (f.grow || 0)), f.col, (f.op == null ? 1 : f.op) * (1 - k * k)); continue; }
        sprite(f.x, f.y, f.z, f.size * (1 - k * 0.7), tint(f.col, 1.25 - k * 0.6));
      } else if (f.k === 'beam') {
        const segs = f.jag ? 7 : 1, w = f.w * (1 - k * 0.6), col = tint(f.col, 1.6 - k);
        let prev = f.a;
        for (let s = 1; s <= segs; s++) {
          const t = s / segs, j = f.jag && s < segs ? 0.28 : 0;
          const p = [f.a[0] + (f.b[0] - f.a[0]) * t + (Math.random() - 0.5) * j, f.a[1] + (f.b[1] - f.a[1]) * t + (Math.random() - 0.5) * j, f.a[2] + (f.b[2] - f.a[2]) * t + (Math.random() - 0.5) * j];
          strip(prev, p, w, col); strip(prev, p, w * 0.35, [1.4, 1.4, 1.4]);
          prev = p;
        }
      } else if (f.k === 'ring') {
        const r = f.r * (0.2 + k * 0.9), n = 28, y = gy(f.x, f.z) + 0.06, col = tint(f.col, 1.5 - k);
        for (let s = 0; s < n; s++) { const a = s / n * Math.PI * 2; flat(f.x + Math.cos(a) * r, y + Math.sin(a * 3 + now * 9) * 0.02, f.z + Math.sin(a) * r, 0.09 * (1 - k * 0.5), col); }
      } else if (f.k === 'light') {
        light(f.x, f.y, f.z, f.col, f.r * (1 - k * 0.5), f.i * (1 - k));
      } else if (f.k === 'cloud') {
        if (Math.random() < 0.7) for (let s = 0; s < 3; s++) { const a = Math.random() * Math.PI * 2, rr = Math.random() * f.r; SC.fx.part(f.x + Math.cos(a) * rr, gy(f.x, f.z) + 0.1 + Math.random() * 0.4, f.z + Math.sin(a) * rr, (Math.random() - 0.5) * 0.3, 0.25, (Math.random() - 0.5) * 0.3, 1.2, 0.14, f.col, { grav: -0.05 }); }
        if (Math.random() < 0.2) light(f.x, gy(f.x, f.z) + 0.5, f.z, f.col, f.r + 1, 0.6);
      }
    }
    // ---------- стены и опасные клетки ----------
    for (const h of SC.hazards || []) {
      if (h.key !== m.key) continue;
      const el = h.a.el, col = COL[el] || W, x = h.x + 0.5, z = h.y + 0.5, g = gy(x, z);
      if (el === 'fire') { for (let s = 0; s < 3; s++) sprite(x + Math.sin(now * 7 + h.x * 3 + s) * 0.25, g + 0.15 + ((now * 1.6 + s * 0.33 + h.y * 0.17) % 1) * 0.9, z + Math.cos(now * 5 + h.y * 2 + s) * 0.25, 0.12, tint(col, 1.4)); if ((h.x + h.y) % 2 === 0) light(x, g + 0.6, z, col, 3.5, 1.1); }
      else if (el === 'ice') { for (let s = 0; s < 4; s++) { const a = s * 1.7 + h.x; flat(x + Math.cos(a) * 0.3, g + 0.04, z + Math.sin(a) * 0.3, 0.14, tint(col, 1.1)); } sprite(x, g + 0.25 + Math.sin(now * 3 + h.x) * 0.05, z, 0.06, [1.3, 1.4, 1.5]); }
      else { const spk = el === 'nature' ? [0.3, 0.7, 0.25] : el === 'earth' ? [0.55, 0.45, 0.35] : col; for (let s = 0; s < 3; s++) { const a = s * 2.1 + h.y; const bx = x + Math.cos(a) * 0.25, bz = z + Math.sin(a) * 0.25; strip([bx, g, bz], [bx, g + 0.55, bz], 0.06, spk); } }
    }
    // ---------- сферы вокруг героя ----------
    const o = P && P.orbit;
    if (o && now < o.until) {
      const px = P.posX != null ? P.posX : P.x + 0.5, pz = P.posY != null ? P.posY : P.y + 0.5, py = gy(px, pz) + 0.75;
      for (let s = 0; s < o.n; s++) { const a = now * 2.4 + s / o.n * Math.PI * 2; const x = px + Math.cos(a) * 0.95, z = pz + Math.sin(a) * 0.95; sprite(x, py + Math.sin(now * 3 + s) * 0.08, z, 0.11, tint(COL[o.el] || W, 1.5)); if (Math.random() < 0.3) SC.fx.part(x, py, z, 0, 0, 0, 0.3, 0.05, COL[o.el] || W, { grav: 0 }); }
      light(px, py, pz, COL[o.el] || W, 4, 0.9);
    }
    // следы на снегу, песке и в грязи: медленно заплывают
    for (let i = PRINTS.length - 1; i >= 0; i--) {
      const f = PRINTS[i], k = (now - f.t0) / f.life;
      if (k >= 1 || f.key !== m.key) { PRINTS.splice(i, 1); continue; }
      mflat(f.x, f.y, f.z, 0.07, 0.12, f.a, f.col, f.op * (1 - k * k));
    }
    // светлячки тёплой ночью: над травой лениво плывут и мигают тёплые точки (как в летнюю ночь у моря).
    // Стоят по клеткам мира, а не возле героя: идёшь — проходишь сквозь их рой
    const Time = E.Time;
    if (m.outdoor && !m.dimName && Time && G.S) {
      const tt = G.S.time, hr = (tt % 1440) / 60, se = Time.season(tt);
      const w = E.Sim && E.Sim.weather && m.rid != null ? E.Sim.weather(m.rid, tt) : 'clear';
      const nk = hr >= 21 || hr < 4 ? 1 : hr >= 20 ? hr - 20 : hr < 5 ? 5 - hr : 0;
      const cool = m.region && m.region.t < 0.35;
      const dens = (se === 1 ? 0.14 : se === 0 || se === 2 ? 0.05 : 0) * nk * (w === 'clear' || w === 'cloudy' ? 1 : 0) * (cool ? 0 : 1);
      if (dens > 0.002) {
        const cx = Math.floor(cam.x), cz = Math.floor(cam.z);
        const hc = (x, z) => { let h = (x * 374761393 + z * 668265263 + 977) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
        let lit = 0;
        for (let dz = -10; dz <= 10; dz++) for (let dx = -10; dx <= 10; dx++) {
          const X = cx + dx, Z = cz + dz, h = hc(X, Z);
          if (h > dens) continue;
          const ph = h / dens * 97;
          const x = X + 0.5 + Math.sin(now * 0.37 + ph) * 0.45, z = Z + 0.5 + Math.cos(now * 0.29 + ph * 1.3) * 0.45;
          const y = gy(x, z) + 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.5 + ph * 2));
          const bl = Math.sin(now * 1.6 + ph * 5);
          if (bl < 0.15) continue;
          sprite(x, y, z, 0.032, [1.6 * bl, 1.5 * bl, 0.45 * bl]);
          if (bl > 0.85 && lit < 4 && dx * dx + dz * dz < 30) { lit++; light(x, y, z, [0.9, 0.95, 0.4], 1.6, 0.35 * bl); }
        }
      }
    }
    if (!nq) return null;
    H = P3.upload(M);
    return H;
  };
  // ---------- шаги и погода у ног: пыль, снежная крошка, брызги, грязь, следы; капли дождя о землю ----------
  // Что поднимается из-под ног — по клетке, на которой стоишь; в сырую погоду пыль не встаёт, а земля чавкает.
  const PRINTS = [];
  const DUSTY = { SAND: [0.78, 0.68, 0.48], DUNE: [0.84, 0.72, 0.5], ASH: [0.42, 0.4, 0.4], ROAD: [0.55, 0.47, 0.36], MOONDUST: [0.7, 0.7, 0.74], RUBBLE: [0.55, 0.52, 0.48], STONES: [0.55, 0.52, 0.48], SOIL: [0.45, 0.36, 0.26], FIELD: [0.5, 0.42, 0.3], CRATER: [0.5, 0.48, 0.5] };
  const SNOWY = { SNOW: [0.9, 0.93, 0.98], DRIFT: [0.92, 0.95, 1], BLACKSNOW: [0.2, 0.2, 0.23] };
  const WET = { WATER: 1, SHALLOW: 1, STREAM: 1, BOG: 1, MIRRORWATER: 1, SPRING: 1 };
  const MUDDY = { MUD: [0.3, 0.23, 0.16], SWAMP: [0.26, 0.28, 0.18], REEDS: [0.28, 0.3, 0.2] };
  const PRINTOK = { SAND: [0.58, 0.4, 0.17], DUNE: [0.62, 0.43, 0.19], SNOW: [0.5, 0.58, 0.74], DRIFT: [0.5, 0.58, 0.76], BLACKSNOW: [0.1, 0.1, 0.12], MUD: [0.18, 0.13, 0.09], ASH: [0.25, 0.24, 0.24], MOONDUST: [0.45, 0.45, 0.5], SOIL: [0.3, 0.23, 0.16], FIELD: [0.32, 0.25, 0.17] };
  const ST = { w: null, key: null, foot: 0, x: 0, z: 0 };
  UI.vfxPrints = () => PRINTS;
  // что поднимается из-под одной ноги (героя, жителя, зверя): k — сколько (крупный зверь — больше), print — оставить след
  function footFx(m, gy, fx, fz, dx, dz, run, k0, now, a, wetNow, noPrint) {
    const SC = E.Schools, part = SC.fx.part, TL = E.TL;
    const tileKey = (x, z) => { const tx = Math.floor(x), tz = Math.floor(z); if (tx < 0 || tz < 0 || tx >= m.w || tz >= m.h) return null; const t = TL[m.tiles[tz * m.w + tx]]; return t ? t : null; };
    run *= k0;
    const t = tileKey(fx, fz), key = t && t.key, g = gy(fx, fz);
    const outdoor = m.outdoor && t && !t.indoor;
    const r = Math.random;
    if (key && WET[key]) {
      // брызги: капли вверх и в стороны, по воде кольцо
      for (let k = 0; k < 9 * run; k++) part(fx, g + 0.05, fz, (r() - 0.5) * 1.2, 0.9 + r() * 1.1, (r() - 0.5) * 1.2, 0.5 + r() * 0.3, 0.035 + r() * 0.025, [0.78, 0.85, 0.92], { grav: 6, matte: 1, op: 0.9 });
      for (let k = 0; k < 12; k++) { const aa = k / 12 * Math.PI * 2; part(fx + Math.cos(aa) * 0.06, g + 0.02, fz + Math.sin(aa) * 0.06, Math.cos(aa) * 0.55, 0, Math.sin(aa) * 0.55, 0.55, 0.022, [0.7, 0.78, 0.86], { grav: 0, drag: 2.5, matte: 1, op: 0.7 }); }
    } else if (key && MUDDY[key] || (outdoor && wetNow[0] > 0.45 && key && (DUSTY[key] || key === 'GRASS'))) {
      const col = MUDDY[key] || [0.3, 0.25, 0.18];
      for (let k = 0; k < 5; k++) part(fx, g + 0.03, fz, (r() - 0.5) * 0.7, 0.5 + r() * 0.6, (r() - 0.5) * 0.7, 0.4 + r() * 0.2, 0.02 + r() * 0.015, col, { grav: 6, matte: 1 });
    } else if (key && SNOWY[key]) {
      for (let k = 0; k < 6 * run; k++) part(fx, g + 0.04, fz, (r() - 0.5) * 0.6, 0.3 + r() * 0.5, (r() - 0.5) * 0.6, 0.6 + r() * 0.4, 0.03 + r() * 0.025, SNOWY[key], { grav: 1.8, matte: 1, op: 0.9 });
    } else if (key && DUSTY[key] && !(outdoor && wetNow[0] > 0.2)) {
      // пыль: облачко ползёт низко, растёт и тает; на бегу — гуще
      const n = Math.round((key === 'SAND' || key === 'DUNE' || key === 'ASH' || key === 'MOONDUST' ? 4 : 2) * run);
      for (let k = 0; k < n; k++) part(fx + (r() - 0.5) * 0.15, g + 0.05 + r() * 0.06, fz + (r() - 0.5) * 0.15, (r() - 0.5) * 0.35 - dx * 0.1, 0.12 + r() * 0.15, (r() - 0.5) * 0.35 - dz * 0.1, 0.9 + r() * 0.7, 0.05 + r() * 0.04, DUSTY[key], { grav: -0.05, drag: 1.5, matte: 1, grow: 2.2, op: 0.55 });
    }
    // след остаётся там, где земля мягкая
    let pc = key && PRINTOK[key];
    if (!pc && outdoor && wetNow[0] > 0.45 && key && (key === 'ROAD' || key === 'GRASS')) pc = [0.22, 0.18, 0.13];
    if (!pc && outdoor && wetNow[2] > 0.5 && key && !WET[key]) pc = [0.5, 0.58, 0.74];
    if (pc && !noPrint) { PRINTS.push({ key: m.key, x: fx, y: g + 0.05, z: fz, a, col: pc, op: 0.9, t0: now, life: key === 'MUD' ? 240 : 120 }); if (PRINTS.length > 90) PRINTS.shift(); }
  }
  // жители и звери: каждый шаг — по пройденному пути; рядом с камерой и не чаще, чем надо
  const ENT = new Map();
  UI.vfxEntStep = function (e, x, z, moving) {
    const SC = E.Schools, V3 = UI.V3, m = G.map;
    if (!SC || !SC.fx || !V3 || !V3.camPos || !m || e.ghost || e.flying) return;
    let s = ENT.get(e.id);
    if (!s || s.key !== m.key) { s = { key: m.key, x, z, foot: 0 }; ENT.set(e.id, s); if (ENT.size > 400) ENT.clear(); return; }
    const dx = x - s.x, dz = z - s.z, dl = Math.hypot(dx, dz);
    if (dl > 3) { s.x = x; s.z = z; return; }
    const big = e.big || (e.hpMax || e.hp || 0) > 60 ? 1.5 : 1;
    if (!moving || dl < 0.75 * big) return;
    s.x = x; s.z = z; s.foot ^= 1;
    if (Math.abs(x - V3.camPos.x) + Math.abs(z - V3.camPos.z) > 14) return;
    const v = V3.view || { gox: 0, goz: 0 };
    const gy = (x, z) => (UI.Hgt && UI.Hgt.groundAt ? UI.Hgt.groundAt(v.gox + x, v.goz + z) : 0);
    const side = s.foot ? 1 : -1, ux = dx / dl, uz = dz / dl;
    footFx(m, gy, x - uz * 0.1 * side, z + ux * 0.1 * side, ux, uz, 0.6 * big, 1, performance.now() / 1000, Math.atan2(dz, dx) + Math.PI / 2, V3.wetOf ? V3.wetOf(m, G.S.time) : [0, 0, 0, 0], big < 1.2 && e.kind !== 'npc');
  };
  function stepFx(now, dt, m, gy) {
    const RT = E.RT, P = G.P, SC = E.Schools, V3 = UI.V3;
    if (!RT || !P || !SC || !SC.fx || !m) return;
    const part = SC.fx.part, TL = E.TL;
    const px = P.posX != null ? P.posX : P.x + 0.5, pz = P.posY != null ? P.posY : P.y + 0.5;
    const tileKey = (x, z) => { const tx = Math.floor(x), tz = Math.floor(z); if (tx < 0 || tz < 0 || tx >= m.w || tz >= m.h) return null; const t = TL[m.tiles[tz * m.w + tx]]; return t ? t : null; };
    const wetNow = V3 && V3.wetOf ? V3.wetOf(m, G.S.time) : [0, 0, 0, 0];
    if (ST.key !== m.key || ST.w == null) { ST.key = m.key; ST.w = RT.walked || 0; ST.x = px; ST.z = pz; }
    const w = RT.walked || 0;
    if (w - ST.w > 0.82) {
      const dx = px - ST.x, dz = pz - ST.z, dl = Math.hypot(dx, dz) || 1;
      const a = Math.atan2(dz, dx) + Math.PI / 2, side = ST.foot ? 1 : -1;
      ST.w = w; ST.foot ^= 1; ST.x = px; ST.z = pz;
      const fx = px + (-dz / dl) * 0.11 * side, fz = pz + (dx / dl) * 0.11 * side;
      footFx(m, gy, fx, fz, dx / dl, dz / dl, (RT.sprint || P.sprint) ? 1.6 : 1, 1, now, a, wetNow);
    }
    // капли дождя бьют о землю вокруг: только там, где над головой небо
    const PS = V3 && V3.prec;
    if (PS && PS.kind === 1 && PS.I > 0.05 && m.outdoor && !m.dimName && V3.camPos) {
      const n = Math.min(6, PS.I * 5 * Math.min(3, dt * 60));
      const yaw = V3.yaw || 0, fx0 = Math.sin(yaw), fz0 = -Math.cos(yaw);
      for (let k = 0; k < n; k++) {
        if (Math.random() > n - k) break;
        const d = 1 + Math.random() * 7, s = (Math.random() - 0.5) * d * 1.4;
        const x = V3.camPos.x + fx0 * d - fz0 * s, z = V3.camPos.z + fz0 * d + fx0 * s;
        const t = tileKey(x, z); if (!t || t.indoor || !t.walk) continue;
        const g = gy(x, z), wt = WET[t.key];
        for (let j = 0; j < (wt ? 2 : 3); j++) part(x, g + 0.03, z, (Math.random() - 0.5) * 0.5, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.5, 0.22, 0.014, [0.72, 0.78, 0.88], { grav: 7, matte: 1, op: 0.7 });
      }
    }
  }
  // след заклинания в полёте и вспышка, где оно кончилось
  const RT = E.RT;
  if (RT) {
    RT.onSpellEnd = function (s) {
      const SC = E.Schools; if (!SC) return;
      SC.fx.burstFx(s.x, s.y, s.z, s.el || 'arcane', s.big ? 34 : 18, s.big ? 4 : 2.5, s.big ? 0.1 : 0.07);
    };
    RT.spellTrail = function (s) {
      const SC = E.Schools; if (!SC) return;
      const c = SC.COL[s.el] || SC.COL.arcane;
      for (let k = 0; k < (s.big ? 3 : 2); k++) SC.fx.part(s.x + (Math.random() - 0.5) * 0.08, s.y + (Math.random() - 0.5) * 0.08, s.z + (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4 + (s.el === 'fire' ? 0.6 : 0), (Math.random() - 0.5) * 0.4, 0.3 + Math.random() * 0.2, (s.big ? 0.09 : 0.06) * (0.6 + Math.random() * 0.6), c, { grav: s.el === 'earth' ? 4 : 0 });
    };
  }
})(window.EOF);
