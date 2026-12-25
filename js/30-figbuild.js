'use strict';
/* ===================== สร้างรูปเป็นขั้น ๆ + วางรูปอิสระ (ระยะที่ 1 · 25 ธ.ค. 2569) =====================
   บล็อกรูป: b.lib = { kind:'wbfree', p:{คำสั่งที่สร้างจาก gb}, gb:{ t:'circ', … } }
   - gb = ค่าที่ครูเลือกในหน้าสร้างรูป · p สร้างจาก gb ทุกครั้งที่กดใส่รูป → ตัววาด/PDF/Word เดิมใช้ได้ทันที
   - แต่ละบรรทัดที่สร้างมีรหัส gk=… · แก้ด้วย "แก้ละเอียด" (ตัวแก้แบบวัตถุ) แล้วกดตกลง → capture() เทียบกับบรรทัดที่แอปสร้าง เก็บเฉพาะส่วนต่างใน gb.fx จึงกลับมาหน้านี้ได้เสมอ
     fx = { ov:{gk:{b0,b,o0,o,t0,t}} ค่าที่แก้ (ใช้เมื่อค่าที่แอปสร้างยังเท่าเดิม b0/o0/t0), hide:{gk:1} ที่ลบ, ex:[บรรทัดที่ครูเพิ่ม], ord ลำดับชั้น, z, p:{k:[เดิม,ใหม่]}, fr กรอบ }
   - gb.off = { ป้าย: [dx, dy] } ตำแหน่งที่ครูลากวางเอง (px จากจุดอ้างอิงของป้าย) · ไม่มี = วางอัตโนมัติไม่ให้ทับเส้น
   เพิ่มรูปชนิดใหม่: SHAPE[t] = { name, init(), form(g), geo(g) }
   รูปลอยอิสระที่มาจากรูปวาด: แสดงเป็น SVG ทับรูป PNG (PNG ใช้กับ Word เท่านั้น) · ดับเบิลคลิกแก้ได้ผ่านบล็อกสมมติ id '@fl' */
(function () {
  const css = document.createElement('style');
  css.textContent = `
#dLib .dlg.gbst #lbPrev,#dLib .dlg.gbst #lbCmap{display:none!important}#dLib .dlg.gbst #lbForm{display:block!important;flex:1 1 430px!important}#dLib .dlg:not(.gbst) #gbR{display:none}#gbR{min-width:0}
#gbTabs{display:none;margin:0 0 10px;padding:3px;border-radius:10px;background:#f3ece4;width:max-content}#gbTabs.on{display:flex}#gbTabs button{border:0;background:none;font:inherit;font-size:16.5px;padding:4px 16px;border-radius:8px;cursor:pointer;color:#5d554d}#gbTabs button[aria-pressed=true]{background:#fff;color:var(--ui-accent);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
#dLib .dlg.gbst.wbx #lbCats,#dLib .dlg.gbst.wbx #lbKinds,#dLib .dlg.gbst #lbTitle,#dLib .dlg.wbx:has(#gbTabs.on) #lbTitle{display:none!important}#dLib .dlg.gbst #lbForm{max-height:max(260px,calc(100vh - 400px))!important}#dLib .dlg.gbst.wbx #lbForm{max-height:max(260px,calc(100vh - 230px))!important}#lbForm #gbF select,#lbForm #gbF input[type=text],#lbForm #gbF input[type=number]{width:auto!important;flex:none!important;min-height:0;margin:0}#lbForm #gbF input[type=number]{width:76px!important}#lbForm #gbF input.n1{width:56px!important}#lbForm #gbF input.n2{width:108px!important}#lbForm #gbF input.n3{width:220px!important}#lbForm #gbF select{max-width:190px}
#gbR .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#gbF .s{border-top:1px solid var(--ui-line);padding:9px 0}#gbF .s:first-child{border-top:0;padding-top:0}#gbF h4{margin:0 0 6px;font-size:18px;font-weight:700;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#gbF .l{display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap;margin:5px 0;font-size:16.5px}#gbF .l.gr{background:#f7f8fb;border-radius:8px;padding:6px 8px}
#gbF label{display:inline-flex;gap:5px;align-items:center;white-space:nowrap}#gbF input[type=text],#gbF input[type=number],#gbF select{font:inherit;font-size:16.5px;padding:3px 6px;border:1px solid var(--ui-line);border-radius:6px;background:#fff;min-width:0}
#gbF input[type=number]{width:76px}#gbF .n1{width:52px}#gbF .n2{width:104px}#gbF .n3{width:220px}#gbF .x{margin-left:auto;padding:0 9px;min-height:30px}#gbF .tb{font-size:16px;min-height:30px}
#gbP{border:1px solid var(--ui-line);border-radius:12px;background:#fff;padding:10px;text-align:center;min-height:240px}#gbP svg{max-width:100%;max-height:56vh;height:auto;touch-action:none}
#gbP .h{fill:transparent;cursor:move}#gbP .h:hover{stroke:#2f7de1;stroke-dasharray:4 3}#gbE{color:#b03a2e;font-size:16.5px;min-height:1.4em}
.flsvg{position:absolute;z-index:6;pointer-events:none}.flsvg svg{width:100%!important;height:auto;display:block}#flow img.flimg.vec{object-fit:none;object-position:-9999px -9999px}
#flow .blk.fl-l .b-figure,#flow .blk.fl-r .b-figure{margin:2px 0 4px}#flow .blk.fl-l .b-figure svg,#flow .blk.fl-r .b-figure svg{width:100%!important}
#flow .b-figure svg{cursor:move}.fgghost{position:fixed;z-index:9999;pointer-events:none;opacity:.75;outline:1.5px dashed #2f7de1}`;
  document.head.appendChild(css);

  /* ---------- ตัวเลขและสมการ ---------- */
  const R2 = v => Math.round(v * 100) / 100, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, D = Math.PI / 180;
  const num = (v, d) => { const n = parseFloat(v); return isFinite(n) ? n : d; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const isR2 = v => near(v, R2(v), 1e-7);
  function lenT(v) { if (isR2(v)) return String(R2(v)); const q = Math.round(v * v); if (near(v * v, q, 1e-6) && q < 1e5) { let a = 1, b = q; for (let i = Math.floor(Math.sqrt(q)); i > 1; i--) if (b % (i * i) === 0) { a = i; b = q / (i * i); break; } return (a > 1 ? a : '') + `\\sqrt{${b}}`; } return '\\approx ' + R2(v); }
  const sqT = (v, n) => near(n, 0) ? v + '^{2}' : `(${v}${n > 0 ? '-' : '+'}${R2(Math.abs(n))})^{2}`;
  const term = (c, v, first) => near(c, 0) ? '' : (c < 0 ? '-' : first ? '' : '+') + (near(Math.abs(c), 1) && v ? '' : R2(Math.abs(c))) + v;
  function circEq(h, k, r, gen) { if (!gen) return `${sqT('x', h)}+${sqT('y', k)}=${isR2(r * r) ? R2(r * r) : lenT(r) + '^{2}'}`; return 'x^{2}+y^{2}' + term(-2 * h, 'x') + term(-2 * k, 'y') + term(h * h + k * k - r * r, '') + '=0'; }
  // เส้นสัมผัสที่จุด T (n = เวกเตอร์จากศูนย์กลางไป T): หาสัมประสิทธิ์จำนวนเต็มก่อน ไม่ได้จึงใช้ค่าประมาณ
  function lineEq(T, n) { const L = Math.hypot(n[0], n[1]); let a = n[0] / L, b = n[1] / L; if (near(a, 0, 1e-7)) return `y=${isR2(T[1]) ? R2(T[1]) : lenT(T[1])}`; if (near(b, 0, 1e-7)) return `x=${isR2(T[0]) ? R2(T[0]) : lenT(T[0])}`;
    for (const q of [n, [1, b / a]]) for (let m = 1; m <= 60; m++) { const A = q[0] * m, B = q[1] * m, C = A * T[0] + B * T[1]; if ([A, B, C].every(v => near(v, Math.round(v), 1e-6))) { let [i, j, c] = [A, B, C].map(Math.round); const g = gcd(gcd(i, j), c) * (i < 0 ? -1 : 1); return `${term(i / g, 'x', true)}${term(j / g, 'y')}=${c / g}`; } }
    const s = -a / b, c = T[1] - s * T[0]; return `y\\approx ${term(R2(s), 'x', true) || '0'}${term(R2(c), '')}`; }
  const tex = s => { s = String(s ?? '').trim().replace(/\|/g, '\\vert ').replace(/\n/g, ' '); return !s || /[฀-๿$]/.test(s) ? s : `$${s}$`; };

  /* ---------- จัดวางป้ายไม่ให้ทับเส้น จุด และป้ายอื่น (หน่วย px ศูนย์กลางรูป = 0,0 แกน y ชี้ลง) ---------- */
  function Scene(K, fx) {
    const S = { K, src: [], tg: '', fs: 16 * (num(fx && fx.p && fx.p.ts && fx.p.ts[1], 100) / 100), obs: [], L: [], boxes: [], fix: {}, bb: [1e9, 1e9, -1e9, -1e9] };
    const P = q => [q[0] * K, -q[1] * K], F = v => +v.toFixed(4), W = q => `(${F(q[0])},${F(q[1])})`;
    const grow = (x, y, m = 3) => { const b = S.bb; b[0] = Math.min(b[0], x - m); b[1] = Math.min(b[1], y - m); b[2] = Math.max(b[2], x + m); b[3] = Math.max(b[3], y + m); };
    const ob = (x, y) => { S.obs.push([x, y]); grow(x, y); };
    S.P = P; const cnt = {}; S.put = (body, o, key) => { key = key || S.tg + ((cnt[S.tg] = (cnt[S.tg] || 0) + 1) > 1 ? '.' + cnt[S.tg] : ''); S.src.push({ key, body, o: String(o).trim() }); };
    S.seg = (a, b, o) => { S.put(`seg: ${W(a)} ${W(b)}`, o); const p = P(a), q = P(b), n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)); for (let i = 0; i <= n; i++) ob(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); };
    S.poly = (Q, o) => { S.put(`poly: ${Q.map(W).join(' ')}`, o); };
    S.arc = (c, r, a0, a1, o) => { S.put(a1 - a0 >= 360 ? `circle: ${W(c)} ${F(r)}` : `arc: ${W(c)} ${F(r)} ${F(r)} ${F(a0)} ${F(a1)}`, o); const n = Math.max(8, Math.ceil((a1 - a0) * D * r * K / 4)); for (let i = 0; i <= n; i++) { const t = (a0 + (a1 - a0) * i / n) * D, q = P([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); ob(q[0], q[1]); } };
    S.dot = (q, o) => { S.put(`pt: ${W(q)}`, o); const p = P(q); for (let i = 0; i < 8; i++) ob(p[0] + 4 * Math.cos(i * Math.PI / 4), p[1] + 4 * Math.sin(i * Math.PI / 4)); };
    // ป้าย: ref = จุดอ้างอิง (หน่วยรูป) · cand(w,h) = ตำแหน่งกึ่งกลางป้ายที่ลองวาง (px จาก ref) เรียงตามที่ควรก่อน
    S.label = (key, t, ref, cand, o = '') => { const t0 = tex(t), v = fx && fx.ov && fx.ov['L' + key]; t = v && v.t !== undefined && v.t0 === t0 ? v.t : t0; if (t0 && t) S.L.push({ key, t, t0, ref: P(ref), cand, o }); };
    S.place = off => { const fs = S.fs;
      S.L.forEach(l => { const b = figTexBox(l.t, fs); l.w = b.w; l.h = Math.max(13, b.a + b.d); });
      const put = (l, dx, dy) => { l.x = l.ref[0] + dx; l.y = l.ref[1] + dy; l.dx = dx; l.dy = dy; l.B = [l.x - l.w / 2, l.y - l.h / 2, l.x + l.w / 2, l.y + l.h / 2]; S.boxes.push(l.B); grow(l.B[0], l.B[1]); grow(l.B[2], l.B[3]); };
      S.L.filter(l => off[l.key]).forEach(l => put(l, off[l.key][0], off[l.key][1]));
      S.L.filter(l => !off[l.key]).forEach(l => { let best = null, bs = 1e9;
        const C0 = l.cand(l.w, l.h), CX = l.key[0] === 'g' ? C0 : C0.concat(around(C0[0], 14, [0, 14, 30, 50, 75])(l.w, l.h)); CX.forEach((c, i) => { const x = l.ref[0] + c[0], y = l.ref[1] + c[1], m = 3.5, B = [x - l.w / 2 - m, y - l.h / 2 - m, x + l.w / 2 + m, y + l.h / 2 + m]; let s = i * .12; for (const q of S.obs) if (q[0] > B[0] && q[0] < B[2] && q[1] > B[1] && q[1] < B[3]) s += 1; for (const b of S.boxes) if (B[0] < b[2] && B[2] > b[0] && B[1] < b[3] && B[3] > b[1]) s += 40; if (s < bs) { bs = s; best = c; } });
        put(l, best[0], best[1]); });
      S.L.forEach(l => { S.put(`text: (${F(l.x / K)},${F(-l.y / K)}) ${l.t}`, `${l.o || 'bk'} pin`, 'L' + l.key); }); };
    return S;
  }
  // ตำแหน่งรอบจุด: เริ่มทิศ u แล้วกระจายออกทั้งสองข้าง
  const around = (u, gap = 7, far = [0, 6, 14]) => (w, h) => { const a0 = Math.atan2(u[1], u[0]), R = []; far.forEach(f => [0, 30, -30, 60, -60, 90, -90, 125, -125, 180].forEach(d => { const a = a0 + d * D, x = Math.cos(a), y = Math.sin(a), t = gap + f + Math.min(w / 2 / Math.max(.05, Math.abs(x)), h / 2 / Math.max(.05, Math.abs(y))); R.push([x * t, y * t]); })); return R; };
  // ป้ายกลางเส้น: ขยับตั้งฉากกับเส้น สองฝั่ง
  const beside = (d, first = 1) => (w, h) => { const l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l * first, d[0] / l * first], R = []; [0, .14, -.14, .26, -.26].forEach(t => [1, -1].forEach(s => { const k = 5 + Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2; R.push([n[0] * k * s + d[0] * t, n[1] * k * s + d[1] * t]); })); return R; };

  // มุมที่ o ระหว่าง a กับ b: โค้งใหญ่พอให้ตัวเลขอยู่ "ในโค้ง" เสมอ (กฎครู 25 ธ.ค. 2569)
  function angle(S, key, a, o, b, r, off, col) {
    const K = S.K, A = Math.atan2(a[1] - o[1], a[0] - o[0]) / D, B = Math.atan2(b[1] - o[1], b[0] - o[0]) / D; let a0 = A, w = ((B - A) % 360 + 360) % 360; if (w > 180) { a0 = B; w = 360 - w; } if (r.big) { a0 = a0 + w; w = 360 - w; }
    if (!(w > .01)) return; const t = String(r.tx || '').trim(), v = R2(w), side = Math.min(Math.hypot(a[0] - o[0], a[1] - o[1]), Math.hypot(b[0] - o[0], b[1] - o[1])) * K;
    if (near(w, 90, .02) && !t) { const m = 11 / K, u = q => { const l = Math.hypot(q[0] - o[0], q[1] - o[1]); return [(q[0] - o[0]) / l * m, (q[1] - o[1]) / l * m]; }, p = u(a), q = u(b); S.seg([o[0] + p[0], o[1] + p[1]], [o[0] + p[0] + q[0], o[1] + p[1] + q[1]], col + ' w=1.4'); S.seg([o[0] + p[0] + q[0], o[1] + p[1] + q[1]], [o[0] + q[0], o[1] + q[1]], col + ' w=1.4'); return; }
    const label = r.s === false ? '' : t ? (/^-?[\d.]+$/.test(t) ? t + '^{\\circ}' : t) : (near(w, v, 5e-3) && isR2(w) ? '' : '') + v + '^{\\circ}', mid = (a0 + w / 2) * D; let R = 22;
    if (label) { const bx = figTexBox(tex(label), S.fs), hw = bx.w / 2 + 2, hh = Math.max(13, bx.a + bx.d) / 2 + 1, c = Math.abs(Math.cos(mid)), s = Math.abs(Math.sin(mid)), per = hw * s + hh * c, alo = hw * c + hh * s, half = Math.min(w / 2, 89) * D; let d = w >= 180 ? alo + 6 : Math.max(alo + 4, per / Math.tan(half) + alo * .55); d = Math.min(d, Math.max(30, side * .72)); R = Math.max(22, d + alo + 2);
      S.label(key, label, o, () => [[Math.cos(mid) * d, -Math.sin(mid) * d]]); }
    if (r.f) { const Q = [o]; for (let i = 0; i <= 24; i++) { const x = (a0 + w * i / 24) * D; Q.push([o[0] + R / K * Math.cos(x), o[1] + R / K * Math.sin(x)]); } S.poly(Q, 'fill=bl w=0.1 #e6ebf5'); }
    S.arc(o, R / K, a0, a0 + w, col + ' w=1.5');
  }

  /* ---------- วงกลม ---------- */
  const SHAPE = {}, COL = { '#1f3864': 'น้ำเงิน', '#262626': 'ดำ', '#713408': 'น้ำตาล', '#a33424': 'แดง', '#2e7d32': 'เขียว' };
  SHAPE.circ = {
    name: 'วงกลม',
    init: () => ({ t: 'circ', O: 'O', h: 0, k: 0, r: 3, u: '', dot: true, sr: true, sl: true, rl: '', rp: '', ax: false, grid: true, col: '#1f3864', c2: '#a8780f', fill: false, pts: [{ n: 'A', m: 'on', a: 40, d: 2 }], seg: [], ang: [], sec: [], eq: { m: '0', tx: '' }, off: {} }),
    presets: [
      ['วงกลมเปล่า', { pts: [], sr: false, sl: false }],
      ['รัศมี', {}],
      ['เส้นสัมผัส', { pts: [{ n: 'A', m: 'on', a: 40, t: true, tm: 'n', l: 'ℓ', ra: true }], rp: 'A' }],
      ['คอร์ด', { pts: [{ n: 'A', m: 'on', a: 200 }, { n: 'B', m: 'on', a: 340 }], sr: false, sl: false, seg: [{ a: 'A', b: 'B' }] }],
      ['มุมที่ศูนย์กลาง–มุมในส่วนโค้ง', { pts: [{ n: 'A', m: 'on', a: 210 }, { n: 'B', m: 'on', a: 330 }, { n: 'C', m: 'on', a: 75 }], sr: false, sl: false, seg: [{ a: 'O', b: 'A' }, { a: 'O', b: 'B' }, { a: 'C', b: 'A' }, { a: 'C', b: 'B' }], ang: [{ a: 'A', o: 'O', b: 'B', s: true }, { a: 'A', o: 'C', b: 'B', s: true }] }],
      ['สัมผัส 2 เส้นจากจุดนอก', { pts: [{ n: 'P', m: 'out', a: 0, d: 7, t: true, tn: 'A,B' }], sr: false, sl: false, seg: [{ a: 'O', b: 'A' }, { a: 'O', b: 'B' }] }],
      ['มีแกนและสมการ', { h: 2, k: 1, ax: true, eq: { m: '1', tx: '' }, pts: [], sr: true, sl: true }]],
    names(g) { const N = { [g.O || 'O']: 1 }; g.pts.forEach(p => { if (p.n) N[p.n] = 1; if (p.m !== 'on' && p.t) String(p.tn || '').split(',').forEach(x => x.trim() && (N[x.trim()] = 1)); }); return Object.keys(N); },
    form(g) {
      const ns = this.names(g), on = g.pts.filter(p => p.m === 'on' && p.n).map(p => p.n);
      const PT = (p, i) => { const b = 'pts.' + i + '.', o = p.m === 'on'; return `<div class="l gr">${I(b + 'n', p.n, 'จุด', 'n1')}${S(b + 'm', p.m, [['on', 'บนวง'], ['out', 'นอกวง'], ['in', 'ในวง']])}${N(b + 'a', R2(p.a), 'มุม°', 1)}${o ? '' : N(b + 'd', R2(p.d), 'ห่างศูนย์กลาง', .5)}${C(b + 'co', p.co, 'พิกัด')}${p.co && p._q ? `<input type="text" class="n2" data-xy="${i}" value="${p._q.map(R2).join(', ')}" aria-label="พิกัด x, y" placeholder="x, y">` : ''}${X('pts', i)}
<div class="l" style="flex-basis:100%;margin:0">${p.m === 'in' ? '' : C(b + 't', p.t, o ? 'เส้นสัมผัส' : 'เส้นสัมผัส 2 เส้น')}${p.t && p.m !== 'in' ? (o ? '' : I(b + 'tn', p.tn, 'ชื่อจุดสัมผัส', 'n1')) + S(b + 'tm', p.tm || 'n', [['n', 'ชื่อเส้น'], ['e', 'สมการอัตโนมัติ'], ['0', 'ไม่มีป้าย']]) + ((p.tm || 'n') === 'n' ? I(b + 'l', p.l, '', 'n2', 'เช่น ℓ หรือ 3x+4y=25') : '') + C(b + 'ra', p.ra, 'รัศมีและมุมฉาก') : ''}</div></div>`; };
      const SG = (s, i) => { const b = 'seg.' + i + '.'; return `<div class="l gr">${S(b + 'a', s.a, ns)}–${S(b + 'b', s.b, ns)}${C(b + 's', s.s, 'ความยาว')}${s.s ? I(b + 'tx', s.tx, '', 'n1', 'ค่าจริง') : ''}${C(b + 'da', s.da, 'เส้นประ')}${X('seg', i)}</div>`; };
      const AG = (s, i) => { const b = 'ang.' + i + '.'; return `<div class="l gr">${S(b + 'a', s.a, ns)}${S(b + 'o', s.o, ns)}${S(b + 'b', s.b, ns)}${C(b + 's', s.s !== false, 'ขนาดมุม')}${s.s !== false ? I(b + 'tx', s.tx, '', 'n1', 'ค่าจริง') : ''}${C(b + 'big', s.big, 'มุมกลับ')}${C(b + 'f', s.f, 'แรเงา')}${X('ang', i)}</div>`; };
      const SC = (s, i) => { const b = 'sec.' + i + '.'; return `<div class="l gr">${S(b + 'k', s.k || 's', [['s', 'เซกเตอร์'], ['g', 'เซกเมนต์']])}${S(b + 'a', s.a, on)}→${S(b + 'b', s.b, on)}<span class="hint">ทวนเข็มนาฬิกา</span>${X('sec', i)}</div>`; };
      return `<div class="s"><h4>เริ่มจาก</h4><div class="l">${this.presets.map((p, i) => `<button class="tb" data-pre="${i}">${p[0]}</button>`).join('')}</div></div>
<div class="s"><h4>1. จุดศูนย์กลาง</h4><div class="l">${I('O', g.O, 'ชื่อ', 'n1')}${N('h', g.h, 'x', 1)}${N('k', g.k, 'y', 1)}${C('dot', g.dot, 'แสดงจุด')}${C('co', g.co, 'พิกัด')}</div></div>
<div class="s"><h4>2. รัศมี</h4><div class="l">${N('r', g.r, 'ยาว', 1)}${I('u', g.u, 'หน่วย', 'n1', 'ซม.')}${C('sr', g.sr, 'แสดงเส้น')}${g.sr ? (on.length ? S('rp', g.rp || on[0], on, 'ไปที่') : '') + C('sl', g.sl, 'แสดงความยาว') + (g.sl ? I('rl', g.rl, '', 'n1', 'ค่าจริง') : '') : ''}</div></div>
<div class="s"><h4>3. จุดและเส้นสัมผัส <button class="tb" data-add="pts">+ จุด</button></h4>${g.pts.map(PT).join('')}</div>
<div class="s"><h4>4. คอร์ดและเส้นเชื่อม <button class="tb" data-add="seg">+ เส้น</button>${on.length ? '<button class="tb" data-add="dia">+ เส้นผ่านศูนย์กลาง</button>' : ''}</h4>${g.seg.map(SG).join('')}</div>
<div class="s"><h4>5. มุม <button class="tb" data-add="ang">+ มุม</button></h4>${g.ang.length ? '<div class="hint">ตัวกลางคือจุดยอดมุม</div>' : ''}${g.ang.map(AG).join('')}</div>
<div class="s"><h4>6. พื้นที่แรเงา <button class="tb" data-add="sec">+ พื้นที่</button></h4>${C('fill', g.fill, 'ระบายทั้งวง')}${g.sec.map(SC).join('')}</div>
<div class="s"><h4>7. สมการวงกลม</h4><div class="l">${S('eq.m', g.eq.m, [['0', 'ไม่แสดง'], ['1', 'รูปมาตรฐาน'], ['2', 'รูปทั่วไป'], ['3', 'พิมพ์เอง']])}${g.eq.m === '3' ? I('eq.tx', g.eq.tx, '', 'n3', 'เช่น x^2+y^2=r^2') : ''}</div></div>
<div class="s"><h4>8. แกนและสี</h4><div class="l">${C('ax', g.ax, 'แกน X–Y')}${g.ax ? C('grid', g.grid, 'เส้นตาราง') + STEP('gs', g.gs, 'ช่องละ') + STEP('ls', g.ls, 'ตัวเลขทุก') : ''}${S('col', g.col, Object.entries(COL), 'สีวงกลม')}${S('c2', g.c2, [['#a8780f', 'ทอง'], ...Object.entries(COL)], 'สีเส้นสัมผัส')}</div></div>`;
    },
    add(g, k) { const free = 'ABCDEFGHJKLMNPQRSTUVW'.split('').find(c => !this.names(g).includes(c)) || 'Z', on = g.pts.filter(p => p.m === 'on').map(p => p.n), ns = this.names(g);
      if (k === 'pts') { const u = g.pts.map(p => p.a), c = [40, 160, 280, 100, 220, 340, 10, 70, 130, 190, 250, 310].find(a => !u.some(x => Math.abs(((a - x + 540) % 360) - 180) < 25)); g.pts.push({ n: free, m: 'on', a: c ?? 0, d: R2(g.r * 1.8) }); }
      if (k === 'seg') { const a = on[0] || ns[0], b = on.find(x => x !== a && !g.seg.some(s => (s.a === a && s.b === x) || (s.a === x && s.b === a))) || on[1] || ns.find(x => x !== a) || a; g.seg.push({ a, b }); }
      if (k === 'dia') { const p = g.pts.find(q => q.m === 'on'), a = (p.a + 180) % 360; let q = g.pts.find(x => x.m === 'on' && near(((x.a - a + 540) % 360) - 180, 0, .01)); if (!q) { q = { n: free, m: 'on', a }; g.pts.push(q); } g.seg.push({ a: p.n, b: q.n }); }
      if (k === 'ang') g.ang.push({ a: on[0] || ns[0], o: g.O, b: on[1] || ns[1] || ns[0], s: true });
      if (k === 'sec') { if (on.length < 2) return 'เพิ่มจุดบนวงอย่างน้อย 2 จุดก่อน'; g.sec.push({ k: 's', a: on[0], b: on[1] }); } },
    geo(g) {
      const r = num(g.r, 0), h = num(g.h, 0), k = num(g.k, 0), O = [h, k], at = (a, d = r) => [h + d * Math.cos(a * D), k + d * Math.sin(a * D)]; if (!(r > 0)) return { err: 'รัศมีต้องมากกว่า 0' };
      const c1 = g.col || '#1f3864', c2 = g.c2 || '#a8780f', Nm = { [g.O || 'O']: O }, T = [], bad = [];
      g.pts.forEach((p, i) => { p.a = num(p.a, 0); const d = p.m === 'on' ? r : num(p.d, r); if (p.m === 'out' && d <= r) bad.push(`จุด ${p.n} ต้องห่างศูนย์กลางมากกว่ารัศมี`); if (p.m === 'in' && d >= r) bad.push(`จุด ${p.n} ต้องห่างศูนย์กลางน้อยกว่ารัศมี`); const q = at(p.a, d); if (p.n) { if (Nm[p.n]) bad.push(`ชื่อจุด ${p.n} ซ้ำกัน`); Nm[p.n] = q; } p._q = q;
        if (p.t && p.m === 'on') T.push({ p, i, q, k: 0 }); if (p.t && p.m === 'out' && d > r) { const w = Math.acos(r / d) / D, tn = String(p.tn || '').split(',').map(x => x.trim()); [p.a + w, p.a - w].forEach((a, j) => { const t = at(a); if (tn[j]) { if (Nm[tn[j]]) bad.push(`ชื่อจุด ${tn[j]} ซ้ำกัน`); Nm[tn[j]] = t; } T.push({ p, i, q: t, from: q, n: tn[j], k: j }); }); } });
      let X = [h - r, h + r], Y = [k - r, k + r]; g.pts.forEach(p => { X = [Math.min(X[0], p._q[0]), Math.max(X[1], p._q[0])]; Y = [Math.min(Y[0], p._q[1]), Math.max(Y[1], p._q[1])]; });
      let ax = null; if (g.ax) { const pos = v => { v = parseFloat(String(v ?? '').replace(',', '.')); return v > 0 && isFinite(v) ? v : 0; }, span = Math.max(Math.max(X[1], 0) - Math.min(X[0], 0), Math.max(Y[1], 0) - Math.min(Y[0], 0)); let gs = pos(g.gs), ls = pos(g.ls); if (gs && span / gs > 60) { bad.push(`ช่องละ ${gs} ถี่เกินไปสำหรับรูปนี้ จึงใช้ค่าอัตโนมัติ`); gs = 0; } if (ls && span / ls > 60) ls = 0; const st = gs || [.5, 1, 2, 5, 10, 20, 50, 100].find(s => (Math.max(X[1], 0) - Math.min(X[0], 0) + Math.max(Y[1], 0) - Math.min(Y[0], 0)) / s <= (Math.max(r, .1) < 1.2 ? 26 : 25) && 330 / Math.max(Math.max(X[1], 0) - Math.min(X[0], 0), Math.max(Y[1], 0) - Math.min(Y[0], 0)) * s >= (s < 1 ? 45 : 27)) || 200, fx9 = v => +v.toFixed(6), lo = v => fx9(Math.floor(Math.min(0, v) / st - .3) * st), hi = v => fx9(Math.ceil(Math.max(0, v) / st + .3) * st); ax = { xa: lo(X[0]), xb: hi(X[1]), ya: lo(Y[0]), yb: hi(Y[1]), st }; const k = Math.min(330 / (ax.xb - ax.xa), 330 / (ax.yb - ax.ya), 60 / st); ax.ls = ls || fx9(st * ([1, 2, 4, 5, 10, 20, 50].find(m => m * st * k >= (st % 1 && (m * st) % 1 ? 30 : 24)) || 100)); }
      const K = ax ? Math.min(330 / (ax.xb - ax.xa), 330 / (ax.yb - ax.ya), 60 / ax.st) : Math.min(95 / r, 330 / Math.max(X[1] - X[0], Y[1] - Y[0])), S = Scene(K, g.fx), Pq = S.P, rp = r * K, drag = [];
      if (ax) { S.obs.push(...[...Array(80)].map((_, i) => Pq([ax.xa + (ax.xb - ax.xa) * i / 79, 0]))); S.obs.push(...[...Array(80)].map((_, i) => Pq([0, ax.ya + (ax.yb - ax.ya) * i / 79]))); }
      const sec = (s, i) => { S.tg = 'c' + i; const A = g.pts.find(p => p.n === s.a && p.m === 'on'), B = g.pts.find(p => p.n === s.b && p.m === 'on'); if (!A || !B || A === B) return; const w = ((B.a - A.a) % 360 + 360) % 360, Q = s.k === 'g' ? [] : [O]; for (let i = 0; i <= 72; i++) Q.push(at(A.a + w * i / 72)); S.poly(Q, 'fill=#e3eaf6 w=0.1 #e3eaf6'); };
      g.sec.forEach(sec); S.tg = 'C'; S.arc(O, r, 0, 360, `${c1} w=2.2` + (g.fill ? ' fill=#eef2fa' : ''));
      const lines = {}; const line = (a, b, o) => { const y = [a, b].map(q => q.map(v => v.toFixed(3)).join()).sort().join('|'); if (lines[y]) return; lines[y] = 1; S.seg(a, b, o); };
      const on = g.pts.filter(p => p.m === 'on'); let re = null; if (g.sr) { const p = on.find(q => q.n === g.rp) || on[0]; re = p ? p._q : at(35); S.tg = 'R'; line(O, re, `${c1} w=1.8`); }
      g.seg.forEach((s, i) => { S.tg = 's' + i; if (Nm[s.a] && Nm[s.b] && s.a !== s.b) line(Nm[s.a], Nm[s.b], `${c1} w=1.8` + (s.da ? ' dash=6,4' : '')); });
      T.forEach(t => { S.tg = 't' + t.i + '_' + t.k; const u = [(t.q[0] - h) / r, (t.q[1] - k) / r]; if (t.from) { const e = 26 / K, L = Math.hypot(t.q[0] - t.from[0], t.q[1] - t.from[1]); t.a = t.from; t.b = [t.q[0] + (t.q[0] - t.from[0]) / L * e, t.q[1] + (t.q[1] - t.from[1]) / L * e]; } else { const L = 78 / K; t.a = [t.q[0] - u[1] * L, t.q[1] + u[0] * L]; t.b = [t.q[0] + u[1] * L, t.q[1] - u[0] * L]; }
        t.u = u; S.seg(t.a, t.b, `${c2} w=1.8`); if (t.p.ra) { line(O, t.q, `${c1} w=1.8`); angle(S, '', O, t.q, t.b, {}, null, 'gr'); } });
      g.ang.forEach((s, i) => { S.tg = 'g' + i; const [a, o, b] = [Nm[s.a], Nm[s.o], Nm[s.b]]; if (a && o && b && a !== o && b !== o && a !== b) angle(S, 'g' + i, a, o, b, s, g.off, c2); });
      S.tg = 'dO'; if (g.dot !== false) S.dot(O, `${c1} r=3.2`); g.pts.forEach((p, i) => { S.tg = 'd' + i; S.dot(p._q, `${c1} r=3.4`); drag.push({ p, c: Pq(p._q) }); }); T.forEach(t => { S.tg = 'e' + t.i + '_' + t.k; if (t.from) S.dot(t.q, `${c1} r=3.4`); });
      // ป้าย
      const U = String(g.u || '').trim(), un = t => U && !/\\text|[฀-๿]/.test(t) ? `$${t}$ ${U}` : t, val = (tx, v) => { tx = String(tx || '').trim(); return tx ? tx : un(lenT(v)); }, dir = (a, b) => { const p = Pq(a), q = Pq(b); return [q[0] - p[0], q[1] - p[1]]; }, midp = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], co = q => `(${q.map(v => isR2(v) ? R2(v) : lenT(v).replace('\\approx ', '')).join(',\\;')})`;
      g.pts.forEach((p, i) => { const d = dir(O, p._q); if (p.n || p.co) S.label('p' + i, (p.n || '') + (p.co ? co(p._q) : ''), p._q, around(p.m === 'in' ? [0, -1] : d)); });
      T.forEach(t => { if (t.from && t.n) S.label('t' + t.i + '_' + t.k, t.n, t.q, around(dir(O, t.q))); });
      const ods = [re, ...g.seg.flatMap(s => s.a === g.O ? [Nm[s.b]] : s.b === g.O ? [Nm[s.a]] : [])].filter(Boolean).map(q => dir(O, q)).map(d => [d[0] / Math.hypot(...d), d[1] / Math.hypot(...d)]); let os = ods.reduce((a, d) => [a[0] - d[0], a[1] - d[1]], [0, 0]); if (Math.hypot(...os) < .1) os = ods[0] ? [-ods[0][1], ods[0][0]] : [-.7, .7];
      S.label('O', (g.O || '') + (g.co ? co(O) : ''), O, around(os));
      if (re && g.sl) S.label('r', val(g.rl, r), midp(O, re), beside(dir(O, re), -1));
      g.seg.forEach((s, i) => { if (s.s && Nm[s.a] && Nm[s.b] && s.a !== s.b) { const a = Nm[s.a], b = Nm[s.b], m = midp(a, b), d = dir(a, b), o = Pq(m), c = Pq(O); S.label('s' + i, val(s.tx, Math.hypot(b[0] - a[0], b[1] - a[1])), m, beside(d, (-d[1] * (o[0] - c[0]) + d[0] * (o[1] - c[1])) >= 0 ? 1 : -1)); } });
      T.forEach(t => { const md = t.p.tm || 'n'; if (md === '0') return; const L = String(t.p.l || '').split(','), tx = md === 'e' ? lineEq(t.q, t.from ? [t.q[0] - h, t.q[1] - k] : [t.q[0] - h, t.q[1] - k]) : t.from && L.length > 1 ? L[t.k].trim() : t.k && t.from ? '' : t.p.l; if (!tx) return; const e = Pq(t.b), s = Pq(t.a), q = Pq(t.q), n = [t.u[0], -t.u[1]], R = f => ([p, z]) => { }; S.label('l' + t.i + '_' + t.k, tx, t.q, (w, hh) => { const out = []; [[e, 1], [s, 1]].filter(z => !(t.from && z[0] === s)).forEach(([p]) => { const d = [p[0] - q[0], p[1] - q[1]]; [.86, .6, 1].forEach(f => [1, -1].forEach(sg => { const g2 = 6 + Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * hh / 2; out.push([d[0] * f + n[0] * g2 * sg, d[1] * f + n[1] * g2 * sg]); })); const l = Math.hypot(...d), v = [d[0] / l, d[1] / l]; const g3 = 6 + Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * hh / 2; out.push([d[0] + v[0] * g3, d[1] + v[1] * g3]); }); return out; }, c2); });
      if (g.eq.m !== '0') { const tx = g.eq.m === '3' ? g.eq.tx : circEq(h, k, r, g.eq.m === '2'); S.label('eq', tx, O, (w, hh) => ax ? [[rp * .75 + w / 2, -rp - hh * .7], [-rp * .75 - w / 2, -rp - hh * .7], [rp * .75 + w / 2, rp + hh * .7], [-rp * .75 - w / 2, rp + hh * .7], [rp + 10 + w / 2, -rp * .6], [0, rp + 34]] : [[0, rp + 8 + hh / 2], [0, -rp - 8 - hh / 2], [0, rp + 26 + hh / 2], [0, -rp - 26 - hh / 2], [rp + 14 + w / 2, 0], [0, rp + 60]], c1); }
      return { S, K, ax, drag, bad, grid: g.grid, at: { O } };
    },
    dragPt(g, p, x, y) { const dx = x - num(g.h, 0), dy = y - num(g.k, 0); p.a = Math.round((Math.atan2(dy, dx) / D + 360) % 360) % 360; if (p.m !== 'on') { const d = Math.hypot(dx, dy), r = num(g.r, 1); p.d = p.m === 'out' ? Math.max(r * 1.05, R2(d)) : Math.min(r * .95, R2(d)); } }
  };

  /* ---------- ส่วนที่แก้ละเอียด (fx) ---------- */
  const split = l => { const i = l.indexOf('|'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; };
  const nopt = o => String(o).split(/\s+/).filter(x => x && !/^gk=/.test(x)).sort().join(' '), cleanO = o => String(o).split(/\s+/).filter(x => x && !/^gk=/.test(x)).join(' ');
  const same = (a, b) => { const N = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g, x = a.match(N) || [], y = b.match(N) || []; return x.length === y.length && a.replace(N, '#').replace(/\s+/g, '') === b.replace(N, '#').replace(/\s+/g, '') && x.every((v, i) => Math.abs(v - y[i]) < .0021); };
  let SD = null; const styD = k => { if (!SD) { SD = {}; const d = document.createElement('div'); d.innerHTML = libStyleHTML({}); $$('[data-k]', d).forEach(e => SD[e.dataset.k] = e.value); } return SD[k]; };
  const rawP = k => { const d = LIB.wbfree.p.find(q => q[0] === k); return d ? String(d[2]) : String(styD(k) ?? ''); }, FRK = ['src', 'x0', 'x1', 'y0', 'y1', 'sx', 'sy'];
  const fxN = f => !f ? 0 : Object.keys(f.ov || {}).length + Object.keys(f.hide || {}).length + (f.ex || []).length + Object.keys(f.p || {}).length;
  function exBox(l, K, fs) { const [m] = split(l), k = m.split(':')[0].trim(), v = m.slice(m.indexOf(':') + 1), Q = [...v.matchAll(/\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/g)].map(q => [+q[1], +q[2]]); if (!Q.length || k === 'f') return null; let b = [Math.min(...Q.map(q => q[0])), Math.min(...Q.map(q => q[1])), Math.max(...Q.map(q => q[0])), Math.max(...Q.map(q => q[1]))], x = 3 / K, y = 3 / K; const rest = v.replace(/^(\s*\([^)]*\))+/, '').trim(), n = rest.split(/\s+/).map(Number);
    if (k === 'circle') x = y = n[0] || 0; else if (k === 'arc' || k === 'ellipse') { x = n[0] || 0; y = n[1] || x; } else if ((k === 'text' || k === 'pt') && rest) { const t = figTexBox(rest, fs); x = t.w / K * (k === 'pt' ? 1.4 : .55); y = fs / K; } return [b[0] - x, b[1] - y, b[2] + x, b[3] + y]; }
  function applyFx(L, fx) { // L = บรรทัดที่แอปสร้าง → ข้อความ src สุดท้าย
    const out = l => `${l.body} | ${l.o} gk=${l.key}`.replace('|  ', '| '); if (!fx) return L.map(out); const has = {}; L.forEach(l => has[l.key] = 1); ['ov', 'hide'].forEach(q => Object.keys(fx[q] || {}).forEach(k => { if (!has[k]) delete fx[q][k]; }));
    let A = L.filter(l => !(fx.hide || {})[l.key]).map(l => { const v = (fx.ov || {})[l.key]; if (!v) return { k: l.key, t: out(l) }; return { k: l.key, t: out({ key: l.key, body: v.b !== undefined && same(v.b0, l.body) ? v.b : l.body, o: v.o !== undefined && v.o0 === nopt(l.o) ? v.o : l.o }) }; });
    const X = (fx.ex || []).map((t, i) => ({ k: '+' + i, t })); if (!fx.ord) return A.map(x => x.t).concat(X.map(x => x.t)); let pv = -1; A.forEach(x => { const i = fx.ord.indexOf(x.k); x.i = i >= 0 ? (pv = i) : pv + .5; }); X.forEach(x => { const i = fx.ord.indexOf(x.k); x.i = i >= 0 ? i : 1e6; });
    return (fx.z ? ['# !z'] : []).concat(A.concat(X).map((x, j) => [x, j]).sort((a, b) => a[0].i - b[0].i || a[1] - b[1]).map(x => x[0].t)); }
  // เทียบ p ที่ได้จากตัวแก้ละเอียดกับที่แอปสร้าง → เขียนส่วนต่างลง g.fx และ g.off
  function capture(g, p) {
    g = JSON.parse(JSON.stringify(g)); const old = g.fx; const B0 = build(g); if (B0.err) return g; const B = B0, K = B.G.K, raw = {}, seen = {}, LBR = window.__wbLB || {}, pinX = (m, o, i) => { const q = LBR[i], t = /^text\s*:\s*\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)\s*(.*)$/.exec(m); if (!t || !q || /(^|\s)pin(\s|$)/.test(o)) return [m, o]; const x = +p.x0 + (q.x - 14) / +p.sx, y = +p.y1 - (q.y - (p.ax === 'yes' ? 26 : 14)) / +(p.sy || p.sx); return isFinite(x + y) ? [`text: (${+x.toFixed(4)},${+y.toFixed(4)}) ${t[1]}`, (o + ' pin').trim()] : [m, o]; }, fx = { ov: {}, hide: {}, ex: [], ord: [], p: {} }; B.raw.forEach(l => raw[l.key] = l);
    String(p.src).split('\n').map(l => l.trim()).forEach((l, li) => { if (!l) return; if (l.startsWith('#')) { if (/^#\s*!z\s*$/.test(l)) fx.z = true; return; } let [m, o] = split(l); const k = (/(?:^|\s)gk=(\S+)/.exec(o) || [])[1], R = k && raw[k]; if (!R || seen[k]) { fx.ord.push('+' + fx.ex.length); [m, o] = pinX(m, o, li); fx.ex.push(cleanO(o) ? `${m} | ${cleanO(o)}` : m); return; } seen[k] = 1; fx.ord.push(k); const v = {};
      if (nopt(o) !== nopt(R.o)) { v.o0 = nopt(R.o); v.o = cleanO(o); }
      if (k[0] === 'L') { const q = /^text\s*:\s*\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)\s*(.*)$/.exec(m), L = B.G.S.L.find(x => 'L' + x.key === k); if (q && L) { const x = q[1] * K, y = -q[2] * K; if (Math.hypot(x - L.x, y - L.y) > .6) (g.off = g.off || {})[L.key] = [Math.round(x - L.ref[0]), Math.round(y - L.ref[1])]; if (q[3].trim() !== L.t0.trim()) { v.t0 = L.t0; v.t = q[3].trim(); } } else if (!same(m, R.body)) { v.b0 = R.body; v.b = m; } }
      else if (!same(m, R.body)) { v.b0 = R.body; v.b = m; } if (Object.keys(v).length) fx.ov[k] = v; });
    B.raw.forEach(l => { if (!seen[l.key]) fx.hide[l.key] = 1; }); const ro = B.raw.filter(l => seen[l.key]).map(l => l.key).concat(fx.ex.map((_, i) => '+' + i)); if (!fx.z && ro.join() === fx.ord.join()) delete fx.ord;
    Object.keys(p).forEach(k => { if (FRK.includes(k)) return; const a = B.p0[k] !== undefined ? B.p0[k] : rawP(k), b = String(p[k]); if (a !== b) fx.p[k] = [a, b]; });
    const f = ['x0', 'y0', 'x1', 'y1'].map(k => +p[k]); if (f.every(isFinite) && f.some((v, i) => Math.abs(v - B.fr[i]) > .02)) fx.fr = f; else if (old && old.fr) fx.fr = old.fr;
    if (fxN(fx) || fx.ord || fx.fr) g.fx = fx; else delete g.fx; return g;
  }
  // ลบแถวที่ i ของรายการ → เลื่อนรหัสของป้ายและส่วนที่แก้ให้ตรงแถว
  function shiftKeys(g, list, i) { const Ls = { pts: 'ptlde', seg: 's', ang: 'g', sec: 'c' }[list] || '', rk = k => { const m = /^(L?)([a-zA-Z])(\d+)(.*)$/.exec(k); if (!m || !Ls.includes(m[2])) return k; const n = +m[3]; return n === i ? null : m[1] + m[2] + (n > i ? n - 1 : n) + m[4]; }, mp = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [rk(k), v]).filter(x => x[0] !== null && x[0] !== 'null'));
    g.off = mp(g.off); if (g.fx) { g.fx.ov = mp(g.fx.ov); g.fx.hide = mp(g.fx.hide); if (g.fx.ord) g.fx.ord = g.fx.ord.map(rk).filter(Boolean); } }

  // gb → { p (ค่าของ wbfree), info สำหรับหน้าสร้างรูป } · fr = ตรึงกรอบระหว่างลาก
  function build(g, fr) {
    const G = SHAPE[g.t].geo(g); if (G.err) return { err: G.err }; const { S, K, ax } = G, fx = g.fx;
    ((fx && fx.ex) || []).forEach(l => { const m = split(l)[0], t = m.split(':')[0], e = exBox(l, K, S.fs); if (!e) return; if (t === 'text' || t === 'pt') { S.boxes.push([e[0] * K, -e[3] * K, e[2] * K, -e[1] * K]); return; } const Q = [...m.matchAll(/\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/g)].map(q => [q[1] * K, -q[2] * K]); if (t === 'circle') { for (let i = 0; i < 90; i++) S.obs.push([Q[0][0] + (e[2] - e[0]) / 2 * K * Math.cos(i * 4 * D), Q[0][1] + (e[3] - e[1]) / 2 * K * Math.sin(i * 4 * D)]); return; } for (let j = 0; j + 1 < Q.length; j++) for (let i = 0; i <= 60; i++) S.obs.push([Q[j][0] + (Q[j + 1][0] - Q[j][0]) * i / 60, Q[j][1] + (Q[j + 1][1] - Q[j][1]) * i / 60]); });   // ป้ายอัตโนมัติหลบสิ่งที่ครูเพิ่มเอง
    S.place(g.off || {}); const raw = (ax ? [{ key: 'axes', body: `axes: ${ax.xa} ${ax.xb} ${ax.ya} ${ax.yb}`, o: '' }] : []).concat(S.src); let b = fr || S.bb.map(v => v / K); if (!fr) { b = [b[0], -b[3], b[2], -b[1]]; if (ax) b = [Math.min(b[0], ax.xa), Math.min(b[1], ax.ya), Math.max(b[2], ax.xb + 8 / K), Math.max(b[3], ax.yb)];
      if (fx) [fx.fr, ...(fx.ex || []).map(l => exBox(l, K, S.fs))].filter(Boolean).forEach(e => { b = [Math.min(b[0], e[0]), Math.min(b[1], e[1]), Math.max(b[2], e[2]), Math.max(b[3], e[3])]; }); }
    const s = v => String(+v.toFixed(4)), p = { src: applyFx(raw, fx).join('\n'), x0: s(b[0]), x1: s(b[2]), y0: s(b[1]), y1: s(b[3]), sx: s(K), sy: s(K), ax: ax ? 'yes' : 'no', tx: ax ? String(ax.ls || ax.st) : '0', ty: ax ? String(ax.ls || ax.st) : '0', ...(ax ? { gx: String(ax.st), gy: String(ax.st) } : {}), grid: ax && G.grid !== false ? 'yes' : 'no', xl: 'X', yl: 'Y', o: ax ? 'yes' : 'no' }, p0 = Object.assign({}, p);
    if (fx && fx.p) Object.entries(fx.p).forEach(([k, [a, v]]) => { if ((p[k] !== undefined ? p[k] : rawP(k)) === a) p[k] = v; });
    return { p, p0, raw, fr: b, G, W: (b[2] - b[0]) * K + (ax ? 48 : 28) };
  }
  window.NP_FIGBUILD = { SHAPE, build, capture, circEq, lineEq, lenT };

  /* ---------- หน้าสร้างรูป ---------- */
  const E = s => esc(String(s ?? '')), lb = (t, x) => t ? `<label>${t} ${x}</label>` : x;
  const I = (k, v, l, c = '', ph = '') => lb(l, `<input type="text" class="${c}" data-g="${k}" value="${E(v)}" placeholder="${E(ph)}" autocomplete="off" autocapitalize="off" aria-label="${E(l || ph)}">`);
  const N = (k, v, l, st = 'any') => lb(l, `<input type="number" step="${st === 1 ? 'any' : st}" data-g="${k}" data-num="1" value="${E(v)}">`);
  const C = (k, v, l) => `<label><input type="checkbox" data-g="${k}"${v ? ' checked' : ''}> ${l}</label>`;
  const S = (k, v, o, l) => { const A = o.map(x => Array.isArray(x) ? x : [x, x]); if (!A.some(a => a[0] === v) && v) A.push([v, v + ' ?']); return lb(l, `<select data-g="${k}">${A.map(a => `<option value="${E(a[0])}"${a[0] === v ? ' selected' : ''}>${E(a[1])}</option>`).join('')}</select>`); };
  const STEP = (k, v, l) => lb(l, `<input type="text" inputmode="decimal" class="n1" data-g="${k}" value="${E(v)}" placeholder="อัตโนมัติ" list="gbStep" autocomplete="off" style="width:92px!important">`);
  const X = (k, i) => `<button class="tb x" data-del="${k}.${i}" title="ลบ" aria-label="ลบ">✕</button>`;
  let g = null, cur = null;
  /* อยู่ในหน้าต่าง "วาดรูป" เดิม: รูปแบบใหม่เป็นรูปหนึ่งในคลัง (LIB['gb_…']) เลือกจากหมวดหรือค้นหาได้เหมือนรูปอื่น
     SES = รูปที่กำลังทำ { id, baseW, mode:'step'|'fine', p0 } · สลับ เป็นขั้น ๆ ↔ แก้ละเอียด ในหน้าต่างเดิม ยังไม่บันทึกจนกดตกลง */
  const $f = document.createElement('div'); $f.id = 'gbF'; const gbR = document.createElement('div'); gbR.id = 'gbR';
  gbR.innerHTML = `<div id="gbP"></div><div id="gbE" aria-live="polite"></div><div class="hint">ลากป้ายหรือจุดในรูปเพื่อย้าย · ดับเบิลคลิกป้ายเพื่อคืนที่เดิม</div><div class="bt"><button class="tb" id="gbReset">คืนตำแหน่งป้ายทั้งหมด</button><button class="tb" id="gbFx0" style="display:none">ล้างส่วนที่แก้ละเอียด</button></div>`;
  $('#lbRight').prepend(gbR); const $p = $('#gbP'), dlg = $('#dLib .dlg');
  const tabs = document.createElement('div'); tabs.id = 'gbTabs'; tabs.innerHTML = '<button data-m="step">เป็นขั้น ๆ</button><button data-m="fine">แก้ละเอียด</button>'; $('#lbKinds').after(tabs);
  { const dl = document.createElement('datalist'); dl.id = 'gbStep'; dl.innerHTML = ['0.25', '0.5', '1', '2', '5', '10'].map(v => `<option value="${v}">`).join(''); document.body.appendChild(dl); }
  const scr = () => $('#lbForm');
  const path = (k, v) => { const a = k.split('.'); let o = g; for (let i = 0; i < a.length - 1; i++) o = o[a[i]]; if (v === undefined) return o[a[a.length - 1]]; o[a[a.length - 1]] = v; };
  function form() { const y = scr().scrollTop; $f.innerHTML = SHAPE[g.t].form(g); scr().scrollTop = y; }
  function show(fr) {
    const B = build(g, fr); if (B.err) { $('#gbE').textContent = B.err; return; } cur = B; $('#gbE').textContent = B.G.bad.join(' · ');
    $p.innerHTML = libSVG({ lib: { kind: 'wbfree', p: B.p } }); const sv = $('svg', $p); if (!sv) return; const ns = 'http://www.w3.org/2000/svg', ox = 14 - B.fr[0] * B.G.K, oy = (B.G.ax ? 26 : 14) + B.fr[3] * B.G.K;
    const n = fxN(g.fx); $('#gbFx0').style.display = n ? '' : 'none'; $('#gbFx0').textContent = `ล้างส่วนที่แก้ละเอียด (${n})`;
    const add = (t, a, d) => { const e = document.createElementNS(ns, t); e.setAttribute('class', 'h'); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); Object.assign(e.dataset, d); sv.appendChild(e); };
    B.G.drag.forEach((d, i) => add('circle', { cx: ox + d.c[0], cy: oy + d.c[1], r: 13 }, { pt: i })); B.G.S.L.forEach(l => add('rect', { x: ox + l.B[0] - 4, y: oy + l.B[1] - 4, width: l.w + 8, height: l.h + 8, rx: 4 }, { lb: l.key }));
  }
  let dg = null;
  $p.addEventListener('pointerdown', e => { const t = e.target.closest('.h'); if (!t || !cur) return; e.preventDefault(); const sv = $('svg', $p), m = sv.getScreenCTM(), l = t.dataset.lb !== undefined ? cur.G.S.L.find(x => x.key === t.dataset.lb) : null; dg = { l, pt: t.dataset.pt !== undefined ? cur.G.drag[+t.dataset.pt] : null, z: m.a, x: e.clientX, y: e.clientY, d0: l && [l.dx, l.dy], fr: cur.fr, K: cur.G.K, mv: false }; $p.setPointerCapture(e.pointerId); });
  $p.addEventListener('pointermove', e => { if (!dg) return; const dx = (e.clientX - dg.x) / dg.z, dy = (e.clientY - dg.y) / dg.z; if (!dg.mv && Math.hypot(dx, dy) < 2) return; dg.mv = true;
    if (dg.l) { g.off = g.off || {}; g.off[dg.l.key] = [Math.round(dg.d0[0] + dx), Math.round(dg.d0[1] + dy)]; show(dg.fr); } else if (dg.pt) { SHAPE[g.t].dragPt(g, dg.pt.p, (dg.pt.c[0] + dx) / dg.K, -(dg.pt.c[1] + dy) / dg.K); show(g.ax ? null : dg.fr); } });
  const endD = () => { if (!dg) return; const m = dg.mv, p = dg.pt; dg = null; if (m) { show(); if (p) form(); } }; $p.addEventListener('pointerup', endD); $p.addEventListener('pointercancel', endD);
  $p.addEventListener('dblclick', e => { const t = e.target.closest('[data-lb]'); if (t && g.off) { delete g.off[t.dataset.lb]; show(); } });
  $f.addEventListener('input', e => { const t = e.target, k = t.dataset.g; if (!k) return;  let v = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.num) { v = parseFloat(v); if (!isFinite(v)) return; }
    const m = /^pts\.(\d+)\.n$/.exec(k), old = k === 'O' || m ? path(k) : null; path(k, v);
    if (old !== null && old !== v) { const fix = o => ['a', 'b', 'o'].forEach(q => { if (o[q] === old && !(typeof o[q] === 'number')) o[q] = v; }); if (v) { g.seg.forEach(fix); g.ang.forEach(fix); g.sec.forEach(fix); if (g.rp === old) g.rp = v; } }
    show(); if (t.type === 'checkbox' || t.tagName === 'SELECT') form(); else g.pts && g.pts.forEach((p, i) => p._q && [$(`[data-xy="${i}"]`, $f)].forEach(q => { if (q) q.value = p._q.map(R2).join(', '); })); });
  $f.addEventListener('change', e => { if (e.target.dataset.xy) { const p = g.pts[+e.target.dataset.xy], [x, y] = e.target.value.replace(/[()]/g, '').replace(/−/g, '-').split(/[\s,]+/).filter(Boolean).map(Number), r = num(g.r, 1), dx = x - num(g.h, 0), dy = y - num(g.k, 0), d = Math.hypot(dx, dy); if (isFinite(d) && d > 0) { p.a = (Math.atan2(dy, dx) / D + 360) % 360; if (p.m !== 'on') p.d = d; else if (Math.abs(d - r) > .006) toast(`จุดนี้ไม่อยู่บนวงกลม (ห่างศูนย์กลาง ${R2(d)}) จึงเลื่อนไปบนวงในทิศเดียวกัน`, 4000); } show(); form(); return; } const k = e.target.dataset.g || ''; if (k === 'O' || /\.(n|tn)$/.test(k)) form(); });
  $f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.add) { const m = SHAPE[g.t].add(g, b.dataset.add); if (m) toast(m); } else if (b.dataset.del) { const [k, i] = b.dataset.del.split('.'); g[k].splice(+i, 1); shiftKeys(g, k, +i); }
    else if (b.dataset.pre !== undefined) { const c = { col: g.col, c2: g.c2, u: g.u, gs: g.gs, ls: g.ls }; if (g.fx) c.fx = g.fx; g = Object.assign(SHAPE[g.t].init(), c, JSON.parse(JSON.stringify(SHAPE[g.t].presets[+b.dataset.pre][1]))); } else return; form(); show(); });
  // ฟอร์มนี้อยู่ใน #lbForm ซึ่งมีตัวฟังของคลังรูปอยู่ → ไม่ให้เหตุการณ์หลุดออกไป
  ['input', 'change', 'click'].forEach(t => $f.addEventListener(t, e => e.stopPropagation()));
  let SES = null, FRESH = false, SW = false; const GK = {};
  Object.entries(SHAPE).forEach(([t, v]) => { const k = 'gb_' + t; GK[k] = t; LIB[k] = { name: v.name, p: [], gen: () => { const q = v.init(); Object.assign(q, v.thumb || {}); return wbGen(Object.assign(Object.fromEntries(LIB.wbfree.p.map(x => [x[0], x[2]])), build(q).p)); } }; });
  // วางในหมวดเดิม: แทนวงกลมแบบเก่าในเมนู (แบบเก่ายังเปิดและแก้ในไฟล์เดิมได้)
  { const put = (n, k, at) => { const c = LIBCAT.find(x => x[1] && x[0].startsWith(n)); if (c && !c[1].includes(k)) c[1].splice(at, 0, k); }; LIBCAT.forEach(c => { if (c[1]) { const i = c[1].indexOf('circ'); if (i >= 0) c[1][i] = 'gb_circ'; } }); put('★', 'gb_circ', 0); put('เรขาคณิตวิเคราะห์', 'gb_circ', 1); const i = LIBCAT.findIndex(c => c[0] === '— ม.ต้น —'); if (i >= 0) LIBCAT.splice(i + 1, 0, ['วงกลม', ['gb_circ']]); }
  { LIB.circ.name = 'แบบเดิม (คอร์ด เส้นสัมผัส เซกเตอร์)'; const o = Object.assign({}, LIB); Object.keys(o).forEach(k => delete LIB[k]); Object.keys(GK).forEach(k => LIB[k] = o[k]); Object.assign(LIB, o); }   // ค้นหาแล้วขึ้นรูปแบบใหม่ก่อน
  const setTabs = () => { tabs.classList.toggle('on', !!SES); $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(!!SES && b.dataset.m === SES.mode))); };
  const _lf = libForm; libForm = function (vals) {
    if (GK[libKind]) { const t = GK[libKind]; if (!SES || SES.t !== t) { SES = { t, id: libTarget, baseW: 0 }; g = SHAPE[t].init(); } SES.mode = 'step'; _lf.call(this, null); $('#lbForm').replaceChildren($f); $('#lbCmap').innerHTML = ''; dlg.classList.add('gbst'); dlg.classList.toggle('wbx', !!SES.id); form(); show(); scr().scrollTop = 0; setTabs(); return; }
    if (!SW) SES = null; dlg.classList.remove('gbst'); const q = _lf.apply(this, arguments); if (SES) dlg.classList.add('wbx'); setTabs(); return q; };
  const _lpv = libPrev; libPrev = function () { if (SES && SES.mode === 'step') return; return _lpv.apply(this, arguments); };
  function go(m) { if (!SES || SES.mode === m) return; const a = document.activeElement; if (a && a.blur) a.blur();
    if (m === 'fine') { const B = build(g); if (B.err) { toast(B.err); return; } SES.mode = 'fine'; libKind = 'wbfree'; SW = true; try { libForm(B.p); } finally { SW = false; } SES.p0 = JSON.stringify(libRead().p); requestAnimationFrame(() => libPrev()); }
    else { sync(); libKind = 'gb_' + SES.t; libForm(null); } }
  function sync() { if (!SES || SES.mode !== 'fine') return; const p = libRead().p; if (JSON.stringify(p) !== SES.p0) { g = capture(g, p); SES.p0 = JSON.stringify(p); } }   // ไม่ได้แก้ = ไม่แตะค่าเดิม
  tabs.onclick = e => { const b = e.target.closest('[data-m]'); if (b) go(b.dataset.m); };
  $('#gbReset').onclick = () => { g.off = {}; show(); }; $('#gbFx0').onclick = () => { delete g.fx; show(); };
  function done() { const a = document.activeElement; if (a && a.blur) a.blur(); const S0 = SES; let p; if (S0.mode === 'fine') { sync(); p = libRead().p; } else { const B = build(g); if (B.err) { toast(B.err); return; } p = B.p; } g.pts && g.pts.forEach(q => delete q._q); const lib = { kind: 'wbfree', p, gb: g }, sv = libSVG({ lib }), W = +(/viewBox="0 0 ([\d.]+)/.exec(sv) || [0, 300])[1], w = Math.max(15, Math.min(100, Math.round(S0.baseW ? W * S0.baseW : W / 658 * 100)));
    SES = null; closeDlg('#dLib'); if (S0.id) { const b = byId(S0.id); if (!b) return; b.lib = lib; b.w = w; b.svg = sv; rerender(S0.id); changed(true); } else { const b = newBlock('figure', { lib, w }); b.svg = sv; insertBlocks([b]); toast('ลากรูปไปวางตรงไหนก็ได้ · ดับเบิลคลิกเพื่อแก้', 4000); } }
  { const ok = $('#lbOk'), _k = ok.onclick; ok.onclick = function () { return SES ? done() : _k.apply(this, arguments); }; const ca = $('#lbCancel'), _c = ca.onclick; ca.onclick = function () { SES = null; if (libTarget === '@fl') FL = null; return _c.apply(this, arguments); }; }
  let saving = Promise.resolve();
  const _ol = openLibrary; openLibrary = function (id) { const b = id && byId(id), G = b && b.lib && b.lib.gb; SES = null; if (!G || !SHAPE[G.t]) return _ol.apply(this, arguments);
    g = JSON.parse(JSON.stringify(G)); const o = /viewBox="0 0 ([\d.]+)/.exec(libSVG(b)); SES = { t: G.t, id, baseW: o ? (b.w || 60) / +o[1] : 0 }; const real = b.lib; b.lib = { kind: 'gb_' + G.t, p: {} }; try { return _ol.apply(this, arguments); } finally { b.lib = real; } };
  window.openFigBuild = (id, t) => { if (id) return openLibrary(id); libKind = 'gb_' + (t || 'circ'); openLibrary(null); };

  /* ===================== วางรูปอิสระ ===================== */
  // 1) ล้อมซ้าย/ขวา ของรูปวาด (เอกสารทั่วไป — โหมดโพสต์มีของตัวเองแล้ว)
  const isPost = () => !!(doc && doc.settings && doc.settings.post);
  const _fb = fillBlock; fillBlock = function (el, b) { _fb.apply(this, arguments);
    if (b.t === 'figure' && !isPost()) { const w = b.wrap === 'l' || b.wrap === 'r'; el.classList.toggle('fl-l', b.wrap === 'l'); el.classList.toggle('fl-r', b.wrap === 'r'); if (w) el.style.setProperty('--fw', (b.w || 40) + '%'); }
    $$(':scope > .flsvg', el).forEach(x => x.remove()); (b.fl || []).forEach(f => { if (!f.orig || f.orig.t !== 'figure') return; const im = $(`:scope > img.flimg[data-fid="${f.fid}"]`, el); if (!im) return; let sv = ''; try { sv = f.orig.lib ? libSVG(f.orig) : f.orig.svg; } catch (e) { } if (!sv) return;
      const d = document.createElement('div'); d.className = 'flsvg'; d.innerHTML = sv; im.classList.add('vec'); const sy = () => { d.style.left = im.style.left; d.style.top = im.style.top; d.style.width = im.style.width; }; sy(); new MutationObserver(sy).observe(im, { attributes: true, attributeFilter: ['style'] }); im.after(d); }); };
  const _tb = toolButtons; toolButtons = function (b) { const r = _tb.apply(this, arguments); return b.t !== 'figure' ? r : r.replace('<button data-act="fedit"', `<button data-act="fgl" title="ชิดซ้าย ข้อความอยู่ข้างรูป">◧</button><button data-act="fgr" title="ชิดขวา ข้อความอยู่ข้างรูป">◨</button><button data-act="fgf" title="วางอิสระ (หรือลากรูปได้เลย)">✥</button><button data-act="fedit"`); };
  const _ba = blockAction; blockAction = function (act, id) { if (!/^fg[lrf]$/.test(act)) return _ba.apply(this, arguments); const b = byId(id); if (!b) return; if (act === 'fgf') { flFromBlock(id); return; } const v = act[2]; if (b.wrap === v) { delete b.wrap; if (b.w0) { b.w = b.w0; delete b.w0; } } else { if (!b.wrap && (b.w || 60) > 50) { b.w0 = b.w || 60; b.w = 40; } b.wrap = v; } rerender(id); changed(true); schedulePaginate(); refreshInspector(); };

  // 2) ลากรูปวาดออกจากที่เดิมได้ทันที (นิ้ว: แตะเลือกรูปก่อน แล้วจึงลาก เพื่อไม่ให้ชนกับการเลื่อนหน้า)
  let fd = null; const stopD = () => { if (fd && fd.gh) fd.gh.remove(); fd = null; };
  addEventListener('pointerdown', e => { const s = e.button === 0 && e.target.closest && e.target.closest('#flow .blk[data-t="figure"] .b-figure svg'); if (!s) return; const blk = s.closest('.blk'); if (e.pointerType === 'touch' && curId !== blk.dataset.id) return; const r = s.getBoundingClientRect(); fd = { id: blk.dataset.id, s, r, x: e.clientX, y: e.clientY, pid: e.pointerId }; }, true);
  addEventListener('pointermove', e => { if (!fd || e.pointerId !== fd.pid) return; const dx = e.clientX - fd.x, dy = e.clientY - fd.y; if (!fd.gh) { if (Math.hypot(dx, dy) < 10) return; const c = fd.gh = document.createElement('div'); c.className = 'fgghost'; c.style.width = fd.r.width + 'px'; const k = fd.s.cloneNode(true); k.style.cssText = 'width:100%;height:auto;display:block'; c.appendChild(k); document.body.appendChild(c); getSelection().removeAllRanges(); }
    e.preventDefault(); fd.gh.style.left = fd.r.left + dx + 'px'; fd.gh.style.top = fd.r.top + dy + 'px'; const sc = $('#scroller'), cr = sc.getBoundingClientRect(); if (e.clientY > cr.bottom - 30) sc.scrollTop += 14; else if (e.clientY < cr.top + 30) sc.scrollTop -= 14; }, { capture: true, passive: false });
  addEventListener('touchmove', e => { if (fd) e.preventDefault(); }, { capture: true, passive: false });
  addEventListener('pointerup', async e => { if (!fd) return; const d = fd, dx = e.clientX - d.x, dy = e.clientY - d.y, go = !!d.gh; stopD(); if (!go) return; const sup = q => { q.stopPropagation(); q.preventDefault(); }; addEventListener('click', sup, { capture: true, once: true }); setTimeout(() => removeEventListener('click', sup, true), 60); await drop(d.id, d.r.left + dx, d.r.top + dy); }, true);
  addEventListener('pointercancel', stopD, true); addEventListener('keydown', e => { if (fd && e.key === 'Escape') { e.stopPropagation(); stopD(); } }, true);
  async function drop(id, cx, cy) {
    const b = byId(id), el = $(`.blk[data-id="${id}"]`), sv = el && $('svg', el); if (!b || !sv) return; if (doc.blocks.length < 2) { const nb = newBlock('para', { html: '' }); doc.blocks.push(nb); }
    const src = await flSrcOf(b, sv); if (!src) return; const fl = $('#flow'), fr = fl.getBoundingClientRect(), z = fr.width / fl.offsetWidth || 1, w = Math.round(sv.getBoundingClientRect().width / z), X0 = (cx - fr.left) / z, Y0 = (cy - fr.top) / z;
    const orig = JSON.parse(JSON.stringify(b)); delete orig.id; const f = { fid: flId(), src, x: 0, y: 0, w, orig }; pgSelect(null); doc.blocks.splice(idx(id), 1); curId = null; renderAll(); paginate();
    const top = e => { let y = 0; for (let n = e; n && n !== fl; n = n.offsetParent) y += n.offsetTop; return y; }, lf = e => { let x = 0; for (let n = e; n && n !== fl; n = n.offsetParent) x += n.offsetLeft; return x; }; let at = null; for (const e of $$('#flow > .blk')) { if (top(e) <= Y0) at = e; else break; } at = at || $('#flow > .blk');
    f.x = Math.round(X0 - lf(at)); f.y = Math.round(Y0 - top(at)); const a = byId(at.dataset.id); a.fl = (a.fl || []).concat(f); rerender(a.id); changed(true); schedulePaginate(); refreshInspector(); setTimeout(() => { const n = $(`#flow img.flimg[data-fid="${f.fid}"]`); if (n) pgSelect(n); }, 60); toast(`วางอิสระแล้ว · ${typeof IS_MAC !== 'undefined' && IS_MAC ? '⌘' : 'Ctrl+'}Z เพื่อย้อนกลับ`);
  }
  // 3) แก้รูปลอยได้โดยไม่ต้องใส่กลับในบรรทัด: ใช้บล็อกสมมติ '@fl'
  let FL = null; const _by = byId; byId = function (id) { return id === '@fl' ? (FL && FL.b) : _by.apply(this, arguments); };
  const _rr = rerender; rerender = function (id) { if (id !== '@fl') return _rr.apply(this, arguments); const q = FL; FL = null; if (q) saving = save(q); };
  async function save(q) { const F = flFind(q.fid); if (!F) return; const o = JSON.parse(JSON.stringify(q.b)); delete o.id; if (o.lib) o.svg = libSVG(o); const old = F.f.orig, box = document.createElement('div'), nw = s => { const m = /viewBox="0 0 ([\d.]+)/.exec(s || ''); return m ? +m[1] : 0; }, a = nw(old.lib ? libSVG(old) : old.svg), c = nw(o.svg); if (a && c) F.f.w = Math.max(40, Math.round(F.f.w * c / a));
    box.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;width:${F.f.w}px`; box.innerHTML = o.svg; document.body.appendChild(box); const v = $('svg', box); v.style.width = '100%'; v.style.height = 'auto'; const src = await flSrcOf(o, v); box.remove(); if (src) F.f.src = src; F.f.orig = o; _rr(F.b.id); changed(true); schedulePaginate(); setTimeout(() => { const n = $(`#flow img.flimg[data-fid="${q.fid}"]`); if (n) pgSelect(n); }, 60); }
  function editFl(fid) { const F = flFind(fid); if (!F || !F.f.orig || F.f.orig.t !== 'figure') return false; pgSelect(null); FL = { fid, b: Object.assign(JSON.parse(JSON.stringify(F.f.orig)), { id: '@fl' }) }; if (FL.b.lib) openLibrary('@fl'); else openFigure('@fl'); return true; }
  addEventListener('dblclick', e => { const im = e.target.closest && e.target.closest('#flow img.flimg'); if (im && editFl(im.dataset.fid)) { e.preventDefault(); e.stopPropagation(); } }, true);
  const _bar = flBar; flBar = function () { _bar.apply(this, arguments); const F = PG.T && flFind(PG.T.fid); if (F && F.f.orig && F.f.orig.t === 'figure') { const b = document.createElement('button'); b.dataset.a = 'fledit'; b.textContent = '✎ แก้รูป'; const p = $('#ibar .sep'); p ? p.after(b) : $('#ibar').prepend(b); } };
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ibar [data-a="fledit"]'); if (b && PG.T) { e.stopImmediatePropagation(); editFl(PG.T.fid); } }, true);
})();
