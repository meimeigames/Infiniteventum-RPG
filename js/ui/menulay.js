'use strict';
// Кнопки главного меню: сто раскладок — десять форм × десять оформлений, как сто фонов (js/ui/menubg.js).
// Каждый запуск — другая (последние десять не повторяются) и со своим зерном: дуга изгибается иначе,
// спираль закручивается в другую сторону, созвездие ложится по-новому. Кнопки никогда не налезают
// друг на друга и на логотип: после формы их раздвигает и вписывает в свободное место.
(function (E) {
  const U = E.U, UI = E.UI;
  const ML = E.MenuLay = {};
  const TAU = Math.PI * 2;
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  // ---------- формы: где стоит i-я из n кнопок (u, v — доли свободного места, a — наклон) ----------
  const SHAPES = [
    { n: 'Дуга', at(i, n, r) { const k = n > 1 ? i / (n - 1) : 0.5, s = r.flip ? -1 : 1; const a = (k - 0.5) * r.span; return { u: 0.5 + Math.sin(a) * 0.42, v: 0.12 + (s > 0 ? (1 - Math.cos(a)) : Math.cos(a) - Math.cos(r.span / 2)) * 1.6, a: a * 0.22 * s }; } },
    { n: 'Лестница', at(i, n, r) { const k = n > 1 ? i / (n - 1) : 0.5; return { u: r.flip ? 0.78 - k * 0.56 : 0.22 + k * 0.56, v: k, a: (r.flip ? 1 : -1) * 0.06 }; } },
    { n: 'Зигзаг', at(i, n, r) { const k = n > 1 ? i / (n - 1) : 0.5; return { u: 0.5 + (i % 2 ? 1 : -1) * (r.flip ? -0.2 : 0.2) * (0.6 + 0.4 * Math.sin(k * 3)), v: k, a: (i % 2 ? 1 : -1) * 0.07 }; } },
    { n: 'Спираль', at(i, n, r) { const t = 0.6 + i * 0.95, d = r.flip ? -1 : 1; const rr = 0.1 + i / Math.max(1, n - 1) * 0.42; return { u: 0.5 + Math.cos(t * d + r.ph) * rr * 0.95, v: 0.5 + Math.sin(t * d + r.ph) * rr * 1.05, a: Math.sin(t) * 0.08 }; } },
    { n: 'Созвездие', at(i, n, r) { return r.pts[i]; } },
    { n: 'Кольцо', at(i, n, r) { const t = r.ph + i / n * TAU; return { u: 0.5 + Math.cos(t) * 0.4, v: 0.5 + Math.sin(t) * 0.44, a: 0 }; } },
    { n: 'Волна', at(i, n, r) { const k = n > 1 ? i / (n - 1) : 0.5; return { u: 0.1 + k * 0.8, v: 0.5 + Math.sin(k * TAU * r.fr + r.ph) * 0.42, a: Math.cos(k * TAU * r.fr + r.ph) * 0.12 }; } },
    { n: 'Две колонны', at(i, n, r) { const h = Math.ceil(n / 2), c = i % 2, row = Math.floor(i / 2); return { u: c ? 0.74 : 0.26, v: (row + (c ? 0.5 : 0)) / Math.max(1, h - 0.5), a: (c ? 1 : -1) * 0.035 }; } },
    { n: 'Пирамида', at(i, n, r) { let row = 0, s = 0; while (s + row + 1 <= i) { s += row + 1; row++; } const inRow = i - s, rows = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2), cnt = Math.min(row + 1, n - s); const v = rows > 1 ? row / (rows - 1) : 0.5; return { u: 0.5 + (inRow - (cnt - 1) / 2) * 0.3, v: r.flip ? 1 - v : v, a: 0 }; } },
    { n: 'Каскад', at(i, n, r) { const k = n > 1 ? i / (n - 1) : 0.5; return { u: 0.5 + (r.flip ? -1 : 1) * (Math.pow(k, 1.6) - 0.4) * 0.5, v: k, a: (r.flip ? -1 : 1) * (0.03 + k * 0.1) }; } },
  ];

  // ---------- оформления: как выглядит одна кнопка ----------
  // b — кнопка {x, y, w, h, a, on, k (появление), i, lbl}, C — цвета фона, now — время
  function label(ctx, b, col, ch) {
    ctx.font = (b.on ? '700 ' : '400 ') + Math.round(ch * (b.on ? 1.02 : 0.95)) + 'px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = ch * 0.5;
    ctx.fillStyle = col; ctx.fillText(b.lbl, 0, 1);
    ctx.shadowBlur = 0;
  }
  const STYLES = [
    { n: 'Свет', draw(ctx, b, C, now, ch) {
      const w = b.w;
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, rgba(C[0], 0)); g.addColorStop(0.5, rgba(C[0], b.on ? 0.26 : 0.1)); g.addColorStop(1, rgba(C[0], 0));
      ctx.fillStyle = g; ctx.fillRect(-w / 2, -b.h / 2, w, b.h);
      ctx.fillStyle = rgba(mix(C[3], [255, 255, 255], 0.4), b.on ? 0.8 : 0.25); ctx.fillRect(-w * 0.35, b.h / 2 - 1, w * 0.7, 1);
      label(ctx, b, b.on ? '#fff4dc' : '#dcd2c2', ch);
    } },
    { n: 'Руны', draw(ctx, b, C, now, ch) {
      const w = b.w, h = b.h, t = ch * 0.45;
      ctx.fillStyle = rgba([6, 6, 12], b.on ? 0.55 : 0.4); ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = rgba(C[0], b.on ? 0.95 : 0.45); ctx.lineWidth = b.on ? 1.6 : 1;
      ctx.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(sx * w / 2, sy * (h / 2 - t)); ctx.lineTo(sx * w / 2, sy * h / 2); ctx.lineTo(sx * (w / 2 - t * 2), sy * h / 2); }
      ctx.stroke();
      if (b.on) { ctx.fillStyle = rgba(C[2], 0.9); for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * (w / 2 + t), 0); ctx.rotate(Math.PI / 4 + now / 900); ctx.fillRect(-t * 0.35, -t * 0.35, t * 0.7, t * 0.7); ctx.restore(); } }
      label(ctx, b, b.on ? '#ffffff' : '#d8d0c4', ch);
    } },
    { n: 'Сферы', draw(ctx, b, C, now, ch) {
      const x = -b.w / 2 - ch * 0.2, r = ch * (b.on ? 0.42 : 0.28) * (1 + 0.12 * Math.sin(now / 400 + b.i));
      const g = ctx.createRadialGradient(x - r * 0.3, -r * 0.3, 0, x, 0, r * 2.6);
      g.addColorStop(0, rgba([255, 255, 255], 0.95)); g.addColorStop(0.25, rgba(C[b.i % 4], 0.9)); g.addColorStop(1, rgba(C[b.i % 4], 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 0, r * 2.6, 0, TAU); ctx.fill();
      ctx.textAlign = 'left';
      ctx.save(); ctx.translate(b.w / 2 - b.tw / 2, 0); label(ctx, b, b.on ? '#ffffff' : '#d4ccc0', ch); ctx.restore();
    } },
    { n: 'Скобки', draw(ctx, b, C, now, ch) {
      const w = b.tw / 2 + ch * (b.on ? 1.3 + 0.2 * Math.sin(now / 250) : 0.9), h = b.h * 0.5;
      ctx.strokeStyle = rgba(b.on ? C[3] : C[1], b.on ? 0.95 : 0.5); ctx.lineWidth = b.on ? 2 : 1.2;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (w - ch * 0.4), -h); ctx.lineTo(s * w, 0); ctx.lineTo(s * (w - ch * 0.4), h); ctx.stroke(); }
      label(ctx, b, b.on ? '#fff8ea' : '#d6cdbf', ch);
    } },
    { n: 'Ромбы', draw(ctx, b, C, now, ch) {
      const w = b.w / 2 + ch * 0.6, h = b.h * 0.62;
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w + h, -h); ctx.lineTo(w - h, -h); ctx.lineTo(w, 0); ctx.lineTo(w - h, h); ctx.lineTo(-w + h, h); ctx.closePath();
      const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, rgba(mix(C[0], [0, 0, 0], 0.55), b.on ? 0.8 : 0.5)); g.addColorStop(1, rgba(mix(C[1], [0, 0, 0], 0.75), b.on ? 0.8 : 0.5));
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(C[b.on ? 3 : 0], b.on ? 0.9 : 0.35); ctx.lineWidth = 1; ctx.stroke();
      label(ctx, b, b.on ? '#ffffff' : '#e0d8cc', ch);
    } },
    { n: 'Нити', pre(ctx, B, C, now, ch, R) {
      for (const b of B) {
        const sw = Math.sin(now / 1300 + b.i * 1.7) * ch * 0.6;
        ctx.strokeStyle = rgba(C[1], b.on ? 0.6 : 0.22); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(b.x + sw * 0.3, R.top - ch * 1.5); ctx.quadraticCurveTo(b.x + sw, (R.top + b.y) / 2, b.x + b.ox, b.y + b.oy - b.h / 2); ctx.stroke();
      }
    }, draw(ctx, b, C, now, ch) {
      ctx.fillStyle = rgba(C[3], b.on ? 0.95 : 0.5); ctx.beginPath(); ctx.arc(0, -b.h / 2, ch * 0.16, 0, TAU); ctx.fill();
      label(ctx, b, b.on ? '#fffaf0' : '#d0c8bc', ch);
      if (b.on) { ctx.fillStyle = rgba(C[0], 0.7); ctx.fillRect(-b.tw / 2, b.h / 2 - 2, b.tw, 1.5); }
    } },
    { n: 'Созвездие', pre(ctx, B, C, now, ch) {
      ctx.strokeStyle = rgba(C[0], 0.28); ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
      ctx.beginPath(); B.forEach((b, i) => { const x = b.x + b.ox, y = b.y + b.oy; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
    }, draw(ctx, b, C, now, ch) {
      for (const s of [-1, 1]) { const r = ch * (b.on ? 0.3 : 0.16) * (1 + 0.3 * Math.sin(now / 300 + b.i + s)); ctx.fillStyle = rgba(mix(C[3], [255, 255, 255], 0.5), 0.95); ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * 0.25 : r; const x = s * (b.tw / 2 + ch * 0.9) + Math.sin(a) * q, y = -Math.cos(a) * q; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); }
      label(ctx, b, b.on ? '#ffffff' : '#d8d2c8', ch);
    } },
    { n: 'Печати', draw(ctx, b, C, now, ch) {
      const R = ch * 0.75, x = -b.w / 2 + R;
      ctx.beginPath(); ctx.arc(x, 0, R, 0, TAU); ctx.fillStyle = rgba(mix(C[b.i % 4], [0, 0, 0], 0.5), b.on ? 0.95 : 0.6); ctx.fill();
      ctx.lineWidth = b.on ? 2 : 1; ctx.strokeStyle = rgba(C[3], b.on ? 1 : 0.5); ctx.stroke();
      if (b.on) { ctx.save(); ctx.translate(x, 0); ctx.rotate(now / 1500); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(0, 0, R * 1.35, 0, TAU); ctx.stroke(); ctx.restore(); ctx.setLineDash([]); }
      ctx.font = '700 ' + Math.round(ch * 0.7) + 'px "Cinzel", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff2d8';
      ctx.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][b.i] || String(b.i + 1), x, 1);
      ctx.save(); ctx.translate(R * 1.25, 0); label(ctx, b, b.on ? '#ffffff' : '#d8d0c4', ch); ctx.restore();
    } },
    { n: 'Мазок', draw(ctx, b, C, now, ch) {
      const w = b.w / 2 + ch * 0.8, h = b.h * 0.55, r = b.rs;
      ctx.beginPath(); ctx.moveTo(-w, h * (r[0] - 0.5));
      ctx.bezierCurveTo(-w * 0.4, -h * (1 + r[1] * 0.4), w * 0.3, -h * (0.9 + r[2] * 0.3), w * (0.95 + r[3] * 0.1), -h * 0.2);
      ctx.bezierCurveTo(w * 1.05, h * 0.6, w * 0.2, h * (1 + r[1] * 0.3), -w * 0.5, h * 0.95); ctx.closePath();
      ctx.fillStyle = rgba(mix(C[b.i % 4], [0, 0, 0], b.on ? 0.25 : 0.62), b.on ? 0.85 : 0.6); ctx.fill();
      label(ctx, b, '#fff6e8', ch);
    } },
    { n: 'Стекло', draw(ctx, b, C, now, ch) {
      const w = b.w / 2 + ch * 0.5, h = b.h * 0.55;
      ctx.beginPath(); ctx.moveTo(-w + h, -h); ctx.lineTo(w - h, -h); ctx.arc(w - h, 0, h, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-w + h, h); ctx.arc(-w + h, 0, h, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
      const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, rgba([255, 255, 255], b.on ? 0.24 : 0.1)); g.addColorStop(0.5, rgba(C[0], b.on ? 0.16 : 0.05)); g.addColorStop(1, rgba([0, 0, 0], 0.25));
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba([255, 255, 255], b.on ? 0.5 : 0.18); ctx.lineWidth = 1; ctx.stroke();
      if (b.on) { const sx = ((now / 1600) % 1.6 - 0.3) * w * 2 - w; ctx.save(); ctx.clip(); const sg = ctx.createLinearGradient(sx - ch, 0, sx + ch, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.25)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-w, -h, w * 2, h * 2); ctx.restore(); }
      label(ctx, b, b.on ? '#ffffff' : '#e4dcd0', ch);
    } },
  ];

  // сто раскладок: номер → форма и оформление (оформления перемешаны, как палитры у фонов)
  ML.list = [];
  for (let i = 0; i < 100; i++) { const s = i % 10, d = (i * 7 + Math.floor(i / 10) * 3) % 10; ML.list.push({ id: i + 1, s, d, n: SHAPES[s].n + ' · ' + STYLES[d].n }); }

  // ---------- выбор ----------
  let cur = null;
  const HK = 'eotf_mlh';
  function history() { try { return JSON.parse(localStorage.getItem(HK) || '[]'); } catch (e) { return []; } }
  ML.pick = function (idx) {
    let i = idx;
    if (i == null) {
      const h = history(), free = ML.list.map((b, k) => k).filter((k) => !h.includes(k));
      i = free[Math.floor(Math.random() * free.length)];
      try { localStorage.setItem(HK, JSON.stringify(h.concat([i]).slice(-10))); } catch (e) { /* без хранилища — просто случайно */ }
    }
    cur = { i, b: ML.list[i], seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, key: null, B: null };
    return cur.b;
  };
  ML.next = function () { const i = cur ? (cur.i + 1 + Math.floor(Math.random() * 98)) % 100 : null; return ML.pick(i); };
  ML.current = () => (cur ? cur.b : null);

  // ---------- где стоят кнопки (в точках экрана) ----------
  // R — свободное место {left, top, right, bottom}; labels — подписи; cw, ch — клетка текста
  function layout(R, labels, cw, ch) {
    const n = labels.length, rng = U.rng(cur.seed, cur.i, n), sh = SHAPES[cur.b.s];
    const r = { flip: rng.chance(0.5), span: rng.range(1.6, 2.6), ph: rng.range(0, TAU), fr: rng.range(0.6, 1.1), pts: [] };
    // созвездие: случайные точки, не ближе друг к другу, чем нужно
    for (let i = 0; i < n; i++) { let best = null, bd = -1; for (let k = 0; k < 30; k++) { const p = { u: rng.range(0.12, 0.88), v: rng.range(0.05, 0.95), a: rng.range(-0.1, 0.1) }; let d = 9; for (const q of r.pts) d = Math.min(d, Math.hypot((p.u - q.u) * 1.6, p.v - q.v)); if (d > bd) { bd = d; best = p; } } r.pts.push(best); }
    const RW = R.right - R.left, RH = R.bottom - R.top;
    const B = labels.map((lbl, i) => {
      const p = sh.at(i, n, r), tw = lbl.length * ch * 0.63, w = tw + ch * 2.6, h = ch * 1.7;
      return { i, lbl, tw, w, h, x: R.left + p.u * RW, y: R.top + Math.max(-0.1, Math.min(1.15, p.v)) * RH, a: Math.max(-0.18, Math.min(0.18, p.a || 0)), rs: [rng.next(), rng.next(), rng.next(), rng.next()], sp: rng.range(0.7, 1.4) };
    });
    // наклонённая кнопка занимает больше места по высоте: считаем её рамку с учётом наклона
    for (const b of B) { b.bw = b.w * Math.cos(b.a) + b.h * Math.abs(Math.sin(b.a)); b.bh = b.h * Math.cos(b.a) + b.w * Math.abs(Math.sin(b.a)); }
    // раздвинуть: никакие две кнопки не касаются, все — в свободном месте
    for (let it = 0; it < 160; it++) {
      let moved = false;
      for (const b of B) { const hw = b.bw / 2, hh = b.bh / 2; const x = Math.max(R.left + hw, Math.min(R.right - hw, b.x)), y = Math.max(R.top + hh, Math.min(R.bottom - hh, b.y)); if (x !== b.x || y !== b.y) { b.x = x; b.y = y; moved = true; } }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = B[i], b = B[j], ox = (a.bw + b.bw) / 2 + ch * 0.4 - Math.abs(a.x - b.x), oy = (a.bh + b.bh) / 2 + ch * 0.25 - Math.abs(a.y - b.y);
        if (ox > 0 && oy > 0) {
          moved = true;
          // раздвигаем по той оси, где меньше надо; по вертикали — охотнее (кнопки широкие)
          if (oy * 1.5 < ox) { const s = (a.y < b.y || (a.y === b.y && i < j)) ? -1 : 1; a.y += s * oy / 2 + s; b.y -= s * oy / 2 + s; }
          else { const s = a.x < b.x ? -1 : 1; a.x += s * ox / 2 + s; b.x -= s * ox / 2 + s; }
        }
      }
      if (!moved) break;
    }
    // последнее вписывание в экран; если после него кто-то налезает — значит, места не хватило
    for (const b of B) { b.x = Math.max(R.left + b.bw / 2, Math.min(R.right - b.bw / 2, b.x)); b.y = Math.max(R.top + b.bh / 2, Math.min(R.bottom - b.bh / 2, b.y)); }
    // если места всё же не хватило (маленькое окно) — честная колонка посередине
    let bad = false;
    for (let i = 0; i < n && !bad; i++) for (let j = i + 1; j < n; j++) { const a = B[i], b = B[j]; if (Math.abs(a.x - b.x) < (a.bw + b.bw) / 2 && Math.abs(a.y - b.y) < (a.bh + b.bh) / 2) { bad = true; break; } }
    if (bad) { const step = Math.min(ch * 2, RH / Math.max(1, n)); B.forEach((b, i) => { b.x = (R.left + R.right) / 2; b.y = R.top + step * (i + 0.5); b.a = 0; b.bw = b.w; b.bh = b.h; }); }
    return B;
  }

  // Разложить и нарисовать. o: { W, H, R, labels, sel, now, t0, cw, ch } → кнопки (для щелчков и наведения)
  ML.place = function (o) {
    if (!cur) ML.pick();
    const key = [o.W, o.H, o.R.top, o.labels.join('|'), o.cw, o.ch].join(',');
    if (cur.key !== key) { cur.key = key; cur.B = layout(o.R, o.labels, o.cw, o.ch); }
    ML.lastB = cur.B;
    return cur.B;
  };
  ML.draw = function (ctx, o) {
    const B = ML.place(o), st = STYLES[cur.b.d];
    const C = (E.MenuBg && E.MenuBg.colors && E.MenuBg.colors()) || [[255, 210, 150], [200, 160, 255], [150, 220, 255], [255, 245, 225]];
    const lt = o.now - (o.t0 || 0), ch = o.ch;
    // плавное покачивание и появление по очереди: кнопки слетаются к своим местам
    for (const b of B) {
      b.k = sm((lt - 1500 - b.i * 110) / 650);
      b.on = b.i === o.sel;
      b.ox = (1 - b.k) * ((o.W / 2) - b.x) * 0.35;
      b.oy = Math.sin(o.now / 1000 * b.sp + b.i * 1.3) * ch * 0.12 + (1 - b.k) * ch * 2;
    }
    ctx.save();
    if (st.pre) { ctx.globalAlpha = Math.min(...B.map((b) => b.k)); st.pre(ctx, B, C, o.now, ch, o.R); ctx.globalAlpha = 1; }
    for (const b of B) {
      if (b.k <= 0) continue;
      ctx.save();
      ctx.globalAlpha = b.k;
      ctx.translate(b.x + b.ox, b.y + b.oy);
      ctx.rotate(b.a * (b.on ? 0.5 : 1));
      const sc = (b.on ? 1.06 : 1) * (0.85 + 0.15 * b.k);
      ctx.scale(sc, sc);
      st.draw(ctx, b, C, o.now, ch);
      ctx.restore();
    }
    ctx.restore();
    return B;
  };
  // какая кнопка под точкой экрана (с учётом наклона)
  ML.hit = function (B, x, y) {
    if (!B) return -1;
    let best = -1, bd = 1e9;
    for (const b of B) {
      const dx = x - (b.x + (b.ox || 0)), dy = y - (b.y + (b.oy || 0)), c = Math.cos(-b.a), s = Math.sin(-b.a);
      const lx = dx * c - dy * s, ly = dx * s + dy * c;
      if (Math.abs(lx) <= b.w / 2 && Math.abs(ly) <= b.h / 2 && Math.hypot(lx, ly) < bd) { bd = Math.hypot(lx, ly); best = b.i; }
    }
    return best;
  };
})(window.EOF);
