'use strict';
// Звуки оружия и шагов — синтез прямо в браузере (WebAudio), без файлов: в игре своих звуков пока нет,
// и это первые. Каждый звук собран из шума через полосовой фильтр (шорох, свист, «шинг» клинка)
// и затухающих чистых тонов (звон металла). Материал вещи меняет звук: сталь звенит высоко,
// бронза и медь — ниже и мягче, дерево и кость — глухо, без звона.
// Громкость — «Звук» в настройках графики (F2), 0 — выключено. Звук включается с первым нажатием.
(function (E) {
  const UI = E.UI, D = E.D;
  let ac = null, out = null, NB = null;
  const vol = () => { const P3 = E.Gfx && E.Gfx.P3, v = P3 && P3.fx ? P3.fx.snd : null; return v == null ? 0.6 : v; };
  function ctx() {
    if (ac) return ac;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    try { ac = new A(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  }
  // браузер разрешает звук только после действия игрока
  const unlock = () => { if (!vol()) return; const a = ctx(); if (a && a.state === 'suspended') a.resume(); };
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('pointerdown', unlock, true);
  function noiseBuf(a) {
    if (NB) return NB;
    NB = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = NB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return NB;
  }
  // шум через полосовой фильтр: частота идёт f0 → f1, громкость — вспышка и спад
  function hiss(a, t, dur, f0, f1, q, g, atk) {
    const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = noiseBuf(a); s.loop = true;
    f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + (atk || dur * 0.25)); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(v); v.connect(out);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  // звон: несколько неровных обертонов, каждый гаснет сам
  function ring(a, t, fs, dur, g) {
    for (let i = 0; i < fs.length; i++) {
      const o = a.createOscillator(), v = a.createGain();
      o.type = 'sine'; o.frequency.value = fs[i] * (1 + (Math.random() - 0.5) * 0.01);
      const gi = g / (1 + i * 0.8);
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(gi, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + i * 0.35));
      o.connect(v); v.connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  // глухой удар: низкий тон, быстро падающий по высоте
  function thud(a, t, f0, dur, g) {
    const o = a.createOscillator(), v = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // из чего вещь (для звука): сталь, мягкий металл, стекло-камень, дерево-кость
  const WOODY = /^(oak|ash_wood|ebony|wyrdwood|bone|horn|whalebone|coral)$/;
  function sndMat(it) {
    if (!it) return 'flesh';
    const H = UI.HAND_SDF, k = H ? H.weaponKind(it) : '';
    if (it.mat && WOODY.test(it.mat)) return 'wood';
    if (it.mat && /^(bronze|copper|gold)$/.test(it.mat)) return 'soft';
    if (it.mat && /^(obsidian|glass)$/.test(it.mat)) return 'glass';
    if (/^(staff|bow|club|quarterstaff|sling|wand|rod)$/.test(k) || /bone|club|quarterstaff/.test(it.b)) return 'wood';
    return 'steel';
  }
  const RING = { steel: [2350, 3620, 5480], soft: [1180, 1860, 2730], glass: [3100, 4700, 6900], wood: null };
  const weight = (it) => Math.min(1, ((D.items[(it && it.b) || ''] || {}).w || (it && it.w) || 2) / 6);
  UI.sfx = function (name, it, o) {
    const g = vol();
    if (!g) return;
    const a = ctx();
    if (!a || a.state !== 'running') return;
    const t = a.currentTime + 0.01, m = sndMat(it), rg = RING[m], w = weight(it);
    out.gain.value = 0.55 * g;
    switch (name) {
      case 'draw':
        // клинок выходит из ножен: нарастающий «шинг» и звон; у дерева — шорох кожи и глухой стук
        if (rg) { hiss(a, t, 0.42, 1800, 7200, 2.5, 0.22, 0.3); ring(a, t + 0.36, rg, 0.9, 0.05); }
        else { hiss(a, t, 0.3, 500, 1400, 1.2, 0.18, 0.12); thud(a, t + 0.27, 180, 0.12, 0.2); }
        break;
      case 'sheathe':
        if (rg) { hiss(a, t, 0.3, 6500, 1600, 2.5, 0.18, 0.05); thud(a, t + 0.27, 420, 0.06, 0.18); ring(a, t + 0.27, rg.map((f) => f * 0.5), 0.2, 0.025); }
        else { hiss(a, t, 0.25, 1200, 400, 1.2, 0.15, 0.05); thud(a, t + 0.22, 150, 0.1, 0.18); }
        break;
      case 'swing':
        // свист воздуха: чем тяжелее, тем ниже и дольше
        hiss(a, t, 0.18 + w * 0.16, 520 - w * 200, 1500 - w * 500, 1.4, 0.16 + w * 0.08, 0.08 + w * 0.05);
        break;
      case 'inspect':
        // постучать ногтем по клинку
        if (rg) ring(a, t + 0.35, rg, 1.1, 0.035); else thud(a, t + 0.35, 260, 0.08, 0.12);
        break;
      case 'hit': {
        // во что попал (o.tag): кость и камень — щелчок и звон, металл — лязг, живое — глухо
        const tag = (o && o.tag) || 'flesh';
        if (tag === 'stone' || tag === 'bone') { hiss(a, t, 0.08, 2600, 1800, 3, 0.2, 0.004); thud(a, t, 300, 0.09, 0.2); if (rg) ring(a, t, rg.map((f) => f * 0.8), 0.35, 0.03); }
        else if (tag === 'spirit') hiss(a, t, 0.35, 900, 300, 4, 0.1, 0.05);
        else { thud(a, t, 120 + (rg ? 40 : 0), 0.14, 0.32); hiss(a, t, 0.1, 900, 300, 0.8, 0.12, 0.006); }
        break;
      }
      case 'step': {
        // шаг (js/ui/gait.js): по снегу — хруст, по песку — шорох, по грязи и воде — чавк и плеск,
        // по камню — щелчок, по доскам — глухой стук; на бегу громче, под грузом и у крупных народов — ниже
        const sf = (o && o.surf) || 'ground', k = (o && o.k) || 1, r = (o && o.run) || 0, gv = (0.05 + 0.05 * r) * Math.min(1.6, k);
        const lo = 1 / Math.sqrt(k);
        if (sf === 'snow') { hiss(a, t, 0.16, 2400 * lo, 1300 * lo, 1.1, gv * 1.5, 0.03); hiss(a, t + 0.05, 0.1, 3600, 2400, 2, gv * 0.6, 0.02); }
        else if (sf === 'sand') hiss(a, t, 0.2, 1800, 900, 0.7, gv * 1.1, 0.05);
        else if (sf === 'mud') { thud(a, t, 90 * lo, 0.12, gv * 2.2); hiss(a, t + 0.03, 0.18, 700, 260, 1.5, gv * 1.1, 0.04); }
        else if (sf === 'water') { hiss(a, t, 0.25, 1400, 500, 0.9, gv * 1.8, 0.03); thud(a, t, 160, 0.08, gv); }
        else if (sf === 'stone' || sf === 'ice') { thud(a, t, 210 * lo, 0.05, gv * 1.6); hiss(a, t, 0.04, 3200, 2600, 3, gv * 0.8, 0.003); }
        else if (sf === 'floor') thud(a, t, 130 * lo, 0.09, gv * 2.2);
        else { thud(a, t, 95 * lo, 0.07, gv * 1.6); hiss(a, t, 0.08, 1100, 700, 0.9, gv * 0.7, 0.02); }
        if (o && o.wet > 0.3 && sf !== 'water' && sf !== 'snow') hiss(a, t + 0.02, 0.12, 900, 400, 1.6, gv * o.wet, 0.02);
        break;
      }
      case 'land': {
        const sf = (o && o.surf) || 'ground', k = Math.min(1.6, (o && o.k) || 1);
        thud(a, t, sf === 'floor' ? 120 : 80, 0.16, 0.12 + 0.12 * k);
        hiss(a, t, 0.18, sf === 'snow' ? 2000 : sf === 'water' ? 1200 : 900, 400, 0.8, 0.06 + 0.06 * k, 0.01);
        break;
      }
    }
  };
  UI.sfxMat = sndMat;
  UI.sfxState = () => (ac ? ac.state : 'none');
})(window.EOF);
