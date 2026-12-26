'use strict';
/* ===================== ตัวเลือกปรนัย: จัดแถวตามความกว้างจริง · ป้าย 7 แบบ · 2–10 ตัวเลือก =====================
   b.av = 2  จัดแถวอัตโนมัติแบบวัดความกว้าง (บล็อกที่สร้างใหม่) · ไฟล์เดิมไม่มีค่านี้ จึงแสดงเหมือนเดิม
   b.cols    ครูกำหนดจำนวนคอลัมน์เอง ห้ามปรับ แต่เตือนที่ปุ่มเมื่อตัวเลือกขึ้นบรรทัดใหม่
   แท็บในตัวเลือก (<span class="tab">) = เริ่มส่วนที่สอง จัดให้ตรงแนวกันทุกข้อ ห่างจากส่วนแรกที่ยาวที่สุด 5 มม. */
(function () {
  const GAP = 26, SEP = 19, MM = 3.7795;
  const LABS = [['(1)', '(1) (2)'], ['1.', '1. 2.'], ['ก.', 'ก. ข.'], ['(ก)', '(ก) (ข)'], ['a)', 'a) b)'], ['a.', 'a. b.'], ['A.', 'A. B.']];
  /* ลำดับที่ลองจัด: แถวสั้นที่สุดก่อน ถ้าใส่ไม่พอจึงเรียงลงมาทีละข้อ */
  const TRY = { 1: [1], 2: [2], 3: [3], 4: [4, 2], 5: [5, 3], 6: [3], 7: [4, 2], 8: [4, 2], 9: [5, 3], 10: [5, 2] };
  const PIC = { 2: 2, 3: 3, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 3, 10: 5 };
  const COLS = window.NP_CHCOL = {};   // จำนวนคอลัมน์ที่จัดได้จริง (ใช้ตอนส่งออก Word)
  const TABS = window.NP_CHTAB = {};   // ตำแหน่งส่วนที่สอง (พิกเซล) สำหรับ Word
  const WARN = new Set();
  const isAuto = b => b.av === 2 && !b.cols;

  function guardOne(el, b) {
    const g = $('.b-choices', el); if (!g || !g.clientWidth) return;
    const chs = $$('.ch', g), its = chs.map(c => c.lastElementChild), n = chs.length; if (!n) return;
    const tabs = its.map(d => $$('.tab', d)), nt = Math.max(...tabs.map(t => t.length));
    const cls = $$('.cl', g), imgs = $$('img', g);
    if (b.av === 2) {
      cls.forEach(c => c.style.minWidth = ''); const lw = Math.max(...cls.map(c => c.getBoundingClientRect().width)); const z = zoomOf(g);
      cls.forEach(c => c.style.minWidth = (lw / z).toFixed(2) + 'px');
      imgs.forEach(im => { im.style.height = (b.ih || 32) * MM + 'px'; im.style.width = 'auto'; im.style.maxWidth = '100%'; im.style.objectFit = 'contain'; im.style.verticalAlign = 'top'; im.style.margin = '2px 0 6px'; if (!im.complete) im.addEventListener('load', () => { clearTimeout(guard.t); guard.t = setTimeout(() => paginate(), 60); }, { once: true }); });
    }
    const keep = its.map(d => d.style.cssText);
    its.forEach(d => { d.style.whiteSpace = 'nowrap'; d.style.width = 'max-content'; d.style.flex = '0 0 auto'; });
    delete TABS[b.id];
    if (nt && b.av === 2) {
      tabs.flat().forEach(t => { t.style.display = 'inline-block'; t.style.width = '0px'; });
      const z = zoomOf(g);
      for (let k = 0; k < nt; k++) {
        const L = tabs.map((t, i) => t[k] ? (t[k].getBoundingClientRect().left - its[i].getBoundingClientRect().left) / z : null);
        const at = Math.max(...L.filter(x => x !== null)) + SEP;
        (TABS[b.id] = TABS[b.id] || [])[k] = at + chs[0].firstElementChild.offsetWidth + 5;
        tabs.forEach((t, i) => { if (t[k]) t[k].style.width = Math.max(4, at - L[i]).toFixed(1) + 'px'; });
      }
    }
    const nat = Math.max(...its.map((d, i) => d.offsetWidth + chs[i].firstElementChild.offsetWidth + 5));
    its.forEach((d, i) => d.style.cssText = keep[i]);
    let cols = b.cols;
    if (isAuto(b)) {
      const W = g.clientWidth;
      const fit = c => (W - (c === 5 && document.body.classList.contains('wbo') && !/repeat\(5/.test(g.getAttribute('style') || '') ? 16 : 0) - GAP * (c - 1)) / c >= nat;
      cols = imgs.length ? ([PIC[n] || 1, 4, 3, 2].filter((c, i) => !i || (c < PIC[n] && !(n === 5 && c === 2))).find(fit) || PIC[n] || 1) : nt ? 1 : ((TRY[n] || [2]).find(fit) || 1);
      if (n === 1) cols = 1;
      const want = `repeat(${cols}, 1fr)`;
      if (g.dataset.k !== want) { g.dataset.k = want; g.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; g.style.justifyContent = 'stretch'; }
    }
    if (cols) COLS[b.id] = cols; else delete COLS[b.id];
    /* เตือนเมื่อครูกำหนดคอลัมน์เองแล้วตัวเลือกขึ้นบรรทัดใหม่ */
    const cw = chs[0].getBoundingClientRect().width / zoomOf(g);
    const bad = !!b.cols && b.cols > 1 && nat > cw + 1;
    bad ? WARN.add(b.id) : WARN.delete(b.id);
    const bt = $('[data-act="chopt"]', el); if (bt) { bt.classList.toggle('chw', bad); bt.title = bad ? 'ตัวเลือกยาวเกินคอลัมน์ กดเพื่อจัดใหม่' : 'จัดตัวเลือก'; }
  }
  function zoomOf(g) { return g.offsetWidth ? g.getBoundingClientRect().width / g.offsetWidth || 1 : 1; }
  function guard() { $$('#flow > .blk[data-t="choices"]').forEach(el => { const b = byId(el.dataset.id); if (b) try { guardOne(el, b); } catch (e) { console.error('ตัวเลือก', e); } }); }
  const _pg = paginate; paginate = function () { if (!document.getElementById('npPrint')) guard(); return _pg.apply(this, arguments); };
  const _lay = layoutChoices; layoutChoices = function (el, b) {
    if (!isAuto(b)) return _lay(el, b);
    const g = $('.b-choices', el), c = COLS[b.id] || 1; g.style.gridTemplateColumns = `repeat(${c},minmax(0,1fr))`; g.style.justifyContent = 'stretch'; delete g.dataset.k;
  };
  /* รูปแบบของแท็บและรูปคำนวณใหม่ทุกครั้ง ไม่บันทึกลงไฟล์ */
  const _cl = cleanHTML; cleanHTML = function (el) {
    if (!(el.dataset && /^c\d$/.test(el.dataset.f || '') && el.closest && el.closest('.b-choices'))) return _cl(el);
    const c = el.cloneNode(true); $$('.tab,img', c).forEach(x => x.removeAttribute('style')); return _cl(c);
  };
  const _nb = extNewBlock; extNewBlock = function (b) { _nb(b); if (b.t === 'choices') b.av = 2; };

  /* ---------- คำสั่ง ---------- */
  const pick = id => { const L = targets(true).filter(x => x.t === 'choices'), b = byId(id); return b && !L.includes(b) ? [b] : L; };
  function setN(L, d, abs) { L.forEach(b => { const n = Math.max(2, Math.min(10, abs || (b.items || []).length + d)); b.items = (b.items || []).slice(0, n); while (b.items.length < n) b.items.push(''); rerender(b.id); }); }
  function setCols(L, v) { L.forEach(b => { if (v === '') { delete b.cols; b.av = 2; } else b.cols = +v; rerender(b.id); }); }
  const hasTab = b => (b.items || []).some(h => /class="tab"/.test(h));
  /* แยกสองส่วน: ตัดหลังสมการหรือจำนวนตัวแรกของทุกตัวเลือก เมื่อมีข้อความต่อท้าย */
  function split(L) {
    let no = 0;
    L.forEach(b => {
      if (hasTab(b)) { b.items = b.items.map(h => h.replace(/\s*<span class="tab"[^>]*>[\s\S]*?<\/span>​?\s*/g, ' ')); rerender(b.id); return; }
      const R = (b.items || []).map(h => {
        const d = document.createElement('div'); d.innerHTML = h; const m = $('.mx', d); if (!m) return null;
        let x = m; while (x.parentNode !== d && !x.nextSibling) x = x.parentNode;
        const r = document.createRange(); r.setStartAfter(x); r.setEndAfter(d.lastChild); if (!r.toString().trim() && !r.cloneContents().querySelector('.mx')) return null;
        while (x.parentNode !== d) x = x.parentNode;
        const nx = x.nextSibling; if (!nx) return null; if (nx.nodeType === 3) nx.nodeValue = nx.nodeValue.replace(/^\s+/, '');
        x.insertAdjacentHTML('afterend', '<span class="tab">\t</span>​'); return d.innerHTML;
      });
      if (!R.length || R.some(x => x === null)) { no++; return; }
      b.items = R; b.av = 2; delete b.cols; rerender(b.id);
    });
    if (no) toast('วางเคอร์เซอร์ระหว่างสองส่วนของตัวเลือกแต่ละข้อ แล้วกดปุ่ม Tab');
  }
  function all(fn, msg) { const L = doc.blocks.filter(b => b.t === 'choices'); L.forEach(fn); renderAll(); changed(true); refreshInspector(); toast(`${msg} ${L.length} ข้อ · กด ⌘Z เพื่อย้อนกลับ`); }
  let picId = null, picK = 0;
  const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.multiple = true; fi.style.display = 'none'; document.body.appendChild(fi);
  fi.onchange = async () => {
    const b = byId(picId), F = [...fi.files]; fi.value = ''; if (!b || !F.length) return;
    for (let i = 0; i < F.length && picK + i < b.items.length; i++) { const d = await readImage(F[i]); b.items[picK + i] = (b.items[picK + i] || '').replace(/<img[^>]*>/g, '') + `<img src="${d}" alt="">`; }
    b.av = 2; delete b.cols; rerender(b.id); changed(true); refreshInspector();
  };

  /* ---------- แผงตัวเลือก (ใช้ทั้งปุ่มบนบล็อกและแผงรูปแบบด้านขวา) ---------- */
  function panel(b) {
    const n = (b.items || []).length, cf = b.cf || '(1)', c = b.cols ? String(b.cols) : (b.av === 2 ? '' : 'old');
    const chip = (k, v, t, on) => `<button class="chb${on ? ' on' : ''}" data-ch="${k}" data-v="${esc(v)}">${t}</button>`;
    const pic = (b.items || []).some(h => /<img/.test(h));
    return `<div class="chp" data-chid="${b.id}">
      <div class="chr"><label>จำนวน</label><span>${chip('n', '-1', '−')}<b class="chn">${n}</b>${chip('n', '1', '+')}</span></div>
      <div class="chr"><label>ป้าย</label><span>${LABS.map(([v, t]) => chip('cf', v, t, cf === v)).join('')}</span></div>
      <div class="chr"><label>จัดแถว</label><span>${chip('cols', '', 'อัตโนมัติ', c === '')}${chip('cols', '1', 'ทีละข้อ', c === '1')}${[2, 3, 4, 5].map(v => chip('cols', v, v, c === String(v))).join('')}</span></div>
      ${WARN.has(b.id) ? '<div class="chwm">ตัวเลือกยาวเกินคอลัมน์ กด “อัตโนมัติ” เพื่อจัดใหม่</div>' : ''}
      <div class="chr">${chip('split', '1', 'สองส่วนตรงแนว', hasTab(b))}${chip('pic', '1', 'ใส่รูป…', pic)}</div>
      ${pic ? `<div class="chr"><label>ความสูงรูป</label><span>${[24, 32, 40, 50].map(v => chip('ih', v, v + ' มม.', (b.ih || 32) === v)).join('')}</span></div>` : ''}
      <div class="chr"><label>ทั้งเอกสาร</label><span>${chip('allcf', '1', 'ใช้ป้ายนี้ทุกข้อ')}${chip('allay', '1', 'จัดแถวใหม่ทุกข้อ')}</span></div></div>`;
  }
  function act(k, v, id) {
    const b = byId(id); if (!b) return; const L = pick(id);
    if (k === 'n') { const m = (b.items || []).length + +v; if (m > 10 || m < 2) { toast(m > 10 ? 'ได้สูงสุด 10 ตัวเลือก' : 'ต้องมีอย่างน้อย 2 ตัวเลือก'); return; } setN(L, +v); }
    else if (k === 'cf') L.forEach(x => { x.cf = v; rerender(x.id); });
    else if (k === 'cols') setCols(L, v);
    else if (k === 'split') split(L);
    else if (k === 'ih') L.forEach(x => { x.ih = +v; rerender(x.id); });
    else if (k === 'pic') { const e = document.activeElement, f = lastEd && lastEd.id === id ? lastEd.k : 0; picId = id; picK = (b.items || []).every(h => /<img/.test(h)) ? 0 : f; fi.click(); return; }
    else if (k === 'allcf') { const cf = b.cf || '(1)'; all(x => { x.cf = cf; }, 'เปลี่ยนป้ายแล้ว'); redraw(id); return; }
    else if (k === 'allay') { all(x => { delete x.cols; x.av = 2; }, 'จัดแถวตัวเลือกแล้ว'); redraw(id); return; }
    changed(true); refreshInspector(); setTimeout(() => redraw(id), 90);
  }
  let lastEd = null;
  document.addEventListener('focusin', e => { const t = e.target; if (t.dataset && /^c\d$/.test(t.dataset.f || '') && t.closest('.b-choices')) lastEd = { id: t.closest('.blk').dataset.id, k: +t.dataset.f.slice(1) }; });
  const pop = document.createElement('div'); pop.className = 'menu chpop'; pop.id = 'mChoice'; document.body.appendChild(pop);
  function redraw(id) { const b = byId(id); if (b && pop.classList.contains('open')) pop.innerHTML = panel(b); }
  document.addEventListener('click', e => { const t = e.target.closest('[data-ch]'); if (!t) return; const p = t.closest('.chp'); if (!p) return; e.preventDefault(); e.stopPropagation(); act(t.dataset.ch, t.dataset.v, p.dataset.chid); }, true);
  const _tb = toolButtons; toolButtons = function (b) { const h = _tb(b); return b.t !== 'choices' ? h : h.replace(/<button data-act="ccols"[^>]*>.*?<\/button>/, '<button data-act="chopt" title="จัดตัวเลือก">▦</button>'); };
  const _ba = blockAction; blockAction = function (a, id, btn) {
    if (a === 'chopt') { if (pop.classList.contains('open') && $('.chp', pop) && $('.chp', pop).dataset.chid === id) { closeMenus(); return; } selectBlock(id); pop.innerHTML = panel(byId(id)); openMenuAt(pop, btn); const r = pop.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + 'px'; if (r.bottom > innerHeight - 8) pop.style.top = Math.max(8, innerHeight - r.height - 8) + 'px'; return; }
    return _ba.apply(this, arguments);
  };
  const _ei = extInspector; extInspector = function (b) { return b.t === 'choices' ? panel(b) + _ei(b) : _ei(b); };
  Object.assign(window, { NP_CHOICE: { guard, split, panel, LABS } });
})();
