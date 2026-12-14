'use strict';
// Защита в бою (живой мир, вид из глаз): блок, парирование, уклонение.
//   Блок — держи Ctrl: удар того, кто перед тобой (в пределах ~75° от взгляда), принимается на щит, оружие или руки.
//     Щитом гасится 75% удара, оружием — 50%, голыми руками — 25%; щит и оружие от этого изнашиваются.
//     В блоке идёшь вдвое медленнее; стрелы держит только щит.
//   Парирование — подставить блок в последний миг (меньше 0,25 с до удара) с оружием или щитом: удар не проходит,
//     противник сбит с ритма (не бьёт ещё пару ходов мира), а твой ответный удар в ближайшие 1,5 с — в полторы силы.
//   Уклонение — дважды быстро нажми A, D или S: рывок вбок или назад; 0,35 с удары и стрелы проходят мимо.
//     Потом нужно перевести дух (0,9 с); в топи, в воде, под грузом, в паутине и оглушённым — не увернуться.
(function (E) {
  const G = E.G, Gm = E.Gm, U = E.U, RT = E.RT, Cb = E.Combat;
  if (!RT || !Cb) return;
  const now = () => performance.now();
  const DODGE_MS = 260, IFRAME_MS = 350, DODGE_CD = 900, PARRY_MS = 250, RIPOSTE_MS = 1500, DODGE_LEN = 1.15;
  RT.blockOn = false; RT.blockT0 = 0; RT.blockK = 0; RT.parryT = -1e9; RT.blockHitT = -1e9; RT.dodgeT = -1e9; RT.dodgeDir = 0; RT.dash = null;

  const isShield = (it) => !!(it && (/shield|buckler/.test(it.b || '') || (E.D.items[it.b] && E.D.items[it.b].slot === 'off' && E.D.items[it.b].def)));
  // чем закрываешься: щит во второй руке, иначе оружие в руке, иначе руки
  RT.guardItem = function () {
    const P = G.P;
    if (!P) return { k: 'hand', it: null };
    if (isShield(P.eq.off)) return { k: 'shield', it: P.eq.off };
    const w = P.eq.hand;
    if (w && w.dmg && !w.range) return { k: 'weapon', it: w };
    return { k: 'hand', it: null };
  };
  const ok = () => RT.on && RT.active && RT.active() && RT.is3D();

  RT.setBlock = function (on) {
    if (on && !ok()) on = false;
    if (on === RT.blockOn) return;
    RT.blockOn = on;
    if (on) RT.blockT0 = now();
    if (E.UI) E.UI.animUntil = Math.max(E.UI.animUntil || 0, now() + 300);
  };

  // уклонение: dir — 'L', 'R', 'B' (по взгляду)
  RT.dodge = function (dir) {
    const P = G.P, t = now();
    if (!ok() || !P || RT.busy() || RT.jy > 0) return false;
    if (t - RT.dodgeT < DODGE_CD) return false;
    const m = G.map, tl = E.TL[m.tiles[P.y * m.w + P.x]];
    if (Gm.hasFx('webbed') || Gm.hasFx('stun')) return false;
    if (tl && tl.cost > 1) { Gm.msg('Ноги вязнут — не увернуться.', '#a0a0a0'); RT.dodgeT = t - DODGE_CD + 300; return false; }
    if (Gm.weight && Gm.cap && Gm.weight() > Gm.cap()) { Gm.msg('С такой ношей не увернуться.', '#a0a0a0'); RT.dodgeT = t - DODGE_CD + 300; return false; }
    const yaw = E.UI.V3 ? E.UI.V3.yaw : 0, sy = Math.sin(yaw), cy = Math.cos(yaw);
    // вправо по взгляду — (cos, sin), назад — (−sin, cos)
    const v = dir === 'L' ? [-cy, -sy] : dir === 'R' ? [cy, sy] : [-sy, cy];
    RT.dodgeT = t; RT.dodgeDir = dir === 'L' ? -1 : dir === 'R' ? 1 : 0;
    RT.dash = { v, t0: t, done: 0 };
    RT.setBlock(false);
    if (E.UI.sfx) E.UI.sfx('swing', null);
    return true;
  };
  // какую долю рывка пройти за dt: быстро в начале, мягко в конце
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  RT.dashStep = function () {
    const d = RT.dash;
    if (!d) return null;
    const k = Math.min(1, (now() - d.t0) / DODGE_MS), want = easeOut(k) * DODGE_LEN, step = want - d.done;
    d.done = want;
    if (k >= 1) RT.dash = null;
    return step > 0 ? [d.v[0] * step, d.v[1] * step] : null;
  };

  // в блоке — шаг вдвое медленнее
  const speed0 = RT.speed;
  RT.speed = function () { const v = speed0.apply(this, arguments); return RT.blockOn ? v * 0.5 : v; };
  // удар рукой снимает блок (а не бьёт из-за щита); блок снова — нажми Ctrl
  const atk0 = RT.attack;
  RT.attack = function () { if (RT.blockOn) RT.setBlock(false); return atk0.apply(this, arguments); };

  // перед тобой ли он: угол между взглядом и направлением на него
  function facing(e) {
    const P = G.P, yaw = E.UI.V3 ? E.UI.V3.yaw : 0;
    const dx = e.x + 0.5 - (P.posX != null ? P.posX : P.x + 0.5), dz = e.y + 0.5 - (P.posY != null ? P.posY : P.y + 0.5);
    const l = Math.hypot(dx, dz) || 1;
    return (dx * Math.sin(yaw) - dz * Math.cos(yaw)) / l > Math.cos(1.3);
  }

  const ma0 = Cb.monAttack;
  Cb.monAttack = function (e, ranged) {
    const P = G.P;
    if (!P || !RT.on || (e.kind === 'npc' && !e.hostile && !e.duel)) return ma0.apply(this, arguments);
    // зверь ещё переводит дух — удара не будет (то же правило, что в js/game/realtime.js)
    if (RT.ticking && (e.atkWait || 0) > G.turn) return ma0.apply(this, arguments);
    const t = now();
    // увернулся
    if (t - RT.dodgeT < IFRAME_MS) {
      if (RT.ticking) e.atkWait = G.turn + (ranged ? 3 : 2);
      Gm.msg(ranged ? 'Ты уходишь с линии выстрела — мимо.' : 'Ты уворачиваешься от удара ' + U.gen(e.n) + '.', '#a0d0ff');
      Gm.cnt('dodged');
      return;
    }
    if (!RT.blockOn || !facing(e)) return ma0.apply(this, arguments);
    const g = RT.guardItem();
    if (ranged && g.k !== 'shield') return ma0.apply(this, arguments);
    // парирование: блок подставлен в последний миг
    if (!ranged && g.k !== 'hand' && t - RT.blockT0 < PARRY_MS) {
      if (RT.ticking) e.atkWait = G.turn + 4;
      e.parriedT = t; RT.parryT = t; RT.riposte = { id: e.id, until: t + RIPOSTE_MS };
      Cb.wear(g.it, 1);
      Gm.msg((g.k === 'shield' ? 'Ты отбиваешь удар щитом' : 'Ты парируешь удар') + ' — ' + U.cap(e.n) + ' теряет равновесие!', '#ffe080');
      if (E.UI.sfx) E.UI.sfx('hit', g.it, { tag: 'stone' });
      Gm.cnt('parried');
      G.hitEnt = e.id; G.hitEntT = t;
      return;
    }
    // блок: удар проходит, но ослабленный
    const k = g.k === 'shield' ? 0.75 : g.k === 'weapon' ? 0.5 : 0.25;
    const hp0 = Gm.hurtPlayer;
    let took = null;
    Gm.hurtPlayer = function (dmg) {
      const a = Array.prototype.slice.call(arguments);
      const left = Math.round(dmg * (1 - k));
      took = [dmg, left];
      a[0] = left;
      if (left <= 0) return;
      return hp0.apply(this, a);
    };
    try { ma0.apply(this, arguments); } finally { Gm.hurtPlayer = hp0; }
    if (took) {
      RT.blockHitT = t;
      if (g.it) Cb.wear(g.it, 1);
      Gm.msg((g.k === 'shield' ? 'Щит принимает удар' : g.k === 'weapon' ? 'Ты принимаешь удар на клинок' : 'Ты закрываешься руками') + ' (' + took[0] + ' → ' + took[1] + ').', '#c0d0e0');
      if (E.UI.sfx) E.UI.sfx('hit', g.it, { tag: g.k === 'hand' ? 'flesh' : 'stone' });
    }
  };

  // ответный удар после парирования — в полторы силы
  const pa0 = Cb.playerAttack;
  Cb.playerAttack = function (e, opts) {
    const r = RT.riposte;
    if (r && e && r.id === e.id && now() < r.until) {
      RT.riposte = null;
      opts = Object.assign({}, opts || {}, { mult: ((opts && opts.mult) || 1) * 1.5 });
      Gm.msg('Ответный удар!', '#ffe080');
    }
    return pa0.call(this, e, opts);
  };

  // плавность позы блока (для рук и камеры)
  const fr0 = RT.frame;
  let lastF = 0;
  RT.frame = function (t) {
    const r = fr0.apply(this, arguments);
    const dt = Math.min(0.1, (t - (lastF || t)) / 1000); lastF = t;
    if (RT.blockOn && !ok()) RT.setBlock(false);
    const tgt = RT.blockOn ? 1 : 0;
    RT.blockK += (tgt - RT.blockK) * (1 - Math.exp(-dt * 16));
    if (Math.abs(tgt - RT.blockK) < 0.002) RT.blockK = tgt;
    if (RT.blockK > 0 && RT.blockK < 1 || RT.dash) E.UI.animUntil = Math.max(E.UI.animUntil || 0, t + 40);
    return r;
  };

  // ---------- клавиши: Ctrl — блок (держать), двойное A / D / S — уклонение ----------
  const TAP = { KeyA: 'L', KeyD: 'R', KeyS: 'B', ArrowDown: 'B' };
  const lastTap = {};
  window.addEventListener('keydown', (ev) => {
    if (!ok()) return;
    if (ev.code === 'ControlLeft' || ev.code === 'ControlRight') { ev.preventDefault(); RT.setBlock(true); return; }
    const d = TAP[ev.code];
    if (d && !ev.repeat) {
      // время нажатия, а не обработки: в тяжёлом кадре второе нажатие могут обработать позже
      const t = ev.timeStamp || now();
      if (t - (lastTap[ev.code] || -1e9) < 280) { lastTap[ev.code] = -1e9; RT.dodge(d); } else lastTap[ev.code] = t;
    }
  }, true);
  window.addEventListener('keyup', (ev) => { if (ev.code === 'ControlLeft' || ev.code === 'ControlRight') RT.setBlock(false); }, true);
  window.addEventListener('blur', () => RT.setBlock(false));
})(window.EOF);
