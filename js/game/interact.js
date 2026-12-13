'use strict';
// С любой вещью и почти с любым местом можно что-то сделать — и что получится, решают вещество вещи и твоё тело.
//  • «Попробовать…» в колесе вещи: рассмотреть, повертеть, понюхать, лизнуть, попробовать на зуб, съесть целиком
//    (даже то, что не еда), погрызть, разгрызть, постучать, поскрести, потрясти, подбросить, метнуть, сломать,
//    разобрать, починить, отмыть, размочить, погреть у огня, подуть, спрятать за пазуху, соединить с другой вещью.
//  • Тело народа (js/data/matter.js): сила челюсти и крепость зубов, какой рот, что желудок переваривает и как.
//    Гном разгрызёт кость и узнает руду на вкус, фея не прокусит вяленое мясо (а нарезанное — пожалуйста),
//    сатир сжуёт письмо, мышелюд сточит резцы о деревяшку, пернатый проглотит камешек для зоба, а вампиру
//    хлеб — как пепел. Зубы можно сломать (они заживают), челюсть — натренировать.
//  • Вещь помнит, что с ней было: надкусана, треснула, погрызена, грязная, размочена, нарезана, подрумянена.
//  • Всё это видно в руке: поднести ко рту, понюхать, кусь (у каждого рта — свой: клюв клюёт, пасть рвёт боком,
//    кроха отщипывает), отдёрнуть от твёрдого, повертеть, потрясти, подбросить. С землёй, деревом, стеной —
//    наклониться, присесть, прижаться.
//  • Здесь же снова доступны тайны вещей, соединения и разламывание (прежнее меню вещи пропало с колесом).
(function (E) {
  const D = E.D, G = E.G, Gm = E.Gm, U = E.U, UI = E.UI, Items = E.Items, T = E.T, TL = E.TL;
  const IA = E.Interact = {};
  const M = D.matter, PH = D.physio;
  const rnd = Math.random;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
  const nm = (it) => lc(Items.name(it));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const msg = (s, c) => Gm.msg(s, c);
  const turn = (n) => Gm.endTurn(n);

  // ---------- новые вещи: что остаётся после ----------
  const item = (id, n, g, t, o) => { if (!D.items[id]) D.items[id] = Object.assign({ id, n, g, t, w: 0.1, v: 0, d: '' }, o); };
  item('apple_core', 'Огрызок', 'm', 'misc', { w: 0.03, v: 0, d: 'Всё, что осталось от яблока. Зайцелюду и тавру — ещё угощение.', mat0: 'fruit' });
  item('fish_bones', 'Рыбьи кости', 'p', 'misc', { w: 0.05, v: 0, d: 'Хребет и хвост. Кошка бы не отказалась.', mat0: 'bone' });
  item('bone_marrow', 'Костный мозг', 'm', 'food', { w: 0.15, v: 6, food: 16, heal: 3, d: 'Жирный, тёплый мозг из расколотой кости. Сытнее мяса.', thirst: 3 });
  item('bone_shard', 'Осколок кости', 'm', 'mat', { w: 0.08, v: 1, st: 1, d: 'Острый осколок. Из таких режут амулеты.' });
  item('glass_shard', 'Осколок стекла', 'm', 'misc', { w: 0.05, v: 0, st: 1, d: 'Острый. Режет и ткань, и пальцы.' });
  item('potsherd', 'Черепок', 'm', 'misc', { w: 0.1, v: 0, st: 1, d: 'Кусок разбитой глиняной посуды.' });
  item('cloth_strip', 'Лоскут', 'm', 'mat', { w: 0.04, v: 1, st: 1, d: 'Полоса чистой ткани. Перевязать рану, обмотать рукоять, отмыть вещь.' });
  item('paper_scraps', 'Клочки бумаги', 'p', 'misc', { w: 0.02, v: 0, st: 1, d: 'Что было написано — уже не прочесть. Горят хорошо.' });
  item('shavings', 'Стружка', 'f', 'mat', { w: 0.05, v: 0, st: 1, d: 'Тонкая сухая стружка. Огонь берёт её с одной искры: две горсти вместо полена.' });
  item('bark_strip', 'Полоска коры', 'f', 'mat', { w: 0.1, v: 0, st: 1, d: 'Содранная кора. Травоядным и дриадам — пища, остальным — растопка.' });
  item('pebble', 'Камешек', 'm', 'mat', { w: 0.05, v: 0, st: 1, d: 'Гладкий речной камешек. Бросить, положить в карман на память — или в зоб, если ты пернатый.' });
  item('snowball', 'Снежок', 'm', 'misc', { w: 0.2, v: 0, d: 'Тает в тепле. Бросить — дело святое.' });
  item('bone_meal', 'Костная мука', 'f', 'mat', { w: 0.1, v: 2, st: 1, d: 'Истолчённая кость. Огородники берут её под капусту.' });
  item('herb_powder', 'Травяной порошок', 'm', 'mat', { w: 0.03, v: 3, st: 1, d: 'Истолчённые травы. Щепоть в еду — и трава работает быстрее.' });
  for (const [b, mm] of [['apple_core', 'fruit'], ['fish_bones', 'bone'], ['bone_marrow', 'fat'], ['bone_shard', 'bone'], ['glass_shard', 'glass'], ['potsherd', 'ceramic'], ['cloth_strip', 'cloth'], ['paper_scraps', 'paper'], ['shavings', 'wood'], ['bark_strip', 'bark'], ['pebble', 'stone'], ['snowball', 'snow'], ['bone_meal', 'bone'], ['herb_powder', 'herb']]) D.matterOf[b] = mm;
  // новые состояния тела
  const FX = D.effects;
  if (!FX.toothache) FX.toothache = { id: 'toothache', n: 'Зубная боль', kind: 'state', d: 'Зуб ноет. Кусать больно, мысли путаются. Заживёт за несколько дней.', mods: { int: -1 } };
  if (!FX.gizzard) FX.gizzard = { id: 'gizzard', n: 'Камешек в зобе', kind: 'state', d: 'Зоб перетирает еду: сытости от неё больше.', food: 1.15 };
  if (!FX.nectar) FX.nectar = { id: 'nectar', n: 'Нектар', kind: 'state', d: 'Сладость до кончиков крыльев. Хочется летать.', mods: { dex: 1, luck: 1 } };

  // ---------- вещество вещи ----------
  const cacheMat = Object.create(null);
  function guess(b) {
    const d = D.items[b] || {}, n = (d.n || '').toLowerCase(), t = d.t;
    if (d.mat0) return d.mat0;
    if (b.startsWith('h_')) return 'herb';
    if (t === 'food') {
      if (d.drink) return 'liquid';
      const fishy = /fish|eel|crab|herring|roach|caviar|crayfish|dreamfish|рыб|угор|икр/.test(b + n);
      if (/_dry$|_smoke$|_salt$/.test(b)) return fishy ? 'fish' : 'dried_meat';
      if (/_fry$|_boil$|_bake$|_pickle$/.test(b)) return fishy ? 'fish' : 'meat';
      if (d.raw || /^сыр[ао]е|^сыр[ыо]/.test(n)) return fishy ? 'raw_fish' : 'raw_meat';
      if (d.shroom || /гриб/.test(n)) return 'fung';
      if (d.herb) return 'herb';
      if (/хлеб|пирог|пирож|блин|булк|бублик|кекс|пряник|колоб|ватрушк|сдоб|лепёшк/.test(n)) return 'pastry';
      if (fishy) return 'fish';
      if (/мяс|колбас|окорок|жарк|котлет|дичь|ножк|рёбр|сало/.test(n)) return 'meat';
      if (/ягод|клюкв|малин|смородин/.test(n)) return 'berry';
      if (/яблок|груш|слив|плод|персик|финик|виноград/.test(n)) return 'fruit';
      if (/орех|жёлуд|каштан/.test(n)) return 'nut';
      if (/каша|крупа|рис|зерн/.test(n)) return 'grain';
      if (/суп|похлёб|щи|уха|рагу|жаркое|солянк/.test(n)) return 'dish';
      if (/сыр/.test(n)) return 'cheese';
      if (/мёд|сахар|сласт|варень|леден|конфет|пастил/.test(n)) return 'sweet';
      if (/студен|желе|медуз/.test(n)) return 'jelly';
      if (/корень|репа|морков|редьк|хрен/.test(n)) return 'root';
      if (/капуст|лук|огур|овощ|горох|бобы|тыкв/.test(n)) return 'veg';
      if (/яйц/.test(n)) return 'egg';
      return 'dish';
    }
    if (t === 'potion') return 'liquid';
    if (t === 'weapon') return /staff|bow|club|wand|quarterstaff|shaft/.test(b) ? 'wood' : 'steel';
    if (t === 'armor') return /plate|chain|scale|helm|gauntlet|mail/.test(b) ? 'steel' : /leather|boot|glove/.test(b) ? 'leather' : /fur/.test(b) ? 'fur' : 'cloth';
    if (t === 'ammo') return /arrow|bolt/.test(b) ? 'wood' : 'lead';
    if (t === 'book') return /^doc_/.test(b) ? 'paper' : 'parchment';
    if (t === 'bag') return 'leather';
    if (/coin|грош|динар|обол|монет/.test(b + n)) return 'copper';
    if (/key|ключ/.test(b + n)) return 'metal';
    if (/bottle|бутыл|флакон|стекл|vial/.test(b + n)) return 'glass';
    if (/letter|page|note|paper|map|письм|страниц|запис|бумаг|карт/.test(b + n)) return 'paper';
    if (/feather|перо/.test(b + n)) return 'feather';
    if (/bone|skull|кост|череп|зуб/.test(b + n)) return 'bone';
    if (/stone|rock|камен|камн/.test(b + n)) return 'stone';
    if (/ring|кольц|перстен/.test(b + n)) return 'silver';
    if (t === 'trinket') return 'bronze';
    if (/wood|дерев|деревян/.test(b + n)) return 'wood';
    return 'stuff';
  }
  IA.matId = function (it) {
    if (!it) return 'stuff';
    if (it.mat && D.matterOfMat[it.mat]) return D.matterOfMat[it.mat];
    const b = it.b;
    if (b === 'dish') return it.drink ? 'liquid' : 'dish';
    if (cacheMat[b]) return cacheMat[b];
    const r = D.matterOf[b] || guess(b);
    cacheMat[b] = M[r] ? r : 'stuff';
    return cacheMat[b];
  };
  IA.mat = (it) => M[IA.matId(it)] || M.stuff;
  // размер: 0 — крошка, 1 — мелочь, 2 — в ладонь, 3 — большое, 4 — громадное
  IA.size = function (it) { const w = (D.items[it.b] && D.items[it.b].w != null ? D.items[it.b].w : it.w) || 0.1; return w < 0.08 ? 0 : w < 0.4 ? 1 : w < 1.5 ? 2 : w < 5 ? 3 : 4; };
  const SIZEN = ['крошечная', 'мелкая', 'с ладонь', 'крупная', 'громадная'];
  const HARDN = (h) => (h < 1 ? 'мягкое' : h < 2.5 ? 'податливое' : h < 4 ? 'плотное' : h < 5.5 ? 'твёрдое' : h < 7 ? 'очень твёрдое' : 'твёрже камня');
  // твёрдость и прочность с учётом того, что с вещью сделали
  IA.hard = function (it) { const m = IA.mat(it); let h = m.hard; if (it.soaked) h -= 2; if (it.warmT && m.melt) h -= 0.8; if (it.toast) h += 0.5; if (it.cut) h -= 0.5; return Math.max(0, h); };
  IA.tough = function (it) { const m = IA.mat(it); let t = m.tough; if (it.cut) t *= 0.1; if (it.soaked) t -= 3; if (it.crack) t -= 1.5 * it.crack; if (it.warmT && m.melt) t -= 1; return Math.max(0, t); };
  // сколько кусков в вещи
  IA.maxBites = function (it) { const base = [1, 2, 4, 7, 12][IA.size(it)]; const B = IA.body(); return Math.max(1, Math.round(base / B.mouth.k)); };

  // ---------- тело ----------
  IA.state = function (P) {
    P = P || G.P;
    if (!P.phys || P.phys.v !== 1) P.phys = Object.assign({ v: 1, jawXp: 0, teeth: 100, tasted: {}, gnawT: -1e9, hid: 0 }, P.phys || {}, { v: 1 });
    return P.phys;
  };
  IA.body = function (P) {
    P = P || G.P;
    const ph = PH[(P && P.race) || 'human'] || D.physioDef, S = IA.state(P), st = P.st || {};
    const jawB = Math.min(2, Math.floor(S.jawXp / 12));
    const jaw = ph.jaw + ((st.str || 5) - 5) * 0.25 + jawB - (S.teeth < 60 ? 1 : 0) - (S.teeth < 30 ? 1 : 0) - (Gm.hasFx && Gm.hasFx('toothache') ? 0.5 : 0);
    const teeth = ph.teeth - (S.teeth < 70 ? 0.5 : 0) - (S.teeth < 40 ? 1 : 0);
    const tox = clamp(ph.tox + ((st.con || 5) - 5) * 0.03, 0, 0.95);
    return { ph, x: ph.x, jaw, jawB, teeth, tox, mouth: D.mouths[ph.mouth] || D.mouths.human, mouthId: ph.mouth, S };
  };
  IA.diet = function (it) { const B = IA.body(), m = IA.mat(it); const v = B.ph.diet[m.dig]; return v == null ? 0 : v; };
  const hasFx = (id) => !!(G.P && G.P.fx && G.P.fx.some((f) => f.id === id));
  if (!Gm.hasFx) Gm.hasFx = hasFx;

  // ---------- что с вещью было: в имени ----------
  const AD = (g, stem, soft) => stem + (soft ? { m: 'ий', f: 'ая', n: 'ее', p: 'ие' } : { m: 'ый', f: 'ая', n: 'ое', p: 'ые' })[g in { m: 1, f: 1, n: 1, p: 1 } ? g : 'm'];
  IA.prefix = function (it) {
    const g = it.g || (D.items[it.b] || {}).g || 'm', out = [];
    if (it.bites && !(it.q > 1)) { const k = it.bites / IA.maxBites(it); out.push(AD(g, k > 0.66 ? 'Почти съеденн' : k > 0.34 ? 'Обкусанн' : 'Надкусанн')); }
    else if (it.gnaw) out.push(AD(g, 'Погрызенн'));
    if (it.crack) out.push(AD(g, it.crack >= 2 ? 'Расколот' : 'Треснувш', it.crack < 2));
    if (it.bent) out.push(AD(g, 'Погнут'));
    if (it.dirty) out.push(AD(g, 'Грязн'));
    if (it.soaked) out.push(AD(g, 'Размоченн'));
    if (it.cut) out.push(AD(g, 'Нарезанн'));
    if (it.toast) out.push(AD(g, 'Подрумяненн'));
    if (it.honeyed) out.push(AD(g, 'Медов'));
    return out.slice(0, 2).join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  };
  const name0 = Items.name;
  Items.name = function (it) {
    let n = name0.apply(this, arguments);
    if (!it || !it.b || it.b === 'gold' || !it.u) return n;
    const pre = IA.prefix(it);
    if (pre) n = pre + ' ' + lc(n);
    if (it.bites && it.q > 1) n += ' (одн' + ({ m: 'о', f: 'а', n: 'о', p: 'и' }[it.g] || 'о') + ' начат' + ({ f: 'а', n: 'о', p: 'ы' }[it.g] || 'о') + ')';
    if (it.hid) n += ' (за пазухой)';
    return n;
  };
  // подсказка: из чего, что о ней узнал, как она тебе как пища
  const tip0 = UI.itemTip;
  UI.itemTip = function (it) {
    const L = tip0.apply(this, arguments);
    if (!L || !it || !it.b || it.b === 'gold') return L;
    try {
      const m = IA.mat(it), kn = it.kn || {}, add = [];
      add.push('На вид: ' + m.n + ', ' + SIZEN[IA.size(it)] + (kn.h ? ', ' + HARDN(IA.hard(it)) : '') + '.');
      if (kn.s) add.push('Запах: ' + kn.s + '.');
      if (kn.t) add.push('Вкус: ' + kn.t + '.');
      if (kn.k) add.push('Звук: ' + kn.k + '.');
      if (kn.tox) add.push('{#e08070|На вкус — яд. Есть нельзя.}');
      if (kn.real) add.push(kn.real);
      const B = IA.body(), dm = IA.diet(it), food = (D.items[it.b] || {}).t === 'food';
      if (food || kn.t || kn.b) {
        const who = B.ph.n;
        if (dm >= 1.25) add.push('Тебе, ' + who + 'у, — лучшая пища (×' + dm.toFixed(1) + ').');
        else if (dm > 0 && dm < 0.75) add.push('Тебе, ' + who + 'у, проку мало (×' + dm.toFixed(1) + ').');
        else if (dm <= 0 && !m.liquid) add.push('Твой желудок это не переварит.');
        const tg = IA.tough(it);
        if (!m.liquid && tg > B.jaw + 2) add.push('{#e0b070|Тебе не прокусить — нарежь или размочи.}');
      }
      if (it.bites && it.q > 1) add.push('Одна начата: ' + it.bites + ' из ' + IA.maxBites(it) + ' кусков.');
      else if (it.bites) add.push('Откусано ' + it.bites + ' из ' + IA.maxBites(it) + '.');
      if (it.hid) add.push('Спрятано за пазухой — на виду не лежит.');
      L.push(add.join(' '));
    } catch (e) { console.warn('ia tip', e); }
    return L;
  };

  // ---------- как это выглядит: в руке и головой ----------
  const H = () => E.Hold;
  const DUR = { look: 2600, turn: 2400, sniff: 1700, lick: 1500, bite: 2100, fail: 1700, gnaw: 2800, crack: 2000, spit: 2400, knock: 1700, scratch: 1900, shake: 1600, toss: 1700, break: 2000, blow: 1500, warm: 2600, swallow: 1900, wipe: 2000, hide: 1200 };
  const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const pulseAt = (ph, at, w) => { const u = (ph - (at - w / 2)) / w; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  // в руке: еда — своей моделью и стадией укуса, прочее — само собой
  function sprOf(it) {
    const Ho = H();
    const d = D.items[it.b] || {};
    if (d.t === 'food' && Ho && Ho.spriteOf) { const st = it.bites ? Math.min(3, Math.round(3 * it.bites / IA.maxBites(it))) : 0; return Ho.spriteOf(it, st); }
    return it;
  }
  // проиграть действие; done — по окончании (результат, сообщение, время). Без живой руки — сразу.
  IA.play = function (kind, it, done, opt) {
    const Ho = H();
    opt = opt || {};
    const live = Ho && Ho.live && Ho.live() && !Ho.cur && !IA.instant;
    if (!live) { try { done(); } catch (e) { console.error(e); } if (UI.render) UI.render(); return; }
    while (UI.stack.length > 1 && UI.top() && UI.top().name !== 'game') UI.pop();
    const B = IA.body();
    let dur = (DUR[kind] || 1800) * (opt.k || 1);
    if (kind === 'bite' && B.x.nibble) dur *= 1.25;
    if (kind === 'bite' && B.mouthId === 'huge') dur *= 1.15;
    const spr = it ? sprOf(it) : null;
    const c = Ho.cur = { probe: kind, it, spr, mouth: B.mouthId, grind: !!B.x.grind, t0: performance.now(), dur, done, fin: false, bites: 0, world: opt.world || null, emitAt: opt.emit || null, emitted: false };
    if (spr && spr !== it && UI.handGLPrep) UI.handGLPrep([spr]); else if (it && UI.handGLPrep) UI.handGLPrep([it]);
    setTimeout(() => Ho.finish(c), dur + 400);
    UI.animUntil = Math.max(UI.animUntil || 0, performance.now() + dur + 100);
  };
  // кадр руки для действия: { it, e, bob, tilt, jx, jy, jz, roll }
  function probeFrame(c, ph) {
    const up = ph < 0.2 ? ph / 0.2 : ph > 0.84 ? (1 - ph) / 0.16 : 1;
    let e = sm(up), bob = 0, tilt = 0, jx = 0, jy = 0, jz = 0, roll = 0, spr = c.spr;
    const k = c.probe, mo = c.mouth;
    const chewing = (from) => (ph > from && ph < 0.84 ? Math.abs(Math.sin((ph - from) * Math.PI * 10)) : 0);
    switch (k) {
      case 'look': e *= 0.8; roll = Math.sin(ph * Math.PI * 2) * 0.65 * e; tilt = Math.sin(ph * Math.PI * 3) * 0.25 * e; jx = -0.015 * e; break;
      case 'turn': e *= 0.65; roll = Math.sin(ph * Math.PI * 3) * 0.9 * e; tilt = Math.sin(ph * Math.PI * 2) * 0.3; jx = Math.sin(ph * Math.PI * 4) * 0.01 * e; break;
      case 'sniff': { const p = pulseAt(ph, 0.36, 0.1) + pulseAt(ph, 0.5, 0.1) + pulseAt(ph, 0.64, 0.1); jz = 0.016 * p; jy = 0.01 * e; tilt = 0.12 * e; break; }
      case 'lick': jz = 0.02 * pulseAt(ph, 0.5, 0.25); tilt = 0.18 * e; jy = -0.005 * pulseAt(ph, 0.5, 0.25); break;
      case 'blow': jz = 0.01 * e; tilt = -0.1 * e; jy = 0.006 * Math.sin(ph * 30) * e; break;
      case 'bite': case 'spit': case 'swallow': {
        // каждый рот кусает по-своему
        let ev = [0.42], amp = 1, side = 0, sharp = 0.16;
        if (mo === 'tiny') { ev = [0.3, 0.38, 0.46, 0.54, 0.62]; amp = 0.45; sharp = 0.07; }
        else if (mo === 'beak') { ev = [0.34, 0.43, 0.52]; amp = 0.8; sharp = 0.06; }
        else if (mo === 'snout' || mo === 'muzzle') { side = 1; amp = 1.1; }
        else if (mo === 'huge') { amp = 1.6; sharp = 0.22; }
        else if (mo === 'wide') { amp = 1.2; }
        let p = 0, pi = 0;
        ev.forEach((a, i) => { const q = pulseAt(ph, a, sharp); if (q > p) { p = q; pi = i; } });
        const after = ev[ev.length - 1];
        jz = 0.045 * amp * p; jy = 0.012 * p; jx = 0.012 * p + side * 0.035 * e;
        roll = side * 0.32 * e + (pi % 2 ? 1 : -1) * 0.14 * Math.max(0, Math.sin(Math.min(1, p * 1.4) * Math.PI)) * amp;
        const ch = mo === 'beak' ? 0 : chewing(after + 0.05);
        bob = ch * (mo === 'huge' ? 0.9 : 0.6);
        if (c.grind) jx += Math.sin((ph - after) * Math.PI * 7) * 0.012 * (ph > after ? e : 0);
        if (k === 'swallow' && ph > after + 0.03) spr = null;
        if (k === 'spit' && ph > 0.7) { e *= 1 - sm((ph - 0.7) / 0.12) * 0.5; jz -= 0.02 * pulseAt(ph, 0.74, 0.1); }
        break;
      }
      case 'fail': {
        // кусь — и отдёрнуть: твёрдое не поддаётся
        const p = pulseAt(ph, 0.36, 0.14), back = pulseAt(ph, 0.52, 0.24);
        jz = 0.05 * p - 0.035 * back; jx = (ph > 0.4 && ph < 0.66 ? Math.sin(ph * 70) * 0.008 : 0); roll = 0.2 * back; tilt = 0.1 * back; break;
      }
      case 'gnaw': {
        let p = 0; for (let a = 0.26; a < 0.8; a += 0.065) p = Math.max(p, pulseAt(ph, a, 0.05));
        jz = 0.03 * p; jx = Math.sin(ph * 41) * 0.006 * e; roll = Math.sin(ph * 13) * 0.18 * e; bob = p * 0.3; break;
      }
      case 'crack': { const p = pulseAt(ph, 0.45, 0.14); jz = 0.05 * p; jx = ph > 0.44 && ph < 0.56 ? Math.sin(ph * 90) * 0.012 : 0; bob = chewing(0.55) * 0.5; break; }
      case 'knock': { e *= 0.5; const p = pulseAt(ph, 0.36, 0.07) + pulseAt(ph, 0.5, 0.07) + pulseAt(ph, 0.64, 0.07); jy = -0.022 * p; break; }
      case 'scratch': e *= 0.6; jx = ph > 0.3 && ph < 0.76 ? Math.sin(ph * 55) * 0.006 : 0; roll = 0.3 * e; break;
      case 'shake': e *= 0.5; jy = ph > 0.24 && ph < 0.8 ? Math.sin(ph * 42) * 0.022 : 0; break;
      case 'toss': { e *= 0.35; const u = (ph - 0.28) / 0.44; if (u > 0 && u < 1) { jy = Math.sin(u * Math.PI) * 0.26; roll = u * Math.PI * 4; } break; }
      case 'break': { e *= 0.55; tilt = ph < 0.55 ? sm(ph / 0.55) * 0.6 : 0.6 - sm((ph - 0.55) / 0.08) * 0.9; roll = ph > 0.55 ? 0.4 * pulseAt(ph, 0.6, 0.12) : 0; jx = ph > 0.55 && ph < 0.65 ? Math.sin(ph * 80) * 0.01 : 0; break; }
      case 'warm': e *= 0.55; jz = -0.03 * e; jy = -0.02 * e; roll = Math.sin(ph * Math.PI * 4) * 0.4 * e; break;
      case 'wipe': e *= 0.6; jx = Math.sin(ph * 24) * 0.012 * e; roll = Math.sin(ph * 12) * 0.2 * e; break;
      case 'hide': e *= 1 - sm((ph - 0.3) / 0.4); jy = -0.08 * sm((ph - 0.3) / 0.4); break;
      default: break;
    }
    if (c.emitAt != null && !c.emitted && ph >= c.emitAt) { c.emitted = true; const Ho = H(); if (Ho) Ho.emitQ.push({ k: c.emitK || 'crumb', n: 6 + Math.floor(rnd() * 5) }); }
    if (!spr) return null;
    return { it: spr, e, bob, tilt, jx, jy, jz, roll, drink: false, ph };
  }
  // голова: кивнуть к куску, отдёрнуться, запрокинуть клюв; к земле — присесть и наклониться
  function probeCam(c, cam, ctx) {
    const ph = clamp((performance.now() - c.t0) / c.dur, 0, 1);
    const env = sm(ph / 0.18) * sm((1 - ph) / 0.16);
    if (c.world && ctx) {
      const w = c.world, gx = ctx.gox + w.x + 0.5, gz = ctx.goz + w.y + 0.5;
      const wp = [gx - ctx.RO[0], ctx.groundAt(gx, gz) + (w.h || 0), gz - ctx.RO[1]];
      cam.y -= (w.low ? 0.32 : 0.05) * env;
      const dx = wp[0] - cam.x, dy = wp[1] - cam.y, dz = wp[2] - cam.z, hd = Math.hypot(dx, dz) || 1;
      const tp = Math.atan2(dy, hd), ty = Math.atan2(dx, -dz);
      let d = ty - cam.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      cam.yaw += d * env * 0.8;
      cam.pitch += (tp - cam.pitch) * env * 0.8;
      // приблизиться к месту
      const k = w.low ? 0 : Math.min(0.15, hd * 0.25) * env;
      cam.x += dx / hd * k; cam.z += dz / hd * k;
      if (c.probe === 'graze' || c.probe === 'gnaw' || c.probe === 'bite') cam.pitch -= 0.06 * Math.abs(Math.sin(ph * Math.PI * 9)) * env;
      if (c.probe === 'sniff') cam.pitch -= 0.03 * (pulseAt(ph, 0.4, 0.1) + pulseAt(ph, 0.55, 0.1));
      if (c.probe === 'knock') cam.yaw += 0.01 * Math.sin(ph * 40) * env;
      if (c.probe === 'fail') cam.pitch += 0.08 * pulseAt(ph, 0.5, 0.24);
      if (c.probe === 'hug') cam.y -= 0.02 * env;
      return;
    }
    const k = c.probe;
    if (['bite', 'spit', 'swallow', 'gnaw', 'crack', 'lick', 'sniff', 'blow'].includes(k)) cam.pitch -= 0.05 * env;
    if (k === 'fail') { cam.pitch += 0.07 * pulseAt(ph, 0.5, 0.22); cam.yaw += Math.sin(ph * 60) * 0.006 * pulseAt(ph, 0.5, 0.3); }
    if (k === 'swallow' || (k === 'bite' && c.mouth === 'beak')) cam.pitch += 0.22 * pulseAt(ph, 0.7, 0.24);
    if (k === 'crack') cam.yaw += Math.sin(ph * 80) * 0.004 * pulseAt(ph, 0.46, 0.12);
    if (k === 'bite' || k === 'gnaw' || k === 'spit') cam.y -= 0.006 * Math.abs(Math.sin(ph * Math.PI * 10)) * env;
    if (k === 'toss') cam.pitch += 0.16 * pulseAt(ph, 0.5, 0.44);
  }
  // встраивание в руку (js/game/handheld.js)
  (function hook() {
    const Ho = H();
    if (!Ho) return;
    const fr0 = Ho.frame;
    Ho.frame = function (now) {
      const c = Ho.cur;
      if (!c || !c.probe) return fr0.apply(this, arguments);
      Ho.lastFrame = now;
      const ph = (now - c.t0) / c.dur;
      if (ph >= 1) { Ho.finish(c); return null; }
      return probeFrame(c, ph);
    };
    const ch0 = Ho.camHook;
    Ho.camHook = function (cam, ctx) {
      const r = ch0.apply(this, arguments);
      const c = Ho.cur;
      if (c && c.probe && !c.fin) try { probeCam(c, cam, ctx); } catch (e) { /* кадр без головы */ }
      return r;
    };
    // начатая еда — и в руке начатая: стадии с той, на которой остановился
    const st0 = Ho.start;
    Ho.start = function (it) {
      const c = st0.apply(this, arguments);
      try {
        if (c && c.stages && it && it.bites && !(it.q > 1)) {
          const s0 = Math.min(3, Math.round(3 * it.bites / IA.maxBites(it)));
          if (s0 > 0) { const st = c.stages; c.stages = [0, 1, 2, 3].map((i) => st[Math.min(3, s0 + Math.ceil(i * (3 - s0) / 3))]); c.spr = c.stages[0]; }
        }
      } catch (e) { /* как было */ }
      return c;
    };
  })();

  // мелочь без своей модели держалась как холщовый мешочек — теперь у неё форма её вещества:
  // камень и руда — комом, кость — костью, монета — монетой, самоцвет — гранями, деревяшка — чуркой, черепок — черепком
  (function shapes() {
    const HS = UI.HAND_SDF;
    if (!HS || !HS.weaponLocal) return;
    const sph = (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
    const capS = (a, b, r) => (x, y, z) => { const pa = [x - a[0], y - a[1], z - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2]), 0, 1); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r; };
    const disc = (c, r, th) => (x, y, z) => { const d = Math.hypot(x - c[0], y - c[1]) - r, e = Math.abs(z - c[2]) - th; return Math.min(Math.max(d, e), 0) + Math.hypot(Math.max(d, 0), Math.max(e, 0)); };
    const box = (c, h, r) => (x, y, z) => { const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
    const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); };
    const BX = (c, r) => [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r];
    const COINC = { gold: 'gold', silver: 'steel', copper: 'c:#b8703a/m', bronze: 'brass', metal: 'steeldark', lead: 'c:#6a6e74/m' };
    const wl0 = HS.weaponLocal;
    HS.weaponLocal = function (kind, b, out, opt) {
      if (kind !== 'small' || !b || !D.items[b]) return wl0.apply(this, arguments);
      const it = { b }, m = IA.mat(it), d = D.items[b], n = (d.n || '').toLowerCase();
      let id = 40;
      const add = (f, mat, bx) => out.push({ f, mat, id: id++, g: 'w' + id, box: bx });
      const h = U.hash(b.length * 31 + b.charCodeAt(0), 7) % 1000 / 1000;
      if (/skull|череп/.test(b + n)) {
        add((x, y, z) => smin(sph([0, 0.75, 0], 0.42)(x, y, z), box([0, 0.38, 0.12], [0.26, 0.16, 0.22], 0.08)(x, y, z), 0.1), 'bone', [-0.5, 0.15, -0.5, 0.5, 1.2, 0.5]);
        for (const sx of [-0.15, 0.15]) add(sph([sx, 0.72, 0.36], 0.1), 'c:#2a2018', BX([sx, 0.72, 0.36], 0.12));
        return;
      }
      if (m.id === 'bone' || m.id === 'horn' || m.id === 'fang') {
        add(capS([0, 0.05, 0], [0, 1.25, 0], 0.1), 'bone', [-0.15, -0.1, -0.15, 0.15, 1.4, 0.15]);
        for (const y of [0, 1.3]) for (const sx of [-0.1, 0.1]) add(sph([sx, y, 0], 0.15), 'bone', BX([sx, y, 0], 0.17));
        return;
      }
      if (/coin|монет|грош|обол/.test(b + n) || (m.dig === 'metal' && IA.size(it) === 0)) {
        const mat = COINC[m.id] || 'gold';
        add(disc([0, 0.6, 0], 0.32, 0.045), mat, [-0.34, 0.26, -0.07, 0.34, 0.94, 0.07]);
        add(disc([0, 0.6, 0.04], 0.2, 0.012), mat, [-0.22, 0.38, 0.02, 0.22, 0.82, 0.07]);
        return;
      }
      if (m.id === 'gem' || m.id === 'crystal' || (m.id === 'glass' && !/bottle|бутыл/.test(b + n))) {
        const mat = m.id === 'gem' ? 'gem' : m.id === 'crystal' ? 'crystal' : 'glass';
        add((x, y, z) => (Math.abs(x) + Math.abs(y - 0.62) * 0.8 + Math.abs(z)) * 0.6 - 0.22, mat, [-0.4, 0.1, -0.4, 0.4, 1.15, 0.4]);
        return;
      }
      if (m.id === 'stone' || m.id === 'ore' || m.id === 'salt' || m.id === 'clay' || m.id === 'coal') {
        const col = m.id === 'ore' ? 'c:#6e5a4c' : m.id === 'salt' ? 'c:#e8e2d6' : m.id === 'clay' ? 'c:#a8683e' : m.id === 'coal' ? 'c:#2a2624' : 'c:#8a8478';
        const r = IA.size(it) === 0 ? 0.24 : 0.36;
        add((x, y, z) => smin(sph([0, 0.6, 0], r)(x, y, z), sph([0.16 + h * 0.1, 0.72, 0.08], r * 0.7)(x, y, z), 0.12) + 0.025 * Math.sin(x * 13 + h * 9) * Math.sin(y * 11) * Math.sin(z * 12 + 1), col, [-0.6, 0.05, -0.55, 0.7, 1.2, 0.55]);
        if (m.id === 'ore') for (let k = 0; k < 4; k++) { const c = [Math.sin(k * 2.1 + h) * 0.25, 0.6 + Math.cos(k * 1.7) * 0.22, 0.3 * Math.cos(k * 2.6)]; add(sph(c, 0.06), 'brass', BX(c, 0.08)); }
        return;
      }
      if (m.id === 'ceramic' || /shard|осколок|черепок/.test(b + n)) {
        add((x, y, z) => Math.max(box([0, 0.6, 0], [0.3, 0.36, 0.03], 0.01)(x, y, z), (x + y * 0.7) - 0.85), m.id === 'glass' ? 'glass' : 'c:#b0603a', [-0.32, 0.2, -0.05, 0.32, 1, 0.05]);
        return;
      }
      if (m.id === 'wood' || m.id === 'bark') {
        add(capS([0, 0, 0], [0, 1.2, 0], 0.17), m.id === 'bark' ? 'wooddark' : 'wood', [-0.2, -0.2, -0.2, 0.2, 1.4, 0.2]);
        return;
      }
      if (m.id === 'snow' || m.id === 'ice') { add(sph([0, 0.62, 0], 0.34), 'c:#eef4fa', BX([0, 0.62, 0], 0.36)); return; }
      return wl0.apply(this, arguments);
    };
  })();

  // ---------- общие ----------
  const P_ = () => G.P;
  const precious = (it) => { const b = D.items[it.b] || {}; return !!(it.art || it.uq != null || b.art || b.quest || it.quest || (it.v || 0) >= 150 || PROTECT.has(it.b)); };
  const PROTECT = new Set(['king_letter', 'letter', 'sealed_letter', 'heir_sword', 'abyss_note', 'caravan_ledger', 'tome_time', 'tome_dream', 'tome_song', 'smith_relic', 'dragon_egg', 'holy_vessel', 'soul_bottle', 'house_plan', 'boat', 'bottomless_bag', 'stuck_ring']);
  const worn = (it) => { const P = P_(); return Object.values(P.eq).includes(it); };
  const inv = (it) => P_().inv.includes(it);
  // одну штуку из стопки — убрать
  function useUp(it, n) { n = n || 1; if (it.q > n) { it.q -= n; it.bites = 0; return; } Gm.removeItem(it); const P = P_(); for (const s of ['hand', 'off']) if (P.eq[s] === it) P.eq[s] = null; }
  const know = (it, k, v) => { it.kn = it.kn || {}; it.kn[k] = v; };
  // сытость, лечение, жажда — как у еды
  function nourish(n) {
    const P = P_();
    if (!(n > 0)) return 0;
    n = n * (Gm.fxMul ? Gm.fxMul('food') : 1);
    P.hunger = Math.min(100, (P.hunger || 0) + n);
    if (!(Gm.fxFlag && Gm.fxFlag('noRegen'))) Gm.healPlayer(Math.round(n / 7), true);
    if (Gm.needAdd) Gm.needAdd(n * 0.2);
    return n;
  }
  const hurt = (n, cause) => { const P = P_(); n = Math.min(n, Math.max(0, P.hp - 1)); if (n > 0) Gm.hurtPlayer(n, cause || 'teeth'); };
  function chipTooth(k) {
    const B = IA.body(), S = B.S;
    const loss = Math.round(6 + k * 9 + rnd() * 6);
    S.teeth = Math.max(5, S.teeth - loss);
    Gm.fx('toothache', 60 * (6 + Math.round(k * 10)));
    hurt(1 + Math.round(k), 'teeth');
    return S.teeth < 40 ? 'Зубы ноют все сразу — так дело не пойдёт.' : 'Хрусть! Кажется, откололся краешек зуба.';
  }
  // нюх у народов с носом, тонкий вкус у эльфов
  const keenNose = (B) => !!(B.x.nose || B.ph.id === 'bunny' || B.ph.id === 'mousefolk');
  const spoiled = (it) => { const b = D.items[it.b] || {}; return !!(b.spoilt || /moldy|rotten|sour_milk/.test(it.b) || (b.perish && it.t0 && G.S.time - it.t0 > b.perish * 1440)); };
  const poisonous = (it) => { const m = IA.mat(it); return m.tox >= 0.3 || /wolf_berries|mushroom_fly|wyvern_venom|p_acid|p_fire|lamp_oil/.test(it.b); };

  // ================= ДЕЙСТВИЯ С ВЕЩЬЮ =================
  const A = IA.A = {};
  // рассмотреть: вещество, вес, размер, состояние, следы мастера; разум и удача открывают больше
  A.study = function (it) {
    IA.play('look', it, () => {
      const P = P_(), m = IA.mat(it), b = D.items[it.b] || {}, kn = it.kn || {};
      const L = [];
      L.push('Из чего: ' + m.n + '. Размер: ' + SIZEN[IA.size(it)] + '. Вес: ' + (Math.round((it.w || 0) * 100) / 100) + ' кг.');
      L.push('На ощупь — ' + HARDN(IA.hard(it)) + (IA.tough(it) >= 7 ? ', не порвать и не перекусить' : IA.tough(it) >= 4 ? ', тянется и не рвётся сразу' : '') + '.'); know(it, 'h', 1);
      const pre = IA.prefix(it); if (pre) L.push('Состояние: ' + lc(pre) + '.');
      if (it.mw) L.push('Износ: ' + Math.max(0, Math.round(100 - 100 * it.wr / it.mw)) + '%.');
      const int = (P.st && P.st.int) || 5;
      if (int >= 6 && it.v) L.push('Цена на глаз: около ' + Math.max(1, Math.round(it.v * (0.8 + rnd() * 0.4))) + ' монет.');
      if (it.hist && it.hist[0]) L.push(it.hist[0]);
      if (/twoheads_coin/.test(it.b) && int >= 7) { L.push('Если приглядеться, с обеих сторон — орёл. Монета для споров, которые нельзя проиграть.'); know(it, 'real', 'Фальшивка: орёл с обеих сторон.'); }
      if (it.b === 'cheat_dice' && int >= 7) { L.push('Точки на одной грани чуть глубже. Кости со свинцом.'); know(it, 'real', 'Шулерские: со свинцовым грузиком.'); }
      // узнать, что вещь делает
      if (Gm.itemKnown && !Gm.itemKnown(it) && Gm.learnItem) {
        const S = IA.state(P), key = 'st' + it.u;
        S.studied = S.studied || {};
        if ((S.studied[key] || -1e9) < G.S.time - 1440) {
          S.studied[key] = G.S.time;
          if (rnd() < 0.25 + (int - 5) * 0.07 + ((P.st && P.st.luck) || 5) * 0.01) { Gm.learnItem(it); L.push('{#a0d0a0|Ты понимаешь, для чего эта вещь и что она умеет.}'); }
          else L.push('Что она умеет — пока не понять. Завтра можно посмотреть снова.');
        }
        const keys = Object.keys(S.studied); if (keys.length > 300) for (const k of keys.slice(0, 100)) delete S.studied[k];
      }
      // прежний «внимательный взгляд» (история вещи, тайны из js/data/life_secrets.js, находки в складках) — в то же окно
      const Life = E.Life;
      let old = '';
      if (Life && Life.examine) {
        const pp = UI.popup, et = Gm.endTurn;
        UI.popup = function (t, x) { old = x || ''; };
        Gm.endTurn = function () {};
        try { Life.examine(it); } catch (e) { console.warn('ia examine', e); } finally { UI.popup = pp; Gm.endTurn = et; }
      }
      UI.popup(Items.name(it), (old ? old + '\n\n' : '') + Gm.fmt(L.join('\n')));
      turn(3);
    }, { k: 1 });
  };
  // повертеть в руках: иногда в шве, под донцем, в щели — что-то есть
  const SECRET_SPOT = { doll: ['linen_thread', 'gold:4', 'doc_note'], ward_doll: ['linen_thread', 'charm'], music_box: ['gold:6'], snuffbox: ['old_coin'], figurine: ['gold:2'], toy_horse: ['old_coin'], old_mug: ['old_coin'], lone_glove: ['silver_ring', 'gold:3'], lone_glove_r: ['gold:3'], hood: ['gold:2'], boots: ['old_coin', 'gold:2'], pouch: ['gold:5'], coin_purse: ['gold:7'], book: ['pressed_flower', 'gold:3'], blank_book: ['pressed_flower'], owl_stuffed: ['map_scrap'], birdcage: ['feather'], skull: ['old_coin'], shell: ['pearl'] };
  A.turn = function (it) {
    IA.play('turn', it, () => {
      const spots = SECRET_SPOT[it.b];
      const h = U.hash(it.u || 7, 91) % 100;
      if (spots && !it.found && h < 45) {
        it.found = 1;
        const s = spots[h % spots.length];
        if (s.startsWith('gold:')) { Gm.give('gold', +s.slice(5)); msg('Ты вертишь ' + nm(it) + ' — и нащупываешь потайное место. Внутри — монеты.', '#e0c070'); }
        else if (D.items[s]) { Gm.give(s, 1, true); msg('Ты вертишь ' + nm(it) + ' — и нащупываешь потайное место. Внутри: ' + lc(D.items[s].n) + '.', '#e0c070'); }
        Gm.cnt('secret_spots');
      } else {
        it.found = it.found || (spots ? 1 : 0);
        const m = IA.mat(it);
        msg(pick(['Ты вертишь ' + nm(it) + ' в руках. ' + (m.light ? 'Почти ничего не весит.' : m.dense > 5 ? 'Тяжёл' + ({ f: 'ая', n: 'ое', p: 'ые' }[it.g] || 'ый') + ' для своего размера.' : 'Ничего не прячется.'), 'Со всех сторон — ' + m.n + '. Ничего нового.', 'Ты разглядываешь ' + nm(it) + ' на свет. Обычн' + ({ f: 'ая', n: 'ое', p: 'ые' }[it.g] || 'ый') + ', как ни крути.']));
      }
      turn(2);
    });
  };
  // понюхать
  A.sniff = function (it) {
    IA.play('sniff', it, () => {
      const m = IA.mat(it), B = IA.body(), s = pick(m.smell || ['ничем особенным']);
      know(it, 's', s.replace(/^пахнет /, ''));
      const L = ['Ты нюхаешь ' + nm(it) + ': ' + s + '.'];
      if (spoiled(it)) L.push(keenNose(B) ? 'Нос морщится сам: это испортилось, есть нельзя.' : 'Пахнет... несвежо. Лучше не надо.');
      else if (poisonous(it) && (keenNose(B) || B.x.fine)) { L.push('Под запахом — горькая нота яда. Тело говорит: не ешь.'); know(it, 'tox', 1); }
      if (m.sneeze && B.ph.id !== 'tiefling') { L.push('А-апчхи! В носу щекочет ещё долго.'); if (Gm.thirstAdd) Gm.thirstAdd(2); }
      if (m.nectar || it.b === 'bouquet') { L.push(B.x.nectar ? 'Нектар! Голова кружится от сладости.' : 'На душе теплеет.'); Gm.fx('joy', B.x.nectar ? 240 : 90); }
      if (m.arcane) L.push('В носу покалывает, как перед грозой.');
      if (B.ph.id === 'catfolk' && /milk|cream|curd|sour_cream|butter/.test(it.b)) { L.push('Молоко... Хвост сам начинает подрагивать.'); Gm.fx('joy', 60); }
      if (B.ph.id === 'mousefolk' && m.id === 'cheese') { L.push('Сыр. Усы дрожат. Как же хорошо пахнет.'); Gm.fx('joy', 90); }
      if (B.ph.id === 'vampire' && m.dig === 'blood') L.push('Кровь. Клыки ноют от желания.');
      msg(L.join(' '));
      turn(1);
    });
  };
  // лизнуть: узнать вкус почти без риска; гном знает руду и металл на язык
  A.lick = function (it) {
    IA.play('lick', it, () => {
      const P = P_(), m = IA.mat(it), B = IA.body(), t = pick(m.taste || ['ничего не понятно']);
      know(it, 't', t);
      const L = ['Ты касаешься языком: ' + t + '.'];
      const S = IA.state(P); S.tasted[m.id] = (S.tasted[m.id] || 0) + 1;
      if (B.x.stone && (m.dig === 'metal' || m.id === 'ore' || m.id === 'stone' || m.id === 'gem' || m.id === 'crystal')) {
        const pure = m.id === 'gold' ? 'Чистое золото, без примеси меди.' : m.id === 'silver' ? 'Серебро, хорошей пробы.' : m.id === 'copper' ? 'Медь — может, позолоченная, но медь.' : m.id === 'ore' ? 'Руда с железом — и неплохим.' : m.id === 'steel' ? 'Сталь, калёная, честная.' : m.id === 'metal' ? 'Железо, с ржавчиной.' : m.id === 'bronze' ? 'Бронза — медь с оловом.' : m.id === 'gem' || m.id === 'crystal' ? 'Настоящий камень, не стекляшка.' : 'Порода пустая, без жилы.';
        L.push('Язык гнома не обманешь: ' + pure); know(it, 'real', pure);
      }
      if (/twoheads_coin|holed_coin/.test(it.b) && B.x.stone) know(it, 'real', 'Медь под позолотой.');
      if (poisonous(it)) { if (B.x.fine || B.x.stone) { L.push('Кончик языка немеет — яд. Это есть нельзя.'); know(it, 'tox', 1); } else if (rnd() < 0.3 * (1 - B.tox)) { Gm.fx('nausea', 40); L.push('Язык немеет, подступает тошнота.'); } }
      if (spoiled(it)) L.push(B.x.iron ? 'Тухловато — самое то.' : 'Фу. Испорчено.');
      if (m.thirst && !B.x.salt && Gm.thirstAdd) { Gm.thirstAdd(6); L.push('Солоно — сразу хочется пить.'); }
      if (m.id === 'silver' && B.ph.id === 'vampire') { hurt(2, 'silver'); L.push('Серебро жжёт язык!'); }
      if (m.id === 'magic' && P.mp != null && P.mmp) { P.mp = Math.min(P.mmp, P.mp + 1); L.push('Язык щиплет — в тебя втекает капля силы.'); }
      if ((m.cold || m.dig === 'metal') && Gm.coldLevel && Gm.coldLevel() >= 2 && !B.x.fire) { hurt(1, 'frost'); L.push('Мороз! Язык прилипает — отрываешь с болью.'); turn(5); }
      if (m.stain) L.push('Губы и язык теперь синие.');
      if (m.soot) L.push('Во рту сажа.');
      if (B.ph.id === 'catfolk' && m.dig === 'sweet') L.push('Сладости ты не чувствуешь — просто что-то липкое.');
      if (B.ph.id === 'vampire' && !['blood', 'meat'].includes(m.dig) && D.items[it.b] && D.items[it.b].t === 'food') L.push('На вкус — как остывший пепел.');
      msg(L.join(' '));
      turn(1);
    });
  };
  // главное: попробовать откусить — и что из этого выйдет
  IA.judge = function (it, mode) {
    const m = IA.mat(it), B = IA.body();
    if (m.liquid) return { k: 'liquid' };
    const hard = IA.hard(it);
    let tough = IA.tough(it);
    if (mode !== 'gnaw' && hard > B.teeth + 0.5) return { k: 'hard', over: hard - B.teeth };
    if (mode === 'gnaw' && hard > B.teeth + 2) return { k: 'hard', over: hard - B.teeth - 1.5 };
    const grip = mode === 'crack' ? 1.5 : mode === 'gnaw' ? 3.5 : 0;
    // маленький рот берёт кусочек поменьше — и усилия на него нужно меньше
    if (mode !== 'crack') tough *= 0.6 + 0.4 * Math.min(1, B.mouth.k);
    // немного жёстче, чем по силам, — всё равно откусишь, только жевать дольше
    if (tough > B.jaw + grip + 2.5) return { k: 'tough', gap: tough - B.jaw - grip - 2.5 };
    if (tough > B.jaw + grip) return { k: 'ok', chewy: 1 };
    return { k: 'ok' };
  };
  const BITE_OK = {
    tiny: ['Ты отщипываешь зубками самый краешек — на один укус крохи.', 'Крошечный кусочек — и ещё один, и ещё.'],
    small: ['Ты аккуратно откусываешь.', 'Маленький, но честный кусок.'],
    human: ['Ты откусываешь кусок.', 'Кусь — поддаётся.', 'Зубы входят — кусок твой.'],
    muzzle: ['Ты прихватываешь край боковыми зубами и, наклонив голову, отрываешь кусок.', 'Мордочка набок — кусь — кусок отходит.'],
    snout: ['Пасть смыкается — кусок отходит целиком.', 'Ты перехватываешь клыками и рвёшь, мотнув головой.'],
    wide: ['Клыки смыкаются — кусок твой.', 'Ты кусаешь широко — половины как не бывало.'],
    beak: ['Клюв щёлкает — ты отрываешь клочок и запрокидываешь голову, чтобы проглотить.', 'Тюк-тюк — клочок за клочком, и вверх, в горло.'],
    huge: ['Ты откусываешь половину разом.', 'Один укус — и от вещи мало что осталось.'],
  };
  const CHEW = { grind: 'Ты перетираешь кусок, двигая челюстью из стороны в сторону.', beak: 'Жевать нечем — глотаешь так.', chewy: 'Жуёшь, жуёшь, жуёшь — челюсть устала.' };
  // откусить: один кусок. full — есть до конца
  IA.bite = function (it, opt) {
    opt = opt || {};
    const P = P_(), B = IA.body(), m = IA.mat(it), b = D.items[it.b] || {};
    const J = opt.whole ? (IA.mat(it).liquid ? { k: 'liquid' } : { k: 'ok' }) : IA.judge(it, opt.mode);
    const isFood = b.t === 'food';
    if (J.k === 'liquid') { msg('Это пьют, а не кусают.'); return { k: 'liquid' }; }
    if (worn(it)) { msg('Сначала сними.'); return { k: 'worn' }; }
    if (J.k === 'hard') {
      const L = [pick(B.mouthId === 'beak' ? ['Клюв стучит, как по камню.', 'Тюк — и клюв соскальзывает.'] : B.mouthId === 'tiny' ? ['Ты пытаешься прокусить — ротик слишком мал, а оно твёрже ореха.'] : ['Зубы скользят по твёрдому. Ой.', 'Ты кусаешь — и в челюсть отдаёт звоном.', 'Твёрдо. Очень твёрдо.'])];
      know(it, 'h', 1);
      if (m.id === 'gold' || m.soft) { L.push('Но на металле остаются следы зубов — золото настоящее.'); know(it, 'real', 'Настоящее золото: мягкое, на нём следы зубов.'); it.gnaw = (it.gnaw || 0) + 1; }
      if (J.over > 0.5 && rnd() < Math.min(0.85, 0.25 + J.over * 0.18)) L.push(chipTooth(Math.min(2, J.over / 2)));
      if (m.sharpBits && rnd() < 0.5) { hurt(2, 'glass'); L.push('Край режет губу. Кровь.'); }
      return { k: 'hard', text: L.join(' ') };
    }
    if (J.k === 'tough') {
      know(it, 'h', 1);
      it.gnaw = Math.min(9, (it.gnaw || 0) + (m.chewy ? 0 : 0.34));
      if (m.id === 'gold') { it.gnaw = Math.min(9, (it.gnaw || 0) + 1); know(it, 'real', 'Настоящее золото: мягкое, на нём следы зубов.'); return { k: 'tough', text: 'Ты прикусываешь — на металле остаются вмятины от зубов. Золото настоящее, мягкое. Но откусить его нельзя.' }; }
      const L = [pick(B.x.nibble ? ['Ты висишь на краешке всем весом — без толку.', 'Ни кусочка: слишком жёстко для твоих зубок.'] : ['Тянешь зубами — не поддаётся. Жуёшь край, но кусок не отходит.', 'Ты грызёшь — следы зубов есть, куска нет.'])];
      if (isFood) L.push('Нарежь ножом или размочи в воде — тогда получится.');
      else if (J.gap < 3.5 && !B.x.nibble) L.push('Можно погрызть подольше — может, поддастся.');
      return { k: 'tough', text: L.join(' ') };
    }
    // кусок есть
    const maxB = IA.maxBites(it);
    const dm = IA.diet(it);
    let n = 0;
    const L = [];
    if (opt.whole) L.push(pick(B.x.swallow ? ['Ты раскрываешь пасть пошире и глотаешь целиком. Шея ходит волной.'] : B.mouthId === 'beak' ? ['Ты подбрасываешь — и ловишь клювом, глотаешь не жуя.'] : ['Ты глотаешь не жуя — проскальзывает целиком.']));
    else L.push(pick(BITE_OK[B.mouthId] || BITE_OK.human));
    const t = pick(m.taste || ['вкус непонятный']); know(it, 't', t); know(it, 'b', 1);
    L.push('Вкус: ' + t + '.');
    const share = opt.whole ? Math.max(0.0001, 1 - (it.bites || 0) / maxB) : 1 / maxB;
    if (isFood) n = (b.food || (it.food || 6)) * share * Math.max(0, dm) * stateMul(it);
    else n = Math.min(30, (m.nut || 0) * Math.max(0.05, it.w || 0.1) * 10 * share * Math.max(0, dm));
    // особые тела
    const spec = special(it, m, B, share);
    if (spec.n != null) n = spec.n;
    if (spec.text) L.push(spec.text);
    if (!opt.whole && !spec.noChew) { if (B.mouthId === 'beak') L.push(CHEW.beak); else if ((m.chewy && !it.cut) || IA.judge(it).chewy) L.push(CHEW.chewy); else if (B.x.grind && rnd() < 0.6) L.push(CHEW.grind); }
    const got = nourish(n);
    if (!spec.text) {
      if (dm >= 1.25 && got > 0) L.push(pick(['Как же хорошо! Тело говорит спасибо.', 'Это — твоя еда.']));
      else if (dm > 0 && dm < 0.5 && isFood) L.push(pick(['Сытости почти нет — не твоя еда.', 'Ешь, а голод не уходит.']));
      else if (dm <= 0 && !isFood) L.push(m.dig === 'glass' || m.dig === 'metal' || m.dig === 'mineral' ? 'Оно ложится в живот камнем. Проку никакого.' : 'Глотаешь — и ничего. Твой желудок такого не знает.');
    }
    // вредное
    let tox = m.tox + (spoiled(it) ? 0.35 : 0) + (poisonous(it) ? 0.25 : 0) + (it.dirty ? 0.12 : 0);
    if (m.raw && (B.x.raw || (B.x.rawfish && m.dig === 'fish'))) tox *= 0.1;
    if (B.x.iron) tox *= 0.35;
    if (tox > 0 && rnd() < tox * (1 - B.tox) * (opt.whole ? 1.6 : 1)) {
      if (tox > 0.3 && rnd() < 0.5) { Gm.fx('poison', 15 + Math.round(tox * 30)); L.push('Во рту — горечь, живот сводит. Яд.'); know(it, 'tox', 1); }
      else { Gm.fx('nausea', 60); L.push('Желудок протестует.'); }
    }
    if (dm < 0) { Gm.fx('nausea', 90); hurt(Math.round(-dm * 6), 'stomach'); L.push('Тебе это противопоказано — живот сводит.'); }
    if ((m.dig === 'metal' || m.dig === 'mineral' || m.dig === 'glass') && !spec.ok && rnd() < (opt.whole ? 0.6 : 0.25)) { Gm.fx('nausea', 120); L.push('Тяжесть в животе.'); }
    if (m.sharpBits && !B.x.firebelly) { hurt(opt.whole ? 4 : 2, 'glass'); L.push('Острые края! Рот в крови.'); }
    if (m.juicy && Gm.thirstAdd) Gm.thirstAdd(-3);
    if (m.thirst && !B.x.salt && Gm.thirstAdd) Gm.thirstAdd(8);
    if (m.cold && Gm.thirstAdd) Gm.thirstAdd(-8);
    if (m.dig === 'spice' && !B.x.fire) { if (Gm.thirstAdd) Gm.thirstAdd(5); L.push('Жжёт! Слёзы градом.'); }
    const S = IA.state(P); S.tasted[m.id] = (S.tasted[m.id] || 0) + 1;
    // что стало с вещью
    if (opt.whole) { finishItem(it, L); }
    else {
      it.bites = (it.bites || 0) + 1;
      if (it.bites >= maxB) finishItem(it, L);
      else if (!(it.q > 1)) { const base = D.items[it.b] || {}; it.w = Math.round((base.w || it.w || 0) * (1 - it.bites / maxB) * 100) / 100; it.v = Math.floor((base.v || 0) * (1 - it.bites / maxB)); }
    }
    if (isFood && Gm.cnt) Gm.cnt('bites');
    return { k: 'ok', text: L.join(' '), n: got };
  };
  // сколько проку от того, что с едой сделали
  function stateMul(it) { let k = 1; if (it.toast) k *= 1.1; if (it.honeyed) k *= 1.2; if (it.spiced) k *= 1.1; if (it.dirty) k *= 0.9; if (it.crack && IA.mat(it).shell) k *= 1.2; return k; }
  // съедено до конца: что остаётся
  const LEFT = [[/^(apple|ice_apple|dragon_pear|candied_apple)$/, 'apple_core'], [/fish|eel|herring|roach|dreamfish/, 'fish_bones'], [/^(marrow_bone|bear_paw.*)$/, 'bone']];
  function finishItem(it, L) {
    const left = LEFT.find(([re]) => re.test(it.b));
    useUp(it, 1);
    it.bites = 0;
    if (left && D.items[left[1]] && left[1] !== it.b) { Gm.give(left[1], 1, true); L.push('Остал' + (left[1] === 'fish_bones' ? 'ись' : 'ся') + ': ' + lc(D.items[left[1]].n) + '.'); }
    else L.push(pick(['Больше ничего не осталось.', 'Вот и всё.']));
  }
  // особые тела: { n — сколько сытости (вместо обычной), text, ok — не вредно, noChew }
  function special(it, m, B, share) {
    const id = B.ph.id, out = {};
    if (B.x.firebelly && (m.dig === 'coal')) { out.n = 6 * share; out.text = 'Уголь хрустит и разгорается внутри тёплым огоньком.'; out.ok = 1; Gm.fx('warmth', 240); return out; }
    if (B.x.fire && m.dig === 'coal') { out.n = 2 * share; out.text = 'Пепел и сажа — привычный вкус. Ничего страшного.'; out.ok = 1; return out; }
    if (B.x.gizzard && m.id === 'stone' && IA.size(it) <= 1) { out.n = 0; out.text = 'Камешек скатывается в зоб. Теперь еда пойдёт впрок.'; out.ok = 1; out.noChew = 1; Gm.fx('gizzard', 1440); return out; }
    if (B.x.nectar && (m.nectar || m.dig === 'sweet' || m.id === 'honey')) { out.text = 'Нектар! Сладость до кончиков крыльев.'; Gm.fx('nectar', 240); return out; }
    if (id === 'mousefolk' && m.id === 'cheese') { out.text = 'Сыр! Мир на миг становится совершенным.'; Gm.fx('joy', 240); return out; }
    if (id === 'catfolk' && m.dig === 'sweet') { out.text = 'Сладкого ты не чувствуешь — просто что-то липкое.'; return out; }
    if (id === 'vampire' && m.dig === 'blood') { out.text = 'Кровь. Сила возвращается в жилы.'; Gm.healPlayer(4, true); return out; }
    if (id === 'vampire' && !['meat', 'blood'].includes(m.dig) && (D.items[it.b] || {}).t === 'food') { out.text = 'На вкус — как пепел. Голод отступает едва-едва.'; return out; }
    if (B.x.goat && (m.dig === 'paper' || m.dig === 'fiber' || m.id === 'bark' || m.dig === 'leaf')) { out.text = m.dig === 'paper' ? 'Бумага жуётся приятно. Что там было написано? Уже неважно.' : 'Козье нутро всё перемелет. Даже вкусно.'; out.ok = 1; return out; }
    if (B.x.gnaw && (m.dig === 'wood' || m.id === 'bark')) { out.text = 'Резцы с удовольствием точатся о дерево.'; IA.state().teeth = Math.min(100, IA.state().teeth + 3); Gm.fx('content', 60); out.ok = 1; return out; }
    if (B.x.plantkin && (m.dig === 'leaf' || m.id === 'bark' || m.dig === 'flower')) { out.text = 'Сок листвы — как родниковая вода для корней.'; Gm.healPlayer(2, true); return out; }
    if (id === 'dwarf' && m.dig === 'mineral' && m.id === 'salt') { out.text = 'Соль — к пиву бы.'; return out; }
    if (B.x.iron && spoiled(it)) { out.text = 'Тухловато — самое то.'; out.ok = 1; return out; }
    if (B.x.graze && m.id === 'grass') { out.text = 'Свежая трава — сладкая и сытная.'; return out; }
    if (m.id === 'silver' && id === 'vampire') { hurt(3, 'silver'); out.text = 'Серебро жжёт рот!'; return out; }
    return out;
  }
  // откусить (одно действие)
  A.bite = function (it) {
    const J = IA.judge(it);
    const kind = J.k === 'ok' ? 'bite' : J.k === 'liquid' ? null : 'fail';
    if (!kind) { msg('Это пьют, а не кусают.'); return; }
    const m = IA.mat(it);
    IA.play(kind, it, () => {
      if (!inv(it)) return;
      const r = IA.bite(it);
      if (r.text) msg(r.text, r.k === 'ok' ? '#d8c8a0' : '#e0a070');
      turn(r.k === 'ok' ? 2 : 1);
    }, { emit: J.k === 'ok' && (m.crumbs || m.id === 'paper' || m.dig === 'wood') ? 0.45 : null });
  };
  // съесть целиком: кусок за куском, пока не кончится (или не кончатся силы)
  A.eatAll = function (it) {
    const go = () => {
      const step = () => {
        if (!inv(it)) return;
        const J = IA.judge(it);
        IA.play(J.k === 'ok' ? 'bite' : 'fail', it, () => {
          if (!inv(it)) return;
          const q0 = it.q || 1;
          const r = IA.bite(it);
          if (r.text) msg(r.text, r.k === 'ok' ? '#d8c8a0' : '#e0a070');
          turn(2);
          // дальше — если кусается, ещё не съедено, не сыт и ничего не случилось
          if (r.k === 'ok' && inv(it) && (it.q || 1) === q0 && (it.bites || 0) > 0 && G.P.hunger < 99 && !G.P.dead) (IA.instant ? step() : setTimeout(step, 120));
        });
      };
      step();
    };
    if (precious(it)) { msg('Рука не поднимается: вещь слишком важная.', '#e0a070'); return; }
    if ((D.items[it.b] || {}).t !== 'food' && (it.v || 0) >= 15 && !IA.instant) UI.confirm('Съесть «' + Items.name(it) + '»? Назад не вернёшь.', go); else go();
  };
  // проглотить целиком (кто может: ящеры, клювы, великаны — мелочь)
  IA.canSwallow = function (it) {
    const B = IA.body(), s = IA.size(it), m = IA.mat(it);
    if (m.liquid || worn(it)) return false;
    const cap = B.x.swallow ? 2 : B.mouthId === 'beak' ? 0 : B.x.clumsy ? 1 : -1;
    return s <= cap && IA.hard(it) <= B.teeth + 3;
  };
  A.swallow = function (it) {
    if (precious(it)) { msg('Рука не поднимается: вещь слишком важная.', '#e0a070'); return; }
    IA.play('swallow', it, () => {
      if (!inv(it)) return;
      const r = IA.bite(it, { whole: 1 });
      if (r.text) msg(r.text, '#d8c8a0');
      turn(2);
    });
  };
  // погрызть: долго, упорно; зубы точатся (у кого резцы), челюсть крепнет, вещь — в следах
  A.gnaw = function (it) {
    IA.play('gnaw', it, () => {
      if (!inv(it)) return;
      const P = P_(), B = IA.body(), S = B.S, m = IA.mat(it);
      const J = IA.judge(it, 'gnaw');
      const L = [];
      if (J.k === 'hard') { L.push('Ты грызёшь — зубы соскальзывают и ноют.'); if (rnd() < 0.5) L.push(chipTooth(Math.min(2, J.over / 2))); msg(L.join(' '), '#e0a070'); turn(3); return; }
      it.gnaw = Math.min(9, (it.gnaw || 0) + 1);
      if (it.mw) it.wr = Math.max(1, it.wr - Math.ceil(it.mw * 0.04));
      if (!(it.q > 1) && it.v) it.v = Math.max(0, Math.floor(it.v * 0.93));
      const hardWork = IA.tough(it) >= B.jaw - 1;
      if (hardWork) { S.jawXp += 1; if (Math.floor(S.jawXp / 12) > Math.floor((S.jawXp - 1) / 12) && S.jawXp / 12 <= 2) L.push('{#a0d0a0|Челюсть окрепла от упорной работы.}'); }
      if (B.x.gnaw) { S.teeth = Math.min(100, S.teeth + 4); Gm.fx('content', 90); L.push(pick(['Резцы точатся — и это лучшее чувство на свете.', 'Хрум-хрум-хрум. Зубам хорошо.'])); }
      else L.push(pick(['Ты грызёшь ' + nm(it) + '. На ' + m.n.replace(/о$/, 'е') + ' остаются следы зубов.', 'Грызёшь, грызёшь — нервы успокаиваются.']));
      // разгрызть насквозь: если от упорства вещь поддалась
      if (J.k === 'ok' && it.gnaw >= 4 && m.dig !== 'metal' && m.dig !== 'mineral') {
        const r = IA.bite(it);
        if (r.text) L.push(r.text);
      }
      Gm.calc();
      msg(L.join(' '));
      turn(5);
    }, { emit: 0.5 });
  };
  // разгрызть: кость, орех, панцирь, яйцо — что внутри
  IA.crackable = (it) => { const m = IA.mat(it); return !!(m.marrow || m.shell || m.id === 'nut' || it.b === 'marrow_bone' || /bear_paw$/.test(it.b)) && !it.crack; };
  A.crack = function (it) {
    const J = IA.judge(it, 'crack');
    IA.play(J.k === 'ok' ? 'crack' : 'fail', it, () => {
      if (!inv(it)) return;
      const m = IA.mat(it), L = [];
      if (J.k === 'hard') { L.push('Ты сжимаешь челюсти что есть сил — и только больно зубам.'); if (rnd() < 0.6) L.push(chipTooth(Math.min(2, J.over / 2))); msg(L.join(' '), '#e0a070'); turn(2); return; }
      if (J.k === 'tough') { L.push('Не поддаётся. Челюсти не хватает — нужен камень или молоток.'); msg(L.join(' '), '#e0a070'); turn(2); return; }
      crackIt(it, L, 'зубами');
      IA.state().jawXp += 1;
      msg(L.join(' '));
      turn(3);
    }, { emit: 0.47 });
  };
  function crackIt(it, L, how) {
    const m = IA.mat(it);
    if (m.marrow || it.b === 'marrow_bone') {
      useUp(it, 1);
      Gm.give('bone_marrow', 1, true); if (rnd() < 0.7) Gm.give('bone_shard', 1, true);
      L.push('Кость лопается ' + how + ' с сухим треском — внутри жирный мозг.');
      return;
    }
    if (m.id === 'egg') { it.crack = 2; L.push('Скорлупа трескается. Внутри — то, что и должно быть в яйце.'); return; }
    it.crack = 2;
    L.push(m.id === 'nut' ? 'Скорлупки летят — ядрышки целы. Так сытнее.' : m.shell ? 'Панцирь хрустит — мясо можно достать.' : 'Трещит и раскалывается.');
  }
  // постучать: звук; полое, с секретом, с трещиной — слышно
  A.knock = function (it) {
    IA.play('knock', it, () => {
      const m = IA.mat(it), L = ['Ты стучишь по ' + nm(it) + ': ' + (m.knock || 'стукает') + '.'];
      know(it, 'k', m.knock || 'стукает');
      if (SECRET_SPOT[it.b] && !it.found) L.push('Звук какой-то... пустой. Внутри что-то есть?');
      else if (it.b === 'cheat_dice') { L.push('Внутри перекатывается грузик. Кости шулерские.'); know(it, 'real', 'Шулерские: со свинцовым грузиком.'); }
      else if (it.b === 'locked_box') L.push('Внутри что-то звякает о стенку.');
      else if (it.crack) L.push('Дребезжит — трещина.');
      else if (it.mw && it.wr < it.mw * 0.4) L.push('Звук глухой: вещь изношена.');
      else if ((m.dig === 'metal') && it.mods) L.push('Звон чистый и долгий — хорошая работа.');
      msg(L.join(' '));
      turn(1);
    });
  };
  // поскрести ногтем или ножом: твёрдость, позолота, стекло вместо камня; дерево — стружка
  A.scratch = function (it) {
    IA.play('scratch', it, () => {
      const m = IA.mat(it), P = P_(), L = [];
      const blade = P.inv.find((x) => /knife|dagger|rondel|cleaver/.test(x.b));
      const tool = blade ? 'ножом' : 'ногтем';
      const force = blade ? 6 : 2.5;
      know(it, 'h', 1);
      if (IA.hard(it) < force) {
        L.push('Ты скребёшь ' + tool + ' — остаётся царапина. ' + (m.id === 'gold' ? 'Под царапиной — то же золото.' : m.id === 'copper' && /coin/.test(it.b) ? 'Под тонким блеском — медь.' : m.id === 'wax' ? 'Воск сходит мягкой стружкой.' : ''));
        if (m.id === 'copper' && /coin/.test(it.b)) know(it, 'real', 'Медь под позолотой.');
        if (m.id === 'gold') know(it, 'real', 'Настоящее золото — насквозь.');
        if ((m.id === 'wood' || m.id === 'bark') && blade && !precious(it) && !worn(it)) { Gm.give('shavings', 1, true); L.push('Получилась горсть стружки.'); if (it.mw) it.wr = Math.max(1, it.wr - 1); }
        if (m.id === 'stone' && blade) L.push('Камень мягкий — известняк.');
      } else {
        L.push('Ты скребёшь ' + tool + ' — ни следа. Твёрдое.');
        if (m.id === 'gem' || m.id === 'crystal') { L.push(blade ? 'Нож скользит, а камень цел: настоящий.' : 'Ноготь не берёт.'); if (blade) know(it, 'real', 'Настоящий камень: нож не царапает.'); }
        if (m.id === 'glass' && blade) { L.push('А вот нож оставляет след — стекло.'); know(it, 'real', 'Стекло, а не камень.'); }
      }
      if (it.dirty && blade) { it.dirty = 0; L.push('Заодно соскребаешь грязь.'); }
      msg(L.join(' '));
      turn(2);
    });
  };
  // потрясти
  A.shake = function (it) {
    IA.play('shake', it, () => {
      const m = IA.mat(it), L = [];
      if (it.cont) { const base = D.items[it.b] || {}; L.push(it.water ? (base.sips ? 'Плещется: глотков ' + (it.sips == null ? base.sips : it.sips) + '.' : 'Внутри плещется вода.') : 'Пусто. Ни звука.'); }
      else if (it.b === 'locked_box') L.push('Что-то перекатывается и звякает — не пусто.');
      else if (SECRET_SPOT[it.b] && !it.found) L.push('Внутри что-то шуршит.');
      else if (it.b === 'bottle_letter') L.push('Свёрнутая бумага шуршит о стекло.');
      else if (it.b === 'dice' || it.b === 'cheat_dice') { const a = 1 + Math.floor(rnd() * 6), b = it.b === 'cheat_dice' ? 6 : 1 + Math.floor(rnd() * 6); L.push('Кости стучат в ладонях... выпало ' + a + ' и ' + b + '.'); }
      else if (m.liquid) L.push('Плещется.');
      else if (m.brittle && rnd() < 0.08 && !precious(it)) { L.push('Хрясь! Внутри что-то треснуло.'); it.crack = (it.crack || 0) + 1; }
      else L.push(pick(['Ничего не гремит.', 'Тряхнул[|а] — тишина.']));
      if (E.Hold && E.Hold.shake && it.cont && it.water) { it.slosh = (it.slosh || 0) + 1.2; }
      msg(L.join(' '));
      turn(1);
    });
  };
  // подбросить и поймать: ловкость; хрупкое бьётся, монета решает спор
  A.toss = function (it) {
    IA.play('toss', it, () => {
      if (!inv(it)) return;
      const P = P_(), m = IA.mat(it), dex = (P.st && P.st.dex) || 5;
      const ok = rnd() < clamp(0.55 + (dex - 5) * 0.06 - (IA.size(it) >= 3 ? 0.2 : 0) - (worn(it) ? 1 : 0), 0.1, 0.97);
      if (ok) {
        if (/coin/.test(it.b) || it.b === 'old_coin') { const heads = it.b === 'twoheads_coin' || rnd() < 0.5; msg('Монета взлетает, звенит — ' + (heads ? 'орёл' : 'решка') + '.' + (it.b === 'twoheads_coin' ? ' Как всегда.' : '')); }
        else msg(pick(['Подбросил[|а] — поймал[|а]. Ловко.', 'Вверх — и снова в ладони.']));
        if (rnd() < 0.3) Gm.fx('joy', 30);
      } else if (m.brittle && !precious(it)) { shatter(it, ['Мимо ладони — дзынь!']); }
      else { msg('Мимо! ' + Items.name(it) + ' падает к ногам.', '#e0a070'); dropAt(it, P.x, P.y); dirtyByGround(it); }
      turn(1);
    });
  };
  function dropAt(it, x, y) { const P = P_(), m = G.map; if (!inv(it)) return; for (const s of ['hand', 'off']) if (P.eq[s] === it) P.eq[s] = null; for (const k in P.eq) if (P.eq[k] === it) P.eq[k] = null; Gm.removeItem(it); m.items = m.items || []; m.items.push({ x, y, it }); }
  function dirtyByGround(it) { const m = G.map, P = P_(); const t = m && m.tiles[P.y * m.w + P.x]; if (t != null && [T.SWAMP, T.BOG, T.ASH, T.SAND, T.DUNE].includes(t)) it.dirty = 1; else if (rnd() < 0.3) it.dirty = 1; }
  // разбилось
  function shatter(it, L) {
    const m = IA.mat(it);
    useUp(it, 1);
    const bits = m.id === 'glass' ? 'glass_shard' : m.id === 'ceramic' ? 'potsherd' : m.id === 'crystal' ? 'glass_shard' : m.id === 'shell' ? 'pebble' : null;
    if (bits) Gm.give(bits, 1 + (rnd() < 0.5 ? 1 : 0), true);
    L.push(m.id === 'egg' ? 'Яйцо разбивается — всё вытекло.' : 'Разлетается на куски.' + (bits ? ' Осталось: ' + lc(D.items[bits].n) + '.' : ''));
    msg(L.join(' '), '#e0a070');
  }
  // метнуть вперёд: летит по взгляду, бьёт того, кто на пути
  A.throwIt = function (it) {
    IA.play('toss', it, () => {
      if (!inv(it)) return;
      const P = P_(), m = G.map, d = G.faceDir || [0, 1], str = (P.st && P.st.str) || 5, w = Math.max(0.05, it.w || 0.1);
      const range = Math.max(1, Math.min(8, Math.round(2 + str * 0.5 - w * 0.8)));
      let x = P.x, y = P.y, hit = null;
      for (let i = 0; i < range; i++) {
        const nx = x + d[0], ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || !TL[m.tiles[ny * m.w + nx]].walk) break;
        x = nx; y = ny;
        const e = m.occ && m.occ.get(y * m.w + x);
        if (e && !e.dead) { hit = e; break; }
      }
      const mt = IA.mat(it);
      const L = ['Ты бросаешь ' + nm(it) + '.'];
      if (hit) {
        const dmg = Math.max(1, Math.round(w * 2 + mt.hard * 0.5 + str * 0.2));
        if (E.Combat && E.Combat.hurtEnt && (hit.hostile || hit.kind === 'mon')) { E.Combat.hurtEnt(hit, dmg, 'player', 'blunt'); L.push('Попадание! ' + (hit.n || hit.name || 'Цель') + ' получает ' + dmg + '.'); }
        else { L.push('Попадает в ' + lc(hit.n || hit.name || 'кого-то') + '. «Эй!»'); if (hit.npc != null && Gm.op) Gm.op(hit.npc, -4); }
      }
      if (mt.brittle && !precious(it)) { shatter(it, L); }
      else { dropAt(it, x, y); if (it.b === 'snowball') { Gm.removeItem(it); const arr = G.map.items; const i = arr.findIndex((q) => q.it === it); if (i >= 0) arr.splice(i, 1); L.push('Снежок рассыпается.'); } msg(L.join(' ')); }
      if (Gm.cnt) Gm.cnt('thrown');
      turn(2);
    });
  };
  // сломать или согнуть: сила против прочности
  A.breakIt = function (it) {
    if (precious(it)) { msg('Рука не поднимается: вещь слишком важная.', '#e0a070'); return; }
    const Life = E.Life;
    if (Life && Life.canBreak && Life.canBreak(it)) { UI.confirm('Разломать «' + Items.name(it) + '»? Назад не собрать.', () => IA.play('break', it, () => { if (inv(it)) Life.breakIt(it); }, { emit: 0.58 })); return; }
    const go = () => IA.play('break', it, () => {
      if (!inv(it)) return;
      const P = P_(), m = IA.mat(it), str = ((P.st && P.st.str) || 5) + (IA.size(it) <= 1 ? 2 : 0) - (IA.size(it) >= 3 ? 3 : 0);
      const need = IA.tough(it);
      const L = [];
      if (m.dig === 'metal' && !m.soft) { if (str >= 9 && IA.size(it) <= 2 && !it.bent) { it.bent = 1; it.v = Math.floor((it.v || 0) * 0.5); L.push('Ты сгибаешь ' + nm(it) + ' — металл поддаётся со скрипом.'); } else L.push('Металл не поддаётся рукам.'); msg(L.join(' ')); turn(2); return; }
      if (m.brittle) { shatter(it, ['Хрясь!']); turn(2); return; }
      if (str * 1.1 < need) { L.push('Ты гнёшь изо всех сил — не поддаётся.'); msg(L.join(' '), '#e0a070'); turn(2); return; }
      useUp(it, 1);
      const out = m.id === 'wood' || m.id === 'wicker' ? 'shavings' : m.id === 'bone' || m.id === 'horn' ? 'bone_shard' : m.id === 'paper' || m.id === 'parchment' ? 'paper_scraps' : m.id === 'cloth' || m.id === 'wool' || m.id === 'silk' ? 'cloth_strip' : m.id === 'bark' ? 'bark_strip' : m.dig === 'grain' || m.crumbs ? 'crumbs' : m.id === 'stone' ? 'pebble' : null;
      if (out && D.items[out]) Gm.give(out, IA.size(it) >= 2 ? 2 : 1, true);
      L.push(m.id === 'paper' ? 'Ты рвёшь на клочки.' : m.id === 'cloth' || m.id === 'wool' ? 'Ткань трещит по нитке.' : 'Хрусть — пополам.');
      if (out) L.push('Получилось: ' + lc(D.items[out].n) + '.');
      msg(L.join(' '));
      if (Gm.cnt) Gm.cnt('broken');
      turn(3);
    }, { emit: 0.58 });
    if ((it.v || 0) >= 10 && !IA.instant) UI.confirm('Сломать «' + Items.name(it) + '»?', go); else go();
  };
  // разобрать на части (часы, оружие, фонарь, обувь...)
  const PARTS = { lantern: ['nails', 'candle'], lute: ['wood', 'linen_thread'], flute: ['shavings'], rod: ['wood', 'linen_thread'], crossbow: ['wood', 'nails', 'linen_thread'], bow: ['wood', 'linen_thread'], longbow: ['wood', 'linen_thread'], torch: ['wood'],
    boots: ['hide'], shoes_bast: ['bark_strip'], gloves: ['hide'], leather: ['hide', 'hide'], pants_leather: ['hide'], tunic: ['cloth_strip', 'cloth_strip'], trousers: ['cloth_strip', 'cloth_strip'], rags: ['cloth_strip'], shirt_wool: ['cloth_strip', 'linen_thread'], robe: ['cloth_strip', 'cloth_strip'], cloak: ['cloth_strip', 'cloth_strip'],
    basket: ['bark_strip', 'bark_strip'], sack: ['cloth_strip', 'cloth_strip'], bedroll: ['cloth_strip', 'linen_thread'], compass: ['gears'], crooked_compass: ['gears'], gears: [], shield: ['wood', 'nails'], club: ['shavings'], staff: ['wood'], spear: ['wood', 'iron_ore'] };
  IA.parts = (it) => { if (PARTS[it.b]) return PARTS[it.b]; const b = D.items[it.b] || {}; if (b.t === 'weapon' && IA.mat(it).dig === 'metal') return ['iron_ore', 'wood']; if (b.t === 'armor' && IA.mat(it).dig === 'metal') return ['iron_ore', 'nails']; return null; };
  A.disassemble = function (it) {
    if (precious(it)) { msg('Рука не поднимается: вещь слишком важная.', '#e0a070'); return; }
    const parts = IA.parts(it);
    if (!parts) return;
    const P = P_();
    const tool = P.inv.find((x) => /knife|dagger|hammer|old_hammer|rondel|pickaxe/.test(x.b));
    UI.confirm('Разобрать «' + Items.name(it) + '» на части? Назад не собрать.', () => IA.play('break', it, () => {
      if (!inv(it)) return;
      if (worn(it)) { msg('Сначала сними.'); return; }
      const got = [];
      useUp(it, 1);
      for (const p of parts) if (D.items[p] && (tool || rnd() < 0.6)) { Gm.give(p, 1, true); got.push(lc(D.items[p].n)); }
      msg(got.length ? 'Ты разбираешь ' + (tool ? 'с инструментом' : 'голыми руками') + '. Части: ' + got.join(', ') + '.' : 'Голыми руками не вышло — всё испорчено.', '#c0a080');
      if (Gm.cnt) Gm.cnt('disassembled');
      turn(tool ? 12 : 20);
    }, { emit: 0.6 }));
  };
  // починить: прежнее (шестерёнки, гвозди, нитки) и новое — погнутое выпрямить, треснувшее склеить живицей
  IA.canRepair = (it) => { const Life = E.Life; return !!((Life && Life.canFix && Life.canFix(it)) || (it.bent && P_().inv.some((x) => /hammer|warhammer|old_hammer|mace/.test(x.b))) || (it.crack && it.crack < 2 && (Gm.has('treant_sap') || Gm.has('honeycomb')))); };
  A.repair = function (it) {
    const Life = E.Life;
    if (Life && Life.canFix && Life.canFix(it)) { IA.play('wipe', it, () => { if (inv(it)) Life.fix(it); }); return; }
    IA.play('knock', it, () => {
      if (it.bent) { it.bent = 0; it.v = (D.items[it.b] || {}).v || it.v; msg('Ты выпрямляешь ' + nm(it) + ' молотком. Почти как было.'); turn(10); return; }
      if (it.crack) { if (!Gm.take('treant_sap', 1)) Gm.take('honeycomb', 1); it.crack = 0; msg('Ты промазываешь трещину и стягиваешь. Держится.'); turn(10); }
    });
  };
  // отмыть: вода рядом или из фляги
  const waterNear = () => (Gm.nearWater ? Gm.nearWater(G.P.x, G.P.y, 1) : false);
  const flask = () => P_().inv.find((x) => x.cont && x.water);
  A.clean = function (it) {
    IA.play('wipe', it, () => {
      const f = !waterNear() && flask();
      if (!waterNear() && !f && !Gm.has('cloth_strip')) { msg('Нечем отмыть: нужна вода рядом, фляга или лоскут.'); return; }
      if (f) { const base = D.items[f.b] || {}; if (base.sips) { f.sips = (f.sips == null ? base.sips : f.sips) - 1; if (f.sips <= 0) { f.water = null; f.sips = null; } } }
      else if (!waterNear()) Gm.take('cloth_strip', 1);
      it.dirty = 0;
      msg('Ты отмываешь ' + nm(it) + '. Чисто.');
      turn(3);
    });
  };
  // размочить: жёсткое — мягче (сухари, вяленое, орехи, кожа)
  A.soak = function (it) {
    IA.play('wipe', it, () => {
      const f = !waterNear() && flask();
      if (!waterNear() && !f) { msg('Чтобы размочить, нужна вода рядом или во фляге.'); return; }
      if (f) { const base = D.items[f.b] || {}; if (base.sips) { f.sips = (f.sips == null ? base.sips : f.sips) - 1; if (f.sips <= 0) { f.water = null; f.sips = null; } } }
      it.soaked = 1; know(it, 'h', 1);
      const m = IA.mat(it);
      msg(m.id === 'paper' ? 'Бумага раскисает — чернила плывут.' : 'Ты размачиваешь ' + nm(it) + '. Теперь мягче — по зубам.');
      if (m.id === 'paper' && !precious(it)) { useUp(it, 1); Gm.give('paper_scraps', 1, true); }
      turn(4);
    });
  };
  // погреть у огня: хлеб подрумянить, сыр размягчить, воск размять, снежок растопить, лёд оттаять
  A.warm = function (it) {
    if (!(Gm.nearFire && Gm.nearFire(1))) { msg('Огня рядом нет.'); return; }
    IA.play('warm', it, () => {
      if (!inv(it)) return;
      const m = IA.mat(it), B = IA.body();
      if (it.b === 'snowball') { useUp(it, 1); msg('Снежок тает в ладонях — только мокрые пальцы.'); turn(2); return; }
      if (m.id === 'bread' || m.id === 'pastry' || m.id === 'rusk') { it.toast = 1; msg('Корочка румянится и пахнет на всю округу.'); turn(4); return; }
      if (m.id === 'cheese') { it.toast = 1; msg('Сыр плавится и тянется. Вкуснее не бывает.'); turn(3); return; }
      if (m.melt) { it.warmT = G.S.time; msg('Воск мягчеет и мнётся в пальцах.'); turn(3); return; }
      if (it.b === 'ice_apple') { it.soaked = 1; msg('Ледяное яблоко оттаивает — по пальцам течёт сладкий сок.'); turn(4); return; }
      if (m.dig === 'metal') { it.warmT = G.S.time; if (!B.x.fire) { hurt(1, 'fire'); msg('Металл нагрелся — и обжёг пальцы!', '#e08060'); } else msg('Тёплый металл приятно греет ладонь.'); turn(2); return; }
      if (m.id === 'raw_meat' || m.id === 'raw_fish' || it.b === 'egg' || it.b === 'dough') { const Life = E.Life; if (Life && Life.roastQuick) { Life.roastQuick(it); return; } }
      if (m.burn && !precious(it)) { useUp(it, 1); msg('Край занимается огнём — ты едва успеваешь бросить. Сгорело.', '#e08060'); turn(1); return; }
      msg('Греешь у огня. Тепло — и всё.');
      turn(2);
    });
  };
  // подуть: горячее остудить, перо пустить по ветру, свисток и дудку — дуть и так понятно
  A.blow = function (it) {
    IA.play('blow', it, () => {
      const m = IA.mat(it);
      if (it.b === 'dish' || (D.items[it.b] || {}).t === 'food') { it.cooled = G.S.time; msg('Ты дуешь — пар уходит. Теперь не обожжёшься.'); }
      else if (m.light) msg('Перо поднимается и кружит, пока не ляжет обратно в ладонь.');
      else if (m.id === 'ash' || m.id === 'spore') { msg('Облачко пыли — прямо в лицо. Кхе-кхе.'); if (m.id === 'spore' && rnd() < 0.2) Gm.fx('nausea', 30); }
      else msg('Ты дуешь на ' + nm(it) + '. Ничего не происходит — но так спокойнее.');
      turn(1);
    });
  };
  // спрятать за пазуху: мелочь, не больше трёх — при обыске не найдут
  A.hide = function (it) {
    const P = P_();
    const n = P.inv.filter((x) => x.hid).length;
    if (it.hid) { IA.play('hide', it, () => { it.hid = 0; msg('Ты достаёшь из-за пазухи: ' + nm(it) + '.'); turn(1); }); return; }
    if (IA.size(it) > 1 || (it.w || 0) * (it.q || 1) > 1) { msg('Слишком велико, чтобы спрятать за пазуху.'); return; }
    if (n >= 3) { msg('За пазухой уже полно.'); return; }
    IA.play('hide', it, () => { it.hid = 1; msg('Ты прячешь ' + nm(it).replace(/ \(за пазухой\)$/, '') + ' за пазуху. Никто не увидит.'); turn(1); });
  };
  IA.hidden = (it) => !!(it && it.hid);

  // ---------- соединить: вещь с вещью ----------
  const isBlade = (x) => /^(knife|dagger|rondel|cleaver|hatchet|sickle|falchion|shortsword)$/.test(x.b);
  const isHammer = (x) => /^(old_hammer|warhammer|mace|stone_block|temple_stone|pebble|flint|mortar)$/.test(x.b);
  const isFood = (x) => { const d = D.items[x.b] || {}; return d.t === 'food' && !d.drink; };
  const C = IA.COMBOS = [
    { n: 'Нарезать', a: (x) => isFood(x) && !x.cut && IA.mat(x).tough >= 1 && !IA.mat(x).liquid, b: isBlade, f: (a) => { a.cut = 1; return 'Ты режешь на ломтики. Теперь по зубам кому угодно.'; } },
    { n: 'Расколоть', a: (x) => IA.crackable(x), b: isHammer, f: (a) => { const L = []; crackIt(a, L, 'ударом'); return L.join(' '); } },
    { n: 'Растолочь в ступке', a: (x) => /^(rye|bone|bone_shard|h_.*|salt|pepper|cinnamon|cloves|hazelnut)$/.test(x.b), b: (x) => x.b === 'mortar', f: (a) => { const to = a.b === 'rye' ? 'flour' : /bone/.test(a.b) ? 'bone_meal' : /^h_/.test(a.b) ? 'herb_powder' : null; useUp(a, 1); if (to && D.items[to]) { Gm.give(to, 1, true); return 'Пестик стучит, пока не выйдет порошок: ' + lc(D.items[to].n) + '.'; } return 'Растолчено в пыль. Щепотка — в еду.'; } },
    { n: 'Засолить', a: (x) => D.items[x.b + '_salt'] && isFood(x), b: (x) => x.b === 'salt', f: (a, b) => { const to = a.b + '_salt'; useUp(a, 1); useUp(b, 1); Gm.give(to, 1, true); return 'Соль въедается в мясо. Теперь пролежит долго: ' + lc(D.items[to].n) + '.'; } },
    { n: 'Замариновать', a: (x) => D.items[x.b + '_pickle'] && isFood(x), b: (x) => x.b === 'vinegar', f: (a, b) => { const to = a.b + '_pickle'; useUp(a, 1); useUp(b, 1); Gm.give(to, 1, true); return 'Уксус и время сделают своё: ' + lc(D.items[to].n) + '.'; } },
    { n: 'Полить мёдом', a: (x) => isFood(x) && !x.honeyed && x.b !== 'honey', b: (x) => x.b === 'honey', f: (a, b) => { if (a.b === 'apple') { useUp(a, 1); useUp(b, 1); Gm.give('candied_apple', 1, true); return 'Яблоко в меду. Пальцы липкие, жизнь хороша.'; } useUp(b, 1); a.honeyed = 1; return 'Мёд стекает по краю. Сытнее и слаще.'; } },
    { n: 'Сделать бутерброд', a: (x) => x.b === 'bread', b: (x) => /^(cheese|lard|sausage|butter|red_caviar|herring)$/.test(x.b), f: (a, b) => { useUp(a, 1); useUp(b, 1); Gm.give('sandwich', 1, true); return 'Хлеб, а сверху — ' + lc(D.items[b.b].n) + '. Готов бутерброд.'; } },
    { n: 'Добавить мёд', a: (x) => x.b === 'milk' || x.b === 'tea', b: (x) => x.b === 'honey', f: (a, b) => { const to = a.b === 'milk' ? 'honey_milk' : 'honey_tea'; useUp(a, 1); useUp(b, 1); Gm.give(to, 1, true); return 'Ложка мёда — и вот: ' + lc(D.items[to].n) + '.'; } },
    { n: 'Приправить', a: (x) => isFood(x) && !x.spiced, b: (x) => /^(pepper|cinnamon|cloves|caraway|mustard|saffron|herb_powder)$/.test(x.b), f: (a, b) => { useUp(b, 1); a.spiced = 1; return 'Щепоть пряности — и запах совсем другой.'; } },
    { n: 'Нарезать лоскутов', a: (x) => /^(rags|tunic|trousers|linen_shirt|under_linen|sack|skirt)$/.test(x.b), b: isBlade, f: (a) => { if (worn(a)) return 'Сначала сними.'; useUp(a, 1); Gm.give('cloth_strip', 3, true); return 'Ткань режется на ровные лоскуты. Будет чем перевязать рану.'; } },
    { n: 'Выстрогать', a: (x) => x.b === 'wood', b: isBlade, f: (a) => { const P = P_(), dex = (P.st && P.st.dex) || 5; useUp(a, 1); Gm.give('shavings', 2, true); const r = rnd() + (dex - 5) * 0.05; if (r > 0.75 && D.items.figurine) { Gm.give('figurine', 1, true); return 'Стружка вьётся из-под ножа — и из полена выходит фигурка. Сам[|а] не ожидал[|а].'; } if (r > 0.4 && D.items.spoon) { Gm.give('spoon', 1, true); return 'Из полена — ложка. Кривоватая, но своя.'; } return 'Нож соскочил — вышла только стружка.'; } },
    { n: 'Сплести венок', a: (x) => /^(bouquet|h_chamomile|h_lavender|fern_flower|pressed_flower)$/.test(x.b), b: (x) => x.b === 'linen_thread', f: (a, b) => { useUp(a, 1); useUp(b, 1); Gm.give('wreath', 1, true); return 'Цветок к цветку, нить вокруг — венок готов.'; } },
    { n: 'Нанизать амулет', a: (x) => /^(bone_shard|shell|sea_shell|giant_tooth)$/.test(x.b), b: (x) => x.b === 'linen_thread', f: (a, b) => { const to = /shell/.test(a.b) ? 'shell_amulet' : 'bone_talisman'; useUp(a, 1); useUp(b, 1); Gm.give(to, 1, true); return 'Ты просверливаешь дырочку и нанизываешь на нить: ' + lc(D.items[to].n) + '.'; } },
    { n: 'Запечатать в бутылку', a: (x) => /^(doc_letter|doc_note|love_letter|lost_page|child_drawing)$/.test(x.b), b: (x) => x.b === 'empty_bottle', f: (a, b) => { useUp(a, 1); useUp(b, 1); Gm.give('bottle_letter', 1, true); return 'Письмо — в бутылку, пробку — плотнее. Пусть море решит.'; } },
    { n: 'Засолить шкуру', a: (x) => x.b === 'hide' && !x.cured, b: (x) => x.b === 'salt', f: (a, b) => { useUp(b, 1); a.cured = 1; a.v = Math.round((a.v || 5) * 1.5); return 'Соль вытягивает влагу. Выделанная шкура стоит дороже.'; } },
    { n: 'Перевязать рану', a: (x) => x.b === 'cloth_strip', b: (x) => x.b === 'cloth_strip' || x.b === 'h_plantain' || x.b === 'h_yarrow', self: 1, f: (a, b) => { useUp(a, 1); if (b && b !== a && /^h_/.test(b.b)) useUp(b, 1); Gm.rmFx('bleed'); Gm.healPlayer(b && /^h_/.test(b.b) ? 8 : 4); return 'Ты туго перевязываешь рану' + (b && /^h_/.test(b.b) ? ', приложив лист' : '') + '. Кровь унимается.'; } },
    { n: 'Высечь огонь в стружку', a: (x) => x.b === 'shavings' && (x.q || 1) >= 2, b: (x) => x.b === 'flint', f: () => { Gm.makeFire(); return ''; } },
    { n: 'Отмыть лоскутом', a: (x) => x.dirty, b: (x) => x.b === 'cloth_strip', f: (a, b) => { useUp(b, 1); a.dirty = 0; return 'Ты оттираешь грязь лоскутом.'; } },
    { n: 'Скрепить живицей', a: (x) => x.crack === 1, b: (x) => x.b === 'treant_sap', f: (a, b) => { useUp(b, 1); a.crack = 0; return 'Живица схватывается, как клей. Трещины не видно.'; } },
    { n: 'Разбить', a: (x) => IA.mat(x).brittle && !precious(x) && !worn(x), b: isHammer, f: (a) => { const L = []; shatter(a, L); return ''; } },
  ];
  IA.combosFor = function (it) {
    const P = P_(), out = [];
    for (const c of C) {
      if (!c.a(it)) continue;
      const other = P.inv.find((x) => (x !== it || (c.self && (x.q || 1) >= 2)) && c.b(x) && !worn(x));
      const other2 = !other && c.self ? (c.b(it) ? it : null) : other;
      if (other2 || (c.self && c.b(it))) out.push({ c, other: other2 || it });
    }
    // прежние соединения (js/data/life_items.js)
    const Life = E.Life;
    if (Life && Life.combosFor) for (const cb of Life.combosFor(it)) out.push({ old: cb, other: { b: cb.other, n: (D.items[cb.other] || {}).n } });
    return out;
  };
  A.combine = function (it, cb) {
    if (cb.old) { IA.play('wipe', it, () => { if (inv(it)) E.Life.combine(it, cb.old); }); return; }
    IA.play(/Раскол|Разбить/.test(cb.c.n) ? 'crack' : cb.c.n === 'Нарезать' || /Выстрог|лоскут/.test(cb.c.n) ? 'scratch' : 'wipe', it, () => {
      if (!inv(it)) return;
      const r = cb.c.f(it, cb.other);
      if (r) UI.popup(cb.c.n, Gm.fmt(r));
      if (Gm.cnt) Gm.cnt('ia_combos');
      turn(4);
    }, { emit: /Раскол|Выстрог|Разбить/.test(cb.c.n) ? 0.5 : null });
  };

  // ---------- список: что можно сделать с вещью ----------
  IA.actions = function (it) {
    const P = P_(), b = D.items[it.b] || {}, m = IA.mat(it), B = IA.body(), w = worn(it), out = [];
    const add = (t, f, c, why) => out.push({ t, f, c, why });
    add('Рассмотреть внимательно', () => A.study(it));
    add('Повертеть в руках', () => A.turn(it));
    if (!w) add('Понюхать', () => A.sniff(it));
    if (!w) add(m.liquid ? 'Пригубить' : 'Лизнуть', () => (m.liquid ? A.lick(it) : A.lick(it)));
    if (!w && !m.liquid) {
      const J = IA.judge(it);
      add('Попробовать на зуб', () => A.bite(it), J.k === 'ok' ? null : '#c0a080');
      if (b.t !== 'food' || it.bites) add(b.t === 'food' ? 'Доесть' : 'Съесть целиком', () => A.eatAll(it), J.k === 'ok' ? null : '#a08070');
      if (IA.canSwallow(it)) add('Проглотить целиком', () => A.swallow(it));
      if (J.k !== 'ok' || B.x.gnaw) add('Погрызть', () => A.gnaw(it));
      if (IA.crackable(it)) add('Разгрызть', () => A.crack(it));
    }
    add('Постучать', () => A.knock(it));
    add('Поскрести', () => A.scratch(it));
    add('Потрясти', () => A.shake(it));
    if (!w) add('Подбросить и поймать', () => A.toss(it));
    if (!w) add('Метнуть вперёд', () => A.throwIt(it));
    if (!w && !precious(it)) add(m.dig === 'metal' && !m.soft ? 'Согнуть' : 'Сломать', () => A.breakIt(it));
    if (!w && IA.parts(it)) add('Разобрать на части', () => A.disassemble(it));
    if (IA.canRepair(it)) add('Починить', () => A.repair(it));
    if (it.dirty) add('Отмыть', () => A.clean(it));
    if (!w && !it.soaked && (IA.tough(it) >= 3 || m.id === 'rusk') && (isFood(it) || m.id === 'leather' || m.id === 'paper')) add('Размочить', () => A.soak(it));
    if (Gm.nearFire && Gm.nearFire(1) && !w) add('Погреть у огня', () => A.warm(it));
    add('Подуть', () => A.blow(it));
    if (!w) add(it.hid ? 'Достать из-за пазухи' : 'Спрятать за пазуху', () => A.hide(it));
    for (const cb of IA.combosFor(it)) add(cb.old ? 'Соединить с: ' + lc(cb.other.n || '') : cb.c.n + (cb.other && cb.other !== it ? ' (' + lc(D.items[cb.other.b] ? D.items[cb.other.b].n : '') + ')' : ''), () => A.combine(it, cb), '#c0d0a0');
    // прежние тайны вещи (js/data/life_secrets.js): «использовать по-особому», «ещё»
    const Life = E.Life, sec = D.life && D.life.secret && D.life.secret[it.b];
    if (Life && sec && sec.use && b.t !== 'food') add(sec.useT || 'Попробовать по-особому', () => { const n0 = Items.name(it); Life.res(n0, sec.use(it, Life.mk({}))); turn(2); }, '#d0c0e0');
    if (Life && sec && sec.alt) add(sec.altT || 'Ещё…', () => { const n0 = Items.name(it); Life.res(n0, sec.alt(it, Life.mk({}))); turn(2); }, '#d0c0e0');
    return out;
  };
  IA.bodyLine = function () {
    const B = IA.body(), S = B.S;
    const jawN = B.jaw >= 8 ? 'давящая' : B.jaw >= 6 ? 'сильная' : B.jaw >= 4 ? 'обычная' : B.jaw >= 2.5 ? 'слабая' : 'крошечная';
    const tN = S.teeth >= 90 ? 'целые' : S.teeth >= 60 ? 'со щербинкой' : S.teeth >= 30 ? 'побитые' : 'в обломках';
    return 'Челюсть: ' + jawN + ' · зубы: ' + tN + ' · ' + B.mouth.n;
  };
  IA.menu = function (it) {
    const items = IA.actions(it).map((o) => ({ t: o.t, c: o.c, f: () => { UI.pop(); if (UI.top() && UI.top().name === 'inv' && UI.top().wheel) UI.top().wheel = null; o.f(); return 'keep'; } }));
    items.push({ t: 'Назад', f: () => { UI.pop(); return 'keep'; } });
    UI.list({ title: 'Попробовать: ' + Items.name(it), header: IA.bodyLine(), items, w: 60 });
  };
  // колесо вещи: пункт «Попробовать…»
  const ia0 = UI.itemActions;
  if (ia0) UI.itemActions = function (it) {
    const o = ia0.apply(this, arguments);
    if (it && it.b && it.b !== 'gold') {
      const k = o.findIndex((x) => x.t === 'Осмотреть');
      o.splice(k < 0 ? o.length : k + 1, 0, { t: 'Попробовать…', ic: 'probe', f: () => IA.menu(it) });
    }
    return o;
  };
  // ---------- еда как всегда, но телом твоего народа ----------
  let eating = null;
  const fm0 = Gm.fxMul;
  if (fm0) Gm.fxMul = function (k) {
    let v = fm0.apply(this, arguments);
    if (k === 'food' && eating) {
      const dm = IA.diet(eating);
      v *= dm > 0 ? dm : 0.15;
      v *= stateMul(eating);
      if (eating.bites && IA.maxBites(eating) > 0) v *= Math.max(0.05, 1 - eating.bites / IA.maxBites(eating));
    }
    return v;
  };
  // Gm.take по имени забирает «какую-нибудь» из сумки — при еде начатой вещи забрать именно её
  const tk0 = Gm.take;
  Gm.take = function (b, q) {
    if (eating && b === eating.b && (q || 1) === 1 && G.P.inv.includes(eating)) { useUp(eating, 1); eating.bites = 0; return true; }
    return tk0.apply(this, arguments);
  };
  const eat0 = Gm.eat;
  Gm.eat = function (it) {
    if (!it || !G.P) return eat0.apply(this, arguments);
    const B = IA.body(), m = IA.mat(it), b = D.items[it.b] || {};
    // сырое — для своих желудков не опасно
    const raw0 = b.raw;
    if (raw0 && (B.x.raw || (B.x.rawfish && m.dig === 'fish'))) b.raw = 0;
    const was = eating; eating = it;
    const dirty = it.dirty;
    try { return eat0.apply(this, arguments); }
    finally {
      eating = was; b.raw = raw0;
      if (dirty && rnd() < 0.3 && !B.x.iron) { Gm.fx('nausea', 45); msg('На зубах хрустит грязь. Живот не рад.', '#c0a060'); }
      if (G.P && !G.P.dead) afterEatNote(it, B, m);
    }
  };
  function afterEatNote(it, B, m) {
    const dm = IA.diet(it), id = B.ph.id;
    if (id === 'vampire' && !['meat', 'blood'].includes(m.dig)) { if (rnd() < 0.4) msg('Как пепел во рту. Сытости — едва.', '#a09090'); return; }
    if (id === 'catfolk' && m.dig === 'sweet') { if (rnd() < 0.5) msg('Сладости ты не чувствуешь.', '#a09090'); return; }
    if (B.x.nectar && m.dig === 'sweet') { Gm.fx('nectar', 180); return; }
    if (id === 'mousefolk' && m.id === 'cheese') { Gm.fx('joy', 180); return; }
    if (dm >= 1.3 && rnd() < 0.35) msg(pick(['Это — твоя еда. Тело поёт.', 'Как же хорошо!']), '#c0d0a0');
    else if (dm > 0 && dm < 0.5 && rnd() < 0.5) msg(pick(['Ешь, а сытости — чуть. Не твоя еда.', 'Живот принимает это неохотно.']), '#a09090');
    if (dm < 0.45 && (m.dig === 'meat' || m.dig === 'fish') && B.x.graze && rnd() < 0.25) { Gm.fx('nausea', 60); msg('Мясо ложится тяжело — желудок травоядного не рад.', '#c0a060'); }
  }
  // жёсткое не по зубам: показать попытку вместо еды
  const use0 = Gm.use;
  Gm.use = function (it) {
    try {
      const b = it && D.items[it.b];
      if (b && b.t === 'food' && !b.drink && G.P && !worn(it)) {
        const J = IA.judge(it);
        if (J.k === 'tough' && (J.gap > 1.5 || IA.body().x.nibble)) {
          IA.play('fail', it, () => { msg(pick(['Не прокусить — слишком жёстко для твоих зубов.', 'Тянешь, жуёшь — ни кусочка.']) + ' Нарежь ножом или размочи в воде.', '#e0a070'); turn(1); });
          return;
        }
        if (J.k === 'hard' && J.over > 1.5) {
          IA.play('fail', it, () => { msg('Твёрдо, как камень. Сначала расколи или размочи.', '#e0a070'); turn(1); });
          return;
        }
      }
    } catch (e) { console.warn('ia use', e); }
    return use0.apply(this, arguments);
  };
  // огонь из стружки: две горсти вместо полена
  const mf0 = Gm.makeFire;
  if (mf0) Gm.makeFire = function () {
    if (!Gm.has('wood') && Gm.has('flint') && Gm.count('shavings') >= 2) {
      const give = Gm.give('wood', 1, true);
      const ok = mf0.apply(this, arguments);
      if (Gm.has('wood') && give) Gm.take('wood', 1); else Gm.take('shavings', 2);
      return ok;
    }
    return mf0.apply(this, arguments);
  };

  // ================= МИР: земля, деревья, камень, снег, вода =================
  const TK = (t) => (TL[t] ? TL[t].key : '');
  const once = (x, y, hours) => {
    const S = IA.state(), k = G.map.key + ':' + x + ':' + y;
    S.wl = S.wl || {};
    const last = S.wl[k];
    if (last != null && G.S.time - last < (hours || 24) * 60) return false;
    S.wl[k] = G.S.time;
    const keys = Object.keys(S.wl); if (keys.length > 400) for (const kk of keys.slice(0, 150)) delete S.wl[kk];
    return true;
  };
  const W = IA.W = {};
  const near = (dx) => dx;
  IA.worldTarget = function () {
    const P = P_(), m = G.map, d = G.faceDir || [0, 1];
    const fx = P.x + d[0], fy = P.y + d[1];
    if (fx >= 0 && fy >= 0 && fx < m.w && fy < m.h) { const t = m.tiles[fy * m.w + fx]; if (!TL[t].walk || TL[t].wood || TL[t].water || [T.FLOWERS, T.TALLGRASS, T.BUSH, T.MUSHROOM, T.SNOW, T.DRIFT, T.ICE, T.STONES, T.RUBBLE, T.BONES, T.ASH, T.SAND, T.DUNE, T.SWAMP, T.REEDS, T.FERN, T.GRASS].includes(t)) return { x: fx, y: fy, t }; }
    return { x: P.x, y: P.y, t: m.tiles[P.y * m.w + P.x] };
  };
  const cls = (t) => {
    const k = TK(t), L = TL[t] || {};
    if (/TREE|PINE|SAPLING|BIGTREE|TREEWALL/.test(k) || L.wood) return 'tree';
    if (/FLOWER|NIGHTFLOWER/.test(k)) return 'flower';
    if (/GRASS|FERN|HILL|FIELD|BUSH|REEDS|NIGHTGRASS/.test(k)) return 'grass';
    if (/^(SNOW|DRIFT|BLACKSNOW)$/.test(k)) return 'snow';
    if (/^(ICE|ICEROCK)$/.test(k)) return 'ice';
    if (L.water) return 'water';
    if (/^(SAND|DUNE)$/.test(k)) return 'sand';
    if (/^(SWAMP|BOG)$/.test(k)) return 'swamp';
    if (/^(RUBBLE)$/.test(k)) return 'rubble';
    if (/^(BONES)$/.test(k)) return 'bones';
    if (/^(ASH|MOONDUST)$/.test(k)) return 'ash';
    if (/^(MUSHROOM)$/.test(k)) return 'mushroom';
    if (/^(STONES|BOULDER|ROCKFLOOR|MOUNTAIN|PEAK|CAVEWALL|CRACKWALL|BASALT|ORE)$/.test(k)) return 'stone';
    if (/^(WALL|TOWNWALL|PALISADE)$/.test(k)) return 'wall';
    if (/FLOOR|COBBLE|ROAD|BRIDGE|DOCK/.test(k)) return 'floor';
    return 'ground';
  };
  IA.worldActs = function (x, y) {
    const m = G.map, t = m.tiles[y * m.w + x], c = cls(t), B = IA.body(), out = [];
    const low = !['tree', 'wall'].includes(c) || TK(t) === 'SAPLING';
    const ctx = { x, y, t, c, low, name: TL[t].name };
    const add = (n, kind, f) => out.push({ t: n, f: () => IA.play(kind, null, () => f(ctx), { world: { x, y, low, h: low ? 0.05 : 1.2 } }) });
    add('Потрогать', 'look', W.touch);
    add('Понюхать', 'sniff', W.sniff);
    if (c !== 'water' || TL[t].walk) add(c === 'water' ? 'Попробовать воду' : 'Лизнуть', 'lick', W.lick);
    else add('Попробовать воду', 'lick', W.lick);
    if (c !== 'water') add('Постучать', 'knock', W.knock);
    if (['tree', 'stone', 'wall', 'ice', 'ground', 'floor'].includes(c)) add('Поскрести', 'scratch', W.scratch);
    if (['tree', 'stone', 'wall', 'ice', 'bones'].includes(c)) add('Погрызть', 'gnaw', W.gnaw);
    if (c === 'grass' || c === 'flower') add(B.x.graze ? 'Пощипать траву' : 'Пожевать травинку', 'graze', W.graze);
    if (c === 'flower') add(B.x.nectar ? 'Выпить нектар' : 'Сорвать цветок', 'sniff', W.flower);
    if (c === 'snow') { add('Слепить снежок', 'look', W.snowball); add('Съесть снег', 'bite', W.eatSnow); }
    if (['rubble', 'bones', 'ash', 'sand', 'swamp'].includes(c)) add('Порыться', 'gnaw', W.dig);
    if (c === 'stone' || c === 'ground' || c === 'sand' || c === 'grass' || c === 'water') add('Поискать камешек', 'look', W.pebble);
    if (c === 'tree') { add('Обнять дерево', 'hug', W.hug); add('Содрать кору', 'scratch', W.bark); }
    if (c === 'water') add('Опустить руки в воду', 'lick', W.hands);
    return { ctx, out };
  };
  IA.worldMenu = function (x, y) {
    if (x == null) { const tg = IA.worldTarget(); x = tg.x; y = tg.y; }
    const { ctx, out } = IA.worldActs(x, y);
    UI.list({ title: lc(ctx.name).replace(/^./, (s) => s.toUpperCase()), header: IA.bodyLine(), w: 56, items: out.map((o) => ({ t: o.t, f: () => { UI.pop(); o.f(); return 'keep'; } })).concat([{ t: 'Назад', f: () => { UI.pop(); return 'keep'; } }]) });
  };
  const WT = {
    tree: { touch: ['Кора шершавая и тёплая от солнца.', 'Под ладонью — бороздки коры, кое-где липкая смола.'], smell: 'смолой и лесом', taste: 'горькая кора', knock: 'глухо — дерево живое и плотное' },
    flower: { touch: ['Лепестки бархатные и прохладные.'], smell: 'сладко, по-летнему', taste: 'горьковатые лепестки', knock: 'тихий шорох' },
    grass: { touch: ['Трава щекочет ладонь.', 'Роса холодит пальцы.'], smell: 'свежей травой', taste: 'травяной сок', knock: 'шорох' },
    snow: { touch: ['Снег колет пальцы холодом.'], smell: 'морозом', taste: 'талая вода', knock: 'снег хрупает' },
    ice: { touch: ['Лёд скользкий и обжигающе холодный.'], smell: 'ничем — только холод', taste: 'ледяная вода', knock: 'звонко — лёд толстый' },
    water: { touch: ['Вода холодная и живая.'], smell: 'тиной и свежестью', taste: 'вода', knock: '' },
    sand: { touch: ['Песок струится сквозь пальцы.'], smell: 'солнцем и пылью', taste: 'песок хрустит на зубах', knock: 'глухо' },
    swamp: { touch: ['Жижа холодная и липкая. Фу.'], smell: 'гнилью и болотным газом', taste: 'тина. Зря.', knock: 'чавкает' },
    rubble: { touch: ['Острые обломки камня и кирпича.'], smell: 'пылью и старым пожаром', taste: 'известь и пыль', knock: 'обломки сыплются' },
    bones: { touch: ['Сухие, лёгкие, давние кости.'], smell: 'старой костью', taste: 'пресная известь', knock: 'сухой перестук' },
    ash: { touch: ['Пепел мягкий, как мука, и пачкает пальцы.'], smell: 'пожарищем', taste: 'горький пепел', knock: 'пылит' },
    mushroom: { touch: ['Шляпка влажная и упругая.'], smell: 'лесом и прелью', taste: 'грибная горечь', knock: 'мягко' },
    stone: { touch: ['Камень холодный и шершавый.', 'Мох на камне мягкий, как бархат.'], smell: 'сырым погребом', taste: 'холодный камень', knock: 'сухо — сплошной камень' },
    wall: { touch: ['Кладка ровная, раствор крошится под ногтем.'], smell: 'известью и сыростью', taste: 'известь', knock: 'глухо — стена крепкая' },
    floor: { touch: ['Под рукой — истёртый пол.'], smell: 'пылью и людьми', taste: 'пыль', knock: 'гулко' },
    ground: { touch: ['Земля прохладная и живая.'], smell: 'сырой землёй', taste: 'земля. Зачем?', knock: 'глухо' },
  };
  W.touch = function (cx) {
    const w = WT[cx.c] || WT.ground, B = IA.body();
    const L = [pick(w.touch)];
    if (cx.c === 'tree' && B.x.plantkin) { Gm.fx('content', 60); L.push('Дерево отзывается — едва слышно, но ты слышишь.'); }
    if (cx.c === 'water' && hasFx('burn')) { Gm.rmFx('burn'); L.push('Холод снимает жар ожога.'); }
    msg(L.join(' ')); turn(1);
  };
  W.sniff = function (cx) {
    const w = WT[cx.c] || WT.ground, B = IA.body(), L = ['Пахнет ' + w.smell + '.'];
    if (keenNose(B)) {
      // нюх: кто рядом
      const m = G.map, P = P_();
      const beast = m.ents.find((e) => !e.dead && e.kind === 'mon' && Math.abs(e.x - P.x) + Math.abs(e.y - P.y) <= 14);
      if (beast) L.push('Нос ловит звериный дух: ' + lc(beast.n || beast.name || 'зверь') + ', и недалеко.');
      else L.push('Чужих запахов нет — рядом никого.');
    }
    if (cx.c === 'flower') Gm.fx('joy', 60);
    if (cx.c === 'swamp' && rnd() < 0.3) { Gm.fx('nausea', 20); L.push('Голова кружится от газа.'); }
    msg(L.join(' ')); turn(1);
  };
  W.lick = function (cx) {
    const w = WT[cx.c] || WT.ground, B = IA.body(), m = G.map, L = [];
    if (cx.c === 'ice' || (cx.c === 'stone' && Gm.coldLevel && Gm.coldLevel() >= 2)) {
      if (B.x.fire) { L.push('Лёд шипит и тает под горячим языком.'); }
      else { L.push('Язык примерзает! Ты стоишь, прилипнув, и дышишь на лёд, пока он не отпускает.'); hurt(1, 'frost'); turn(8); msg(L.join(' '), '#e0a070'); return; }
    } else if (cx.c === 'water') {
      const sea = m.biome === 'ocean' || m.biome === 'coast';
      L.push(sea ? 'Солёная — морская.' : TK(cx.t) === 'BOG' || cx.c === 'swamp' ? 'Тухлая болотная вода. Фу.' : 'Пресная, чистая — пить можно.');
      if (sea && !B.x.salt && Gm.thirstAdd) Gm.thirstAdd(5);
      if (!sea && cx.c !== 'swamp' && Gm.thirstAdd) Gm.thirstAdd(-6);
    } else L.push('На вкус — ' + w.taste + '.');
    if (B.x.stone && ['stone', 'wall', 'rubble'].includes(cx.c)) {
      // руда поблизости
      let ore = null;
      for (let dy = -6; dy <= 6 && !ore; dy++) for (let dx = -6; dx <= 6; dx++) { const x = cx.x + dx, y = cx.y + dy; if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; if (TK(m.tiles[y * m.w + x]) === 'ORE' || TK(m.tiles[y * m.w + x]) === 'CRACKWALL') { ore = { x, y, k: TK(m.tiles[y * m.w + x]) }; break; } }
      L.push(ore ? (ore.k === 'ORE' ? 'Привкус железа: жила где-то рядом — ' + dirName(ore.x - cx.x, ore.y - cx.y) + '.' : 'Камень сырой и пустой — за стеной ход, ' + dirName(ore.x - cx.x, ore.y - cx.y) + '.') : 'Пустая порода — руды рядом нет.');
    }
    if (cx.c === 'swamp' || cx.c === 'ash') { if (rnd() < 0.3 * (1 - B.tox)) Gm.fx('nausea', 30); }
    msg(L.join(' ')); turn(1);
  };
  const dirName = (dx, dy) => { const a = Math.atan2(dy, dx) * 180 / Math.PI; const n = ['на восток', 'на юго-восток', 'на юг', 'на юго-запад', 'на запад', 'на северо-запад', 'на север', 'на северо-восток']; return n[((Math.round(a / 45) % 8) + 8) % 8]; };
  W.knock = function (cx) {
    const w = WT[cx.c] || WT.ground, m = G.map, L = ['Ты стучишь: ' + (w.knock || 'глухо') + '.'];
    if (TK(cx.t) === 'CRACKWALL') L.push('Нет — здесь звук пустой! За камнем полость. Кирка пробьёт.');
    else if (cx.c === 'tree' && once(cx.x, cx.y, 72) && rnd() < 0.18) { const r = rnd(); if (r < 0.4) { Gm.give('honeycomb', 1, true); L.push('Дупло гудит — пчёлы! Ты успеваешь выломать кусок сот.'); if (rnd() < 0.5) { hurt(1, 'bee'); L.push('Ужалили.'); } } else if (r < 0.7) { Gm.give(pick(['old_coin', 'owl_feather', 'feather']), 1, true); L.push('В дупле что-то спрятано. Ты вынимаешь находку.'); } else { L.push('Из дупла вылетает сова и смотрит на тебя с укором.'); } }
    else if (cx.c === 'ice') L.push('Лёд крепкий — выдержит.');
    else if (cx.c === 'floor' && once(cx.x, cx.y, 240) && rnd() < 0.06) { Gm.give('gold', 3 + Math.floor(rnd() * 8)); L.push('Половица отзывается пусто — под ней чья-то заначка!'); }
    msg(L.join(' ')); turn(1);
  };
  W.scratch = function (cx) {
    const L = [];
    if (cx.c === 'stone' && once(cx.x, cx.y, 48) && rnd() < 0.35 && D.items.h_lichen) { Gm.give('h_lichen', 1, true); L.push('Ты соскребаешь с камня мох — исландский, целебный.'); }
    else if (cx.c === 'tree') { L.push('Под ногтями — смола и труха.'); if (rnd() < 0.2 && D.items.treant_sap && TK(cx.t) === 'BIGTREE') { Gm.give('treant_sap', 1, true); L.push('Из царапины выступает густая живица.'); } }
    else if (cx.c === 'wall') L.push('Раствор крошится. Кладка старая.');
    else if (cx.c === 'ice') L.push('На льду — белая царапина.');
    else L.push('Следы ногтей — и только.');
    msg(L.join(' ')); turn(1);
  };
  W.gnaw = function (cx) {
    const B = IA.body(), L = [];
    if (cx.c === 'tree') {
      if (B.x.gnaw || B.x.goat || B.x.graze) { Gm.give('bark_strip', 1, true); if (B.x.gnaw) { IA.state().teeth = Math.min(100, IA.state().teeth + 4); Gm.fx('content', 90); } L.push('Ты обгрызаешь кору — сочную, горьковатую. Полоска коры — с собой.'); }
      else { L.push('Кора жёсткая и горькая. Во рту труха.'); if (rnd() < 0.2) L.push(chipTooth(0.3)); }
    } else if (cx.c === 'bones') {
      if (B.x.crack) { Gm.give('bone_marrow', 1, true); L.push('Ты разгрызаешь старую кость — внутри ещё есть мозг.'); } else { L.push('Кости сухие. Зубы ноют.'); if (rnd() < 0.4) L.push(chipTooth(0.5)); }
    } else if (B.ph.id === 'dragonborn') { L.push('Ты сжимаешь камень зубами — крошится. Драконья порода.'); }
    else { L.push('Ты кусаешь камень. Зачем?'); L.push(chipTooth(1)); }
    msg(L.join(' ')); turn(3);
  };
  W.graze = function (cx) {
    const B = IA.body(), L = [];
    if (B.x.graze) { nourish(5); if (Gm.thirstAdd) Gm.thirstAdd(-2); L.push(pick(['Ты щиплешь траву — сладкую, свежую. Сытно.', 'Свежая трава перетирается в кашицу. Хорошо.'])); }
    else if (B.x.plantkin) { nourish(2); L.push('Травинка горчит, но сок прибавляет сил.'); }
    else { L.push(pick(['Ты жуёшь травинку. Горько — но успокаивает.', 'Травинка в зубах — и думать легче.'])); if (rnd() < 0.3) Gm.fx('calm', 60); }
    msg(L.join(' ')); turn(3);
  };
  W.flower = function (cx) {
    const B = IA.body();
    if (B.x.nectar) { nourish(4); Gm.fx('nectar', 240); msg('Ты пьёшь нектар из чашечки цветка — сладость до кончиков крыльев.'); turn(2); return; }
    if (once(cx.x, cx.y, 24) && D.items.h_chamomile) { Gm.give(pick(['h_chamomile', 'h_lavender', 'h_yarrow'].filter((b) => D.items[b])), 1, true); msg('Ты срываешь цветок. Пахнет летом.'); }
    else msg('Здесь ты уже сорвал[|а] лучшие.');
    turn(2);
  };
  W.snowball = function () { Gm.give('snowball', 1, true); msg('Ты лепишь снежок — тугой, звонкий. Бросить в кого-нибудь?'); turn(1); };
  W.eatSnow = function () {
    const B = IA.body();
    if (Gm.thirstAdd) Gm.thirstAdd(-10);
    if (!B.x.fire && Gm.coldLevel && Gm.coldLevel() >= 1 && rnd() < 0.35) { Gm.fx('cold', 30); msg('Снег утоляет жажду — но изнутри пробирает холод.', '#a0c0e0'); }
    else msg(B.x.fire ? 'Снег шипит на языке и тут же тает. Вкусная вода.' : 'Снег тает во рту. Хоть так напиться.');
    turn(2);
  };
  W.dig = function (cx) {
    const L = [], ok = once(cx.x, cx.y, 72);
    if (!ok) { msg('Ты уже всё здесь перерыл[|а].'); return; }
    const r = rnd();
    if (cx.c === 'rubble') { if (r < 0.3) { Gm.give('pebble', 2, true); L.push('Среди обломков — пара гладких камешков.'); } else if (r < 0.45) { Gm.give('nails', 1, true); L.push('Ржавые гвозди — ещё послужат.'); } else if (r < 0.55) { Gm.give('old_coin', 1, true); L.push('В щели — старинная монета!'); } else if (r < 0.62 && E.Life && E.Life.curio) { const c = E.Life.curio('lost'); Gm.give(c, 1, true); L.push('Под камнем — чья-то потерянная вещица.'); } else L.push('Пыль, кирпич, мусор.'); }
    else if (cx.c === 'bones') { if (r < 0.4) { Gm.give('bone', 1, true); L.push('Крепкая кость — в хозяйстве пригодится.'); } else if (r < 0.5) { Gm.give('skull', 1, true); L.push('Череп. Смотрит.'); } else if (r < 0.58) { Gm.give('old_coin', 1, true); L.push('Среди костей — монета. Чья-то плата за переправу?'); } else L.push('Только кости.'); }
    else if (cx.c === 'ash') { if (r < 0.4) { Gm.give('ashpile', 1, true); L.push('Горсть чистого пепла — алхимики берут.'); } else if (r < 0.5) { Gm.give('burnt', 1, true); L.push('Обгорелое что-то. Съедобное? Когда-то было.'); } else L.push('Пепел и угли.'); }
    else if (cx.c === 'sand') { if (r < 0.2) { Gm.give(pick(['shell', 'old_coin', 'pebble']), 1, true); L.push('В песке что-то блестит.'); } else L.push('Песок, только песок.'); }
    else if (cx.c === 'swamp') { if (r < 0.25 && D.items.cattail) { Gm.give('cattail', 1, true); L.push('Ты вытягиваешь из жижи корень рогоза.'); } else L.push('Руки по локоть в жиже — и ничего.'); if (Gm.fx) Gm.fx('soiled', 120); }
    msg(L.join(' ')); turn(5);
  };
  W.pebble = function (cx) { if (once(cx.x, cx.y, 12)) { Gm.give('pebble', 1, true); msg('Ты находишь гладкий камешек.'); } else msg('Подходящих камешков больше нет.'); turn(1); };
  W.hug = function (cx) {
    const B = IA.body();
    if (B.x.plantkin) { Gm.healPlayer(6, true); Gm.fx('content', 240); msg('Ты прижимаешься к стволу. Сок дерева течёт под корой — и в тебе. Раны затягиваются.'); }
    else { Gm.fx('calm', 120); if (rnd() < 0.5) Gm.fx('joy', 60); msg(pick(['Ты обнимаешь дерево. Оно старое, тёплое — и не торопится.', 'Щека к коре. На миг всё становится простым.'])); }
    if (Gm.cnt) Gm.cnt('trees_hugged');
    turn(3);
  };
  W.bark = function (cx) {
    const P = P_();
    const blade = P.inv.find((x) => isBlade(x) || /axe|hatchet/.test(x.b));
    if (!blade && !IA.body().x.gnaw) { msg('Голыми руками кору не содрать — нужен нож.'); return; }
    if (!once(cx.x, cx.y, 72)) { msg('С этого дерева кору уже сняли.'); return; }
    Gm.give('bark_strip', 2, true); msg('Ты снимаешь полосы коры. Травоядному — пища, костру — растопка.'); turn(4);
  };
  W.hands = function () { if (hasFx('soiled')) Gm.rmFx('soiled'); msg('Ты опускаешь руки в воду. Холодно — и чисто.'); turn(2); };

  // ---------- куда это всё встроено ----------
  // «Действие» там, где больше нечего делать: потрогать то, что перед тобой
  const ix0 = Gm.interact;
  Gm.interact = function () {
    const m0 = msg;
    let nothing = false;
    const gm = Gm.msg;
    Gm.msg = function (s) { if (s === 'Здесь нечего делать.') { nothing = true; return; } return gm.apply(this, arguments); };
    let r;
    try { r = ix0.apply(this, arguments); } finally { Gm.msg = gm; }
    if (nothing) {
      try {
        const tg = IA.worldTarget(), c = cls(tg.t);
        // голая земля и мостовая — меню не навязываем, только подсказка
        if (c === 'floor' || c === 'ground') gm('Здесь нечего делать. (Потрогать, понюхать, постучать — «Досуг и мелочи», U.)', '#808080');
        else IA.worldMenu(tg.x, tg.y);
      } catch (e) { console.warn('ia world', e); gm('Здесь нечего делать.', '#808080'); }
    }
    return r;
  };
  // «Досуг и мелочи»: потрогать мир, своё тело
  const lm0 = UI.lifeMenu;
  if (lm0) UI.lifeMenu = function () {
    const um = UI.menu;
    UI.menu = function (hd, opts) {
      UI.menu = um;
      try {
        opts.splice(Math.min(2, opts.length), 0, { t: 'Потрогать то, что впереди', c: '#c0d0a0', f: () => IA.worldMenu() }, { t: 'Своё тело: зубы, челюсть, желудок', c: '#c0d0a0', f: () => IA.bodyScreen() });
      } catch (e) { console.warn('ia life menu', e); }
      return um.apply(this, arguments);
    };
    try { return lm0.apply(this, arguments); } finally { UI.menu = um; }
  };
  IA.bodyScreen = function () {
    const P = P_(), B = IA.body(), S = B.S, ph = B.ph;
    const like = Object.keys(ph.diet).filter((k) => ph.diet[k] >= 1.2).map((k) => DIETN[k] || k);
    const bad = Object.keys(ph.diet).filter((k) => ph.diet[k] > 0 && ph.diet[k] < 0.6 && (DIETN[k])).map((k) => DIETN[k]);
    const odd = Object.keys(ph.diet).filter((k) => ph.diet[k] > 0 && HUMAN0[k] === 0).map((k) => DIETN[k] || k);
    const L = [
      ph.d,
      '',
      'Челюсть: ' + B.jaw.toFixed(1) + (B.jawB ? ' (натренирована +' + B.jawB + ')' : '') + ' · зубы выдержат твёрдость до ' + (B.teeth + 1.5).toFixed(1) + ' · ' + B.mouth.n + '.',
      'Зубы: ' + Math.round(S.teeth) + '/100' + (S.teeth < 70 ? ' — побиты, заживают по чуть-чуть каждый день.' : ' — в порядке.'),
      'Устойчивость к ядам: ' + Math.round(B.tox * 100) + '%.',
      like.length ? 'Лучшая пища: ' + like.join(', ') + '.' : '',
      bad.length ? 'Проку мало: ' + bad.join(', ') + '.' : '',
      odd.length ? 'Переварит и то, что другим не по силам: ' + odd.join(', ') + '.' : '',
      'Распробовано веществ: ' + Object.keys(S.tasted || {}).length + '.',
    ].filter((x) => x !== '');
    UI.popup('Своё тело — ' + ph.n, Gm.fmt(L.join('\n')));
  };
  const DIETN = { grain: 'хлеб и зерно', meat: 'мясо', fish: 'рыба', fruit: 'плоды', plant: 'овощи', seed: 'семена', fung: 'грибы', dairy: 'молочное', egg: 'яйца', sweet: 'сладкое', meal: 'готовые блюда', blood: 'кровь', leaf: 'листья и трава', flower: 'цветы и нектар', insect: 'насекомые', slime: 'студни', wood: 'дерево', bone: 'кости', hide: 'кожа', fiber: 'ткань и нитки', paper: 'бумага', coal: 'уголь и пепел' };
  const HUMAN0 = { wood: 0, hide: 0, fiber: 0, paper: 0, coal: 0, mineral: 0, metal: 0 };

  // ---------- каждый час: зубы заживают, снежки тают, нагретое остывает ----------
  const ph0 = Gm.playerHour;
  if (ph0) Gm.playerHour = function () {
    const r = ph0.apply(this, arguments);
    try {
      const P = G.P;
      if (P && !P.dead && P.phys) {
        const B = IA.body(), S = P.phys;
        const regrow = B.x.gnaw || P.race === 'lizard' || P.race === 'merfolk' ? 3 : 1;
        if (S.teeth < 100) S.teeth = Math.min(100, S.teeth + 0.12 * regrow);
        if (S.teeth >= 75 && hasFx('toothache')) Gm.rmFx('toothache');
      }
      if (P && !P.dead) {
        const cold = Gm.coldLevel ? Gm.coldLevel() : 0;
        for (const it of P.inv.slice()) {
          if (it.b === 'snowball' && cold < 1) { Gm.removeItem(it); Gm.msg('Снежок в сумке растаял. Всё мокрое.', '#a0b0c0'); }
          if (it.warmT && G.S.time - it.warmT > 120) it.warmT = 0;
          if (it.soaked && IA.mat(it).id === 'rusk' && rnd() < 0.05) it.soaked = 0;
        }
      }
    } catch (e) { console.warn('ia hour', e); }
    return r;
  };
  // зелья лечения лечат и зубы
  const dr0 = Gm.drink;
  if (dr0) Gm.drink = function (it) { const r = dr0.apply(this, arguments); try { const b = D.items[it.b] || {}; if (b.heal && G.P && G.P.phys) G.P.phys.teeth = Math.min(100, G.P.phys.teeth + 15); } catch (e) { /* */ } return r; };
})(window.EOF);
