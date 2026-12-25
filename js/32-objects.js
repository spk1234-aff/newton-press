'use strict';
/* ===================== วัตถุทุกชนิดใช้เหมือนกัน (ระยะที่ 3 · 25 ธ.ค. 2569) =====================
   รูปภาพ รูปวาด ตาราง กล่อง ข้อความ สมการ → วางอิสระบนหน้า ลาก ย่อขยาย หมุน ซ้อนชั้น ล็อก จัดแนวด้วยเส้นนำ ให้ข้อความล้อม
   ข้อมูลอยู่ใน b.fl ของบล็อกที่วัตถุผูกอยู่ (เลื่อนตามเนื้อหา):
     { fid, x, y, w,  src/sig/look (รูปภาพ),  orig (บล็อกเดิม),  rot, z, s (ขนาดเนื้อหา), auto (กว้างตามเนื้อหา), wr: ''|'b'|'t' (ทับ/หลัง/ล้อม), lock }
   orig ที่ไม่ใช่รูปภาพ/รูปวาด = "วัตถุสด": มี id ของตัวเอง byId หาเจอ แก้และจัดรูปแบบด้วยเครื่องมือเดิมได้ */
(function () {
  const st = document.createElement('style');
  st.textContent = `#flow .flobj{position:absolute;z-index:6;box-sizing:border-box;cursor:move;user-select:none;-webkit-user-select:none;transform-origin:50% 50%}
#flow .flobj.osel{touch-action:none}#flow .flobj.lock{cursor:default}
#flow .flobj:not(.edit) *{pointer-events:none!important}#flow .flobj.edit{cursor:auto;user-select:text;-webkit-user-select:text}
#flow .flobj:hover:not(.osel){outline:1px dashed #2f7de1aa}.exporting #flow .flobj{outline:none!important}
#flow .flobj>img{display:block;width:100%;height:auto;max-width:none;-webkit-user-drag:none}#flow .flobj>.flv svg{display:block;width:100%!important;height:auto}
#flow .flobj .blk{outline:none!important;background:none!important}#flow .flobj .tools,#flow .flobj .grip,#flow .flobj .vgrip,#flow .flobj .gapph{display:none!important}
#flow .flobj .blk>:first-child{margin-top:0;margin-bottom:0}#flow .flobj.auto{width:max-content}#flow .flobj.auto .b-para{white-space:nowrap;text-indent:0!important}
#flow .flobj.auto .mx{margin:0!important}#flow .flobj.pad{padding:6px 10px}
#flow .flwr{pointer-events:none}#flow>.blk.flwb{display:block;padding-top:.02px;padding-bottom:.02px}
#flow .blk.fl-l[data-fx],#flow .blk.fl-r[data-fx]{width:var(--fw,45%)}
#ohd{position:fixed;left:0;top:0;z-index:7000;pointer-events:none;display:none}#ohd.on{display:block}body:has(.dlg-back.open) #ohd,.exporting #ohd{display:none!important}
#ohd .ob{position:absolute;border:1.5px solid #2f7de1;box-sizing:border-box}#ohd.lk .ob{border-style:dashed;border-color:#9aa3af}
#ohd .oh{position:absolute;width:12px;height:12px;margin:-6px;background:#fff;border:1.5px solid #2f7de1;border-radius:2px;pointer-events:auto;touch-action:none;box-shadow:0 1px 3px #0003}
#ohd .oh::after{content:'';position:absolute;inset:-9px}#ohd .oh[data-h=e],#ohd .oh[data-h=w]{border-radius:6px;width:8px;height:18px;margin:-9px -4px}
#ohd .oh[data-h=r]{border-radius:50%;width:15px;height:15px;margin:-7.5px;cursor:grab;background:#2f7de1;border-color:#fff}
#ohd .stem{position:absolute;width:1.5px;background:#2f7de1}#ohd.lk .oh,#ohd.lk .stem,#ohd.ed .oh:not([data-h=e]):not([data-h=w]),#ohd.ed .stem{display:none}
#ohd .otip{position:absolute;background:#1f2937;color:#fff;font:13px/1.2 var(--ui-font);padding:3px 7px;border-radius:6px;white-space:nowrap;display:none}#ohd.drag .otip{display:block}
#ogd i{position:fixed;z-index:6999;background:#ec4899;pointer-events:none}
#ipop .num{display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr);gap:6px 8px;align-items:center}#ipop .num input{width:100%;min-width:0;box-sizing:border-box;font:inherit;padding:2px 6px;border:1px solid var(--ui-line);border-radius:7px}
#flow .flobj:not(.edit) .tz,#flow .flobj.xf .tz{display:none!important}body.objtbl #ibar{display:none!important}
.objseg button{white-space:nowrap}`;
  document.head.appendChild(st);

  const flow = () => $('#flow'), PP = () => PAGE_H + PAGE_G, Z = () => flow().getBoundingClientRect().width / flow().offsetWidth || 1;
  const elOf = fid => $(`#flow .flobj[data-fid="${fid}"]`), blkOf = id => $(`#flow > .blk[data-id="${id}"]`), R1 = v => Math.round(v * 10) / 10;
  const isLive = f => !!(f.orig && f.orig.t !== 'image' && f.orig.t !== 'figure'), isFig = f => !!(f.orig && f.orig.t === 'figure');
  const all = () => { const L = []; doc.blocks.forEach(b => (b.fl || []).forEach(f => L.push({ b, f }))); return L; };
  const KEY = typeof IS_MAC !== 'undefined' && IS_MAC ? '⌘' : 'Ctrl+';
  let edit = null, D = null, tap = null;

  /* ---------- วัตถุสดเป็นบล็อกจริง: หาเจอด้วย byId แต่ไม่อยู่ใน doc.blocks ---------- */
  const _by = byId, nest = id => { if (!id || !doc) return null; for (const b of doc.blocks) for (const f of (b.fl || [])) if (f.orig && f.orig.id === id) return { b, f }; return null; };
  byId = function (id) { const r = _by.apply(this, arguments); if (r) return r; const n = nest(id); return n ? n.f.orig : r; };
  const _eds = edsOf; edsOf = function (blk) { return _eds.apply(this, arguments).filter(e => e.closest('.blk') === blk); };
  const _one = pgOne; pgOne = function (blk) { return !!blk && !blk.closest('.flobj') && _one.apply(this, arguments); };
  // แทรกของใหม่ขณะอยู่ในวัตถุ → ลงต่อจากบล็อกที่วัตถุผูกอยู่
  const out = () => { const n = nest(curId); if (n) { const id = n.b.id; endEdit(); pgSelect(null); curId = id; selSet = new Set([id]); } };
  const _ins = insertBlocks; insertBlocks = function () { out(); return _ins.apply(this, arguments); };
  const _ias = insertAfterSel; insertAfterSel = function () { out(); return _ias.apply(this, arguments); };
  const _ba = blockAction; blockAction = function (act, id) {
    const n = nest(id); if (n) { if (act === 'del') return remove(n.f.fid); if (act === 'dup') return dup(n.f.fid); if (act === 'up' || act === 'down') return order(n.f.fid, act === 'up' ? 1 : -1); if (act === 'add' || /^fg/.test(act)) return; return _ba.apply(this, arguments); }
    const b = byId(id);
    if (b && b.t !== 'figure' && /^fg[lrf]$/.test(act)) { if (act === 'fgf') return toFree(id); setWrap(b, b.wrap === act[2] ? '' : act[2]); return; }
    return _ba.apply(this, arguments);
  };
  // รวมย่อหน้าหรือลบบรรทัดว่าง: วัตถุที่ผูกอยู่ต้องไม่หายไปด้วย
  function keep(id, toId) { const b = _by(id), i = idx(id), t = toId ? _by(toId) : doc.blocks[i - 1] || doc.blocks[i + 1]; if (!b || !b.fl || !t || t === b) return; const a = blkOf(id), c = blkOf(t.id), dy = a && c ? a.offsetTop - c.offsetTop : 0; b.fl.forEach(f => { f.y += dy; }); t.fl = (t.fl || []).concat(b.fl); delete b.fl; }
  window.npKeepFl = keep; const _mg = pgMerge; pgMerge = function (a, b) { keep(b, a); return _mg.apply(this, arguments); };

  /* ---------- วาด ---------- */
  function face(o, f) {
    const z = +f.z || 0; Object.assign(o.style, { left: f.x + 'px', top: f.y + 'px', width: f.auto ? '' : f.w + 'px', transform: f.rot ? `rotate(${f.rot}deg)` : '', zIndex: f.wr === 'b' ? -900 + z : 6 + z });
    o.classList.toggle('auto', !!f.auto); o.classList.toggle('lock', !!f.lock); o.classList.toggle('xf', !!f.rot || !!(f.s && f.s !== 1)); const k = f.look || {}; o.classList.toggle('pad', isLive(f) && !!(k.bg || +k.bw)); pgApplyLook(o, k); o.style.background = k.bg || '';
    const im = $(':scope > img', o); if (im) im.style.borderRadius = +k.rad ? Math.max(0, k.rad - (+k.bw || 0)) + 'px' : ''; const lb = $(':scope > .blk', o); if (lb) lb.style.zoom = f.s && f.s !== 1 ? f.s : '';
  }
  function make(f) {
    const o = document.createElement('div'); o.className = 'flobj'; o.dataset.fid = f.fid; o.dataset.k = isLive(f) ? 'live' : isFig(f) ? 'fig' : 'img'; let sv = '';
    if (isFig(f)) { try { sv = f.orig.lib ? libSVG(f.orig) : f.orig.svg; } catch (e) { } }
    if (isLive(f)) o.appendChild(makeEl(f.orig)); else if (sv) o.innerHTML = `<div class="flv">${sv}</div>`; else { const im = document.createElement('img'); im.alt = f.sig ? 'ลายเซ็น' : 'รูป'; im.draggable = false; im.src = f.src; o.appendChild(im); }
    face(o, f); return o;
  }
  const _fb = fillBlock; fillBlock = function (el, b) {
    _fb.apply(this, arguments); $$(':scope > .flobj', el).forEach(x => x.remove());
    if (b.t !== 'figure' && b.t !== 'image') { const w = b.wrap === 'l' || b.wrap === 'r'; if (w) { el.dataset.fx = 1; el.style.setProperty('--fw', (b.fw || 45) + '%'); } el.classList.toggle('fl-l', b.wrap === 'l'); el.classList.toggle('fl-r', b.wrap === 'r'); }
    (b.fl || []).forEach(f => { const F = flFind(f.fid); if (F && F.f !== f) { f.fid = flId(); if (f.orig && f.orig.id) f.orig.id = uid(); } el.appendChild(make(f)); });   // ทำซ้ำย่อหน้า → วัตถุได้รหัสใหม่
  };
  const redraw = fid => { const F = flFind(fid), o = elOf(fid); if (F && o) face(o, F.f); };
  // กล่องที่ล้อมวัตถุ (หลังหมุน) เทียบกับมุมบนซ้ายของวัตถุ
  function bbox(o, rot) { const w = o.offsetWidth, h = o.offsetHeight, a = (rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), W = w * c + h * s, H = w * s + h * c; return { x: (w - W) / 2, y: (h - H) / 2, w: W, h: H }; }

  /* ---------- ข้อความล้อมวัตถุ: ช่องกันที่แบบ float ก่อนจัดหน้า ---------- */
  function wraps(skip) {
    $$('#flow .flwr').forEach(x => x.remove()); $$('#flow > .blk.flwb').forEach(x => x.classList.remove('flwb'));
    const W = flow().offsetWidth;
    doc.blocks.forEach(b => (b.fl || []).forEach(f => {
      if (f.wr !== 't' || f.fid === skip) return; const el = blkOf(b.id), o = elOf(f.fid); if (!el || !o) return; const q = bbox(o, f.rot), G = 12, pl = parseFloat(getComputedStyle(el).paddingLeft) || 0, pr = parseFloat(getComputedStyle(el).paddingRight) || 0, cw = el.clientWidth - pl - pr;
      const x = f.x + q.x - pl, y = f.y + q.y, bot = y + q.h + 6; if (bot <= 0) return; const left = x + q.w / 2 < cw / 2; let w = left ? x + q.w + G : cw - x + G; if (w <= 0) return; if (cw - w < 90) w = cw;
      const d = document.createElement('div'); d.className = 'flwr'; d.contentEditable = 'false'; d.style.cssText = `float:${left ? 'left' : 'right'};width:${w}px;height:${bot}px;shape-outside:inset(${Math.max(0, y - 4)}px 0 0 0)`;
      el.insertBefore(d, el.firstChild); const end = el.offsetTop + bot; for (let n = el; n; n = n.nextElementSibling) { if (!n.classList.contains('blk')) continue; if (n !== el && n.offsetTop >= end) break; n.classList.add('flwb'); }
    }));
  }
  const _pg = paginate; paginate = function () { if (document.getElementById('npPrint')) return; try { wraps(); } catch (e) { console.warn('wrap', e); } return _pg.apply(this, arguments); };
  const _abs = applyBlockStyle; applyBlockStyle = function (el) { $$(':scope > .flwr', el).forEach(x => x.remove()); return _abs.apply(this, arguments); };

  /* ---------- ตำแหน่ง ---------- */
  const org = el => ({ x: el.offsetLeft + el.clientLeft, y: el.offsetTop + el.clientTop }), pos = F => { const o = org(blkOf(F.b.id)); return { x: o.x + F.f.x, y: o.y + F.f.y }; };
  const at = Y => { let a = null; for (const e of $$('#flow > .blk')) { if (e.offsetTop <= Y) a = e; else break; } return a || $('#flow > .blk'); };
  // วาง f ที่พิกัด X,Y ของเนื้อกระดาษ แล้วผูกกับบล็อกที่อยู่ระดับเดียวกัน
  function put(f, X, Y, o = {}) {
    const F = flFind(f.fid); if (f.wr === 't' || o.pag) { if (f.wr === 't') { wraps(f.fid); _pg(); } else paginate(); }
    const a = at(Y), g = org(a), t = _by(a.dataset.id); f.x = R1(X - g.x); f.y = R1(Y - g.y);
    if (F && F.b === t) redraw(f.fid); else { const old = elOf(f.fid); if (F) { F.b.fl = F.b.fl.filter(x => x !== f); if (!F.b.fl.length) delete F.b.fl; } t.fl = (t.fl || []).concat(f); if (old) { a.appendChild(old); face(old, f); } else a.appendChild(make(f)); }
    changed(true); schedulePaginate();
  }
  function add(f, X, Y, o) { if (f.z === undefined) f.z = all().reduce((m, x) => Math.max(m, (+x.f.z || 0) + 1), 0); put(f, X, Y, o); sel(f.fid); return f; }
  function sel(fid, ms = 40) { setTimeout(() => { const o = elOf(fid); if (o) pgSelect(o); }, ms); }
  window.npObjSel = sel;
  function mid() { const s = $('#scroller').getBoundingClientRect(), r = flow().getBoundingClientRect(), z = Z(); return { x: flow().offsetWidth / 2, y: Math.max(TOP, (s.top + s.height * .38 - r.top) / z) }; }
  // บล็อกในเนื้อหา → วางอิสระ (คงตำแหน่งบนจอ) · X,Y = วางที่อื่น (ลากออกมา)
  const eqOnly = b => { if (b.t !== 'para') return false; const d = document.createElement('div'); d.innerHTML = b.html || ''; return d.querySelectorAll('.mx').length === 1 && !d.textContent.replace(/[\s\u200b\u00a0]/g, ''); };
  const NOFREE = new Set(['pagebreak', 'cover', 'examcover', 'activity', 'actend', 'toc', 'asheet', 'chapter', 'section', 'work', 'pjch', 'pjcover', 'pjinfo', 'memohead']);
  async function toFree(id, X, Y) {
    const b = _by(id), el = blkOf(id); if (!b || !el) return; if (NOFREE.has(b.t)) { toast('ส่วนนี้เป็นโครงของหน้า จึงวางอิสระไม่ได้'); return; }
    const inn = [...el.children].find(x => !x.matches('.flwr,.flobj,.tools,.grip')), vis = b.t === 'figure' || b.t === 'image' ? flVisualOf(el, b) : eqOnly(b) ? $('.mx', inn) : b.t === 'table' ? $('table', inn) : inn; if (!vis) return;
    const fr = flow().getBoundingClientRect(), z = Z(), r = vis.getBoundingClientRect(), f = { fid: flId(), w: Math.round(r.width / z) }; if (X === undefined) { X = (r.left - fr.left) / z; Y = (r.top - fr.top) / z; }
    if (b.t === 'image' || b.t === 'figure') { f.src = await flSrcOf(b, vis); if (!f.src) { toast('แปลงส่วนนี้ไม่ได้'); return; } if (b.ist) f.look = b.ist; }
    const kids = b.fl; delete b.fl; f.orig = JSON.parse(JSON.stringify(b)); delete f.orig.npg; delete f.orig.sp; if (!isLive(f)) delete f.orig.id; else { delete f.orig.wrap; if (eqOnly(b)) { f.auto = 1; if (f.orig.st) delete f.orig.st.al; } else if (b.t === 'table' && !f.orig.tw) f.orig.full = true; if (b.t === 'table') { delete f.orig.tw; f.orig.full = true; } }
    pgSelect(null); const i = idx(id); if (kids) { b.fl = kids; keep(id); } if (doc.blocks.length < 2) doc.blocks.push(newBlock('para', { html: '' })); doc.blocks.splice(idx(id), 1); curId = null; selSet = new Set(); renderAll(); refreshInspector();
    add(f, X, Y, { pag: true }); toast(`วางอิสระแล้ว · ${KEY}Z เพื่อย้อนกลับ`);
  }
  window.npFree = toFree; flFromBlock = id => toFree(id);
  flAddAt = function (src, w, cx, cy, sig) { const r = flow().getBoundingClientRect(), z = Z(), f = { fid: flId(), src, w: Math.round(w) }; if (sig) f.sig = true; return add(f, (cx - r.left) / z, (cy - r.top) / z); };
  flFromImg = function (T) { if (!T || !T.inl) return; const im = T.img, r = im.getBoundingClientRect(), q = flow().getBoundingClientRect(), z = Z(), f = { fid: flId(), src: im.src, w: Math.round(r.width / z) }; if (im.classList.contains('sig')) f.sig = true; const lk = pgLookOfInline(im); if (Object.keys(lk).length) f.look = lk; const ed = T.ed; pgSelect(null); (im.closest('.sigw') || im).remove(); if (ed) syncFrom(ed); add(f, (r.left - q.left) / z, (r.top - q.top) / z, { pag: true }); };
  function toFlow(fid) {
    const F = flFind(fid); if (!F) return; const { b, f } = F; endEdit(); pgSelect(null); b.fl = b.fl.filter(x => x !== f); if (!b.fl.length) delete b.fl; let nb;
    if (f.orig) { nb = JSON.parse(JSON.stringify(f.orig)); nb.id = uid(); if (nb.t === 'image') { nb.src = f.src; if (f.look) nb.ist = f.look; } } else { nb = newBlock('image', { src: f.src, w: Math.max(5, Math.min(100, Math.round(f.w / flow().offsetWidth * 100))) }); if (f.look) nb.ist = f.look; }
    doc.blocks.splice(idx(b.id) + 1, 0, nb); renderAll(); changed(true); selectBlock(nb.id); toast('ใส่กลับในเนื้อหาแล้ว');
  }
  function remove(fid) { const F = flFind(fid); if (!F) return; edit = null; pgSelect(null); F.b.fl = F.b.fl.filter(x => x !== F.f); if (!F.b.fl.length) delete F.b.fl; const o = elOf(fid); if (o) o.remove(); if (F.f.orig && curId === F.f.orig.id) { curId = null; selSet = new Set(); refreshInspector(); } changed(true); schedulePaginate(); }
  flRemove = (id, fid) => remove(fid); flSave = T => { redraw(T.fid); changed(true); };
  function dup(fid) { const F = flFind(fid); if (!F) return; const p = pos(F), f = JSON.parse(JSON.stringify(F.f)); f.fid = flId(); delete f.z; delete f.lock; if (f.orig && f.orig.id) f.orig.id = uid(); add(f, p.x + 16, p.y + 16); }
  function order(fid, d) { const L = all().map((x, i) => ({ f: x.f, i })).sort((a, b) => (+a.f.z || 0) - (+b.f.z || 0) || a.i - b.i).map(x => x.f), f = L.find(x => x.fid === fid); if (!f) return; const i = L.indexOf(f), j = d === 'top' ? L.length - 1 : d === 'bot' ? 0 : Math.max(0, Math.min(L.length - 1, i + d)); L.splice(i, 1); L.splice(j, 0, f); L.forEach((x, k) => { x.z = k; redraw(x.fid); }); changed(true); }
  function setMode(fid, v) { const F = flFind(fid); if (!F) return; const p = pos(F); if (v) F.f.wr = v; else delete F.f.wr; put(F.f, p.x, p.y, { pag: true }); redraw(fid); pgBar(); }
  function setWrap(b, v) { if (v) b.wrap = v; else delete b.wrap; rerender(b.id); changed(true); schedulePaginate(); refreshInspector(); }

  /* ---------- เลือก + กรอบจับ + แถบเครื่องมือ ---------- */
  const H = document.createElement('div'); H.id = 'ohd'; H.innerHTML = '<div class="ob"></div><div class="stem"></div>' + ['nw', 'ne', 'se', 'sw', 'e', 'w', 'r'].map(k => `<div class="oh" data-h="${k}"></div>`).join('') + '<div class="otip"></div>'; document.body.appendChild(H);
  const GD = document.createElement('div'); GD.id = 'ogd'; document.body.appendChild(GD);
  // ให้ แต่งรูป ครอบตัด กลับด้าน ของรูปในเนื้อหา ใช้กับรูปลอยได้
  const MAP = { src: 'src', orig: 'osrc', cr: 'cr', ist: 'look' }, adapt = f => new Proxy({}, { get: (t, k) => k === 'w' ? 50 : f[MAP[k]], set: (t, k, v) => { if (k === 'w') f.w = Math.max(20, Math.round(f.w * v / 50)); else if (MAP[k]) { f[MAP[k]] = v; if (k === 'src') { const o = elOf(f.fid), im = o && $(':scope > img', o); if (im) im.src = v; } } return true; }, deleteProperty: (t, k) => { if (MAP[k]) delete f[MAP[k]]; return true; } });
  const _sel = pgSelect; pgSelect = function (o) {
    if (edit && (!o || o.dataset.fid !== edit)) endEdit(); const p = PG.T && PG.T.fl && PG.T.img; if (p && p !== o) { p.classList.remove('osel'); H.classList.remove('on', 'drag'); }
    if (!o || !o.classList.contains('flobj')) return _sel.apply(this, arguments);
    const F = flFind(o.dataset.fid); if (!F) return; if (!PG.T || PG.T.img !== o) _sel(null); pgEls(); PG.T = { fl: true, img: o, fid: F.f.fid, id: F.b.id, blk: blkOf(F.b.id), b: adapt(F.f) }; o.classList.add('osel');
    H.classList.add('on'); H.classList.toggle('lk', !!F.f.lock); H.dataset.k = o.dataset.k; pgBar(); $('#ibar').classList.add('on');
    if (isLive(F.f)) { if (curId !== F.f.orig.id) { blockMode = false; selectBlock(F.f.orig.id); } } else if (curId) { curId = null; selSet = new Set(); paintSel(); refreshInspector(); } pgPos(); pgLoop();
  };
  const _res = pgReselect; pgReselect = function () { const T = PG.T; if (!T || !T.fl) return _res.apply(this, arguments); if (T.img.isConnected) return pgPos(); const o = elOf(T.fid); if (o) { edit = null; PG.T = null; pgSelect(o); } else { edit = null; pgSelect(null); } };
  const geo = o => { const F = flFind(o.dataset.fid), z = Z(), r = flow().getBoundingClientRect(); if (!F) return null; const p = pos(F), w = o.offsetWidth, h = o.offsetHeight; return { F, z, r, x: p.x, y: p.y, w, h, cx: p.x + w / 2, cy: p.y + h / 2, a: (F.f.rot || 0) * Math.PI / 180 }; };
  const _pos = pgPos; pgPos = function () {
    const T = PG.T; if (!T || !T.fl) return _pos.apply(this, arguments); let g; try { g = D && D.live ? D.live() : geo(T.img); } catch (e) { return; } if (!g) return;
    const X = v => g.r.left + v * g.z, Y = v => g.r.top + v * g.z, cx = X(g.cx), cy = Y(g.cy), c = Math.cos(g.a), s = Math.sin(g.a), P = (u, v) => [cx + (u * c - v * s), cy + (u * s + v * c)], hw = g.w * g.z / 2, hh = g.h * g.z / 2, B = $('.ob', H), sty = { width: hw * 2 + 'px', height: hh * 2 + 'px', left: cx - hw + 'px', top: cy - hh + 'px', transform: `rotate(${g.a}rad)` };
    Object.assign(B.style, sty); const auto = !!g.F.f.auto, live = isLive(g.F.f), M = { nw: [-hw, -hh], ne: [hw, -hh], se: [hw, hh], sw: [-hw, hh], e: [hw, 0], w: [-hw, 0], r: [0, -hh - 26] };
    $$('.oh', H).forEach(e => { const k = e.dataset.h, q = P(...M[k]); e.style.left = q[0] + 'px'; e.style.top = q[1] + 'px'; e.style.transform = `rotate(${g.a}rad)`; e.style.display = (k === 'e' || k === 'w') && (!live || auto) ? 'none' : ''; if (k !== 'r') { const d = ({ e: 0, se: 45, sw: 135, w: 0, nw: 45, ne: 135 })[k] + g.a * 180 / Math.PI; e.style.cursor = ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][((Math.round(d / 45) % 4) + 4) % 4]; } });
    const m = P(0, -hh - 13); Object.assign($('.stem', H).style, { left: m[0] - .75 + 'px', top: m[1] - 13 + 'px', height: '26px', transform: `rotate(${g.a}rad)` });
    const xs = [M.nw, M.ne, M.se, M.sw, M.r].map(q => P(...q)), t0 = Math.min(...xs.map(q => q[1])), b0 = Math.max(...xs.map(q => q[1])), tip = $('.otip', H); tip.style.left = cx + 12 + 'px'; tip.style.top = b0 + 8 + 'px';
    const bar = $('#ibar'), bw = bar.offsetWidth || 400, bh = bar.offsetHeight || 36, sc = $('#scroller').getBoundingClientRect(); let t = t0 - bh - 12; if (t < sc.top + 4) t = b0 + 12; if (t > innerHeight - bh - 6) t = innerHeight - bh - 10; const vis = b0 > sc.top && t0 < sc.bottom; bar.style.visibility = vis ? '' : 'hidden'; H.style.visibility = vis ? '' : 'hidden';
    bar.style.left = Math.max(6, Math.min(innerWidth - bw - 6, cx - bw / 2)) + 'px'; bar.style.top = t + 'px'; const pop = $('#ipop'); if (pop.classList.contains('on')) { pop.style.left = Math.max(6, Math.min(innerWidth - 300, cx - bw / 2)) + 'px'; const ph = pop.offsetHeight; pop.style.top = (t + bh + 6 + ph > innerHeight ? Math.max(6, t - ph - 6) : t + bh + 6) + 'px'; }
  };
  const _bar = pgBar; pgBar = function () { $('#ibar').style.visibility = ''; return _bar.apply(this, arguments); };
  flBar = function () {
    const F = PG.T && flFind(PG.T.fid); if (!F) return; const f = F.f, w = f.wr || '', on = v => w === v ? ' class="on"' : '', B = (a, t, h, c = '') => `<button data-o="${a}" title="${t}" aria-label="${t}"${c}>${h}</button>`, S = '<span class="sep"></span>';
    H.classList.toggle('lk', !!f.lock); if (f.lock) { $('#ibar').innerHTML = B('lock', 'ปลดล็อก', '🔒 ปลดล็อก'); return; }
    $('#ibar').innerHTML = (f.orig && f.orig.t !== 'image' ? B('edit', isFig(f) ? 'แก้รูป (ดับเบิลคลิก)' : 'แก้เนื้อหา (ดับเบิลคลิก)', '✎ แก้') + S : '') + B('flow', 'ใส่กลับในเนื้อหา', '▭ ในเนื้อหา') + B('m:', 'อยู่หน้าข้อความ', '◰ ทับ', on('')) + B('m:b', 'อยู่หลังข้อความ', '◱ หลัง', on('b')) + B('m:t', 'ข้อความล้อมวัตถุ', '◧ ล้อม', on('t')) + S + B('top', 'ไว้ชั้นบนสุด', '⬆') + B('bot', 'ไว้ชั้นล่างสุด', '⬇') + B('pos', 'จัดแนว ตำแหน่ง ขนาด มุม', '⌖ จัดแนว') + S +
      (!f.orig || f.orig.t === 'image' ? B('crop', 'ครอบตัด', '✂') + B('fh', 'กลับซ้าย–ขวา', '⇋') : '') + B('look', 'สีพื้น เส้นขอบ เงา มุมโค้ง ความทึบ', '🎨') + B('lock', 'ล็อกไม่ให้ขยับ', '🔓') + B('dup', `ทำสำเนา (${KEY}D)`, '⧉') + B('del', 'ลบ', '🗑');
  };
  addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#ibar [data-o]'); if (!b || !PG.T || !PG.T.fl) return; e.preventDefault(); e.stopImmediatePropagation(); const a = b.dataset.o, fid = PG.T.fid, F = flFind(fid); if (!F) return;
    if (a !== 'pos' && a !== 'look') $('#ipop').classList.remove('on');
    if (a === 'edit') startEdit(fid); else if (a === 'flow') toFlow(fid); else if (a.startsWith('m:')) setMode(fid, a.slice(2)); else if (a === 'top' || a === 'bot') order(fid, a); else if (a === 'dup') dup(fid); else if (a === 'del') { remove(fid); toast(`ลบแล้ว · ${KEY}Z เพื่อย้อนกลับ`); }
    else if (a === 'lock') { if (F.f.lock) delete F.f.lock; else F.f.lock = 1; endEdit(); redraw(fid); changed(true); pgBar(); } else if (a === 'crop') openCrop(); else if (a === 'fh') pgTransform(F.f.src, 'fh').then(s => { PG.T.b.src = s; delete F.f.osrc; delete F.f.cr; changed(true); }); else if (a === 'look') { const p = $('#ipop'); if (p.dataset.m === 'pos') p.classList.remove('on'); p.dataset.m = 'look'; pgLook(); } else if (a === 'pos') posPop();
  }, true);
  if (typeof PG_LOOK !== 'undefined' && !PG_LOOK.includes('bg')) PG_LOOK.push('bg');
  const _lk = pgLook; pgLook = function () { const r = _lk.apply(this, arguments), p = $('#ipop'); if (PG.T && PG.T.fl && p.classList.contains('on')) { const o = pgLookGet(), d = document.createElement('div'); d.className = 'r'; d.innerHTML = '<label>สีพื้น</label>' + ['', '#ffffff', '#fff7d6', '#fdeee0', '#e8f1fb', '#e9f6ee', '#f6e9f3'].map(c => `<button class="sw${(o.bg || '') === c ? ' on' : ''}" data-obg="${c}" title="${c ? '' : 'ไม่มี'}" style="background:${c || 'linear-gradient(135deg,#fff 46%,#d33 47%,#d33 53%,#fff 54%)'}"></button>`).join('') + `<input type="color" data-obgx value="${o.bg || '#ffffff'}" style="width:30px;height:24px;border:0;padding:0;background:none">`; p.prepend(d); pgPos(); } return r; };
  const bgSet = (v, fin) => { const T = PG.T; if (!T || !T.fl) return; const f = flFind(T.fid).f; f.look = f.look || {}; if (v) f.look.bg = v; else delete f.look.bg; redraw(T.fid); if (fin) changed(true); };
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ipop [data-obg]'); if (!b) return; e.stopImmediatePropagation(); bgSet(b.dataset.obg, true); $('#ipop').classList.remove('on'); pgLook(); }, true);
  addEventListener('input', e => { if (e.target.dataset && e.target.dataset.obgx !== undefined) bgSet(e.target.value, true); }, true);
  function posPop() {
    const p = $('#ipop'), T = PG.T; if (p.classList.contains('on') && p.dataset.m === 'pos') { p.classList.remove('on'); return; } p.dataset.m = 'pos'; const g = geo(T.img), f = g.F.f, ml = parseFloat(getComputedStyle(flow()).marginLeft) || 0, C = PG_PX_CM, n = v => (v / C).toFixed(2);
    p.innerHTML = `<div class="r"><button class="bt" data-al="l">ชิดซ้าย</button><button class="bt" data-al="c">กึ่งกลาง</button><button class="bt" data-al="r">ชิดขวา</button></div><div class="r"><button class="bt" data-al="t">บนสุดของหน้า</button><button class="bt" data-al="m">กลางหน้า</button><button class="bt" data-al="b">ล่างสุด</button></div><div class="num"><span>ซ้าย</span><input type="number" step=".1" data-n="x" value="${n(g.x + ml)}" aria-label="ระยะจากขอบซ้าย ซม."><span>บน</span><input type="number" step=".1" data-n="y" value="${n(g.y % PP())}" aria-label="ระยะจากขอบบน ซม."><span>กว้าง</span><input type="number" step=".1" min=".3" data-n="w" value="${n(g.w)}" aria-label="ความกว้าง ซม."><span>หมุน°</span><input type="number" step="1" data-n="a" value="${f.rot || 0}" aria-label="มุมหมุน องศา"></div><div class="r" style="color:var(--ui-mute);font-size:13.5px;justify-content:space-between"><span>ระยะเป็น ซม. วัดจากขอบกระดาษ</span><button class="bt" data-al="0">ไม่หมุน</button></div>`;
    p.classList.add('on'); pgPos(); p.onmousedown = e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }; p.oninput = null;
    const go = (x, y) => { const T = PG.T; put(flFind(T.fid).f, x, y); p.classList.remove('on'); posPop(); };
    p.onclick = e => { const b = e.target.closest('[data-al]'); if (!b) return; const g = geo(PG.T.img), q = bbox(PG.T.img, g.F.f.rot), pt = Math.floor(g.cy / PP()) * PP(), W = flow().offsetWidth, a = b.dataset.al; if (a === '0') { delete g.F.f.rot; redraw(g.F.f.fid); changed(true); p.classList.remove('on'); return posPop(); } go(a === 'l' ? -q.x : a === 'c' ? (W - g.w) / 2 : a === 'r' ? W - q.w - q.x : g.x, a === 't' ? pt + TOP - q.y : a === 'm' ? pt + (PAGE_H - g.h) / 2 : a === 'b' ? pt + PAGE_H - BOT - q.h - q.y : g.y); };
    p.onchange = e => { const k = e.target.dataset.n, v = parseFloat(e.target.value); if (!k || !isFinite(v)) return; const g = geo(PG.T.img), f = g.F.f; if (k === 'x') go(v * C - ml, g.y); else if (k === 'y') go(g.x, Math.floor(g.y / PP()) * PP() + v * C); else { if (k === 'a') { f.rot = ((Math.round(v * 10) / 10) % 360 + 360) % 360; if (!f.rot) delete f.rot; } else { const w = Math.max(12, v * C); if (f.auto) f.s = Math.max(.2, Math.min(8, (f.s || 1) * w / g.w)); else f.w = Math.round(w); } redraw(f.fid); changed(true); } };
  }

  /* ---------- แก้เนื้อหาในวัตถุ ---------- */
  function startEdit(fid, x, y) {
    const F = flFind(fid), o = elOf(fid); if (!F || !o || F.f.lock) return; if (isFig(F.f)) { if (window.npEditFl) npEditFl(fid); return; } if (!isLive(F.f)) return openCrop();
    if (PG.T && PG.T.fid !== fid || !PG.T) pgSelect(o); edit = fid; o.classList.add('edit'); H.classList.add('ed'); document.body.classList.toggle('objtbl', F.f.orig.t === 'table'); $('#ipop').classList.remove('on'); const e = _eds($('.blk', o)); if (!e.length) return; let r = x !== undefined && pgCaretAt(x, y), t = r && pgEdOf(r.startContainer); if (!t || !o.contains(t)) { placeCaretEnd(e[0]); return; } t.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r.cloneRange();
  }
  function endEdit() { if (!edit) return; const fid = edit, o = elOf(fid), F = flFind(fid); edit = null; H.classList.remove('ed'); document.body.classList.remove('objtbl'); if (o) { const s = getSelection(), n = s.rangeCount && s.anchorNode; o.classList.remove('edit'); if (o.contains(document.activeElement)) document.activeElement.blur(); if (n && o.contains(n)) s.removeAllRanges(); if (typeof pgCellClear === 'function') pgCellClear(); if (typeof tbPlace === 'function') tbPlace(); } if (F && F.f.orig && F.f.orig.t === 'para' && !(F.f.look && (F.f.look.bg || F.f.look.bw)) && !/class="mx|<img|class="ic|class="blank/.test(F.f.orig.html || '') && !String(F.f.orig.html || '').replace(/<[^>]+>|&nbsp;|[\s\u200b]/g, '')) setTimeout(() => { if (flFind(fid) && edit !== fid) remove(fid); }, 0); }
  window.npNewText = function (eq) { const m = mid(), f = { fid: flId(), w: eq ? 120 : 250, orig: newBlock('para', { html: '' }) }; if (eq) f.auto = 1; out(); add(f, m.x - f.w / 2, m.y); setTimeout(() => { startEdit(f.fid); if (eq) { const o = elOf(f.fid), t = o && $('[contenteditable]', o); if (t) { const r = document.createRange(); r.selectNodeContents(t); lastRange = r.cloneRange(); } window.npQuick ? npQuick(null) : openMath(null); } }, 60); return f; };

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-objnew]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (typeof closeMenus === 'function') closeMenus(); npNewText(b.dataset.objnew === 'e'); }, true);

  /* ---------- เมาส์และนิ้ว ---------- */
  const flowPt = e => { const r = flow().getBoundingClientRect(), z = Z(); return { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z }; };
  // วัตถุที่อยู่หลังข้อความ: คลิกตรงที่ไม่มีตัวอักษรจึงเลือก
  function behind(e) { if (!e.target.closest || !e.target.closest('#flow') || e.target.closest('.flobj,.tools,.grip,.mx,img,svg,td')) return null; const o = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest && x.closest('.flobj')); if (!o) return null; const r = pgCaretAt(e.clientX, e.clientY), n = r && r.startContainer; if (n && n.nodeType === 3) for (const k of [r.startOffset - 1, r.startOffset]) if (k >= 0 && k < n.length) { const q = document.createRange(); q.setStart(n, k); q.setEnd(n, k + 1); const b = q.getBoundingClientRect(); if (e.clientX >= b.left - 3 && e.clientX <= b.right + 3 && e.clientY >= b.top && e.clientY <= b.bottom && n.nodeValue[k].trim()) return null; } return o.closest('.flobj'); }
  addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.target.closest || document.body.classList.contains('exporting')) return; const h = e.target.closest('#ohd .oh');
    if (h && PG.T && PG.T.fl) { e.preventDefault(); e.stopPropagation(); begin(e, h.dataset.h); return; }
    let o = e.target.closest('#flow .flobj') || behind(e); if (!o) { tap = null; if (edit && !e.target.closest('#scroller')) return; return; }
    const fid = o.dataset.fid; if (edit === fid) { e.stopPropagation(); tap = null; return; }
    const was = PG.T && PG.T.fid === fid, touch = e.pointerType === 'touch', now = performance.now(), dbl = tap && tap.fid === fid && now - tap.t < 420 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 14;
    e.stopPropagation(); if (!touch || was) e.preventDefault(); const F = flFind(fid); if (!F) return; tap = { fid, t: now, x: e.clientX, y: e.clientY };
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (typeof pgXsClear === 'function' && PG.xs) pgXsClear(); if (typeof pgCellClear === 'function') pgCellClear();
    if (touch && !was) { D = { k: 'tap', fid, id: e.pointerId, x0: e.clientX, y0: e.clientY }; return; }
    pgSelect(o); if (F.f.lock) return; const p = pos(F), q = flowPt(e); D = { k: 'move', fid, id: e.pointerId, x0: e.clientX, y0: e.clientY, gx: q.x - p.x, gy: q.y - p.y, dbl: dbl || (touch && was && isLive(F.f)), o }; try { o.setPointerCapture(e.pointerId); } catch (er) { }
  }, true);
  addEventListener('mousedown', e => { const o = e.target.closest && e.target.closest('#flow .flobj'); if (o && o.dataset.fid !== edit) { e.preventDefault(); e.stopPropagation(); } else if (o) e.stopPropagation(); else if (D && D.k === 'move') { e.preventDefault(); e.stopPropagation(); } }, true);
  function begin(e, k) { const o = PG.T.img, g = geo(o), F = g.F, q = flowPt(e); if (F.f.lock) return; D = { k, fid: F.f.fid, id: e.pointerId, x0: e.clientX, y0: e.clientY, o, g, s0: F.f.s || 1, moved: true, a0: Math.atan2(q.y - g.cy, q.x - g.cx), q0: q, r0: F.f.rot || 0 }; H.classList.add('drag'); $('#ibar').classList.remove('on'); $('#ipop').classList.remove('on'); try { e.target.setPointerCapture(e.pointerId); } catch (er) { } }
  // เส้นนำ: ขอบและกึ่งกลางของกระดาษ เนื้อหา และวัตถุ/บล็อกใกล้เคียง
  function lines(fid, y, h) {
    const W = flow().offsetWidth, ml = parseFloat(getComputedStyle(flow()).marginLeft) || 0, p = Math.floor((y + h / 2) / PP()) * PP(), V = [0, W / 2, W, 397 - ml], Hh = [p + TOP, p + PAGE_H / 2, p + PAGE_H - BOT]; const lo = p, hi = p + PAGE_H;
    $$('#flow .flobj').forEach(o => { if (o.dataset.fid === fid) return; const g = geo(o); if (!g || g.y > hi || g.y + g.h < lo) return; const b = bbox(o, g.F.f.rot); V.push(g.x + b.x, g.cx, g.x + b.x + b.w); Hh.push(g.y + b.y, g.cy, g.y + b.y + b.h); });
    for (const el of $$('#flow > .blk')) { const t = el.offsetTop, b = t + el.offsetHeight; if (b < lo) continue; if (t > hi) break; Hh.push(t, b); if (/^(figure|image|table)$/.test(el.dataset.t)) { const v = $('svg,img,table', el); if (v) { const r = v.getBoundingClientRect(), f = flow().getBoundingClientRect(), z = Z(), l = (r.left - f.left) / z, w = r.width / z; V.push(l, l + w / 2, l + w); } } }
    return { V, H: Hh, top: lo };
  }
  function snap(P, v, tol) { let best = null; for (const a of P) for (const l of v) { const d = l - a; if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, l }; } return best; }
  function guide(vx, hy, top) { const r = flow().getBoundingClientRect(), z = Z(), ml = parseFloat(getComputedStyle(flow()).marginLeft) || 0; GD.innerHTML = ''; const I = s => { const i = document.createElement('i'); Object.assign(i.style, s); GD.appendChild(i); }; if (vx !== null) I({ left: r.left + vx * z - .5 + 'px', top: Math.max(0, r.top + top * z) + 'px', width: '1px', height: PAGE_H * z + 'px' }); if (hy !== null) I({ left: r.left - ml * z + 'px', top: r.top + hy * z - .5 + 'px', width: 794 * z + 'px', height: '1px' }); }
  const cm = v => (v / PG_PX_CM).toFixed(1), tip = t => { $('.otip', H).textContent = t; };
  addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const d = D; if (d.k === 'tap') { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 10) D = null; return; }
    if (d.k === 'move' && !d.moved) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return; d.moved = true; d.g = geo(d.o); d.L = null; document.body.classList.add('fldragging'); H.classList.add('drag'); $('#ibar').classList.remove('on'); $('#ipop').classList.remove('on'); }
    e.preventDefault(); e.stopPropagation(); const F = flFind(d.fid), q = flowPt(e), z = Z(), f = F.f, free = e.metaKey || e.ctrlKey, A = org(blkOf(F.b.id));
    if (d.k === 'move') {
      let x = q.x - d.gx, y = q.y - d.gy; if (e.shiftKey) { if (Math.abs(x - d.g.x) > Math.abs(y - d.g.y)) y = d.g.y; else x = d.g.x; } const b = bbox(d.o, f.rot), pn = Math.floor((y + d.g.h / 2) / PP()); if (!d.L || d.pn !== pn) { d.L = lines(d.fid, y, d.g.h); d.pn = pn; }
      let vx = null, hy = null; if (!free) { const X = snap([x + b.x, x + b.x + b.w / 2, x + b.x + b.w], d.L.V, 6 / z), Y = snap([y + b.y, y + b.y + b.h / 2, y + b.y + b.h], d.L.H, 6 / z); if (X) { x += X.d; vx = X.l; } if (Y) { y += Y.d; hy = Y.l; } } guide(vx, hy, d.L.top); d.x = x; d.y = y; d.o.style.left = x - A.x + 'px'; d.o.style.top = y - A.y + 'px';
      d.live = () => ({ F, z: Z(), r: flow().getBoundingClientRect(), x: d.x, y: d.y, w: d.g.w, h: d.g.h, cx: d.x + d.g.w / 2, cy: d.y + d.g.h / 2, a: d.g.a }); const ml = parseFloat(getComputedStyle(flow()).marginLeft) || 0; tip(`ซ้าย ${cm(x + ml)} · บน ${cm(y - pn * PP())} ซม.`);
      const sc = $('#scroller'), cr = sc.getBoundingClientRect(); if (e.clientY > cr.bottom - 30) sc.scrollTop += 14; else if (e.clientY < cr.top + 30) sc.scrollTop -= 14;
    } else if (d.k === 'r') { let a = d.r0 + (Math.atan2(q.y - d.g.cy, q.x - d.g.cx) - d.a0) * 180 / Math.PI; a = (a % 360 + 360) % 360; if (e.shiftKey) a = Math.round(a / 15) * 15; else if (!free) { const n = Math.round(a / 45) * 45; if (Math.abs(a - n) < 3.5) a = n; } a = Math.round(a) % 360; if (a) f.rot = a; else delete f.rot; redraw(d.fid); tip((a > 180 ? a - 360 : a) + '°'); }
    else { const g = d.g, c = Math.cos(g.a), s = Math.sin(g.a), dx = q.x - d.q0.x, dy = q.y - d.q0.y, lx = dx * c + dy * s, ly = -dx * s + dy * c, sx = /e/.test(d.k) ? 1 : -1, sy = d.k.length === 1 ? 0 : /s/.test(d.k) ? 1 : -1; let w;
      if (!sy) { w = Math.max(f.orig.t === 'table' ? 28 * (f.orig.rows[0] || []).length * (f.s || 1) : 30, g.w + sx * lx); f.w = Math.round(w); } else { const k = Math.max(12 / Math.min(g.w, 400), 1 + (sx * lx * g.w + sy * ly * g.h) / (g.w * g.w + g.h * g.h)); if (isLive(f)) f.s = Math.round(Math.max(.2, Math.min(8, d.s0 * k)) * 1000) / 1000; if (!f.auto) f.w = Math.round(g.w * (isLive(f) ? f.s / d.s0 : k)); }
      redraw(d.fid); const nw = d.o.offsetWidth, nh = d.o.offsetHeight, fy = sy ? -sy : -1, px = -sx * g.w / 2, py = fy * g.h / 2, wx = g.cx + px * c - py * s, wy = g.cy + px * s + py * c, qx = -sx * nw / 2, qy = fy * nh / 2, cx = wx - (qx * c - qy * s), cy = wy - (qx * s + qy * c); f.x = R1(cx - nw / 2 - A.x); f.y = R1(cy - nh / 2 - A.y); redraw(d.fid); tip(`${cm(nw)} × ${cm(nh)} ซม.`); }
    pgPos();
  }, { capture: true, passive: false });
  addEventListener('touchmove', e => { if (D && D.k !== 'tap') e.preventDefault(); }, { capture: true, passive: false });
  function finish(e, cancel) {
    if (!D || (e && e.pointerId !== D.id)) return; const d = D; D = null; GD.innerHTML = ''; H.classList.remove('drag'); document.body.classList.remove('fldragging'); if (d.k === 'tap') { const o = !cancel && elOf(d.fid); if (o) { pgSelect(o); } return; } if (PG.T) $('#ibar').classList.add('on');
    const F = flFind(d.fid); if (!F) return; if (!d.moved) { if (d.dbl && !cancel) startEdit(d.fid, d.x0, d.y0); return; } tap = null;
    if (d.k === 'move') { if (cancel) { redraw(d.fid); return; } put(F.f, d.x, d.y); } else { const p = pos(F); put(F.f, p.x, p.y); } if (PG.T) { const o = elOf(d.fid); if (o && PG.T.img !== o) pgSelect(o); else if (o) { PG.T.id = F.b.id; } }
    const sup = q => { q.stopPropagation(); q.preventDefault(); }; addEventListener('click', sup, { capture: true, once: true }); setTimeout(() => removeEventListener('click', sup, true), 40);
  }
  addEventListener('pointerup', e => finish(e), true); addEventListener('pointercancel', e => finish(e, true), true);
  addEventListener('dblclick', e => { if (e.target.closest && e.target.closest('#flow .flobj') && !edit) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ---------- แป้นพิมพ์ ---------- */
  let kt; const _kf = window.npKeyFirst; window.npKeyFirst = function (e) {
    if (_kf) { _kf(e); if (e.defaultPrevented) return; } if (e.isComposing || (typeof dlgOpen === 'function' && dlgOpen())) return; const T = PG.T, M = e.metaKey || e.ctrlKey, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (D && e.key === 'Escape') { stop(); finish(null, true); return; }
    if (edit) { const t = e.target.closest && e.target.closest('.flobj [contenteditable="true"]'); if (e.key === 'Escape') { stop(); const o = elOf(edit); endEdit(); if (o && o.isConnected) pgSelect(o); return; } if (!t) return; const blk = t.closest('.blk');
      if (e.key === 'Enter' && !t.closest('li')) { stop(); if (t.dataset.cell && !e.shiftKey) { const L = _eds(blk), i = L.indexOf(t); if (i < L.length - 1) placeCaretEnd(L[i + 1]); } else document.execCommand('insertLineBreak'); return; }
      if (e.key === 'Backspace' && (isEmptyEd(t) || (getSelection().isCollapsed && caretInfo(t).atStart))) { stop(); return; }
      if (/^Arrow/.test(e.key) && !e.shiftKey && !M) { const L = _eds(blk), i = L.indexOf(t), ci = caretInfo(t), b = /Up|Left/.test(e.key); if (b ? ci.atStart && i <= 0 : ci.atEnd && i === L.length - 1) stop(); else if (L.length === 1) e.stopImmediatePropagation(); } return; }
    if (!T || !T.fl || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]'))) return; const F = flFind(T.fid); if (!F) return;
    if (e.key === 'Escape') { stop(); pgSelect(null); } else if (F.f.lock) return; else if (e.key === 'Delete' || e.key === 'Backspace') { stop(); remove(T.fid); } else if (M && e.code === 'KeyD') { stop(); dup(T.fid); } else if (e.key === 'Enter') { stop(); startEdit(T.fid); }
    else if (/^Arrow/.test(e.key) && !M) { stop(); const s = e.shiftKey ? 10 : 1, k = e.key; F.f.x = R1(F.f.x + (k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0)); F.f.y = R1(F.f.y + (k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0)); redraw(T.fid); clearTimeout(kt); kt = setTimeout(() => { const G = flFind(T.fid); if (G) { const p = pos(G); put(G.f, p.x, p.y); } }, 350); }
  };

  /* ---------- ปุ่มและแผงของส่วนที่อยู่ในเนื้อหา ---------- */
  const FREE = b => !NOFREE.has(b.t) && b.t !== 'image' && b.t !== 'figure';
  const _tb = toolButtons; toolButtons = function (b) { const r = _tb.apply(this, arguments); return !FREE(b) ? r : r.replace('<button data-act="del"', '<button data-act="fgl" title="ชิดซ้าย ข้อความอยู่ข้าง ๆ">◧</button><button data-act="fgr" title="ชิดขวา ข้อความอยู่ข้าง ๆ">◨</button><button data-act="fgf" title="วางอิสระ">✥</button><button data-act="del"'); };
  const _ei = extInspector; extInspector = function (b) { let h = _ei(b); const n = nest(b.id); if (n) return `<p class="hint">วัตถุวางอิสระ · ดับเบิลคลิกเพื่อแก้เนื้อหา</p>` + h; if (!FREE(b) || (typeof isBanner === 'function' && isBanner())) return h; const w = b.wrap || '';
    return h + `<div class="sec">การจัดวาง</div><div class="ir"><span class="seg objseg">${[['', 'แยกบรรทัด'], ['l', '◧ ซ้าย'], ['r', '◨ ขวา'], ['f', '✥ อิสระ']].map(([v, t]) => `<button data-objw="${v}" class="${w === v ? 'on' : ''}">${t}</button>`).join('')}</span></div>${w ? `<div class="ir"><label>ความกว้าง ${b.fw || 45}%</label><input type="range" min="15" max="80" step="5" data-objfw value="${b.fw || 45}"></div>` : ''}`; };
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-objw]'), b = x && _by(curId); if (!b) return; e.preventDefault(); if (x.dataset.objw === 'f') toFree(b.id); else setWrap(b, x.dataset.objw); }, true);
  document.addEventListener('change', e => { const t = e.target, b = t.dataset && t.dataset.objfw !== undefined && _by(curId); if (!b) return; e.stopImmediatePropagation(); b.fw = +t.value; setWrap(b, b.wrap); }, true);

  /* ---------- ส่งออก Word: ทุกชนิดยึดตำแหน่ง ---------- */
  const _dx = exportDOCX; exportDOCX = async function () { for (const { f } of all()) if (f.src && !PG_ISZ[f.src]) PG_ISZ[f.src] = await imgSize(f.src); return _dx.apply(this, arguments); }; { const bd = $('#bDocx'); if (bd) bd.onclick = () => exportDOCX(); }
  const _bx = blockXML; blockXML = async function (b, k) {
    const x = await _bx.apply(this, arguments); if (!b.fl || !b.fl.length) return x; const E = v => Math.round(v / 3.7795 * EMU); let A = '';
    for (const f of b.fl) {
      const id = ++DX.pic, o = elOf(f.fid), rot = f.rot ? ` rot="${Math.round(f.rot * 60000)}"` : ''; let w = o ? o.offsetWidth : f.w, h = o ? o.offsetHeight : 40, g;
      if (isLive(f)) { let c = await _bx(f.orig, k) || ''; if (!/<\/w:p>\s*$/.test(c)) c += '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>'; const L = f.look || {}, hx = v => String(v).replace('#', '');
        w += 4; h += 6; g = `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm${rot}><a:off x="0" y="0"/><a:ext cx="${E(w)}" cy="${E(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${L.bg ? `<a:solidFill><a:srgbClr val="${hx(L.bg)}"/></a:solidFill>` : '<a:noFill/>'}<a:ln${+L.bw ? ` w="${Math.round(L.bw * 9525)}"><a:solidFill><a:srgbClr val="${hx(L.bc || '#333333')}"/></a:solidFill>` : '><a:noFill/>'}</a:ln></wps:spPr><wps:txbx><w:txbxContent>${c}</w:txbxContent></wps:txbx><wps:bodyPr wrap="${f.auto ? 'none' : 'square'}" lIns="0" tIns="0" rIns="0" bIns="0"><a:spAutoFit/></wps:bodyPr></wps:wsp></a:graphicData></a:graphic>`; }
      else { const m = /^data:image\/(png|jpeg|jpg|gif);base64,(.*)$/.exec(f.src); if (!m) continue; const sz = PG_ISZ[f.src] || { w: 400, h: 200 }, rid = addMedia(m[2], m[1] === 'jpeg' ? 'jpg' : m[1]); w = f.w; h = f.w * sz.h / sz.w; g = `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="fl${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm${rot}><a:off x="0" y="0"/><a:ext cx="${E(w)}" cy="${E(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`; }
      const dr = `<w:drawing><wp:anchor distT="0" distB="45720" distL="114300" distR="114300" simplePos="0" relativeHeight="${251660000 + (+f.z || 0) * 10 + id}" behindDoc="${f.wr === 'b' ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>${E(f.x)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${E(f.y)}</wp:posOffset></wp:positionV><wp:extent cx="${E(w)}" cy="${E(h)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>${f.wr === 't' ? '<wp:wrapSquare wrapText="largest"/>' : '<wp:wrapNone/>'}<wp:docPr id="${id}" name="Object ${id}"/><wp:cNvGraphicFramePr/>${g}</wp:anchor></w:drawing>`;
      A += isLive(f) ? `<w:r><mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><mc:Choice Requires="wps">${dr}</mc:Choice></mc:AlternateContent></w:r>` : `<w:r>${dr}</w:r>`;
    }
    return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>${A}</w:p>` + (x || '');
  };
  // หน้าที่วัตถุกินที่ (ใช้ตอนพิมพ์ PDF): วัตถุที่คร่อมหน้าถัดไปต้องไม่หาย
  window.npFlSpan = el => { let a = el.offsetTop, b = a + Math.max(1, el.offsetHeight); $$(':scope > .flobj', el).forEach(o => { const F = flFind(o.dataset.fid); if (!F) return; const p = pos(F), q = bbox(o, F.f.rot); a = Math.min(a, p.y + q.y); b = Math.max(b, p.y + q.y + q.h); }); return [Math.max(0, a), b]; };
  const _ra = renderAll; renderAll = function () { edit = null; H.classList.remove('ed'); document.body.classList.remove('objtbl'); return _ra.apply(this, arguments); };
  if (typeof scAdd === 'function') { scAdd('ดับเบิลคลิก', 'แก้เนื้อหาในวัตถุ', 'วัตถุ', null, () => false); scAdd(KEY + 'D', 'ทำสำเนาวัตถุ', 'วัตถุ', null, () => false); scAdd(KEY + 'ลาก', 'ลากโดยไม่ดูดเข้าเส้นนำ', 'วัตถุ', null, () => false); }
})();
