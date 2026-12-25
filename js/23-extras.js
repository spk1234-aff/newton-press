'use strict';
/* ===================== ส่วนเสริม (29 พ.ย. 2569) =====================
   1) ซูมพอดีความกว้าง (iPad / หน้าต่างแคบ)
   2) ข้อความที่ยาวเกินหน้า (ย่อหน้า แถวตาราง) ไหลต่อหน้าถัดไป — แทรกช่องเว้นชั่วคราวตอนจัดหน้า ไม่แก้ข้อมูลในไฟล์
   3) iPad: บันทึกไฟล์ผ่านแผ่นแชร์ → “บันทึกไปยังไฟล์” (เลือกโฟลเดอร์ / แทนที่ไฟล์เดิมได้)
   4) ไฟล์ในเครื่องที่ผูกกับ Drive: เทียบกับฉบับใน Drive ก่อนบันทึกทับ
   5) ใส่บุ๊กมาร์ก + ลิงก์สารบัญ ให้ไฟล์ PDF แบบเวกเตอร์ */

/* ---------- 1) ซูมพอดีความกว้าง ---------- */
(function npFitZoom() {
  const zs = $('#zoom'), sc = $('#scroller'), zw = $('#zoomwrap'); if (!zs || !sc || !zw) return;
  const o = document.createElement('option'); o.id = 'zFit'; o.value = 'fit'; o.textContent = 'พอดีกว้าง'; zs.insertBefore(o, zs.firstChild); // ค่าเป็นตัวเลขเฉพาะตอนเลือกอยู่
  let pref = null; try { pref = localStorage.getItem('np-zoom'); } catch (e) { }
  let fit = pref ? pref === 'fit' : navigator.maxTouchPoints > 1; // iPad เริ่มที่พอดีกว้าง · Mac เริ่ม 100% ตามเดิม
  const calc = () => Math.max(0.3, Math.min(1.5, Math.floor((sc.clientWidth - 36) / 794 * 100) / 100));
  function apply() {
    if (!fit || document.body.classList.contains('board') || document.body.classList.contains('exporting') || $('#npPrint')) return;
    const z = calc(), v = String(z); if (!(z > 0)) return;
    o.value = v; o.textContent = 'พอดีกว้าง (' + Math.round(z * 100) + '%)'; o.selected = true;
    if (String(zw.style.zoom || '1') !== v) zw.style.zoom = v;
  }
  zs.addEventListener('change', () => { fit = zs.selectedOptions[0] === o; if (!fit) { o.value = 'fit'; o.textContent = 'พอดีกว้าง'; } try { localStorage.setItem('np-zoom', fit ? 'fit' : zs.value); } catch (e) { } if (fit) apply(); }, true);
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(apply.t); apply.t = setTimeout(apply, 120); }).observe(sc);
  addEventListener('orientationchange', () => setTimeout(apply, 300));
  const _ra = renderAll; renderAll = function () { const r = _ra.apply(this, arguments); setTimeout(apply, 90); return r; }; // ออกจากโหมดบอร์ด → กลับมาพอดีกว้าง
  window.npFitApply = apply; setTimeout(apply, 200);
})();

/* ---------- 1b) ซูมเฉพาะเนื้อหา (แถบเครื่องมือ/แผงข้างไม่ขยายตาม) ----------
   บีบนิ้วบนแทร็กแพด/ Ctrl+ล้อเมาส์ / บีบนิ้วบน iPad = ซูมหน้ากระดาษ แทนการซูมทั้งหน้าจอของเบราว์เซอร์ · ปุ่ม − + ข้างช่องซูม */
(function npContentZoom() {
  const zs = $('#zoom'), sc = $('#scroller'), zw = $('#zoomwrap'); if (!zs || !sc || !zw) return;
  const cur = () => parseFloat(zw.style.zoom) || 1;
  const oc = document.createElement('option'); oc.id = 'zCus'; oc.hidden = true; zs.appendChild(oc);
  function setZ(z, cx, cy) {
    z = Math.max(0.3, Math.min(3, Math.round(z * 100) / 100)); const z0 = cur(); if (Math.abs(z - z0) < 0.005) return;
    const sr = sc.getBoundingClientRect(); cx = cx ?? sr.left + sr.width / 2; cy = cy ?? sr.top + sr.height / 2;
    const r0 = zw.getBoundingClientRect(), ux = (cx - r0.left) / z0, uy = (cy - r0.top) / z0; // จุดใต้นิ้ว/เมาส์ (พิกัดเนื้อหา)
    let o = [...zs.options].find(x => x !== oc && x.id !== 'zFit' && Math.abs(+x.value - z) < 0.005);
    if (!o) { o = oc; oc.value = String(z); oc.textContent = Math.round(z * 100) + '%'; oc.hidden = false; } else oc.hidden = true;
    o.selected = true; zs.dispatchEvent(new Event('change'));
    if (Math.abs(cur() - z) > 0.005) zw.style.zoom = z;
    const r1 = zw.getBoundingClientRect(); sc.scrollLeft += r1.left + ux * z - cx; sc.scrollTop += r1.top + uy * z - cy; // จุดเดิมอยู่ใต้นิ้วเหมือนเดิม
  }
  window.npSetZoom = setZ;
  const busy = () => document.body.classList.contains('exporting') || $('#npPrint');
  // Mac: บีบนิ้วบนแทร็กแพด (Chrome/Safari ส่งเป็น wheel + ctrlKey) และ Ctrl+ล้อเมาส์
  let acc = null, raf = 0;
  document.addEventListener('wheel', e => {
    if (!e.ctrlKey || e.defaultPrevented || busy()) return; e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; acc = acc || { z: cur(), x: e.clientX, y: e.clientY }; acc.z *= Math.exp(-Math.max(-100, Math.min(100, d)) * (Math.abs(d) >= 40 ? 0.0025 : 0.01)); // ล้อเมาส์ ~25% ต่อคลิก · แทร็กแพดละเอียด acc.x = e.clientX; acc.y = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; const a = acc; acc = null; if (a) setZ(a.z, a.x, a.y); });
  }, { passive: false });
  // Safari / iPad: gesture events (กันเบราว์เซอร์ขยายทั้งหน้า)
  let g0 = 1;
  document.addEventListener('gesturestart', e => { if (busy()) return; e.preventDefault(); g0 = cur(); }, { passive: false });
  document.addEventListener('gesturechange', e => { if (busy()) return; e.preventDefault(); setZ(g0 * e.scale, e.clientX, e.clientY); }, { passive: false });
  document.addEventListener('gestureend', e => { e.preventDefault(); }, { passive: false });
  // ปุ่ม − +
  const STEP = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  const mkb = (t, tip, f) => { const b = document.createElement('button'); b.className = 'tb sm npzb'; b.type = 'button'; b.textContent = t; b.title = tip; b.addEventListener('mousedown', e => e.preventDefault()); b.onclick = f; return b; };
  const zIn = mkb('+', 'ขยายเนื้อหา (บีบนิ้วบนแทร็กแพด/จอ ก็ได้)', () => { const z = cur(); setZ(STEP.find(v => v > z + 0.005) || 3); });
  const zOut = mkb('−', 'ย่อเนื้อหา', () => { const z = cur(); setZ([...STEP].reverse().find(v => v < z - 0.005) || 0.3); });
  zs.before(zOut); zs.after(zIn);
  const st = document.createElement('style'); st.textContent = '.npzb{min-width:26px;padding:0 6px!important;font-size:18px;line-height:1;font-weight:700}body.exporting .npzb{display:none}'; document.head.appendChild(st);
})();

/* ---------- 2) ข้อความยาวเกินหน้าไหลต่อหน้าถัดไป ---------- */
(function () { const s = document.createElement('style'); s.textContent = '.pgfl{display:block!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none}'; document.head.appendChild(s); })();
const NP_FLOW_SKIP = new Set(['figure', 'image', 'work', 'lines', 'cover', 'examcover', 'pjcover', 'asheet', 'keytable', 'pagebreak', 'spacer']);
const NP_ATOM = 'img,svg,canvas,input,.mx,.ic';
const npComb = ch => /[ัิ-ฺ็-๎]/.test(ch || '');
function npFlowClear() { $$('#flow .pgfl').forEach(sp => { const p = sp.parentNode; sp.remove(); if (p) p.normalize(); }); }
// หาตำแหน่งแรกในช่องพิมพ์ ed ที่ล้นเส้น re (พิกัดเดียวกับ offsetTop) → { node, i } หรือ { node: ธาตุทั้งก้อน }
function npFlowCut(ed, re, Y) {
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: n => n.nodeType === 1 && n.classList.contains('pgfl') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const rg = document.createRange();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 1) {
      if (!n.matches(NP_ATOM)) continue;
      const r = n.getBoundingClientRect(); if (r.height && Y(r.bottom) > re + 0.5) return { node: n };
      let nx = n; while (nx.lastChild) nx = nx.lastChild; w.currentNode = nx; continue; // ข้ามลูกของก้อนนี้
    }
    if (n.parentElement && n.parentElement.closest(NP_ATOM)) continue;
    const L = n.length; if (!L || !n.nodeValue.replace(/[\s​]/g, '')) continue;
    rg.selectNodeContents(n); const rs = rg.getClientRects(); if (!rs.length || Y(rs[rs.length - 1].bottom) <= re + 0.5) continue;
    const bot = i => { rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects(); return q.length ? Y(q[q.length - 1].bottom) : -1e9; };
    let lo = 0, hi = L - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (bot(m) > re + 0.5) hi = m; else lo = m + 1; }
    let i = lo; while (i > 0 && npComb(n.nodeValue[i])) i--;
    return { node: n, i };
  }
  return null;
}
// el = บล็อก (หรือแถวตาราง เมื่อ row = true) ที่ยาวข้ามเส้นท้ายหน้า → แทรกช่องเว้นที่ต้นบรรทัดที่ล้น ให้บรรทัดนั้นไปเริ่มที่หัวหน้าถัดไป
function npFlowEl(el, row) {
  try {
    if (!el || !el.isConnected || document.body.classList.contains('board')) return;
    if (!row && NP_FLOW_SKIP.has(el.dataset.t)) return;
    const P = PAGE_H + PAGE_G, flow = $('#flow'), top0 = row ? offIn(el, flow) : el.offsetTop, h0 = el.offsetHeight; if (!h0) return;
    let p = Math.floor(top0 / P); if (top0 + h0 <= p * P + PAGE_H - BOT - npFn(p) + 1) return; // อยู่ในหน้าเดียว
    const eds = $$('[contenteditable="true"]', el).filter(e => row || !e.closest('table'));
    if (!eds.length) return;
    for (let g = 0; g < 40; g++) {
      const er = el.getBoundingClientRect(), z = er.height / el.offsetHeight || 1, Y = cy => top0 + (cy - er.top) / z;
      const re = p * P + PAGE_H - BOT - npFn(p), nt = (p + 1) * P + TOP;
      if (top0 + el.offsetHeight <= re + 1) return;
      let did = false;
      for (const ed of eds) {
        const r = ed.getBoundingClientRect(); if (!r.height || Y(r.bottom) <= re + 0.5 || Y(r.top) >= nt - 0.5) continue;
        const c = npFlowCut(ed, re, Y); if (!c) continue;
        const sp = document.createElement('span'); sp.className = 'pgfl'; sp.setAttribute('contenteditable', 'false'); sp.style.height = '0px';
        let ref = c.node;
        if (c.node.nodeType === 3 && c.i > 0) ref = c.node.splitText(c.i);
        else { // ต้นรายการ (li) → วางช่องเว้นก่อนทั้งข้อ เลขข้อจะไม่เพี้ยน
          const li = ref.parentElement && ref.parentElement.closest('li'); if (li && ed.contains(li)) { const t = document.createRange(); t.setStart(li, 0); t.setEndBefore(ref); if (!t.toString().replace(/[\s​]/g, '')) ref = li; }
        }
        ref.parentNode.insertBefore(sp, ref);
        const hh = nt - Y(sp.getBoundingClientRect().top);
        if (!(hh > 0 && hh < PAGE_H)) { sp.remove(); continue; }
        sp.style.height = hh.toFixed(1) + 'px'; did = true;
      }
      if (!did) { p++; if (top0 + el.offsetHeight <= p * P + PAGE_H - BOT - npFn(p) + 1) return; continue; }
      p++;
    }
  } catch (e) { console.warn('flow', e); }
}
// ช่องเว้นไม่ถูกบันทึกลงไฟล์ และถูกล้างก่อนจัดหน้าทุกครั้ง
{ const _ch = cleanHTML; cleanHTML = function () { return _ch.apply(this, arguments).replace(/<span class="pgfl"[^>]*><\/span>/g, ''); }; }
{ const _tu = tblUnsplit; tblUnsplit = function () { npFlowClear(); return _tu.apply(this, arguments); }; }
// ลบ/Backspace ชิดช่องเว้น → ลบตัวอักษรถัดไปตามปกติ (ไม่ต้องกดสองครั้ง)
$('#flow').addEventListener('keydown', e => {
  if ((e.key !== 'Backspace' && e.key !== 'Delete') || e.isComposing) return;
  const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return;
  const back = e.key === 'Backspace', r = s.getRangeAt(0), n = r.startContainer, o = r.startOffset;
  let x = null;
  if (n.nodeType === 3) { if (back ? o === 0 : o === n.length) x = back ? n.previousSibling : n.nextSibling; }
  else x = back ? n.childNodes[o - 1] : n.childNodes[o];
  if (!(x && x.nodeType === 1 && x.classList.contains('pgfl'))) return;
  e.preventDefault(); x.remove(); document.execCommand(back ? 'delete' : 'forwardDelete');
}, true);

/* ---------- 3) iPad: บันทึกผ่านแผ่นแชร์ → “บันทึกไปยังไฟล์” ---------- */
const NP_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
(function () {
  if (!NP_IOS || !navigator.share || !navigator.canShare) return;
  const MIME = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', png: 'image/png', json: 'application/json' };
  const _sf = saveFile;
  saveFile = async function (filename, data) {
    let file;
    try { const ext = String(filename).split('.').pop().toLowerCase(), type = MIME[ext] || 'application/octet-stream'; file = new File([data instanceof Blob ? data : new Blob([data], { type })], filename, { type }); if (!navigator.canShare({ files: [file] })) file = null; } catch (e) { file = null; }
    if (!file) return _sf.apply(this, arguments);
    const go = async () => { await navigator.share({ files: [file] }); toast('บันทึก “' + filename + '” แล้ว'); return true; };
    try { return await go(); }
    catch (e) {
      if (e && e.name === 'AbortError') { toast('ยกเลิกการบันทึก'); return false; }
      if (e && e.name === 'NotAllowedError') { // งานที่ใช้เวลานาน (เช่น สร้าง PDF) → แตะอีกครั้งเพื่อเปิดแผ่นแชร์
        const ok = await ask('ไฟล์พร้อมแล้ว', `<p>“${esc(filename)}”</p><p class="hint">แตะ “บันทึก” แล้วเลือก <b>บันทึกไปยังไฟล์</b> เพื่อเลือกโฟลเดอร์ · ถ้าชื่อซ้ำ เลือก “แทนที่” เพื่อบันทึกทับไฟล์เดิม</p>`, 'บันทึก');
        if (!ok) return false;
        try { return await go(); } catch (e2) { if (e2 && e2.name === 'AbortError') return false; return _sf(filename, data); }
      }
      return _sf.apply(this, arguments);
    }
  };
  // ข้อความแนะนำเดิมเรื่อง Safari เขียนทับไฟล์ไม่ได้ → แผ่นแชร์แทนที่ไฟล์เดิมได้แล้ว ไม่ต้องเตือน
  const _t = toast; toast = function (m) { if (/Safari (เขียนทับ|บันทึกทับ)ไฟล์เดิมไม่ได้/.test(String(m || ''))) return; return _t.apply(this, arguments); };
})();

/* ---------- 4) ไฟล์ในเครื่องที่ผูกกับ Drive: ตรวจว่าตรงกับฉบับใน Drive ก่อนบันทึกทับ ---------- */
const npDocKey = d => { const x = Object.assign({}, d); ['cloud', 'lfid', 'lfl'].forEach(k => delete x[k]); x.settings = Object.assign({}, x.settings); delete x.settings.name; return JSON.stringify(x); };
const npHash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + ':' + s.length; };
// คืนค่า: true = ตรงกัน/ตรวจแล้ว · false = ต่างกัน (มี doc.cloud.diff) · null = ยังตรวจไม่ได้
async function npLinkCheck() {
  const c = doc && doc.cloud; if (!c || !c.id || c.rev || c.ok) return true;
  if (typeof CLD === 'undefined' || !CLD.user || !tokOk() || !navigator.onLine) return null;
  const d0 = doc, { meta, data } = await clRead(c.id); if (doc !== d0) return null;
  const rh = npHash(npDocKey(data)); // เทียบกับเนื้อหาไฟล์ตอนเปิด (h0) — เนื้อหาหลังเปิดอาจต่างเล็กน้อยจากการจัดรูปบนจอ
  if ((c.h0 && rh === c.h0) || rh === npHash(npDocKey(doc))) { c.rev = meta.rev; c.ok = 1; delete c.diff; delete c.h0; return true; }
  c.diff = { dev: meta.dev || 'อีกเครื่อง', ts: meta.ts, rev: meta.rev }; return false;
}
const NP_DIFF = 'ฉบับใน Drive ไม่ตรงกับไฟล์นี้ · แตะเพื่อเลือก';
if (typeof clSave === 'function') {
  const _cs = clSave;
  clSave = async function (opts = {}) {
    const c = doc && doc.cloud;
    if (c && c.id && !c.rev && !c.ok && !opts.force) {
      let r = null; try { r = await npLinkCheck(); } catch (e) { if (!e.need) { toast('ตรวจฉบับใน Drive ไม่ได้: ' + (e.message || e)); return false; } }
      if (r === false) {
        clStatus(NP_DIFF, true); if (opts.silent) return false;
        const D = c.diff, ok = await ask('ไฟล์ในเครื่องกับ Drive ไม่ตรงกัน', `<p>งาน “${esc(doc.settings.name || 'เอกสาร')}” ใน Google Drive บันทึกล่าสุดจาก <b>${esc(D.dev)}</b> เมื่อ ${clTime(D.ts)} และเนื้อหาต่างจากไฟล์ในเครื่องที่เปิดอยู่</p><p>กด “ใช้ฉบับนี้” เพื่อบันทึกทับใน Drive (ฉบับเดิมยังกู้คืนได้จาก 🕘 ประวัติการแก้ไข) หรือกดยกเลิก แล้วเปิดฉบับใน Drive จากคลังงาน</p>`, 'ใช้ฉบับนี้');
        if (!ok) return false; c.rev = D.rev; c.ok = 1; delete c.diff;
      }
    }
    return _cs.apply(this, arguments);
  };
}
if (typeof clCheckRemote === 'function') { const _cr = clCheckRemote; clCheckRemote = async function () { const c = doc && doc.cloud; if (c && c.id && !c.rev && !c.ok) { try { if ((await npLinkCheck()) === false) clStatus(NP_DIFF, true); } catch (e) { } return; } return _cr.apply(this, arguments); }; }
// เปิดไฟล์ในเครื่องที่ผูก Drive → ตรวจทันที (ถ้าเข้าสู่ระบบอยู่)
{ const chk = raw => setTimeout(async () => { const c = doc && doc.cloud; if (!c || !c.id || c.rev || c.ok) return; try { if (raw && !c.h0) { const t = await raw; const d = JSON.parse(t); if (d.cloud && d.cloud.id === c.id) c.h0 = npHash(npDocKey(d)); } const r = await npLinkCheck(); if (r === false) clStatus(NP_DIFF, true); else if (r) clStatus(); } catch (e) { } }, 900);
  let rawF = null; document.addEventListener('change', e => { if (e.target && e.target.id === 'fileOpen') rawF = e.target.files && e.target.files[0]; }, true); // อ่านก่อนที่ช่องเลือกไฟล์จะถูกล้าง
  const fo = $('#fileOpen'); if (fo) fo.addEventListener('change', () => { const f = rawF; rawF = null; chk(f ? f.text() : null); });
  if (typeof lfOpenHandle === 'function') { const _lo = lfOpenHandle; window.lfOpenHandle = async function (h) { const r = await _lo.apply(this, arguments); chk(h && h.getFile ? h.getFile().then(f => f.text()) : null); return r; }; }
  const st = $('#clStat'); if (st) st.addEventListener('click', e => { if (doc && doc.cloud && doc.cloud.diff) { e.stopImmediatePropagation(); clSave(); } }, true); }

/* ---------- 5) บุ๊กมาร์ก + ลิงก์สารบัญ ให้ PDF แบบเวกเตอร์ ---------- */
const NP_PDFLIB = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';
function npLoadPdfLib() { if (window.PDFLib) return Promise.resolve(); return new Promise((ok, no) => { const s = document.createElement('script'); s.src = NP_PDFLIB; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('โหลดตัวแก้ไฟล์ PDF ไม่ได้ (ต้องต่ออินเทอร์เน็ตในครั้งแรก)')); }; document.head.appendChild(s); }); }
function npHasMarks() { return outline().length > 0 || !!$('#flow .toc-r[data-go]'); }
async function npPdfMarks(buf) {
  await npLoadPdfLib(); const { PDFDocument, PDFName, PDFNumber, PDFHexString, PDFNull } = PDFLib;
  const pdf = await PDFDocument.load(buf, { updateMetadata: false }), pages = pdf.getPages(), n = pages.length, want = $('#sheets').childElementCount;
  if (n !== want) throw new Error(`ไฟล์ PDF มี ${n} หน้า แต่เอกสารที่เปิดอยู่มี ${want} หน้า · ต้องเป็นไฟล์ที่ส่งออกจากเอกสารนี้ (ฉบับล่าสุด)`);
  const ctx = pdf.context, P = PAGE_H + PAGE_G;
  const pt = pi => { const pg = pages[pi], W = pg.getWidth(), H = pg.getHeight(); return { pg, H, k: W / 794 }; };
  const dest = (pi, y) => { const { pg, H, k } = pt(pi); return ctx.obj([pg.ref, PDFName.of('XYZ'), PDFNull, PDFNumber.of(Math.round(Math.min(H, H - y * k + 6))), PDFNull]); };
  // บุ๊กมาร์ก (หัวบท หัวข้อ หัวข้อย่อย หัวกิจกรรม …) ตามแถบสารบัญด้านซ้าย
  const items = outline().map(x => { const pi = Math.max(0, Math.min(n - 1, Math.floor(x.y / P))); return { title: x.title, lv: x.lv, pi, y: x.y - pi * P, kids: [] }; });
  if (items.length) {
    const root = { kids: [] }, stack = [];
    items.forEach(it => { while (stack.length && stack[stack.length - 1].lv >= it.lv) stack.pop(); (stack.length ? stack[stack.length - 1] : root).kids.push(it); stack.push(it); });
    const oref = ctx.nextRef();
    const build = (node, self) => {
      const refs = node.kids.map(() => ctx.nextRef()); let cnt = 0;
      node.kids.forEach((k, i) => {
        const sub = build(k, refs[i]);
        const d = ctx.obj({ Title: PDFHexString.fromText(k.title), Parent: self, Dest: dest(k.pi, k.y) });
        if (i > 0) d.set(PDFName.of('Prev'), refs[i - 1]); if (i < refs.length - 1) d.set(PDFName.of('Next'), refs[i + 1]);
        if (sub.n) { d.set(PDFName.of('First'), sub.first); d.set(PDFName.of('Last'), sub.last); d.set(PDFName.of('Count'), PDFNumber.of(sub.n)); }
        ctx.assign(refs[i], d); cnt += 1 + sub.n;
      });
      return { first: refs[0], last: refs[refs.length - 1], n: cnt };
    };
    const top = build(root, oref);
    ctx.assign(oref, ctx.obj({ Type: 'Outlines', First: top.first, Last: top.last, Count: PDFNumber.of(top.n) }));
    pdf.catalog.set(PDFName.of('Outlines'), oref); pdf.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
  }
  // ลิงก์ในสารบัญ: คลิกรายการแล้วไปหน้านั้น
  const st = $('#stage'), sr = st.getBoundingClientRect(), z = sr.height / st.offsetHeight || 1; let nl = 0;
  $$('#flow .toc-r[data-go]').forEach(r => {
    const t = $(`.blk[data-id="${r.dataset.go}"]`); if (!t) return;
    const rc = r.getBoundingClientRect(), x = (rc.left - sr.left) / z, y = (rc.top - sr.top) / z, w = rc.width / z, h = rc.height / z, pi = Math.floor(y / P); if (pi < 0 || pi >= n) return;
    const tp = Math.max(0, Math.min(n - 1, Math.floor(t.offsetTop / P))), { pg, H, k } = pt(pi), yy = y - pi * P;
    const a = ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x * k, H - (yy + h) * k, (x + w) * k, H - yy * k], Border: [0, 0, 0], Dest: dest(tp, t.offsetTop - tp * P) }));
    let an = pg.node.lookup(PDFName.of('Annots')); if (!an) { an = ctx.obj([]); pg.node.set(PDFName.of('Annots'), an); } an.push(a); nl++;
  });
  return { bytes: await pdf.save(), marks: items.length, links: nl };
}
// บันทึกไฟล์ใหม่: Chrome ให้เลือกที่เก็บ (ตั้งชื่อเดิมเพื่อแทนที่ได้) · iPad ผ่านแผ่นแชร์ · อื่น ๆ ดาวน์โหลด
async function npSaveAs(name, blob) {
  if (!window.showSaveFilePicker) return saveFile(name, blob);
  const pick = async () => { const h = await showSaveFilePicker({ suggestedName: name, types: [{ description: 'ไฟล์ PDF', accept: { 'application/pdf': ['.pdf'] } }] }); const w = await h.createWritable(); await w.write(blob); await w.close(); toast('บันทึก “' + h.name + '” แล้ว'); return true; };
  try { return await pick(); }
  catch (e) {
    if (e && e.name === 'AbortError') return false;
    if (e && /Security|NotAllowed/.test(e.name)) { if (!(await ask('ไฟล์ PDF พร้อมแล้ว', `<p>“${esc(name)}” มีบุ๊กมาร์กแล้ว กด “บันทึก” เพื่อเลือกที่เก็บ (เลือกไฟล์เดิมเพื่อแทนที่ได้)</p>`, 'บันทึก'))) return false; try { return await pick(); } catch (e2) { if (e2 && e2.name === 'AbortError') return false; } }
    return saveFile(name, blob);
  }
}
function npPdfMarkPick() {
  if (!npHasMarks()) { toast('เอกสารนี้ยังไม่มีหัวข้อหรือสารบัญ จึงไม่มีบุ๊กมาร์กให้ใส่'); return; }
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf'; inp.style.display = 'none'; document.body.appendChild(inp);
  inp.onchange = async () => {
    const f = inp.files[0]; inp.remove(); if (!f) return;
    let out; busy(true, 'กำลังใส่บุ๊กมาร์กให้ไฟล์ PDF…');
    try { if (typeof paginate === 'function') paginate(); out = await npPdfMarks(await f.arrayBuffer()); }
    catch (e) { busy(false); toast('ใส่บุ๊กมาร์กไม่สำเร็จ: ' + (e.message || e), 6000); return; }
    busy(false);
    const ok = await npSaveAs(f.name, new Blob([out.bytes], { type: 'application/pdf' }));
    if (ok) setTimeout(() => toast(`ใส่บุ๊กมาร์ก ${out.marks} รายการ${out.links ? ` และลิงก์สารบัญ ${out.links} รายการ` : ''} แล้ว`, 4000), 600);
  };
  inp.click();
}
window.npPdfMarkPick = npPdfMarkPick;
// เมนู “ส่งออก PDF” → เพิ่มรายการ
(function () {
  const bp = $('#bPdf'); if (!bp) return; const _oc = bp.onclick;
  bp.onclick = function () {
    const r = _oc && _oc.apply(this, arguments); const m = $('#pdfMenu'); if (!m) return r;
    const b = document.createElement('button'); b.dataset.k = 'mk'; b.innerHTML = '<b>📑 ใส่บุ๊กมาร์กให้ไฟล์ PDF…</b><small>เลือกไฟล์ PDF เวกเตอร์ที่บันทึกจากเอกสารนี้ → ได้บุ๊กมาร์กหัวข้อและลิงก์สารบัญ</small>';
    b.addEventListener('click', ev => { ev.stopPropagation(); m.remove(); npPdfMarkPick(); });
    const hr = m.querySelector('hr'); if (hr) m.insertBefore(b, hr); else m.appendChild(b); return r;
  };
})();
// หลังปิดหน้าต่างพิมพ์ (PDF เวกเตอร์) → ชวนใส่บุ๊กมาร์ก
(function () {
  if (typeof exportPrintPDF !== 'function') return; const _ep = exportPrintPDF;
  const chip = () => {
    if (!npHasMarks() || (window.NP_PAGES && NP_PAGES.length)) return; $$('#npMkChip').forEach(x => x.remove());
    const c = document.createElement('div'); c.id = 'npMkChip'; c.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;background:#fff;border:1px solid var(--ui-line);border-radius:12px;box-shadow:0 6px 24px #0002;padding:8px 10px 8px 14px;display:flex;gap:8px;align-items:center;font-size:16px;max-width:92vw';
    c.innerHTML = '<span>บันทึก PDF แล้ว? ใส่บุ๊กมาร์กและลิงก์สารบัญได้</span><button class="tb primary" data-a="go">📑 ใส่บุ๊กมาร์ก</button><button class="tb" data-a="x" title="ปิด">✕</button>';
    c.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; c.remove(); if (a.dataset.a === 'go') npPdfMarkPick(); };
    document.body.appendChild(c); setTimeout(() => c.remove(), 40000);
  };
  exportPrintPDF = async function () { const r = await _ep.apply(this, arguments); const wait = () => { if ($('#npPrint')) return setTimeout(wait, 700); setTimeout(chip, 400); }; setTimeout(wait, 1500); return r; };
  if (typeof scAdd === 'function') { /* ⌘P เรียก exportPrintPDF ผ่านชื่อเดิม → ได้ตัวใหม่อยู่แล้ว */ }
})();
