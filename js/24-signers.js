'use strict';
/* ===================== ผู้ลงนามเลือกได้ในหน้าต่างแม่แบบ · รายชื่อผู้ลงนามเพิ่มเติม · เลขไทย/อารบิก (29 พ.ย. 2569) =====================
   · แม่แบบที่มีผู้ลงนาม: บันทึกข้อความ 4 ชนิด · ปกแผน + บันทึกขออนุญาตใช้แผน · ใบปะหน้าข้อสอบ · กำหนดการจัดการเรียนรู้ · ใบลา · แผนการจัดการเรียนรู้
   · เลือก/เพิ่ม/ลบ/เรียงผู้ลงนาม ตัวเลือก ☐ ลงนามแทน วันที่ · จำเป็นค่าเริ่มต้นของแต่ละแม่แบบได้ (เก็บใน FP.tplSg · ซิงก์ Drive ไปกับข้อมูลแบบฟอร์ม)
   · รายชื่อบุคคลเพิ่มเติมใน “ตั้งค่าข้อมูลแบบฟอร์ม” (FP.people)
   · ตัวเลขในเอกสาร: เลขไทยทั้งหมด / เลขอารบิกทั้งหมด ตอนสร้างจากแม่แบบ + ปุ่มแปลงทั้งเอกสารในแผงตั้งค่าหน้า (ไม่แตะสูตร LaTeX สูตรตาราง และค่ารูป) */
(function () {
  const s = document.createElement('style');
  s.textContent = `.sgp{grid-column:1/-1;border:1px solid var(--ui-line);border-radius:10px;padding:8px 10px;background:#f7f9fc}
.sgp .sgh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:14px}.sgp .sgh b{color:var(--ui-accent);margin-right:auto;font-size:16px}
.sgp select,.sgp input[type=text]{font:inherit;font-size:15px;padding:3px 6px;border:1px solid var(--ui-line);border-radius:6px;min-width:0;background:#fff}
.sgr{border:1px solid var(--ui-line);border-radius:8px;background:#fff;padding:6px;margin:0 0 6px;display:grid;grid-template-columns:1.2fr 1.3fr 1.5fr auto;gap:5px;align-items:center}
.sgr .sgb{display:flex;gap:3px}.sgr .sgb button{width:28px;height:28px;border:1px solid var(--ui-line);background:#fff;border-radius:6px;cursor:pointer;font-size:14px;padding:0}
.sgr .sg2{grid-column:1/-1;display:grid;grid-template-columns:1.6fr 1.3fr auto 1fr 1.3fr;gap:5px;align-items:center}
.sgr label{font-size:14px;white-space:nowrap;display:flex;gap:3px;align-items:center}
.sgp.m-sign .sg-t,.sgp.m-sign .sg-ck{display:none}.sgp.m-lp .sg-ck{display:none}
.sgp .sgf{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px;margin-top:2px}.sgp .sgf .tb{font-size:14px;padding:3px 10px}
.sgp .sgf label{display:flex;gap:4px;align-items:center}.sgp .sgempty{color:var(--ui-mute);font-size:14px;padding:2px 2px 8px}
#fpBody .fpx{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;margin:0 0 6px}#fpBody .fpx button,#fpBody .fpk button{border:1px solid var(--ui-line);background:#fff;border-radius:7px;cursor:pointer;padding:0 10px}
#fpBody .fpk{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:15px;padding:3px 0;border-bottom:1px dashed var(--ui-line)}`;
  document.head.appendChild(s);
})();

/* ---------- ตัวเลข ไทย ↔ อารบิก ---------- */
const DG_TH = '๐๑๒๓๔๕๖๗๘๙';
const dgStr = (s, m) => m === 'thai' ? s.replace(/[0-9]/g, d => DG_TH[d]) : s.replace(/[๐-๙]/g, d => String(DG_TH.indexOf(d)));
function dgHTML(h, m) {
  if (!/[0-9๐-๙]/.test(h) || /^\s*=/.test(h) || /^data:/.test(h)) return h;
  if (!/[<&]/.test(h)) return dgStr(h, m);
  const t = document.createElement('template'); t.innerHTML = h;
  const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode);
  let ch = false; L.forEach(n => { const p = n.parentElement; if (p && p.closest('.mx,[data-tex],.katex,code')) return; const v = dgStr(n.nodeValue, m); if (v !== n.nodeValue) { n.nodeValue = v; ch = true; } });
  return ch ? t.innerHTML : h;
}
// แปลงเฉพาะช่องข้อความ (ไม่แตะค่ารูป ขนาด สูตร)
const DG_KEY = /^(html|name\d*|pos\d*|role|date|dt\d+|t\d+|ck\d+|title|num|kick|by|stu|advl|adv|school|aff|note|org|no|subj|ttl|[amz]\d+|l\d+|v\d+|cap|rows|items|label|badge|grade|suf|sub|text)$/;
const DG_NUMCELL = /^\s*[-+]?[0-9๐-๙][0-9๐-๙,.]*\s*$/;
function dgBlock(b, m) {
  const hasF = b.t === 'table' && Array.isArray(b.rows) && b.rows.some(r => Array.isArray(r) && r.some(c => typeof c === 'string' && /^\s*=/.test(c)));
  Object.keys(b).forEach(k => {
    if (!DG_KEY.test(k)) return; const v = b[k];
    if (typeof v === 'string') b[k] = dgHTML(v, m);
    else if (Array.isArray(v)) b[k] = v.map(r => Array.isArray(r) ? r.map(c => typeof c !== 'string' || (hasF && DG_NUMCELL.test(c)) ? c : dgHTML(c, m)) : typeof r === 'string' ? dgHTML(r, m) : r);
  });
  return b;
}
function dgApply(blocks, settings, m) {
  (blocks || []).forEach(b => dgBlock(b, m));
  if (settings) { ['hl', 'hr', 'ft', 'au'].forEach(k => { if (typeof settings[k] === 'string') settings[k] = dgHTML(settings[k], m); }); settings.pnStyle = m; }
}
const DG_OPTS = [['thai', 'เลขไทยทั้งหมด (๑ ๒ ๓)'], ['arabic', 'เลขอารบิกทั้งหมด (1 2 3)']];
function fpStore() { FP = FP || {}; FP.mod = Date.now(); fpSave(); }

/* ---------- บุคคล ---------- */
const SG_FIX = ['me', 'head', 'acad', 'meas', 'dep', 'hr', 'dir'];
function sgPeople() {
  const L = SG_FIX.filter(k => PPL[k]).map(k => ({ k, name: PPL[k][0], pos: PPL[k][1] }));
  ((FP && FP.people) || []).forEach(p => L.push({ k: 'x:' + p.id, name: p.name || '', pos: p.pos || '' }));
  return L;
}
const sgPerson = k => k ? sgPeople().find(p => p.k === k) : null;
const NB = n => '&nbsp;'.repeat(n);
const SG_CK = [['', 'ไม่มีตัวเลือก ☐'], ['ap', '☐ อนุมัติ ☐ ไม่อนุมัติ'], ['ok', '☐ อนุญาต ☐ ไม่อนุญาต'], ['ack', '☐ ทราบ'], ['agree', '☐ เห็นชอบ ☐ ไม่เห็นชอบ'], ['see', '☐ เห็นควรอนุญาต ☐ อื่น ๆ'], ['plan', '☐ เห็นควรให้ใช้ในการสอนได้ ☐ อื่น ๆ']];
const SG_CKH = { ap: '☐ อนุมัติ' + NB(10) + '☐ ไม่อนุมัติ', ok: '☐ อนุญาต' + NB(10) + '☐ ไม่อนุญาต', ack: '☐ ทราบ', agree: '☐ เห็นชอบ' + NB(10) + '☐ ไม่เห็นชอบ', see: '☐ เห็นควรอนุญาต<br>☐ อื่น ๆ ....................................', plan: '☐ เห็นควรอนุญาตให้ใช้ในการสอนได้<br>☐ อื่น ๆ ....................................' };

/* ---------- ค่าเริ่มต้นของแอป (ตรงกับแม่แบบเดิม) ---------- */
const SG_DEF = {
  'memo-plan': { rows: [{ k: 'head', ck: 'plan', dt: 1 }, { k: 'dep', ck: 'plan', dt: 1 }, { k: 'dir', ck: 'plan', dt: 1 }], o: { dl: 0 } },
  'memo-trip': { rows: [{ k: 'head', t: 'ความเห็นหัวหน้ากลุ่มสาระการเรียนรู้' }, { k: 'dep', t: 'ความเห็นรองผู้อำนวยการกลุ่มบริหารวิชาการ' }, { k: 'hr', t: 'ความเห็นรองผู้อำนวยการกลุ่มบริหารงานบุคคล' }, { k: 'dir', t: 'ความเห็นผู้อำนวยการโรงเรียน', ck: 'ap' }], o: { dl: 2 } },
  'memo-report': { rows: [{ k: 'dep', t: 'ความเห็นรองผู้อำนวยการกลุ่มบริหารวิชาการ' }, { k: 'dir', t: 'ความเห็นผู้อำนวยการโรงเรียน', ck: 'ack' }], o: { dl: 2 } },
  'memo-req': { rows: [{ k: 'dir', t: 'ความเห็นผู้อำนวยการโรงเรียน', ck: 'ap' }], o: { dl: 2 } },
  pcover: { rows: [{ k: 'head', ck: 'plan', dt: 1 }, { k: 'dep', ck: 'plan', dt: 1 }, { k: 'dir', ck: 'plan', dt: 1 }], o: { dl: 0 } },
  excover: { rows: () => [{ k: 'me', pos: 'ครูผู้สอน' }, { k: 'head' }, { k: 'meas' }, { k: 'acad', pos: PPL.acad2 ? PPL.acad2[1] : undefined }], o: { dl: 0 } },
  syl: { rows: () => [{ k: 'me', pos: 'ครูผู้สอน', dt: 1 }, { k: 'head', pos: String(PPL.head[1]).replace('การเรียนรู้', ''), dt: 1 }, { k: 'acad', dt: 1 }, { k: 'dep', pos: 'รองผู้อำนวยการโรงเรียน | กลุ่มบริหารงานวิชาการ', dt: 1 }, { k: 'dir', pos: 'ผู้อำนวยการโรงเรียน', dt: 1 }], o: {} },
  leave: { rows: [{ pos: 'เจ้าหน้าที่' }, { k: 'hr', t: 'ความเห็นผู้บังคับบัญชา', dt: 1 }, { pos: 'หัวหน้ากลุ่มงานบริหารงานบุคคล' }, { k: 'dir', t: 'คำสั่ง', ck: 'ok', dt: 1 }], o: { dl: 1 } },
  lp: { rows: [{ k: 'head', t: 'ความคิดเห็นของหัวหน้ากลุ่มสาระการเรียนรู้คณิตศาสตร์', dt: 1 }, { k: 'dir', t: 'ความคิดเห็นของผู้บริหารสถานศึกษา', dt: 1 }], o: { dl: 3 } },
};
const SG_NAME = { 'memo-plan': 'บันทึกข้อความ · ขออนุญาตใช้แผน', 'memo-trip': 'บันทึกข้อความ · ขออนุญาตไปราชการ', 'memo-report': 'บันทึกข้อความ · รายงานผลการไปราชการ', 'memo-req': 'บันทึกข้อความ · ทั่วไป', pcover: 'ปกแผน + บันทึกขออนุญาตใช้แผน', excover: 'ใบปะหน้าข้อสอบ', syl: 'กำหนดการจัดการเรียนรู้', leave: 'ใบลา', lp: 'แผนการจัดการเรียนรู้' };
const sgBr = v => String(v || '').replace(/<br\s*\/?>/gi, ' | ');
const sgTxt = v => esc(String(v || '')).split(/\s*\|\s*/).join('<br>');
function sgResolve(r) {
  const p = sgPerson(r.k);
  return { k: p ? r.k : '', name: p ? p.name : (r.name || ''), pos: sgBr(r.pos !== undefined ? r.pos : (p ? p.pos : '')), t: r.t || '', ck: r.ck || '', dt: !!r.dt, act: r.act || '', actFor: r.actFor || '' };
}
function sgBuiltin(key) { const d = SG_DEF[key] || { rows: [], o: {} }; return { rows: (typeof d.rows === 'function' ? d.rows() : d.rows).map(sgResolve), o: Object.assign({ lay: '2', dl: 2 }, d.o) }; }
function sgDefaults(key) {
  const b = sgBuiltin(key), sv = FP && FP.tplSg && FP.tplSg[key];
  return sv ? { rows: (sv.rows || []).map(sgResolve), o: Object.assign(b.o, sv.o) } : b;
}
const dgDef = key => (FP && FP.tplSg && FP.tplSg[key] && FP.tplSg[key].dg) || (FP && FP.dg) || 'thai';

/* ---------- ตัวเลือกผู้ลงนาม (ใช้ในหน้าต่างแม่แบบ) ---------- */
function sgRowHTML(r) {
  const P = sgPeople(), o = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
  const raw = r.ck === '_raw' && r.ckRaw;
  return `<div class="sgr"${raw ? ` data-raw="${esc(r.ckRaw)}"` : ''}><select class="sg-p" title="เลือกจากรายชื่อ">${o('', '— กรอกเอง —', !r.k)}${P.map(p => o(p.k, p.pos.replace(/<br\s*\/?>/gi, ' ') + (p.name ? ' · ' + p.name : ''), p.k === r.k)).join('')}</select>
<input type="text" class="sg-n" value="${esc(r.name)}" placeholder="ชื่อ–สกุล (ว่าง = จุดไข่ปลา)"><input type="text" class="sg-pos" value="${esc(r.pos)}" placeholder="ตำแหน่ง (ใช้ | ขึ้นบรรทัดใหม่)" title="ใช้เครื่องหมาย | เพื่อขึ้นบรรทัดใหม่">
<div class="sgb"><button type="button" data-a="up" title="เลื่อนขึ้น">↑</button><button type="button" data-a="dn" title="เลื่อนลง">↓</button><button type="button" data-a="x" title="ลบ">✕</button></div>
<div class="sg2"><input type="text" class="sg-t" value="${esc(r.t)}" placeholder="หัวข้อความเห็น (ว่างได้)"><select class="sg-ck">${SG_CK.map(([k, l]) => o(k, l, k === r.ck)).join('')}${raw ? o('_raw', 'ตามเดิม: ' + sgPlain(r.ckRaw).slice(0, 30), true) : ''}</select>
<label><input type="checkbox" class="sg-dt"${r.dt ? ' checked' : ''}> วันที่</label><select class="sg-act">${o('', 'ลงนามเอง', !r.act)}${['รักษาราชการแทน', 'ปฏิบัติราชการแทน'].map(a => o(a, a, a === r.act)).join('')}</select>
<input type="text" class="sg-for" value="${esc(r.actFor || ('ผู้อำนวยการ' + SCHOOL))}" placeholder="แทนตำแหน่ง" style="${r.act ? '' : 'visibility:hidden'}"></div></div>`;
}
function sgMount(box, mode, key, st) {
  box.className = 'sgp m-' + mode; box.dataset.mode = mode; box.dataset.key = key;
  const lay = mode === 'cmt' || mode === 'leave', dl = mode !== 'sign';
  box.innerHTML = `<div class="sgh"><b>ผู้ลงนาม / ช่องความเห็น</b>${lay ? `<select class="sg-lay"><option value="2"${st.o.lay !== '1' ? ' selected' : ''}>วาง 2 คอลัมน์</option><option value="1"${st.o.lay === '1' ? ' selected' : ''}>เรียงทีละแถว</option></select>` : ''}${dl ? `<label>บรรทัดเขียนความเห็น <select class="sg-dl">${[0, 1, 2, 3, 4].map(n => `<option${+st.o.dl === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}<button type="button" class="tb sg-add">+ เพิ่มผู้ลงนาม</button></div>
<div class="sgl">${st.rows.map(sgRowHTML).join('') || '<div class="sgempty">ไม่มีผู้ลงนาม · กด “+ เพิ่มผู้ลงนาม”</div>'}</div>
<div class="sgf"><label><input type="checkbox" class="sg-save"> จำชุดนี้ (และรูปแบบตัวเลข) เป็นค่าเริ่มต้นของ “${esc(SG_NAME[key] || key)}”</label><button type="button" class="tb sg-def">ใช้ค่าเดิมของแอป</button></div>`;
  if (box._ev) return; box._ev = true;
  box.addEventListener('click', e => {
    const bt = e.target.closest('button'); if (!bt) return; const L = $('.sgl', box);
    if (bt.classList.contains('sg-add')) { const em = $('.sgempty', L); if (em) em.remove(); L.insertAdjacentHTML('beforeend', sgRowHTML(sgResolve({}))); return; }
    if (bt.classList.contains('sg-def')) { const k = box.dataset.key; sgMount(box, box.dataset.mode, k, sgBuiltin(k)); toast('ใช้ผู้ลงนามตามค่าเดิมของแอป'); return; }
    const row = bt.closest('.sgr'); if (!row) return;
    if (bt.dataset.a === 'x') row.remove(); else if (bt.dataset.a === 'up' && row.previousElementSibling) row.after(row.previousElementSibling); else if (bt.dataset.a === 'dn' && row.nextElementSibling) row.before(row.nextElementSibling);
  });
  box.addEventListener('change', e => {
    const row = e.target.closest('.sgr'); if (!row) return;
    if (e.target.classList.contains('sg-p')) { const p = sgPerson(e.target.value); if (p) { $('.sg-n', row).value = p.name; $('.sg-pos', row).value = sgBr(p.pos); } }
    if (e.target.classList.contains('sg-act')) $('.sg-for', row).style.visibility = e.target.value ? '' : 'hidden';
  });
}
function sgRead(box) {
  if (!box) return null;
  const rows = [...box.querySelectorAll('.sgr')].map(r => {
    const g = c => $(c, r).value.trim(), k = g('.sg-p'), p = sgPerson(k), name = g('.sg-n');
    return { k: p && p.name === name ? k : '', name, pos: g('.sg-pos'), t: g('.sg-t'), ck: g('.sg-ck'), dt: $('.sg-dt', r).checked, act: g('.sg-act'), actFor: g('.sg-for'), ckRaw: r.dataset.raw || '' };
  });
  const lay = $('.sg-lay', box), dl = $('.sg-dl', box);
  return { rows, o: { lay: lay ? lay.value : '2', dl: dl ? +dl.value : 0 }, save: $('.sg-save', box).checked, key: box.dataset.key };
}
function sgRemember(sg, dg) {
  let ch = false; FP = FP || {};
  if (dg && FP.dg !== dg) { FP.dg = dg; ch = true; }
  if (sg && sg.save) {
    FP.tplSg = FP.tplSg || {};
    FP.tplSg[sg.key] = { rows: sg.rows.map(r => { const p = sgPerson(r.k), o = { t: r.t, ck: r.ck, dt: r.dt ? 1 : 0, act: r.act, actFor: r.act ? r.actFor : '' }; if (p) { o.k = r.k; if (r.pos !== sgBr(p.pos)) o.pos = r.pos; } else { o.name = r.name; o.pos = r.pos; } return o; }), o: sg.o, dg: dg || undefined };
    ch = true; toast(`จำผู้ลงนามของ “${SG_NAME[sg.key] || sg.key}” แล้ว · แก้/ลบได้ที่ ⚙︎ ตั้งค่าข้อมูลแบบฟอร์ม`);
  }
  if (ch) fpStore();
}

/* ---------- สร้างบล็อกผู้ลงนาม ---------- */
const sgCkH = r => r.ck === '_raw' ? (r.ckRaw || '') : (SG_CKH[r.ck] || '');
const sgPlain = h => { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, ' '); return d.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); };
const SG_DOTN = '(..............................................)';
const sgName = r => r.name ? `(${esc(r.name)})` : SG_DOTN;
const sgPos = (r, lead = '') => (r.pos ? lead + sgTxt(r.pos) : lead + '..............................') + (r.act ? `<br>${esc(r.act)}${esc(r.actFor || '')}` : '');
function sgCmtBlocks(sg) {
  const out = []; for (let i = 0; i < sg.rows.length; i += 6) {
    const L = sg.rows.slice(i, i + 6);
    out.push(newBlock('memocmt', Object.assign({ n: L.length, dl: sg.o.dl, one: sg.o.lay === '1' }, ...L.map((r, j) => ({ ['t' + j]: esc(r.t), ['ck' + j]: sgCkH(r), ['name' + j]: sgName(r), ['pos' + j]: sgPos(r), ['dt' + j]: r.dt ? '...... / ...... / ......' : '' })))));
  }
  return out;
}
function sgSignBlocks(sg, date) {
  const out = []; sg.rows.forEach(r => { out.push(newBlock('signln', { name: sgName(r), role: sgPos(r), date: r.dt ? (date || '') : '' })); out.push(newBlock('pjtext', { html: '' })); }); return out;
}
function sgLeaveTable(sg) {
  const D = n => '.'.repeat(n), cols = sg.o.lay === '1' ? 1 : 2;
  const cell = r => (r.t ? `<b>${esc(r.t)}</b>${r.ck ? ' ' + sgCkH(r).replace(/<br>/g, ' ') : ''}<br>` : r.ck ? sgCkH(r) + '<br>' : '') + (r.t && !r.ck ? (D(70) + '<br>').repeat(sg.o.dl) : '')
    + `(ลงชื่อ)${D(46)}<br>( ${r.name ? esc(r.name) : D(44)} )<br>${sgPos(r, 'ตำแหน่ง ')}` + (r.dt ? `<br>วันที่${D(10)}เดือน${D(20)}พ.ศ.${D(10)}` : '');
  const rows = [], ca = {}; for (let i = 0; i < sg.rows.length; i += cols) { const R = sg.rows.slice(i, i + cols).map(cell); while (R.length < cols) R.push(''); R.forEach((_, c) => { ca[`${rows.length},${c}`] = ['c', 't']; }); rows.push(R); }
  return rows.length ? { id: uid(), t: 'table', full: true, rs: {}, nob: true, tfs: 0.92, pad: 's', cw: cols === 1 ? '100' : '50,50', ca, rows } : null;
}
function sgLpBlocks(sg) {
  const DOTS = '.'.repeat(150);
  return sg.rows.map(r => newBlock('lpsign', { cap: `<b>${esc(r.t || 'ความคิดเห็น')}</b>${('<br>' + DOTS).repeat(sg.o.dl)}`, l1: 'ลงชื่อ ................................................', name: sgName(r), pos: sgPos(r, r.pos ? 'ตำแหน่ง ' : 'ตำแหน่ง '), date: r.dt ? 'วันที่ ......... เดือน .................... พ.ศ. ..........' : '' }));
}

/* ---------- ต่อเข้ากับหน้าต่างแม่แบบ (docDlg) ---------- */
const SG_CFG = {
  'บันทึกข้อความ': { key: V => 'memo-' + (V('kind') || 'plan'), mode: 'cmt', own: true },
  'ปกแผนการจัดการเรียนรู้ + บันทึกขออนุญาตใช้แผน': { key: () => 'pcover', mode: 'cmt' },
  'ใบปะหน้าข้อสอบ (กลางภาค / ปลายภาค)': { key: () => 'excover', mode: 'cmt', drop: ['teacher'] },
  'กำหนดการจัดการเรียนรู้ (Course Syllabus)': { key: () => 'syl', mode: 'sign' },
  'ใบลา': { key: () => 'leave', mode: 'leave', own: true },
};
(function () {
  const _dd = docDlg;
  docDlg = function (title, fields, build, note) {
    const C = SG_CFG[title]; if (!C) { const r0 = _dd(title, fields, build, note); dpAttach(); return r0; }
    const init = id => { const f = fields.find(x => x[0] === id); return f ? f[2] : ''; }, key0 = C.key(init);
    const F = fields.filter(f => !(C.drop || []).includes(f[0])).concat([['digits', 'ตัวเลขในเอกสาร', dgDef(key0), 's', DG_OPTS]]);
    const live = id => { const e = $('#dd_' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : e.value.trim(); };
    const B = V => {
      const sg = sgRead($('#sgp')), m = V('digits');
      const r = build(id => id === '__sg' ? sg : V(id));
      if (!C.own && sg) {
        if (C.mode === 'cmt') { let i = -1; r.blocks.forEach((b, j) => { if (b.t === 'memocmt') i = j; }); if (i >= 0) r.blocks.splice(i, 1, ...sgCmtBlocks(sg)); }
        if (C.mode === 'sign') { const i = r.blocks.findIndex(b => b.t === 'signln'); if (i >= 0) { const date = r.blocks[i].date; r.blocks = r.blocks.filter((b, j) => !(b.t === 'signln' || (b.t === 'pjtext' && !b.html && j > 0 && r.blocks[j - 1].t === 'signln'))); r.blocks.splice(i, 0, ...sgSignBlocks(sg, date)); } }
      }
      r.blocks.forEach(b => { if (b.t === 'memohead' && typeof b.no === 'string') b.no = b.no.replace('ศธ ๐๔๓๑๒.๐๓/', esc(fp('memoNo'))); });
      if (m) { r.settings = Object.assign({}, r.settings); dgApply(r.blocks, r.settings, m); }
      sgRemember(sg, m);
      return r;
    };
    const res = _dd(title, F, B, note);
    const grid = $('#dDoc .dd-grid'); if (!grid) return res;
    const box = document.createElement('div'); box.id = 'sgp'; grid.appendChild(box); sgMount(box, C.mode, key0, sgDefaults(key0));
    const kd = $('#dd_kind');
    const vis = () => F.forEach(f => { if (!Array.isArray(f[5])) return; const e = $('#dd_' + f[0]), lab = e && e.closest('label'); if (lab) lab.style.display = f[5].includes(kd ? kd.value : '') ? '' : 'none'; });
    if (kd) kd.addEventListener('change', () => { vis(); const k = C.key(live); sgMount(box, C.mode, k, sgDefaults(k)); const dg = $('#dd_digits'); if (dg) dg.value = dgDef(k); });
    vis(); dpAttach();
    return res;
  };
})();

/* ---------- บันทึกข้อความ (แทนของเดิม: เลือกผู้ลงนาม + รายละเอียดตามชนิด) ---------- */
openMemo = function (kind) {
  const K = (...k) => k;
  docDlg('บันทึกข้อความ', [
    ['kind', 'ชนิดบันทึก', kind || 'plan', 's', Object.entries(MEMO_KINDS).map(([k, v]) => [k, v[0]])], ['subj', 'เรื่อง (เว้นว่าง = ตามชนิด)', ''],
    ['org', 'ส่วนราชการ', SCHOOL + '  ' + AMPHOE], ['no', 'ที่', 'ศธ ๐๔๓๑๒.๐๓/'], ['date', 'วันที่', '...... เดือน ................ พ.ศ. ........'], ['to', 'เรียน', 'ผู้อำนวยการ' + SCHOOL],
    ['name', 'ผู้เสนอ (ผู้ลงนาม)', PPL.me[0]], ['pos', 'ตำแหน่ง', PPL.me[1]],
    ['course', 'รายวิชา / งาน', 'รายวิชาคณิตศาสตร์เพิ่มเติม ... รหัสวิชา ... ชั้นมัธยมศึกษาปีที่ ... ภาคเรียนที่ ... ปีการศึกษา ....', '', null, K('plan')],
    ['refOrg', 'หนังสือจาก (หน่วยงาน)', '', '', null, K('trip')], ['refNo', 'หนังสือที่', '', '', null, K('trip')], ['refDate', 'ลงวันที่', '', '', null, K('trip')],
    ['topic', 'เรื่องที่ไปราชการ', '', '', null, K('trip', 'report')], ['evDate', 'กำหนดจัดในวันที่', '', '', null, K('trip')], ['place', 'สถานที่ (ณ)', '', '', null, K('trip', 'report')],
    ['goDate', 'ไปราชการระหว่างวันที่', '', '', null, K('trip', 'report')], ['travel', 'เดินทางโดย', '', '', null, K('trip')],
    ['cost', 'ค่าใช้จ่าย', 'blank', 's', [['blank', 'ให้ติ๊กเอง (☐ ทั้ง 2 แบบ)'], ['none', 'ไม่ขอเบิกค่าใช้จ่าย'], ['claim', 'ขอเบิกค่าใช้จ่าย']], K('trip')],
    ['costSrc', 'เบิกจาก', '', '', null, K('trip')], ['costAmt', 'จำนวนเงิน (บาท)', '', '', null, K('trip')],
    ['mates', 'ผู้ร่วมเดินทาง: ชื่อ–สกุล | ตำแหน่ง (บรรทัดละคน · ว่าง = ไปคนเดียว)', '', 't', 2, K('trip')],
    ['heads', 'หัวข้อรายงาน (บรรทัดละหัวข้อ)', 'สาระสำคัญที่ได้รับจากการไปราชการ\nประโยชน์ที่ได้รับและการนำไปใช้', 't', 2, K('report')],
    ['photos', 'ช่องรูปประกอบ', '2', 's', [['0', 'ไม่มี'], ['2', '2 ช่อง'], ['4', '4 ช่อง'], ['6', '6 ช่อง']], K('report')],
    ['tbl', 'มีตารางรายชื่อ', true, 'c', null, K('req')], ['pb', 'ช่องความเห็นขึ้นหน้าใหม่', (kind || 'plan') === 'trip', 'c'],
    ['body', 'เนื้อความเพิ่มเติม / รายละเอียด (เว้นว่าง = ใช้ข้อความตัวอย่าง)', '', 't', 3],
  ], V => {
    const k = V('kind'), sg = V('__sg') || sgDefaults('memo-' + k), B = []; const add = (t, x) => { const b = newBlock(t, x || {}); B.push(b); return b; };
    const D = (x, n = 30) => x ? esc(x) : '.'.repeat(n), me = `ข้าพเจ้า${V('name')} ตำแหน่ง ${V('pos')}${SCHOOL} สังกัด${AFF}`, extra = V('body') ? brs(V('body')) : '';
    add('memohead', { org: esc(V('org')), no: esc(V('no')), date: esc(V('date')), subj: esc(V('subj') || MEMO_KINDS[k][1]) });
    add('pjtext', { noind: true, html: '<b>เรียน</b>' + TAB + esc(V('to')) });
    const sign = () => add('lpsign', { l1: '(ลงชื่อ) ................................................', name: `(${esc(V('name'))})`, pos: 'ตำแหน่ง ' + esc(V('pos')) });
    const cmt = () => { if (V('pb')) add('pagebreak'); sgCmtBlocks(sg).forEach(b => B.push(b)); };
    if (k === 'plan') {
      add('pjtext', { html: `${esc(me)} ได้รับมอบหมายให้ทำการสอน ${esc(V('course'))} ความดังแจ้งแล้ว นั้น` });
      add('pjtext', { html: extra || 'ในการนี้ ข้าพเจ้าได้จัดเตรียมการสอนโดยการวิเคราะห์ผู้เรียนและพบสภาพที่เป็นปัญหาในการเรียนการสอน จึงได้วางแผนเพื่อพัฒนาการเรียนการสอนในส่วนที่รับผิดชอบ โดยได้จัดทำแผนการจัดการเรียนรู้ที่เน้นผู้เรียนเป็นสำคัญ จึงขออนุญาตดำเนินการจัดการเรียนรู้ตามแผนการจัดการเรียนรู้ที่แนบมานี้' });
      add('pjtext', { html: 'จึงเรียนมาเพื่อโปรดพิจารณา' }); sign(); cmt();
    } else if (k === 'trip') {
      const M = lnz(V('mates')).map(l => l.split('|').map(x => x.trim()));
      add('pjtext', { html: extra || `ด้วย${V('refOrg') ? esc(V('refOrg')) : ' ' + D('', 30)} ได้มีหนังสือที่ ${D(V('refNo'), 15)} ลงวันที่ ${D(V('refDate'), 20)} เรื่อง ${D(V('topic'), 40)} โดยกำหนดจัดในวันที่ ${D(V('evDate'), 25)} ณ ${D(V('place'), 30)}` });
      add('pjtext', { html: `ในการนี้ ${esc(me)} จึงขออนุญาตไปราชการดังกล่าว ระหว่างวันที่ ${D(V('goDate'), 33)} โดยเดินทางด้วย ${D(V('travel'), 22)}${M.length ? ' พร้อมด้วยผู้ร่วมเดินทาง ดังรายชื่อต่อไปนี้' : ''}` });
      if (M.length) add('table', { rows: [['ที่', 'ชื่อ – สกุล', 'ตำแหน่ง'], ...M.map((m, i) => [String(i + 1), esc(m[0] || ''), esc(m[1] || '')])], cw: '10,50,40', full: true, rs: { 0: 'L' } });
      const c = V('cost');
      add('pjtext', { noind: true, html: c === 'none' ? `${TAB}ไม่ขอเบิกค่าใช้จ่ายใด ๆ` : c === 'claim' ? `${TAB}ขอเบิกค่าใช้จ่ายจาก ${D(V('costSrc'), 38)} เป็นเงิน ${D(V('costAmt'), 14)} บาท` : `${TAB}☐ ไม่ขอเบิกค่าใช้จ่ายใด ๆ<br>${TAB}☐ ขอเบิกค่าใช้จ่ายจาก ...................................... เป็นเงิน .............. บาท` });
      add('pjtext', { html: 'จึงเรียนมาเพื่อโปรดพิจารณา' }); sign(); cmt();
    } else if (k === 'report') {
      const H = lnz(V('heads')); if (!H.length) H.push('สาระสำคัญที่ได้รับจากการไปราชการ'); const DL = '.'.repeat(79);
      add('pjtext', { html: `ตามที่ ${esc(me)} ได้รับอนุญาตให้ไปราชการ เรื่อง ${D(V('topic'), 38)} ระหว่างวันที่ ${D(V('goDate'), 22)} ณ ${D(V('place'), 22)} นั้น บัดนี้ได้ปฏิบัติราชการเสร็จเรียบร้อยแล้ว จึงขอรายงานผลการไปปฏิบัติราชการ ดังนี้` });
      add('pjtext', { noind: true, html: H.map((h, i) => `${TAB}<b>${i + 1}. ${esc(h)}</b><br>${TAB}${TAB}${i === 0 && extra ? extra : DL}`).join('<br>') });
      add('pjtext', { html: 'จึงเรียนมาเพื่อโปรดทราบ' }); sign(); cmt();
      const np = +V('photos') || 0; if (np) { add('pagebreak'); add('pjch', { num: '', title: 'รูปประกอบการไปราชการ' }); for (let i = 0; i < np; i++) add('work', { h: 95, nolab: true }); }
    } else {
      add('pjtext', { html: `${esc(me)} ${extra || 'มีความประสงค์ขออนุญาต ... เนื่องจาก ... ดังรายชื่อต่อไปนี้'}` });
      if (V('tbl')) add('table', { rows: [['ที่', 'ชื่อ – สกุล', 'ชั้น', 'หมายเหตุ'], ['1', '', '', ''], ['2', '', '', ''], ['3', '', '', '']], cw: '8,52,15,25', full: true, rs: { 0: 'L' } });
      add('pjtext', { html: 'จึงเรียนมาเพื่อโปรดพิจารณา' }); sign(); cmt();
    }
    return { blocks: B, settings: Object.assign({ name: 'บันทึกข้อความ ' + (V('subj') || MEMO_KINDS[k][1]) }, NOHEAD, { pnPos: 'tc', pnFmt: '- {n} -', pnStart: 1, pnRules: [{ a: 1, b: 1, m: 'hide' }] }), msg: 'สร้างบันทึกข้อความแล้ว · แก้ชื่อ ตำแหน่ง ☐/✓ ได้ทุกช่อง' };
  }, 'หัวครุฑตามแบบหนังสือราชการ · กรอกรายละเอียดตามชนิดบันทึก · เลือก/เพิ่มผู้ลงนามได้ด้านล่าง · หน้า 2 ขึ้นไปมีเลข “- 2 -”');
  const kd = $('#dd_kind'), pb = $('#dd_pb'); if (kd && pb) kd.addEventListener('change', () => { pb.checked = kd.value === 'trip'; });
};

/* ---------- ใบลา: เปิดหน้าต่างกรอกก่อน ---------- */
function openLeave() {
  docDlg('ใบลา', [['lname', 'ชื่อผู้ลา', PPL.me[0]], ['lpos', 'ตำแหน่งผู้ลา', PPL.me[1]], ['laff', 'สังกัด', `${SCHOOL} ${AFF}`]], V => {
    const r = fmLeave(), sg = V('__sg') || sgDefaults('leave'), d = fmDots;
    const nm = V('lname'), ps = V('lpos'), af = V('laff');
    const p = r.blocks[3]; if (p && typeof p.html === 'string') p.html = p.html.replace(`ข้าพเจ้า${d(70)}ตำแหน่ง${d(50)}<br>สังกัด ${d(120)}`, `ข้าพเจ้า ${nm ? esc(nm) : d(70)} ตำแหน่ง ${ps ? esc(ps) : d(50)}<br>สังกัด ${af ? esc(af) : d(120)}`);
    const t = r.blocks[4]; if (t && t.rows) t.rows[0][1] = t.rows[0][1].replace(`( ${d(44)} )`, `( ${nm ? esc(nm) : d(44)} )`).replace(`ตำแหน่ง ${d(40)}`, `ตำแหน่ง ${ps ? esc(ps) : d(40)}`);
    const last = r.blocks.length - 1, tb = sgLeaveTable(sg); if (tb) r.blocks[last] = tb; else r.blocks.splice(last, 1);
    return { blocks: r.blocks, settings: r.settings, msg: 'สร้างใบลาแล้ว · ตารางสถิติรวมให้อัตโนมัติ' };
  }, 'ข้อมูลผู้ลา · เลือกผู้ลงนามความเห็น/คำสั่งได้ด้านล่าง');
}
(function () {
  const _ot = openTemplates;
  openTemplates = function () {
    const r = _ot.apply(this, arguments); const box = $('#tplList');
    if (box && box.onclick && !box.onclick._lv) { const o = box.onclick; const f = function (e) { const b = e.target.closest('.tplc'), T = b && DOC_TEMPLATES[+b.dataset.i]; if (T && T[2] === fmLeave) { closeDlg('#dTpl'); openLeave(); return; } return o.call(this, e); }; f._lv = true; box.onclick = f; }
    return r;
  };
})();

/* ---------- แผนการจัดการเรียนรู้: ช่องความคิดเห็น ---------- */
(function () {
  const _lpd = lpDlg;
  lpDlg = function () {
    const r = _lpd.apply(this, arguments); const H = $('#lpHead'), Dr = $('#lpDir');
    if (H && Dr && !$('#sgpLP')) {
      H.closest('label').style.display = 'none'; Dr.closest('label').style.display = 'none';
      const host = H.closest('.lpck').parentElement, box = document.createElement('div'); box.id = 'sgpLP'; box.style.margin = '8px 0'; host.after(box); sgMount(box, 'lp', 'lp', sgDefaults('lp'));
    }
    return r;
  };
  const _lb = lpBuild;
  lpBuild = function (fresh) {
    const box = $('#sgpLP'); if (!box) return _lb.apply(this, arguments);
    const sg = sgRead(box); $('#lpHead').checked = false; $('#lpDir').checked = false;
    const keep = new Set(fresh ? [] : doc.blocks.map(b => b.id)); const r = _lb.apply(this, arguments);
    if (sg.rows.length) {
      const i = doc.blocks.findIndex(b => !keep.has(b.id) && b.t === 'lpsign' && b.cap === undefined);
      let at = i >= 0 ? i + 1 : doc.blocks.length; sgLpBlocks(sg).forEach(b => doc.blocks.splice(at++, 0, b)); renderAll(); changed(true);
    }
    sgRemember(sg.save ? sg : null);
    return r;
  };
})();

/* ---------- ตั้งค่าข้อมูลแบบฟอร์ม: รายชื่อผู้ลงนามเพิ่มเติม + ค่าเริ่มต้นที่จำไว้ ---------- */
(function () {
  let DEL = new Set();
  const pplRow = p => `<div class="fpx" data-id="${esc(p.id || '')}"><input class="fpx-n" value="${esc(p.name || '')}" placeholder="ชื่อ–สกุล"><input class="fpx-p" value="${esc(p.pos || '')}" placeholder="ตำแหน่ง เช่น รองผู้อำนวยการกลุ่มบริหารงบประมาณ"><button type="button" data-x="1" title="ลบ">✕</button></div>`;
  const _fill = fpFill;
  fpFill = function () {
    _fill(); DEL = new Set(); const body = $('#fpBody'); if (!body) return;
    const S = (FP && FP.tplSg) || {};
    body.insertAdjacentHTML('beforeend', `<h4>รายชื่อผู้ลงนามเพิ่มเติม</h4><p class="hint" style="margin:-2px 0 6px">เช่น รองฯ ฝ่ายอื่น หัวหน้างาน · เลือกได้ในช่องผู้ลงนามของทุกแม่แบบ</p><div id="fpPpl">${((FP && FP.people) || []).map(pplRow).join('')}</div><button type="button" class="tb" id="fpPplAdd">+ เพิ่มบุคคล</button>
<h4>ผู้ลงนามที่จำไว้ของแต่ละแม่แบบ</h4><div id="fpSg">${Object.keys(S).length ? Object.keys(S).map(k => `<div class="fpk" data-k="${esc(k)}"><span>${esc(SG_NAME[k] || k)} · ${(S[k].rows || []).length} ท่าน · ${S[k].dg === 'arabic' ? 'เลขอารบิก' : S[k].dg === 'thai' ? 'เลขไทย' : ''}</span><button type="button" title="กลับไปใช้ค่าเดิมของแอป">ลบ</button></div>`).join('') : '<p class="hint">ยังไม่มี · ติ๊ก “จำชุดนี้…” ในหน้าต่างแม่แบบเพื่อจำ</p>'}</div>
<h4>ตัวเลขในเอกสารราชการ (ค่าเริ่มต้น)</h4><div class="fpg"><label>ใช้เมื่อแม่แบบยังไม่ได้จำค่าไว้<select id="fp_dg" style="font:inherit;font-size:16px;padding:4px 8px;border:1px solid var(--ui-line);border-radius:7px">${DG_OPTS.map(([v, l]) => `<option value="${v}"${(FP && FP.dg || 'thai') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`);
    $('#fpPplAdd').onclick = () => $('#fpPpl').insertAdjacentHTML('beforeend', pplRow({}));
    $('#fpPpl').onclick = e => { if (e.target.dataset.x) e.target.closest('.fpx').remove(); };
    $('#fpSg').onclick = e => { const row = e.target.closest('.fpk'); if (e.target.tagName === 'BUTTON' && row) { DEL.add(row.dataset.k); row.remove(); } };
  };
  const _ofp = openFormProfile;
  openFormProfile = function () {
    const r = _ofp.apply(this, arguments); const ok = $('#fpOk');
    if (ok && !ok._sg) {
      const o = ok.onclick; ok._sg = true;
      ok.onclick = function () {
        const ppl = [...document.querySelectorAll('#fpPpl .fpx')].map(x => ({ id: x.dataset.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), name: $('.fpx-n', x).value.trim(), pos: $('.fpx-p', x).value.trim() })).filter(p => p.name || p.pos);
        const dg = $('#fp_dg') ? $('#fp_dg').value : '', S = Object.assign({}, (FP && FP.tplSg) || {}); DEL.forEach(k => delete S[k]);
        const sv = fpSave; fpSave = function () { }; try { o.apply(this, arguments); } finally { fpSave = sv; }
        FP = FP || {}; if (ppl.length) FP.people = ppl; if (Object.keys(S).length) FP.tplSg = S; if (dg) FP.dg = dg; fpStore();
      };
    }
    return r;
  };
})();

/* ---------- แผงตั้งค่าหน้า: แปลงตัวเลขทั้งเอกสาร ---------- */
(function () {
  const sel = $('#sPnStyle'), row = sel && sel.closest('.row'); if (!row || $('#sDgRow')) return;
  row.insertAdjacentHTML('afterend', `<div class="row" id="sDgRow"><label style="width:140px">ตัวเลขทั้งเอกสาร</label><button class="tb" id="sDgTh" type="button">เปลี่ยนเป็นเลขไทย</button><button class="tb" id="sDgAr" type="button">เปลี่ยนเป็นเลขอารบิก</button></div>`);
  const go = async m => {
    if (!(await ask('แปลงตัวเลขทั้งเอกสาร', `<p>เปลี่ยนตัวเลขในข้อความ ตาราง หัว/ท้ายกระดาษ และเลขหน้า ให้เป็น<b>${m === 'thai' ? 'เลขไทย' : 'เลขอารบิก'}</b>ทั้งหมด</p><p class="hint">ไม่เปลี่ยนสูตรคณิตศาสตร์ สูตรในตาราง และค่าของรูป</p>`, 'แปลง'))) return;
    dgApply(doc.blocks, doc.settings, m); applySettings(); renderAll(); changed(true); if (typeof refreshInspector === 'function') refreshInspector(); toast(m === 'thai' ? 'เปลี่ยนเป็นเลขไทยแล้ว' : 'เปลี่ยนเป็นเลขอารบิกแล้ว');
  };
  $('#sDgTh').onclick = () => go('thai'); $('#sDgAr').onclick = () => go('arabic');
})();

/* ---------- เลือกวันที่จากปฏิทิน (ปุ่ม 📅 ข้างช่องวันที่ในหน้าต่างแม่แบบ) ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = `#dDoc .dpw{display:flex;gap:4px}#dDoc .dpw input{flex:1;min-width:0}#dDoc .dpb{border:1px solid var(--ui-line);background:#fff;border-radius:7px;cursor:pointer;font-size:17px;padding:0 8px}
#dpPop{position:fixed;z-index:9999;background:#fff;border:1px solid var(--ui-line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-size:15px}
#dpPop input{font:inherit;font-size:17px;padding:3px 6px;border:1px solid var(--ui-line);border-radius:6px}#dpPop .r{display:flex;gap:6px;justify-content:flex-end;margin-top:2px}#dpPop label{display:flex;flex-direction:column;gap:2px;color:var(--ui-mute)}`;
  document.head.appendChild(st);
})();
const DP_M = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const DP_RANGE = new Set(['goDate']), DP_ONE = new Set(['date', 'refDate', 'evDate']);
function dpFmt(a, b, be) { // a, b = 'YYYY-MM-DD'
  const P = s => { const [y, m, d] = s.split('-').map(Number); return { d, m: DP_M[m - 1], y: (be ? 'พ.ศ. ' : '') + (y + 543) }; };
  const x = P(a); if (!b || b === a) return `${x.d} ${x.m} ${x.y}`;
  const y = P(b); if (x.y === y.y && x.m === y.m) return `${x.d} – ${y.d} ${y.m} ${y.y}`;
  return x.y === y.y ? `${x.d} ${x.m} – ${y.d} ${y.m} ${y.y}` : `${x.d} ${x.m} ${x.y} – ${y.d} ${y.m} ${y.y}`;
}
function dpOpen(inp, range, btn) {
  let p = $('#dpPop'); if (p) p.remove(); p = document.createElement('div'); p.id = 'dpPop';
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), be = /พ\.ศ\.\s*[0-9๐-๙]/.test(inp.value);
  p.innerHTML = `<label>${range ? 'ตั้งแต่วันที่' : 'วันที่'}<input type="date" id="dpA" value="${today}"></label>${range ? `<label>ถึงวันที่ (ว่าง = วันเดียว)<input type="date" id="dpB"></label>` : ''}<label style="flex-direction:row;align-items:center;gap:5px;color:inherit"><input type="checkbox" id="dpBE"${be ? ' checked' : ''}> ใส่ “พ.ศ.”</label><div class="r"><button class="tb" type="button" id="dpNo">ยกเลิก</button><button class="tb primary" type="button" id="dpOk">ใส่วันที่</button></div>`;
  document.body.appendChild(p); const r = btn.getBoundingClientRect();
  p.style.left = Math.max(8, Math.min(r.right - p.offsetWidth, innerWidth - p.offsetWidth - 8)) + 'px'; p.style.top = Math.min(r.bottom + 6, innerHeight - p.offsetHeight - 8) + 'px';
  const A = $('#dpA'), B = $('#dpB'); if (B) A.addEventListener('change', () => { if (B.value && B.value < A.value) B.value = ''; B.min = A.value; });
  $('#dpNo').onclick = () => p.remove();
  $('#dpOk').onclick = () => { if (!A.value) return; inp.value = dpFmt(A.value, B && B.value, $('#dpBE').checked); inp.dispatchEvent(new Event('input', { bubbles: true })); p.remove(); };
  setTimeout(() => { try { A.showPicker && A.showPicker(); } catch (e) { } }, 50);
}
function dpAttach() {
  document.querySelectorAll('#dDoc .dd-f input[type=text]').forEach(inp => {
    const id = inp.id.replace(/^dd_/, ''), range = DP_RANGE.has(id); if (!range && !DP_ONE.has(id) || inp.parentElement.classList.contains('dpw')) return;
    const w = document.createElement('div'); w.className = 'dpw'; inp.before(w); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dpb'; b.textContent = '📅'; b.title = range ? 'เลือกช่วงวันที่จากปฏิทิน' : 'เลือกวันที่จากปฏิทิน'; w.appendChild(b);
    b.onclick = () => dpOpen(inp, range, b);
  });
}
document.addEventListener('mousedown', e => { const p = $('#dpPop'); if (p && !p.contains(e.target) && !e.target.closest('.dpb')) p.remove(); });

/* ---------- แก้ผู้ลงนามในเอกสารที่สร้างแล้ว (ปุ่มในแผงด้านขวา) ---------- */
const sgUnDots = t => /^[.\s…()]*$/.test(t) ? '' : t;
function sgUnName(h) { return sgUnDots(sgPlain(h).replace(/^\(\s*/, '').replace(/\s*\)$/, '').trim()); }
function sgUnPos(h) {
  const L = String(h || '').split(/<br\s*\/?>/i).map(sgPlain).filter(Boolean); let act = '', actFor = '';
  const k = L.findIndex(x => /^(รักษาราชการแทน|ปฏิบัติราชการแทน)/.test(x)); if (k >= 0) { const m = /^(รักษาราชการแทน|ปฏิบัติราชการแทน)\s*(.*)$/.exec(L[k]); act = m[1]; actFor = m[2]; L.splice(k, 1); }
  const pos = sgUnDots(L.join(' | ').replace(/^ตำแหน่ง\s*/, '').trim()); return { pos, act, actFor };
}
function sgUnCk(h) {
  const t = sgPlain(h); if (!t) return { ck: '' };
  const k = Object.keys(SG_CKH).find(x => sgPlain(SG_CKH[x]) === t); return k ? { ck: k } : { ck: '_raw', ckRaw: h };
}
const sgIsLeaveTbl = b => b && b.t === 'table' && b.nob && Array.isArray(b.rows) && b.rows.some(r => r.some(c => /\(ลงชื่อ\)/.test(c || ''))) && !b.rows.some(r => r.some(c => /ขอแสดงความนับถือ/.test(c || '')));
const sgIsLpCmt = b => b && b.t === 'lpsign' && b.cap !== undefined;
function sgGroup(id) {
  const B = doc.blocks, i = B.findIndex(b => b.id === id), b = B[i]; if (i < 0) return null;
  const span = (ok, gapOk) => { let a = i, z = i; while (a > 0 && (ok(B[a - 1]) || (gapOk && gapOk(B[a - 1]) && a > 1 && ok(B[a - 2])))) a--; while (z < B.length - 1 && (ok(B[z + 1]) || (gapOk && gapOk(B[z + 1])))) z++; while (z > i && !ok(B[z])) z--; return [a, z]; };
  if (b.t === 'memocmt') {
    const [a, z] = span(x => x.t === 'memocmt'), rows = [];
    B.slice(a, z + 1).forEach(x => { for (let j = 0; j < Math.max(1, Math.min(6, +x.n || 2)); j++) { const p = sgUnPos(x['pos' + j]); rows.push(Object.assign({ k: '', name: sgUnName(x['name' + j]), t: sgPlain(x['t' + j]), dt: !!sgPlain(x['dt' + j]) }, p, sgUnCk(x['ck' + j]))); } });
    const subj = (B.find(x => x.t === 'memohead') || {}).subj || '', mk = Object.keys(MEMO_KINDS).find(k => sgPlain(subj).indexOf(MEMO_KINDS[k][1]) === 0);
    return { a, z, mode: 'cmt', key: mk ? 'memo-' + mk : (B.some(x => x.t === 'pjcover') ? 'pcover' : 'memo-req'), st: { rows, o: { lay: b.one ? '1' : '2', dl: b.dl ?? 2 } } };
  }
  if (b.t === 'signln' || (b.t === 'pjtext' && !b.html)) {
    if (b.t !== 'signln') return null; const [a, z] = span(x => x.t === 'signln', x => x.t === 'pjtext' && !x.html); let zz = z; if (B[zz + 1] && B[zz + 1].t === 'pjtext' && !B[zz + 1].html) zz++;
    const S = B.slice(a, z + 1).filter(x => x.t === 'signln');
    return { a, z: zz, mode: 'sign', key: 'syl', date: (S.find(x => sgPlain(x.date)) || {}).date || '', st: { rows: S.map(x => Object.assign({ k: '', name: sgUnName(x.name), t: '', ck: '', dt: !!sgPlain(x.date) }, sgUnPos(x.role))), o: {} } };
  }
  if (sgIsLpCmt(b)) {
    const [a, z] = span(sgIsLpCmt), S = B.slice(a, z + 1);
    const dl = Math.max(0, ...S.map(x => (String(x.cap).split(/<br\s*\/?>/i).slice(1).filter(l => /^\s*\.{5,}\s*$/.test(sgPlain(l)))).length));
    return { a, z, mode: 'lp', key: 'lp', st: { rows: S.map(x => Object.assign({ k: '', name: sgUnName(x.name), t: sgPlain((/<b>([\s\S]*?)<\/b>/.exec(x.cap) || [])[1] || ''), ck: '', dt: !!sgPlain(x.date) }, sgUnPos(x.pos))), o: { dl } } };
  }
  if (sgIsLeaveTbl(b)) {
    const rows = []; let dl = 0;
    b.rows.forEach(R => R.forEach(c => {
      if (!/\(ลงชื่อ\)/.test(c || '')) return; const L = String(c).split(/<br\s*\/?>/i), si = L.findIndex(l => /\(ลงชื่อ\)/.test(l));
      const head = L.slice(0, si), t = sgPlain((/<b>([\s\S]*?)<\/b>/.exec(head.join('<br>')) || [])[1] || '');
      dl = Math.max(dl, head.filter(l => /^\s*\.{5,}\s*$/.test(sgPlain(l))).length);
      const ckh = head.map(l => l.replace(/<b>[\s\S]*?<\/b>/, '')).filter(l => /☐/.test(l)).join('<br>').trim();
      const tail = L.slice(si + 1), dt = tail.some(l => /^วันที่/.test(sgPlain(l))), posL = tail.slice(1).filter(l => !/^วันที่/.test(sgPlain(l)));
      rows.push(Object.assign({ k: '', name: sgUnName(tail[0] || ''), t, dt }, sgUnPos(posL.join('<br>')), sgUnCk(ckh)));
    }));
    return { a: i, z: i, mode: 'leave', key: 'leave', st: { rows, o: { lay: (b.rows[0] || []).length === 1 ? '1' : '2', dl } } };
  }
  return null;
}
function sgLink(rows) { const P = sgPeople(); rows.forEach(r => { const p = r.name && P.find(x => x.name === r.name); if (p) r.k = p.k; }); return rows; }
function sgEditOpen(id) {
  const G = sgGroup(id); if (!G) { toast('เลือกช่องผู้ลงนามก่อน'); return; } sgLink(G.st.rows);
  let d = $('#dSgE'); if (d) d.remove(); d = document.createElement('div'); d.id = 'dSgE'; d.className = 'dlg-back';
  d.innerHTML = `<div class="dlg" style="width:820px;max-height:92vh;overflow:auto"><h3>แก้ผู้ลงนาม</h3><p class="hint" style="margin:-4px 0 8px">แก้ เพิ่ม ลบ เรียงลำดับ แล้วกด “ใช้กับเอกสาร” · ช่องผู้ลงนามเดิมจะถูกแทนที่</p><div id="sgpE"></div><div class="actions"><button class="tb" id="sgEP" style="margin-right:auto">⚙︎ รายชื่อผู้ลงนาม</button><button class="tb" id="sgEN">ยกเลิก</button><button class="tb primary" id="sgEY">ใช้กับเอกสาร</button></div></div>`;
  document.body.appendChild(d); const box = $('#sgpE'); sgMount(box, G.mode, G.key, G.st);
  $('#sgEN').onclick = () => closeDlg('#dSgE'); $('#sgEP').onclick = () => { closeDlg('#dSgE'); openFormProfile(); };
  $('#sgEY').onclick = () => {
    const sg = sgRead(box), B = doc.blocks, H = sgGroup(id) || G; // ตำแหน่งปัจจุบัน
    let nb = G.mode === 'cmt' ? sgCmtBlocks(sg) : G.mode === 'sign' ? sgSignBlocks(sg, G.date) : G.mode === 'lp' ? sgLpBlocks(sg) : [sgLeaveTable(sg)].filter(Boolean);
    if (G.mode === 'leave' && nb[0]) { const o = B[H.a]; ['tfs', 'pad', 'id'].forEach(k => { if (o[k] !== undefined) nb[0][k] = o[k]; }); }
    if (doc.settings.pnStyle === 'thai') dgApply(nb, null, 'thai');
    B.splice(H.a, H.z - H.a + 1, ...nb); sgRemember(sg.save ? sg : null);
    closeDlg('#dSgE'); renderAll(); changed(true); if (nb[0] && typeof selectBlock === 'function') selectBlock(nb[0].id); toast(sg.rows.length ? `ใช้ผู้ลงนาม ${sg.rows.length} ท่านแล้ว` : 'ลบช่องผู้ลงนามแล้ว');
  };
  openDlg('#dSgE');
}
(function () {
  const _ei = extInspector;
  extInspector = function (b) {
    let h = _ei(b);
    if (b && (b.t === 'memocmt' || b.t === 'signln' || sgIsLpCmt(b) || sgIsLeaveTbl(b))) h += `<div class="ir"><button class="tb primary" style="width:100%" onclick="sgEditOpen('${b.id}')">✎ แก้ผู้ลงนาม…</button></div>`;
    return h;
  };
})();
(function () { // ตารางลงนามในใบลา: แผงตารางแยกแท็บ จึงวางปุ่มไว้บนสุดของแผง
  const _ri = refreshInspector;
  refreshInspector = function () {
    const r = _ri.apply(this, arguments);
    try { const b = curId && byId(curId), P = $('#insp'); if (P && sgIsLeaveTbl(b) && !P.querySelector('[onclick^="sgEditOpen"]')) { const d = document.createElement('div'); d.className = 'ir'; d.innerHTML = `<button class="tb primary" style="width:100%" onclick="sgEditOpen('${b.id}')">✎ แก้ผู้ลงนาม…</button>`; const h = P.querySelector('h4'); h ? h.after(d) : P.prepend(d); } } catch (e) { }
    return r;
  };
})();
(function () { // ปุ่ม ✎ ในแถบปุ่มข้างบล็อกผู้ลงนาม (หาง่ายกว่าแผงขวา)
  const _tb = toolButtons;
  toolButtons = function (b) {
    const h = _tb.apply(this, arguments);
    return b && (b.t === 'memocmt' || b.t === 'signln' || sgIsLpCmt(b) || sgIsLeaveTbl(b)) ? h.replace('<button data-act="del"', `<button data-act="sgedit" data-sgid="${b.id}" title="แก้ผู้ลงนาม">✎</button><button data-act="del"`) : h;
  };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button[data-act="sgedit"]'); if (!t) return; e.preventDefault(); e.stopPropagation(); sgEditOpen(t.dataset.sgid); }, true);
})();
