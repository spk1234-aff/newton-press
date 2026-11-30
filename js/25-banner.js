'use strict';
/* ===================== ป้ายแสดงความยินดี (30 พ.ย. 2569) =====================
   doc.settings.tpl = 'banner' · หน้า 1080×1080 วาดด้วย canvas (ภาพบนจอ = ภาพที่ส่งออก) · ส่งออก PNG 2160×2160
   settings.banner = { mode:'s'|'g' (เดี่ยว/กลุ่ม–คู่), rank:'1'|'2'|'3'|'0', medal:'g'|'s'|'b', t1, t2, lv:'ต้น'|'ปลาย'|'',
     score, stu:[≤3], tea:[≤2], ph (ความสูงกรอบรูปแบบเดี่ยว 330–520), photo:{src,w,h}, crop:{s:{z,cx,cy}, g:{…}}, head:{h1,h2,h3,h4,logo} }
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
  const defBanner = mode => ({ mode: mode || 's', rank: '1', medal: 'g', t1: '', t2: '', lv: 'ปลาย', score: '', stu: ['', '', ''], tea: ['', ''], ph: 460, photo: null, crop: {}, head: savedHead() });
  function BN() { const s = doc.settings; if (!s.banner) s.banner = defBanner(); const b = s.banner; if (!b.head) b.head = savedHead(); if (!b.crop) b.crop = {}; if (!Array.isArray(b.stu)) b.stu = []; if (!Array.isArray(b.tea)) b.tea = []; return b; }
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
    if (o.lim && s.trim()) { const m = c.measureText(s); REC.push({ s, box: [x - m.actualBoundingBoxLeft, base - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, base + m.actualBoundingBoxDescent], lim: o.lim }); }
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
    FRAME = { m, x: ix, y: iy, w: iw, h: ih };
  }
  function divider(c, x, y) { c.fillStyle = C.gold; rr(c, x, y + 7, 90, 4, 2); c.fill(); star(c, x + 98 + 9, y + 9, 9, 4, C.gold); rr(c, x + 124, y + 7, 90, 4, 2); c.fill(); }

  /* ---------- แบบเดี่ยว ---------- */
  function layoutSingle(c, b, HB) {
    const aw = award(b), stu = list(b.stu), tea = list(b.tea), X = IN + 40, PW = 480, CW = S - IN * 2 - 80 - 28 - PW, areaT = HB + 10, areaB = S - IN - 60, avail = areaB - areaT;
    const PH = Math.max(330, Math.min(520, +b.ph || 460)), lim = [X, areaT - 8, X + CW, S - IN - 40];
    const nst = Math.max(1, stu.length), baseN = nst === 1 ? 44 : nst === 2 ? 38 : 34;
    const T = [b.t1 || '', b.t2 || ''].filter(s => s.trim()), meta = metaLine(b);
    const plan = k => { // คืนรายการคำสั่งวาด + ความสูงรวม
      const ops = []; let y = 0; const gap = 6 * k, add = (h, f) => { ops.push([y, f]); y += h + gap; };
      const ranked = b.rank !== '0', iw = (ranked ? 120 : 100) * k, ih = (ranked ? 140 : 120) * k;
      add(ih, (c, Y) => { if (ranked) { trophy(c, X, Y, iw, ih, true); pill(c, 'ระดับเหรียญ' + MEDAL[b.medal || 'g'][0], X + iw + 14, Y + ih - (26 * k * 1.5 + 4), 26 * k, { bg: '#FFF4D0', color: '#7A5A0C', border: 2, bc: C.gold2, lh: 1.5, padT: 0, padX: 16 }); } else medal(c, X, Y, iw, ih, b.medal || 'g'); });
      const pf = fit(c, aw, (aw.length > 16 ? 36 : 44) * k, 700, CW - 56, 20), gold = b.rank === '1' || b.rank === '0';
      add(pf * 1.55 + 4, (c, Y) => pill(c, aw, X, Y, pf, { bg: gold ? C.gold : C.navy, color: gold ? C.navy : C.gold2, shadow: 'rgba(122,90,12,0.3)' }));
      const tfs = Math.min(...T.map(t => fit(c, t, 44 * k, 700, CW, 22)), 44 * k);
      T.forEach((t, i) => { const fs = tfs; add(fs * 1.25 + (i ? 0 : 6 * k), (c, Y) => line(c, t, X, Y + (i ? 0 : 6 * k), fs, { w: 700, lim })); });
      if (meta) { const fs = fit(c, meta, 28 * k, 400, CW, 16); add(fs * 1.3, (c, Y) => line(c, meta, X, Y, fs, { color: C.sub, lh: 1.3, lim })); }
      add(30 * k, (c, Y) => divider(c, X, Y + 6 * k));
      if (stu.length) { add(26 * k * 1.3, (c, Y) => line(c, 'นักเรียน', X, Y, 26 * k, { w: 700, color: C.goldD, lh: 1.3, lim })); stu.forEach(n => { const fs = fit(c, n, (n.length > 20 && nst === 1 ? 38 : baseN) * k, 700, CW, 18); add(fs * 1.25, (c, Y) => line(c, n, X, Y, fs, { w: 700, lim })); }); }
      if (tea.length) { add(26 * k * 1.3 + 6 * k, (c, Y) => line(c, 'ครูผู้ฝึกสอน', X, Y + 6 * k, 26 * k, { w: 700, color: C.goldD, lh: 1.3, lim })); tea.forEach(n => { const fs = fit(c, n, (tea.length > 1 ? 30 : 32) * k, 700, CW, 18); add(fs * 1.3, (c, Y) => line(c, n, X, Y, fs, { w: 700, color: C.ink, lh: 1.3, lim })); }); }
      return { ops, h: y - gap };
    };
    let k = 1, p = plan(k); while (p.h > avail && k > .6) { k -= .03; p = plan(k); }
    const y0 = areaT + Math.max(0, (avail - p.h) / 2); p.ops.forEach(([dy, f]) => f(c, y0 + dy));
    const py = areaT + (avail - PH) / 2, px = X + CW + 28;
    photo(c, b, 's', px, py, PW, PH, 5, 16);
    medal(c, px - 30, py + PH + 22 - 104, 86, 104, b.medal || 'g');
  }
  /* ---------- แบบกลุ่ม/คู่ ---------- */
  function layoutGroup(c, b, HB) {
    const aw = award(b), stu = list(b.stu), tea = list(b.tea), X = IN + 40, RW = S - IN * 2 - 80, gold = b.rank === '1' || b.rank === '0', ranked = b.rank !== '0';
    const T = [b.t1 || '', b.t2 || ''].filter(s => s.trim()), meta = metaLine(b), rows = Math.max(stu.length, tea.length, 1), BOT = S - IN - 50;
    const plan = (PH, k) => {
      const iw = (ranked ? 118 : 96) * k, ih = (ranked ? 138 : 116) * k, cx = X + iw + 18, cw = X + RW - cx;
      const pf = fit(c, aw, 40 * k, 700, cw - 52, 20), ph = pf * 1.55 + 4, chip = ranked ? 'ระดับเหรียญ' + MEDAL[b.medal || 'g'][0] : '', cf = 26 * k, chW = chip ? tw(c, chip, cf, 700) + 36 : 0;
      const wrap = chip && tw(c, aw, pf, 700) + 52 + 12 + chW > cw, line1 = wrap ? ph + 4 + cf * 1.5 + 4 : Math.max(ph, cf * 1.5 + 4);
      const tf0 = Math.min(...T.map(t => fit(c, t, 31 * k, 700, cw, 18)), 31 * k), tf = T.map(() => tf0), mf = meta ? fit(c, meta, 26 * k, 400, cw, 14) : 0;
      const colH = line1 + tf.reduce((a, f) => a + 4 + f * 1.3, 0) + (meta ? 4 + mf * 1.3 : 0), rowH = Math.max(ih, colH);
      const fs = 25 * k, boxH = 8 + 12 + 4 + (rows + 1) * fs * 1.3, total = 16 + PH + 14 + rowH + 12 + boxH;
      return { PH, k, iw, ih, cx, cw, pf, ph, chip, cf, chW, wrap, line1, tf, mf, colH, rowH, fs, boxH, total };
    };
    let PH = stu.length >= 3 ? 340 : 380, k = 1, p = plan(PH, k), room = BOT - HB;
    while (p.total > room && PH > 290) { PH -= 5; p = plan(PH, k); }
    while (p.total > room && k > .7) { k -= .03; p = plan(PH, k); }
    let y = HB + 16; photo(c, b, 'g', IN + 34, y, S - IN * 2 - 68, p.PH, 4, 14); y += p.PH + 14;
    const lim = [X, y - 4, X + RW, BOT + 10];
    if (ranked) trophy(c, X, y + (p.rowH - p.ih) / 2, p.iw, p.ih, true); else medal(c, X, y + (p.rowH - p.ih) / 2, p.iw, p.ih, b.medal || 'g');
    let cy = y + (p.rowH - p.colH) / 2;
    const pw = pill(c, aw, p.cx, cy + (p.wrap ? 0 : (p.line1 - p.ph) / 2), p.pf, { bg: gold ? C.gold : C.navy, color: gold ? C.navy : C.gold2, padX: 24, padT: 2, shadow: 'rgba(11,42,111,0.2)' });
    if (p.chip) { const chH = p.cf * 1.5 + 4; if (p.wrap) pill(c, p.chip, p.cx, cy + p.ph + 4, p.cf, { bg: '#FFF4D0', color: '#7A5A0C', border: 2, bc: C.gold2, lh: 1.5, padT: 0, padX: 16 }); else pill(c, p.chip, p.cx + pw.w + 12, cy + (p.line1 - chH) / 2, p.cf, { bg: '#FFF4D0', color: '#7A5A0C', border: 2, bc: C.gold2, lh: 1.5, padT: 0, padX: 16 }); }
    cy += p.line1; T.forEach((t, i) => { cy += 4; cy += line(c, t, p.cx, cy, p.tf[i], { w: 700, lh: 1.3, lim }); });
    if (meta) { cy += 4; line(c, meta, p.cx, cy, p.mf, { color: C.sub, lh: 1.3, lim }); }
    y += p.rowH + 12;
    c.save(); c.shadowColor = 'rgba(11,42,111,0.14)'; c.shadowBlur = 14; c.shadowOffsetY = 4; c.fillStyle = 'rgba(255,255,255,0.94)'; rr(c, X, y, RW, p.boxH, 14); c.fill(); c.restore();
    c.strokeStyle = C.gold2; c.lineWidth = 2; rr(c, X + 1, y + 1, RW - 2, p.boxH - 2, 13); c.stroke();
    const colW = (RW - 4 - 52 - 20) / 2, c1 = X + 2 + 26, c2 = c1 + colW + 20, bl = [X, y, X + RW, y + p.boxH];
    c.fillStyle = C.gold2; c.fillRect(c2, y + 2 + 8, 2, p.boxH - 4 - 20);
    const col = (x, w, lab, ns) => { let yy = y + 2 + 8; yy += line(c, lab, x, yy, p.fs, { w: 700, color: C.goldD, lh: 1.3, lim: bl }); ns.forEach(n => { yy += line(c, n, x, yy, fit(c, n, p.fs, 400, w, 16), { color: C.ink, lh: 1.3, lim: [x - 2, y, x + w + 1, y + p.boxH] }); }); };
    col(c1, colW, 'นักเรียน', stu); col(c2 + 24, colW - 24, 'ครูผู้ฝึกสอน', tea);
  }
  /* ---------- วาดทั้งป้าย ---------- */
  function draw(cv, scale) {
    const b = BN(), c = cv.getContext('2d'); REC = [];
    c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, S, S);
    c.fillStyle = C.gold; c.fillRect(0, 0, S, S);
    c.save(); c.beginPath(); c.rect(IN, IN, S - IN * 2, S - IN * 2); c.clip();
    background(c, b.mode !== 'g');
    const HB = header(c, b);
    if (b.mode === 'g') layoutGroup(c, b, HB); else layoutSingle(c, b, HB);
    c.restore();
    c.strokeStyle = C.navy; c.lineWidth = 3; c.strokeRect(IN + 6 + 1.5, IN + 6 + 1.5, S - (IN + 6) * 2 - 3, S - (IN + 6) * 2 - 3);
    return REC;
  }
  // ตรวจข้อความล้นกรอบ (คืนรายการที่ล้น) — ใช้ทดสอบ
  window.bannerCheck = function () { const cv = document.createElement('canvas'); cv.width = cv.height = S; const R = draw(cv, 1); return R.filter(r => r.box[0] < r.lim[0] - .5 || r.box[1] < r.lim[1] - .5 || r.box[2] > r.lim[2] + .5 || r.box[3] > r.lim[3] + .5).map(r => ({ s: r.s, box: r.box.map(Math.round), lim: r.lim.map(Math.round) })); };
  window.bannerFrame = () => FRAME;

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
#insp .bnf .ir{display:block}#insp .bnf input[type=text],#insp .bnf select{max-width:none;width:100%}#insp .bnf p.bnhint{display:block;font-size:13px;color:#7b746c}#insp .bnf h4{font-size:17px;color:#0B2A6F;font-weight:700}.bnf label.l{display:block;font-size:14px;color:#6b6259;margin-bottom:2px}.bnf input[type=text],.bnf select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:4px 6px}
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
    draw(c, 2);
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

  /* ---------- ลากเลื่อน / ซูม รูปในกรอบ ---------- */
  function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * S, y: (e.clientY - r.top) / r.height * S, k: S / r.width }; }
  const inFrame = p => FRAME && p.x >= FRAME.x && p.x <= FRAME.x + FRAME.w && p.y >= FRAME.y && p.y <= FRAME.y + FRAME.h;
  function curCrop() { const b = BN(), F2 = FRAME; return { b, m: F2.m, k: cropOf(b, F2.m, F2.w, F2.h) }; }
  function setCrop(k) { const b = BN(); b.crop[FRAME.m] = clampCrop(b.photo, FRAME.w, FRAME.h, k); soon(); syncZoom(); }
  function zoomBy(f, p) {
    if (!FRAME || !BN().photo) return; const { b, k } = curCrop(), P = b.photo, v0 = view(P, FRAME.w, FRAME.h, k.z), z = Math.max(1, Math.min(6, k.z * f)), v1 = view(P, FRAME.w, FRAME.h, z);
    let cx = k.cx, cy = k.cy; if (p) { const dx = p.x - (FRAME.x + FRAME.w / 2), dy = p.y - (FRAME.y + FRAME.h / 2); cx += dx / P.w * (1 / v0.sc - 1 / v1.sc); cy += dy / P.h * (1 / v0.sc - 1 / v1.sc); }
    setCrop({ z, cx, cy });
  }
  function bindCanvas(el) {
    const pts = new Map(); let st0 = null, pinch = null, moved = false;
    el.addEventListener('pointerdown', e => {
      const p = toLogical(e); if (!inFrame(p)) return; e.preventDefault();
      if (!BN().photo) { pickPhoto(); return; }
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, p); moved = false;
      if (pts.size === 1) { st0 = { p, k: curCrop().k }; el.classList.add('drag'); }
      if (pts.size === 2) { const [a, b2] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b2.x, a.y - b2.y), z: curCrop().k.z }; }
    });
    el.addEventListener('pointermove', e => {
      const p = toLogical(e); if (!pts.size) { el.classList.toggle('onph', inFrame(p)); return; }
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, p); moved = true;
      if (pts.size >= 2 && pinch) { const [a, b2] = [...pts.values()], d = Math.hypot(a.x - b2.x, a.y - b2.y), k = curCrop().k; zoomBy(pinch.z * d / pinch.d / k.z, { x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }); return; }
      if (st0) { const P = BN().photo, v = view(P, FRAME.w, FRAME.h, st0.k.z); setCrop({ z: st0.k.z, cx: st0.k.cx - (p.x - st0.p.x) / v.sc / P.w, cy: st0.k.cy - (p.y - st0.p.y) / v.sc / P.h }); }
    });
    const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { st0 = null; el.classList.remove('drag'); if (moved) changed(); } else { const p = [...pts.values()][0]; st0 = { p, k: curCrop().k }; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { const p = toLogical(e); if (!inFrame(p) || !BN().photo) return; e.preventDefault(); zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), p); clearTimeout(el._wt); el._wt = setTimeout(() => changed(), 400); }, { passive: false });
  }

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
    if (!force && P.dataset.bn === '1') return; if (P.contains(document.activeElement) && P.dataset.bn === '1' && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text') return;
    P.dataset.bn = '1';
    const tx = (k, lab, v, ph) => `<div class="ir"><label class="l">${lab}</label><input type="text" data-bk="${k}" value="${esc(v || '')}" placeholder="${ph || ''}"></div>`;
    P.innerHTML = `<div class="bnf"><h4 style="margin:0 0 6px">ป้ายแสดงความยินดี</h4>
<div class="ir seg"><button class="tb ${b.mode !== 'g' ? 'on' : ''}" data-bm="s">แบบเดี่ยว</button><button class="tb ${b.mode === 'g' ? 'on' : ''}" data-bm="g">แบบกลุ่ม/คู่</button></div>
<h5>รางวัล</h5>
<div class="ir"><label class="l">ระดับรางวัล</label><select data-bk="rank">${optS(b.rank, { '1': 'ชนะเลิศ', '2': 'รองชนะเลิศ อันดับ 1', '3': 'รองชนะเลิศ อันดับ 2', '0': 'ไม่มีอันดับ (เฉพาะเหรียญ)' })}</select></div>
<div class="ir"><label class="l">ระดับเหรียญ</label><select data-bk="medal">${optS(b.medal, { g: 'ทอง', s: 'เงิน', b: 'ทองแดง' })}</select></div>
${tx('t1', 'ชื่อรายการ บรรทัด 1', b.t1, 'การแข่งขันอัจฉริยภาพ')}${tx('t2', 'ชื่อรายการ บรรทัด 2', b.t2, 'ทางคณิตศาสตร์ (เว้นว่างได้)')}
<div class="ir" style="display:flex;gap:8px"><div style="flex:1"><label class="l">ระดับชั้น</label><select data-bk="lv">${optS(b.lv, { 'ต้น': 'ม.ต้น', 'ปลาย': 'ม.ปลาย', '': 'ไม่แสดง' })}</select></div><div style="flex:1"><label class="l">คะแนน</label><input type="text" data-bk="score" value="${esc(b.score || '')}" placeholder="94.50" inputmode="decimal"></div></div>
<h5>นักเรียน (1–3 คน)</h5>${[0, 1, 2].map(i => `<div class="ir"><input type="text" data-bs="${i}" value="${esc(b.stu[i] || '')}" placeholder="คนที่ ${i + 1}"></div>`).join('')}
<h5>ครูผู้ฝึกสอน (1–2 คน)</h5>${[0, 1].map(i => `<div class="ir"><input type="text" data-bt="${i}" value="${esc(b.tea[i] || '')}" placeholder="คนที่ ${i + 1}"></div>`).join('')}
<h5>รูปถ่าย</h5>
<div class="ir" style="display:flex;gap:6px"><button class="tb" data-ba="photo">🖼 ${b.photo ? 'เปลี่ยนรูป' : 'เลือกรูป'}</button>${b.photo ? '<button class="tb" data-ba="reset">↺ จัดกรอบใหม่</button>' : ''}</div>
${b.photo ? `<div class="ir"><label class="l">ซูมรูป</label><input type="range" id="bnZ" min="1" max="4" step="0.01" value="1"></div>` : ''}
${b.mode !== 'g' ? `<div class="ir"><label class="l">ความสูงกรอบรูป (330–520 px)</label><input type="range" data-bk="ph" min="330" max="520" step="5" value="${b.ph || 460}"></div>` : ''}
<p class="bnhint" style="margin:4px 0">ลากบนรูปเพื่อเลื่อน · หมุนล้อเมาส์หรือถ่างนิ้วเพื่อซูม · แบบเดี่ยวควรเห็นศีรษะถึงเอว และเว้นเหนือศีรษะเล็กน้อย</p>
<h5>ทั้งป้าย</h5><div class="ir" style="display:flex;gap:6px;flex-wrap:wrap"><button class="tb" data-ba="head">⚙ หัวป้ายและโลโก้</button><button class="tb primary" data-ba="png">⬇ ส่งออก PNG</button></div></div>`;
    syncZoom();
  }
  const setMode = m => { const b = BN(); if (b.mode === m) return; b.mode = m; changed(true); redraw(); insp(true); $$('#bnBar [data-bm]').forEach(x => x.classList.toggle('on', x.dataset.bm === m)); };
  document.addEventListener('input', e => {
    if (!isBanner() || !e.target.closest('#insp .bnf')) return; const t = e.target, b = BN();
    if (t.id === 'bnZ') { if (!FRAME) return; const k = curCrop().k; setCrop({ z: +t.value, cx: k.cx, cy: k.cy }); clearTimeout(t._t); t._t = setTimeout(() => changed(), 400); return; }
    if (t.dataset.bk) { b[t.dataset.bk] = t.dataset.bk === 'ph' ? +t.value : t.value; if (t.dataset.bk === 'ph') delete b.crop.s; }
    else if (t.dataset.bs != null) b.stu[+t.dataset.bs] = t.value; else if (t.dataset.bt != null) b.tea[+t.dataset.bt] = t.value; else return;
    soon(); changed();
  });
  document.addEventListener('change', e => { if (isBanner() && e.target.closest('#insp .bnf select')) { soon(); changed(true); } });
  document.addEventListener('click', e => {
    if (!isBanner()) return; const m = e.target.closest('#insp [data-bm], #bnBar [data-bm]'); if (m) { setMode(m.dataset.bm); return; }
    const a = e.target.closest('#insp [data-ba], #bnBar [data-ba]'); if (!a) return;
    ({ photo: pickPhoto, reset: resetCrop, head: openHead, png: exportPNG, fit: fitZoom })[a.dataset.ba]();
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
