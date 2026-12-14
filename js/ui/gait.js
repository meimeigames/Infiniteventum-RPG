'use strict';
// Походка и живое тело героя (вид из глаз).
// Не набор случайных покачиваний: каждое движение головы, рук и тела считается из того, что с героем
// на самом деле: как быстро он идёт, по чему ступает (снег, лёд, песок, топь, вода, камень), в гору
// или под гору, сколько несёт (вес сумки), насколько устал (истощение, голод, жажда, сонливость),
// ранен ли (мало здоровья — хромает на одну ногу), холодно ли ему (уровень холода мира), хмелен ли,
// напуган ли, идёт ли дождь, метёт ли метель, дует ли ветер, только что приземлился или получил удар.
//
// Состояния не переключаются щелчком: у каждого — свой вес, он плавно тянется к цели (смешение).
// Шаг — по пройденному пути (ноги не скользят: голова опускается ровно в миг касания ноги,
// а звук и пыль приходятся на тот же шаг). Порядок слоёв:
//   1) походка (каденция, длина шага, высота подъёма, перенос веса с ноги на ногу, хромота),
//   2) осанка (наклон под грузом и в гору, втянутая от холода и дождя голова, усталость),
//   3) дыхание (чаще после бега, в жару, со страху; глубже при усталости),
//   4) реакции (приземление по высоте прыжка, вздрагивание от удара, дрожь от холода и страха,
//      крен в повороте, качка во хмелю, ветер), 5) микродвижения стоя (перенос веса, редкий вздох).
// Итог — смещения камеры (вперёд/вбок/вверх, тангаж, крен), рук и позы тела; см. view3d.js, hand_gl.js, body_gl.js.
(function (E) {
  const UI = E.UI, G = E.G;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (cur, tgt, dt, rate) => cur + (tgt - cur) * (1 - Math.exp(-dt * rate));
  // что под ногами: по ключу клетки (как пыль и следы в js/ui/vfx3d.js)
  const SURF = {
    SNOW: 'snow', DRIFT: 'snow', BLACKSNOW: 'snow', ICE: 'ice', ICEROCK: 'ice', SAND: 'sand', DUNE: 'sand', ASH: 'sand', MOONDUST: 'sand',
    MUD: 'mud', SWAMP: 'mud', BOG: 'mud', REEDS: 'mud', SHALLOW: 'water', STREAM: 'water', SPRING: 'water', WATER: 'water', MIRRORWATER: 'water',
    STONES: 'stone', RUBBLE: 'stone', ROCKFLOOR: 'stone', COBBLE: 'stone', ROAD: 'path', SOIL: 'path', FIELD: 'path',
  };
  // как ступают по поверхности: длина шага (доля), подъём головы, тяжесть, качка
  const SK = {
    ground: { len: 1, lift: 1, heavy: 0, wob: 0 }, path: { len: 1, lift: 1, heavy: 0, wob: 0 }, stone: { len: 0.96, lift: 1.05, heavy: 0, wob: 0.15 },
    floor: { len: 1, lift: 0.9, heavy: 0, wob: 0 }, snow: { len: 0.78, lift: 1.55, heavy: 0.45, wob: 0.1 }, ice: { len: 0.76, lift: 0.55, heavy: 0.1, wob: 0.8 },
    sand: { len: 0.85, lift: 1.2, heavy: 0.3, wob: 0.15 }, mud: { len: 0.7, lift: 1.45, heavy: 0.7, wob: 0.25 }, water: { len: 0.66, lift: 1.3, heavy: 0.8, wob: 0.3 },
  };
  // рост и сложение народа: маленькие семенят, крупные ступают тяжело и широко
  const RACE = { halfling: { s: 0.8, m: 0.85 }, mousefolk: { s: 0.72, m: 0.7 }, bunny: { s: 0.86, m: 0.75 }, goblin: { s: 0.8, m: 0.8 }, fae: { s: 0.8, m: 0.65 }, dwarf: { s: 0.82, m: 1.25 }, orc: { s: 1.08, m: 1.3 }, giant: { s: 1.25, m: 1.6 }, taur: { s: 1.15, m: 1.4 }, dragonborn: { s: 1.06, m: 1.25 }, elf: { s: 1.03, m: 0.85 }, birdfolk: { s: 0.95, m: 0.7 }, catfolk: { s: 0.97, m: 0.8 }, kitsune: { s: 0.97, m: 0.8 }, lizard: { s: 1, m: 1.1 }, wolfkin: { s: 1.02, m: 1.05 } };

  const S = {
    t: 0, ph: 0, steps: 0, w0: null, spd: 0, run: 0, move: 0,
    tired: 0, hurt: 0, load: 0, cold: 0, fear: 0, drunk: 0, wet: 0, wind: 0, heat: 0, exert: 0,
    slope: 0, surf: 'ground', sk: Object.assign({}, SK.ground),
    land: 0, landT: -1e9, peak: 0, hit: 0, hitT: -1e9, hitDir: 1, hp0: null, yaw0: null, turn: 0,
    shift: 0, shiftT: 0, shiftTgt: 0, sigh: -1e9, breathPh: 0, nextSigh: 9,
  };
  UI.Gait = { S, SURF, SK };
  const surfAt = (m, x, y) => {
    if (!m || x < 0 || y < 0 || x >= m.w || y >= m.h) return 'ground';
    const t = E.TL[m.tiles[y * m.w + x]];
    if (!t) return 'ground';
    if (SURF[t.key]) return SURF[t.key];
    if (t.indoor || /FLOOR|BRIDGE|DOCK|PLANK|DECK/.test(t.key)) return 'floor';
    return 'ground';
  };
  UI.gaitSurf = surfAt;
  const has = (id) => !!(G.P && G.P.fx && G.P.fx.some((f) => f.id === id));

  // главный кадр: ctx = { now, moving, walked, yaw, ground(dx, dz) — высота земли рядом с героем, fwd:[x,z] }
  UI.gaitFrame = function (ctx) {
    const P = G.P, m = G.map, RT = E.RT, Gm = E.Gm;
    const now = ctx.now, dt = S.t ? clamp((now - S.t) / 1000, 0, 0.1) : 0;
    S.t = now;
    if (!P || !m) return null;
    const race = RACE[P.race] || { s: 1, m: 1 };
    // ---- скорость: по пройденному пути ----
    const walked = ctx.walked || 0, dw = S.w0 == null ? 0 : clamp(walked - S.w0, 0, 0.6);
    S.w0 = walked;
    const vNow = dt > 0 ? dw / dt : 0;
    S.spd = ease(S.spd, vNow, dt, 10);
    const runT = ctx.moving && RT && RT.run ? 1 : 0;
    S.run = ease(S.run, runT, dt, 5);
    S.move = ease(S.move, ctx.moving ? 1 : 0, dt, ctx.moving ? 9 : 6);
    // ---- состояние тела: только из настоящих чисел игры ----
    const hpK = P.mhp ? clamp(P.hp / P.mhp, 0, 1) : 1;
    const hungry = P.hunger != null ? clamp((20 - P.hunger) / 20, 0, 1) : 0, thirsty = P.thirst != null ? clamp((20 - P.thirst) / 20, 0, 1) : 0;
    const tiredT = clamp((has('exhausted') ? 0.8 : 0) + (has('drowsy') ? 0.45 : 0) + hungry * 0.35 + thirsty * 0.4 + clamp((0.5 - hpK) * 0.8, 0, 0.4), 0, 1);
    S.tired = ease(S.tired, tiredT, dt, 0.8);
    S.hurt = ease(S.hurt, clamp((0.42 - hpK) / 0.32, 0, 1), dt, 1.5);
    // вес сумки и холод мира меняются медленно — спрашиваем их не каждый кадр
    if (!S.envT || now - S.envT > 400 || now < S.envT) {
      S.envT = now; S.loadT = 0; S.coldT = 0;
      try { if (Gm.weight && Gm.cap) S.loadT = clamp((Gm.weight() / Math.max(1, Gm.cap()) - 0.6) / 0.5, 0, 1); } catch (e) { /* */ }
      try { S.coldT = Gm.coldLevel ? clamp((Gm.coldLevel() - 0.5) / 2, 0, 1) : 0; } catch (e) { /* */ }
    }
    const loadT = S.loadT;
    S.load = ease(S.load, loadT, dt, 1.2);
    let coldT = S.coldT;
    if (has('cold')) coldT = Math.max(coldT, 0.6);
    if (has('soaked')) coldT = Math.max(coldT, 0.25);
    S.cold = ease(S.cold, coldT, dt, 0.7);
    if (!S.hosT || now - S.hosT > 500) { S.hosT = now; S.hos = UI.hostilesVisible ? UI.hostilesVisible() : 0; }
    const hostile = S.hos;
    S.fear = ease(S.fear, clamp((has('fear') ? 0.9 : 0) + (hostile && hpK < 0.35 ? 0.6 : 0), 0, 1), dt, 2);
    S.drunk = ease(S.drunk, has('drunk') ? 1 : 0, dt, 0.5);
    let w = 'clear';
    try { w = m.outdoor ? (Gm.weather ? Gm.weather() : 'clear') : 'clear'; } catch (e) { /* */ }
    const outdoor = m.outdoor && !(E.TL[m.tiles[P.y * m.w + P.x]] || {}).indoor;
    S.wet = ease(S.wet, outdoor && /rain|storm|snow|blizzard|blacksnow/.test(w) ? (/storm|blizzard/.test(w) ? 1 : 0.6) : 0, dt, 1);
    S.wind = ease(S.wind, outdoor && /storm|blizzard|wind|sandstorm/.test(w) ? 1 : 0, dt, 0.8);
    const hour = ((G.S.time || 0) % 1440) / 60;
    S.heat = ease(S.heat, outdoor && m.biome === 'desert' && hour > 10 && hour < 17 && w === 'clear' ? 1 : 0, dt, 0.4);
    // одышка: копится на бегу и в прыжках, тает стоя (быстрее, если не устал)
    S.exert = clamp(S.exert + (S.run * S.move * 0.11 - (0.05 + 0.04 * (1 - S.tired)) * (1 - S.run * S.move)) * dt, 0, 1);
    // ---- поверхность и склон ----
    const sf = surfAt(m, P.x, P.y);
    if (sf !== S.surf) S.surf = sf;
    const tk = SK[sf] || SK.ground;
    for (const k in tk) S.sk[k] = ease(S.sk[k], tk[k], dt, 4);
    if (ctx.ground && ctx.moving) {
      const f = ctx.fwd || [0, 0], a = ctx.ground(f[0] * 0.45, f[1] * 0.45), b = ctx.ground(-f[0] * 0.45, -f[1] * 0.45);
      S.slope = ease(S.slope, clamp((a - b) / 0.9, -1.2, 1.2), dt, 4);
    } else S.slope = ease(S.slope, 0, dt, 3);
    // ---- прыжок и приземление: сила по высоте падения ----
    if (RT) {
      if (RT.jy > 0) S.peak = Math.max(S.peak, RT.jy);
      if (RT.landed && RT.landed !== S.landT) { S.landT = RT.landed; S.land = clamp(S.peak / 0.55, 0.25, 1.6) * (1 + S.load * 0.5 + S.tired * 0.3); S.peak = 0; if (UI.sfx) UI.sfx('land', null, { surf: S.surf, k: S.land }); }
    }
    // ---- удар: вздрогнуть, когда здоровья стало меньше ----
    if (S.hp0 != null && P.hp < S.hp0 - 0.5) { S.hitT = now; S.hit = clamp((S.hp0 - P.hp) / Math.max(4, P.mhp * 0.15), 0.35, 1.2); S.hitDir = Math.random() < 0.5 ? -1 : 1; }
    S.hp0 = P.hp;
    // ---- поворот: в повороте на ходу тело кренится внутрь ----
    if (S.yaw0 != null && dt > 0) { let d = ctx.yaw - S.yaw0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; S.turn = ease(S.turn, clamp(d / dt, -4, 4) * S.move, dt, 6); }
    S.yaw0 = ctx.yaw;

    // ===== 1) шаг =====
    // длина шага: народ, бег, поверхность, груз, усталость, хромота; в гору короче
    const stride = 0.6 * race.s * (1 + 0.38 * S.run) * S.sk.len * (1 - 0.18 * S.load) * (1 - 0.12 * S.tired) * (1 - 0.15 * S.hurt) * (1 - 0.12 * Math.max(0, S.slope));
    const prevSteps = Math.floor(S.ph);
    S.ph += dw / Math.max(0.2, stride);
    // хромая нога: шаг на неё короче и тяжелее; стоя — шаг доводится до конца (ступни не зависают в воздухе)
    if (!ctx.moving && S.move < 0.2) { const fr = S.ph - Math.floor(S.ph); if (fr > 0.02) S.ph += Math.min(1 - fr, dt * 2.5); }
    const stepN = Math.floor(S.ph), sfr = S.ph - stepN, badLeg = (stepN & 1) === 1;
    if (stepN !== prevSteps && ctx.moving) { S.steps++; if (UI.sfx) UI.sfx('step', null, { surf: S.surf, run: S.run, k: race.m * (1 + 0.4 * S.load), wet: S.wet }); }
    const amp = S.move * (1 + 0.55 * S.run) * S.sk.lift * race.m * (1 + 0.35 * S.load + 0.2 * S.tired);
    // голова ниже всего в миг касания (двойная опора), выше всего — над опорной ногой
    let lift = 0.5 - 0.5 * Math.cos(sfr * Math.PI * 2);
    if (S.hurt > 0.05 && badLeg) lift = Math.pow(lift, 1 - 0.5 * S.hurt) * (1 + 0.9 * S.hurt); // на больную — ниже и резче
    const by = -0.016 * amp * (1 - lift) - S.sk.heavy * 0.004 * S.move;
    // перенос веса: голова над опорной ногой (половина цикла на шаг)
    const side = Math.sin((S.ph) * Math.PI);
    const bx = 0.011 * amp * side * (1 + S.sk.wob * 0.6) + 0.011 * S.hurt * S.move * (badLeg ? 1 : 0.3) * Math.sign(side);

    // ===== 2) осанка =====
    const lean = 0.035 * S.load * (0.4 + 0.6 * S.move) + 0.03 * Math.max(0, S.slope) * S.move + 0.02 * S.tired + 0.025 * S.wet + 0.03 * S.cold;
    const lookDown = -0.05 * Math.max(0, -S.slope) * S.move; // под гору — смотришь под ноги
    const drop = 0.03 * S.load + 0.012 * S.cold + 0.01 * S.wet + 0.012 * S.tired + 0.025 * S.sk.heavy * S.move * (S.surf === 'water' ? 1.6 : 1);

    // ===== 3) дыхание =====
    const rate = 0.22 + 0.55 * S.exert + 0.25 * S.fear + 0.2 * S.heat + 0.1 * S.tired;
    S.breathPh += dt * rate * Math.PI * 2;
    const depth = (0.0035 + 0.006 * S.exert + 0.003 * S.tired + 0.002 * S.heat) * (1 - 0.6 * S.move);
    let breath = Math.sin(S.breathPh) * depth;
    // редкий глубокий вздох стоя (усталость — чаще)
    if (!ctx.moving && now / 1000 > S.nextSigh) { S.sigh = now; S.nextSigh = now / 1000 + 9 + Math.random() * (14 - 7 * S.tired); }
    const sg = (now - S.sigh) / 1800;
    if (sg >= 0 && sg < 1) breath += Math.sin(sg * Math.PI) * 0.01 * (1 - S.move);

    // ===== 4) реакции =====
    const lt = (now - S.landT) / 420, landK = lt >= 0 && lt < 1 ? S.land * Math.sin(Math.min(1, lt * 2.2) * Math.PI) * Math.exp(-lt * 2) : 0;
    const ht = (now - S.hitT) / 380, hitK = ht >= 0 && ht < 1 ? S.hit * Math.exp(-ht * 4) * Math.sin(Math.min(1, ht * 3) * Math.PI * 0.5 + 0.5) : 0;
    const tt = now / 1000;
    const shiver = 0.0022 * (S.cold * S.cold) + 0.0012 * S.fear;
    const jx = shiver ? (Math.sin(tt * 61) + Math.sin(tt * 47.3)) * shiver : 0, jy = shiver ? (Math.sin(tt * 53.7) + Math.sin(tt * 71)) * shiver * 0.7 : 0;
    const wobble = S.sk.wob * S.move * Math.sin(tt * 2.3 + Math.sin(tt * 0.7) * 2) * 0.012; // лёд — ловишь равновесие
    const drunkR = S.drunk * (Math.sin(tt * 0.9) * 0.045 + Math.sin(tt * 0.37) * 0.03);
    const windR = S.wind * (Math.sin(tt * 0.6) * 0.012 + Math.sin(tt * 1.7) * 0.006);

    // ===== 5) микродвижения стоя: перенос веса с ноги на ногу =====
    if (tt > S.shiftT) { S.shiftT = tt + 3.5 + Math.random() * 5; S.shiftTgt = (Math.random() - 0.5) * 2; }
    S.shift = ease(S.shift, S.shiftTgt * (1 - S.move), dt, 0.9);

    const out = {
      x: bx + S.shift * 0.008 + jx + S.drunk * Math.sin(tt * 0.53) * 0.03,
      y: by + breath - drop - landK * 0.07 - hitK * 0.012 + jy,
      z: -0.015 * S.load * S.move,
      pitch: -lean + lookDown + breath * 0.9 - landK * 0.05 + hitK * 0.06 + jy * 2,
      roll: -bx * 1.4 - S.turn * 0.012 * (1 + S.sk.wob) + 0.018 * S.hurt * S.move * (badLeg ? 1 : -0.4) * lift + wobble + drunkR + windR + hitK * 0.05 * S.hitDir + S.shift * 0.006,
      // для рук и тела
      ph: S.ph, amp, lift, side, run: S.run, move: S.move, breath, shiver, hit: hitK, land: landK,
      tired: S.tired, hurt: S.hurt, load: S.load, cold: S.cold, fear: S.fear, drunk: S.drunk, wet: S.wet, heat: S.heat, exert: S.exert, surf: S.surf, slope: S.slope, sk: S.sk, badLeg,
    };
    // бой (js/game/guard.js): в блоке — ниже и подбородок к груди; уклонение — нырок с креном в сторону рывка
    const RT0 = E.RT;
    if (RT0 && RT0.on) {
      const bk = RT0.blockK || 0, dk = (now - (RT0.dodgeT || -1e9)) / 320, dodK = dk >= 0 && dk < 1 ? Math.sin(dk * Math.PI) : 0;
      if (bk || dodK) {
        out.y -= 0.022 * bk + 0.055 * dodK; out.pitch -= 0.03 * bk;
        out.roll += -(RT0.dodgeDir || 0) * 0.085 * dodK; out.x += (RT0.dodgeDir || 0) * 0.02 * dodK;
        UI.animUntil = Math.max(UI.animUntil || 0, now + 40);
      }
    }
    // смягчить общий размах тем же ползунком, что и старое покачивание (F2 → «Качание при ходьбе»)
    const FX3 = UI.FX3 || {};
    const kb = FX3.bob == null ? 1 : FX3.bob;
    out.x *= kb; out.y *= kb; out.pitch *= kb; out.roll *= kb;
    if (S.move > 0.02 || S.exert > 0.02 || landK || hitK || shiver || S.drunk > 0.02) UI.animUntil = Math.max(UI.animUntil || 0, now + 40);
    UI.gaitNow = out;
    return out;
  };
})(window.EOF);
