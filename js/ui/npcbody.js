'use strict';
// Тело жителей — то же, что у героя (js/ui/gait.js), только снаружи: поза по состоянию и движение фигуры на ходу.
// Состояние (одна буква, добавляется к облику: «npc_x~hmn0n3a.c») берётся из настоящих данных игры:
//   f — бежит в страхе (e.flee): руки работают, корпус вперёд; стоя — руки перед собой;
//   h — ранен (здоровья меньше 45%): хромает на правую ногу, рука прижата к боку;
//   g — говорит с героем (идёт печать ответа в разговоре): жесты руками, кивок;
//   c — мёрзнет (тот же холод, что и у героя: край, зима, метель, ночь): обхватил себя, плечи подняты;
//   r — под дождём: сутулится, без капюшона — прикрывает лицо ладонью;
//   x — жара (пустыня, летний полдень): обмахивается ладонью;
//   d — навеселе (черта «пьяница», вечер — в трактире): качается, ноги шире;
//   t — не спит глубокой ночью: плечи опущены, руки висят, голова книзу.
// Движение: подъём и опускание на каждом шаге (на снегу и в грязи — выше, в воде — ниже), хромой — проваливается
// на больную ногу, пьяный — качается; стоя — дышит; от удара — отшатывается.
(function (E) {
  const G = E.G, UI = E.UI;
  const env = { t: -1e9, key: null, cold: 0, rain: false, h: 12, hot: 0, dlg: null };
  function envOf(now) {
    const m = G.map;
    if (now - env.t < 400 && env.key === (m && m.key)) return env;
    env.t = now; env.key = m && m.key;
    const Gm = E.Gm, D = E.D;
    let w = 'none', se = 1, night = false, h = 12;
    try { w = m && m.outdoor ? Gm.weather() : 'none'; se = Gm.season(); night = Gm.night(); h = Gm.hour(); } catch (err) { /* */ }
    // холод — как Gm.coldLevel у героя, но для улицы вообще
    let c = 0;
    const b = m && D.biomes ? D.biomes[m.biome] : null;
    if (b && b.cold) c = b.cold;
    if (m && m.region && m.region.t < 0.3 && se === 3) c = Math.max(c, 1);
    if (w === 'blizzard' || w === 'blacksnow') c += 1;
    if (night && c > 0) c += 0.5;
    env.cold = c;
    env.rain = w === 'rain' || w === 'storm' || w === 'ashrain';
    env.h = h;
    const clearSky = w === 'clear' || w === 'none';
    env.hot = m && clearSky && h >= 11 && h < 17 ? (m.biome === 'desert' || m.biome === 'volcanic' ? 1 : se === 1 && c < 0.5 ? 0.34 : 0) : 0;
    env.dlg = UI.stack ? UI.stack.find((x) => x && x.name === 'dialog') : null;
    return env;
  }
  const hsh = (a, b) => (E.U && E.U.hash ? E.U.hash(a, b) >>> 0 : (a * 2654435761 + b) >>> 0);

  UI.npcBody = function (e, now) {
    if (!e || e.kind !== 'npc' || e.dead || e.asleep || e.ghost || e.bath) return '';
    const m = G.map;
    if (!m) return '';
    if (e.flee) return 'f';
    if (e.mhp > 0 && e.hp > 0 && e.hp < e.mhp * 0.45) return 'h';
    const c = envOf(now);
    if (c.dlg && c.dlg.e === e && c.dlg.typing && c.dlg.typing()) return 'g';
    const t = E.TL[m.tiles[e.y * m.w + e.x]];
    const out = m.outdoor && !(t && t.indoor);
    const n = e.npc != null && E.Gm.npc ? E.Gm.npc(e.npc) : null;
    const tr = (n && n.traits) || [];
    if (out) {
      let cold = c.cold;
      if (n && E.Realms && E.Realms.raceOf(n) === 'dragonborn') cold -= 1;
      if (cold >= 1.5) return 'c';
      if (c.rain) return 'r';
      if (c.hot >= 1 || (c.hot > 0 && hsh(e.npc || e.id, 77) % 3 === 0)) return 'x';
    }
    if (tr.includes('drunk') && (c.h >= 20 || c.h < 3)) return 'd';
    if ((c.h >= 23 || c.h < 5) && !e.guard) return 't';
    return '';
  };

  // смещение фигуры за этот кадр: { dx, dy, dz } в мировых единицах (1 клетка)
  const SURF_LIFT = { snow: 1.5, mud: 1.4, sand: 1.2, water: 0.55, ice: 0.6, stone: 1.05, floor: 0.9, path: 1, ground: 1 };
  UI.npcMotion = function (e, s, now, moving, hd, st, hit) {
    const r = { dx: 0, dy: 0, dz: 0 };
    const m = G.map;
    const sf = m && UI.gaitSurf ? UI.gaitSurf(m, e.x, e.y) : 'ground';
    if (moving && s) {
      const k = s.t0 ? Math.min(1, (now - s.t0) / (s.dur || 110)) : 1;
      const odd = s.step % 2 ? 1 : -1;
      // корпус выше всего посреди шага, ниже всего — когда ступня встаёт
      const up = 0.5 - 0.5 * Math.cos(2 * Math.PI * k), arc = Math.sin(Math.PI * k);
      let amp = 0.016 * (SURF_LIFT[sf] || 1) * (st === 'f' ? 1.5 : st === 't' ? 0.7 : 1);
      r.dy = amp * up - (sf === 'water' ? 0.05 : sf === 'mud' ? 0.015 : 0);
      // хромает: на больную ногу проседает
      if (st === 'h' && odd > 0) r.dy -= 0.03 * arc;
      // качка вбок — к опорной ноге; у пьяного — шире, на льду — неровно
      let side = odd * 0.01 * arc * (st === 'd' ? 3.5 : sf === 'ice' ? 2 : 1);
      if (st === 'h') side += 0.012 * odd * arc;
      r.dx += -Math.sin(hd) * side; r.dz += Math.cos(hd) * side;
    } else {
      // стоя: дыхание (после бега и в страхе — чаще) и лёгкое покачивание
      const ph = now / (st === 'f' ? 420 : st === 'x' ? 620 : 900) + (e.id || 0) * 1.7;
      r.dy = Math.sin(ph) * (st === 'f' ? 0.006 : 0.003);
      if (st === 'd') { const sw = Math.sin(now / 760 + (e.id || 0)) * 0.03; r.dx += -Math.sin(hd) * sw; r.dz += Math.cos(hd) * sw; }
      if (st === 'c') r.dy += Math.sin(now / 45 + (e.id || 0)) * 0.0025; // дрожит
    }
    // удар: отшатнулся от героя
    if (hit && G.P) {
      const t = Math.min(1, (now - (G.hitEntT || 0)) / 240), k = (1 - t) * (1 - t) * 0.08;
      const ax = e.x - G.P.x, ay = e.y - G.P.y, l = Math.hypot(ax, ay) || 1;
      r.dx += ax / l * k; r.dz += ay / l * k;
    }
    return r;
  };
})(window.EOF);
