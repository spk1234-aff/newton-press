'use strict';
/* ===================== โหมด "ออกแบบ" แบบ Canva (1 ธ.ค. 2569) =====================
   doc.settings.tpl = 'design' · doc.settings.design = { u:'cm'|'px', w, h (ขนาดจริง), W, H (แคนวาสฐาน: px ตรง ๆ หรือด้านยาว 1920), bg, els:[…], media:{key: dataURL}, tid }
   els เรียงจากหลังไปหน้า
     รูป   {t:'img', src(key ใน media), x,y,w,h, rot,op,lock,hide,name, fit:'cover' (พื้นหลังเต็มป้าย), flip, crop:{x,y,w,h} (สัดส่วน 0–1 ของรูปเดิม)}
     ข้อความ {t:'text', text, x,y,w,h?, size,weight,color,align,va?,lh,ls?,ws?,wrap?, shadow?{dx,dy,c}, outline?{w,c}}
     รูปทรง {t:'shape', kind:'rect'|'ellipse'|'poly'|'line', x,y,w,h, fill,stroke,sw,pts,r}
   ไฟล์แม่แบบ/องค์ประกอบอยู่ใน img/design/ → โหลดเมื่อเปิดโหมดนี้เท่านั้น แล้วแปลงเป็น data URL เก็บใน media ตอนแทรก (key 'p:<path>' = ไฟล์จากแพ็ก, 'u…' = รูปที่อัปโหลด)
   บนจอและ PDF ใช้ DOM ชุดเดียวกัน (PDF เวกเตอร์ผ่านหน้าต่างพิมพ์ @page ขนาด ซม. จริง) · PNG ใช้ canvas โดยวัดตำแหน่งบรรทัด/ตัวอักษรจาก DOM จึงตรงกับจอ
   ประวัติย้อนกลับเก็บเฉพาะ els (ไม่รวมรูป) เพื่อประหยัดหน่วยความจำบน iPad */
(function () {
  const DZ = 'img/design/', CMPX = 96 / 2.54, NAME = 'ออกแบบ (ป้าย โปสเตอร์ โพสต์)';
  const isDesign = () => !!(doc && doc.settings && doc.settings.tpl === 'design');
  window.isDesign = isDesign;
  const PRESETS = [
    ['v21', 'ไวนิลแนวนอน 2:1', 'cm', 300, 150], ['v169', 'ไวนิลแนวนอน 16:9', 'cm', 400, 225],
    ['a4p', 'โปสเตอร์ A4 แนวตั้ง', 'cm', 21, 29.7], ['a4l', 'โปสเตอร์ A4 แนวนอน', 'cm', 29.7, 21],
    ['a3p', 'โปสเตอร์ A3 แนวตั้ง', 'cm', 29.7, 42], ['a3l', 'โปสเตอร์ A3 แนวนอน', 'cm', 42, 29.7],
    ['scr', 'ภาพหน้าจอ 16:9', 'px', 1920, 1080], ['fb1', 'โพสต์เฟซบุ๊ก 1:1', 'px', 1080, 1080], ['fb45', 'โพสต์เฟซบุ๊ก 4:5', 'px', 1080, 1350]];
  const SHAPES = [
    ['rect', 'สี่เหลี่ยม', { kind: 'rect' }], ['ellipse', 'วงรี', { kind: 'ellipse' }],
    ['diamond', 'ข้าวหลามตัด', { kind: 'poly', pts: [[.5, 0], [1, .5], [.5, 1], [0, .5]] }],
    ['plaque', 'แผ่นป้ายตัดมุม', { kind: 'poly', pts: [[.06, 0], [.94, 0], [1, .5], [.94, 1], [.06, 1], [0, .5]] }],
    ['tailL', 'หางริบบิ้น (ซ้าย)', { kind: 'poly', pts: [[0, 0], [1, 0], [1, 1], [0, 1], [.32, .5]] }],
    ['tailR', 'หางริบบิ้น (ขวา)', { kind: 'poly', pts: [[0, 0], [1, 0], [.68, .5], [1, 1], [0, 1]] }],
    ['line', 'เส้น', { kind: 'line' }]];
  const KIND_TH = { rect: 'สี่เหลี่ยม', ellipse: 'วงรี', poly: 'รูปทรง', line: 'เส้น' };
  const r2 = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 10000) / 10000;
  const num = (v, d) => { const n = parseFloat(v); return isFinite(n) ? n : d; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmtN = v => String(r2(v));
  const IOS = /iPad|iPhone/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function logical(u, w, h) { if (u === 'px') return { W: Math.max(1, Math.round(w)), H: Math.max(1, Math.round(h)) }; const k = 1920 / Math.max(w, h); return { W: Math.round(w * k), H: Math.round(h * k) }; }
  const unitTH = u => u === 'cm' ? 'ซม.' : 'px';
  function sizeLabel(d) { const p = PRESETS.find(p => p[2] === d.u && +p[3] === +d.w && +p[4] === +d.h); return (p ? p[1] + ' · ' : '') + fmtN(d.w) + ' × ' + fmtN(d.h) + ' ' + unitTH(d.u); }
  function defDesign(u, w, h) { return Object.assign({ u, w, h, bg: '#ffffff', els: [], media: {} }, logical(u, w, h)); }
  const DS = () => doc.settings.design;
  const els = () => DS().els;
  const elOf = id => els().find(e => e.id === id);
  const uid = () => 'e' + Math.random().toString(36).slice(2, 9);
  const sc0 = () => { const d = DS(); return Math.min(d.W / 1920, d.H / 1080); };
  let SEL = [], EDIT = null, K = 1, FIT = true, LAST = null, PANEL = 'tpl', UI = null, OP = null, G = [], MQ = null, CLIP = null;
  const NODE = new Map(), SIG = new Map(), HGT = {}, PTR = new Map();

  /* ---------- เอกสาร: ตรวจโครงสร้าง ---------- */
  function sanitize() {
    const s = doc && doc.settings; if (!s || s.tpl !== 'design') return;
    const b = doc.blocks || [];
    const empty = b.length <= 1 && (!b[0] || (b[0].t === 'para' && !String(b[0].html || '').replace(/<br\s*\/?>/g, '').trim()));
    if (!empty) { delete s.design; s.tpl = ''; return; } // แม่แบบเอกสารอื่นที่สร้างทับงานออกแบบ → ออกจากโหมด
    if (!s.design || typeof s.design !== 'object') s.design = defDesign('px', 1920, 1080);
    const d = s.design;
    if (!Array.isArray(d.els)) d.els = [];
    if (!d.media || typeof d.media !== 'object') d.media = {};
    if (!d.u) d.u = 'px';
    if (!(d.w > 0) || !(d.h > 0)) { d.w = d.W || 1920; d.h = d.H || 1080; }
    if (!(d.W > 0) || !(d.H > 0)) Object.assign(d, logical(d.u, d.w, d.h));
    d.els = d.els.filter(e => e && typeof e === 'object' && /^(img|text|shape)$/.test(e.t));
    d.els.forEach(e => { if (!e.id) e.id = uid(); e.x = +e.x || 0; e.y = +e.y || 0; e.w = +e.w || 10; if (e.t !== 'text') e.h = +e.h || 10; if (e.t === 'text') { e.text = String(e.text == null ? '' : e.text); e.size = +e.size || 40; } });
  }

  /* ---------- รูป / ไฟล์ในแพ็ก ---------- */
  const IMG = {}, BAK = {}, JS = {};
  function srcURL(src) {
    if (!src) return '';
    if (/^(data:|blob:|https?:)/.test(src)) return src;
    const m = DS().media; if (m && m[src]) return m[src];
    if (BAK[src]) return BAK[src];
    return src.startsWith('p:') ? DZ + src.slice(2) : DZ + src;
  }
  function imgOf(src) { let o = IMG[src]; if (!o) { o = new Image(); o.src = srcURL(src); IMG[src] = o; } return o; }
  function loaded(o) { return o.complete && o.naturalWidth ? Promise.resolve(o) : new Promise(r => { const f = () => r(o); o.addEventListener('load', f, { once: true }); o.addEventListener('error', f, { once: true }); if (o.complete) r(o); }); }
  function blobData(b) { return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => no(f.error); f.readAsDataURL(b); }); }
  function getJSON(p) { if (!JS[p]) JS[p] = fetch(DZ + p).then(r => { if (!r.ok) throw new Error('โหลด ' + p + ' ไม่ได้'); return r.json(); }).catch(e => { delete JS[p]; throw e; }); return JS[p]; }
  async function packMedia(path) {
    const key = 'p:' + path, m = DS().media;
    if (!m[key]) { if (BAK[key]) m[key] = BAK[key]; else { const r = await fetch(DZ + path); if (!r.ok) throw new Error('โหลด ' + path + ' ไม่ได้'); m[key] = await blobData(await r.blob()); } }
    return key;
  }
  function prune() { const d = DS(), used = new Set(d.els.filter(e => e.t === 'img').map(e => e.src)); for (const k of Object.keys(d.media)) if (!used.has(k)) { BAK[k] = d.media[k]; delete d.media[k]; } }
  function unprune(list) { const d = DS(); (list || d.els).forEach(e => { if (e.t === 'img' && !d.media[e.src] && BAK[e.src]) d.media[e.src] = BAK[e.src]; }); }
  const isSVG = src => /^data:image\/svg|\.svg$/i.test(srcURL(src).slice(0, 40)) || /\.svg$/i.test(src);
  const isBg = e => { const d = DS(); return !!(e && e.lock && e.t === 'img' && e.x <= .5 && e.y <= .5 && e.x + e.w >= d.W - .5 && e.y + e.h >= d.H - .5); };
  async function fontsOK() { try { await Promise.all([document.fonts.load('400 40px THS', 'กA'), document.fonts.load('700 40px THS', 'กA')]); } catch (e) { } }

  /* ---------- ประวัติ (ย้อนกลับ/ทำซ้ำ) ---------- */
  const H = { st: [], i: -1 };
  const state = () => { const d = DS(); return JSON.stringify([d.u, d.w, d.h, d.W, d.H, d.bg, d.els]); };
  function hreset() { H.st = [state()]; H.i = 0; }
  function commit() {
    prune(); const s = state();
    if (H.st[H.i] !== s) { H.st.splice(H.i + 1); H.st.push(s); if (H.st.length > 150) H.st.shift(); H.i = H.st.length - 1; }
    render(); changed(true);
  }
  function hgo(i) {
    if (i < 0 || i >= H.st.length) return; finishEdit(true); H.i = i;
    const d = DS(), a = JSON.parse(H.st[i]), oldW = d.W, oldH = d.H;
    [d.u, d.w, d.h, d.W, d.H, d.bg, d.els] = a; unprune(); SEL = SEL.filter(id => elOf(id));
    if ((oldW !== d.W || oldH !== d.H) && FIT) K = fitK();
    render(); changed(true);
  }
  const undo = () => hgo(H.i - 1), redo = () => hgo(H.i + 1);

  /* ---------- วาดชิ้นงานด้วย DOM (จอ + PDF) ---------- */
  function tsh(e) {
    const a = [];
    if (e.outline && e.outline.w > 0) { const w = e.outline.w, n = clamp(Math.ceil(Math.PI * w), 8, 48); for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n; a.push(`${r2(w * Math.cos(t))}px ${r2(w * Math.sin(t))}px 0 ${e.outline.c}`); } }
    if (e.shadow) a.push(`${e.shadow.dx}px ${e.shadow.dy}px 0 ${e.shadow.c}`);
    return a.join(',');
  }
  function dirs(w) { const n = clamp(Math.ceil(Math.PI * w), 8, 48), out = []; for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n; out.push([r2(w * Math.cos(t)), r2(w * Math.sin(t))]); } return out; }
  function shapeSVG(e) {
    const w = r2(e.w), h = r2(e.h), f = e.fill || 'none', st = e.stroke && e.sw > 0 ? ` stroke="${esc(e.stroke)}" stroke-width="${e.sw}"` : '', p = ` fill="${esc(f)}"${st}`;
    let g;
    if (e.kind === 'ellipse') g = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}"${p}/>`;
    else if (e.kind === 'poly') g = `<polygon points="${(e.pts || []).map(q => r2(q[0] * w) + ',' + r2(q[1] * h)).join(' ')}"${p}/>`;
    else if (e.kind === 'line') g = `<line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="${esc(e.stroke || '#000')}" stroke-width="${e.sw || 4}" stroke-linecap="round"/>`;
    else g = `<rect width="${w}" height="${h}"${e.r ? ` rx="${e.r}"` : ''}${p}/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="position:absolute;left:0;top:0;overflow:visible">${g}</svg>`;
  }
  function textStyle(t, e) {
    const s = t.style; s.fontSize = e.size + 'px'; s.fontWeight = e.weight || 400; s.color = e.color || '#000'; s.textAlign = e.align || 'left';
    s.lineHeight = e.lh || 1.2; s.letterSpacing = (e.ls || 0) + 'px'; s.whiteSpace = e.ws === 'pre' ? 'pre' : e.wrap ? 'pre-wrap' : 'nowrap'; s.textShadow = tsh(e);
  }
  function styleBox(n, e) {
    const s = n.style; s.left = e.x + 'px'; s.top = e.y + 'px'; s.width = e.w + 'px'; s.height = e.h != null ? e.h + 'px' : '';
    s.transform = e.rot ? `rotate(${e.rot}deg)` : ''; s.opacity = e.op != null && e.op < 1 ? String(e.op) : ''; s.display = e.hide ? 'none' : '';
  }
  function renderEl(e) {
    const n = document.createElement('div'); n.className = 'dze dz-' + e.t; n.dataset.id = e.id || '';
    if (e.t === 'img') {
      const im = document.createElement('img'); im.alt = ''; im.draggable = false; im.decoding = 'async'; im.src = srcURL(e.src);
      let inner = im;
      if (e.fit === 'cover') im.className = 'cov';
      else if (e.crop) { const c = e.crop, box = document.createElement('div'); box.className = 'dzc'; im.style.cssText = `left:${-c.x / c.w * 100}%;top:${-c.y / c.h * 100}%;width:${100 / c.w}%;height:${100 / c.h}%`; box.appendChild(im); inner = box; }
      if (e.flip) inner.style.transform = 'scaleX(-1)';
      n.appendChild(inner);
    } else if (e.t === 'shape') n.innerHTML = shapeSVG(e);
    else {
      const t = document.createElement('div'); t.className = 'dzt'; textStyle(t, e);
      t.innerHTML = String(e.text || '').split('\n').map(esc).join('<br>'); n.appendChild(t);
      if (e.va === 'middle' && e.h != null) n.classList.add('vm');
    }
    styleBox(n, e); return n;
  }
  function csig(e) {
    if (e.t === 'img') return 'i' + e.src + '|' + (e.fit || '') + '|' + JSON.stringify(e.crop || 0) + '|' + (e.flip ? 1 : 0);
    if (e.t === 'shape') return 's' + JSON.stringify([e.kind, r2(e.w), r2(e.h), e.fill, e.stroke, e.sw, e.pts, e.r]);
    const o = Object.assign({}, e); ['x', 'y', 'w', 'h', 'rot', 'op', 'hide', 'lock', 'name', 'id'].forEach(k => delete o[k]); return 't' + JSON.stringify(o) + (e.h != null ? 'h' : '');
  }
  const elH = e => e.h != null ? e.h : (HGT[e.id] || 0);
  function aabb(e, hh) {
    const w = e.w, h = hh != null ? hh : elH(e), a = (e.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const hw = (w * c + h * s) / 2, hv = (w * s + h * c) / 2, cx = e.x + w / 2, cy = e.y + h / 2;
    return { l: cx - hw, r: cx + hw, t: cy - hv, b: cy + hv, cx, cy };
  }
  function bbox(list) { const bs = list.map(e => aabb(e)); return { l: Math.min(...bs.map(b => b.l)), r: Math.max(...bs.map(b => b.r)), t: Math.min(...bs.map(b => b.t)), b: Math.max(...bs.map(b => b.b)) }; }

  /* ---------- วัดข้อความ (ใช้ร่วมกับ PNG) ---------- */
  let MH = null; const ASC = {};
  const SEG = (window.Intl && Intl.Segmenter) ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null;
  const clusters = s => SEG ? [...SEG.segment(s)].map(x => x.segment) : (s.match(/[\s\S][ัำ-ฺ็-๎̀-ͯ]*/g) || []);
  function mhost() { if (!MH || !MH.isConnected) { MH = document.createElement('div'); MH.id = 'dzMeasure'; MH.style.cssText = 'position:absolute;left:-300000px;top:0;visibility:hidden;pointer-events:none'; document.body.appendChild(MH); } return MH; }
  function ascOf(wt, size) {
    const k = wt + '/' + size; if (ASC[k] != null) return ASC[k];
    const p = document.createElement('div'); p.style.cssText = `position:absolute;left:0;top:0;font-family:THS;font-weight:${wt};font-size:${size}px;line-height:normal;white-space:nowrap`;
    p.innerHTML = 'ก<span style="display:inline-block;width:0;height:0;vertical-align:baseline"></span>'; mhost().appendChild(p);
    const r = document.createRange(); r.selectNodeContents(p.firstChild); const t = r.getBoundingClientRect().top, m = p.lastChild.getBoundingClientRect().top; p.remove();
    return (ASC[k] = m - t);
  }
  function tmeasure(e) {
    const n = renderEl(Object.assign({}, e, { rot: 0, op: 1, hide: false, x: 0, y: 0 })); mhost().appendChild(n);
    const nr = n.getBoundingClientRect(), t = n.querySelector('.dzt'), asc = ascOf(e.weight || 400, e.size), lines = []; let cur = null, nd;
    const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    while ((nd = tw.nextNode())) {
      let i = 0;
      for (const g of clusters(nd.nodeValue)) {
        const rg = document.createRange(); rg.setStart(nd, i); rg.setEnd(nd, i + g.length); i += g.length;
        const q = rg.getClientRects()[0]; if (!q) continue;
        const top = q.top - nr.top, x = q.left - nr.left;
        if (!cur || Math.abs(top - cur.top) > Math.max(1.5, e.size * .05)) { cur = { top, x, s: '', cl: [] }; lines.push(cur); }
        cur.s += g; cur.cl.push({ s: g, x });
      }
    }
    const h = n.offsetHeight; n.remove();
    return { H: h, lines: lines.map(L => ({ s: L.s, x: L.x, y: L.top + asc, cl: L.cl })) };
  }
  function natW(e) {
    const n = renderEl(Object.assign({}, e, { rot: 0, x: 0, y: 0, hide: false })); n.style.width = 'max-content'; n.firstChild.style.width = 'auto';
    mhost().appendChild(n); const w = n.getBoundingClientRect().width; n.remove(); return Math.ceil(w + 1);
  }
  function autoW(e) { // กล่องข้อความแบบไม่ตัดบรรทัด → กว้างพอดีข้อความ ยึดจุดตามการจัดแนว
    if (e.t !== 'text' || e.wrap) return;
    const nw = natW(e); if (Math.abs(nw - e.w) < .5) return;
    const H0 = elH(e), a = (e.rot || 0) * Math.PI / 180, sh = e.align === 'center' ? 0 : e.align === 'right' ? -(nw - e.w) / 2 : (nw - e.w) / 2;
    const cx = e.x + e.w / 2 + sh * Math.cos(a), cy = e.y + H0 / 2 + sh * Math.sin(a);
    e.w = nw; e.x = r2(cx - nw / 2); e.y = r2(cy - H0 / 2);
  }

  /* ---------- หน้าจอ ---------- */
  const I = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const RAIL = [
    ['tpl', I('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>'), 'แม่แบบ'],
    ['els', I('<circle cx="7.5" cy="7.5" r="4"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1"/><path d="M7.5 13.5l4.5 7.5H3z"/><path d="M16.75 13.5l3.75 3.75-3.75 3.75-3.75-3.75z"/>'), 'องค์ประกอบ'],
    ['txt', I('<path d="M5 7V4h14v3M12 4v16M9 20h6"/>'), 'ข้อความ'],
    ['up', I('<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 14v5a1 1 0 001 1h14a1 1 0 001-1v-5"/>'), 'อัปโหลด'],
    ['bg', I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/>'), 'พื้นหลัง'],
    ['size', I('<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>'), 'ขนาด'],
    ['lay', I('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'), 'ชั้น']];
  function buildUI() {
    if (UI) return UI;
    const dz = document.createElement('div'); dz.id = 'dz';
    dz.innerHTML = `<nav id="dzRail">${RAIL.map(([k, ic, t]) => `<button type="button" data-p="${k}" title="${t}">${ic}<span>${t}</span></button>`).join('')}</nav>
<section id="dzPanel"></section>
<div id="dzMain"><div id="dzBar"></div><div id="dzScroll" tabindex="-1"><div id="dzPad"><div id="dzWrap"><div id="dzBoard"></div><div id="dzOv"></div></div></div></div>
<div id="dzZoom"><button type="button" data-z="-" title="ย่อ">−</button><button type="button" data-z="fit" id="dzZv" title="พอดีจอ">100%</button><button type="button" data-z="+" title="ขยาย">+</button></div></div>`;
    $('#main').appendChild(dz);
    UI = { dz, rail: $('#dzRail'), panel: $('#dzPanel'), bar: $('#dzBar'), scroll: $('#dzScroll'), wrap: $('#dzWrap'), board: $('#dzBoard'), ov: $('#dzOv'), zv: $('#dzZv') };
    UI.rail.addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; if (k === PANEL && !document.body.classList.contains('dzcol')) document.body.classList.add('dzcol'); else { document.body.classList.remove('dzcol'); PANEL = k; panel(); } railSync(); if (FIT) setTimeout(() => { K = fitK(); layoutK(); }, 30); });
    $('#dzZoom').addEventListener('click', ev => { const z = ev.target.closest('[data-z]'); if (!z) return; const v = z.dataset.z; if (v === 'fit') { FIT = true; K = fitK(); layoutK(); } else { FIT = false; setK(K * (v === '+' ? 1.25 : 0.8)); } });
    const sc = UI.scroll;
    sc.addEventListener('pointerdown', onDown); sc.addEventListener('pointermove', onMove); sc.addEventListener('pointerup', onUp); sc.addEventListener('pointercancel', onUp);
    sc.addEventListener('wheel', ev => { if (!(ev.ctrlKey || ev.metaKey)) return; ev.preventDefault(); FIT = false; setK(K * Math.exp(-ev.deltaY * .01), ev.clientX, ev.clientY); }, { passive: false });
    UI.bar.addEventListener('click', barClick); UI.bar.addEventListener('input', ev => propEv(ev, false)); UI.bar.addEventListener('change', ev => propEv(ev, true));
    UI.panel.addEventListener('click', panelClick); UI.panel.addEventListener('input', panelInput); UI.panel.addEventListener('change', panelInput);
    UI.panel.addEventListener('pointerdown', layDragStart);
    if (window.ResizeObserver) new ResizeObserver(() => { if (isDesign() && FIT) { K = fitK(); layoutK(); } }).observe(sc);
    return UI;
  }
  function railSync() { const col = document.body.classList.contains('dzcol'); $$('#dzRail [data-p]').forEach(b => b.classList.toggle('on', !col && b.dataset.p === PANEL)); }
  function fitK() { const s = UI.scroll, d = DS(); if (!s.clientWidth) return K || .5; return clamp(Math.min((s.clientWidth - 72) / d.W, (s.clientHeight - 72) / d.H), .01, 8); }
  function layoutK() {
    if (!UI) return; const d = DS();
    UI.wrap.style.width = d.W * K + 'px'; UI.wrap.style.height = d.H * K + 'px'; UI.board.style.transform = `scale(${K})`;
    UI.zv.textContent = Math.round(K * 100) + '%'; drawOverlay();
  }
  function setK(k, cx, cy) {
    const s = UI.scroll, r = s.getBoundingClientRect(); if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const w0 = UI.wrap.getBoundingClientRect(), lx = (cx - w0.left) / K, ly = (cy - w0.top) / K;
    K = clamp(k, .01, 8); layoutK();
    const w1 = UI.wrap.getBoundingClientRect(); s.scrollLeft += (w1.left + lx * K) - cx; s.scrollTop += (w1.top + ly * K) - cy;
  }
  function render() {
    if (!isDesign() || !UI) return;
    const d = DS(), b = UI.board;
    b.style.width = d.W + 'px'; b.style.height = d.H + 'px'; b.style.background = d.bg || '#fff';
    const keep = new Set();
    d.els.forEach((e, i) => {
      keep.add(e.id); let n = NODE.get(e.id);
      if (e.id === EDIT && n) { styleBox(n, e); }
      else { const sg = csig(e); if (!n || SIG.get(e.id) !== sg) { const nn = renderEl(e); if (n) n.replaceWith(nn); n = nn; NODE.set(e.id, n); SIG.set(e.id, sg); } else styleBox(n, e); }
      n.classList.toggle('lk', !!e.lock);
      if (b.children[i] !== n) b.insertBefore(n, b.children[i] || null);
    });
    for (const [id, n] of NODE) if (!keep.has(id)) { n.remove(); NODE.delete(id); SIG.delete(id); }
    while (b.children.length > d.els.length) b.lastChild.remove();
    if (EDIT && !elOf(EDIT)) EDIT = null;
    SEL = SEL.filter(id => elOf(id));
    d.els.forEach(e => { const n = NODE.get(e.id); HGT[e.id] = e.h != null ? e.h : (n ? n.offsetHeight : 0); });
    layoutK(); renderBar();
    if (PANEL === 'lay' && !LD) panelLayers();
    if (typeof status === 'function') status('ออกแบบ · ' + sizeLabel(d));
  }
  function lightUpdate(e) {
    const n = NODE.get(e.id); if (!n) return;
    if (e.t === 'img') styleBox(n, e);
    else { const nn = renderEl(e); nn.classList.toggle('lk', !!e.lock); n.replaceWith(nn); NODE.set(e.id, nn); SIG.set(e.id, csig(e)); HGT[e.id] = e.h != null ? e.h : nn.offsetHeight; }
  }
  function lowRes(e) {
    const d = DS(); if (d.u !== 'cm' || e.t !== 'img' || e.hide || isSVG(e.src)) return 0;
    const o = imgOf(e.src); if (!o.naturalWidth) return 0;
    const ppl = e.fit === 'cover' ? 1 / Math.max(e.w / o.naturalWidth, e.h / o.naturalHeight) : o.naturalWidth * (e.crop ? e.crop.w : 1) / e.w;
    const dpi = ppl * d.W / d.w * 2.54; return dpi < 50 ? Math.max(1, Math.round(dpi)) : 0;
  }
  function handles(e) {
    const set = e.t === 'text' ? ['nw', 'ne', 'se', 'sw', 'w', 'e'] : e.t === 'img' ? ['nw', 'ne', 'se', 'sw'] : e.kind === 'line' ? ['w', 'e'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    return set.map(k => `<b class="dzh h-${k}" data-h="${k}"></b>`).join('') + '<b class="dzh h-rot" data-h="rot" title="หมุน (Shift = ทีละ 15°)"></b>';
  }
  function drawOverlay() {
    if (!UI) return; const ov = UI.ov, d = DS(); ov.style.width = d.W * K + 'px'; ov.style.height = d.H * K + 'px';
    let h = '';
    SEL.forEach(id => {
      const e = elOf(id); if (!e || e.hide) return; const hh = elH(e), one = SEL.length === 1 && !EDIT;
      h += `<div class="dzf${e.lock ? ' lk' : ''}${id === EDIT ? ' ed' : ''}" style="left:${e.x * K}px;top:${e.y * K}px;width:${e.w * K}px;height:${hh * K}px;transform:rotate(${e.rot || 0}deg)">${one && !e.lock ? handles(e) : ''}${e.lock && SEL.length === 1 ? '<i class="dzlk" title="ล็อกอยู่">🔒</i>' : ''}</div>`;
    });
    if (SEL.length > 1) { const list = SEL.map(elOf).filter(e => e && !e.hide); if (list.length) { const b = bbox(list); h += `<div class="dzgb" style="left:${b.l * K}px;top:${b.t * K}px;width:${(b.r - b.l) * K}px;height:${(b.b - b.t) * K}px"></div>`; } }
    if (d.u === 'cm') d.els.forEach(e => { const q = lowRes(e); if (q) { const a = aabb(e), x = clamp(a.r, 0, d.W) * K, y = clamp(a.t, 0, d.H) * K; h += `<i class="dzw" title="ความละเอียดต่ำ (ประมาณ ${q} dpi เมื่อพิมพ์ขนาดจริง)" style="left:${x - 18}px;top:${y + 4}px"></i>`; } });
    G.forEach(g => { h += g.x != null ? `<i class="dzg v" style="left:${g.x * K}px"></i>` : `<i class="dzg h" style="top:${g.y * K}px"></i>`; });
    if (MQ) h += `<i class="dzm" style="left:${MQ.l * K}px;top:${MQ.t * K}px;width:${(MQ.r - MQ.l) * K}px;height:${(MQ.b - MQ.t) * K}px"></i>`;
    ov.innerHTML = h;
  }

  /* ---------- เลือก ลาก ย่อขยาย หมุน ---------- */
  const toL = ev => { const r = UI.wrap.getBoundingClientRect(); return { x: (ev.clientX - r.left) / K, y: (ev.clientY - r.top) / K }; };
  const HX = { nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0] };
  function onDown(ev) {
    if (!isDesign()) return;
    PTR.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (PTR.size === 2 && ev.pointerType === 'touch') { // สองนิ้ว = ซูม (ยกเลิกการลากของนิ้วแรก)
      if (OP && OP.t === 'move' && OP.moved) { OP.orig.forEach(o => { const e = elOf(o.id); if (e) { e.x = o.x; e.y = o.y; } }); render(); }
      const [a, b] = [...PTR.values()]; OP = { t: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, k0: K }; G = []; MQ = null; drawOverlay(); return;
    }
    if (ev.button > 0 || PTR.size > 1) return;
    if (EDIT) { const en = ev.target.closest('#dzBoard .dze'); if (en && en.dataset.id === EDIT) return; finishEdit(); }
    closePop();
    if (document.activeElement && document.activeElement !== document.body && !UI.scroll.contains(document.activeElement) && document.activeElement.blur) document.activeElement.blur();
    const p = toL(ev), hd = ev.target.closest('.dzh'), c0 = { x: ev.clientX, y: ev.clientY };
    if (hd) {
      const e = elOf(SEL[0]); if (!e) return; ev.preventDefault();
      if (hd.dataset.h === 'rot') { const hh = elH(e); OP = { t: 'rot', id: e.id, cx: e.x + e.w / 2, cy: e.y + hh / 2, moved: false }; }
      else { const [hx, hy] = HX[hd.dataset.h], H0 = elH(e), a = (e.rot || 0) * Math.PI / 180, cx = e.x + e.w / 2, cy = e.y + H0 / 2, ax = -hx * e.w / 2, ay = -hy * H0 / 2; OP = { t: 'size', id: e.id, hx, hy, a, A: { x: cx + ax * Math.cos(a) - ay * Math.sin(a), y: cy + ax * Math.sin(a) + ay * Math.cos(a) }, w0: e.w, h0: H0, e0: JSON.parse(JSON.stringify(e)), moved: false }; }
      UI.scroll.setPointerCapture(ev.pointerId); return;
    }
    const nd = ev.target.closest('#dzBoard .dze'), e = nd && elOf(nd.dataset.id);
    if (e && !e.hide) {
      if (ev.shiftKey) { SEL = SEL.includes(e.id) ? SEL.filter(x => x !== e.id) : SEL.concat(e.id); drawOverlay(); renderBar(); syncLayers(); ev.preventDefault(); return; }
      const was = SEL.includes(e.id); if (!was) SEL = [e.id];
      OP = { t: e.lock ? 'lockdown' : 'move', p0: p, c0, id: e.id, was, touch: ev.pointerType === 'touch', moved: false,
        orig: SEL.map(id => { const x = elOf(id); return x && { id, x: x.x, y: x.y, lock: !!x.lock }; }).filter(Boolean), s0: { l: UI.scroll.scrollLeft, t: UI.scroll.scrollTop } };
    } else if (ev.pointerType === 'touch') OP = { t: 'pan', c0, s0: { l: UI.scroll.scrollLeft, t: UI.scroll.scrollTop }, moved: false };
    else { const add = ev.shiftKey ? SEL.slice() : []; if (!ev.shiftKey) SEL = []; OP = { t: 'marq', p0: p, add }; }
    ev.preventDefault(); UI.scroll.setPointerCapture(ev.pointerId); drawOverlay(); renderBar(); syncLayers();
  }
  function snapMove(dx, dy) {
    const d = DS(), mv = OP.orig.filter(o => !o.lock).map(o => Object.assign({}, elOf(o.id), { x: o.x + dx, y: o.y + dy }));
    if (!mv.length) return { dx, dy };
    const b = bbox(mv), th = 7 / K, ids = new Set(OP.orig.map(o => o.id)), xs = [0, d.W / 2, d.W], ys = [0, d.H / 2, d.H];
    d.els.forEach(e => { if (ids.has(e.id) || e.hide || isBg(e)) return; const a = aabb(e); xs.push(a.l, a.cx, a.r); ys.push(a.t, a.cy, a.b); });
    const best = (cands, own) => { let r = null; for (const v of cands) for (const q of own) { const df = v - q; if (Math.abs(df) <= th && (!r || Math.abs(df) < Math.abs(r.df))) r = { df, v }; } return r; };
    const bx = best(xs, [b.l, (b.l + b.r) / 2, b.r]), by = best(ys, [b.t, (b.t + b.b) / 2, b.b]);
    G = []; if (bx) { dx += bx.df; G.push({ x: bx.v }); } if (by) { dy += by.df; G.push({ y: by.v }); }
    return { dx, dy };
  }
  function scaleText(e, e0, k) {
    e.size = r2(e0.size * k); if (e0.ls) e.ls = r2(e0.ls * k);
    if (e0.shadow) e.shadow = { dx: r2(e0.shadow.dx * k), dy: r2(e0.shadow.dy * k), c: e0.shadow.c };
    if (e0.outline) e.outline = { w: r2(e0.outline.w * k), c: e0.outline.c };
    if (e0.h != null) e.h = r2(e0.h * k);
  }
  function onMove(ev) {
    if (PTR.has(ev.pointerId)) PTR.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (!OP) return;
    if (OP.t === 'pinch') { if (PTR.size < 2) return; const [a, b] = [...PTR.values()]; FIT = false; setK(OP.k0 * Math.hypot(a.x - b.x, a.y - b.y) / OP.d0, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
    const p = toL(ev), far = Math.hypot(ev.clientX - (OP.c0 || { x: 0 }).x, ev.clientY - (OP.c0 || { y: 0 }).y) >= 5;
    if (OP.t === 'lockdown') { if (!far) return; if (OP.touch) OP = Object.assign(OP, { t: 'pan', moved: true }); else { SEL = []; OP = { t: 'marq', p0: OP.p0, add: [] }; } }
    if (OP.t === 'move') {
      if (!OP.moved && !far) return; OP.moved = true;
      const s = snapMove(p.x - OP.p0.x, p.y - OP.p0.y);
      OP.orig.forEach(o => { if (o.lock) return; const e = elOf(o.id); if (!e) return; e.x = r2(o.x + s.dx); e.y = r2(o.y + s.dy); const n = NODE.get(o.id); if (n) styleBox(n, e); });
      drawOverlay();
    } else if (OP.t === 'pan') { OP.moved = true; UI.scroll.scrollLeft = OP.s0.l - (ev.clientX - OP.c0.x); UI.scroll.scrollTop = OP.s0.t - (ev.clientY - OP.c0.y); }
    else if (OP.t === 'marq') {
      MQ = { l: Math.min(OP.p0.x, p.x), r: Math.max(OP.p0.x, p.x), t: Math.min(OP.p0.y, p.y), b: Math.max(OP.p0.y, p.y) };
      const hit = els().filter(e => !e.lock && !e.hide && (() => { const a = aabb(e); return a.l < MQ.r && a.r > MQ.l && a.t < MQ.b && a.b > MQ.t; })()).map(e => e.id);
      SEL = [...new Set(OP.add.concat(hit))]; drawOverlay();
    } else if (OP.t === 'size') {
      const o = OP, e = elOf(o.id); if (!e) return; o.moved = true;
      const vx = p.x - o.A.x, vy = p.y - o.A.y, c = Math.cos(o.a), s = Math.sin(o.a), lx = vx * c + vy * s, ly = -vx * s + vy * c, MIN = 6 / K;
      let w = o.hx ? Math.max(MIN, lx * o.hx) : o.w0, h = o.hy ? Math.max(MIN, ly * o.hy) : o.h0;
      const corner = !!(o.hx && o.hy), keep = corner && (e.t === 'text' || (e.t === 'img' ? !ev.shiftKey : ev.shiftKey));
      if (keep) { const k = Math.max(w / o.w0, h / o.h0); w = o.w0 * k; h = o.h0 * k; }
      if (e.t === 'text') { if (corner) { scaleText(e, o.e0, w / o.w0); h = o.h0 * w / o.w0; } else h = o.h0; e.w = r2(w); }
      else { e.w = r2(w); e.h = r2(h); }
      const ncx = o.A.x + (o.hx * w / 2) * c - (o.hy * h / 2) * s, ncy = o.A.y + (o.hx * w / 2) * s + (o.hy * h / 2) * c;
      e.x = r2(ncx - w / 2); e.y = r2(ncy - h / 2);
      lightUpdate(e); drawOverlay();
    } else if (OP.t === 'rot') {
      const e = elOf(OP.id); if (!e) return; OP.moved = true;
      let a = Math.atan2(p.y - OP.cy, p.x - OP.cx) * 180 / Math.PI - 90;
      if (ev.shiftKey) a = Math.round(a / 15) * 15; else { const q = Math.round(a / 45) * 45; if (Math.abs(a - q) < 4) a = q; }
      a = ((a % 360) + 540) % 360 - 180; e.rot = r2(a); if (!e.rot) delete e.rot;
      const n = NODE.get(e.id); if (n) styleBox(n, e); drawOverlay();
    }
  }
  let TAP = { t: 0, id: null };
  function onUp(ev) {
    PTR.delete(ev.pointerId);
    if (!OP) return; const o = OP;
    if (o.t === 'pinch') { if (PTR.size < 2) OP = null; return; }
    OP = null; G = []; MQ = null;
    if (o.t === 'move') {
      if (o.moved) commit();
      else {
        const e = elOf(o.id), now = Date.now(), dbl = TAP.id === o.id && now - TAP.t < 450; TAP = { t: now, id: o.id };
        if (e && e.t === 'text' && (o.was && SEL.length === 1 || dbl)) { SEL = [o.id]; startEdit(o.id); return; }
        if (o.was && SEL.length > 1) SEL = [o.id];
      }
    } else if (o.t === 'lockdown') SEL = [o.id];
    else if (o.t === 'pan' && !o.moved) SEL = o.id ? [o.id] : [];
    else if ((o.t === 'size' || o.t === 'rot') && o.moved) commit();
    drawOverlay(); renderBar(); syncLayers();
  }

  /* ---------- แก้ข้อความ (แตะสองครั้ง / คลิกข้อความที่เลือกอยู่) ---------- */
  const PLAIN = (() => { try { const x = document.createElement('div'); x.contentEditable = 'plaintext-only'; return x.contentEditable === 'plaintext-only'; } catch (e) { return false; } })();
  function startEdit(id) {
    const e = elOf(id); if (!e || e.t !== 'text' || e.lock) return;
    const n = NODE.get(id), t = n && n.querySelector('.dzt'); if (!t) return;
    EDIT = id; SEL = [id]; t.contentEditable = PLAIN ? 'plaintext-only' : 'true'; t.spellcheck = false; n.classList.add('editing');
    t.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    t.oninput = () => { HGT[id] = n.offsetHeight; drawOverlay(); };
    t.onblur = () => setTimeout(() => { if (EDIT === id && !(UI.bar.contains(document.activeElement) || ($('#dzPop') && $('#dzPop').contains(document.activeElement)))) finishEdit(); }, 120);
    drawOverlay(); renderBar();
  }
  function finishEdit(noCommit) {
    if (!EDIT) return; const id = EDIT; EDIT = null; const e = elOf(id), n = NODE.get(id); if (!e || !n) { if (!noCommit) render(); return; }
    const t = n.querySelector('.dzt'); let s = (t.innerText || '').replace(/\r/g, '').replace(/ /g, ' ');
    if (/\n$/.test(s) && !/\n$/.test(e.text)) s = s.slice(0, -1);
    t.removeAttribute('contenteditable'); t.oninput = t.onblur = null; n.classList.remove('editing'); try { getSelection().removeAllRanges(); } catch (er) { }
    SIG.delete(id);
    if (!s.trim()) { DS().els = els().filter(x => x.id !== id); SEL = []; }
    else if (s !== e.text) { e.text = s; lightUpdate(e); autoW(e); }
    if (noCommit) render(); else commit();
  }

  /* ---------- แถบเครื่องมือบน (เปลี่ยนตามชิ้นที่เลือก) ---------- */
  const hex = c => { c = String(c || '#000000').trim(); if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map(x => x + x).join(''); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#000000'; };
  const colorBtn = (k, v, label, tip) => `<label class="dzcl" title="${tip}"><input type="color" data-k="${k}" value="${hex(v)}"><span class="sw" style="background:${esc(v === 'none' ? '#fff' : v)}"></span>${label ? `<span>${label}</span>` : ''}</label>`;
  const ALI = { left: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h14M3 9h9M3 13h14M3 17h9"/></svg>', center: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h14M5.5 9h9M3 13h14M5.5 17h9"/></svg>', right: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h14M8 9h9M3 13h14M8 17h9"/></svg>' };
  const ICD = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 4H5a1 1 0 00-1 1v8"/></svg>', ICO = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 3l7 4-7 4-7-4z"/><path d="M3 11l7 4 7-4"/></svg>';
  function renderBar(force) {
    if (!UI) return; const a = document.activeElement;
    if (!force && a && UI.bar.contains(a) && a.tagName === 'INPUT' && a.type !== 'color') return;
    const list = SEL.map(elOf).filter(Boolean), one = list.length === 1 ? list[0] : null, d = DS(); let h = '';
    if (!list.length) h = `<span class="dzinfo">${esc(sizeLabel(d))}</span><span class="sep"></span>${colorBtn('bg', d.bg, 'สีพื้นป้าย', 'สีพื้นป้าย')}<span class="grow"></span><span class="dzhint">แตะชิ้นงานเพื่อเลือก · แตะข้อความสองครั้งเพื่อแก้</span>`;
    else {
      if (one && one.t === 'text') h += `<button data-a="fs-" title="เล็กลง">−</button><input type="number" data-k="size" value="${r2(one.size)}" min="2" step="1" title="ขนาดตัวอักษร"><button data-a="fs+" title="ใหญ่ขึ้น">+</button>
<button data-a="bold" class="${(one.weight || 400) >= 600 ? 'on' : ''}" title="ตัวหนา"><b>B</b></button>${colorBtn('color', one.color, '', 'สีตัวอักษร')}
<span class="sep"></span>${['left', 'center', 'right'].map(v => `<button data-a="al" data-v="${v}" class="${(one.align || 'left') === v ? 'on' : ''}" title="${{ left: 'ชิดซ้าย', center: 'กึ่งกลาง', right: 'ชิดขวา' }[v]}">${ALI[v]}</button>`).join('')}
<button data-pop="sp" title="ระยะห่างตัวอักษรและระยะบรรทัด">ระยะ</button><button data-pop="sh" class="${one.shadow ? 'on' : ''}" title="เงาตัวอักษร">เงา</button><button data-pop="ol" class="${one.outline ? 'on' : ''}" title="เส้นขอบตัวอักษร">เส้นขอบ</button>
<span class="sep"></span><button data-a="edit" title="แก้ข้อความ (Enter)">✎ แก้ข้อความ</button>`;
      if (one && one.t === 'img') h += `<button data-a="repl" title="เปลี่ยนรูป">🖼 เปลี่ยนรูป</button><button data-a="flip" class="${one.flip ? 'on' : ''}" title="กลับซ้าย–ขวา">⇋ กลับด้าน</button>${one.fit === 'cover' ? '' : '<button data-pop="crop" title="ครอบตัด">✂ ครอบตัด</button>'}${isBg(one) ? '' : '<button data-a="fill" title="ขยายเต็มป้ายเป็นพื้นหลัง">⤢ เต็มป้าย</button>'}`;
      if (one && one.t === 'shape') h += one.kind === 'line' ? `${colorBtn('stroke', one.stroke || '#000000', 'สีเส้น', 'สีเส้น')}<label class="dzn">หนา <input type="number" data-k="sw" value="${r2(one.sw || 4)}" min="0.5" step="0.5"></label>`
        : `${colorBtn('fill', one.fill === 'none' ? '#ffffff' : one.fill, 'สีพื้น', 'สีพื้น')}<button data-a="nofill" class="${one.fill === 'none' ? 'on' : ''}" title="ไม่มีสีพื้น">ไม่มีพื้น</button><span class="sep"></span>${colorBtn('stroke', one.stroke || '#000000', 'สีขอบ', 'สีเส้นขอบ')}<label class="dzn">ขอบ <input type="number" data-k="sw" value="${r2(one.sw || 0)}" min="0" step="0.5" title="ความหนาเส้นขอบ"></label>${one.kind === 'rect' ? `<label class="dzn">มุมโค้ง <input type="number" data-k="r" value="${r2(one.r || 0)}" min="0" step="1"></label>` : ''}`;
      if (list.length > 1) h += `<span class="dzinfo">เลือก ${list.length} ชิ้น</span>`;
      const allLock = list.every(e => e.lock);
      h += `<span class="grow"></span><button data-pop="op" title="ความโปร่งใส"><svg viewBox="0 0 20 20" width="17" height="17"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 3a7 7 0 010 14z" fill="currentColor"/></svg> โปร่งใส</button><button data-pop="ord" title="ลำดับชั้น">${ICO} ลำดับ</button><button data-a="lock" class="${allLock ? 'on' : ''}" title="${allLock ? 'ปลดล็อก' : 'ล็อก (ห้ามย้าย)'}">${allLock ? '🔒' : '🔓'}</button><button data-a="dup" title="ทำซ้ำ (⌘D)">${ICD}</button><button data-a="del" title="ลบ (Delete)">🗑</button>`;
    }
    UI.bar.innerHTML = h;
  }
  function closePop() { $$('#dzPop').forEach(p => p.remove()); }
  function openPop(k, btn) {
    const was = $('#dzPop'); closePop(); if (was && was.dataset.k === k) return;
    const list = SEL.map(elOf).filter(Boolean), e = list[0]; if (!e) return; let h = '';
    if (k === 'sp') h = `<div class="r"><label>ระยะตัวอักษร</label><input type="range" data-k="ls" min="${-r2(e.size * .1)}" max="${r2(e.size * .5)}" step="0.1" value="${e.ls || 0}"><input type="number" data-k="ls" step="0.5" value="${r2(e.ls || 0)}"></div>
<div class="r"><label>ระยะบรรทัด</label><input type="range" data-k="lh" min="0.6" max="3" step="0.05" value="${e.lh || 1.2}"><input type="number" data-k="lh" step="0.05" value="${e.lh || 1.2}"></div>
<div class="r"><label><input type="checkbox" data-k="wrap" ${e.wrap ? 'checked' : ''}> ตัดบรรทัดตามความกว้างกล่อง</label></div>`;
    else if (k === 'sh') { const s = e.shadow || { dx: r2(e.size * .04), dy: r2(e.size * .04), c: '#000000' }; h = `<div class="r"><label><input type="checkbox" data-k="shOn" ${e.shadow ? 'checked' : ''}> ใส่เงา</label></div><div class="r"><label>เลื่อนแนวนอน</label><input type="number" data-k="shx" step="1" value="${r2(s.dx)}"></div><div class="r"><label>เลื่อนแนวตั้ง</label><input type="number" data-k="shy" step="1" value="${r2(s.dy)}"></div><div class="r"><label>สีเงา</label>${colorBtn('shc', s.c, '', 'สีเงา')}</div>`; }
    else if (k === 'ol') { const o = e.outline || { w: r2(Math.max(1, e.size * .04)), c: '#000000' }; h = `<div class="r"><label><input type="checkbox" data-k="olOn" ${e.outline ? 'checked' : ''}> ใส่เส้นขอบ</label></div><div class="r"><label>ความหนา</label><input type="range" data-k="olw" min="0.5" max="${r2(Math.max(8, e.size * .2))}" step="0.5" value="${o.w}"><input type="number" data-k="olw" step="0.5" min="0" value="${r2(o.w)}"></div><div class="r"><label>สีเส้นขอบ</label>${colorBtn('olc', o.c, '', 'สีเส้นขอบ')}</div>`; }
    else if (k === 'op') { const v = Math.round((e.op != null ? e.op : 1) * 100); h = `<div class="r"><label>ความทึบ</label><input type="range" data-k="op" min="5" max="100" step="1" value="${v}"><input type="number" data-k="op" min="5" max="100" value="${v}"><span>%</span></div>`; }
    else if (k === 'ord') h = `<div class="col"><button data-a="front">⤒ นำมาหน้าสุด</button><button data-a="fwd">↑ นำมาข้างหน้า</button><button data-a="bwd">↓ ส่งไปข้างหลัง</button><button data-a="back">⤓ ส่งไปหลังสุด</button></div>`;
    else if (k === 'crop') { const c = e.crop || { x: 0, y: 0, w: 1, h: 1 }, v = { l: c.x, t: c.y, r: 1 - c.x - c.w, b: 1 - c.y - c.h }; if (e.flip) [v.l, v.r] = [v.r, v.l]; h = ['l', 'r', 't', 'b'].map(s => `<div class="r"><label>${{ l: 'ตัดซ้าย', r: 'ตัดขวา', t: 'ตัดบน', b: 'ตัดล่าง' }[s]}</label><input type="range" data-k="c${s}" min="0" max="90" step="0.5" value="${r2(v[s] * 100)}"><span class="v">${Math.round(v[s] * 100)}%</span></div>`).join('') + '<div class="r"><button data-a="cropReset">คืนรูปเต็ม</button></div>'; }
    const p = document.createElement('div'); p.id = 'dzPop'; p.dataset.k = k; p.innerHTML = h; document.body.appendChild(p);
    const r = btn.getBoundingClientRect(); p.style.left = clamp(r.left, 8, innerWidth - p.offsetWidth - 8) + 'px'; p.style.top = (r.bottom + 6) + 'px';
    p.addEventListener('input', ev => propEv(ev, false)); p.addEventListener('change', ev => propEv(ev, true)); p.addEventListener('click', barClick);
    const out = ev => { if (!p.isConnected) return document.removeEventListener('pointerdown', out, true); if (!p.contains(ev.target) && !btn.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', out, true); } };
    setTimeout(() => document.addEventListener('pointerdown', out, true), 0);
  }
  let PT = 0;
  function propEv(ev, fin) {
    const inp = ev.target, k = inp.dataset && inp.dataset.k; if (!k) return;
    if (EDIT) finishEdit(true);
    if (k === 'bg') { DS().bg = inp.value; UI.board.style.background = inp.value; const sw = inp.parentNode.querySelector('.sw'); if (sw) sw.style.background = inp.value; if (fin) commit(); return; }
    let v = inp.type === 'checkbox' ? inp.checked : (inp.type === 'number' || inp.type === 'range') ? num(inp.value, null) : inp.value;
    if (v === null) return;
    const pop = $('#dzPop'); if (pop && pop.contains(inp)) { $$(`[data-k="${k}"]`, pop).forEach(x => { if (x !== inp && x.type !== 'checkbox') x.value = inp.value; }); const sv = inp.parentNode.querySelector('.v'); if (sv) sv.textContent = Math.round(v) + '%'; }
    const sw = inp.type === 'color' && inp.parentNode.querySelector('.sw'); if (sw) sw.style.background = v;
    SEL.map(elOf).filter(Boolean).forEach(e => {
      const T = e.t === 'text';
      switch (k) {
        case 'size': if (T && v > 0) { e.size = v; autoW(e); } break;
        case 'color': if (T) e.color = v; break;
        case 'ls': if (T) { e.ls = v; if (!v) delete e.ls; autoW(e); } break;
        case 'lh': if (T && v > 0) e.lh = clamp(v, .5, 5); break;
        case 'wrap': if (T) { if (v) e.wrap = true; else { delete e.wrap; autoW(e); } } break;
        case 'shOn': if (T) { if (v) e.shadow = e.shadow || { dx: r2(e.size * .04), dy: r2(e.size * .04), c: '#000000' }; else delete e.shadow; } break;
        case 'shx': case 'shy': case 'shc': if (T) { e.shadow = e.shadow || { dx: 0, dy: 0, c: '#000000' }; if (k === 'shx') e.shadow.dx = v; else if (k === 'shy') e.shadow.dy = v; else e.shadow.c = v; if (pop) { const cb = $('[data-k="shOn"]', pop); if (cb) cb.checked = true; } } break;
        case 'olOn': if (T) { if (v) e.outline = e.outline || { w: r2(Math.max(1, e.size * .04)), c: '#000000' }; else delete e.outline; } break;
        case 'olw': case 'olc': if (T) { e.outline = e.outline || { w: 2, c: '#000000' }; if (k === 'olw') e.outline.w = Math.max(0, v); else e.outline.c = v; if (pop) { const cb = $('[data-k="olOn"]', pop); if (cb) cb.checked = true; } } break;
        case 'op': e.op = clamp(v, 5, 100) / 100; if (e.op >= 1) delete e.op; break;
        case 'fill': if (e.t === 'shape') e.fill = v; break;
        case 'stroke': if (e.t === 'shape') { e.stroke = v; if (e.kind !== 'line' && !(e.sw > 0)) e.sw = Math.max(1, r2(2 * sc0())); } break;
        case 'sw': if (e.t === 'shape') e.sw = Math.max(0, v); break;
        case 'r': if (e.t === 'shape') { e.r = Math.max(0, v); if (!e.r) delete e.r; } break;
        case 'cl': case 'cr': case 'ct': case 'cb': if (e.t === 'img') cropSide(e, k[1], v / 100); break;
      }
      lightUpdate(e);
    });
    drawOverlay();
    if (fin) { commit(); if (/^(shOn|olOn|wrap)$/.test(k)) renderBar(true); }
    else { clearTimeout(PT); PT = setTimeout(() => { if (!OP) { prune(); const s = state(); if (H.st[H.i] !== s) { H.st.splice(H.i + 1); H.st.push(s); H.i = H.st.length - 1; changed(true); } } }, 900); }
  }
  function cropSide(e, side, v) {
    const c = e.crop || { x: 0, y: 0, w: 1, h: 1 }, s = { l: c.x, t: c.y, r: 1 - c.x - c.w, b: 1 - c.y - c.h };
    if (e.flip) [s.l, s.r] = [s.r, s.l];
    s[side] = clamp(v, 0, .9); if (s.l + s.r > .95) s[side] = .95 - (side === 'l' ? s.r : side === 'r' ? s.l : 0); if (s.t + s.b > .95) s[side] = .95 - (side === 't' ? s.b : side === 'b' ? s.t : 0);
    if (e.flip) [s.l, s.r] = [s.r, s.l];
    setCrop(e, { x: s.l, y: s.t, w: 1 - s.l - s.r, h: 1 - s.t - s.b });
  }
  function setCrop(e, nc) {
    const oc = e.crop || { x: 0, y: 0, w: 1, h: 1 }, fw = e.w / oc.w, fh = e.h / oc.h, a = (e.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const ocx = e.x + e.w / 2, ocy = e.y + e.h / 2, ox = -e.w / 2 - oc.x * fw, oy = -e.h / 2 - oc.y * fh;
    const nw = nc.w * fw, nh = nc.h * fh; let lx = ox + nc.x * fw + nw / 2; const ly = oy + nc.y * fh + nh / 2; if (e.flip) lx = -lx;
    const ncx = ocx + lx * c - ly * s, ncy = ocy + lx * s + ly * c;
    e.w = r2(nw); e.h = r2(nh); e.x = r2(ncx - nw / 2); e.y = r2(ncy - nh / 2);
    if (nc.x <= 0 && nc.y <= 0 && nc.w >= 1 && nc.h >= 1) delete e.crop; else e.crop = { x: r4(nc.x), y: r4(nc.y), w: r4(nc.w), h: r4(nc.h) };
  }
  async function barClick(ev) {
    const b = ev.target.closest('[data-a],[data-pop]'); if (!b) return;
    if (EDIT && b.dataset.a !== 'edit') finishEdit(true);
    if (b.dataset.pop) return openPop(b.dataset.pop, b);
    const a = b.dataset.a, list = SEL.map(elOf).filter(Boolean), e = list[0];
    if (a === 'edit') return startEdit(SEL[0]);
    if (a === 'del') return del();
    if (a === 'dup') return dup();
    if (a === 'repl' && e) return replImg(e);
    if (/^(front|fwd|bwd|back)$/.test(a)) { order(a); closePop(); return; }
    if (a === 'cropReset' && e) { setCrop(e, { x: 0, y: 0, w: 1, h: 1 }); closePop(); return commit(); }
    list.forEach(x => {
      if (a === 'fs-' || a === 'fs+') { if (x.t === 'text') { x.size = Math.max(2, Math.round(x.size * (a === 'fs+' ? 1.1 : 1 / 1.1))); lightUpdate(x); autoW(x); } }
      else if (a === 'bold') { if (x.t === 'text') { x.weight = (e.weight || 400) >= 600 ? 400 : 700; lightUpdate(x); autoW(x); } }
      else if (a === 'al') { if (x.t === 'text') x.align = b.dataset.v; }
      else if (a === 'flip') { if (x.t === 'img') { if (x.flip) delete x.flip; else x.flip = true; } }
      else if (a === 'nofill') { if (x.t === 'shape') x.fill = x.fill === 'none' ? '#2F55A8' : 'none'; }
      else if (a === 'lock') { if (list.every(y => y.lock)) delete x.lock; else x.lock = true; }
      else if (a === 'fill') { if (x.t === 'img') { const d = DS(); Object.assign(x, { x: 0, y: 0, w: d.W, h: d.H, fit: 'cover', lock: true }); delete x.rot; delete x.crop; const L = els(); L.splice(L.indexOf(x), 1); L.unshift(x); } }
    });
    commit();
  }
  function del() { const ids = new Set(SEL.filter(id => { const e = elOf(id); return e && !e.lock; })); if (!ids.size) { if (SEL.length) toast('ชิ้นที่ล็อกไว้ลบไม่ได้ · ปลดล็อกก่อน'); return; } DS().els = els().filter(e => !ids.has(e.id)); SEL = []; closePop(); commit(); }
  function dup() {
    const L = els(), off = r2(24 * sc0()), out = [];
    SEL.map(elOf).filter(Boolean).forEach(e => { const c = JSON.parse(JSON.stringify(e)); c.id = uid(); delete c.lock; if (!isBg(e)) { c.x = r2(c.x + off); c.y = r2(c.y + off); } L.splice(L.indexOf(e) + 1 + out.length, 0, c); out.push(c.id); });
    if (out.length) { SEL = out; commit(); }
  }
  function order(a) {
    const L = els(), ids = new Set(SEL), sel = L.filter(e => ids.has(e.id)); if (!sel.length) return;
    let rest = L.filter(e => !ids.has(e.id));
    if (a === 'front') rest = rest.concat(sel);
    else if (a === 'back') { let i = 0; while (i < rest.length && isBg(rest[i])) i++; rest.splice(i, 0, ...sel); }
    else { const idx = L.indexOf(sel[0]); let tgt = a === 'fwd' ? idx + 1 : idx - 1; tgt = clamp(tgt, 0, rest.length); rest.splice(tgt, 0, ...sel); }
    DS().els = rest; commit();
  }
  function nudge(dx, dy) {
    SEL.map(elOf).filter(e => e && !e.lock).forEach(e => { e.x = r2(e.x + dx); e.y = r2(e.y + dy); const n = NODE.get(e.id); if (n) styleBox(n, e); });
    drawOverlay(); clearTimeout(nudge.t); nudge.t = setTimeout(commit, 400);
  }

  /* ---------- เพิ่มชิ้นงาน ---------- */
  function addEls(list, edit) { const L = els(); list.forEach(e => { e.id = uid(); L.push(e); }); SEL = list.map(e => e.id); commit(); if (edit && list.length === 1) setTimeout(() => startEdit(list[0].id), 30); }
  const darkBg = () => { const c = hex(DS().bg); const v = parseInt(c.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255; return (r * 299 + g * 587 + b * 114) / 1000 < 140 || els().some(isBg); };
  const TXT = { h1: ['หัวเรื่อง', 120, 700], h2: ['หัวรอง', 72, 700], p: ['พิมพ์เนื้อความที่นี่', 44, 400] };
  function textEl(s, k, at) {
    const [t0, fs, wt] = TXT[k || 'p'], d = DS(), sc = sc0();
    const e = { t: 'text', text: s || t0, x: 0, y: 0, w: 100, size: r2(fs * sc), weight: wt, color: darkBg() ? '#FFFFFF' : '#0E1A4A', align: 'center', lh: 1.25 };
    if (k === 'p' || (s && s.length > 40)) { e.wrap = true; e.w = r2(Math.min(d.W * .8, 1100 * sc)); e.align = 'left'; } else e.w = natW(e);
    const hh = e.size * e.lh * (e.wrap ? Math.max(1, Math.ceil(natW(Object.assign({}, e, { wrap: false })) / e.w)) : String(e.text).split('\n').length);
    const cx = at ? at.x : d.W / 2, cy = at ? at.y : d.H / 2; e.x = r2(cx - e.w / 2); e.y = r2(cy - hh / 2); return e;
  }
  async function addPackEl(it) {
    try { status('กำลังโหลดรูป…'); const key = await packMedia(it.file), d = DS(), s = sc0(), w = it.w * s, h = it.h * s; addEls([{ t: 'img', src: key, x: r2((d.W - w) / 2), y: r2((d.H - h) / 2), w: r2(w), h: r2(h), name: it.name }]); }
    catch (e) { toast('โหลดองค์ประกอบไม่สำเร็จ (ต้องต่ออินเทอร์เน็ตครั้งแรก): ' + e.message, 4000); }
  }
  function addShape(k) {
    const S = SHAPES.find(x => x[0] === k); if (!S) return; const d = DS(), s = sc0();
    const e = Object.assign({ t: 'shape', name: S[1] }, JSON.parse(JSON.stringify(S[2])));
    if (e.kind === 'line') Object.assign(e, { w: r2(600 * s), h: r2(Math.max(24, 30 * s)), stroke: darkBg() ? '#FFFFFF' : '#0E1A4A', sw: r2(Math.max(2, 6 * s)) });
    else Object.assign(e, { w: r2((k === 'tailL' || k === 'tailR' ? 80 : k === 'plaque' ? 640 : 360) * s), h: r2((k === 'plaque' || k === 'tailL' || k === 'tailR' ? 90 : 360) * s), fill: '#E6BC5C' });
    e.x = r2((d.W - e.w) / 2); e.y = r2((d.H - e.h) / 2); addEls([e]);
  }
  function pickFiles(multi) { return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = !!multi; i.onchange = () => res([...(i.files || [])]); i.click(); }); }
  async function fileMedia(f) {
    const url = await blobData(f), key = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); DS().media[key] = url;
    const o = imgOf(key); await loaded(o); if (!o.naturalWidth) { delete DS().media[key]; toast('เปิดรูปนี้ไม่ได้: ' + f.name); return null; }
    return { key, o };
  }
  async function addFiles(files, at) {
    const out = [];
    for (const f of files) {
      if (!/^image\//.test(f.type) && !/\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i.test(f.name)) continue;
      const m = await fileMedia(f); if (!m) continue;
      const d = DS(), nw = m.o.naturalWidth, nh = m.o.naturalHeight, k = Math.min(d.W * .6 / nw, d.H * .6 / nh), w = nw * k, h = nh * k, off = out.length * 24 * sc0();
      const cx = (at ? at.x : d.W / 2) + off, cy = (at ? at.y : d.H / 2) + off;
      out.push({ t: 'img', src: m.key, x: r2(cx - w / 2), y: r2(cy - h / 2), w: r2(w), h: r2(h), name: f.name.replace(/\.[^.]+$/, '') });
    }
    if (out.length) addEls(out);
  }
  async function replImg(e) {
    const [f] = await pickFiles(false); if (!f) return; const m = await fileMedia(f); if (!m) return;
    if (e.fit !== 'cover') { const cx = e.x + e.w / 2, cy = e.y + e.h / 2, nh = e.w * m.o.naturalHeight / m.o.naturalWidth; e.h = r2(nh); e.y = r2(cy - nh / 2); e.x = r2(cx - e.w / 2); delete e.crop; }
    e.src = m.key; delete e.name; commit();
  }
  async function bgImage() {
    const [f] = await pickFiles(false); if (!f) return; const m = await fileMedia(f); if (!m) return; const d = DS(), ex = d.els.find(isBg);
    if (ex) { ex.src = m.key; ex.fit = 'cover'; delete ex.crop; delete ex.flip; } else d.els.unshift({ id: uid(), t: 'img', src: m.key, x: 0, y: 0, w: d.W, h: d.H, fit: 'cover', lock: true, name: 'ภาพพื้นหลัง' });
    commit();
  }

  /* ---------- แม่แบบ / ขนาด ---------- */
  function scaleEl(e, s, ox, oy) {
    const x = e.x, y = e.y; e.w = r2(e.w * s); if (e.h != null) e.h = r2(e.h * s); e.x = r2(ox + x * s); e.y = r2(oy + y * s);
    if (e.t === 'text') { e.size = r2(e.size * s); if (e.ls) e.ls = r2(e.ls * s); if (e.shadow) e.shadow = { dx: r2(e.shadow.dx * s), dy: r2(e.shadow.dy * s), c: e.shadow.c }; if (e.outline) e.outline = { w: r2(e.outline.w * s), c: e.outline.c }; }
    if (e.t === 'shape' && e.sw) e.sw = r2(e.sw * s); if (e.t === 'shape' && e.r) e.r = r2(e.r * s);
  }
  async function useTemplate(t) {
    const d = DS(), bw = (t.base && t.base.w) || 1920, bh = (t.base && t.base.h) || 1080, srcs = [...new Set(t.els.filter(e => e.t === 'img').map(e => e.src))], map = {};
    for (const s of srcs) map[s] = /^data:/.test(s) ? s : await packMedia(s);
    const s = Math.min(d.W / bw, d.H / bh), ox = (d.W - bw * s) / 2, oy = (d.H - bh * s) / 2;
    d.els = t.els.map(e0 => {
      const e = JSON.parse(JSON.stringify(e0)); e.id = uid(); if (e.t === 'img') e.src = map[e.src];
      if (e.t === 'img' && e.lock && e.x <= 0 && e.y <= 0 && e.x + e.w >= bw && e.y + e.h >= bh) return Object.assign(e, { x: 0, y: 0, w: d.W, h: d.H, fit: 'cover' });
      scaleEl(e, s, ox, oy); return e;
    });
    d.bg = t.bg || '#ffffff'; d.tid = t.id; SEL = [];
    await Promise.all(d.els.filter(e => e.t === 'img').map(e => loaded(imgOf(e.src))));
    if (t.note) setTimeout(() => toast(t.note, 4500), 300);
  }
  async function tplById(id) { const list = await getJSON('templates/templates.json'), it = list.find(t => t.id === id); if (!it) throw new Error('ไม่พบแม่แบบ ' + id); return getJSON(it.file); }
  let RS = null; // เปลี่ยนขนาดหลายครั้งติดกัน → คำนวณจากเลย์เอาต์ก่อนเปลี่ยนครั้งแรก (ลองหลายขนาดแล้วกลับมาได้ขนาดเดิม)
  function resizeBoard(u, w, h) {
    if (RS && RS.after === state()) { const d0 = DS(), a = JSON.parse(RS.src); [d0.u, d0.w, d0.h, d0.W, d0.H, d0.bg, d0.els] = a; unprune(); } else RS = { src: state() };
    const d = DS(), L = logical(u, w, h), s = Math.min(L.W / d.W, L.H / d.H), ox = (L.W - d.W * s) / 2, oy = (L.H - d.H * s) / 2;
    d.els.forEach(e => { if (isBg(e)) { Object.assign(e, { x: 0, y: 0, w: L.W, h: L.H, fit: 'cover' }); return; } scaleEl(e, s, ox, oy); });
    Object.assign(d, { u, w, h, W: L.W, H: L.H }); try { localStorage.setItem('np-dz-size', JSON.stringify([u, w, h])); } catch (e) { }
    FIT = true; commit(); RS.after = state(); K = fitK(); layoutK();
  }

  /* ---------- แผงซ้าย ---------- */
  const shortName = n => String(n).replace(/^.*·\s*/, '');
  const thumbOf = f => DZ + 'thumbs/' + (/\/engraved\//.test(f) ? 'e-' : 'f-') + f.replace(/^.*\//, '').replace(/\.\w+$/, '') + '.png';
  const shapeIcon = S => { const e = Object.assign({ w: 40, h: S[0] === 'line' ? 40 : S[0] === 'plaque' ? 22 : S[0].startsWith('tail') ? 30 : 40, fill: '#E6BC5C', stroke: '#0E1A4A', sw: S[0] === 'line' ? 4 : 0 }, S[2]); if (S[0].startsWith('tail')) e.w = 26; return `<span style="position:relative;display:block;width:${e.w}px;height:${e.h}px">${shapeSVG(e)}</span>`; };
  async function panel() {
    if (!UI) return; const P = UI.panel, k = PANEL;
    if (k === 'tpl') {
      P.innerHTML = '<h3>แม่แบบ</h3><p class="dzp">กำลังโหลด…</p>';
      let list = []; try { list = await getJSON('templates/templates.json'); } catch (e) { P.innerHTML = '<h3>แม่แบบ</h3><p class="dzp">โหลดรายการแม่แบบไม่ได้ (ต้องต่ออินเทอร์เน็ตครั้งแรก)</p>'; return; }
      if (PANEL !== k) return;
      P.innerHTML = `<h3>แม่แบบ</h3><div class="dzgrid t"><button data-tpl=""><span class="blank">หน้าว่าง</span><span>หน้าว่าง</span></button>${list.map(t => `<button data-tpl="${esc(t.id)}" title="${esc(t.name)}"><img src="${DZ}thumbs/tpl-${esc(t.id)}.jpg" alt="" onerror="this.style.visibility='hidden'"><span>${esc(shortName(t.name))}</span></button>`).join('')}</div><p class="dzp">แม่แบบออกแบบไว้ที่ 16:9 · ขนาดอื่นจะย่อ/ขยายชิ้นงานให้พอดีและขยายภาพพื้นหลังเต็มป้าย</p>`;
    } else if (k === 'els') {
      P.innerHTML = '<h3>องค์ประกอบ</h3><p class="dzp">กำลังโหลด…</p>';
      let list = []; try { list = await getJSON('elements/elements.json'); } catch (e) { P.innerHTML = '<h3>องค์ประกอบ</h3><p class="dzp">โหลดรายการองค์ประกอบไม่ได้ (ต้องต่ออินเทอร์เน็ตครั้งแรก)</p>'; return; }
      if (PANEL !== k) return;
      const cats = [...new Set(list.map(x => x.cat))];
      P.innerHTML = '<h3>องค์ประกอบ</h3>' + cats.map(c => `<h4>${esc(c)}</h4><div class="dzgrid">${list.map((x, i) => x.cat === c ? `<button data-el="${i}" title="${esc(x.name)}" class="${/\/flat\//.test(x.file) ? 'dk' : ''}"><img src="${thumbOf(x.file)}" alt="${esc(x.name)}" loading="lazy"></button>` : '').join('')}</div>`).join('')
        + `<h4>รูปทรงพื้นฐาน</h4><div class="dzgrid">${SHAPES.map(S => `<button data-sh="${S[0]}" title="${S[1]}">${shapeIcon(S)}<span>${S[1]}</span></button>`).join('')}</div>`;
      P._els = list;
    } else if (k === 'txt') {
      P.innerHTML = `<h3>ข้อความ</h3><div class="dztx"><button data-txt="h1" class="h1">เพิ่มหัวเรื่อง</button><button data-txt="h2" class="h2">เพิ่มหัวรอง</button><button data-txt="p" class="p">เพิ่มเนื้อความ</button></div><p class="dzp">แตะข้อความบนป้ายสองครั้งเพื่อพิมพ์ · ปรับขนาด สี เงา เส้นขอบ ได้ที่แถบด้านบน</p>`;
    } else if (k === 'up') {
      const d = DS(), ups = Object.keys(d.media).filter(x => x.startsWith('u'));
      P.innerHTML = `<h3>อัปโหลด</h3><button class="dzbig" data-up="1">⬆ เลือกรูปจากเครื่อง…</button><p class="dzp">หรือลากไฟล์รูปมาวางบนป้าย · รูปจะฝังอยู่ในไฟล์งานนี้ (เปิดได้ทุกเครื่อง)</p>${ups.length ? `<h4>รูปในงานนี้</h4><div class="dzgrid">${ups.map(x => `<button data-reuse="${x}"><img src="${d.media[x]}" alt=""></button>`).join('')}</div>` : ''}`;
    } else if (k === 'bg') {
      const d = DS(), sw = ['#FFFFFF', '#F4EEDF', '#0E1A4A', '#0F1F5C', '#1C3C97', '#2A56C8', '#B5402A', '#E6BC5C', '#F6C21C', '#1B5E20', '#000000', '#6B2D5C'];
      P.innerHTML = `<h3>พื้นหลัง</h3><h4>สีพื้น</h4><div class="dzsws">${sw.map(c => `<button data-bgc="${c}" style="background:${c}" title="${c}" class="${hex(d.bg).toLowerCase() === c.toLowerCase() ? 'on' : ''}"></button>`).join('')}</div><label class="dzcl big">${''}<input type="color" data-pk="bg" value="${hex(d.bg)}"><span class="sw" style="background:${esc(d.bg)}"></span><span>เลือกสีเอง…</span></label>
<h4>รูปพื้นหลัง</h4><button class="dzbig" data-bgimg="1">🖼 ใส่รูปพื้นหลัง (เต็มป้าย)…</button>${d.els.some(isBg) ? '<button class="dzbig ghost" data-bgdel="1">ลบรูปพื้นหลัง</button>' : ''}<p class="dzp">รูปพื้นหลังจะขยายเต็มป้ายแบบ cover และล็อกไว้ไม่ให้เลื่อนโดยไม่ตั้งใจ</p>`;
    } else if (k === 'size') {
      const d = DS();
      P.innerHTML = `<h3>ขนาดป้าย</h3><p class="dzp">ตอนนี้: <b>${esc(sizeLabel(d))}</b></p><div class="dzszl">${PRESETS.map(p => `<button data-sz="${p[0]}" class="${p[2] === d.u && +p[3] === +d.w && +p[4] === +d.h ? 'on' : ''}"><b>${p[1]}</b><small>${fmtN(p[3])} × ${fmtN(p[4])} ${unitTH(p[2])}</small></button>`).join('')}</div>
<h4>กำหนดเอง</h4><div class="dzcus"><input type="number" id="dzW" value="${fmtN(d.w)}" min="1" step="any"> × <input type="number" id="dzH" value="${fmtN(d.h)}" min="1" step="any"> <select id="dzU"><option value="cm"${d.u === 'cm' ? ' selected' : ''}>ซม.</option><option value="px"${d.u === 'px' ? ' selected' : ''}>px</option></select><button data-szc="1">ใช้ขนาดนี้</button></div><p class="dzp">เปลี่ยนขนาดแล้วชิ้นงานจะย่อ/ขยายตามและอยู่กึ่งกลาง · กด ⌘Z เพื่อย้อนกลับได้</p>`;
    } else if (k === 'lay') panelLayers();
  }
  function nameOf(e) { if (e.name) return e.name; if (e.t === 'text') return String(e.text).replace(/\s+/g, ' ').slice(0, 28) || 'ข้อความ'; if (e.t === 'img') return 'รูปภาพ'; return KIND_TH[e.kind] || 'รูปทรง'; }
  function panelLayers() {
    if (!UI || PANEL !== 'lay') return; const L = els().slice().reverse();
    UI.panel.innerHTML = `<h3>ชั้น</h3><p class="dzp">บนสุดคือชิ้นหน้าสุด · ลาก ⋮⋮ เพื่อจัดลำดับ</p><div class="dzly">${L.map(e => `<div class="dzli${SEL.includes(e.id) ? ' on' : ''}${e.hide ? ' hid' : ''}" data-id="${e.id}"><b class="g" title="ลากเพื่อจัดลำดับ">⋮⋮</b><span class="ic">${e.t === 'text' ? '<b>T</b>' : e.t === 'img' ? '🖼' : `<i style="display:inline-block;width:14px;height:14px;border-radius:${e.kind === 'ellipse' ? '50%' : '3px'};background:${esc(e.fill && e.fill !== 'none' ? e.fill : '#fff')};border:1px solid ${esc(e.stroke || '#9aa3b5')}"></i>`}</span><span class="nm">${esc(nameOf(e))}</span><button data-ly="hide" title="${e.hide ? 'แสดง' : 'ซ่อน'}">${e.hide ? '◌' : '👁'}</button><button data-ly="lock" title="${e.lock ? 'ปลดล็อก' : 'ล็อก'}">${e.lock ? '🔒' : '🔓'}</button></div>`).join('') || '<p class="dzp">ยังไม่มีชิ้นงาน</p>'}</div>`;
  }
  function syncLayers() { if (PANEL === 'lay' && UI) $$('.dzli', UI.panel).forEach(r => r.classList.toggle('on', SEL.includes(r.dataset.id))); }
  let LD = null;
  function layDragStart(ev) {
    const g = ev.target.closest('.dzli .g'); if (!g) return; ev.preventDefault();
    const row = g.closest('.dzli'), rows = $$('.dzli', UI.panel); LD = { id: row.dataset.id, from: rows.indexOf(row), to: rows.indexOf(row) }; row.classList.add('drag');
    const mv = e => { const rs = $$('.dzli', UI.panel); let to = rs.length; for (let i = 0; i < rs.length; i++) { const r = rs[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { to = i; break; } } LD.to = to; rs.forEach((r, i) => { r.classList.toggle('drop-a', i === to && to !== LD.from && to !== LD.from + 1); r.classList.toggle('drop-b', to === rs.length && i === rs.length - 1 && LD.from !== rs.length - 1); }); };
    const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); const d = LD; LD = null; if (!d) return panelLayers(); const pos = d.to > d.from ? d.to - 1 : d.to; if (pos === d.from) return panelLayers(); const L = els(), n = L.length, e = elOf(d.id); L.splice(L.indexOf(e), 1); L.splice(clamp(n - 1 - pos, 0, n - 1), 0, e); commit(); panelLayers(); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }
  async function panelClick(ev) {
    const t = ev.target, q = s => t.closest(s);
    let b;
    if ((b = q('[data-tpl]'))) {
      const id = b.dataset.tpl;
      if (els().length && !(await ask('ใช้แม่แบบนี้', '<p>แทนที่งานบนป้ายนี้ด้วยแม่แบบที่เลือก</p><p class="hint">กด ⌘Z เพื่อย้อนกลับได้</p>', 'ใช้แม่แบบ'))) return;
      if (!id) { DS().els = []; DS().bg = '#ffffff'; SEL = []; return commit(); }
      try { status('กำลังโหลดแม่แบบ…'); await useTemplate(await tplById(id)); commit(); } catch (e) { toast('โหลดแม่แบบไม่สำเร็จ: ' + e.message, 4000); }
      return;
    }
    if ((b = q('[data-el]'))) return addPackEl(UI.panel._els[+b.dataset.el]);
    if ((b = q('[data-sh]'))) return addShape(b.dataset.sh);
    if ((b = q('[data-txt]'))) return addEls([textEl('', b.dataset.txt)], true);
    if ((b = q('[data-up]'))) { const fs = await pickFiles(true); if (fs.length) { await addFiles(fs); if (PANEL === 'up') panel(); } return; }
    if ((b = q('[data-reuse]'))) { const key = b.dataset.reuse, o = imgOf(key); await loaded(o); const d = DS(), k = Math.min(d.W * .6 / o.naturalWidth, d.H * .6 / o.naturalHeight), w = o.naturalWidth * k, h = o.naturalHeight * k; return addEls([{ t: 'img', src: key, x: r2((d.W - w) / 2), y: r2((d.H - h) / 2), w: r2(w), h: r2(h) }]); }
    if ((b = q('[data-bgc]'))) { DS().bg = b.dataset.bgc; commit(); return panel(); }
    if ((b = q('[data-bgimg]'))) { await bgImage(); return panel(); }
    if ((b = q('[data-bgdel]'))) { DS().els = els().filter(e => !isBg(e)); commit(); return panel(); }
    if ((b = q('[data-sz]'))) { const p = PRESETS.find(x => x[0] === b.dataset.sz); resizeBoard(p[2], p[3], p[4]); return panel(); }
    if ((b = q('[data-szc]'))) { const u = $('#dzU').value, w = num($('#dzW').value, 0), h = num($('#dzH').value, 0); if (!(w > 0 && h > 0)) return toast('ใส่ความกว้างและความสูงให้ถูกต้อง'); if (u === 'px' && Math.max(w, h) > 20000) return toast('ขนาด px ใหญ่สุด 20000'); if (u === 'cm' && Math.max(w, h) > 5000) return toast('ขนาดใหญ่สุด 5000 ซม. (หน้า PDF จำกัดไว้ประมาณ 508 ซม.)'); resizeBoard(u, w, h); return panel(); }
    if ((b = q('.dzli'))) {
      const id = b.dataset.id, e = elOf(id); if (!e) return; const ly = t.closest('[data-ly]');
      if (ly) { if (ly.dataset.ly === 'hide') { if (e.hide) delete e.hide; else { e.hide = true; SEL = SEL.filter(x => x !== id); } } else { if (e.lock) delete e.lock; else e.lock = true; } commit(); return panelLayers(); }
      if (ev.shiftKey || ev.metaKey) SEL = SEL.includes(id) ? SEL.filter(x => x !== id) : SEL.concat(id); else SEL = [id];
      drawOverlay(); renderBar(); syncLayers();
    }
  }
  function panelInput(ev) { const i = ev.target; if (i.dataset.pk === 'bg') { DS().bg = i.value; UI.board.style.background = i.value; const sw = i.parentNode.querySelector('.sw'); if (sw) sw.style.background = i.value; if (ev.type === 'change') commit(); } }

  /* ---------- แป้นพิมพ์ คัดลอก/วาง ลากไฟล์มาวาง ---------- */
  const realDlg = () => !!$('.dlg-back.open');
  const isField = t => !!(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.isContentEditable && !(EDIT && t.closest && t.closest('#dzBoard')))));
  window.addEventListener('keydown', ev => {
    if (!isDesign() || !UI || realDlg()) return;
    const M = ev.metaKey || ev.ctrlKey, k = ev.key;
    if (M && /^[sp]$/i.test(k) && !ev.shiftKey && !ev.altKey) { ev.preventDefault(); ev.stopPropagation(); finishEdit(); if (/s/i.test(k)) { const b = $('#bSave'); if (b) b.click(); } else dzPDF(); return; }
    if (EDIT) { if (k === 'Escape') { ev.preventDefault(); finishEdit(); } ev.stopPropagation(); return; }
    if (isField(ev.target)) return;
    let done = true;
    if (M && /^z$/i.test(k)) { if (ev.shiftKey) redo(); else undo(); }
    else if (M && /^y$/i.test(k)) redo();
    else if (M && /^d$/i.test(k)) dup();
    else if (M && /^a$/i.test(k)) { SEL = els().filter(e => !e.lock && !e.hide).map(e => e.id); drawOverlay(); renderBar(); syncLayers(); }
    else if (M && (k === '=' || k === '+')) { FIT = false; setK(K * 1.25); }
    else if (M && k === '-') { FIT = false; setK(K * .8); }
    else if (M && k === '0') { FIT = true; K = fitK(); layoutK(); }
    else if (!M && (k === 'Delete' || k === 'Backspace') && SEL.length) del();
    else if (!M && /^Arrow/.test(k) && SEL.length) { const s = ev.shiftKey ? 10 : 1; nudge(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0); }
    else if (k === 'Escape') { SEL = []; closePop(); drawOverlay(); renderBar(); syncLayers(); }
    else if (k === 'Enter' && SEL.length === 1 && (elOf(SEL[0]) || {}).t === 'text') startEdit(SEL[0]);
    else done = false;
    if (done) { ev.preventDefault(); ev.stopPropagation(); }
  }, true);
  function clipCopy(ev, cut) {
    if (!isDesign() || !UI || EDIT || realDlg() || isField(ev.target) || !SEL.length) return;
    const list = SEL.map(elOf).filter(Boolean); unprune(list);
    CLIP = { els: JSON.parse(JSON.stringify(list)), media: {}, n: 0 }; list.forEach(e => { if (e.t === 'img' && DS().media[e.src]) CLIP.media[e.src] = DS().media[e.src]; });
    CLIP.cb = list.filter(e => e.t === 'text').map(e => e.text).join('\n') || '[ชิ้นงานจาก Newton Press]';
    try { ev.clipboardData.setData('text/plain', CLIP.cb); ev.preventDefault(); } catch (e) { }
    ev.stopImmediatePropagation(); if (cut) del();
  }
  window.addEventListener('copy', ev => clipCopy(ev, false), true);
  window.addEventListener('cut', ev => clipCopy(ev, true), true);
  function pasteClip() {
    const d = DS(); CLIP.n++; const off = r2(24 * sc0() * CLIP.n);
    Object.entries(CLIP.media).forEach(([k, v]) => { if (!d.media[k]) d.media[k] = v; });
    addEls(CLIP.els.map(e => { const c = JSON.parse(JSON.stringify(e)); delete c.lock; if (!(c.t === 'img' && c.fit === 'cover')) { c.x = r2(c.x + off); c.y = r2(c.y + off); } return c; }));
  }
  window.addEventListener('paste', ev => {
    if (!isDesign() || !UI || realDlg()) return;
    if (isField(ev.target) && !EDIT) return;
    const cd = ev.clipboardData; if (!cd) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (EDIT) { document.execCommand('insertText', false, cd.getData('text/plain') || ''); return; }
    const files = [...(cd.files || [])].filter(f => /^image\//.test(f.type)); if (files.length) return addFiles(files);
    const s = cd.getData('text/plain') || '';
    if (CLIP && (s === CLIP.cb || !s.trim())) return pasteClip();
    if (s.trim()) addEls([textEl(s.trim().slice(0, 2000), s.length > 40 ? 'p' : 'h2')]);
  }, true);
  window.addEventListener('dragover', ev => { if (!isDesign() || !UI || !UI.dz.contains(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); try { ev.dataTransfer.dropEffect = 'copy'; } catch (e) { } }, true);
  window.addEventListener('drop', ev => { if (!isDesign() || !UI || !UI.dz.contains(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); const fs = [...((ev.dataTransfer && ev.dataTransfer.files) || [])]; if (fs.length) addFiles(fs, UI.wrap.contains(ev.target) ? toL(ev) : null); }, true);
  addEventListener('resize', () => { if (isDesign() && UI && FIT) { K = fitK(); layoutK(); } });

  /* ---------- ส่งออก: PDF ขนาดจริง (เวกเตอร์) และ PNG ---------- */
  const fbase = () => (doc.settings.name || 'งานออกแบบ').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
  function pageCm() { const d = DS(); return d.u === 'cm' ? [d.w, d.h] : [d.W / CMPX, d.H / CMPX]; }
  function buildPrint() {
    const d = DS(), [wcm, hcm] = pageCm();
    $$('#dzPrint').forEach(x => x.remove());
    const root = document.createElement('div'); root.id = 'dzPrint';
    root.innerHTML = `<div class="dzpp" style="width:${wcm}cm;height:${hcm}cm;background:${esc(d.bg || '#fff')}"><div class="dzpb" style="width:${d.W}px;height:${d.H}px;transform:scale(${wcm * CMPX / d.W})"></div></div>`;
    const pb = root.querySelector('.dzpb'); d.els.forEach(e => { if (!e.hide) pb.appendChild(renderEl(e)); });
    document.body.appendChild(root);
    $$('#dzPage').forEach(x => x.remove()); const ps = document.createElement('style'); ps.id = 'dzPage'; ps.textContent = `@page{size:${r4(wcm)}cm ${r4(hcm)}cm;margin:0}`; document.head.appendChild(ps);
    document.documentElement.classList.add('dzprint');
    return { root, ps, wcm, hcm };
  }
  function cleanPrint() { $$('#dzPrint,#dzPage').forEach(x => x.remove()); document.documentElement.classList.remove('dzprint'); }
  async function dzPDF() {
    finishEdit(); closePop(); await fontsOK();
    const [wcm, hcm] = pageCm(); if (Math.max(wcm, hcm) > 508) { if (!(await ask('ป้ายใหญ่กว่าหน้า PDF', `<p>ขนาด ${fmtN(wcm)} × ${fmtN(hcm)} ซม. ใหญ่กว่าที่ไฟล์ PDF ส่วนใหญ่รองรับ (ประมาณ 508 ซม.)</p><p class="hint">แนะนำเปลี่ยนเป็นขนาดครึ่งหนึ่งแล้วแจ้งร้านให้ขยาย 200%</p>`, 'ส่งออกต่อ'))) return; }
    busyOn('กำลังเตรียมไฟล์ PDF…');
    const P = buildPrint();
    await Promise.all($$('#dzPrint img').map(im => (im.decode ? im.decode() : loaded(im)).catch(() => 0)));
    busyOn('');
    const old = document.title; document.title = fbase() + ' ' + fmtN(P.wcm) + 'x' + fmtN(P.hcm) + ' ซม.';
    let done = false; const clean = () => { if (done) return; done = true; document.title = old; cleanPrint(); removeEventListener('afterprint', clean); };
    addEventListener('afterprint', clean);
    setTimeout(() => { window.print(); setTimeout(() => { if (!done) document.addEventListener('pointerdown', function f() { document.removeEventListener('pointerdown', f, true); clean(); }, true); }, 800); }, 120);
  }
  function busyOn(m) { if (typeof status === 'function') status(m); document.body.style.cursor = m ? 'progress' : ''; }
  function pngLimit() { return IOS ? { side: 8000, area: 16777216 } : { side: 32000, area: 120e6 }; }
  async function dzPNGAsk() {
    finishEdit(); closePop(); const d = DS();
    if (d.u === 'px') return dzPNG(d.W, d.H);
    const L = pngLimit(), opts = [72, 100, 150].map(dpi => { const w = Math.round(d.w / 2.54 * dpi), h = Math.round(w * d.H / d.W); return { dpi, w, h, ok: Math.max(w, h) <= L.side && w * h <= L.area }; });
    const def = (opts.filter(o => o.ok).pop() || opts[0]).dpi;
    const html = `<div class="dzpng">${opts.map(o => `<label class="${o.ok ? '' : 'no'}"><input type="radio" name="dzdpi" value="${o.dpi}" ${o.dpi === def ? 'checked' : ''}><b>${o.dpi} dpi</b><small>${o.w.toLocaleString()} × ${o.h.toLocaleString()} px${o.ok ? '' : ' · ใหญ่เกินไปสำหรับเครื่องนี้'}</small></label>`).join('')}</div><p class="hint" style="margin:8px 0 0">ส่งร้านไวนิลแนะนำ PDF ขนาดจริง (คมชัดกว่า ไฟล์เล็กกว่า)</p>`;
    if (!(await ask('ส่งออก PNG · ' + sizeLabel(d), html, 'ส่งออก PNG'))) return;
    const dpi = +(($('input[name="dzdpi"]:checked') || {}).value || def), o = opts.find(x => x.dpi === dpi);
    return dzPNG(o.w, o.h);
  }
  async function dzPNG(pw, ph) {
    const L = pngLimit();
    if (Math.max(pw, ph) > L.side || pw * ph > L.area) { await ask('ภาพใหญ่เกินไป', `<p>PNG ขนาด ${pw.toLocaleString()} × ${ph.toLocaleString()} px ใหญ่เกินกว่าที่${IOS ? ' iPad ' : 'เบราว์เซอร์'}จะสร้างได้</p><p class="hint">เลือกความละเอียดต่ำลง หรือส่งออกเป็น PDF ขนาดจริง</p>`, 'ตกลง'); return false; }
    busyOn('กำลังสร้าง PNG…'); await new Promise(r => setTimeout(r, 30));
    const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
    try {
      await drawCanvas(cv, pw / DS().W);
      const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) throw new Error('หน่วยความจำไม่พอ ลองลดความละเอียด');
      await saveFile(fbase() + '.png', blob); return true;
    } catch (e) { console.error(e); toast('สร้าง PNG ไม่สำเร็จ: ' + e.message, 4000); return false; }
    finally { cv.width = cv.height = 0; busyOn(''); }
  }
  function drawImg(c, o, e, h) {
    const nw = o.naturalWidth, nh = o.naturalHeight; let sx = 0, sy = 0, sw = nw, sh = nh;
    if (e.fit === 'cover') { const k = Math.max(e.w / nw, h / nh); sw = e.w / k; sh = h / k; sx = (nw - sw) / 2; sy = (nh - sh) / 2; }
    else if (e.crop) { sx = e.crop.x * nw; sy = e.crop.y * nh; sw = e.crop.w * nw; sh = e.crop.h * nh; }
    if (e.flip) { c.translate(e.w, 0); c.scale(-1, 1); }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(o, sx, sy, sw, sh, 0, 0, e.w, h);
  }
  function drawShape(c, e) {
    const w = e.w, h = e.h, p = new Path2D();
    if (e.kind === 'line') { p.moveTo(0, h / 2); p.lineTo(w, h / 2); c.strokeStyle = e.stroke || '#000'; c.lineWidth = e.sw || 4; c.lineCap = 'round'; c.stroke(p); return; }
    if (e.kind === 'ellipse') p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (e.kind === 'poly') { (e.pts || []).forEach((q, i) => i ? p.lineTo(q[0] * w, q[1] * h) : p.moveTo(q[0] * w, q[1] * h)); p.closePath(); }
    else if (e.r && p.roundRect) p.roundRect(0, 0, w, h, Math.min(e.r, w / 2, h / 2)); else p.rect(0, 0, w, h);
    if (e.fill && e.fill !== 'none') { c.fillStyle = e.fill; c.fill(p); }
    if (e.stroke && e.sw > 0) { c.strokeStyle = e.stroke; c.lineWidth = e.sw; c.lineJoin = 'miter'; c.stroke(p); }
  }
  function drawText(c, e, m) {
    c.font = `${e.weight || 400} ${e.size}px THS`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; try { if ('letterSpacing' in c) c.letterSpacing = '0px'; } catch (er) { }
    const per = !!e.ls, draw = (col, ox, oy) => { c.fillStyle = col; m.lines.forEach(L => { if (per) L.cl.forEach(q => c.fillText(q.s, q.x + ox, L.y + oy)); else c.fillText(L.s, L.x + ox, L.y + oy); }); };
    if (e.shadow) draw(e.shadow.c, e.shadow.dx, e.shadow.dy);
    if (e.outline && e.outline.w > 0) dirs(e.outline.w).forEach(([dx, dy]) => draw(e.outline.c, dx, dy));
    draw(e.color || '#000', 0, 0);
  }
  async function drawCanvas(cv, sc) {
    const d = DS(), c = cv.getContext('2d'); await fontsOK();
    c.fillStyle = d.bg || '#fff'; c.fillRect(0, 0, cv.width, cv.height);
    for (const e of d.els) {
      if (e.hide) continue;
      let o = null; if (e.t === 'img') { o = await loaded(imgOf(e.src)); if (!o.naturalWidth) continue; }
      const m = e.t === 'text' ? tmeasure(e) : null, h = e.h != null ? e.h : (m ? m.H : 0), op = e.op != null ? e.op : 1;
      const paint = cc => { cc.translate(e.x + e.w / 2, e.y + h / 2); if (e.rot) cc.rotate(e.rot * Math.PI / 180); cc.translate(-e.w / 2, -h / 2); if (e.t === 'img') drawImg(cc, o, e, h); else if (e.t === 'shape') drawShape(cc, e); else drawText(cc, e, m); };
      if (op < 1 && e.t !== 'img') { // โปร่งใสทั้งชิ้น (ข้อความ + เงา + เส้นขอบ) เหมือนบนจอ
        const a = aabb(e, h), pad = (e.size || 0) + (e.outline ? e.outline.w : 0) + (e.shadow ? Math.abs(e.shadow.dx) + Math.abs(e.shadow.dy) : 0) + (e.sw || 0) + 4;
        const L = Math.max(0, Math.floor((a.l - pad) * sc)), T = Math.max(0, Math.floor((a.t - pad) * sc)), R = Math.min(cv.width, Math.ceil((a.r + pad) * sc)), B = Math.min(cv.height, Math.ceil((a.b + pad) * sc));
        if (R <= L || B <= T) continue;
        const tc = document.createElement('canvas'); tc.width = R - L; tc.height = B - T; const x = tc.getContext('2d'); x.setTransform(sc, 0, 0, sc, -L, -T); paint(x);
        c.save(); c.globalAlpha = op; c.drawImage(tc, L, T); c.restore(); tc.width = tc.height = 0;
      } else { c.save(); c.setTransform(sc, 0, 0, sc, 0, 0); c.globalAlpha = op; paint(c); c.restore(); }
    }
  }
  function exportMenu(anchor) {
    const KK = IS_MAC ? '⌘' : 'Ctrl+';
    uiMenu(anchor, [['PDF ขนาดจริง (ส่งร้านไวนิล) · ' + esc(sizeLabel(DS())), () => dzPDF(), KK + 'P'], ['PNG…', () => dzPNGAsk()]]);
  }

  /* ---------- เข้าโหมด / เชื่อมกับแอป ---------- */
  function enter() {
    buildUI();
    if (doc !== LAST) {
      LAST = doc; SEL = []; EDIT = null; FIT = true; OP = null; closePop();
      NODE.forEach(n => n.remove()); NODE.clear(); SIG.clear(); UI.board.innerHTML = '';
      hreset(); PANEL = els().length ? (PANEL === 'tpl' ? 'els' : PANEL) : 'tpl'; document.body.classList.remove('dzcol');
      fontsOK().then(() => { if (isDesign()) { SIG.clear(); render(); } });
      Promise.all(els().filter(e => e.t === 'img').map(e => loaded(imgOf(e.src)))).then(() => { if (isDesign()) drawOverlay(); });
      panel(); railSync();
      requestAnimationFrame(() => { if (isDesign()) { K = fitK(); render(); } });
    }
    render();
  }
  async function create(sz, tid) {
    const st = Object.assign({}, doc.settings, { name: 'งานออกแบบ', tpl: 'design', nologo: true, hl: '', hr: '', design: defDesign(sz[0], sz[1], sz[2]) });
    delete st.banner; delete st.board;
    doc = { app: 'en-editor', v: 2, settings: st, blocks: [newBlock('para', { html: '' })] }; curId = null;
    try { localStorage.setItem('np-dz-size', JSON.stringify(sz)); } catch (e) { }
    if (tid) { try { status('กำลังโหลดแม่แบบ…'); await useTemplate(await tplById(tid)); } catch (e) { toast('โหลดแม่แบบไม่สำเร็จ: ' + e.message, 4000); } }
    prune(); applySettings(); renderAll(); hreset(); changed(true);
    if (typeof clStatus === 'function') try { clStatus(); } catch (e) { }
  }
  async function openStart() {
    let list = []; try { list = await getJSON('templates/templates.json'); } catch (e) { }
    let last = ['cm', 300, 150]; try { last = JSON.parse(localStorage.getItem('np-dz-size')) || last; } catch (e) { }
    const pre = PRESETS.find(p => p[2] === last[0] && +p[3] === +last[1] && +p[4] === +last[2]);
    const html = `<div class="dzst"><div class="dzh3">ขนาด</div><div class="dzszg">${PRESETS.map(p => `<label><input type="radio" name="dzsz" value="${p[0]}" ${pre && pre[0] === p[0] ? 'checked' : ''}><b>${p[1]}</b><small>${fmtN(p[3])} × ${fmtN(p[4])} ${unitTH(p[2])}</small></label>`).join('')}
<label class="cus"><input type="radio" name="dzsz" value="cus" ${pre ? '' : 'checked'}><b>กำหนดเอง</b><span><input type="number" id="dzsW" value="${fmtN(pre ? 100 : last[1])}" min="1" step="any"> × <input type="number" id="dzsH" value="${fmtN(pre ? 50 : last[2])}" min="1" step="any"> <select id="dzsU"><option value="cm">ซม.</option><option value="px"${!pre && last[0] === 'px' ? ' selected' : ''}>px</option></select></span></label></div>
<div class="dzh3">แม่แบบ</div><div class="dztpg"><label><input type="radio" name="dztp" value="" checked><span class="blank">หน้าว่าง</span><b>หน้าว่าง</b></label>${list.map(t => `<label title="${esc(t.name)}"><input type="radio" name="dztp" value="${esc(t.id)}"><img src="${DZ}thumbs/tpl-${esc(t.id)}.jpg" alt="" onerror="this.style.visibility='hidden'"><b>${esc(shortName(t.name))}</b></label>`).join('')}</div>${list.length ? '' : '<p class="hint">ยังโหลดรายการแม่แบบไม่ได้ (ต้องต่ออินเทอร์เน็ตครั้งแรก) · เริ่มจากหน้าว่างได้</p>'}</div>`;
    const go = ask('ออกแบบป้าย โปสเตอร์ และโพสต์', html, 'เริ่มออกแบบ');
    setTimeout(() => { $$('#dzsW,#dzsH,#dzsU').forEach(i => i.addEventListener('focus', () => { const r = $('input[name="dzsz"][value="cus"]'); if (r) r.checked = true; })); }, 50);
    if (!(await go)) return;
    const v = ($('input[name="dzsz"]:checked') || {}).value || 'v21'; let sz;
    if (v === 'cus') { const u = $('#dzsU').value, w = num($('#dzsW').value, 0), h = num($('#dzsH').value, 0); if (!(w > 0 && h > 0)) { toast('ใส่ขนาดให้ถูกต้อง'); return; } sz = [u, Math.min(w, u === 'px' ? 20000 : 5000), Math.min(h, u === 'px' ? 20000 : 5000)]; }
    else { const p = PRESETS.find(x => x[0] === v); sz = [p[2], p[3], p[4]]; }
    await create(sz, ($('input[name="dztp"]:checked') || {}).value || '');
  }
  window.dzOpen = openStart; window.dzCreate = create;
  window.dz = { dbg: () => ({ OP: OP && OP.t, PTR: [...PTR.keys()], EDIT, TAP }), DS: () => DS(), render, commit, undo, redo, drawCanvas, buildPrint, cleanPrint, dzPDF, dzPNG, tmeasure, select: ids => { SEL = ids.slice(); drawOverlay(); renderBar(); }, sel: () => SEL.slice(), K: () => K, startEdit, finishEdit, useTemplate: async id => { await useTemplate(await tplById(id)); commit(); }, resizeBoard, addShape, zoom: k => { FIT = false; K = k; layoutK(); }, addText: k => addEls([textEl('', k)]), elOf, panel: k => { PANEL = k; document.body.classList.remove('dzcol'); panel(); railSync(); } };

  const _pg = paginate; paginate = function () { if (isDesign()) return; return _pg.apply(this, arguments); };
  const _as = applySettings; applySettings = function () { const r = _as.apply(this, arguments); document.body.classList.toggle('design', isDesign()); return r; };
  const _ra = renderAll; renderAll = function () { sanitize(); const r = _ra.apply(this, arguments); const on = isDesign(); document.body.classList.toggle('design', on); if (on) enter(); else if (LAST) { LAST = null; finishEdit(true); closePop(); } return r; };
  const _ri = refreshInspector; refreshInspector = function () { if (isDesign()) return; return _ri.apply(this, arguments); };
  // แป้นลัดของโหมดเอกสาร (ทำงานกับ #flow) ไม่ต้องทำงานในโหมดออกแบบ — ส่วนใหญ่เช็ก dlgOpen() ก่อน
  if (typeof dlgOpen === 'function') { const _dl = dlgOpen; dlgOpen = function () { return isDesign() || _dl.apply(this, arguments); }; }
  const _sn = snapshot; snapshot = function () { if (isDesign()) return; return _sn.apply(this, arguments); };
  const _au = autosave; autosave = function () { // ฉบับร่างในเครื่อง: ไม่เก็บรูปจากแพ็ก (โหลดใหม่จาก img/design/ ได้) เพื่อไม่ให้เกินพื้นที่ localStorage
    if (!isDesign()) return _au.apply(this, arguments);
    try { const d = DS(), m = {}; let n = 0; for (const [k, v] of Object.entries(d.media || {})) if (!k.startsWith('p:') && (n += v.length) < 1.5e6) m[k] = v; localStorage.setItem('en-editor-draft', JSON.stringify(Object.assign({}, doc, { settings: Object.assign({}, doc.settings, { design: Object.assign({}, d, { media: m }) }) }))); } catch (e) { }
  };
  if (typeof exportPrintPDF === 'function') { const _ep = exportPrintPDF; exportPrintPDF = function () { if (isDesign()) return dzPDF(); return _ep.apply(this, arguments); }; }
  if (typeof exportPDF === 'function') { const _ex = exportPDF; exportPDF = function () { if (isDesign()) return dzPDF(); return _ex.apply(this, arguments); }; }
  if (typeof exportDOCX === 'function') { const _dx = exportDOCX; exportDOCX = function () { if (isDesign()) return toast('โหมดออกแบบส่งออกเป็น PDF หรือ PNG'); return _dx.apply(this, arguments); }; }
  // ปุ่มบนแถบหลัก: ย้อนกลับ/ทำซ้ำ/ส่งออก → ทำงานของโหมดออกแบบ (ดักก่อน onclick เดิม)
  const grab = (sel, fn) => { const b = $(sel); if (b) b.addEventListener('click', ev => { if (!isDesign()) return; ev.stopImmediatePropagation(); ev.preventDefault(); fn(b); }, true); };
  grab('#bUndo', () => undo()); grab('#bRedo', () => redo()); grab('#bExp', b => exportMenu(b)); grab('#bPdf', b => exportMenu(b));

  /* ---------- เมนูแม่แบบของแอป ---------- */
  DOC_TEMPLATES.push([NAME, 'แบบ Canva: ไวนิล โปสเตอร์ A4/A3 ภาพหน้าจอ 16:9 โพสต์เฟซบุ๊ก · ลากวาง หมุน แก้ข้อความ · PDF ขนาดจริง / PNG', 'DESIGN']);
  if (typeof TPL_META === 'object') TPL_META[NAME] = ['pr', 'ป้ายไวนิล โปสเตอร์ ภาพหน้าจอ โพสต์ · ลากวางแบบ Canva · PDF ขนาดจริง', 'design'];
  if (typeof TPL_GROUPS2 === 'object') { const g = TPL_GROUPS2.find(x => x[0] === 'pr'); if (g) { if (!/ออกแบบ/.test(g[2])) g[2] = 'ออกแบบป้าย/โปสเตอร์ · ' + g[2]; } else TPL_GROUPS2.push(['pr', 'ป้ายประชาสัมพันธ์', 'ออกแบบป้าย/โปสเตอร์']); }
  if (typeof TPL_KINDS === 'object') TPL_KINDS.design = 'งานออกแบบ (ป้าย/โปสเตอร์)';
  if (typeof tplThumb === 'function') { const _tt = tplThumb; tplThumb = function (k) { if (k !== 'design') return _tt.apply(this, arguments); return `<svg viewBox="0 0 64 82" width="58" height="74"><rect x=".5" y=".5" width="63" height="81" rx="5" fill="#fff" stroke="#e3d6c8"/><g transform="translate(4 22)"><rect width="56" height="31.5" rx="2" fill="#1C3C97"/><rect x="14" y="5" width="28" height="6" rx="1" fill="#fff"/><rect x="18" y="13" width="20" height="7" rx="1" fill="#F3C64E"/><path d="M17 23h22l2 2.5-2 2.5H17l-2-2.5z" fill="#F3C64E"/><circle cx="7" cy="24" r="4" fill="#B9C8E8"/><circle cx="49" cy="24" r="4" fill="#B9C8E8"/><rect x="40" y="-3" width="9" height="9" fill="none" stroke="#1a56d6" stroke-width="1.2"/><circle cx="49" cy="6" r="1.6" fill="#fff" stroke="#1a56d6"/></g></svg>`; }; }
  const _ot = openTemplates; openTemplates = function () {
    const r = _ot.apply(this, arguments); const box = $('#tplList');
    if (box && !box.dataset.dz) { box.dataset.dz = 1; box.addEventListener('click', e => { const t = e.target.closest('.tplc'); if (!t || !DOC_TEMPLATES[+t.dataset.i] || DOC_TEMPLATES[+t.dataset.i][2] !== 'DESIGN') return; e.stopImmediatePropagation(); closeDlg('#dTpl'); openStart(); }, true); }
    return r;
  };
})();
