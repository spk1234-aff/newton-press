'use strict';
/* ===================== ป้ายแสดงความยินดี (30 พ.ย. 2569) =====================
   doc.settings.tpl = 'banner' · หน้า 1080×1080 วาดด้วย canvas (ภาพบนจอ = ภาพที่ส่งออก) · ส่งออก PNG 2160×2160
   settings.banner = { mode:'s'|'g' (เดี่ยว/กลุ่ม–คู่), rank:'1'|'2'|'3'|'0', medal:'g'|'s'|'b', t1, t2, lv:'ต้น'|'ปลาย'|'',
     score, groups:[{label,names[]}] (กลุ่มรายชื่อ ตั้งหัวข้อเอง), icons:[{k|src,x,y,w,h,col}], off:{s:{key:{dx,dy,s}},g:{…}} (ตำแหน่ง/ขนาดที่ลากย้าย), sp:{t,l,g} (ระยะบรรทัด/ระยะห่าง), ph (ความสูงกรอบรูปแบบเดี่ยว 330–520), photo:{src,w,h}, crop:{s:{z,cx,cy}, g:{…}}, head:{h1,h2,h3,h4,logo} }
   ข้อมูลทุกช่องใช้ร่วมกันทั้ง 2 แบบ → สลับแบบได้ข้อมูลไม่หาย · กรอบรูปเก็บแยกตามแบบ
   หัวป้าย + โลโก้ ตั้งครั้งเดียว (localStorage) ป้ายใหม่ทุกป้ายใช้ค่านี้ และคัดลอกลงไฟล์ด้วย
   ตัวอักษรไทย: วางเส้นฐานแบบเดียวกับ CSS (line-height ≥ 1.25) และตรวจกรอบจริงของตัวอักษรทุกบรรทัดด้วย bannerCheck() */
(function () {
  const S = 1080, IN = 14, F = 'THS';
  const C = { navy: '#0B2A6F', gold: '#C9A227', gold2: '#E2C35C', goldD: '#8A6A0A', bg: '#EEF3FC', ink: '#1D2B4A', sub: '#34466E', blue2: '#2F55A8' };
  const MEDAL = { g: ['ทอง', '#C9A227', '#F6DB82'], s: ['เงิน', '#A7B3C7', '#E4E9F2'], b: ['ทองแดง', '#A86A32', '#EDBE90'] };
  const RANK = { '1': 'รางวัลชนะเลิศ', '2': 'รางวัลรองชนะเลิศ อันดับ ๑', '3': 'รางวัลรองชนะเลิศ อันดับ ๒' };
  const LV = { 'ต้น': 'ระดับชั้น ม.๑–ม.๓', 'ปลาย': 'ระดับชั้น ม.๔–ม.๖' };
  const HKEY = 'np-banner-head';
  const isBanner = () => !!(doc && doc.settings && doc.settings.tpl === 'banner');
  window.isBanner = isBanner;
  const thd = s => String(s == null ? '' : s).replace(/[0-9]/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]);
  const defHead = () => ({ h1: 'ขอแสดงความยินดี', h2: 'นักเรียนโรงเรียนโซ่พิสัยพิทยาคม', h3: 'งานศิลปหัตถกรรมนักเรียน ครั้งที่ ๗๔ ระดับเขตพื้นที่', h4: 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษาบึงกาฬ ปีการศึกษา ๒๕๖๙', logo: '' });
  function savedHead() { try { return Object.assign(defHead(), JSON.parse(localStorage.getItem(HKEY) || '{}')); } catch (e) { return defHead(); } }
  const defBanner = mode => ({ mode: mode || 's', rank: '1', medal: 'g', t1: '', t2: '', lv: 'ปลาย', score: '', groups: [{ label: 'นักเรียน', names: [''] }, { label: 'ครูผู้ฝึกสอน', names: [''] }], icons: [], off: { s: {}, g: {} }, sp: { t: 1.25, l: 1.25, g: 6 }, ph: 460, photo: null, crop: {}, head: savedHead() });
  function BN() { const s = doc.settings; if (!s.banner) s.banner = defBanner(); const b = s.banner; if (!b.head) b.head = savedHead(); if (!b.crop) b.crop = {}; if (!Array.isArray(b.groups)) { b.groups = [{ label: 'นักเรียน', names: (b.stu || ['']).slice() }, { label: 'ครูผู้ฝึกสอน', names: (b.tea || ['']).slice() }]; delete b.stu; delete b.tea; } b.groups.forEach(g => { if (!Array.isArray(g.names)) g.names = ['']; }); if (!Array.isArray(b.icons)) b.icons = []; if (!b.off) b.off = { s: {}, g: {} }; return b; }
  const list = a => (a || []).map(x => String(x || '').trim()).filter(Boolean);
  const award = b => b.rank === '0' ? 'ระดับเหรียญ' + MEDAL[b.medal || 'g'][0] : RANK[b.rank] || RANK['1'];
  const scoreTxt = b => { let s = String(b.score || '').trim(); if (/^\d+(\.\d+)?$/.test(s)) s = (+s).toFixed(2); return thd(s); };
  const metaLine = b => [LV[b.lv] || '', b.score ? 'คะแนน ' + scoreTxt(b) : ''].filter(Boolean).join(' · ');

  /* ---------- รูป (โหลดครั้งเดียว) ---------- */
  const IMG = {};
  function img(src) { if (!src) return null; let o = IMG[src]; if (!o) { o = IMG[src] = new Image(); o.src = src; } return o.complete && o.naturalWidth ? o : null; }
  function waitImg(src) { if (!src) return Promise.resolve(); img(src); const o = IMG[src]; return o.complete ? Promise.resolve() : new Promise(r => { o.onload = o.onerror = r; }); }
  const logoSrc = b => b.head.logo || NP_ASSET['img/logo-school.webp'];
  async function ready(b) { try { await Promise.all([document.fonts.load(`700 40px ${F}`), document.fonts.load(`400 40px ${F}`)]); } catch (e) { } await Promise.all([waitImg(logoSrc(b)), waitImg(b.photo && b.photo.src)]); }

  /* ---------- เครื่องมือวาด ---------- */
  let REC = [];
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const font = (c, fs, w) => { c.font = `${w || 400} ${fs}px ${F}`; };
  function tw(c, s, fs, w) { font(c, fs, w); return c.measureText(s).width; }
  function fit(c, s, fs, w, maxW, min) { while (fs > (min || 16) && tw(c, s, fs, w) > maxW) fs -= 1; return fs; }
  // บรรทัดเดียว: top = ขอบบนกล่องบรรทัด · เส้นฐานแบบ CSS (ascent 1.291em, descent 0.719em ของ TH Sarabun New)
  function line(c, s, x, top, fs, o) {
    o = o || {}; const lh = o.lh || 1.25; font(c, fs, o.w); c.fillStyle = o.color || C.navy; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    const base = top + lh * fs / 2 + 0.2856 * fs; c.fillText(s, x, base);
    if (o.lim && s.trim()) { const m = c.measureText(s), T2 = (r) => { const a = tp(r[0], r[1]), z = tp(r[2], r[3]); return [a[0], a[1], z[0], z[1]]; }; REC.push({ s, box: T2([x - m.actualBoundingBoxLeft, base - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, base + m.actualBoundingBoxDescent]), lim: T2(o.lim) }); }
    return lh * fs;
  }
  // ป้ายเม็ดยา: คืนความกว้าง
  function pill(c, s, x, y, fs, o) {
    const padX = o.padX || 26, padT = o.padT == null ? 4 : o.padT, bw = o.border || 0, lh = o.lh || 1.55, w = tw(c, s, fs, 700) + padX * 2 + bw * 2, h = fs * lh + padT + bw * 2;
    if (o.shadow) { c.save(); c.shadowColor = o.shadow; c.shadowBlur = 12; c.shadowOffsetY = 4; }
    c.fillStyle = o.bg; rr(c, x, y, w, h, h / 2); c.fill(); if (o.shadow) c.restore();
    if (bw) { c.strokeStyle = o.bc; c.lineWidth = bw; rr(c, x + bw / 2, y + bw / 2, w - bw, h - bw, (h - bw) / 2); c.stroke(); }
    line(c, s, x + bw + padX, y + bw + padT, fs, { w: 700, color: o.color, lh, lim: [x, y, x + w, y + h] });
    return { w, h };
  }
  function star(c, cx, cy, R, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } c.closePath(); c.fillStyle = col; c.fill(); }
  function trophy(c, x, y, w, h, shadow) {
    const s = Math.min(w / 120, h / 140); c.save(); c.translate(x + (w - 120 * s) / 2, y + (h - 140 * s) / 2); c.scale(s, s);
    if (shadow) { c.shadowColor = 'rgba(122,90,12,0.35)'; c.shadowBlur = 10; c.shadowOffsetY = 6; }
    const g = c.createLinearGradient(0, 0, 120, 140); g.addColorStop(0, '#FFF1B8'); g.addColorStop(.45, '#E2C35C'); g.addColorStop(1, '#A9801A');
    c.strokeStyle = g; c.lineWidth = 7; c.lineCap = 'round';
    c.stroke(new Path2D('M32 30 H14 C8 30 8 40 11 48 C16 62 26 68 34 70')); c.stroke(new Path2D('M88 30 H106 C112 30 112 40 109 48 C104 62 94 68 86 70'));
    c.fillStyle = g; c.fill(new Path2D('M28 18 H92 V54 C92 80 76 94 60 96 C44 94 28 80 28 54 Z'));
    c.shadowColor = 'transparent';
    c.fillStyle = '#F6DB82'; rr(c, 26, 14, 68, 8, 3); c.fill();
    c.globalAlpha = .9; c.fillStyle = '#fff'; c.fill(new Path2D('M60 36 L65 49 L79 49 L68 57 L72 71 L60 63 L48 71 L52 57 L41 49 L55 49 Z')); c.globalAlpha = 1;
    c.fillStyle = g; c.fillRect(54, 95, 12, 16); rr(c, 40, 110, 40, 9, 3); c.fill();
    c.fillStyle = '#7A5A0C'; rr(c, 32, 119, 56, 17, 3); c.fill(); c.fillStyle = '#E2C35C'; rr(c, 44, 123, 32, 9, 2); c.fill();
    [[10, 12, 3, '#fff'], [112, 8, 2.5, '#E2C35C'], [116, 96, 3, '#fff']].forEach(([a, b2, r, col]) => { c.beginPath(); c.arc(a, b2, r, 0, 7); c.fillStyle = col; c.fill(); });
    c.restore();
  }
  function medal(c, x, y, w, h, lvl) {
    const [, c1, c2] = MEDAL[lvl] || MEDAL.g, s = Math.min(w / 40, h / 48); c.save(); c.translate(x + (w - 40 * s) / 2, y + (h - 48 * s) / 2); c.scale(s, s);
    c.fillStyle = C.navy; c.fill(new Path2D('M8 0 H17 L22 14 H13 Z')); c.fillStyle = C.blue2; c.fill(new Path2D('M32 0 H23 L18 14 H27 Z'));
    c.beginPath(); c.arc(20, 31, 15, 0, 7); c.fillStyle = c1; c.fill(); c.beginPath(); c.arc(20, 31, 11, 0, 7); c.fillStyle = c2; c.fill();
    c.fillStyle = '#fff'; c.fill(new Path2D('M20 23 L22.5 28.5 L28.5 29 L24 33 L25.3 39 L20 36 L14.7 39 L16 33 L11.5 29 L17.5 28.5 Z'));
    c.restore();
  }
  function laurel(c, x, y, flip) { // 34×90
    c.save(); c.translate(x + (flip ? 34 : 0), y); c.scale(flip ? -.5625 : .5625, .5625); c.translate(flip ? 0.6 : 0.6, 0);
    c.strokeStyle = C.gold2; c.lineWidth = 4; c.stroke(new Path2D('M50 155 C20 120 15 60 40 5')); c.fillStyle = C.gold2;
    [[38, 140, -40], [54, 132, 40], [26, 112, -30], [42, 104, 45], [18, 82, -20], [36, 74, 45], [20, 50, -10], [38, 44, 50], [34, 16, 20]].forEach(([a, b2, r]) => { c.beginPath(); c.ellipse(a, b2, 6, 14, r * Math.PI / 180, 0, 7); c.fill(); });
    c.restore();
  }
  function spark(c, x, y, s, col) { c.fillStyle = col; c.fill(new Path2D(`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`)); }

  /* ---------- พื้นหลัง (พิกัดภายในกรอบ 1052 เหมือนต้นฉบับ) ---------- */
  function background(c, single) {
    c.save(); c.translate(IN, IN); const Wd = 1052;
    c.fillStyle = C.bg; c.fillRect(0, 0, Wd, Wd);
    c.beginPath(); for (let v = 0; v <= Wd; v += 26) { c.moveTo(v + .5, 0); c.lineTo(v + .5, Wd); c.moveTo(0, v + .5); c.lineTo(Wd, v + .5); } c.strokeStyle = '#C7D5EF'; c.lineWidth = 1; c.stroke();
    c.beginPath(); for (let v = 0; v <= Wd; v += 130) { c.moveTo(v + .7, 0); c.lineTo(v + .7, Wd); c.moveTo(0, v + .7); c.lineTo(Wd, v + .7); } c.strokeStyle = '#AFC2E6'; c.lineWidth = 1.4; c.stroke();
    const rg = c.createLinearGradient(0, Wd, 0, 240); rg.addColorStop(0, 'rgba(226,195,92,0.35)'); rg.addColorStop(1, 'rgba(226,195,92,0)'); c.fillStyle = rg;
    [[120, 220], [380, 450], [600, 670], [830, 930]].forEach(([a, b2]) => { c.beginPath(); c.moveTo(526, Wd); c.lineTo(a, 240); c.lineTo(b2, 240); c.closePath(); c.fill(); });
    const wg = c.createRadialGradient(526, Wd * .58, 0, 526, Wd * .58, Wd * .62 * 1.0); wg.addColorStop(0, 'rgba(255,255,255,0.92)'); wg.addColorStop(.6, 'rgba(255,255,255,0.55)'); wg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = wg; c.fillRect(0, 0, Wd, Wd);
    const FM = single ? [[60, 330, 30, -6, 'a² + b² = c²'], [380, 340, 28, 4, '∑ k = n(n+1)/2'], [660, 1000, 30, 3, 'E'], [40, 990, 32, -3, 'f(x) = ax² + bx + c']] : [[60, 1000, 30, -4, 'a² + b² = c²'], [760, 990, 30, 3, 'E']];
    c.fillStyle = C.navy; c.globalAlpha = .10; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    FM.forEach(([x, y, s, r, t]) => { c.save(); c.translate(x, y); c.rotate(r * Math.PI / 180); c.font = `italic ${s}px Georgia, 'Times New Roman', serif`; if (t === 'E') { c.fillText('e', 0, 0); const ew = c.measureText('e').width; c.font = `italic 20px Georgia, 'Times New Roman', serif`; c.fillText('iπ', ew, -s * .38); const iw = c.measureText('iπ').width; c.font = `italic ${s}px Georgia, 'Times New Roman', serif`; c.fillText(' + 1 = 0', ew + iw, 0); } else c.fillText(t, 0, 0); c.restore(); });
    c.globalAlpha = 1;
    [[70, 330, 14, C.gold2], [990, 300, 10, C.gold2], [1000, 640, 16, C.gold2], [1030, 470, 10, C.gold], [520, 1000, 9, C.gold2], [960, 980, 12, C.gold], [110, 960, 8, C.gold2]].forEach(a => spark(c, ...a));
    c.fillStyle = C.navy; c.fill(new Path2D('M0 1010 C200 975 360 1040 540 1012 C720 984 880 1030 1052 1000 V1052 H0 Z'));
    c.fillStyle = C.gold; c.fill(new Path2D('M0 1022 C210 992 360 1052 540 1026 C720 1000 880 1044 1052 1016 V1052 H0 Z'));
    c.fillStyle = C.navy; c.fill(new Path2D('M0 1034 C210 1008 360 1060 540 1040 C720 1018 880 1056 1052 1032 V1052 H0 Z'));
    c.restore();
  }
  /* ---------- หัวป้าย ---------- คืนค่า y ขอบล่าง */
  function header(c, b) {
    const H = b.head, top = IN, padT = 24, padB = 16, cw = 732, cx = IN + 22 + 126 + 14 + cw / 2;
    const h1 = 80 * 1.4 - 10, h2 = 36 * 1.25, h3 = 23 * 1.32, inner = h1 + h2 + h3 * 2, bot = top + padT + inner + padB + 6;
    c.fillStyle = C.navy; c.fillRect(IN, top, S - IN * 2, bot - top); c.fillStyle = C.gold2; c.fillRect(IN, bot - 6, S - IN * 2, 6);
    const lim = [IN, top, S - IN, bot - 6];
    c.save(); c.beginPath(); c.rect(IN, top, S - IN * 2, bot - top - 6); c.clip(); c.globalAlpha = .07;
    [[IN + 175, top + 6, 80, 'π'], [IN + 360, bot - 6 - 70 + 6, 70, 'Σ'], [S - IN - 330 - 60, top + 2, 70, '√x'], [S - IN - 170 - 60, bot - 6 - 76 + 6, 76, '∞']].forEach(([x, y, s, t]) => line(c, t, x, y, s, { w: 700, color: '#fff', lh: 1 }));
    c.restore();
    const midY = top + padT + inner / 2;
    const lg = img(logoSrc(b)); if (lg) { const sc = Math.min(126 / lg.naturalWidth, 149 / lg.naturalHeight), w = lg.naturalWidth * sc, h = lg.naturalHeight * sc; c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.drawImage(lg, IN + 22 + (126 - w) / 2, midY - h / 2, w, h); c.restore(); }
    trophy(c, S - IN - 26 - 118, midY - 69, 118, 138);
    let y = top + padT; const s1 = fit(c, H.h1 || '', 80, 700, cw - 88, 40), w1 = tw(c, H.h1 || '', s1, 700);
    laurel(c, cx - w1 / 2 - 10 - 34, y + (h1 - 90) / 2, false); laurel(c, cx + w1 / 2 + 10, y + (h1 - 90) / 2, true);
    line(c, H.h1 || '', cx, y - 10, s1, { w: 700, color: C.gold2, lh: 1.4, align: 'center', lim }); y += h1;
    line(c, H.h2 || '', cx, y, fit(c, H.h2 || '', 36, 700, cw, 20), { w: 700, color: '#fff', align: 'center', lim }); y += h2;
    line(c, H.h3 || '', cx, y, fit(c, H.h3 || '', 23, 400, cw, 14), { color: '#DCE5F7', lh: 1.32, align: 'center', lim }); y += h3;
    line(c, H.h4 || '', cx, y, fit(c, H.h4 || '', 23, 400, cw, 14), { color: '#DCE5F7', lh: 1.32, align: 'center', lim });
    return bot;
  }
  /* ---------- รูปถ่ายในกรอบ ---------- */
  function cropOf(b, m, fw, fh) {
    const P = b.photo; let k = b.crop[m];
    if (!k) { const z = m === 's' ? 1.6 : 1, v = view(P, fw, fh, z); k = { z, cx: .5, cy: m === 's' ? .5 : Math.max(.5, v.vh / 2) }; }
    return clampCrop(P, fw, fh, k);
  }
  function view(P, fw, fh, z) { const sc = Math.max(fw / P.w, fh / P.h) * z; return { sc, vw: fw / sc / P.w, vh: fh / sc / P.h }; }
  function clampCrop(P, fw, fh, k) { const z = Math.max(1, Math.min(6, +k.z || 1)), v = view(P, fw, fh, z); const cl = (a, h) => Math.max(h / 2, Math.min(1 - h / 2, a)); return { z, cx: cl(+k.cx || .5, v.vw), cy: cl(isFinite(+k.cy) ? +k.cy : .5, v.vh) }; }
  let FRAME = null; // ตำแหน่งกรอบรูปล่าสุด (ใช้ลาก/ซูม)
  function photo(c, b, m, x, y, w, h, bw, rad) {
    c.save(); c.shadowColor = 'rgba(11,42,111,0.27)'; c.shadowBlur = 20; c.shadowOffsetY = 7; c.fillStyle = C.gold; rr(c, x, y, w, h, rad); c.fill(); c.restore();
    const ix = x + bw, iy = y + bw, iw = w - bw * 2, ih = h - bw * 2;
    c.save(); rr(c, ix, iy, iw, ih, Math.max(0, rad - bw)); c.clip();
    const P = b.photo, im = P && img(P.src);
    if (im) { const k = cropOf(b, m, iw, ih), v = view(P, iw, ih, k.z); c.drawImage(im, ix + iw / 2 - k.cx * P.w * v.sc, iy + ih / 2 - k.cy * P.h * v.sc, P.w * v.sc, P.h * v.sc); }
    else { c.fillStyle = '#DCE5F7'; c.fillRect(ix, iy, iw, ih); line(c, '＋ แตะเพื่อเลือกรูปถ่าย', ix + iw / 2, iy + ih / 2 - 25, 32, { w: 700, color: '#6B7FA8', align: 'center' }); }
    c.restore();
    c.strokeStyle = C.gold; c.lineWidth = bw; rr(c, x + bw / 2, y + bw / 2, w - bw, h - bw, rad - bw / 2); c.stroke();
    const a0 = tp(ix, iy), sc0 = CT ? CT.s : 1; FRAME = { m, x: a0[0], y: a0[1], w: iw * sc0, h: ih * sc0 };
  }
  function divider(c, x, y) { c.fillStyle = C.gold; rr(c, x, y + 7, 90, 4, 2); c.fill(); star(c, x + 98 + 9, y + 9, 9, 4, C.gold); rr(c, x + 124, y + 7, 90, 4, 2); c.fill(); }

  /* ---------- ชิ้นที่ลากได้ (ตำแหน่ง/ขนาดเก็บแยกตามแบบ: off.s / off.g) ---------- */
  let HIT = [], CT = null;
  const MK = b => b.mode === 'g' ? 'g' : 's';
  const OFF = (b, k) => (b.off && b.off[MK(b)] && b.off[MK(b)][k]) || null;
  const tp = (px, py) => CT ? [CT.ox + CT.dx + (px - CT.ox) * CT.s, CT.oy + CT.dy + (py - CT.oy) * CT.s] : [px, py];
  function el(c, b, key, r, fn) {
    const o = OFF(b, key) || {}, s = +o.s || 1, dx = +o.dx || 0, dy = +o.dy || 0, [x, y, w, h] = r;
    c.save(); c.translate(x + dx, y + dy); c.scale(s, s); c.translate(-x, -y);
    const prev = CT; CT = { ox: x, oy: y, s, dx, dy }; try { fn(); } finally { CT = prev; c.restore(); }
    HIT.push({ key, x: x + dx, y: y + dy, w: w * s, h: h * s });
  }
  const SP = b => Object.assign({ t: 1.25, l: 1.25, g: 6 }, b.sp || {});
  const groupsOf = b => (b.groups || []).map(g => ({ label: String(g.label || '').trim(), names: list(g.names) })).filter(g => g.names.length);
  const LABELS = ['นักเรียน', 'ครูผู้ฝึกสอน', 'ครูที่ปรึกษา', 'ครูผู้ควบคุม', 'ครูผู้ดูแล', 'ผู้ฝึกสอน', 'ทีมงาน', 'ผู้ได้รับรางวัล'];
  const chipStyle = { bg: '#FFF4D0', color: '#7A5A0C', border: 2, bc: C.gold2, lh: 1.5, padT: 0, padX: 16 };

  /* ---------- แบบเดี่ยว ---------- */
  function layoutSingle(c, b, HB) {
    const aw = award(b), G = groupsOf(b), sp = SP(b), X = IN + 40, PW = 480, CW = S - IN * 2 - 80 - 28 - PW, areaT = HB + 10, areaB = S - IN - 60, avail = areaB - areaT;
    const PH = Math.max(330, Math.min(520, +b.ph || 460)), lim = [X, areaT - 8, X + CW, S - IN - 40];
    const T = [b.t1 || '', b.t2 || ''].filter(s => s.trim()), meta = metaLine(b), ranked = b.rank !== '0', gold = b.rank === '1' || b.rank === '0';
    const plan = k => {
      const ops = []; let y = 0; const gap = sp.g * k, add = (key, x, w, h, f) => { ops.push([key, x, y, w, h, f]); y += h + gap; };
      const iw = (ranked ? 120 : 100) * k, ih = (ranked ? 140 : 120) * k;
      if (ranked) { const ct = 'ระดับเหรียญ' + MEDAL[b.medal || 'g'][0], cf = 26 * k, chH = cf * 1.5 + 4; ops.push(['chip', X + iw + 14, y + ih - chH, tw(c, ct, cf, 700) + 36, chH, (c, x, yy) => pill(c, ct, x, yy, cf, chipStyle)]); add('icon', X, iw, ih, (c, x, yy) => trophy(c, x, yy, iw, ih, true)); }
      else add('icon', X, iw, ih, (c, x, yy) => medal(c, x, yy, iw, ih, b.medal || 'g'));
      const pf = fit(c, aw, (aw.length > 16 ? 36 : 44) * k, 700, CW - 56, 20);
      add('pill', X, tw(c, aw, pf, 700) + 52, pf * 1.55 + 4, (c, x, yy) => pill(c, aw, x, yy, pf, { bg: gold ? C.gold : C.navy, color: gold ? C.navy : C.gold2, shadow: 'rgba(122,90,12,0.3)' }));
      if (T.length) { const fs = Math.min(...T.map(t => fit(c, t, 44 * k, 700, CW, 22)), 44 * k), w = Math.max(...T.map(t => tw(c, t, fs, 700))); y += 6 * k; add('title', X, w, fs * sp.t * T.length + gap * (T.length - 1), (c, x, yy) => T.forEach((t, i) => line(c, t, x, yy + i * (fs * sp.t + gap), fs, { w: 700, lh: sp.t, lim }))); }
      if (meta) { const fs = fit(c, meta, 28 * k, 400, CW, 16); add('meta', X, tw(c, meta, fs, 400), fs * 1.3, (c, x, yy) => line(c, meta, x, yy, fs, { color: C.sub, lh: 1.3, lim })); }
      add('div', X, 214, 30 * k, (c, x, yy) => divider(c, x, yy + 6 * k));
      G.forEach((g, gi) => {
        const n = g.names.length, main = gi === 0, base = main ? (n === 1 ? 44 : n === 2 ? 38 : n === 3 ? 34 : 30) : (n > 1 ? 30 : 32), lf = 26 * k, llh = Math.max(1.3, sp.l + .05);
        const fsz = g.names.map(nm => fit(c, nm, (main && n === 1 && nm.length > 20 ? 38 : base) * k, 700, CW, 16)), nlh = main ? sp.l : Math.max(sp.l, 1.3);
        const nl = (g.label ? 1 : 0) + g.names.length, h = (g.label ? lf * llh : 0) + fsz.reduce((a, f) => a + f * nlh, 0) + (nl - 1) * gap, w = Math.max(g.label ? tw(c, g.label, lf, 700) : 0, ...g.names.map((nm, i) => tw(c, nm, fsz[i], 700)));
        if (gi) y += 6 * k;
        add('g' + gi, X, w, h, (c, x, yy) => { if (g.label) yy += line(c, g.label, x, yy, lf, { w: 700, color: C.goldD, lh: llh, lim }) + gap; g.names.forEach((nm, i) => { yy += line(c, nm, x, yy, fsz[i], { w: 700, color: main ? C.navy : C.ink, lh: nlh, lim }) + gap; }); });
      });
      return { ops, h: y - gap };
    };
    let k = 1, p = plan(k); while (p.h > avail && k > .5) { k -= .03; p = plan(k); }
    const y0 = areaT + Math.max(0, (avail - p.h) / 2);
    const py = areaT + (avail - PH) / 2, px = X + CW + 28;
    el(c, b, 'photo', [px, py, PW, PH], () => photo(c, b, 's', px, py, PW, PH, 5, 16));
    p.ops.forEach(([key, x, dy, w, h, f]) => el(c, b, key, [x, y0 + dy, w, h], () => f(c, x, y0 + dy)));
    el(c, b, 'pmedal', [px - 30, py + PH + 22 - 104, 86, 104], () => medal(c, px - 30, py + PH + 22 - 104, 86, 104, b.medal || 'g'));
  }
  /* ---------- แบบกลุ่ม/คู่ ---------- */
  function layoutGroup(c, b, HB) {
    const aw = award(b), G = groupsOf(b).slice(0, 4), sp = SP(b), X = IN + 40, RW = S - IN * 2 - 80, gold = b.rank === '1' || b.rank === '0', ranked = b.rank !== '0';
    const T = [b.t1 || '', b.t2 || ''].filter(s => s.trim()), meta = metaLine(b), rows = Math.max(1, ...G.map(g => g.names.length + (g.label ? 1 : 0))), BOT = S - IN - 50, tlh = sp.t + .05, llh = sp.l + .05, gp = sp.g / 6;
    const plan = (PH, k) => {
      const iw = (ranked ? 118 : 96) * k, ih = (ranked ? 138 : 116) * k, cx = X + iw + 18, cw = X + RW - cx;
      const pf = fit(c, aw, 40 * k, 700, cw - 52, 20), ph = pf * 1.55 + 4, chip = ranked ? 'ระดับเหรียญ' + MEDAL[b.medal || 'g'][0] : '', cf = 26 * k, chW = chip ? tw(c, chip, cf, 700) + 36 : 0, pw = tw(c, aw, pf, 700) + 48;
      const wrap = chip && pw + 12 + chW > cw, line1 = wrap ? ph + 4 + cf * 1.5 + 4 : Math.max(ph, cf * 1.5 + 4);
      const tf = T.length ? Math.min(...T.map(t => fit(c, t, 31 * k, 700, cw, 18)), 31 * k) : 0, mf = meta ? fit(c, meta, 26 * k, 400, cw, 14) : 0;
      const colH = line1 + (T.length ? (4 * gp + tf * tlh) * T.length : 0) + (meta ? 4 * gp + mf * 1.3 : 0), rowH = Math.max(ih, colH);
      const fs = 25 * k, boxH = G.length ? 8 + 12 + 4 + rows * fs * llh : 0, total = 16 + PH + 14 * gp + rowH + (G.length ? 12 * gp + boxH : 0);
      return { PH, k, iw, ih, cx, cw, pf, ph, pw, chip, cf, chW, wrap, line1, tf, mf, colH, rowH, fs, boxH, total };
    };
    let PH = (G[0] ? G[0].names.length : 0) >= 3 ? 340 : 380, k = 1, p = plan(PH, k), room = BOT - HB;
    while (p.total > room && PH > 240) { PH -= 5; p = plan(PH, k); }
    while (p.total > room && k > .6) { k -= .03; p = plan(PH, k); }
    let y = HB + 16; const fx = IN + 34, fw = S - IN * 2 - 68;
    el(c, b, 'photo', [fx, y, fw, p.PH], () => photo(c, b, 'g', fx, y, fw, p.PH, 4, 14)); y += p.PH + 14 * gp;
    const lim = [X, y - 4, X + RW, BOT + 10], iy = y + (p.rowH - p.ih) / 2;
    el(c, b, 'icon', [X, iy, p.iw, p.ih], () => ranked ? trophy(c, X, iy, p.iw, p.ih, true) : medal(c, X, iy, p.iw, p.ih, b.medal || 'g'));
    let cy = y + (p.rowH - p.colH) / 2;
    const pyy = cy + (p.wrap ? 0 : (p.line1 - p.ph) / 2);
    el(c, b, 'pill', [p.cx, pyy, p.pw, p.ph], () => pill(c, aw, p.cx, pyy, p.pf, { bg: gold ? C.gold : C.navy, color: gold ? C.navy : C.gold2, padX: 24, padT: 2, shadow: 'rgba(11,42,111,0.2)' }));
    if (p.chip) { const chH = p.cf * 1.5 + 4, chx = p.wrap ? p.cx : p.cx + p.pw + 12, chy = p.wrap ? cy + p.ph + 4 : cy + (p.line1 - chH) / 2; el(c, b, 'chip', [chx, chy, p.chW, chH], () => pill(c, p.chip, chx, chy, p.cf, chipStyle)); }
    cy += p.line1;
    if (T.length) { cy += 4 * gp; const ty = cy, st = p.tf * tlh + 4 * gp, th = st * T.length - 4 * gp, w = Math.max(...T.map(t => tw(c, t, p.tf, 700))); el(c, b, 'title', [p.cx, ty, w, th], () => T.forEach((t, i) => line(c, t, p.cx, ty + i * st, p.tf, { w: 700, lh: tlh, lim }))); cy += th; }
    if (meta) { cy += 4 * gp; const my = cy; el(c, b, 'meta', [p.cx, my, tw(c, meta, p.mf, 400), p.mf * 1.3], () => line(c, meta, p.cx, my, p.mf, { color: C.sub, lh: 1.3, lim })); }
    y += p.rowH + 12 * gp;
    if (!G.length) return;
    const by = y;
    el(c, b, 'box', [X, by, RW, p.boxH], () => {
      c.save(); c.shadowColor = 'rgba(11,42,111,0.14)'; c.shadowBlur = 14; c.shadowOffsetY = 4; c.fillStyle = 'rgba(255,255,255,0.94)'; rr(c, X, by, RW, p.boxH, 14); c.fill(); c.restore();
      c.strokeStyle = C.gold2; c.lineWidth = 2; rr(c, X + 1, by + 1, RW - 2, p.boxH - 2, 13); c.stroke();
      const n = G.length, colW = (RW - 4 - 52 - (n - 1) * 20) / n;
      G.forEach((g, gi) => {
        const x0 = X + 2 + 26 + gi * (colW + 20), x = gi ? x0 + 24 : x0, cw2 = gi ? colW - 24 : colW;
        if (gi) { c.fillStyle = C.gold2; c.fillRect(x0, by + 2 + 8, 2, p.boxH - 4 - 20); }
        const cl = [x - 2, by, x + cw2 + 1, by + p.boxH]; let yy = by + 2 + 8;
        if (g.label) yy += line(c, g.label, x, yy, fit(c, g.label, p.fs, 700, cw2, 14), { w: 700, color: C.goldD, lh: llh, lim: cl });
        g.names.forEach(nm => { yy += line(c, nm, x, yy, fit(c, nm, p.fs, 400, cw2, 14), { color: C.ink, lh: llh, lim: cl }); });
      });
    });
  }
  /* ---------- ไอคอนแทรกเพิ่ม (ใช้ร่วมกันทั้ง 2 แบบ) ---------- */
  const ICONS = {
    trophy: ['ถ้วยรางวัล', 120, 140], mg: ['เหรียญทอง', 80, 96], ms: ['เหรียญเงิน', 80, 96], mb: ['เหรียญทองแดง', 80, 96], rosette: ['ริบบิ้นรางวัล', 90, 120],
    star: ['ดาว', 64, 64], laurel: ['ช่อชัยพฤกษ์', 130, 100], spark: ['ประกาย', 44, 44], pi: ['π', 80, 80], sigma: ['Σ', 80, 80], sqrt: ['√', 80, 80], inf: ['∞', 90, 80], int: ['∫', 70, 90], delta: ['Δ', 80, 80]
  };
  const SYM = { pi: 'π', sigma: 'Σ', sqrt: '√', inf: '∞', int: '∫', delta: 'Δ' }, ICOL = { gold: C.gold, navy: C.navy, white: '#FFFFFF', blue: C.blue2 };
  const colorable = k => !!SYM[k] || k === 'star' || k === 'spark';
  function rosette(c, x, y, w, h) {
    const s = Math.min(w / 100, h / 130); c.save(); c.translate(x + (w - 100 * s) / 2, y + (h - 130 * s) / 2); c.scale(s, s);
    c.fillStyle = C.navy; c.fill(new Path2D('M30 70 L18 128 L34 118 L44 130 L50 78 Z')); c.fillStyle = C.blue2; c.fill(new Path2D('M70 70 L82 128 L66 118 L56 130 L50 78 Z'));
    c.fillStyle = C.gold; for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; c.beginPath(); c.arc(50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a), 11, 0, 7); c.fill(); }
    c.beginPath(); c.arc(50, 50, 38, 0, 7); c.fill(); c.beginPath(); c.arc(50, 50, 29, 0, 7); c.fillStyle = C.navy; c.fill();
    c.strokeStyle = C.gold2; c.lineWidth = 2; c.beginPath(); c.arc(50, 50, 25, 0, 7); c.stroke(); star(c, 50, 51, 17, 7, '#F6DB82'); c.restore();
  }
  function drawIcon(c, it) {
    const { x, y, w, h } = it, col = ICOL[it.col] || (SYM[it.k] ? C.gold : C.gold2);
    if (it.k === 'img') { const im = img(it.src); if (im) c.drawImage(im, x, y, w, h); return; }
    if (it.k === 'trophy') return trophy(c, x, y, w, h, true);
    if (/^m[gsb]$/.test(it.k)) return medal(c, x, y, w, h, it.k[1]);
    if (it.k === 'rosette') return rosette(c, x, y, w, h);
    if (it.k === 'star') return star(c, x + w / 2, y + h / 2 + h * .04, Math.min(w, h) / 2, Math.min(w, h) / 5, col);
    if (it.k === 'spark') return spark(c, x + w / 2, y + h / 2, Math.min(w, h) / 2, col);
    if (it.k === 'laurel') { const s = Math.min(w / 130, h / 100); c.save(); c.translate(x + (w - 130 * s) / 2, y + (h - 100 * s) / 2); c.scale(s, s); laurel(c, 0, 5, false); laurel(c, 96, 5, true); c.restore(); return; }
    const t = SYM[it.k]; if (t) { const fs = Math.min(h * .95, w * 1.1); font(c, fs, 700); const m = c.measureText(t), f2 = fs * Math.min(1, w / (m.width + 2)); line(c, t, x + w / 2, y + h / 2 - f2 * .62, f2, { w: 700, color: col, lh: 1, align: 'center' }); }
  }
  /* ---------- วาดทั้งป้าย ---------- */
  function draw(cv, scale) {
    const b = BN(), c = cv.getContext('2d'); REC = []; HIT = [];
    c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, S, S);
    c.fillStyle = C.gold; c.fillRect(0, 0, S, S);
    c.save(); c.beginPath(); c.rect(IN, IN, S - IN * 2, S - IN * 2); c.clip();
    background(c, b.mode !== 'g');
    const HB = header(c, b);
    if (b.mode === 'g') layoutGroup(c, b, HB); else layoutSingle(c, b, HB);
    (b.icons || []).forEach((it, i) => { drawIcon(c, it); HIT.push({ key: 'i' + i, icon: true, x: it.x, y: it.y, w: it.w, h: it.h }); });
    c.restore();
    c.strokeStyle = C.navy; c.lineWidth = 3; c.strokeRect(IN + 6 + 1.5, IN + 6 + 1.5, S - (IN + 6) * 2 - 3, S - (IN + 6) * 2 - 3);
    return REC;
  }
  // ตรวจข้อความล้นกรอบ (ล้นช่องของตัวเอง หรือหลุดขอบป้าย) — คืนรายการที่ล้น
  window.bannerCheck = function () {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const R = draw(cv, 1), E = .5, inner = [IN + 9, IN + 9, S - IN - 9, S - IN - 9];
    const out = (bx, l) => bx[0] < l[0] - E || bx[1] < l[1] - E || bx[2] > l[2] + E || bx[3] > l[3] + E;
    return R.filter(r => out(r.box, r.lim) || out(r.box, inner)).map(r => ({ s: r.s, box: r.box.map(Math.round), lim: r.lim.map(Math.round) }));
  };
  window.bannerFrame = () => FRAME;
  window.bannerHits = () => HIT.map(h => Object.assign({}, h));

  /* ---------- บนจอ ---------- */
  const st = document.createElement('style');
  st.textContent = `
body.banner #flow{display:none!important}
body.banner #stage{width:${S}px!important}
body.banner #sheets{position:relative;width:${S}px;height:${S}px}
#bnCv{display:block;width:${S}px;height:${S}px;box-shadow:0 2px 6px rgba(0,0,0,.12),0 14px 40px rgba(0,0,0,.12);touch-action:none;cursor:default}
#bnCv.onph{cursor:grab}#bnCv.drag{cursor:grabbing}
#bnBar{display:none;position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;gap:6px;align-items:center;background:#fff;border:1px solid #d8e4f4;border-radius:12px;padding:6px 8px;box-shadow:0 6px 20px rgba(0,0,0,.14);font-size:15px;white-space:nowrap}
body.banner #bnBar{display:flex}
#bnBar button{font:inherit;border:1px solid #d8e4f4;background:#fff;border-radius:8px;padding:3px 10px;cursor:pointer}#bnBar button:hover{background:#eef4fc}
#bnBar button.on{background:#0B2A6F;color:#fff;border-color:#0B2A6F}#bnBar .sep{width:1px;height:22px;background:#d8e4f4}
#bnBar button.pri{background:#C9A227;border-color:#C9A227;color:#0B2A6F;font-weight:700}
.bnf .ir{margin:6px 0}
body.banner #side.tx #insp,body.banner #side #insp{display:block!important}body.banner #side #fbar,body.banner #sideTabs{display:none!important}
#insp .bnf .ir{display:block}.bnf .bnrow{display:flex;gap:4px;align-items:center;margin:3px 0}.bnf .bnrow input{flex:1}.bnf .tb.sm{min-width:28px;padding:2px 6px}.bnf .bng{border:1px solid #e3d6c8;border-radius:10px;padding:6px;margin:6px 0;background:#fffdf8}.bnf .bnlab{font-weight:700;color:#8A6A0A}.bnf .lnk{border:0;background:none;color:#1a73e8;cursor:pointer;padding:2px 0;font-size:14px}.bnicons{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.bnicons .tb{padding:2px;min-height:0;height:auto;display:flex;align-items:center;justify-content:center}.bnicons canvas{width:40px;height:40px}.bnsel{border:2px solid #1a73e8;border-radius:10px;padding:6px 8px;margin:6px 0;background:#f3f8ff}#insp .bnf input[type=text],#insp .bnf select{max-width:none;width:100%}#insp .bnf p.bnhint{display:block;font-size:13px;color:#7b746c}#insp .bnf h4{font-size:17px;color:#0B2A6F;font-weight:700}.bnf label.l{display:block;font-size:14px;color:#6b6259;margin-bottom:2px}.bnf input[type=text],.bnf select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:4px 6px}
.bnf .seg{display:flex;gap:4px}.bnf .seg button{flex:1}.bnf .seg button.on{background:#0B2A6F;color:#fff}
.bnf input[type=range]{width:100%}.bnf h5{margin:12px 0 4px;font-size:15px;color:#0B2A6F}
.bnmode{display:flex;gap:12px}.bnmode label{flex:1;border:2px solid #d9cfc4;border-radius:12px;padding:8px;text-align:center;cursor:pointer;font-size:17px}.bnmode label:has(input:checked){border-color:#0B2A6F;background:#eef3fc}.bnmode input{display:none}.bnmode svg{display:block;margin:0 auto 6px}`;
  document.head.appendChild(st);

  let cv = null;
  function ensureCanvas() {
    const sh = $('#sheets'); cv = $('#bnCv');
    if (!cv || sh.dataset.sig !== 'banner') { sh.innerHTML = `<canvas id="bnCv" width="${S * 2}" height="${S * 2}"></canvas>`; sh.dataset.sig = 'banner'; cv = $('#bnCv'); bindCanvas(cv); }
    return cv;
  }
  let raf = 0, loading = false;
  function redraw() {
    if (!isBanner()) return; const c = ensureCanvas(); const b = BN();
    const need = [logoSrc(b), b.photo && b.photo.src].filter(Boolean).some(s => !img(s)) || !document.fonts.check(`700 40px ${F}`);
    if (need && !loading) { loading = true; ready(b).then(() => { loading = false; redraw(); }); }
    draw(c, 2); overlay(c.getContext('2d'));
  }
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(redraw); }
  window.bannerRedraw = redraw;
  const stg = () => $('#stage');
  const _pg = paginate;
  paginate = function () { if (isBanner()) { try { const s = stg(); s.style.width = S + 'px'; s.style.height = S + 'px'; $('#flow').style.height = S + 'px'; redraw(); status('ป้ายแสดงความยินดี 1080 × 1080'); } catch (e) { console.error('banner', e); } return; } const s = stg(); if (s && s.style.height && $('#sheets').dataset.sig === 'banner') { s.style.width = s.style.height = ''; $('#flow').style.height = ''; $('#sheets').dataset.sig = ''; } return _pg.apply(this, arguments); };
  const _as = applySettings;
  applySettings = function () { const r = _as.apply(this, arguments); document.body.classList.toggle('banner', isBanner()); return r; };
  function fitZoom() { const sc = $('#scroller'), zs = $('#zoom'); if (!sc || !zs) return; const z = Math.max(.2, Math.min(1, Math.min((sc.clientWidth - 40) / S, (sc.clientHeight - 80) / S))); const v = (Math.floor(z * 100) / 100).toFixed(2); if (![...zs.options].some(o => o.value === v)) { const o = document.createElement('option'); o.value = v; o.textContent = Math.round(v * 100) + '%'; zs.insertBefore(o, zs.firstChild); } zs.value = v; $('#zoomwrap').style.zoom = v; }
  let was = false;
  const _ra = renderAll; renderAll = function () { const r = _ra.apply(this, arguments); const on = isBanner(); if (on && !was) { document.body.classList.remove('noinsp'); setTimeout(fitZoom, 60); } if (on) { setTimeout(() => insp(true), 0); } wasSet(on); return r; };
  function wasSet(on) { if (!on && was) { const zs = $('#zoom'); if (zs) { zs.value = '1'; $('#zoomwrap').style.zoom = 1; } } was = on; }
  const _ri = refreshInspector; refreshInspector = function () { if (isBanner()) return insp(false); return _ri.apply(this, arguments); };

  /* ---------- เลือก / ลากย้าย / ย่อขยาย บนป้าย + เลื่อน/ซูมรูปในกรอบ ---------- */
  let SEL = null;
  const NAMES = { photo: 'กรอบรูป', pmedal: 'เหรียญมุมรูป', icon: 'ถ้วย/เหรียญหลัก', chip: 'ป้ายระดับเหรียญ', pill: 'ป้ายรางวัล', title: 'ชื่อรายการ', meta: 'ระดับชั้น · คะแนน', div: 'เส้นคั่น', box: 'กรอบรายชื่อ' };
  const isIcon = k => /^i\d+$/.test(k || ''), iconOf = k => (BN().icons || [])[+k.slice(1)];
  function selName(k) {
    if (isIcon(k)) { const it = iconOf(k); return it ? 'ไอคอน: ' + (it.k === 'img' ? 'รูปที่อัปโหลด' : ICONS[it.k][0]) : ''; }
    if (/^g\d+$/.test(k)) { const g = groupsOf(BN())[+k.slice(1)]; return 'รายชื่อ: ' + (g && g.label || 'กลุ่มที่ ' + (+k.slice(1) + 1)); }
    return NAMES[k] || k;
  }
  function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * S, y: (e.clientY - r.top) / r.height * S }; }
  const uik = () => { const r = cv && cv.getBoundingClientRect(); return r && r.width ? S / r.width : 1; };
  const selHit = () => HIT.find(h => h.key === SEL);
  function overlay(c) {
    const h = selHit(); if (!h) return; const k = uik(); c.save();
    c.setLineDash([7 * k, 5 * k]); c.lineWidth = 2 * k; c.strokeStyle = '#1a73e8'; c.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8); c.setLineDash([]);
    const knob = (x, y, t) => { c.beginPath(); c.arc(x, y, 13 * k, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#1a73e8'; c.lineWidth = 2.5 * k; c.stroke(); c.fillStyle = '#1a73e8'; c.font = `700 ${16 * k}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 1 * k); };
    knob(h.x + h.w + 4, h.y + h.h + 4, '⤡'); if (h.key === 'photo') knob(h.x - 4, h.y - 4, '✥');
    c.restore();
  }
  function hitAt(p) { for (let i = HIT.length - 1; i >= 0; i--) { const h = HIT[i]; if (p.x >= h.x - 3 && p.x <= h.x + h.w + 3 && p.y >= h.y - 3 && p.y <= h.y + h.h + 3) return h; } return null; }
  function handleAt(p) { const h = selHit(); if (!h) return null; const r = 18 * uik(); if (Math.hypot(p.x - (h.x + h.w + 4), p.y - (h.y + h.h + 4)) <= r) return ['size', h]; if (h.key === 'photo' && Math.hypot(p.x - (h.x - 4), p.y - (h.y - 4)) <= r) return ['move', h]; return null; }
  function offOf(k) { const b = BN(), m = MK(b); if (!b.off) b.off = {}; if (!b.off[m]) b.off[m] = {}; return b.off[m][k] || (b.off[m][k] = { dx: 0, dy: 0, s: 1 }); }
  function select(k) { if (SEL === k) return; SEL = k; soon(); selPanel(); }
  window.bannerSelect = select;
  const inFrame = p => FRAME && p.x >= FRAME.x && p.x <= FRAME.x + FRAME.w && p.y >= FRAME.y && p.y <= FRAME.y + FRAME.h;
  function curCrop() { const b = BN(); return { b, m: FRAME.m, k: cropOf(b, FRAME.m, FRAME.w, FRAME.h) }; }
  function setCrop(k) { const b = BN(); b.crop[FRAME.m] = clampCrop(b.photo, FRAME.w, FRAME.h, k); soon(); syncZoom(); }
  function zoomBy(f, p) {
    if (!FRAME || !BN().photo) return; const { b, k } = curCrop(), P = b.photo, v0 = view(P, FRAME.w, FRAME.h, k.z), z = Math.max(1, Math.min(6, k.z * f)), v1 = view(P, FRAME.w, FRAME.h, z);
    let cx = k.cx, cy = k.cy; if (p) { const dx = p.x - (FRAME.x + FRAME.w / 2), dy = p.y - (FRAME.y + FRAME.h / 2); cx += dx / P.w * (1 / v0.sc - 1 / v1.sc); cy += dy / P.h * (1 / v0.sc - 1 / v1.sc); }
    setCrop({ z, cx, cy });
  }
  function startMove(h, p) { if (h.icon) { const it = iconOf(h.key); return { t: 'mvi', p, it, x0: it.x, y0: it.y }; } const o = OFF(BN(), h.key) || {}; return { t: 'mv', p, key: h.key, dx0: +o.dx || 0, dy0: +o.dy || 0 }; }
  function startSize(h, p) { const d0 = Math.max(20, (p.x - h.x) + (p.y - h.y)); if (h.icon) { const it = iconOf(h.key); return { t: 'szi', p, it, w0: it.w, h0: it.h, ax: h.x, ay: h.y, d0 }; } const o = OFF(BN(), h.key) || {}; return { t: 'sz', p, key: h.key, s0: +o.s || 1, ax: h.x, ay: h.y, d0 }; }
  function bindCanvas(el) {
    const pts = new Map(); let act = null, pinch = null, moved = false;
    el.addEventListener('pointerdown', e => {
      const p = toLogical(e); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { } pts.set(e.pointerId, p);
      if (pts.size === 2) { if (act && act.t === 'pan') { const [a, c2] = [...pts.values()]; pinch = { d: Math.hypot(a.x - c2.x, a.y - c2.y), z: curCrop().k.z }; } else act = null; return; }
      if (pts.size > 2) return; moved = false;
      const hd = handleAt(p); if (hd) { act = hd[0] === 'size' ? startSize(hd[1], p) : startMove(hd[1], p); return; }
      const h = hitAt(p); if (!h) { act = null; select(null); return; }
      select(h.key);
      if (h.key === 'photo') { act = !BN().photo ? { t: 'pick', p } : inFrame(p) ? { t: 'pan', p, k: curCrop().k } : startMove(h, p); return; }
      act = startMove(h, p);
    });
    el.addEventListener('pointermove', e => {
      const p = toLogical(e);
      if (!pts.size) { const hd = handleAt(p), h = hd ? null : hitAt(p); el.style.cursor = hd ? (hd[0] === 'size' ? 'nwse-resize' : 'move') : h ? (h.key === 'photo' && BN().photo && h.key === SEL ? 'grab' : 'move') : 'default'; return; }
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, p);
      if (pts.size >= 2 && pinch) { const [a, c2] = [...pts.values()], d = Math.hypot(a.x - c2.x, a.y - c2.y); zoomBy(pinch.z * d / pinch.d / curCrop().k.z, { x: (a.x + c2.x) / 2, y: (a.y + c2.y) / 2 }); moved = true; return; }
      if (!act || pts.size > 1) return; const dx = p.x - act.p.x, dy = p.y - act.p.y;
      if (!moved && Math.hypot(dx, dy) < 3 * uik()) return; moved = true; const b = BN();
      if (act.t === 'pan') { const P = b.photo, v = view(P, FRAME.w, FRAME.h, act.k.z); setCrop({ z: act.k.z, cx: act.k.cx - dx / v.sc / P.w, cy: act.k.cy - dy / v.sc / P.h }); return; }
      if (act.t === 'mv') { const o = offOf(act.key); o.dx = Math.round(act.dx0 + dx); o.dy = Math.round(act.dy0 + dy); }
      else if (act.t === 'mvi') { act.it.x = Math.round(act.x0 + dx); act.it.y = Math.round(act.y0 + dy); }
      else { const f = Math.max(.1, ((p.x - act.ax) + (p.y - act.ay)) / act.d0); if (act.t === 'sz') offOf(act.key).s = Math.round(Math.max(.3, Math.min(3, act.s0 * f)) * 100) / 100; else { const w = Math.max(14, Math.min(1000, act.w0 * f)); act.it.w = Math.round(w); act.it.h = Math.round(w * act.h0 / act.w0); } }
      soon();
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (pts.size) { if (act && act.t === 'pan') act = { t: 'pan', p: [...pts.values()][0], k: curCrop().k }; return; }
      if (act && act.t === 'pick' && !moved) pickPhoto(); else if (moved) { changed(true); selPanel(); }
      act = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { const p = toLogical(e); if (!inFrame(p) || !BN().photo) return; e.preventDefault(); zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), p); clearTimeout(el._wt); el._wt = setTimeout(() => changed(), 400); }, { passive: false });
  }
  function nudge(dx, dy) { if (!SEL) return; if (isIcon(SEL)) { const it = iconOf(SEL); if (!it) return; it.x += dx; it.y += dy; } else { const o = offOf(SEL); o.dx += dx; o.dy += dy; } soon(); clearTimeout(nudge._t); nudge._t = setTimeout(() => changed(true), 500); }
  function delIcon() { if (!isIcon(SEL)) return; BN().icons.splice(+SEL.slice(1), 1); SEL = null; changed(true); redraw(); selPanel(); }
  function resetSel() { if (!SEL || isIcon(SEL)) return; const b = BN(), m = MK(b); if (b.off && b.off[m]) delete b.off[m][SEL]; changed(true); redraw(); selPanel(); }
  document.addEventListener('keydown', e => {
    if (!isBanner() || !SEL) return; const a = document.activeElement; if (a && (/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable)) return;
    const st = e.shiftKey ? 10 : 1, mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (mv) nudge(...mv); else if ((e.key === 'Delete' || e.key === 'Backspace') && isIcon(SEL)) delIcon(); else if (e.key === 'Escape') select(null); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  /* ---------- เลือกรูป (ย่อเหลือด้านยาว ≤ 1800 px) ---------- */
  function readImage(file, max, type) {
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); res({ src: c.toDataURL(type || 'image/jpeg', .9), w, h }); }; im.src = fr.result; }; fr.readAsDataURL(file); });
  }
  function pickFile(accept) { return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => res(i.files[0] || null); i.click(); }); }
  async function pickPhoto() { const f = await pickFile('image/*'); if (!f) return; try { const P = await readImage(f, 1800); const b = BN(); b.photo = P; b.crop = {}; await waitImg(P.src); changed(true); redraw(); insp(true); toast('ใส่รูปแล้ว · ลากบนรูปเพื่อเลื่อน หมุนล้อเมาส์/ถ่างนิ้วเพื่อซูม'); } catch (e) { toast('เปิดรูปนี้ไม่ได้'); } }
  window.bannerPickPhoto = pickPhoto;
  function resetCrop() { const b = BN(); delete b.crop[b.mode === 'g' ? 'g' : 's']; changed(true); redraw(); syncZoom(); }
  function syncZoom() { const r = $('#bnZ'); if (r && FRAME && BN().photo) r.value = curCrop().k.z.toFixed(2); }

  /* ---------- แผงกรอกข้อมูล (แผงขวา) ---------- */
  const optS = (v, o) => Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
  function insp(force) {
    const P = $('#insp'); if (!P) return; const b = BN();
    if (!force && P.dataset.bn === '1') return;
    P.dataset.bn = '1';
    const tx = (k, lab, v, ph) => `<div class="ir"><label class="l">${lab}</label><input type="text" data-bk="${k}" value="${esc(v || '')}" placeholder="${ph || ''}"></div>`, sp = SP(b);
    const grp = (g, gi) => `<div class="bng"><div class="bnrow"><input type="text" data-gl="${gi}" value="${esc(g.label || '')}" list="bnLabels" placeholder="หัวข้อกลุ่ม เช่น ครูที่ปรึกษา" class="bnlab">${gi ? `<button class="tb sm" data-ga="up" data-g="${gi}" title="เลื่อนขึ้น">↑</button>` : ''}<button class="tb sm" data-ga="delg" data-g="${gi}" title="ลบกลุ่ม">✕</button></div>
${(g.names.length ? g.names : ['']).map((n, ni) => `<div class="bnrow"><input type="text" data-gn="${gi}:${ni}" value="${esc(n || '')}" placeholder="ชื่อ–นามสกุล"><button class="tb sm" data-ga="deln" data-g="${gi}" data-n="${ni}" title="ลบชื่อ">−</button></div>`).join('')}
<button class="lnk" data-ga="addn" data-g="${gi}">＋ เพิ่มชื่อ</button></div>`;
    const sl = (k, lab, min, max, st, v) => `<div class="ir"><label class="l">${lab} <span data-spv="${k}">${v}</span></label><input type="range" data-sp="${k}" min="${min}" max="${max}" step="${st}" value="${v}"></div>`;
    P.innerHTML = `<div class="bnf"><h4 style="margin:0 0 6px">ป้ายแสดงความยินดี</h4>
<div class="ir seg"><button class="tb ${b.mode !== 'g' ? 'on' : ''}" data-bm="s">แบบเดี่ยว</button><button class="tb ${b.mode === 'g' ? 'on' : ''}" data-bm="g">แบบกลุ่ม/คู่</button></div>
<div id="bnSel"></div>
<h5>รางวัล</h5>
<div class="ir"><label class="l">ระดับรางวัล</label><select data-bk="rank">${optS(b.rank, { '1': 'ชนะเลิศ', '2': 'รองชนะเลิศ อันดับ 1', '3': 'รองชนะเลิศ อันดับ 2', '0': 'ไม่มีอันดับ (เฉพาะเหรียญ)' })}</select></div>
<div class="ir"><label class="l">ระดับเหรียญ</label><select data-bk="medal">${optS(b.medal, { g: 'ทอง', s: 'เงิน', b: 'ทองแดง' })}</select></div>
${tx('t1', 'ชื่อรายการ บรรทัด 1', b.t1, 'การแข่งขันอัจฉริยภาพ')}${tx('t2', 'ชื่อรายการ บรรทัด 2', b.t2, 'ทางคณิตศาสตร์ (เว้นว่างได้)')}
<div class="ir" style="display:flex;gap:8px"><div style="flex:1"><label class="l">ระดับชั้น</label><select data-bk="lv">${optS(b.lv, { 'ต้น': 'ม.ต้น', 'ปลาย': 'ม.ปลาย', '': 'ไม่แสดง' })}</select></div><div style="flex:1"><label class="l">คะแนน</label><input type="text" data-bk="score" value="${esc(b.score || '')}" placeholder="94.50" inputmode="decimal"></div></div>
<h5>รายชื่อ</h5><p class="bnhint">กลุ่มแรกแสดงตัวใหญ่ (เช่น นักเรียน) · ตั้งหัวข้อกลุ่มเองได้ · แบบกลุ่ม/คู่แสดงได้สูงสุด 4 กลุ่ม</p>
${b.groups.map(grp).join('')}${b.groups.length < 5 ? '<button class="tb" data-ga="addg">＋ เพิ่มกลุ่มรายชื่อ</button>' : ''}
<datalist id="bnLabels">${LABELS.map(l => `<option value="${l}">`).join('')}</datalist>
<h5>รูปถ่าย</h5>
<div class="ir" style="display:flex;gap:6px"><button class="tb" data-ba="photo">🖼 ${b.photo ? 'เปลี่ยนรูป' : 'เลือกรูป'}</button>${b.photo ? '<button class="tb" data-ba="reset">↺ จัดภาพในกรอบใหม่</button>' : ''}</div>
${b.photo ? `<div class="ir"><label class="l">ซูมรูป</label><input type="range" id="bnZ" min="1" max="4" step="0.01" value="1"></div>` : ''}
${b.mode !== 'g' ? `<div class="ir"><label class="l">ความสูงกรอบรูป (330–520 px)</label><input type="range" data-bk="ph" min="330" max="520" step="5" value="${b.ph || 460}"></div>` : ''}
<h5>ระยะห่าง</h5>
${sl('t', 'ระยะบรรทัดชื่อรายการ', 1.25, 2.2, .05, sp.t)}${sl('l', 'ระยะบรรทัดรายชื่อ', 1.25, 2.2, .05, sp.l)}${sl('g', 'ระยะห่างระหว่างส่วน', 0, 40, 1, sp.g)}
<h5>แทรกไอคอน</h5><div class="bnicons">${Object.keys(ICONS).map(k => `<button class="tb" data-ic="${k}" title="${ICONS[k][0]}"><canvas width="88" height="88" data-ith="${k}"></canvas></button>`).join('')}<button class="tb" data-ba="icup" title="อัปโหลดรูปไอคอน/โลโก้ (PNG พื้นใส)"><span style="font-size:13px">อัปโหลด<br>รูปเอง</span></button></div>
<h5>ทั้งป้าย</h5><div class="ir" style="display:flex;gap:6px;flex-wrap:wrap"><button class="tb" data-ba="head">⚙ หัวป้ายและโลโก้</button><button class="tb" data-ba="resetall">↺ คืนตำแหน่งทุกชิ้น</button><button class="tb primary" data-ba="png">⬇ ส่งออก PNG</button></div></div>`;
    selPanel(); syncZoom();
    $$('#insp canvas[data-ith]').forEach(cn => { const c = cn.getContext('2d'), k = cn.dataset.ith, [, w, h] = ICONS[k], s = Math.min(70 / w, 70 / h); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 88, 88); c.fillStyle = '#EEF3FC'; c.fillRect(0, 0, 88, 88); drawIcon(c, { k, x: (88 - w * s) / 2, y: (88 - h * s) / 2, w: w * s, h: h * s }); });
  }
  function selPanel() {
    const box = $('#bnSel'); if (!box) return; const b = BN();
    if (!SEL || !HIT.some(h => h.key === SEL) && !isIcon(SEL)) { box.innerHTML = `<p class="bnhint" style="margin:6px 0">แตะชิ้นใดก็ได้บนป้ายเพื่อเลือก แล้วลากเพื่อย้าย · ลากจุด ⤡ เพื่อย่อ/ขยาย · ปุ่มลูกศรขยับทีละ 1 px (Shift = 10 px)</p>`; return; }
    if (isIcon(SEL)) {
      const it = iconOf(SEL); if (!it) { SEL = null; return selPanel(); }
      const pct = Math.round(it.w / (it.w0 || it.w) * 100);
      box.innerHTML = `<div class="bnsel"><b>${esc(selName(SEL))}</b><div class="ir"><label class="l">ขนาด <span data-szv>${pct}%</span></label><input type="range" data-sz min="20" max="400" value="${pct}"></div>
${colorable(it.k) ? `<div class="ir"><label class="l">สี</label><select data-icol>${optS(it.col || (SYM[it.k] ? 'gold' : 'gold'), { gold: 'ทอง', navy: 'น้ำเงินเข้ม', blue: 'น้ำเงิน', white: 'ขาว' })}</select></div>` : ''}
<div class="bnrow"><button class="tb" data-sa="dup">⧉ ทำซ้ำ</button><button class="tb" data-sa="del">🗑 ลบไอคอน</button></div></div>`;
      return;
    }
    const o = OFF(b, SEL) || {}, pct = Math.round((+o.s || 1) * 100);
    box.innerHTML = `<div class="bnsel"><b>${esc(selName(SEL))}</b><div class="ir"><label class="l">ขนาด <span data-szv>${pct}%</span></label><input type="range" data-sz min="30" max="300" value="${pct}"></div>
${SEL === 'photo' ? '<p class="bnhint">ลากในรูปเพื่อเลื่อนภาพ · ลากขอบทองหรือจุด ✥ เพื่อย้ายกรอบ</p>' : ''}<div class="bnrow"><button class="tb" data-sa="reset">↺ คืนตำแหน่งและขนาดเดิม</button></div></div>`;
  }
  const setMode = m => { const b = BN(); if (b.mode === m) return; b.mode = m; SEL = null; changed(true); redraw(); insp(true); $$('#bnBar [data-bm]').forEach(x => x.classList.toggle('on', x.dataset.bm === m)); };
  function addIcon(k, src, w, h) {
    const b = BN(); if (!b.icons) b.icons = []; const n = b.icons.length % 6;
    b.icons.push({ k, src: src || undefined, x: Math.round(S / 2 - w / 2 + n * 24), y: Math.round(S / 2 - h / 2 + n * 24), w: Math.round(w), h: Math.round(h), w0: Math.round(w), h0: Math.round(h) });
    SEL = 'i' + (b.icons.length - 1); changed(true); redraw(); selPanel();
  }
  async function uploadIcon() { const f = await pickFile('image/*'); if (!f) return; try { const P = await readImage(f, 800, 'image/png'); await waitImg(P.src); const s = Math.min(220 / P.w, 220 / P.h); addIcon('img', P.src, P.w * s, P.h * s); } catch (e) { toast('เปิดรูปนี้ไม่ได้'); } }
  document.addEventListener('input', e => {
    if (!isBanner() || !e.target.closest('#insp .bnf')) return; const t = e.target, b = BN(), d = t.dataset;
    if (t.id === 'bnZ') { if (!FRAME) return; const k = curCrop().k; setCrop({ z: +t.value, cx: k.cx, cy: k.cy }); clearTimeout(t._t); t._t = setTimeout(() => changed(), 400); return; }
    if (d.sz != null) {
      const v = +t.value; const lab = $('#bnSel [data-szv]'); if (lab) lab.textContent = v + '%';
      if (isIcon(SEL)) { const it = iconOf(SEL); if (!it) return; const cx = it.x + it.w / 2, cy = it.y + it.h / 2, w0 = it.w0 || it.w, h0 = it.h0 || it.h; it.w = Math.round(w0 * v / 100); it.h = Math.round(h0 * v / 100); it.x = Math.round(cx - it.w / 2); it.y = Math.round(cy - it.h / 2); }
      else if (SEL) offOf(SEL).s = v / 100;
      soon(); clearTimeout(t._t); t._t = setTimeout(() => changed(true), 400); return;
    }
    if (d.bk) { b[d.bk] = d.bk === 'ph' ? +t.value : t.value; if (d.bk === 'ph') delete b.crop.s; }
    else if (d.gl != null) b.groups[+d.gl].label = t.value;
    else if (d.gn != null) { const [gi, ni] = d.gn.split(':').map(Number); b.groups[gi].names[ni] = t.value; }
    else if (d.sp) { b.sp = Object.assign(SP(b), { [d.sp]: +t.value }); const v = $(`#insp [data-spv="${d.sp}"]`); if (v) v.textContent = t.value; }
    else return;
    soon(); changed();
  });
  document.addEventListener('change', e => {
    if (!isBanner()) return; const t = e.target;
    if (t.matches('#insp [data-icol]')) { const it = iconOf(SEL); if (it) { it.col = t.value; soon(); changed(true); } return; }
    if (t.closest('#insp .bnf select')) { soon(); changed(true); }
  });
  document.addEventListener('click', e => {
    if (!isBanner()) return; const m = e.target.closest('#insp [data-bm], #bnBar [data-bm]'); if (m) { setMode(m.dataset.bm); return; }
    const ic = e.target.closest('#insp [data-ic]'); if (ic) { const [, w, h] = ICONS[ic.dataset.ic]; addIcon(ic.dataset.ic, null, w, h); return; }
    const sa = e.target.closest('#insp [data-sa]'); if (sa) { const a = sa.dataset.sa; if (a === 'del') delIcon(); else if (a === 'reset') resetSel(); else if (a === 'dup') { const it = iconOf(SEL); if (it) { BN().icons.push(Object.assign({}, it, { x: it.x + 30, y: it.y + 30 })); SEL = 'i' + (BN().icons.length - 1); changed(true); redraw(); selPanel(); } } return; }
    const ga = e.target.closest('#insp [data-ga]');
    if (ga) {
      const b = BN(), gi = +ga.dataset.g, G = b.groups, a = ga.dataset.ga;
      if (a === 'addg') G.push({ label: G.length ? 'ครูที่ปรึกษา' : 'นักเรียน', names: [''] });
      else if (a === 'delg') G.splice(gi, 1);
      else if (a === 'up' && gi > 0) [G[gi - 1], G[gi]] = [G[gi], G[gi - 1]];
      else if (a === 'addn') { if (G[gi].names.length >= 10) return toast('ใส่ได้สูงสุด 10 ชื่อต่อกลุ่ม'); G[gi].names.push(''); }
      else if (a === 'deln') { G[gi].names.splice(+ga.dataset.n, 1); if (!G[gi].names.length) G[gi].names.push(''); }
      changed(true); redraw(); insp(true);
      if (a === 'addn' || a === 'addg') { const ins = $$(`#insp [data-gn^="${a === 'addg' ? G.length - 1 : gi}:"]`); if (ins.length) ins[ins.length - 1].focus(); }
      return;
    }
    const at = e.target.closest('#insp [data-ba], #bnBar [data-ba]'); if (!at) return;
    ({ photo: pickPhoto, reset: resetCrop, head: openHead, png: exportPNG, fit: fitZoom, icup: uploadIcon, resetall: () => { const b = BN(); if (b.off) b.off[MK(b)] = {}; changed(true); redraw(); selPanel(); } })[at.dataset.ba]();
  });
  const bar = document.createElement('div'); bar.id = 'bnBar';
  bar.innerHTML = '<button data-bm="s">แบบเดี่ยว</button><button data-bm="g">แบบกลุ่ม/คู่</button><span class="sep"></span><button data-ba="photo">🖼 รูป</button><button data-ba="head">⚙ หัวป้าย</button><button data-ba="fit">⤢ พอดีจอ</button><button class="pri" data-ba="png">⬇ PNG</button>';
  document.body.appendChild(bar);
  const _ap = applySettings; applySettings = function () { const r = _ap.apply(this, arguments); if (isBanner()) $$('#bnBar [data-bm]').forEach(x => x.classList.toggle('on', x.dataset.bm === (BN().mode === 'g' ? 'g' : 's'))); else { const P = $('#insp'); if (P && P.dataset.bn) { P.dataset.bn = ''; } } return r; };

  /* ---------- หัวป้าย (ตั้งครั้งเดียว ใช้ทุกป้าย) ---------- */
  async function openHead() {
    const b = BN(), H = b.head; let logo = H.logo;
    const f = (k, lab) => `<div class="ir" style="margin:6px 0"><label style="display:block;font-size:14px;color:#6b6259">${lab}</label><input type="text" id="bnh_${k}" value="${esc(H[k] || '')}" style="width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:4px 6px"></div>`;
    const html = `<div style="min-width:min(560px,84vw)">${f('h1', 'บรรทัดใหญ่')}${f('h2', 'บรรทัดที่ 2')}${f('h3', 'บรรทัดที่ 3')}${f('h4', 'บรรทัดที่ 4')}
<div style="display:flex;align-items:center;gap:10px;margin-top:8px"><img id="bnhLogo" src="${logo || NP_ASSET['img/logo-school.webp']}" style="width:60px;height:70px;object-fit:contain;background:#0B2A6F;border-radius:8px;padding:4px"><button class="tb" id="bnhPick" type="button">เลือกไฟล์โลโก้…</button><button class="tb" id="bnhDef" type="button">ใช้ตราโรงเรียน</button></div>
<p class="hint" style="margin:8px 0 0">ตั้งครั้งเดียว ป้ายใหม่ทุกป้ายจะใช้ค่านี้ (ป้ายนี้เปลี่ยนตามทันที)</p></div>`;
    const go = ask('หัวป้ายและโลโก้', html, 'บันทึก');
    setTimeout(() => { const pk = $('#bnhPick'), df = $('#bnhDef'); if (pk) pk.onclick = async () => { const fl = await pickFile('image/*'); if (!fl) return; const P = await readImage(fl, 600, 'image/png'); logo = P.src; $('#bnhLogo').src = logo; }; if (df) df.onclick = () => { logo = ''; $('#bnhLogo').src = NP_ASSET['img/logo-school.webp']; }; }, 50);
    if (!(await go)) return;
    const nh = { h1: $('#bnh_h1').value, h2: $('#bnh_h2').value, h3: $('#bnh_h3').value, h4: $('#bnh_h4').value, logo };
    b.head = nh; try { localStorage.setItem(HKEY, JSON.stringify(nh)); } catch (e) { toast('เก็บหัวป้ายในเครื่องไม่ได้ (โลโก้ใหญ่เกินไป) · ใช้ได้เฉพาะป้ายนี้'); }
    await waitImg(logoSrc(b)); changed(true); redraw();
  }

  /* ---------- ส่งออก PNG 2160 × 2160 ---------- */
  async function exportPNG() {
    const b = BN(); await ready(b);
    const over = window.bannerCheck(); if (over.length && !(await ask('ข้อความบางส่วนล้นกรอบ', `<p>${over.map(o => esc(o.s)).join('<br>')}</p><p class="hint">ลองย่อชื่อหรือแบ่งบรรทัดใหม่ ต้องการส่งออกต่อหรือไม่</p>`, 'ส่งออกต่อ'))) return;
    const c = document.createElement('canvas'); c.width = c.height = S * 2; draw(c, 2); redraw();
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const nm = (doc.settings.name && doc.settings.name !== 'ป้ายแสดงความยินดี' ? doc.settings.name : 'ป้าย ' + [award(b), b.t1].filter(Boolean).join(' - ')).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
    await saveFile(nm + '.png', blob);
  }
  window.bannerExportPNG = exportPNG;
  window.bannerCanvas = scale => { const c = document.createElement('canvas'); c.width = c.height = S * (scale || 2); draw(c, scale || 2); return c; };

  /* ---------- เมนูแม่แบบ ---------- */
  const NAME = 'ป้ายแสดงความยินดี';
  function create(mode) {
    doc = { app: 'en-editor', v: 2, settings: Object.assign({}, doc.settings, { name: NAME, tpl: 'banner', nologo: true, hl: '', hr: '', banner: defBanner(mode) }), blocks: [newBlock('para', { html: '' })] };
    curId = null; renderAll(); changed(true); $('#scroller').scrollTop = 0; setTimeout(() => insp(true), 80);
  }
  const ico = m => m === 's'
    ? `<svg width="120" height="120" viewBox="0 0 60 60"><rect x="1" y="1" width="58" height="58" rx="3" fill="#EEF3FC" stroke="#C9A227" stroke-width="2"/><rect x="2" y="2" width="56" height="14" fill="#0B2A6F"/><rect x="6" y="22" width="12" height="5" rx="2.5" fill="#C9A227"/><rect x="6" y="30" width="22" height="3" fill="#0B2A6F"/><rect x="6" y="36" width="18" height="2" fill="#8A6A0A"/><rect x="6" y="40" width="22" height="3" fill="#0B2A6F"/><rect x="33" y="22" width="22" height="28" rx="2" fill="#9fb3d9" stroke="#C9A227"/></svg>`
    : `<svg width="120" height="120" viewBox="0 0 60 60"><rect x="1" y="1" width="58" height="58" rx="3" fill="#EEF3FC" stroke="#C9A227" stroke-width="2"/><rect x="2" y="2" width="56" height="14" fill="#0B2A6F"/><rect x="5" y="19" width="50" height="18" rx="2" fill="#9fb3d9" stroke="#C9A227"/><rect x="6" y="40" width="14" height="4" rx="2" fill="#C9A227"/><rect x="6" y="46" width="30" height="2.5" fill="#0B2A6F"/><rect x="5" y="51" width="50" height="6" rx="1.5" fill="#fff" stroke="#E2C35C" stroke-width=".7"/></svg>`;
  async function openBanner() {
    const html = `<div class="bnmode"><label><input type="radio" name="bnm" value="s" checked>${ico('s')}<b>แบบเดี่ยว</b><br><small>นักเรียน 1 คน · รูปครึ่งตัวด้านขวา</small></label><label><input type="radio" name="bnm" value="g">${ico('g')}<b>แบบกลุ่ม/คู่</b><br><small>นักเรียน 2–3 คน · รูปเต็มกว้างด้านบน</small></label></div><p class="hint" style="margin:8px 0 0">สลับแบบภายหลังได้ ข้อมูลที่กรอกไว้ไม่หาย</p>`;
    if (!(await ask('ป้ายแสดงความยินดี', html, 'สร้างป้าย'))) return;
    create(($('input[name="bnm"]:checked') || {}).value || 's');
  }
  window.openBanner = openBanner; window.bannerCreate = create;
  DOC_TEMPLATES.push([NAME, 'ป้ายจัตุรัส 1080×1080 สำหรับโพสต์ · แบบเดี่ยว / แบบกลุ่ม–คู่ · ส่งออก PNG', 'BANNER']);
  if (typeof TPL_META === 'object') TPL_META[NAME] = ['pr', 'ป้ายจัตุรัสสำหรับโพสต์ · แบบเดี่ยว / กลุ่ม–คู่ · PNG 2160 px', 'banner'];
  if (typeof TPL_GROUPS2 === 'object' && !TPL_GROUPS2.some(g => g[0] === 'pr')) TPL_GROUPS2.push(['pr', 'ป้ายประชาสัมพันธ์', 'ป้ายแสดงความยินดี']);
  if (typeof TPL_KINDS === 'object') TPL_KINDS.banner = NAME;
  if (typeof tplThumb === 'function') { const _tt = tplThumb; tplThumb = function (k) { if (k !== 'banner') return _tt.apply(this, arguments); return `<svg viewBox="0 0 64 82" width="58" height="74"><rect x=".5" y=".5" width="63" height="81" rx="5" fill="#fff" stroke="#e3d6c8"/><g transform="translate(4 13)"><rect width="56" height="56" fill="#C9A227"/><rect x="2" y="2" width="52" height="52" fill="#EEF3FC"/><rect x="2" y="2" width="52" height="13" fill="#0B2A6F"/><rect x="16" y="6" width="24" height="4" rx="2" fill="#E2C35C"/><rect x="5" y="20" width="12" height="5" rx="2.5" fill="#C9A227"/><rect x="5" y="28" width="20" height="3" fill="#0B2A6F"/><rect x="5" y="34" width="16" height="3" fill="#0B2A6F"/><rect x="30" y="19" width="21" height="28" rx="2" fill="#9fb3d9" stroke="#C9A227"/></g></svg>`; }; }
  const _ot = openTemplates; openTemplates = function () {
    const r = _ot.apply(this, arguments); const box = $('#tplList');
    if (box && !box.dataset.bn) { box.dataset.bn = 1; box.addEventListener('click', e => { const t = e.target.closest('.tplc'); if (!t || DOC_TEMPLATES[+t.dataset.i][2] !== 'BANNER') return; e.stopImmediatePropagation(); closeDlg('#dTpl'); openBanner(); }, true); }
    return r;
  };
})();
