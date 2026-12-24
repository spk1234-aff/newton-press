'use strict';
/* ===================== ตัวแก้รูปแบบวัตถุ (ระยะที่ 1 · 24 ธ.ค. 2569) =====================
   ใช้กับรูปที่วาดด้วยคำสั่ง (WB_LIB) · 1 บรรทัดคำสั่ง = 1 วัตถุ · คลิกเลือกบนรูป ลากย้าย ลากมุม/ขอบย่อขยาย ลากจุดบนหมุน
   - ตอนเปิด: poly ที่เป็นวงกลม วงรี กล่องมุมมน และหัวลูกศร ถูกจับเป็นวัตถุจริง "ในหน่วยความจำ" (normalize)
     คำสั่งเดิมในช่อง src ไม่ถูกแตะจนกว่าจะแก้จริง → เปิดดูแล้วปิดหรือกดตกลงโดยไม่แก้ ไฟล์ไม่เปลี่ยน
   - เรขาคณิตทุกอย่างคิดบนพิกัดจอ (px ของ SVG) แล้วแปลงกลับเป็นหน่วยของรูป จึงหมุนถูกแม้ sx ≠ sy
   - บรรทัดที่ไม่ได้แก้คงข้อความเดิมทุกตัวอักษร (o._raw) */
(function () {
  const st = document.createElement('style');
  st.textContent = `
#dLib .dlg.wbed{width:min(1280px,96vw)!important;max-width:96vw}
.wbed.wbx #lbCats,.wbed.wbx #lbKinds,.wbed.wbx #lbTitle{display:none!important}
.wbed #lbRight{order:1;flex:1 1 0!important;position:static!important}.wbed #lbForm.wbmode{order:2;flex:0 0 330px!important;width:330px;max-height:68vh}
.wbed #lbPrev{display:block;position:relative;height:56vh;padding:0;overflow:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:#f4f2ef}
.wbed #lbPrev .wbpad{display:flex;min-width:100%;min-height:100%;width:max-content;box-sizing:border-box;padding:34px 24px 24px}
.wbed #lbPrev svg{display:block;margin:auto;max-width:none!important;background:#fff;overflow:visible;flex:none}
.wbed .actions{position:sticky;bottom:-16px;background:#fff;padding:8px 0 10px;margin-bottom:-6px;z-index:4}
#wbBar{display:none}.wbed #wbBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px;position:relative}
#wbBar button{font:inherit;font-size:15px;height:36px;min-width:36px;padding:0 9px;border:1px solid #e3d6c9;border-radius:9px;background:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
#wbBar button:hover{background:#fdeee0}#wbBar button.on{background:#d9682b;border-color:#d9682b;color:#fff}#wbBar button:disabled{opacity:.35;cursor:default}
#wbBar button svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#wbBar .sp{flex:1}
#wbBar .wbadd{display:none;position:absolute;left:0;top:42px;z-index:5;grid-template-columns:repeat(4,minmax(96px,auto));gap:6px;padding:8px;border:1px solid #e3d6c9;border-radius:12px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.18)}#wbBar .wbadd.open{display:grid}
@media(max-width:860px){.wbed #lbForm.wbmode{flex-basis:270px!important;width:270px}}
.wbe{font-size:16px}.wbe .wbtop{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px}
.wbr{border:1px solid #e6dcd2;border-radius:10px;margin:0 0 6px;background:#fff}.wbr.on{border-color:#d9682b;box-shadow:0 0 0 2px #f7d9c2}
.wbr .wh{display:flex;align-items:center;gap:6px;padding:6px 8px;cursor:pointer}.wbr .wh b{min-width:92px;color:#7a3608}.wbr .wh .sum{flex:1;color:#666;font-size:14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.wbr .wh button{border:1px solid #e3d6c9;background:#fff;border-radius:6px;width:30px;height:28px;cursor:pointer;font-size:14px}
.wbr .wf{display:none;padding:4px 10px 10px;border-top:1px dashed #eee}.wbr.on .wf{display:block}
.wbr .fr{display:flex;align-items:center;gap:6px;margin:5px 0;flex-wrap:wrap}.wbr .fr>label{min-width:84px;color:#555;font-size:15px}
.wbr input[type=number]{width:74px;font:inherit;font-size:16px;padding:3px 5px}.wbr input[type=text]{flex:1;min-width:140px;font:inherit;font-size:16px;padding:4px 7px}
.wbr .sw{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #bbb;cursor:pointer;padding:0}.wbr .sw.on{box-shadow:0 0 0 3px #d9682b}.wbr .sw.none{background:repeating-linear-gradient(45deg,#fff 0 4px,#ddd 4px 8px)}
.wbr .pt{display:inline-flex;align-items:center;gap:3px;background:#faf6f1;border-radius:7px;padding:2px 5px}.wbr .pt small{color:#999}
.wbe details.wbframe{margin-top:10px;border-top:1px solid #eee;padding-top:6px}.wbe details.wbframe summary{cursor:pointer;font-weight:700;color:#7a3608}
.wbe .wbcode{width:100%;min-height:200px;font-size:15px;font-family:ui-monospace,Menlo,monospace}

.wbr.p.on{border:0;box-shadow:none;border-radius:0;margin:0 0 10px;background:none}.wbr.p .wf{display:block;padding:0;border:0}.wbr.p .fr>label{min-width:78px}.wbr.p .sw{width:22px;height:22px}.wbr.p .fr{gap:4px}.wbr.p input[type=color]{width:28px!important;height:26px!important}.wbr.p h4{margin:0 0 4px;font-size:16px;color:#7a3608}
.wbq{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 8px;align-items:center;margin:0 0 10px}.wbq label{font-size:14.5px;color:#6b6158;white-space:nowrap}
.wbq input{font:inherit;font-size:16.5px;padding:5px 8px;min-width:0;width:100%;box-sizing:border-box}.wbq .qh{grid-column:1/-1;font-weight:700;color:#7a3608;font-size:14.5px;margin-top:4px}
.wbq-t{font-weight:700;color:#7a3608;margin:0 0 6px}.wbq-t small{font-weight:400;color:#8a8078}
.wbe details.wbadv{border-top:1px solid #eee;padding-top:6px;margin-top:4px}.wbe details.wbadv>summary{cursor:pointer;font-weight:700;color:#7a3608;margin-bottom:6px}
.wbe details.wbadv[open]{padding-bottom:4px}.wbhint{font-size:14px;color:#8a6d55;margin:2px 0 8px}
.wbtex{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 8px}.wbtex button{font:inherit;font-size:15px;min-width:34px;height:30px;padding:0 7px;border:1px solid #e3d6c9;border-radius:7px;background:#fff;cursor:pointer}.wbtex button:hover{background:#fdeee0}
.wbr.ov{border-color:#e39a3c}.wbr .ovt{flex:0 0 auto;font-size:13px;color:#b45f06;background:#fff3e0;border-radius:6px;padding:1px 6px}`;
  document.head.appendChild(st);

  const COLS = [['or', '#c8611a', 'ส้ม'], ['nv', '#2c4a7a', 'น้ำเงิน'], ['rd', '#a33424', 'แดง'], ['lo', '#e3a03c', 'ส้มอ่อน'], ['gn', '#2e7d32', 'เขียว'], ['pu', '#7b3f8c', 'ม่วง'], ['gr', '#8f8f8f', 'เทา'], ['bk', '#262626', 'ดำ']];
  const FILLS = [['', '', 'ไม่ระบาย'], ['pk', '#f8e4df', 'ชมพู'], ['lr', '#fbeeeb', 'ชมพูอ่อน'], ['bl', '#e6ebf5', 'ฟ้า'], ['cr', '#fdf0e3', 'ครีม'], ['wh', '#ffffff', 'ขาว'], ['#dcedc8', '#dcedc8', 'เขียวอ่อน'], ['#fbe3cc', '#fbe3cc', 'ส้มอ่อน']];
  const T = { // ชนิด: ชื่อไทย, จำนวนจุด (n=หลายจุด), ช่องเพิ่มเติม
    pt: ['จุด', 1, ['text:ชื่อจุด', 'c', 'pos', 'open', 'r:ขนาดจุด']], text: ['ข้อความ', 1, ['text:ข้อความ', 'c', 'size', 'bold', 'anchor']],
    seg: ['เส้นต่อจุด', 'n', ['c', 'w', 'dash', 'arrow', 'hs']], line: ['เส้นตรงยาว', 2, ['c', 'w', 'dash', 'from', 'to']],
    rect: ['กล่องสี่เหลี่ยม', 2, ['text:ข้อความในกล่อง', 'c', 'fill', 'w', 'r:มุมมน', 'dash', 'shadow']], poly: ['รูปหลายเหลี่ยม', 'n', ['c', 'fill', 'w', 'dash']],
    circle: ['วงกลม', 1, ['rad', 'c', 'fill', 'w', 'dash']], arc: ['ส่วนโค้ง', 1, ['arc', 'c', 'fill', 'w', 'dash']],
    ellipse: ['วงรี', 1, ['ell', 'c', 'fill', 'w', 'dash']],
    curve: ['เส้นโค้ง', 3, ['c', 'w', 'dash']], smooth: ['เส้นโค้งผ่านจุด', 'n', ['c', 'w', 'dash']],
    node: ['วงกลมมีชื่อ', 1, ['text:ชื่อ', 'c', 'fill', 'r:ขนาด']], person: ['รูปคน', 1, ['c', 'size']],
    f: ['กราฟฟังก์ชัน', 0, ['expr', 'c', 'w', 'dash']], axes: ['ช่วงแกน x–y', 0, ['axes']], tree: ['แผนภาพต้นไม้', 0, ['tree']], '#': ['หัวข้อ (ป้ายกำกับ)', 0, ['note']]
  };
  const ADD = ['text', 'pt', 'seg', 'line', 'rect', 'circle', 'ellipse', 'arc', 'poly', 'curve', 'smooth', 'node', 'person', 'f', 'tree', 'axes'];
  const NUMRE = /\(\s*(-?\d*\.?\d+(?:\/\d+)?)\s*,\s*(-?\d*\.?\d+(?:\/\d+)?)\s*\)/;
  const num = v => { v = String(v).trim(); if (v.includes('/')) { const [a, b] = v.split('/'); return +a / +b; } return +v; };
  const r3 = v => { const r = Math.round(v * 1000) / 1000; return r === 0 ? 0 : r; }, r2 = r3;
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- แปลงบรรทัด ⇄ วัตถุ ---------- */
  function parse(line) {
    const L = line.trim(); if (!L) return null;
    if (L.startsWith('#')) return { k: '#', note: L.replace(/^#\s*/, '') };
    const bar = L.indexOf('|'), main = (bar < 0 ? L : L.slice(0, bar)).trim(), os = bar < 0 ? '' : L.slice(bar + 1).trim();
    const m = /^([a-zก-๙]+)\s*:\s*(.*)$/i.exec(main); if (!m) return { k: '?', raw: L };
    const k = m[1].toLowerCase(), o = { k, opt: {}, flags: {}, c: '' };
    os.split(/\s+/).filter(Boolean).forEach(t => { const q = /^([^=]+)=(.*)$/.exec(t); if (q) o.opt[q[1]] = q[2]; else if (/^(#[0-9a-f]{6}|or|nv|rd|lo|gr|bk|pu|gn|pk|bl|cr|wh|lr)$/i.test(t)) o.c = t; else o.flags[t] = 1; });
    let v = m[2];
    if (k === 'f') { const [e, a, b] = v.split(';').map(x => x.trim()); Object.assign(o, { expr: e || '', a: a || '', b: b || '' }); return o; }
    if (k === 'axes') { o.ax = v.trim().split(/[\s,]+/).map(num); return o; }
    if (k === 'tree') { o.lv = v.trim(); return o; }
    o.P = []; let n = (T[k] || [])[1]; const take = n === 'n' ? 99 : (n || 0);
    while (o.P.length < take) { const q = new RegExp('^\\s*' + NUMRE.source).exec(v); if (!q) break; o.P.push([num(q[1]), num(q[2])]); v = v.slice(q[0].length); }
    o.rest = v.trim();
    if (k === 'circle') o.rad = o.rest.split(/\s+/)[0] || '1';
    if (k === 'arc') o.arcv = o.rest.split(/\s+/).slice(0, 4);
    if (k === 'ellipse') o.rr = [num(o.rest.split(/\s+/)[0] || 1), num(o.rest.split(/\s+/)[1] || o.rest.split(/\s+/)[0] || 1)];
    return o;
  }
  function ser(o) {
    if (o.k === '#') return '# ' + (o.note || '');
    if (o.k === '?') return o.raw;
    let v = '';
    if (o.k === 'f') v = [o.expr, o.a, o.b].filter((x, i) => x !== '' || i === 0).join(' ; ').replace(/( ; )+$/, '');
    else if (o.k === 'axes') v = (o.ax || []).join(' ');
    else if (o.k === 'tree') v = o.lv || '';
    else { v = (o.P || []).map(p => `(${r3(p[0])},${r3(p[1])})`).join(' '); const rest = o.k === 'circle' ? o.rad : o.k === 'arc' ? (o.arcv || []).join(' ') : o.k === 'ellipse' ? o.rr.map(r3).join(' ') : String(o.rest || '').replace(/\|/g, '∣'); if (rest) v += ' ' + rest; }   // | เป็นตัวคั่นตัวเลือกของคำสั่ง → ในข้อความใช้ ∣ แทน
    const opts = [o.c].concat(Object.keys(o.flags || {})).concat(Object.entries(o.opt || {}).filter(([, x]) => x !== '' && x !== undefined).map(([a, b]) => a + '=' + b)).filter(Boolean);
    return `${o.k}: ${v}${opts.length ? ' | ' + opts.join(' ') : ''}`;
  }
  const lineOf = o => { const s = ser(o); return o._raw !== undefined && s === o._s ? o._raw : s; };
  function load(src) { const r = []; String(src).split('\n').forEach((l, i) => { const o = parse(l); if (!o) return; o._raw = l; o._s = ser(o); o._i = [i]; r.push(o); }); return r; }
  const sumOf = o => o.k === '#' ? (o.note || '') : o.k === 'f' ? 'y = ' + (o.expr || '') : o.k === 'axes' ? (o.ax || []).join(' ') : o.k === 'tree' ? o.lv : ((o.rest && !/^(circle|arc|ellipse)$/.test(o.k)) ? o.rest + ' ' : '') + (o.P || []).slice(0, 3).map(p => `(${Math.round(p[0] * 100) / 100}, ${Math.round(p[1] * 100) / 100})`).join(' ') + ((o.P || []).length > 3 ? ' …' : '');

  /* ---------- เรขาคณิต ---------- */
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const rot = (v, deg) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [v[0] * c + v[1] * s, -v[0] * s + v[1] * c]; };   // ทวนเข็มบนจอ (แกน y ลง)
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const segD = (q, a, b) => { const d = sub(b, a), l = d[0] * d[0] + d[1] * d[1], t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / l)) : 0; return D(q, [a[0] + d[0] * t, a[1] + d[1] * t]); };
  const inside = (q, Q) => { let r = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > q[1]) !== (Q[j][1] > q[1]) && q[0] < (Q[j][0] - Q[i][0]) * (q[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) r = !r; return r; };
  const normDeg = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return Math.abs(a) < .05 ? 0 : Math.round(a * 10) / 10; };
  const setRot = (o, a) => { a = normDeg(a); if (a) o.opt.rot = String(a); else delete o.opt.rot; };
  const rotOf = o => num((o.opt || {}).rot || 0) || 0;
  const hexOf = c => { if (!c) return ''; const q = COLS.concat(FILLS).find(x => x[0] === c); return (q && q[1] || c).toLowerCase(); };

  /* ---------- จับรูปที่เป็นจุดหลายจุดให้เป็นวัตถุจริง ----------
     เกณฑ์เข้ม (คลาดไม่เกินครึ่งพิกเซล) · ไม่มั่นใจ = คงเดิม */
  function solve(A, b) { const n = b.length; A = A.map((r, i) => r.concat(b[i])); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; if (Math.abs(A[p][i]) < 1e-10) return null; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } } return A.map((r, i) => r[n] / r[i]); }
  function walk(Q, dist, tolV, tolE) { // ทุกจุดยอดและทุกจุดบนด้านต้องอยู่บนรูปต้นแบบ
    for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if (Math.abs(dist(a)) > tolV) return false; const n = Math.ceil(D(a, b) / 1.5); for (let k = 1; k < n; k++) if (Math.abs(dist([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])) > tolE) return false; } return true;
  }
  const perim = Q => Q.reduce((s, q, i) => s + D(q, Q[(i + 1) % Q.length]), 0);
  function asEllipse(Q) {
    const n = Q.length; if (n < 8) return null; const m = [0, 1].map(j => Q.reduce((s, q) => s + q[j], 0) / n), k = Math.max(...Q.map(q => D(q, m))); if (!(k > .8)) return null;
    const R = Q.map(q => { const x = (q[0] - m[0]) / k, y = (q[1] - m[1]) / k; return [x * x, x * y, y * y, x, y]; }), A = [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => R.reduce((s, r) => s + r[i] * r[j], 0))), z = solve(A, [0, 1, 2, 3, 4].map(i => R.reduce((s, r) => s + r[i], 0)));
    if (!z) return null; const [a, b, c, d, e] = z, det = 4 * a * c - b * b; if (!(det > 1e-9)) return null;
    const x0 = (b * e - 2 * c * d) / det, y0 = (b * d - 2 * a * e) / det, F = 1 + a * x0 * x0 + b * x0 * y0 + c * y0 * y0, T0 = (a + c) / 2, T1 = Math.hypot((a - c) / 2, b / 2), l1 = T0 - T1, l2 = T0 + T1; if (!(F / l1 > 0 && F / l2 > 0)) return null;
    let rx = k * Math.sqrt(F / l1), ry = k * Math.sqrt(F / l2), an = -(Math.atan2(-b, c - a) / 2) * 180 / Math.PI; const C = [m[0] + x0 * k, m[1] + y0 * k];   // rx = แกนยาว
    if (rx - ry < .3) { rx = ry = (rx + ry) / 2; an = 0; }
    an = ((an + 90) % 180 + 180) % 180 - 90; if (Math.abs(an) * Math.PI / 180 * rx < .3) an = 0; else if ((90 - Math.abs(an)) * Math.PI / 180 * rx < .3) { [rx, ry] = [ry, rx]; an = 0; }
    if (Math.min(rx, ry) < .7) return null;
    const dist = q => { const u = rot(sub(q, C), -an), h = Math.hypot(u[0] / rx, u[1] / ry); if (!h) return 99; const g = Math.hypot(u[0] / (rx * rx), u[1] / (ry * ry)) / h; return (h - 1) / g; };
    if (!walk(Q, dist, .35, .55)) return null;
    { const E = Q.map((q, i) => D(q, Q[(i + 1) % n])), lo = Math.min(...E), hi = Math.max(...E); if (rx === ry && hi - lo < hi * .03 && rx - Math.sqrt(Math.max(0, rx * rx - hi * hi / 4)) > .35) return null; }   // รูปหลายเหลี่ยมด้านเท่าที่ตั้งใจวาด (เช่น 24 เหลี่ยมแนบในวงกลม)
    let sum = 0; for (let i = 0; i < n; i++) { const u = rot(sub(Q[i], C), -an), v = rot(sub(Q[(i + 1) % n], C), -an); let t = Math.atan2(v[1] / ry, v[0] / rx) - Math.atan2(u[1] / ry, u[0] / rx); t = Math.atan2(Math.sin(t), Math.cos(t)); if (Math.abs(t) > 1.05) return null; sum += t; }
    if (Math.abs(Math.abs(sum) - 2 * Math.PI) > .01) return null;
    return { C, rx, ry, rot: an };
  }
  function asRound(Q) {
    if (Q.length < 8) return null; const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), w = r - l, h = b - t, mx = (l + r) / 2, my = (t + b) / 2; if (Math.min(w, h) < 5) return null;
    const sdf = R => q => { const x = Math.abs(q[0] - mx) - w / 2 + R, y = Math.abs(q[1] - my) - h / 2 + R; return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - R; };
    let best = null; const M = Math.min(w, h) / 2; for (let R = 1.5; R <= M + .001; R += .1) { const f = sdf(R), e = Math.max(...Q.map(q => Math.abs(f(q)))); if (!best || e < best.e) best = { R, e }; }
    if (!best) return null; if (M - best.R < .15) best.R = M; const R = best.R; if (!walk(Q, sdf(R), .4, .55)) return null;
    if (Math.abs(perim(Q) - (2 * (w + h) - 8 * R + 2 * Math.PI * R)) > perim(Q) * .02) return null;
    return { l, r, t, b, R };
  }
  function asHead(Q, tip0, dir) { // สามเหลี่ยม (3 จุด) หรือหัวมีรอยบาก (4 จุด) ที่ชี้ตามทิศ dir → {tip, L, W, N, A}
    const n = Q.length; if (n !== 3 && n !== 4) return null;
    for (let s = 0; s < n; s++) { const [t, a, x, y] = Q.slice(s).concat(Q.slice(0, s)), b = n === 3 ? x : y, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = D(t, m), W = D(a, b) / 2; if (L < 1.5 || L > 45 || W < .7 || W > L * 1.5 || Math.abs(D(t, a) - D(t, b)) > .5) continue;
      let N = L; const h = [(t[0] - m[0]) / L, (t[1] - m[1]) / L]; if (n === 4) { N = D(t, x); if (Math.abs(D(x, a) - D(x, b)) > .5 || N >= L - .3 || N < L * .2) continue; }
      const A = Math.atan2(h[0] * dir[1] - h[1] * dir[0], h[0] * dir[0] + h[1] * dir[1]) * 180 / Math.PI; if (Math.abs(A) > 25) continue;
      return { tip: t, L, W, N, A }; }
    return null;
  }
  const ring = P => P.length > 3 && D(P[0], P[P.length - 1]) < 1e-6;
  const sameRing = (A, B) => { const n = A.length; if (n !== B.length) return false; for (const E of [B, B.slice().reverse()]) { const s = E.findIndex(q => D(q, A[0]) < 1e-6); if (s >= 0 && A.every((q, i) => D(q, E[(s + i) % n]) < 1e-6)) return true; } return false; };
  function normalize(L, F) {
    const px = p => [p[0] * F.sx, -p[1] * F.sy], un = q => [r3(q[0] / F.sx), r3(-q[1] / F.sy)], mk = (o, x) => { const q = Object.assign({ k: o.k, opt: Object.assign({}, o.opt), flags: Object.assign({}, o.flags), c: o.c, P: o.P, rest: '', _i: o._i.slice() }, x); return q; };
    // 1) พื้นรูป + เส้นขอบที่เขียนแยกเป็นเส้นปิดชุดเดียวกัน → รูปเดียว
    const A = []; for (let i = 0; i < L.length; i++) { const o = L[i], e = L[i + 1];
      if (o.k === 'poly' && e && e.k === 'seg' && o.P.length > 2 && ring(e.P) && !o.flags.dash && !e.flags.arrow && !e.opt.he && +(o.opt.w || 2.2) <= .25 && o.c && hexOf(o.c) === hexOf(o.opt.fill) && !o.opt.op && sameRing(o.P, e.P.slice(0, -1))) { A.push(mk(o, { c: e.c || 'bk', flags: Object.assign({}, e.flags), opt: Object.assign({}, o.opt, { w: e.opt.w || '2.2' }, e.opt.dash ? { dash: e.opt.dash } : {}), _i: o._i.concat(e._i) })); i++; }
      else A.push(o); }
    // 2) เส้น + หัวลูกศรที่ตามมา → เส้นที่มีหัวลูกศร
    const B = []; for (let i = 0; i < A.length; i++) { const o = A[i]; if (o.k !== 'seg' || o.P.length < 2 || ring(o.P) || o.flags.arrow || o.opt.he || o.opt.hs) { B.push(o); continue; }
      const Q = o.P.map(px), n = Q.length, c = hexOf(o.c || 'bk'), got = {}; let j = i + 1; const lw = +(o.opt.w || 2.2);
      for (; j < A.length && !(got.he && got.hs); j++) { const h = A[j]; if (h.k !== 'poly' || h.opt.op || h.flags.dash || hexOf(h.c || 'rd') !== c || hexOf(h.opt.fill) !== c) break;
        let ok = false; const V = h.P.map(px);
        for (const [key, e, p] of [['he', n - 1, n - 2], ['hs', 0, 1]]) { if (got[key]) continue; const E = Q[e], v = Q[p], l = D(E, v); if (l < .5) continue; const g = asHead(V, E, [(E[0] - v[0]) / l, (E[1] - v[1]) / l]); if (!g || lw > g.W * 2.2) continue;
          const l2 = D(g.tip, v), d = [(g.tip[0] - v[0]) / l2, (g.tip[1] - v[1]) / l2], G = (g.tip[0] - E[0]) * d[0] + (g.tip[1] - E[1]) * d[1]; if (G < -.3 || G > g.L + 1 || Math.abs((g.tip[0] - E[0]) * d[1] - (g.tip[1] - E[1]) * d[0]) > .4) continue;
          const a = g.A, sp = [g.L, g.W, g.N, +(h.opt.w || 2.2), Math.max(0, G), Math.abs(a) > .6 ? a : 0].map(x => Math.round(x * 100) / 100); got[key] = { tip: g.tip, sp: sp.join(','), i: h._i }; ok = true; break; }
        if (!ok) break; }
      if (!got.he && !got.hs) { B.push(o); continue; }
      const P = o.P.map(p => p.slice()), q = mk(o, { P }); if (got.he) { P[n - 1] = un(got.he.tip); q.opt.he = got.he.sp; q._i.push(...got.he.i); } if (got.hs) { P[0] = un(got.hs.tip); q.opt.hs = got.hs.sp; q._i.push(...got.hs.i); }
      B.push(q); i = j - 1; }
    // 3) วงกลม วงรี กล่องมุมมน
    return B.map(o => { const cl = o.k === 'seg' && ring(o.P); if ((o.k !== 'poly' && !cl) || o.P.length < 8 || (cl && (o.flags.arrow || o.opt.he))) return o;
      const Q = (cl ? o.P.slice(0, -1) : o.P).map(px), x = cl ? { c: o.c || 'bk' } : {}; const e = asEllipse(Q);
      if (e) { const c = un(e.C); if (e.rx === e.ry && Math.abs(F.sx - F.sy) < 1e-9) return mk(o, Object.assign(x, { k: 'circle', P: [c], rad: String(r3(e.rx / F.sx)) })); const q = mk(o, Object.assign(x, { k: 'ellipse', P: [c], rr: [r3(e.rx / F.sx), r3(e.ry / F.sy)] })); setRot(q, e.rot); return q; }
      const g = asRound(Q); if (g) { const q = mk(o, Object.assign(x, { k: 'rect', P: [un([g.l, g.b]), un([g.r, g.t])] })); q.opt.r = String(Math.round(g.R * 100) / 100); return q; }
      return o; });
  }

  /* ---------- สถานะ ---------- */
  let objs = [], sel = -1, ta = null, src0 = '', zoom = 1, K = 1, ptEdit = false, pv = -1, lock = false, open0 = '', hist = [], hx = -1, hT = 0;
  const isWB = () => typeof WB_LIB === 'object' && !!WB_LIB[libKind];
  const live = () => isWB() && ta && document.contains(ta) && $('#dLib').classList.contains('open');
  const fval = k => { const e = $(`#lbForm [data-k="${k}"]`); return e ? e.value : ''; };
  const frame = () => { const sx = num(fval('sx')) || 40; return { x0: num(fval('x0')), x1: num(fval('x1')), y0: num(fval('y0')), y1: num(fval('y1')), sx, sy: num(fval('sy')) || sx, ax: fval('ax') === 'yes' }; };
  const toPx = (p, F) => [14 + (p[0] - F.x0) * F.sx, (F.ax ? 26 : 14) + (F.y1 - p[1]) * F.sy], toU = (q, F) => [F.x0 + (q[0] - 14) / F.sx, F.y1 - (q[1] - (F.ax ? 26 : 14)) / F.sy];
  const store = () => { ta.value = objs.map(lineOf).join('\n'); };
  function push(rebuild) { store(); libPrev(); if (rebuild) panel(); }

  /* ---------- เลิกทำ / ทำซ้ำ ---------- */
  const vals = () => { const v = {}; $$('#lbForm [data-k]').forEach(e => v[e.dataset.k] = e.value); return v; };
  function commit() { clearTimeout(hT); hT = 0; if (!ta) return; const v = vals(), s = JSON.stringify(v); if (hx >= 0 && hist[hx].s === s) { hist[hx].sel = sel; return; } hist = hist.slice(0, hx + 1); hist.push({ s, v, o: JSON.stringify(objs), sel }); if (hist.length > 200) hist.shift(); hx = hist.length - 1; bar(); }
  const later = () => { clearTimeout(hT); hT = setTimeout(() => { if (live() && !drag) commit(); }, 450); };
  function travel(d) { commit(); const h = hist[hx + d]; if (!h) return; hx += d; $$('#lbForm [data-k]').forEach(e => { if (h.v[e.dataset.k] !== undefined) e.value = h.v[e.dataset.k]; }); objs = JSON.parse(h.o); sel = h.sel < objs.length ? h.sel : -1; ptEdit = false; pv = -1; const o = $('#wbTs'); if (o) o.textContent = (parseFloat(fval('ts')) || 100) + '%'; libPrev(); clearTimeout(hT); hT = 0; panel(); }

  /* ---------- ขอบเขตของวัตถุ (px) ---------- */
  const li2o = () => { const m = {}; if (ta.value === src0) objs.forEach((o, i) => (o._i || []).forEach(l => m[l] = i)); else objs.forEach((o, i) => m[i] = i); return m; };
  let LBX = {}, GEO = [];
  const lbOf = i => LBX[i] || null;
  const fsOf = o => num(o.opt.size || fval('fs') || 16) || 16;
  // กรอบของวัตถุ: c = จุดหมุน, r = องศา, box = [ซ้าย บน ขวา ล่าง] ในแนวของวัตถุ เทียบกับ c · how = free ย่อขยายสองแกน, uni เท่ากันทั้งสองแกน · turn = หมุนได้
  function obox(o, i, F) {
    const p = o.P && o.P[0] && toPx(o.P[0], F), R = rotOf(o);
    if (o.k === 'circle') { const r = num(o.rad) * F.sx; return { c: p, r: 0, box: [-r, -r, r, r], how: 'free' }; }
    if (o.k === 'ellipse') { const a = o.rr[0] * F.sx, b = o.rr[1] * F.sy; return { c: p, r: R, box: [-a, -b, a, b], how: 'free', turn: 1 }; }
    if (o.k === 'arc') { const [a, b, s, e] = (o.arcv || []).map(num), X = [], Y = []; for (let k = 0; k <= 60; k++) { const t = (s + (e - s) * k / 60) * Math.PI / 180; X.push(a * F.sx * Math.cos(t)); Y.push(-b * F.sy * Math.sin(t)); } return { c: p, r: R, box: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], how: 'free', turn: 1 }; }
    if (o.k === 'rect' && o.P.length > 1) { const q = toPx(o.P[1], F), w = Math.abs(q[0] - p[0]) / 2, h = Math.abs(q[1] - p[1]) / 2; return { c: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], r: R, box: [-w, -h, w, h], how: 'free', turn: 1 }; }
    if (o.k === 'pt' || o.k === 'node') { const r = num(o.opt.r || (o.k === 'pt' ? 5.5 : 16)); return p && { c: p, r: 0, box: [-r, -r, r, r], how: 'uni', mid: 1 }; }
    if (o.k === 'person') { const z = num(o.opt.size || 30) / 2; return p && { c: p, r: R, box: [-z, -z, z, z], how: 'uni', turn: 1 }; }
    if (o.k === 'text') { const b = lbOf(i), B = b ? b.B : p && [p[0] - 10, p[1] - 8, p[0] + 10, p[1] + 8]; return B && { c: [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2], r: R, box: [(B[0] - B[2]) / 2, (B[1] - B[3]) / 2, (B[2] - B[0]) / 2, (B[3] - B[1]) / 2], how: 'uni', turn: 1 }; }
    if (o.k === 'tree') { const m = NUMRE.exec(o.opt.at || '(0,0)'); const q = toPx([num(m[1]), num(m[2])], F); return { c: q, r: 0, box: [0, 0, num(o.opt.w || 10) * F.sx, num(o.opt.h || 8) * F.sy], how: 'free' }; }
    if (/^(poly|seg|curve|smooth)$/.test(o.k) && o.P.length > 2) { const Q = o.k === 'curve' || o.k === 'smooth' ? outline(o, i, F).Q : o.P.map(z => toPx(z, F)), xs = Q.map(z => z[0]), ys = Q.map(z => z[1]), l = Math.min(...xs), t = Math.min(...ys), r = Math.max(...xs), b = Math.max(...ys), w = (r - l) / 2, h = (b - t) / 2; return { c: [l + w, t + h], r: 0, box: [-w, -h, w, h], how: 'free', turn: 1, baked: 1 }; }
    return null;
  }
  const corners = g => [[0, 1], [2, 1], [2, 3], [0, 3]].map(([a, b]) => add(g.c, rot([g.box[a], g.box[b]], g.r)));
  function outline(o, i, F) { // เส้นรอบรูปสำหรับการคลิก: Q จุด, cl ปิด, fill ทึบ
    const S = p => toPx(p, F), P = o.P || [], fill = !!(o.opt && o.opt.fill && o.opt.fill !== 'none');
    if (o.k === 'poly') return { Q: P.map(S), cl: 1, fill }; if (o.k === 'seg') return { Q: P.map(S) };
    if (o.k === 'rect' && P.length > 1) return { Q: corners(obox(o, i, F)), cl: 1, fill };
    if (o.k === 'circle' || o.k === 'ellipse' || o.k === 'arc') { if (!P.length) return null; const g = o.k === 'circle' ? [num(o.rad) * F.sx, num(o.rad) * F.sx, 0, 360] : o.k === 'ellipse' ? [o.rr[0] * F.sx, o.rr[1] * F.sy, 0, 360] : [num(o.arcv[0]) * F.sx, num(o.arcv[1]) * F.sy, num(o.arcv[2]), num(o.arcv[3])], c = S(P[0]), Q = []; for (let k = 0; k <= 60; k++) { const t = (g[2] + (g[3] - g[2]) * k / 60) * Math.PI / 180; Q.push(add(c, rot([g[0] * Math.cos(t), -g[1] * Math.sin(t)], rotOf(o)))); } return { Q, cl: fill || Math.abs(g[3] - g[2]) >= 360, fill }; }
    if (o.k === 'pt' || o.k === 'node' || o.k === 'person' || o.k === 'text') { const g = obox(o, i, F); return g && { Q: corners(g), cl: 1, fill: 1, top: 1 }; }
    if (o.k === 'tree') return { Q: corners(obox(o, i, F)), cl: 1 };
    if (o.k === 'line' && P.length > 1) { const [a, b] = P.map(S), d = sub(b, a), l = Math.hypot(...d) || 1; let u = -3000 / l, v = 3000 / l; if (o.opt.from !== undefined && o.opt.to !== undefined && d[0]) { u = (toPx([num(o.opt.from), 0], F)[0] - a[0]) / d[0]; v = (toPx([num(o.opt.to), 0], F)[0] - a[0]) / d[0]; } return { Q: [u, v].map(t => [a[0] + d[0] * t, a[1] + d[1] * t]) }; }
    if (o.k === 'curve' && P.length > 2) { const q = P.map(S), Q = []; for (let k = 0; k <= 40; k++) { const t = k / 40, s = 1 - t; Q.push([0, 1].map(j => q.length > 3 ? s ** 3 * q[0][j] + 3 * s * s * t * q[1][j] + 3 * s * t * t * q[2][j] + t ** 3 * q[3][j] : s * s * q[0][j] + 2 * s * t * q[1][j] + t * t * q[2][j])); } return { Q }; }
    if (o.k === 'smooth' && P.length > 1) { const q = P.map(S), Q = [q[0]]; for (let n = 0; n < q.length - 1; n++) { const a = q[n - 1] || q[n], b = q[n], c = q[n + 1], d = q[n + 2] || c; for (let k = 1; k <= 12; k++) { const t = k / 12, s = 1 - t; Q.push([0, 1].map(j => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (d[j] - b[j]) / 6) + t ** 3 * c[j])); } } return { Q }; }
    if (o.k === 'f') { let fn; try { fn = evalFunc(o.expr); } catch (e) { return null; } const A = objs.find(z => z.k === 'axes'), lo = o.a !== '' ? num(o.a) : A ? A.ax[0] : F.x0, hi = o.b !== '' ? num(o.b) : A ? A.ax[1] : F.x1, Q = []; for (let k = 0; k <= 160; k++) { const x = lo + (hi - lo) * k / 160; let y; try { y = fn(x); } catch (e) { } if (isFinite(y)) Q.push(S([x, y])); } return Q.length ? { Q } : null; }
    if (o.k === 'axes' && o.ax.length > 3) return { Q: [S([o.ax[0], 0]), S([o.ax[1], 0])], Q2: [S([0, o.ax[2]]), S([0, o.ax[3]])] };
    return null;
  }
  function hitAll(q, tol) { // บนสุดก่อน · รูปโปร่งเลือกจากเส้นขอบก่อน แล้วจึงด้านใน
    const F = frame(), A = [], B = [];
    for (let i = objs.length - 1; i >= 0; i--) { const g = GEO[i] === undefined ? (GEO[i] = outline(objs[i], i, F)) : GEO[i]; if (!g) continue;
      const lw = (+(objs[i].opt || {}).w || 2) / 2; let d = 1e9; for (const Q of [g.Q, g.Q2]) if (Q) for (let k = 0; k < Q.length - (g.cl ? 0 : 1); k++) d = Math.min(d, segD(q, Q[k], Q[(k + 1) % Q.length]));
      const inn = g.cl && inside(q, g.Q); if (g.fill ? inn || d < tol * (g.top ? 1 : .6) : d < tol + lw) A.push([g.top ? 0 : 1, i]); else if (inn) { let a = 0; g.Q.forEach((u, k) => { const v = g.Q[(k + 1) % g.Q.length]; a += u[0] * v[1] - v[0] * u[1]; }); B.push([Math.abs(a), i]); } }
    A.sort((a, b) => a[0] - b[0] || b[1] - a[1]); B.sort((a, b) => a[0] - b[0]); const r = A.concat(B).map(x => x[1]);
    if (!r.length) { const L = Object.keys(LBX).map(Number).filter(i => objs[i] && objs[i].k === 'pt'); for (const i of L) { const b = LBX[i].B; if (q[0] > b[0] && q[0] < b[2] && q[1] > b[1] && q[1] < b[3]) r.push(i); } }
    return r;
  }

  /* ---------- ย้าย ย่อขยาย หมุน ---------- */
  function moveBy(o, d, F) { const m = p => [p[0] + d[0] / F.sx, p[1] - d[1] / F.sy];
    if (o.k === 'tree') { const q = NUMRE.exec(o.opt.at || '(0,0)'), p = m([num(q[1]), num(q[2])]); o.opt.at = `(${r3(p[0])},${r3(p[1])})`; }
    else if (o.P) { o.P = o.P.map(m); if (o.k === 'line') ['from', 'to'].forEach(k => { if (o.opt[k] !== undefined && o.opt[k] !== '') o.opt[k] = String(r3(num(o.opt[k]) + d[0] / F.sx)); }); } }
  const str = v => String(r3(v));
  function scaleBy(o, g, A, fx, fy, F) { // A = จุดยึด (ในแนวของวัตถุ)
    const M = v => [A[0] + (v[0] - A[0]) * fx, A[1] + (v[1] - A[1]) * fy], at = v => add(g.c, rot(v, g.r)), nc = at(M([0, 0]));
    if (g.baked) { o.P = o.P.map(p => toU(at(M(sub(toPx(p, F), g.c))), F)); return; }
    if (o.k === 'rect') { const w = (g.box[2] - g.box[0]) * fx / 2, h = (g.box[3] - g.box[1]) * fy / 2, m = add(g.c, rot([(M([g.box[0], 0])[0] + M([g.box[2], 0])[0]) / 2, (M([0, g.box[1]])[1] + M([0, g.box[3]])[1]) / 2], g.r)); o.P = [toU([m[0] - w, m[1] + h], F), toU([m[0] + w, m[1] - h], F)]; return; }
    if (o.k === 'text') { const f = fx, p = toPx(o.P[0], F), off = sub(p, g.c); o.opt.size = str(Math.max(4, fsOf(o) * f)); o.P[0] = toU(add(nc, [off[0] * f, off[1] * f]), F); return; }
    if (o.k === 'tree') { const p = toU(nc, F); o.opt.at = `(${r3(p[0])},${r3(p[1])})`; o.opt.w = str(num(o.opt.w || 10) * fx); o.opt.h = str(num(o.opt.h || 8) * fy); return; }
    if (g.mid) { o.opt.r = String(Math.max(1, Math.round(g.box[2] * fx * 10) / 10)); return; }
    o.P[0] = toU(nc, F);
    if (o.k === 'person') o.opt.size = str(num(o.opt.size || 30) * fx);
    else if (o.k === 'arc') { o.arcv[0] = str(num(o.arcv[0]) * fx); o.arcv[1] = str(num(o.arcv[1]) * fy); }
    else if (o.k === 'ellipse') o.rr = [o.rr[0] * fx, o.rr[1] * fy];
    else if (o.k === 'circle') { const a = g.box[2] * fx, b = g.box[3] * fy; if (Math.abs(a - b) < .05) o.rad = str(a / F.sx); else { o.k = 'ellipse'; o.c = o.c || 'rd'; o.rr = [a / F.sx, b / F.sy]; delete o.rad; } }
  }
  function turnBy(o, g, a, F) {
    if (g.baked) { o.P = o.P.map(p => toU(add(g.c, rot(sub(toPx(p, F), g.c), a)), F)); return; }
    if (o.k === 'arc') { const m = [(g.box[0] + g.box[2]) / 2, (g.box[1] + g.box[3]) / 2], C = add(g.c, rot(m, g.r)); o.P[0] = toU(sub(C, rot(m, g.r + a)), F); }
    setRot(o, g.r + a);
  }
  function pinText(o, i, F) { const b = o.k === 'text' && !o.flags.pin && lbOf(i); if (b) { o.P[0] = toU([b.x, b.y], F); o.flags.pin = 1; } }   // ข้อความที่ระบบจัดที่ให้: พอครูลาก ให้อยู่ตรงที่วางเสมอ

  /* ---------- แสดงผล + กรอบเลือก ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function draw(fast) {
    const pvw = $('#lbPrev'), sl = pvw.scrollLeft, stp = pvw.scrollTop;
    if (fast) pvw.innerHTML = libSVG({ lib: libRead() });
    const svg = $('svg', pvw); if (!svg) return; const pad = document.createElement('div'); pad.className = 'wbpad'; svg.replaceWith(pad); pad.appendChild(svg);
    const W = +svg.getAttribute('width') || 1, H = +svg.getAttribute('height') || 1; K = Math.max(.2, Math.min((pvw.clientWidth - 64) / W, (pvw.clientHeight - 74) / H, 3)) * zoom;
    svg.style.width = W * K + 'px'; svg.style.height = H * K + 'px';
    const m = li2o(), R = window.__wbLB || {}; LBX = {}; Object.keys(R).forEach(l => { if (m[l] !== undefined) LBX[m[l]] = R[l]; }); GEO = [];
    overlay(svg); pvw.scrollLeft = sl; pvw.scrollTop = stp;
  }
  const canPts = o => !!(o && /^(poly|seg|curve|smooth)$/.test(o.k) && o.P.length > 2);
  function overlay(svg) {
    svg = svg || $('#lbPrev svg'); if (!svg) return; $$('.wbh-g', svg).forEach(g => g.remove()); const o = objs[sel]; if (!o) return;
    const F = frame(), k = 1 / K, g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'wbh-g'); let h = ''; const AC = '#1a73e8';
    const dot = (q, id, r, cur, sq) => { h += (sq ? `<rect x="${q[0] - r * k}" y="${q[1] - r * k}" width="${2 * r * k}" height="${2 * r * k}" rx="${1.5 * k}"` : `<circle cx="${q[0]}" cy="${q[1]}" r="${r * k}"`) + ` fill="${id === 'p' + pv ? AC : '#fff'}" stroke="${AC}" stroke-width="${1.6 * k}"/><circle cx="${q[0]}" cy="${q[1]}" r="${(r + 7) * k}" fill="transparent" data-h="${id}" style="cursor:${cur}"/>`; };
    const path = (Q, cl) => `<path d="M${Q.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L')}${cl ? 'Z' : ''}" fill="none" stroke="${AC}" stroke-width="${1.3 * k}" stroke-dasharray="${4 * k} ${3 * k}" pointer-events="none"/>`;
    const b = obox(o, sel, F);
    if (ptEdit && canPts(o)) { const Q = o.P.map(p => toPx(p, F)); h += path(Q, o.k === 'poly'); Q.forEach((q, j) => dot(q, 'p' + j, Q.length > 40 ? 3.2 : 5, 'move')); }
    else if (b) { const C = corners(b); h += path(C, 1); const [l, t, r, m] = b.box, big = (r - l) * K > 34, tall = (m - t) * K > 34;
      if (b.turn) { const top = add(b.c, rot([(l + r) / 2, t], b.r)), hd = add(b.c, rot([(l + r) / 2, t - 24 * k], b.r)); h += `<path d="M${top}L${hd}" stroke="${AC}" stroke-width="${1.3 * k}" pointer-events="none"/>`; dot(hd, 'rot', 6, 'grab'); }
      if (b.how === 'free') [['n', (l + r) / 2, t, big], ['s', (l + r) / 2, m, big], ['w', l, (t + m) / 2, tall], ['e', r, (t + m) / 2, tall]].forEach(([id, x, y, ok]) => { if (ok) dot(add(b.c, rot([x, y], b.r)), id, 4.5, id === 'n' || id === 's' ? 'ns-resize' : 'ew-resize'); });
      [['nw', l, t], ['ne', r, t], ['se', r, m], ['sw', l, m]].forEach(([id, x, y]) => dot(add(b.c, rot([x, y], b.r)), id, 5, id === 'nw' || id === 'se' ? 'nwse-resize' : 'nesw-resize', 1)); }
    else { const u = outline(o, sel, F); if (u) { h += path(u.Q); if (u.Q2) h += path(u.Q2); } if (o.P) o.P.forEach((p, j) => dot(toPx(p, F), 'p' + j, 6, 'move')); }
    g.innerHTML = h; svg.appendChild(g);
  }
  function select(i, keep) { if (i !== sel) { ptEdit = false; pv = -1; } sel = i; overlay(); if (!keep) panel(); }

  /* ---------- เมาส์ นิ้ว และ Apple Pencil ---------- */
  let drag = null, raf = 0, lastTap = { t: 0, q: [0, 0], i: -1 };
  const ptr = e => { const s = $('#lbPrev svg'); if (!s) return null; const r = s.getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; };
  const box = $('#lbPrev');
  box.addEventListener('pointerdown', e => {
    if (!live() || drag || (e.pointerType === 'mouse' && e.button)) return; const q = ptr(e); if (!q) return; e.preventDefault(); commit();
    const a = document.activeElement; if (a && a.blur && a.closest && a.closest('#dLib')) a.blur(); $('.wbadd', $('#wbBar')).classList.remove('open');
    const h = e.target.dataset && e.target.dataset.h; let mode = 'pan';
    if (h && objs[sel]) { mode = h; if (h[0] === 'p') { pv = +h.slice(1); overlay(); } }
    else { const H = hitAll(q, (e.pointerType === 'mouse' ? 5 : 11) / K); if (H.length) { mode = 'move'; if (!H.includes(sel)) select(H[0]); } else H.none = 1; drag = { H }; }
    const F = frame(), o = objs[sel];
    drag = { mode, id: e.pointerId, q0: q, x: e.clientX, y: e.clientY, sl: box.scrollLeft, st: box.scrollTop, o0: o && clone(o), F, H: drag && drag.H, moved: false }; if (o && mode !== 'pan') { drag.g = obox(o, sel, F); if (mode === 'move' || mode === 'rot' || mode.length < 3) pinText(drag.o0, sel, F); }
    try { box.setPointerCapture(e.pointerId); } catch (x) { }
  });
  box.addEventListener('pointermove', e => {
    if (!drag) { if (live() && e.pointerType === 'mouse' && !(e.target.dataset && e.target.dataset.h)) { const q = ptr(e); if (q) box.style.cursor = hitAll(q, 5 / K).length ? 'move' : ''; } return; }
    if (e.pointerId !== drag.id) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (e.pointerType === 'mouse' ? 3 : 6)) return; drag.moved = true;
    if (drag.mode === 'pan') { box.scrollLeft = drag.sl - (e.clientX - drag.x); box.scrollTop = drag.st - (e.clientY - drag.y); return; }
    drag.q = ptr(e); drag.sh = e.shiftKey || lock; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (drag) apply(); });
  });
  const snapU = (p, F) => { if (F.sx < 15 || F.sy < 15) return p; const s = Math.max(.05, Math.pow(10, Math.floor(Math.log10(Math.abs(F.x1 - F.x0) / 40)))); return p.map(v => Math.round(v / s) * s); };   // รูปที่วาดเป็นหน่วย (1 หน่วย ≥ 15 px): จุดลงตำแหน่งเลขกลม
  function apply() {
    const { mode, q0, q, F, g, sh } = drag, o = clone(drag.o0); if (!q) return;
    if (mode === 'move') { let d = sub(q, q0); if (sh) d = Math.abs(d[0]) > Math.abs(d[1]) ? [d[0], 0] : [0, d[1]]; if (o.P && o.P.length && o.k !== 'text') { const p = snapU([o.P[0][0] + d[0] / F.sx, o.P[0][1] - d[1] / F.sy], F); d = [(p[0] - o.P[0][0]) * F.sx, (o.P[0][1] - p[1]) * F.sy]; } moveBy(o, d, F); }
    else if (mode === 'rot') { const an = z => Math.atan2(-(z[1] - C[1]), z[0] - C[0]) * 180 / Math.PI, C = add(g.c, rot([(g.box[0] + g.box[2]) / 2, (g.box[1] + g.box[3]) / 2], g.r)); let a = an(q) - an(q0), T = normDeg(g.r + a); if (sh) T = Math.round(T / 15) * 15; else { const n = Math.round(T / 90) * 90; if (Math.abs(T - n) < 2) T = n; } turnBy(o, g, T - g.r, F); drag.turn = T; }
    else if (mode[0] === 'p') { const j = +mode.slice(1); let p = q; if (sh && o.P.length > 1) { const z = toPx(o.P[j ? j - 1 : 1], F), d = sub(q, z), t = Math.round(Math.atan2(d[1], d[0]) / (Math.PI / 12)) * Math.PI / 12, l = d[0] * Math.cos(t) + d[1] * Math.sin(t); p = [z[0] + l * Math.cos(t), z[1] + l * Math.sin(t)]; o.P[j] = toU(p, F); } else o.P[j] = snapU(toU(p, F), F); }
    else if (g) { const hx1 = mode.includes('e') ? 1 : mode.includes('w') ? -1 : 0, hy = mode.includes('s') ? 1 : mode.includes('n') ? -1 : 0, [l, t, r, b] = g.box, w = r - l, h = b - t, mv = rot(sub(q, q0), -g.r), mn = 3 / K;
      let fx = hx1 && w > .01 ? Math.max(mn / w, 1 + hx1 * mv[0] / w) : 1, fy = hy && h > .01 ? Math.max(mn / h, 1 + hy * mv[1] / h) : 1; const A = [hx1 > 0 ? l : hx1 < 0 ? r : (l + r) / 2, hy > 0 ? t : hy < 0 ? b : (t + b) / 2];
      if (g.mid) { fx = fy = Math.max(.1, 1 + ((hx1 * mv[0]) + (hy * mv[1])) / (w || 1)); }
      else if (g.how === 'uni') fx = fy = Math.max(fx, fy);
      else if (sh && (o.k === 'circle' || o.k === 'ellipse')) { const z = hx1 && hy ? Math.max(w * fx, h * fy) : hx1 ? w * fx : h * fy; fx = z / w; fy = z / h; }
      else if (sh) { const f = hx1 && hy ? Math.max(fx, fy) : hx1 ? fx : fy; fx = fy = f; }
      scaleBy(o, g, A, fx, fy, F); }
    objs[sel] = o; store(); draw(true);
    if (mode === 'rot') { const s = $('#lbPrev svg .wbh-g'); if (s) s.insertAdjacentHTML('beforeend', `<text x="${q[0] + 16 / K}" y="${q[1]}" font-size="${14 / K}" fill="#1a73e8" font-family="sans-serif" style="paint-order:stroke;stroke:#fff;stroke-width:${3 / K}px">${drag.turn}°</text>`); }
  }
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return; if (raf) { cancelAnimationFrame(raf); raf = 0; if (drag.moved && drag.mode !== 'pan') apply(); }
    const d = drag; drag = null;
    if (d.moved) { lastTap.t = 0; if (d.mode !== 'pan') { push(true); commit(); } return; }
    if (d.mode === 'pan') { select(-1); return; }
    if (d.mode === 'move') { const n = performance.now(), i = d.H[0]; if (n - lastTap.t < 420 && Math.hypot(e.clientX - lastTap.q[0], e.clientY - lastTap.q[1]) < 14 && d.H.includes(lastTap.i)) { lastTap.t = 0; select(lastTap.i); dbl(); return; } lastTap = { t: n, q: [e.clientX, e.clientY], i }; if (i !== sel) select(i); }
  };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  function dbl() { const o = objs[sel]; if (canPts(o)) setPts(!ptEdit); else { const f = $('#wbProp input[type=text]'); if (f) { f.focus(); f.select(); } } }
  function setPts(on) { ptEdit = on; pv = -1; overlay(); bar(); }

  /* ---------- คำสั่งบนแถบเครื่องมือ ---------- */
  function del() { const o = objs[sel]; if (!o) return; commit(); const min = o.k === 'poly' ? 3 : o.k === 'curve' ? 3 : 2; if (ptEdit && pv >= 0) { if (o.P.length > min) { o.P.splice(pv, 1); pv = -1; if (!canPts(o)) ptEdit = false; push(true); commit(); } return; } objs.splice(sel, 1); sel = -1; ptEdit = false; push(true); commit(); }
  function dup() { const o = objs[sel]; if (!o || o.k === 'axes') return; commit(); const n = clone(o), F = frame(); delete n._i; pinText(n, sel, F); moveBy(n, [12, 12], F); objs.splice(sel + 1, 0, n); sel++; ptEdit = false; push(true); commit(); }
  function nudge(x, y) { const o = objs[sel]; if (!o) return; const F = frame(); pinText(o, sel, F); if (ptEdit && pv >= 0) { const p = toPx(o.P[pv], F); o.P[pv] = toU([p[0] + x, p[1] + y], F); } else moveBy(o, [x, y], F); store(); draw(true); later(); advSync(); }
  const IC = { undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>', dup: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1"/>', del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', pts: '<path d="M5 18 12 6l7 12z"/><circle cx="5" cy="18" r="2" fill="#fff"/><circle cx="12" cy="6" r="2" fill="#fff"/><circle cx="19" cy="18" r="2" fill="#fff"/>', zo: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M8.5 11h5"/>', zi: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M8.5 11h5M11 8.5v5"/>' };
  const BT = (a, t, lab) => `<button type="button" data-a="${a}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24">${IC[a]}</svg>${lab || ''}</button>`;
  const B = document.createElement('div'); B.id = 'wbBar';
  B.innerHTML = `<button type="button" data-a="add">+ เพิ่ม</button><div class="wbadd">${ADD.map(k => `<button type="button" data-new="${k}">${T[k][0]}</button>`).join('')}</div>${BT('undo', 'เลิกทำ (⌘Z)')}${BT('redo', 'ทำซ้ำ (⇧⌘Z)')}${BT('dup', 'ทำสำเนา (⌘D)')}${BT('del', 'ลบ (Delete)')}<span class="sp"></span>${BT('pts', 'แก้ทีละจุด (ดับเบิลคลิกที่รูป)', 'แก้จุด')}${BT('lock', 'ล็อกสัดส่วน · วงรีเป็นวงกลม (หรือกด Shift ค้าง)', 'ล็อกสัดส่วน')}${BT('zo', 'ย่อมุมมอง')}${BT('zi', 'ขยายมุมมอง')}`;
  box.parentNode.insertBefore(B, box);
  function bar() { const o = objs[sel], s = (a, v) => { $(`[data-a="${a}"]`, B).disabled = !v; }; s('undo', hx > 0 || hT); s('redo', hx < hist.length - 1); s('dup', o && o.k !== 'axes'); s('del', o); s('pts', canPts(o)); $('[data-a="pts"]', B).classList.toggle('on', ptEdit); $('[data-a="lock"]', B).classList.toggle('on', lock); }
  B.onclick = e => {
    const b = e.target.closest('button'); if (!b || !live()) return; const a = b.dataset.a, menu = $('.wbadd', B);
    if (a === 'add') { menu.classList.toggle('open'); return; } menu.classList.remove('open');
    if (b.dataset.new) { commit(); objs.push(newObj(b.dataset.new)); sel = objs.length - 1; ptEdit = false; push(true); commit(); }
    else if (a === 'undo') travel(-1); else if (a === 'redo') travel(1); else if (a === 'dup') dup(); else if (a === 'del') del(); else if (a === 'pts') setPts(!ptEdit); else if (a === 'lock') { lock = !lock; bar(); }
    else if (a === 'zi' || a === 'zo') { zoom = Math.max(1, Math.min(8, zoom * (a === 'zi' ? 1.5 : 1 / 1.5))); const o = objs[sel]; draw(true); const g = o && outline(o, sel, frame()), s = $('#lbPrev svg'); if (g && s) { const c = [0, 1].map(j => g.Q.reduce((x, q) => x + q[j], 0) / g.Q.length * K), r = s.getBoundingClientRect(), R = box.getBoundingClientRect(); box.scrollLeft += r.left - R.left + c[0] - R.width / 2; box.scrollTop += r.top - R.top + c[1] - R.height / 2; } }
  };
  window.addEventListener('keydown', e => {
    if (!live()) return; const t = e.target, typing = t && t.matches && t.matches('input:not([type=checkbox]):not([type=color]),textarea,select,[contenteditable="true"]') && t.closest('#dLib'), c = e.metaKey || e.ctrlKey, k = e.code; if (typing) return;
    const ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (c && k === 'KeyZ') travel(e.shiftKey ? 1 : -1); else if (c && k === 'KeyY') travel(1); else if (c && k === 'KeyD') dup(); else if (e.key === 'Delete' || e.key === 'Backspace') del(); else if (ar) nudge(ar[0] * (e.shiftKey ? 10 : 1), ar[1] * (e.shiftKey ? 10 : 1)); else if (e.key === 'Escape' && sel >= 0) { if (ptEdit) setPts(false); else select(-1); } else if (c) return; else { if (!/^(Tab|Enter| |Shift)$/.test(e.key)) e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  /* ---------- แผงคุณสมบัติ ---------- */
  function swatches(list, cur, key) { return list.map(([v, hex, nm]) => `<button class="sw${v === '' ? ' none' : ''}${(cur || '') === v ? ' on' : ''}" title="${nm}" data-sw="${key}" data-v="${v}" style="${hex ? 'background:' + hex : ''}"></button>`).join('') + `<input type="color" data-swc="${key}" value="${/^#/.test(cur || '') ? cur : '#888888'}" title="สีอื่น" style="width:34px;height:28px;padding:0;border:0">`; }
  const headSpec = (w, L) => { L = L || Math.max(9, w * 4.5); return [L, L * .42, L * .78, .2, L * .7].map(x => Math.round(x * 100) / 100).join(','); };
  function fields(o, adv) { // adv = ค่าพิกัด/ขนาดที่เป็นตัวเลข
    const t = T[o.k] || ['คำสั่ง', 0, []]; let h = ''; const N = (lab, a, v, x) => `<div class="fr"><label>${lab}</label><input type="number" step="any" ${a} value="${v}" ${x || ''}></div>`;
    if (o.k === '?') return adv ? '' : `<div class="fr"><input type="text" data-f="raw" value="${esc(o.raw)}"></div>`;
    if (adv && o.P) { const mv = t[1] === 'n' && o.P.length > (o.k === 'poly' ? 3 : 2), M = o.P.length > 40; h += `<div class="fr"><label>${o.k === 'rect' ? 'มุมตรงข้าม' : 'ตำแหน่ง'}</label>${M ? `<span class="wbhint">${o.P.length} จุด · ลากแก้บนรูปด้วยปุ่ม “แก้จุด”</span>` : o.P.map((p, j) => `<span class="pt"><small>${o.P.length > 1 ? j + 1 + '.' : ''}x</small><input type="number" step="any" data-px="${j}" value="${r3(p[0])}"><small>y</small><input type="number" step="any" data-py="${j}" value="${r3(p[1])}">${mv ? `<button class="tb" data-pdel="${j}" title="ลบจุดนี้">✕</button>` : ''}</span>`).join(' ')}${t[1] === 'n' ? '<button class="tb" data-padd="1">+ เพิ่มจุด</button>' : ''}</div>`; }
    t[2].forEach(f => {
      const [key, lab] = f.split(':');
      if (adv) {
        if (key === 'r') h += N(lab, 'min="0" data-o="r"', o.opt.r || '', 'placeholder="ปกติ"');
        if (key === 'rad') h += N('รัศมี', 'min="0" data-f="rad"', o.rad || 1);
        if (key === 'ell') h += N('รัศมีแนวนอน', 'data-rr="0"', r3(o.rr[0])) + N('รัศมีแนวตั้ง', 'data-rr="1"', r3(o.rr[1]));
        if (key === 'arc') { const a = o.arcv || ['2', '1', '0', '180']; h += N('รัศมีแนวนอน', 'data-arc="0"', a[0]) + N('รัศมีแนวตั้ง', 'data-arc="1"', a[1]) + N('มุมเริ่ม (องศา)', 'data-arc="2"', a[2]) + N('มุมจบ (องศา)', 'data-arc="3"', a[3]); }
        if (key === 'from') h += `<div class="fr"><label>ช่วง x</label><input type="number" step="any" data-o="from" value="${o.opt.from ?? ''}" placeholder="สุดขอบ"> ถึง <input type="number" step="any" data-o="to" value="${o.opt.to ?? ''}" placeholder="สุดขอบ"></div>`;
        if (key === 'hs') { const z = o.opt.he || o.opt.hs; if (z) h += N('ขนาดหัวลูกศร', 'min="3" data-hd="1"', num(String(z).split(',')[0])); }
        return;
      }
      if (key === 'text') h += `<div class="fr"><label>${lab}</label><input type="text" data-f="rest" value="${esc(o.rest || '')}"></div>`;
      if (key === 'c') h += `<div class="fr"><label>สี</label>${swatches(COLS, o.c, 'c')}</div>`;
      if (key === 'fill') h += `<div class="fr"><label>สีพื้น</label>${swatches(FILLS, o.opt.fill || '', 'fill')}</div>`;
      if (key === 'w') h += N('ความหนา', 'min="0" data-o="w"', o.opt.w || '', 'placeholder="ปกติ"');
      if (key === 'size') h += N(o.k === 'person' ? 'ขนาด' : 'ขนาดตัวอักษร', 'min="4" data-o="size"', o.opt.size || '', 'placeholder="ปกติ"');
      if (['dash', 'open', 'bold', 'shadow', 'arrow', 'hs'].includes(key)) h += `<label style="margin-right:12px;font-size:15px;white-space:nowrap"><input type="checkbox" data-fl="${key}" ${(key === 'arrow' ? o.flags.arrow || o.opt.he : key === 'hs' ? o.opt.hs : o.flags[key] || (key === 'dash' && o.opt.dash)) ? 'checked' : ''}> ${{ dash: 'เส้นประ', arrow: 'หัวลูกศรปลาย', hs: 'หัวลูกศรต้น', open: 'จุดโปร่ง', bold: 'ตัวหนา', shadow: 'เงา' }[key]}</label>`;
      const SEL = (a, L, cur) => `<select data-o="${a}">${L.map(([v, n]) => `<option value="${v}"${cur === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
      if (key === 'pos') h += `<div class="fr"><label>ตำแหน่งชื่อ</label>${SEL('pos', [['ne', 'บนขวา'], ['nw', 'บนซ้าย'], ['se', 'ล่างขวา'], ['sw', 'ล่างซ้าย'], ['n', 'บน'], ['s', 'ล่าง'], ['e', 'ขวา'], ['w', 'ซ้าย']], o.opt.pos || 'ne')}</div>`;
      if (key === 'anchor') h += `<div class="fr"><label>จัดข้อความ</label>${SEL('anchor', [['middle', 'กึ่งกลาง'], ['start', 'ชิดซ้าย'], ['end', 'ชิดขวา']], o.opt.anchor || 'middle')}</div>`;
      if (key === 'expr') h += `<div class="fr"><label>y =</label><input type="text" data-f="expr" value="${esc(o.expr || '')}" placeholder="เช่น x^2 - 2x + 1"></div><div class="fr"><label>ช่วง x</label><input type="number" step="any" data-f="a" value="${o.a}" placeholder="สุดขอบ"> ถึง <input type="number" step="any" data-f="b" value="${o.b}" placeholder="สุดขอบ"></div>`;
      if (key === 'axes') { const a = o.ax || [-3, 3, -3, 3]; h += `<div class="fr"><label>แกน x</label><input type="number" step="any" data-ax="0" value="${a[0]}"> ถึง <input type="number" step="any" data-ax="1" value="${a[1]}"></div><div class="fr"><label>แกน y</label><input type="number" step="any" data-ax="2" value="${a[2]}"> ถึง <input type="number" step="any" data-ax="3" value="${a[3]}"></div>`; }
      if (key === 'tree') h += `<div class="fr"><label>กิ่งแต่ละชั้น</label><input type="text" data-f="lv" value="${esc(o.lv || '')}" placeholder="H,T ; H,T"></div><div class="fr"><label>แบบ</label>${SEL('mode', [['edge', 'ชื่ออยู่บนกิ่ง'], ['node', 'ชื่ออยู่ในวงกลม']], o.opt.mode === 'node' ? 'node' : 'edge')}</div><div class="fr"><label>ผลลัพธ์ปลายกิ่ง</label><input type="text" data-o="out" value="${esc(o.opt.out || '')}" placeholder="คั่นด้วย ;"></div><label><input type="checkbox" data-fl="outbox" ${o.flags.outbox ? 'checked' : ''}> กล่องว่างท้ายกิ่ง</label>`;
      if (key === 'note') h += `<div class="fr"><input type="text" data-f="note" value="${esc(o.note || '')}"></div>`;
    });
    if (adv && /^(rect|ellipse|arc|text|person)$/.test(o.k)) h += N('หมุน (องศา)', 'data-o="rot"', o.opt.rot || '', 'placeholder="0"');
    return h;
  }
  const QK = { text: ['ข้อความ', 'rest'], pt: ['ชื่อจุด', 'rest'], node: ['ชื่อในวงกลม', 'rest'], rect: ['ข้อความในกล่อง', 'rest'], f: ['กราฟ y =', 'expr'], tree: ['กิ่งแต่ละชั้น', 'lv'] };
  function quick() { // ค่าที่แก้บ่อย (ข้อความ ชื่อจุด สูตรกราฟ) รวมไว้ด้านบน ไม่ต้องยุ่งกับพิกัด
    const box = $('#wbQuick'); if (!box) return; if (box.contains(document.activeElement)) return;
    let h = '', n = 0;
    objs.forEach((o, i) => { if (o.k === '#') { if (o.note) h += `<div class="qh">${esc(o.note)}</div>`; return; } const q = QK[o.k]; if (!q) return; const v = o[q[1]] || ''; if (!v && o.k !== 'text' && o.k !== 'f') return; n++; h += `<label>${q[0]}</label><input type="text" data-q="${i}" data-qf="${q[1]}" value="${esc(v)}">`; });
    h = h.replace(/(<div class="qh">[^<]*<\/div>)+(?=<div class="qh">|$)/g, '');
    box.innerHTML = n ? `<div class="wbq-t">ข้อความและสูตรในรูป </div><div class="wbq">${h}</div>` : '';
    const tx = $('.wbtex'); if (tx) tx.style.display = n ? '' : 'none';
  }
  const wrapF = (o, h, ttl) => h ? `<div class="wbr p on" data-i="${sel}">${ttl ? `<h4>${(T[o.k] || ['คำสั่ง'])[0]}</h4>` : ''}<div class="wf">${h}</div></div>` : '';
  function advSync() { const a = $('#wbAdv'), d = $('.wbe details.wbadv'), o = objs[sel]; if (!a || !d.open) return; a.innerHTML = o ? wrapF(o, fields(o, true)) : ''; }
  function cards() { const c = $('#wbCards'), d = $('.wbe details.wbadv'); if (!c || !d.open) return;
    c.innerHTML = objs.map((o, i) => `<div class="wbr${i === sel ? ' on' : ''}" data-i="${i}"><div class="wh"><b>${(T[o.k] || ['คำสั่ง'])[0]}</b><span class="sum">${esc(sumOf(o))}</span><button data-mv="-1" title="ไปข้างหลัง">↑</button><button data-mv="1" title="มาข้างหน้า">↓</button></div></div>`).join(''); const x = $('.wbr.on', c); if (x) { const top = x.offsetTop - c.offsetTop; if (top < c.scrollTop || top > c.scrollTop + c.clientHeight - 40) c.scrollTop = top - 60; } markOv(); }
  function panel() { const p = $('#wbProp'), o = objs[sel]; if (!p) return; p.innerHTML = o ? wrapF(o, fields(o), 1) : '<p class="wbhint">แตะวัตถุในรูปเพื่อแก้ไข</p>'; advSync(); cards(); quick(); bar(); }
  function markOv() { const m = li2o(), bad = new Set((window.__wbOv || []).map(l => m[l])); $$('#wbCards .wbr').forEach(c => c.classList.toggle('ov', bad.has(+c.dataset.i))); }
  function newObj(k) {
    const F = frame(), cx = r2((F.x0 + F.x1) / 2), cy = r2((F.y0 + F.y1) / 2), dx = r2((F.x1 - F.x0) / 6), dy = r2((F.y1 - F.y0) / 6);
    const o = { k, opt: {}, flags: {}, c: '' };
    if (k === '#') return { k, note: 'หัวข้อ' };
    if (k === 'f') return Object.assign(o, { expr: 'x^2', a: '', b: '', c: 'or' });
    if (k === 'axes') return Object.assign(o, { ax: [r2(F.x0 + dx / 2), r2(F.x1 - dx / 2), r2(F.y0 + dy / 2), r2(F.y1 - dy / 2)] });
    if (k === 'tree') return Object.assign(o, { lv: 'H,T ; H,T', opt: { at: `(${r2(F.x0 + dx / 2)},${r2(F.y1 - dy / 2)})`, w: r2(dx * 4), h: r2(dy * 4) } });
    const P = { pt: [[cx, cy]], text: [[cx, cy]], node: [[cx, cy]], person: [[cx, cy]], circle: [[cx, cy]], arc: [[cx, cy]], ellipse: [[cx, cy]], seg: [[cx - dx, cy], [cx + dx, cy]], line: [[cx - dx, cy - dy], [cx + dx, cy + dy]], smooth: [[cx - dx, cy], [cx, cy + dy], [cx + dx, cy]], curve: [[cx - dx, cy], [cx, cy + 2 * dy], [cx + dx, cy]], rect: [[cx - dx, cy - dy], [cx + dx, cy + dy]], poly: [[cx - dx, cy - dy], [cx + dx, cy - dy], [cx, cy + dy]] }[k];
    o.P = P.map(p => p.map(r2)); o.rest = { pt: 'A', text: 'ข้อความ', node: 'A' }[k] || '';
    if (k === 'circle') o.rad = String(r2(Math.min(dx, dy))); if (k === 'arc') o.arcv = [String(dx), String(dy / 2), '0', '180'];
    if (k === 'ellipse') o.rr = [dx, dy];
    return o;
  }

  const _lp = libPrev; libPrev = function () { const r = _lp.apply(this, arguments); if (isWB() && ta && document.contains(ta)) { draw(); later(); bar(); } return r; };

  /* ---------- เปิดตัวแก้ ---------- */
  function build() { src0 = ta.value; objs = normalize(load(src0), frame()); sel = -1; ptEdit = false; pv = -1; }
  const _le = libEnhance;
  libEnhance = function () {
    _le.apply(this, arguments);
    const form = $('#lbForm'), dlg = $('#dLib .dlg'), wb = isWB(); form.classList.toggle('wbmode', wb); dlg.classList.toggle('wbed', wb); dlg.classList.toggle('wbx', wb && !!libTarget); ta = null; drag = null; clearTimeout(hT); hT = 0;
    if (!wb) return;
    ta = $('#lbForm [data-k="src"]'); if (!ta) return; zoom = 1; hist = []; hx = -1; build();
    const srcRow = ta.closest('.row'), rows = $$('#lbForm > .row').filter(r => r !== srcRow), help = $('#lbForm .fnhelpbox'); if (help) help.remove();
    const ed = document.createElement('div'); ed.className = 'wbe';
    const TEXB = [['a/b', '\\frac{|}{}', 'เศษส่วน'], ['√', '\\sqrt{|}', 'รากที่สอง'], ['x²', '^{|}', 'ตัวยก'], ['x₁', '_{|}', 'ตัวห้อย'], ['v→', '\\vec{|}', 'เวกเตอร์'], ['A̅B̅', '\\overline{|}', 'ขีดบน'], ['θ', '\\theta '], ['α', '\\alpha '], ['β', '\\beta '], ['π', '\\pi '], ['Δ', '\\Delta '], ['μ', '\\mu '], ['λ', '\\lambda '], ['ω', '\\omega '], ['°', '^\\circ '], ['×', '\\times '], ['·', '\\cdot '], ['≤', '\\le '], ['≥', '\\ge '], ['≠', '\\ne '], ['≈', '\\approx '], ['หน่วย', '\\ \\mathrm{|}', 'หน่วย (ตัวตรง) เช่น m/s']];
    ed.innerHTML = `<div id="wbProp"></div><div class="wbtex">${TEXB.map(([n, v, t], i) => `<button type="button" data-tex="${i}" title="${t || v.trim()}">${n}</button>`).join('')}</div><div id="wbQuick"></div>
<details class="wbadv"><summary>ปรับละเอียด</summary><div id="wbAdv"></div><div id="wbCards" style="max-height:260px;overflow:auto"></div><button class="tb" data-wb="code">แก้แบบโค้ด</button><textarea class="wbcode" style="display:none"></textarea></details>
<details class="wbframe"><summary>ขนาดรูป แกน และเส้นตาราง</summary></details>
<div class="wbtop" style="margin-top:10px">ตัวอักษรในรูป <button class="tb" data-wb="tsm" title="เล็กลง">A−</button><b id="wbTs" style="min-width:3em;text-align:center">${(parseFloat(fval('ts')) || 100)}%</b><button class="tb" data-wb="tsp" title="ใหญ่ขึ้น">A+</button></div>`;
    srcRow.style.display = 'none'; form.insertBefore(ed, form.firstChild); rows.forEach(r => $('details.wbframe', ed).appendChild(r));
    $('details.wbadv', ed).addEventListener('toggle', () => { advSync(); cards(); });
    // ปุ่มแทรกสมการ LaTeX ลงช่องข้อความที่กำลังพิมพ์
    let lastIn = null; ed.addEventListener('focusin', e => { const t = e.target; if (t.dataset.q !== undefined && +t.dataset.q !== sel) { sel = +t.dataset.q; ptEdit = false; overlay(); bar(); const p = $('#wbProp'); p.innerHTML = wrapF(objs[sel], fields(objs[sel]), 1); advSync(); } if (t.matches('input[type=text]') && (t.dataset.qf === 'rest' || t.dataset.f === 'rest')) lastIn = t; });
    $('.wbtex', ed).addEventListener('pointerdown', e => { const b = e.target.closest('[data-tex]'); if (!b) return; e.preventDefault();
      const t = lastIn && ed.contains(lastIn) ? lastIn : $('#wbProp input[data-f="rest"]', ed) || $('#wbQuick input[data-qf="rest"]', ed); if (!t) return;
      const v = TEXB[+b.dataset.tex][1], a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a, selTxt = t.value.slice(a, z), at = v.indexOf('|');
      const ins = at < 0 ? v : v.slice(0, at) + selTxt + v.slice(at + 1); t.value = t.value.slice(0, a) + ins + t.value.slice(z);
      const cp = at < 0 ? a + ins.length : a + at + selTxt.length; t.focus(); try { t.setSelectionRange(cp, cp); } catch (err) { } lastIn = t; t.dispatchEvent(new Event('input', { bubbles: true })); });
    const code = $('.wbcode', ed);
    ed.onclick = e => {
      const b = e.target.closest('button'), card = e.target.closest('.wbr'); if (!b && !card) return; const wbk = b && b.dataset.wb;
      if (wbk === 'tsm' || wbk === 'tsp') { const inp = $('#lbForm [data-k="ts"]'); if (inp) { commit(); inp.value = String(Math.min(300, Math.max(30, (parseFloat(inp.value) || 100) + (wbk === 'tsp' ? 10 : -10)))); $('#wbTs', ed).textContent = inp.value + '%'; libPrev(); commit(); } return; }
      if (wbk === 'code') { const on = code.style.display === 'none'; code.style.display = on ? 'block' : 'none'; $('#wbCards').style.display = on ? 'none' : ''; b.textContent = on ? 'เสร็จ' : 'แก้แบบโค้ด'; if (on) { code.value = ta.value; code.dataset.v = ta.value; } else if (code.value !== code.dataset.v) { ta.value = code.value; objs = normalize(load(ta.value), frame()); src0 = ta.value; sel = -1; libPrev(); panel(); commit(); } return; }
      if (!card) return; const i = +card.dataset.i, o = objs[i]; if (!o) return;
      if (b && b.dataset.mv) { commit(); const j = i + +b.dataset.mv; if (j < 0 || j >= objs.length) return; [objs[i], objs[j]] = [objs[j], objs[i]]; sel = j; push(true); commit(); return; }
      if (b && b.dataset.sw) { commit(); const k = b.dataset.sw, v = b.dataset.v; if (k === 'c') o.c = v; else o.opt[k] = v; push(true); commit(); return; }
      if (b && b.dataset.padd) { commit(); const l = o.P[o.P.length - 1], F = frame(); o.P.push([l[0] + 20 / F.sx, l[1]]); push(true); commit(); return; }
      if (b && b.dataset.pdel) { commit(); o.P.splice(+b.dataset.pdel, 1); push(true); commit(); return; }
      if (!b && e.target.closest('.wh')) select(i === sel ? -1 : i);
    };
    ed.addEventListener('input', e => {
      const t = e.target; if (t === code) { e.stopPropagation(); return; }
      if (t.dataset.q !== undefined) { const o = objs[+t.dataset.q]; if (o) { o[t.dataset.qf] = t.value; e.stopPropagation(); push(); const p = $('#wbProp [data-f="' + t.dataset.qf + '"]'); if (p) p.value = t.value; } return; }
      const card = t.closest('.wbr'); if (!card) return; const o = objs[+card.dataset.i], d = t.dataset, v = num(t.value || 0); if (!o) return;
      if (d.fl || t.tagName === 'SELECT') { e.stopPropagation(); return; }
      if ((d.px || d.py || d.arc || d.ax || d.rr) !== undefined && !isFinite(v)) { e.stopPropagation(); return; }
      if (d.px !== undefined) o.P[+d.px][0] = v; else if (d.py !== undefined) o.P[+d.py][1] = v;
      else if (d.rr !== undefined) { if (v > 0) o.rr[+d.rr] = v; }
      else if (d.hd) { if (v >= 1) ['he', 'hs'].forEach(k => { if (o.opt[k]) { const a = o.opt[k].split(',').map(Number), f = v / a[0]; o.opt[k] = a.map((x, j) => j === 3 || j === 5 ? x : Math.round(x * f * 100) / 100).join(','); } }); }
      else if (d.f) o[d.f] = t.value; else if (d.o) o.opt[d.o] = t.value; else if (d.arc !== undefined) { o.arcv = o.arcv || ['2', '1', '0', '180']; o.arcv[+d.arc] = t.value; }
      else if (d.ax !== undefined) { o.ax = o.ax || [0, 0, 0, 0]; o.ax[+d.ax] = v; }
      else if (d.swc) { if (d.swc === 'c') o.c = t.value; else o.opt[d.swc] = t.value; }
      else return;
      e.stopPropagation(); push(); quick();
    }, true);
    ed.addEventListener('change', e => { const t = e.target, card = t.closest('.wbr'); if (t === code || t.dataset.q !== undefined) { e.stopPropagation(); return; } if (!card) return; const o = objs[+card.dataset.i], f = t.dataset.fl; if (!o) return; e.stopPropagation();
      if (f) { if (f === 'arrow' || f === 'hs') { const k = f === 'arrow' ? 'he' : 'hs', z = o.opt.he || o.opt.hs; if (t.checked) { if (f === 'arrow' && !z) o.flags.arrow = 1; else o.opt[k] = headSpec(+(o.opt.w || 2.2), z && num(z.split(',')[0])); } else { delete o.opt[k]; if (f === 'arrow') delete o.flags.arrow; } } else if (t.checked) o.flags[f] = 1; else { delete o.flags[f]; delete o.opt[f]; } push(); advSync(); commit(); }
      else if (t.tagName === 'SELECT' && t.dataset.o) { o.opt[t.dataset.o] = t.value; push(); commit(); } else commit(); }, true);
    open0 = JSON.stringify(vals()); commit(); panel();
  };
  // ไม่ได้แก้อะไร → ปิดเฉย ๆ ไม่เขียนทับรูปในเอกสาร
  const ok = $('#lbOk'), _ok = ok.onclick; ok.onclick = function () { if (live()) { commit(); if (libTarget && JSON.stringify(vals()) === open0) { closeDlg('#dLib'); return; } } return _ok.apply(this, arguments); };
  // แก้ค้างอยู่ คลิกพลาดนอกหน้าต่าง → ไม่ปิดทิ้ง
  $('#dLib').addEventListener('mousedown', e => { if (e.target.id === 'dLib' && live() && JSON.stringify(vals()) !== open0) e.stopImmediatePropagation(); }, true);
  const _od = openDlg; openDlg = function (s) { const r = _od.apply(this, arguments); if (s === '#dLib' && isWB() && ta) requestAnimationFrame(() => draw(true)); return r; };
  addEventListener('resize', () => { if (live()) draw(true); });
  window.WBE = { parse, ser, load, lineOf, normalize, get objs() { return objs; }, get sel() { return sel; }, get K() { return K; }, handles: () => $$('#lbPrev [data-h]').map(h => h.dataset.h) };
})();
