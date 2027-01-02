'use strict';
/* ===================== โหมดโพสต์เพจ (25 ธ.ค. 2569) =====================
   doc.settings.post = { r: 'a4' | '45' | '11', ws: ระยะวรรค (em), ls: ระยะตัวอักษร (em) } → หน้ากระดาษเป็นสัดส่วนโพสต์เฟซบุ๊ก 1 หน้า = 1 โพสต์
   post.bk = true → แบบเฉลยแบบฝึกทักษะ: มีหัว–ท้ายกระดาษ ใช้บล็อกปกติ (หัวข้อ ป้ายข้อ คำถาม วิธีทำ ตอบ) 1 ข้อมีได้หลายหน้า เลขหน้านับในข้อ (1/2)
   เอกสารที่ไม่มี settings.post ไม่ได้รับผลใด ๆ (PAGE_H = 1123 เหมือนเดิม)
   บล็อก: posthead = หัวโพสต์ (วิชา บท หัวข้อย่อย โลโก้) เริ่มหน้าใหม่เสมอ · postq = เลขข้อ + โจทย์ · postans = ตอบ
   ส่งออก PNG: ทุกรูปรวมในโฟลเดอร์เดียว (เลือกแยกข้อละโฟลเดอร์ได้) · Safari/iPad ได้ไฟล์ zip */
(function () {
  const RT = { a4: [1080, 1080 * 1123 / 794, 'โพสต์ A4'], '45': [1080, 1350, 'โพสต์แนวตั้ง 4:5'], '11': [1080, 1080, 'โพสต์จัตุรัส 1:1'] };
  const post = () => (doc && doc.settings && doc.settings.post) || null, rt = () => RT[(post() || {}).r] || RT['45'];
  const st = document.createElement('style');
  st.textContent = `
body.post .sheet{height:var(--postH)}body.post:not(.post-bk) .sheet>*{display:none!important}
body.post-lg .sheet .hw{top:30px;font-size:18px}body.post-lg .sheet .logo{top:12px;height:50px}body.post-lg .sheet .hline{top:70px}body.post-lg .sheet .hwl,body.post-lg .sheet .fwl,body.post-lg .sheet .hline{left:var(--pgL)}body.post-lg .sheet .hwr,body.post-lg .sheet .fwr,body.post-lg .sheet .hline{right:var(--pgL)}
body.post-lg .sheet .fw{bottom:22px;font-size:16px}body.post-lg .sheet .pn{font-size:16px}
:root body.post-a4 #flow .b-section{padding-top:9px;padding-bottom:4px}body.post .cv{background:#fff}body.post .cv-top::after{content:none}body.post .cv-badge{border-color:var(--gold)}body.post .cv-c{border-color:var(--gold);color:var(--dark)}body.post .cv-bot{border-top:6px solid var(--gold)}body.post .cv-curr{color:#44506a}body.post .cv:has(.cv-subj:empty):has(.cv-curr:empty) .cv-circles{top:642px}body.post #flow .b-table table.tx tr td.rs-L{background:var(--bar)}body.post-bk #flow .blk[data-t=question]+.blk[data-t=solution],body.post-bk #flow .blk[data-t=choices]+.blk[data-t=solution]{padding-top:18px}body.post-bk #flow .b-choices,body.post-bk #flow .b-choices .ch{align-items:baseline}body.post-bk #flow .blk[data-t=subsection]+.blk[data-t=question]{padding-top:6px}:root body.post-bk #flow .blk[data-t=problem] .b-problem{display:block;width:max-content;border:0;margin:8px 0 5px;padding:4px 14px 0;font-size:1.14em;line-height:1.6;font-weight:700;color:var(--dark);background:var(--bar);border-left:4px solid var(--gold);border-radius:3px}body.post-bk #flow .b-solution .st{margin-top:6px}body.post-bk #flow .b-solution blockquote{margin:0 0 0 30px!important;padding:4px 0 2px;border:0}:root body.post-lg #flow .b-section{font-size:1.2em;padding:7px 14px 3px;margin:4px 0 6px;border-radius:6px}:root body.post-lg #flow .b-subsection{font-size:1.12em;margin:4px 0 4px;padding-bottom:1px}
body.post-bk #flow .blk[data-t=figure]+.blk[data-t=solution] .lab{display:none}body.post-bk #flow .blk[data-t=figure]+.blk[data-t=solution] .b-solution{margin-top:0}body.post-bk #flow .figcap{margin:0 0 4px}
body.post #flow{word-spacing:var(--postWs,.06em);letter-spacing:var(--postLs,.01em);line-break:strict}body.post #flow .katex,body.post #flow svg{word-spacing:0;letter-spacing:0}
body.post:not(.post-a4) #flow{font-size:var(--pgFs)!important;line-height:var(--pgLh)!important}body.post:not(.post-bk) #flow{color:#1f3864}body.post .b-para{margin:0;padding:3px 0}body.post:not(.post-a4) #flow .mx:has(.mfrac){padding:.38em 1px .3em}body.post .b-para>div{padding:1px 0}body.post .blk.po-fl{float:left;width:var(--fw);margin-right:16px}body.post .blk.po-fr{float:right;width:var(--fw);margin-left:16px}body.post .blk.po-fr+.blk,body.post .blk.po-fl+.blk{display:block;padding:.2px 0}body.post .blk.po-fl+.blk.po-fr+.blk{clear:both}body.post .blk[data-t=section],body.post .blk[data-t=posthead]{clear:both}body.post .blk.po-fr .figcap:empty,body.post .blk.po-fl .figcap:empty{height:0;margin:0;padding:0;position:absolute;left:0;right:0}body.post .blk.po-fr .b-figure,body.post .blk.po-fl .b-figure{margin:4px 0}
body.post .b-para blockquote{margin:0 0 0 34px!important;padding:0;border:0}
.b-posthead{background:var(--dark);color:#fff;margin:calc(-1*var(--pgT)) calc(-1*var(--pgL)) 12px;width:794px;box-sizing:border-box;padding:15px 48px 13px;border-bottom:5px solid var(--gold);display:flex;align-items:center;gap:18px;line-height:1.5}
.b-posthead .po-pt{flex:1;min-width:0}.b-posthead .po-p1{display:flex;justify-content:space-between;gap:16px;font-size:21px}
.b-posthead .po-p2{font-size:25px;font-weight:700}.b-posthead .po-p3{font-size:24px;color:#f0cf7a}.b-posthead img{width:86px;height:86px;flex:none;margin-right:-14px}
.b-posthead [contenteditable]:empty::before{color:#c9d3ea}
.b-postq{display:grid;grid-template-columns:auto 1fr;gap:0 14px;align-items:baseline;color:#111;border-bottom:1.5px solid var(--gold);padding:0 0 9px;margin:0 0 8px}.b-postq .po-qn{font-weight:700}
.b-postans{display:flex;gap:14px;align-items:center;color:color-mix(in srgb,var(--gold) 78%,#000);font-size:1.18em;margin-top:6px}.b-postans .po-an{font-weight:700}.b-postans .po-ab{flex:1}
#dPost .ir{display:flex;gap:10px;align-items:center;margin:8px 0}#dPost label{cursor:pointer}`;
  document.head.appendChild(st);

  /* ---------- ขนาดหน้า ---------- */
  const _pg = pageGeom;
  pageGeom = function (s) {
    const p = s && s.post, r = document.documentElement.style; PAGE_H = p ? Math.round(794 * (RT[p.r] || RT['45'])[1] / 1080) : 1123;
    document.body.classList.toggle('post', !!p); document.body.classList.toggle('post-bk', !!(p && p.bk)); document.body.classList.toggle('post-a4', !!(p && p.r === 'a4')); document.body.classList.toggle('post-lg', !!(p && p.bk && p.r !== 'a4')); if (p) { r.setProperty('--postH', PAGE_H + 'px'); r.setProperty('--postWs', (p.ws ?? .06) + 'em'); r.setProperty('--postLs', (p.ls ?? .01) + 'em'); } else { r.removeProperty('--postH'); r.removeProperty('--postWs'); r.removeProperty('--postLs'); }
    return _pg.apply(this, arguments);
  };

  // แบบเล่ม: เลขหน้านับภายในข้อ เช่น หน้า 1/2
  const _ds = drawSheets;
  drawSheets = function () { const r = _ds.apply(this, arguments); if (post() && post().bk) { const I = pagesInfo(); $$('#sheets .pn').forEach(e => { const i = [...$('#sheets').children].indexOf(e.closest('.sheet')), p = I[i], t = p && p.m > 1 ? `หน้า ${p.k}/${p.m}` : ''; if (e.textContent !== t) e.textContent = t; }); } return r; };

  /* ---------- บล็อก ---------- */
  Object.assign(TYPES, { posthead: 'หัวโพสต์ (บท หัวข้อย่อย โลโก้)', postq: 'โจทย์ในโพสต์', postans: 'คำตอบในโพสต์' });
  try { HEADINGS.add('posthead'); OUT_LV.posthead = 2; } catch (e) { }
  const _nb = extNewBlock;
  extNewBlock = function (b) { _nb(b);
    if (b.t === 'posthead') { const l = doc.blocks.filter(x => x.t === 'posthead').pop() || {}; Object.assign(b, { ex: l.ex || 'ชื่อชุดข้อสอบ', br: l.br || 'Earth &amp; Newton Education', html: 'บท ...', sub: 'หัวข้อย่อย ...', npg: true }); }
    if (b.t === 'postq') Object.assign(b, { num: 'ข้อ ' + (doc.blocks.filter(x => x.t === 'postq').length + 1), html: '' });
    if (b.t === 'postans') b.html = ''; };
  const _bh = extBlockHTML;
  extBlockHTML = function (b) { const r = _bh(b); if (r) return r; const E = (f, ph, c) => `<div class="${c}" contenteditable="true" data-f="${f}" data-ph="${ph}"></div>`;
    if (b.t === 'posthead') return `<div class="b-posthead"><div class="po-pt"><div class="po-p1">${E('ex', 'ชื่อชุดข้อสอบ', 'po-pe')}${E('br', 'ชื่อเพจ', 'po-pb')}</div>${E('html', 'บท ...', 'po-p2')}${E('sub', 'หัวข้อย่อย ...', 'po-p3')}</div><img src="${LOGOS.round}" alt=""></div>`;
    if (b.t === 'postq') return `<div class="b-postq">${E('num', 'ข้อ 1', 'po-qn')}${E('html', 'พิมพ์โจทย์...', 'po-qt')}</div>`;
    if (b.t === 'postans') return `<div class="b-postans"><span class="po-an">ตอบ</span>${E('html', 'พิมพ์คำตอบ...', 'po-ab')}</div>`;
    return ''; };

  // รูปวาดในโพสต์: วางชิดขวา/ซ้าย ข้อความอยู่ข้างรูป (wrap = r|l, fw = กว้าง %)
  const _fb = fillBlock;
  fillBlock = function (el, b) { _fb(el, b); if (b.t !== 'figure') return; const on = !!post() && (b.wrap === 'r' || b.wrap === 'l'); el.classList.toggle('po-fr', on && b.wrap === 'r'); el.classList.toggle('po-fl', on && b.wrap === 'l'); if (on) el.style.setProperty('--fw', (b.fw || 40) + '%'); };
  const _ei = extInspector;
  extInspector = function (b) { let h = _ei(b); if (b.t === 'figure' && post()) h += `<div class="ir"><label>ตำแหน่งในโพสต์</label><select data-bt="wrap">${[['', 'กลาง'], ['r', 'ชิดขวา'], ['l', 'ชิดซ้าย']].map(([k, v]) => `<option value="${k}"${(b.wrap || '') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></div>` + (b.wrap ? `<div class="ir"><label>ความกว้าง (%)</label><input type="number" min="15" max="80" data-bn="fw" value="${b.fw || 40}"></div>` : ''); return h; };

  /* ---------- ตั้งค่า ---------- */
  const _os = openSettings;
  openSettings = function () {
    const r = _os.apply(this, arguments), box = $('#sThemes'); if (!box) return r; let w = $('#sPost');
    if (!w) { w = document.createElement('div'); w.id = 'sPost'; w.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px'; w.innerHTML = `<label>ขนาดหน้า</label><select><option value="">A4 (ปกติ)</option>${Object.keys(RT).map(k => `<option value="${k}">${RT[k][2]}</option>`).join('')}</select><span class="pw"><label>ระยะวรรค</label> <input type="range" data-k="ws" min="0" max="0.4" step="0.02" style="width:110px;vertical-align:middle"> <label>ระยะตัวอักษร</label> <input type="range" data-k="ls" min="0" max="0.06" step="0.005" style="width:110px;vertical-align:middle"></span>`; box.parentNode.insertBefore(w, box.nextSibling);
      $('select', w).onchange = e => { const v = e.target.value; if (v) doc.settings.post = Object.assign({ ws: .06, ls: .01 }, doc.settings.post, { r: v }); else delete doc.settings.post; $('.pw', w).style.display = v ? '' : 'none'; applySettings(); renderAll(); changed(true); };
      $$('input', w).forEach(i => i.oninput = () => { if (!doc.settings.post) return; doc.settings.post[i.dataset.k] = +i.value; applySettings(); changed(true); }); }
    $('select', w).value = post() ? post().r || '45' : ''; $$('input', w).forEach(i => { i.value = (post() || {})[i.dataset.k] ?? { ws: .06, ls: .01 }[i.dataset.k]; }); $('.pw', w).style.display = post() ? '' : 'none'; return r;
  };

  /* ---------- ส่งออก PNG ---------- */
  const plain = h => { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, ' '); $$('.mx', d).forEach(m => m.replaceWith(m.dataset.tex || '')); return d.textContent.replace(/\s+/g, ' ').trim(); };
  const safe = t => String(t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '').slice(0, 80) || 'โพสต์';
  // ชื่อของแต่ละหน้า: เลขข้อ (เติมศูนย์ให้เรียงถูก) + หัวข้อย่อย
  function pagesInfo() {
    const bk = !!(post() || {}).bk;
    const n = $('#sheets').childElementCount, P = PAGE_H + PAGE_G, I = Array.from({ length: n }, () => ({ num: '', sub: '', ch: '', head: false }));
    $$('#flow > .blk').forEach(el => { const b = byId(el.dataset.id), p = I[Math.floor(el.offsetTop / P)]; if (!b || !p) return; if (b.t === 'cover') { p.head = true; p.num = '00 หน้าปก'; } if (b.t === 'posthead') { p.head = true; p.sub = plain(b.sub).replace(/^หัวข้อย่อย\s*/, ''); p.ch = plain(b.html); } if (bk && !p.num && (b.t === 'problem' || (b.t === 'section' && /^ข้อ\s*\d/.test(plain(b.html))))) { const t = b.t === 'section' ? plain(b.html).match(/^ข้อ\s*\d+/)[0] : plain(b.html); if (/ต่อ\)?$/.test(t)) return; p.head = true; p.num = t.replace(/\d+/, d => d.padStart(2, '0')); } if (bk && b.t === 'subsection' && !p.sub) p.sub = plain(b.html).replace(/^หัวข้อ(ย่อย)?\s*/, '');
      if (b.t === 'postq' && !p.num) p.num = plain(b.num).replace(/\d+/, d => d.padStart(2, '0')); });
    let last = null, c = 1; const used = {}; I.forEach((p, i) => { if (!p.head && last) { c++; p.cont = c; p.base = last.base; p.file = last.base + ' (' + c + ')'; p.dir = last.dir; } else { c = 1; let b = safe(p.num || 'หน้า ' + String(i + 1).padStart(2, '0')); if (used[b]) b += ' - ' + (++used[b]); else used[b] = 1; p.base = p.file = b; p.dir = safe(b + (p.sub ? ' ' + p.sub : '')); last = p; } }); if (bk) { let a = 0; for (let i = 1; i <= I.length; i++) if (i === I.length || !I[i].cont) { const m = i - a; for (let j = a; j < i; j++) { I[j].k = j - a + 1; I[j].m = m; if (m > 1) I[j].file = I[a].base + ' (' + (j - a + 1) + ')'; } a = i; } } return I;
  }
  const flat = p => p.dir + p.file.slice(p.base.length);   // รวมโฟลเดอร์เดียว: ชื่อไฟล์มีหัวข้อย่อยด้วย
  async function pngs(L, each, wpx) {   // wpx = กว้างกี่พิกเซล (เอกสารทั่วไป) · โหมดโพสต์ใช้ 2160 เสมอ
    const zw = $('#zoomwrap'), oz = zw.style.zoom; zw.style.zoom = 1; document.body.classList.add('exporting'); $$('.blk.sel').forEach(x => x.classList.remove('sel')); if (document.activeElement) document.activeElement.blur();
    try { paginate(); await document.fonts.ready; const [w, h] = post() ? rt() : [wpx || 2480, (wpx || 2480) * PAGE_H / 794], k = post() ? 2 : 1, R = await pageRenderer(w * k / 794);
      for (let j = 0; j < L.length; j++) { busy(true, `กำลังสร้างรูป ${j + 1}/${L.length}`); const cv = await R(L[j]), o = document.createElement('canvas'); o.width = w * k; o.height = Math.round(h * k); const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height); g.drawImage(cv, 0, 0, o.width, Math.round(PAGE_H * w * k / 794)); await each(L[j], await new Promise(r => o.toBlob(r, 'image/png'))); cv.width = o.width = 0; await npYield(); }
    } finally { document.body.classList.remove('exporting'); zw.style.zoom = oz; busy(false); }
  }
  async function run(L, sub, wpx) {
    const nd = String($('#sheets').childElementCount).length, I = post() ? pagesInfo() : Array.from({ length: $('#sheets').childElementCount }, (_, i) => { const f = 'หน้า ' + String(i + 1).padStart(Math.max(2, nd), '0'); return { base: f, file: f, dir: f }; }), root = safe(doc.settings.name || 'โพสต์'); let put, end = async () => { }, where;
    if (window.showDirectoryPicker) {
      let d; try { d = await showDirectoryPicker({ id: 'np-post', mode: 'readwrite' }); } catch (e) { if (e && e.name === 'AbortError') return; throw e; }
      const base = d.name === root ? d : await d.getDirectoryHandle(root, { create: true }); where = (d === base ? '' : d.name + ' › ') + root;
      put = async (p, b) => { const t = sub ? await base.getDirectoryHandle(p.dir, { create: true }) : base, f = await t.getFileHandle((sub ? p.file : flat(p)) + '.png', { create: true }), w = await f.createWritable(); await w.write(b); await w.close(); };
    } else if (L.length === 1) put = async (p, b) => { await saveFile((post() ? '' : root + ' ') + p.file + '.png', b); };
    else { if (!window.JSZip) { toast('ยังโหลดตัวรวมไฟล์ไม่เสร็จ ลองใหม่อีกครั้ง'); return; } const z = new JSZip(); put = async (p, b) => { z.file(root + '/' + (sub ? p.dir + '/' + p.file : flat(p)) + '.png', b); }; end = async () => { await saveFile(root + '.zip', await z.generateAsync({ type: 'blob' })); }; }
    try { await pngs(L, (i, b) => put(I[i], b), wpx); await end(); if (where) toast(`บันทึก ${L.length} รูป ใน “${where}” แล้ว`, 5000); } catch (e) { console.error(e); toast('ส่งออกรูปไม่สำเร็จ: ' + e.message, 5000); }
  }
  window.openPostExport = function () {
    $$('#dPost').forEach(x => x.remove()); paginate(); const I = pagesInfo(), n = I.length, bk = !!post().bk, bad = I.filter(p => bk ? p.k > 2 : p.cont).map(p => p.base), d = document.createElement('div'); d.className = 'dlg-back open'; d.id = 'dPost';
    d.innerHTML = `<div class="dlg" style="width:480px"><h3 style="margin:0 0 8px">ส่งออกรูปโพสต์ (PNG)</h3><div class="ir"><label>โพสต์</label><select id="poW" style="flex:1"><option value="all">ทั้งหมด ${n} รูป</option>${I.map((p, i) => `<option value="${i}">${esc(p.dir)}${p.m > 1 ? ' (' + p.k + '/' + p.m + ')' : p.cont ? ' (' + p.cont + ')' : ''}</option>`).join('')}</select></div>
<div class="ir"><label><input type="checkbox" id="poS"> แยกโฟลเดอร์ย่อยข้อละโฟลเดอร์</label></div>${bad.length ? `<div style="color:#b03a2e">${bk ? 'เกิน 2 หน้า' : 'เนื้อหาล้นไปหน้าถัดไป'}: ${esc([...new Set(bad)].join(', '))}</div>` : ''}<p class="hint">${window.showDirectoryPicker ? 'กดส่งออก แล้วเลือกโฟลเดอร์สำหรับลงโพสต์' : 'ได้ไฟล์ zip รวมทุกรูป'}</p>
<div style="display:flex;gap:8px;justify-content:flex-end"><button class="tb" data-p="x">ยกเลิก</button><button class="tb primary" data-p="go">ส่งออก</button></div></div>`;
    document.body.appendChild(d); d.onclick = e => { const b = e.target.closest('[data-p]'); if (e.target === d || (b && b.dataset.p === 'x')) { d.remove(); return; } if (b) { const v = $('#poW', d).value, s = $('#poS', d).checked; d.remove(); run(v === 'all' ? I.map((p, i) => i) : [+v], s); } };
  };
  window.NP_POST = { pagesInfo, pngs, run };
  // ส่งออก PNG ของเอกสารทั่วไป: ทุกหน้า / หน้านี้ / ช่วงหน้า
  window.openPngExport = function () {
    if (post()) return openPostExport(); $$('#dPng').forEach(x => x.remove()); paginate(); const n = $('#sheets').childElementCount, cur = () => { const m = $('#scroller').getBoundingClientRect(), y = m.top + m.height / 3; let k = 0; [...$('#sheets').children].forEach((e, i) => { if (e.getBoundingClientRect().top <= y) k = i; }); return k + 1; };
    const d = document.createElement('div'); d.className = 'dlg-back open'; d.id = 'dPng';
    d.innerHTML = `<div class="dlg" style="width:460px"><h3 style="margin:0 0 8px">ส่งออกรูป (PNG)</h3><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0"><label for="pnR">หน้า</label><input id="pnR" type="text" value="1-${n}" style="width:130px;font:inherit;padding:3px 8px;border:1px solid var(--ui-line);border-radius:7px"><button class="tb" data-p="all">ทั้งหมด ${n} หน้า</button><button class="tb" data-p="cur">หน้านี้</button></div>
<div style="display:flex;gap:8px;align-items:center;margin:8px 0"><label for="pnQ">ความคมชัด</label><select id="pnQ" style="flex:1;font:inherit;padding:3px 6px;border:1px solid var(--ui-line);border-radius:7px"><option value="2480">สูง เหมาะกับพิมพ์และโพสต์ (300 จุดต่อนิ้ว)</option><option value="1240">ปกติ ไฟล์เล็ก ส่งในแชต (150 จุดต่อนิ้ว)</option></select></div>
<p class="hint">${window.showDirectoryPicker ? 'กดส่งออก แล้วเลือกโฟลเดอร์ที่จะเก็บรูป' : 'หน้าเดียวได้ไฟล์ PNG · หลายหน้าได้ไฟล์ zip'}</p><div id="pnE" aria-live="polite" style="color:#b03a2e;min-height:1.3em"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="tb" data-p="x">ยกเลิก</button><button class="tb primary" data-p="go">ส่งออก</button></div></div>`;
    document.body.appendChild(d); const R = $('#pnR', d), go = () => { const L = new Set(); let bad = !R.value.trim(); R.value.split(/[,\s]+/).filter(Boolean).forEach(t => { const m = /^(\d+)(?:[-–](\d+))?$/.exec(t); if (!m) { bad = true; return; } for (let i = +m[1]; i <= Math.min(n, +(m[2] || m[1])); i++) if (i >= 1) L.add(i - 1); }); if (bad || !L.size) { $('#pnE', d).textContent = bad ? 'พิมพ์เลขหน้า เช่น 1-3, 5' : `ไม่มีหน้าในช่วงนี้ (มี ${n} หน้า)`; return; } const w = +$('#pnQ', d).value; d.remove(); return run([...L].sort((a, b) => a - b), false, w); };
    R.oninput = () => { $('#pnE', d).textContent = ''; }; R.onkeydown = e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') d.remove(); }; d.onclick = e => { const b = e.target.closest('[data-p]'); if (e.target === d) return d.remove(); if (!b) return; const p = b.dataset.p; if (p === 'all') R.value = `1-${n}`; else if (p === 'cur') R.value = String(cur()); else if (p === 'x') d.remove(); else go(); };
  };
  if (typeof uiMenu === 'function') { const _um = uiMenu; uiMenu = function (a, items) { if (a && a.id === 'bExp' && Array.isArray(items) && !items.some(x => /PNG/.test(x && x[0]))) { const i = items.findIndex(x => /Word/.test(x && x[0])); if (i >= 0) { items = items.slice(); items.splice(i, 0, ['รูป (PNG)…', () => openPngExport()]); } } return _um.call(this, a, items); }; }
  // เมนูส่งออก: เอกสารโพสต์ → PNG เป็นหลัก
  function hook() { const bx = $('#bExp'); if (bx && !bx.dataset.post) { bx.dataset.post = 1; const _c = bx.onclick; bx.onclick = function (e) { if (post()) return uiMenu(bx, [['รูปโพสต์ (PNG) ลงโฟลเดอร์…', () => openPostExport()], ['PDF', () => exportPrintPDF()]]); return _c.call(this, e); }; }
    const bp = $('#bPdf'); if (bp && !bp.dataset.post) { bp.dataset.post = 1; const _p = bp.onclick; bp.onclick = function (e) { if (post()) return openPostExport(); return _p.call(this, e); }; } }
  setTimeout(hook, 2600);
  // PDF ของโพสต์: กระดาษเท่าสัดส่วนโพสต์
  const _ep = exportPrintPDF; exportPrintPDF = async function () { $$('#postPrint').forEach(x => x.remove()); if (post()) { const mm = Math.round(210 * rt()[1] / 1080 * 10) / 10, s = document.createElement('style'); s.id = 'postPrint'; s.textContent = `@media print{@page{size:210mm ${mm}mm;margin:0}#npPrint .npp{height:${mm - .2}mm!important}}`; document.head.appendChild(s); } return _ep.apply(this, arguments); };

  /* ---------- แม่แบบและเมนูแทรก ---------- */
  const NAME = 'โพสต์เฉลยข้อสอบ (Facebook)', P = h => newBlock('para', { html: h });
  const BK = n => [newBlock('section', { html: 'ข้อ ' + n + '&emsp;บท ...', npg: n > 1 }), newBlock('subsection', { html: '...' }), newBlock('problem', { html: 'ข้อ ' + n }), newBlock('question', { html: '' }), newBlock('solution', { html: '<b>แนวคิด</b> ...<div class="st"><b>ขั้นตอนที่ 1</b> ...</div><div class="st"><b>สรุป</b> ...</div>' }), newBlock('answer', { html: '' })];
  DOC_TEMPLATES.push([NAME, 'แบบเฉลยแบบฝึกทักษะ · 1 ข้อมีได้หลายหน้า · ส่งออก PNG ลงโฟลเดอร์', () => ({ settings: { name: 'โพสต์เฉลย', hl: 'เฉลย ...', hr: 'ปี ...', au: '', ft: 'Earth & Newton Education', size: 'book', theme: 'navy', tpl: 'post', wbh: true, wbo: true, post: { r: 'a4', bk: true, ws: 0, ls: 0 } }, blocks: BK(1) })]);
  if (typeof TPL_META === 'object') TPL_META[NAME] = ['pr', 'แบบเฉลยแบบฝึกทักษะ ขนาด A4 ไม่เกิน 2 หน้าต่อข้อ · แนวคิด ขั้นตอน สรุป ตอบ · ส่งออก PNG', 'banner'];
  if (typeof npInsertMenuGroup === 'function') { const _g = npInsertMenuGroup; window.npInsertMenuGroup = () => _g() + (post() ? '<div class="g"><div class="hd">โพสต์เพจ</div><button data-ins="posthead">โพสต์ใหม่ (หัวโพสต์)</button><button data-ins="postq">โจทย์</button><button data-ins="postans">คำตอบ</button></div>' : ''); }
})();
