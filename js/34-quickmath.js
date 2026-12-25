'use strict';
/* ===================== พิมพ์สมการในบรรทัด (ระยะที่ 5 · 26 ธ.ค. 2569) =====================
   กด $ หรือ ⌘E ในข้อความ หรือคลิกสมการเดิม → กล่องเล็กใต้สมการ ผลขึ้นในหน้ากระดาษทันที
   · ตัวย่อแปลงเฉพาะสิ่งที่เพิ่งพิมพ์หน้าเคอร์เซอร์ (1/2 → \frac{1}{2}, x^2, sqrt, >=, pi …) ไม่แตะโค้ด LaTeX ที่มีอยู่แล้ว · ⌫ ทันทีหลังแปลง = คืนตามที่พิมพ์
   · Shift+Enter = บรรทัดใหม่ → \begin{aligned} จัดตรงเครื่องหมายเท่ากับเอง (สมการ aligned เดิมที่จัดต่างไปจะแก้เป็นโค้ดตรง ๆ ไม่ถูกจัดใหม่)
   · ใช้บ่อย: ★ เก็บใน localStorage npMxFav และซิงก์ Drive ของครู (appProperties np=mxfav) · npMxRec = นับการใช้ในเครื่องนี้ */
(function () {
  const css = document.createElement('style');
  css.textContent = `#flow .mx.qedit{background:#eaf2ff;box-shadow:0 0 0 2px #9cc3f7;border-radius:4px}#flow .mx.qedit.bad{box-shadow:0 0 0 2px #f0b9a8;background:#fff6f2}
#flow .mx .mxcur{display:inline-block;border-left:2px solid #1f6feb;margin:0 1px;animation:mxblink 1.05s steps(1) infinite}
#npQm{position:fixed;z-index:7200;display:none;width:460px;max-width:calc(100vw - 16px);box-sizing:border-box;background:#fff;border:1px solid var(--ui-line);border-radius:14px;box-shadow:0 12px 34px rgba(40,25,10,.2);padding:8px;font-family:var(--ui-font);font-size:15px}#npQm.on{display:block}
#npQm textarea{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ui-line);border-radius:9px;font:15px/1.5 ui-monospace,Menlo,Consolas,'THS',monospace;padding:5px 9px;resize:none;overflow:auto;max-height:150px}
#npQm .npqr{display:flex;gap:3px;flex-wrap:wrap;align-items:center;margin-top:6px}#npQm button{border:1px solid transparent;background:#f6f1ec;border-radius:7px;min-width:32px;height:30px;padding:0 7px;font:inherit;cursor:pointer;color:var(--ui-ink);white-space:nowrap}#npQm button:hover{background:#efe6dd}#npQm button.on{background:#e6eefc;color:#1d4ed8;border-color:#b9d0f5}#npQm button.go{background:var(--ui-accent,#7a3e10);color:#fff}#npQm .npqx{flex:1}
#mxBtns button small{line-height:1.5;margin-top:5px}#mxBtns button .katex,#npQm .npqg .katex,#npQm .npqf .katex{display:inline-block;padding:3px 0}#npQm .npqs .katex{font-size:1em}#npQm .npqg{display:none;margin-top:6px;border:1px solid #eee3da;border-radius:9px;max-height:190px;overflow:auto}#npQm .npqg.on{display:block}#npQm .npqg button{display:flex;gap:12px;align-items:center;justify-content:space-between;width:100%;height:auto;min-height:32px;background:none;border:0;border-radius:0;padding:4px 10px;text-align:left}#npQm .npqg button.on{background:#e6eefc}#npQm .npqg small{color:var(--ui-mute);font-size:14px}#npQm .npqg .katex{font-size:1.02em}
#npQm .npqf{display:none}#npQm .npqf.on{display:flex}#npQm .npqf button{height:auto;min-height:30px;max-width:210px;overflow:hidden;background:#fff;border-color:var(--ui-line)}#npQm .npqe{color:#b4532f;font-size:14px}`;
  document.head.appendChild(css);
  const IM = typeof IS_MAC !== 'undefined' && IS_MAC, K = IM ? '⌘' : 'Ctrl+', CUR = '\uE000';

  /* ---------- ตัวย่อ ---------- */
  const W = {}; 'alpha beta gamma delta epsilon theta lambda mu pi rho sigma tau phi omega Delta Omega Sigma Phi Theta Gamma sin cos tan cot sec csc arcsin arccos arctan log ln exp lim max min sum prod int cup cap subset subseteq notin times cdot div infty forall exists angle triangle perp parallel cong equiv approx ldots nabla partial det gcd'.split(' ').forEach(k => { W[k] = '\\' + k; });
  Object.assign(W, { inf: '\\infty', oo: '\\infty', xx: '\\times', pm: '\\pm', ne: '\\ne', le: '\\le', ge: '\\ge', isin: '\\in', to: '\\to', deg: '^{\\circ}', RR: '\\mathbb{R}', NN: '\\mathbb{N}', ZZ: '\\mathbb{Z}', QQ: '\\mathbb{Q}', CC: '\\mathbb{C}', emptyset: '\\varnothing', eps: '\\varepsilon' });
  const ST = { sqrt: ['\\sqrt{', '}'], cbrt: ['\\sqrt[3]{', '}'], vec: ['\\vec{', '}'], bar: ['\\overline{', '}'], hat: ['\\hat{', '}'], abs: ['\\left|', '\\right|'], floor: ['\\left\\lfloor ', '\\right\\rfloor'], ceil: ['\\left\\lceil ', '\\right\\rceil'], text: ['\\text{', '}'], frac: ['\\frac{', '}{}'] };
  const COMBO = [[/<->$/, '\\leftrightarrow '], [/\\le ?>$/, '\\Leftrightarrow '], [/<=$/, '\\le '], [/>=$/, '\\ge '], [/!=$/, '\\ne '], [/->$/, '\\to '], [/=>$/, '\\Rightarrow '], [/\+-$/, '\\pm '], [/~=$/, '\\approx '], [/\.\.\.$/, '\\ldots '], [/\*$/, '\\cdot ']];
  const OPC = new Set('cdot times div pm mp le ge leq geq ne neq approx equiv sim cong to Rightarrow Leftrightarrow leftrightarrow in notin cup cap subset subseteq setminus wedge vee mid quad qquad ldots cdots circ sum int prod lim left right'.split(' '));
  const back = (s, i, o, c) => { let d = 0; for (; i >= 0; i--) { if (s[i - 1] === '\\' && (s[i] === '{' || s[i] === '}')) { i--; continue; } if (s[i] === c) d++; else if (s[i] === o && !--d) return i; } return -1; };
  // หน่วยก่อนเคอร์เซอร์ที่จะเป็นตัวเศษ
  function atom(S) {
    let i = S.length;
    while (i > 0) {
      const s = S.slice(0, i), ch = s[i - 1]; let m;
      if ((m = /\\([a-zA-Z]+) ?$/.exec(s))) { if (OPC.has(m[1])) break; i = m.index; continue; }
      if ((m = /\\right(\\?[)\]|}]|\\r[a-z]+)$/.exec(s))) { let d = 0, k = -1; for (const x of [...s.matchAll(/\\(left|right)(?![a-z])/g)].reverse()) { d += x[1] === 'right' ? 1 : -1; if (!d) { k = x.index; break; } } if (k < 0) break; i = k; continue; }
      if (ch === '}') { let k = back(s, i - 1, '{', '}'); if (k < 0) break; if (/[\^_]/.test(s[k - 1] || '')) k--; else if (s[k - 1] === ']') { const b = back(s, k - 1, '[', ']'); if (b >= 0) k = b; } i = k; continue; }
      if (ch === ')' || ch === ']') { const k = back(s, i - 1, ch === ')' ? '(' : '[', ch); if (k < 0) break; i = k; continue; }
      if (/[A-Za-z0-9.!'^_๐-๙]/.test(ch)) { i--; continue; } break;
    }
    return S.slice(i);
  }
  const strip = a => a[0] === '(' && a.endsWith(')') && back(a, a.length - 1, '(', ')') === 0 ? a.slice(1, -1) : a;
  const inText = L => { const k = L.lastIndexOf('\\text'); return k >= 0 && /^\\text[a-z]*\{/.test(L.slice(k)) && !L.slice(k).includes('}'); };
  const bal = s => { let d = 0; for (const c of s) { if (c === '(') d++; else if (c === ')') d--; } return d === 0; };
  /* พิมพ์อักขระ c ระหว่าง L|R → {L,R} · slots = ช่องที่ตัวย่อเปิดให้ (r = จำนวนอักขระท้ายช่องถึงท้ายข้อความ, l = ต้นช่อง) */
  function type(L, R, c, slots) {
    while (slots.length) { const s = slots[slots.length - 1]; if (R.length < s.r || L.length < s.l || !R.slice(R.length - s.r).startsWith(s.c)) slots.pop(); else break; }
    if (inText(L)) { const s = slots[slots.length - 1]; if (c === '}' && s && s.k === 'text' && R.length === s.r) { slots.pop(); return { L: L + '}', R: R.slice(1) }; } return { L: L + c, R }; }
    const from = () => slots.length ? slots[slots.length - 1].l : 0, open = (a, b, k, x) => { L += a; slots.push(Object.assign({ l: L.length, r: R.length + b.length, c: b, k }, x)); R = b + R; }, leave = () => { const s = slots.pop(); if (s.u !== undefined) L = L.slice(0, s.l) + strip(L.slice(s.l)); L += s.c.startsWith('}{}') ? '}{' : s.c; R = R.slice(s.c.length); if (s.c === '}{}') { slots.push({ l: L.length, r: R.length + 1, c: '}', k: 'den' }); R = '}' + R; } };
    // คำย่อ
    if (!/[a-zA-Z\\]/.test(c)) { const m = /(?:^|[^a-zA-Z\\])([a-zA-Z]{2,})$/.exec(L); if (m && L.length - m[1].length >= from()) { const w = m[1], B = L.slice(0, -w.length); if (ST[w]) { L = B; open(ST[w][0], ST[w][1], w === 'text' ? 'text' : 'den'); if (c === ' ') return { L, R }; if (c === '(' && w !== 'text') { slots[slots.length - 1].p = 1; return { L, R }; } } else if (W[w]) { L = B + W[w]; if (c === ' ') return { L: L + (/[a-zA-Z]$/.test(L) ? ' ' : ''), R }; } } }
    // ออกจากช่อง
    for (let g = 0; g < 9 && slots.length; g++) {
      const s = slots[slots.length - 1]; if (R.length !== s.r) break; const t = L.slice(s.l);
      if (s.p) { if (c === ')' && bal(t)) { leave(); return { L, R }; } break; }
      if (s.b) { if (c === '}' && back('{' + t + '}', t.length + 1, '{', '}') === 0) { leave(); return { L, R }; } break; }
      if (!t) { if (c === '(' && s.u === undefined) { s.p = 1; return { L, R }; } if (c === '{') { s.b = 1; return { L, R }; } if (c === '/' && s.u !== undefined) { slots.pop(); return { L: L.slice(0, s.u) + s.a + '/', R: R.slice(1) }; } if (c === ' ') return { L, R }; break; }
      if (!bal(t)) break; if (c === ' ' || c === '}') { leave(); return { L, R }; }
      const sup = s.k === '^' || s.k === '_'; if (/[+\-=<>,;)\]*~!]/.test(c) && !(c === '!' && !sup) || ((sup || s.u !== undefined) && c === '/') || (s.k === '_' && c === '^') || (s.k === '^' && c === '_') || (sup && /[a-zA-Z]/.test(c) && /^-?\d+$/.test(t)) || (c === '>' )) { leave(); continue; } break;
    }
    if (c === '/') { const a = atom(L.slice(from())); if (a && !/[\^_]$/.test(a)) { const u = L.length - a.length; L = L.slice(0, u); open('\\frac{' + strip(a) + '}{', '}', 'den', { u, a }); return { L, R }; } }
    if ((c === '^' || c === '_') && L.length > from()) { open(c + '{', '}', c); return { L, R }; }
    if (c === '^' || c === '_') { open(c + '{', '}', c); return { L, R }; }
    L += c; const f = from(), tail = L.slice(f); for (const [r, x] of COMBO) if (r.test(tail)) { L = L.slice(0, f) + tail.replace(r, () => x); break; }
    return { L, R };
  }

  /* ---------- หลายบรรทัด: จัดตรงเครื่องหมายเท่ากับ ---------- */
  const REL = /^(?:=|<|>|\\(?:le|ge|leq|geq|ne|neq|approx|equiv|sim|simeq|cong|propto|in|notin|subseteq?)(?![a-zA-Z]))/, nows = s => s.replace(/\s+/g, ''), GAP = '[3pt]';
  function amp(t) { if (/(^|[^\\])&/.test(t) && !/\\begin\{/.test(t)) return t; let d = 0; for (let i = 0; i < t.length; i++) { if (/^\\(begin|left)(?![a-z])/.test(t.slice(i))) { d++; i += 4; continue; } if (/^\\(end|right)(?![a-z])/.test(t.slice(i))) { d--; i += 3; continue; } if (t[i] === '\\' && /[{}\\]/.test(t[i + 1] || '')) { i++; continue; } if (t[i] === '{') d++; else if (t[i] === '}') d--; else if (!d && REL.test(t.slice(i))) return t.slice(0, i) + '&' + t.slice(i); } return '&' + t; }
  function splitRows(t) { const o = [], g = []; let d = 0, a = ''; for (let i = 0; i < t.length; i++) { const m = /^\\(begin|end)\{/.exec(t.slice(i)); if (m) d += m[1] === 'begin' ? 1 : -1; if (t[i] === '\\' && t[i + 1] === '\\' && !d) { const q = /^\\\\\s*(\[[^\]]*\])?/.exec(t.slice(i)); o.push(a); g.push(q[1] || ''); a = ''; i += q[0].length - 1; continue; } if (t[i] === '\\') { a += t[i] + (t[i + 1] || ''); if (t[i + 1] === '{') { } i++; continue; } if (t[i] === '{') d++; else if (t[i] === '}') d--; a += t[i]; } o.push(a); return { rows: o, gaps: g }; }
  // อักษรไทยในสมการ → \text{…}
  const thai = t => t.split(/(\\(?:text|textbf|textit|mathrm|operatorname|colorbox)\{(?:[^{}]|\{[^{}]*\})*\})/).map((s, i) => i % 2 ? s : s.replace(/ ?[ก-๙]+(?:[ .]*[ก-๙]+)* ?/g, m => `\\text{${m}}`)).join('');
  function join(v, gap = GAP) { const L = v.split('\n').map(x => x.trim()).filter(x => x && x !== CUR || x === CUR); const A = L.filter(x => x); if (A.length < 2) return thai(A[0] || ''); return '\\begin{aligned}' + A.map(x => amp(thai(x))).join(' \\\\' + gap + ' ') + '\\end{aligned}'; }
  function unjoin(t) { const m = /^\s*\\begin\{aligned\}([\s\S]*)\\end\{aligned\}\s*$/.exec(t); if (!m) return { v: t, raw: /\n/.test(t) }; const { rows, gaps } = splitRows(m[1]); if (new Set(gaps).size > 1 || rows.length < 2) return { v: t, raw: true }; const gap = gaps[0], v = rows.map(r => { r = r.trim(); const s = r.replace(/(^|[^\\])&/, '$1').trim(); return nows(amp(s)) === nows(r) ? s : r; }).join('\n'); return nows(join(v, gap)) === nows(t) ? { v, gap } : { v: t, raw: true }; }
  window.npAlign = v => join(v);
  // แต่งให้สวย (เฉพาะสมการใหม่): วงเล็บสูงตามเนื้อหา · เว้นก่อน dx
  function pretty(t) {
    if (/\\int/.test(t)) t = t.replace(/([^\\{,;\s/])\s*(?<!\\[a-zA-Z]*)\bd([xyztu])(?![a-zA-Z{^_])/g, (m, a, b, i, all) => /\\$/.test(all.slice(0, i + 1)) ? m : `${a}\\,d${b}`).replace(/(\d|[a-z}])d([xyztu])$/, '$1\\,d$2');
    const TALL = /\\(?:d?frac|sum|int|prod|binom|begin|sqrt\{\\d?frac)/, st = [], P = []; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '\\') { const m = /^\\(?:left|right|[bB]ig+[lrm]?)\s*\\?[()[\].|]/.exec(t.slice(i)); i += m ? m[0].length - 1 : 1; continue; } if (c === '(' || c === '[' || c === '{') st.push([c, i]); else if (c === ')' || c === ']' || c === '}') { const k = st[st.length - 1]; if (k && { '(': ')', '[': ']', '{': '}' }[k[0]] === c) { st.pop(); if (c !== '}') { const q = t.slice(k[1] + 1, i); if (TALL.test(q) && !/(^|[^\\])&|\\\\/.test(q) && !/\\(?:sqrt|xrightarrow|xleftarrow|\\)\s*$/.test(t.slice(0, k[1]))) P.push([k[1], '\\left'], [i, '\\right']); } } else if (k && c !== '}') { } } }
    P.sort((a, b) => b[0] - a[0]).forEach(([i, s]) => { t = t.slice(0, i) + s + t.slice(i); }); return t;
  }
  const tidy = t => t.replace(/[\^_]\{\s*\}/g, '').replace(/\s+$/, '').trim();

  /* ---------- สูตรที่ใช้บ่อย ---------- */
  const F = [['สูตรกำลังสอง', 'x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}'], ['กำลังสองสมบูรณ์ บวก', '(a+b)^{2}=a^{2}+2ab+b^{2}'], ['กำลังสองสมบูรณ์ ลบ', '(a-b)^{2}=a^{2}-2ab+b^{2}'], ['ผลต่างกำลังสอง', 'a^{2}-b^{2}=(a-b)(a+b)'], ['ผลบวกกำลังสาม', 'a^{3}+b^{3}=(a+b)(a^{2}-ab+b^{2})'], ['ผลต่างกำลังสาม', 'a^{3}-b^{3}=(a-b)(a^{2}+ab+b^{2})'],
    ['เซตแบบบอกเงื่อนไข', '\\Bigl\\{\\,x\\;\\Bigm|\\;{}\\,\\Bigr\\}'], ['จำนวนสมาชิกยูเนียน', 'n(A\\cup B)=n(A)+n(B)-n(A\\cap B)'], ['ฟังก์ชันแบ่งช่วง', 'f(x)=\\begin{cases}{}&\\text{เมื่อ }{}\\\\{}&\\text{เมื่อ }{}\\end{cases}'], ['ลอการิทึม เปลี่ยนฐาน', '\\log_{a}x=\\frac{\\log_{b}x}{\\log_{b}a}'],
    ['เอกลักษณ์ตรีโกณ', '\\sin^{2}\\theta+\\cos^{2}\\theta=1'], ['กฎของไซน์', '\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}'], ['กฎของโคไซน์', 'a^{2}=b^{2}+c^{2}-2bc\\cos A'], ['ไซน์ผลบวกมุม', '\\sin(A+B)=\\sin A\\cos B+\\cos A\\sin B'], ['โคไซน์ผลบวกมุม', '\\cos(A+B)=\\cos A\\cos B-\\sin A\\sin B'],
    ['ระยะทางระหว่างจุด', '\\sqrt{(x_{2}-x_{1})^{2}+(y_{2}-y_{1})^{2}}'], ['ความชัน', 'm=\\frac{y_{2}-y_{1}}{x_{2}-x_{1}}'], ['เรียงสับเปลี่ยน', 'P_{n,r}=\\frac{n!}{(n-r)!}'], ['จัดหมู่', 'C_{n,r}=\\frac{n!}{r!(n-r)!}'], ['ความน่าจะเป็น', 'P(E)=\\frac{n(E)}{n(S)}'],
    ['พจน์ที่ n เลขคณิต', 'a_{n}=a_{1}+(n-1)d'], ['พจน์ที่ n เรขาคณิต', 'a_{n}=a_{1}r^{n-1}'], ['อนุกรมเลขคณิต', 'S_{n}=\\frac{n}{2}(a_{1}+a_{n})'], ['อนุกรมเรขาคณิต', 'S_{n}=\\frac{a_{1}(1-r^{n})}{1-r}'], ['อนุกรมเรขาคณิตอนันต์', 'S=\\frac{a_{1}}{1-r}'],
    ['ลิมิต', '\\lim_{x\\to {}}{}'], ['นิยามอนุพันธ์', "f'(x)=\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}"], ['อนุพันธ์ผลคูณ', "(fg)'=f'g+fg'"], ['อนุพันธ์ผลหาร', "\\left(\\frac{f}{g}\\right)'=\\frac{f'g-fg'}{g^{2}}"], ['ปริพันธ์กำลัง', '\\int x^{n}\\,dx=\\frac{x^{n+1}}{n+1}+C'], ['ปริพันธ์จำกัดเขต', '\\int_{{}}^{{}}{}\\,dx'],
    ['ค่าเฉลี่ยเลขคณิต', '\\bar{x}=\\frac{\\sum_{i=1}^{n}x_{i}}{n}'], ['ส่วนเบี่ยงเบนมาตรฐาน', 's=\\sqrt{\\frac{\\sum_{i=1}^{n}(x_{i}-\\bar{x})^{2}}{n-1}}'], ['เมทริกซ์ 2×2', '\\begin{bmatrix}{}&{}\\\\{}&{}\\end{bmatrix}'], ['เมทริกซ์ 3×3', '\\begin{bmatrix}{}&{}&{}\\\\{}&{}&{}\\\\{}&{}&{}\\end{bmatrix}'], ['อินเวอร์ส 2×2', 'A^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix}d&-b\\\\-c&a\\end{bmatrix}'],
    ['กฎข้อสองของนิวตัน', '\\sum\\vec{F}=m\\vec{a}'], ['การเคลื่อนที่แนวตรง', 's=ut+\\frac{1}{2}at^{2}']];
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  let fav = ld('npMxFav', { mod: 0, L: [] }), CAT = null;
  const show = x => x.replace(/\{\}/g, '{\\square}'), kk = x => { try { return katex.renderToString('\\displaystyle ' + show(x), { throwOnError: true, strict: false }); } catch (e) { return esc(x); } };
  const catFill = () => { if (!CAT) return; CAT[2].splice(0, CAT[2].length, ...fav.L.map(x => [show(x), x, '★ ของฉัน']), ...F.map(([n, x]) => [show(x).replace(/\\frac/g, '\\dfrac'), x, n])); if (MXCAT[mxCat] === CAT && $('#dMath').classList.contains('open')) showCat(); };
  function favSet(x, on) { x = x.trim(); if (!x) return; fav.L = fav.L.filter(y => y !== x); if (on) fav.L.unshift(x); fav.mod = Date.now(); sv('npMxFav', fav); catFill(); push(); }
  const used = x => { if (x.length < 8 || x.length > 160) return; const r = ld('npMxRec', {}); const o = r[x] || [0, 0]; r[x] = [o[0] + 1, Date.now()]; const E = Object.entries(r).sort((a, b) => b[1][1] - a[1][1]).slice(0, 60); sv('npMxRec', Object.fromEntries(E)); };
  const often = () => Object.entries(ld('npMxRec', {})).filter(([x, v]) => v[0] > 1 && !fav.L.includes(x)).sort((a, b) => b[1][0] - a[1][0]).map(e => e[0]);
  // ซิงก์ ★ ระหว่าง Mac กับ iPad ผ่าน Drive ของครู (ไฟล์ใหม่กว่าชนะ)
  let pt = 0, fid = null; const on = () => { try { return typeof tpOn === 'function' && tpOn(); } catch (e) { return false; } };
  async function find() { const r = await gd(DRIVE + '?' + gq({ q: "appProperties has { key='np' and value='mxfav' } and trashed=false", fields: 'files(id)', spaces: 'drive', pageSize: 1 })); fid = r.files && r.files[0] ? r.files[0].id : null; return fid; }
  function push() { clearTimeout(pt); pt = setTimeout(async () => { if (!on()) return; try { if (!fid) await find(); const md = { name: 'สมการที่ใช้บ่อย.npmxfav', mimeType: 'application/json', appProperties: { np: 'mxfav' } }; if (!fid) md.parents = [await ensureRoot()]; const r = await tpUpload(fid || '', md, fav); fid = r.id || fid; } catch (e) { console.warn('mxfav', e); } }, 1500); }
  let pulled = 0; async function pull() { if (!on() || Date.now() - pulled < 6e5) return; pulled = Date.now(); try { if (!await find()) { if (fav.L.length) push(); return; } const o = await gd(DRIVE + '/' + fid + '?alt=media'); if (o && Array.isArray(o.L)) { if (o.mod > fav.mod) { fav = o; sv('npMxFav', fav); catFill(); } else if (o.mod < fav.mod) push(); } } catch (e) { console.warn('mxfav', e); } }

  /* ---------- กล่องพิมพ์ ---------- */
  const B = document.createElement('div'); B.id = 'npQm'; B.setAttribute('role', 'dialog'); B.setAttribute('aria-label', 'พิมพ์สมการ');
  const SY = [['\\frac{\\square}{\\square}', '\\frac{}{}', 'เศษส่วน'], ['\\sqrt{\\square}', '\\sqrt{}', 'ราก'], ['x^{\\square}', '^{}', 'ยกกำลัง'], ['x_{\\square}', '_{}', 'ตัวห้อย'], ['(\\,)', '({})', 'วงเล็บ'], ['\\pm', '\\pm ', ''], ['\\le', '\\le ', ''], ['\\ge', '\\ge ', ''], ['\\ne', '\\ne ', ''], ['\\pi', '\\pi ', ''], ['\\theta', '\\theta ', ''], ['\\infty', '\\infty ', ''], ['\\int', '\\int_{}^{}', 'ปริพันธ์'], ['\\sum', '\\sum_{}^{}', 'ผลบวก'], ['\\lim', '\\lim_{}', 'ลิมิต']];
  B.innerHTML = `<textarea rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="โค้ดสมการ" placeholder="เช่น 1/2  x^2  sqrt(x+1)  >=  หรือพิมพ์ชื่อสูตร"></textarea><div class="npqg" role="listbox"></div><div class="npqr npqf"></div><div class="npqr npqs">${SY.map((s, i) => `<button data-s="${i}" title="${s[2] || s[1].trim()}">${kk(s[0])}</button>`).join('')}</div>
<div class="npqr"><button data-a="nl" title="Shift+Enter">↵ บรรทัดใหม่</button><button data-a="disp" title="แยกบรรทัด กึ่งกลาง">▣ แยกบรรทัด</button><button data-a="eq" title="ใส่เลขสมการ">(1)</button><button data-a="fav" title="เก็บไว้ในสมการที่ใช้บ่อย">☆</button><span class="npqx npqe"></span><button data-a="full" title="ตัวแก้สมการแบบเต็ม">⤢</button><button data-a="del" title="ลบสมการ">🗑</button><button data-a="ok" class="go" title="Enter">เสร็จ</button></div>`;
  document.body.appendChild(B); const T = $('textarea', B), SG = $('.npqg', B); let Q = null, sg = null;
  B.addEventListener('mousedown', e => { if (e.target !== T) e.preventDefault(); });
  const val = v => Q.raw ? v : join(v, Q.gap || GAP);
  function place() { if (!Q || !Q.sp.isConnected) return; const r = Q.sp.getBoundingClientRect(), w = B.offsetWidth, h = B.offsetHeight, vv = window.visualViewport, H = vv ? vv.height + vv.offsetTop : innerHeight; B.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left - 10)) + 'px'; B.style.top = (r.bottom + 10 + h > H - 6 && r.top - h - 10 > 60 ? r.top - h - 10 : Math.min(r.bottom + 10, H - h - 6)) + 'px'; }
  function draw() {
    const v = T.value, p = T.selectionStart, sp = Q.sp; if (!Q.H[Q.hi] || Q.H[Q.hi].v !== v) { Q.H.length = Q.hi + 1; Q.H.push({ v, p }); Q.hi++; } T.rows = Math.min(6, v.split('\n').length); const o = { throwOnError: true, displayMode: false, strict: false, trust: c => c.command === '\\htmlClass' }, ts = { ts: sp.dataset.ts === '1' }, sq = x => x.replace(new RegExp(`\\{(${CUR}?)\\}`, 'g'), '{$1\\square}'); let ok = false;
    const mid = !/\\[a-zA-Z]*$/.test(v.slice(0, p)) && p === T.selectionEnd; const tries = []; if (mid) tries.push(sq(val(v.slice(0, p) + CUR + v.slice(p))).replace(CUR, '\\htmlClass{mxcur}{\\rule{0px}{0.9em}}')); tries.push(sq(val(v)));
    for (const t of tries) { try { katex.render(texFor(t || '\\square', ts), sp, o); ok = true; break; } catch (e) { } } if (ok) stretchInts(sp); sp.classList.toggle('bad', !ok); $('.npqe', B).textContent = ok ? '' : 'ยังพิมพ์ไม่ครบ';
    sp.classList.toggle('disp', !!Q.disp); $('[data-a=disp]', B).classList.toggle('on', !!Q.disp); $('[data-a=eq]', B).classList.toggle('on', !!Q.eq); const f = fav.L.includes(tidy(val(v))); $('[data-a=fav]', B).textContent = f ? '★' : '☆'; $('[data-a=fav]', B).classList.toggle('on', f);
    sugg(); const E = !v.trim() ? fav.L.concat(often()).slice(0, 8) : []; const fv = $('.npqf', B); fv.classList.toggle('on', E.length > 0); fv.innerHTML = E.map(x => `<button data-f="${esc(x)}">${kk(x)}</button>`).join(''); place();
  }
  function sugg() {
    const L = T.value.slice(0, T.selectionStart); let m, A = [];
    if ((m = /\\([a-zA-Z]{1,})$/.exec(L))) { const q = m[1], S = new Set(); MXCAT.forEach(c => { if (Array.isArray(c[2]) && c !== CAT) c[2].forEach(x => { const k = /^\\([a-zA-Z]+)/.exec(x[1]); if (k && k[1].startsWith(q) && k[1] !== q && !S.has(x[1])) { S.add(x[1]); A.push({ x: x[1], n: x[1].trim().replace(/\{\}/g, '{ }'), d: x[0] }); } }); }); A = A.slice(0, 6); }
    else if (!inText(L) && (m = /([ก-๙][ก-๙ 0-9]*)$/.exec(L)) && m[1].length > 1) { const q = m[1].trim(); A = F.filter(f => f[0].replace(/\s/g, '').includes(q.replace(/\s/g, ''))).slice(0, 6).map(f => ({ x: f[1], n: f[0], d: f[1] })); }
    if (!A.length) { sg = null; SG.classList.remove('on'); return; } sg = { A, i: 0, moved: false, len: m[0].length }; SG.innerHTML = A.map((a, i) => `<button role="option" data-g="${i}" class="${i ? '' : 'on'}"><span>${kk(a.d)}</span><small>${esc(a.n)}${i ? '' : ' · Tab'}</small></button>`).join(''); SG.classList.add('on');
  }
  function set(L, R) { T.value = L + R; T.selectionStart = T.selectionEnd = L.length; Q.prev = T.value; draw(); }
  function ins(x, del = 0) { const p = T.selectionStart, L = T.value.slice(0, p - del), sel = del ? '' : T.value.slice(p, T.selectionEnd), R = T.value.slice(T.selectionEnd); let t = x; if (sel) t = t.replace('{}', () => '{' + sel + '}'); if (t === '({})') t = '(' + CUR + ')'; let k = t.indexOf(CUR); if (k >= 0) { t = t.replace(CUR, ''); set(L + t.slice(0, k), t.slice(k) + R); return; } k = t.indexOf('{}'); if (k >= 0) { const a = L + t.slice(0, k + 1), b = t.slice(k + 1) + R; Q.slots.push({ l: a.length, r: b.length, c: '}', k: /\^$/.test(t.slice(0, k)) ? '^' : /_$/.test(t.slice(0, k)) ? '_' : 'den' }); set(a, b); } else set(L + t + (/\\[a-zA-Z]+$/.test(t) && /^[a-zA-Z]/.test(R) ? ' ' : ''), R); }
  function pickSg(i) { const a = sg && sg.A[i]; if (!a) return; ins(a.x, sg.len); }
  T.addEventListener('input', e => {
    if (!Q) return; const v = T.value, p = T.selectionStart; let c = e.data;
    if (e.inputType === 'insertText' && c && c.length === 1 && !e.isComposing) { c = { '’': "'", '‘': "'", '′': "'", '“': '"', '”': '"', '–': '-', '—': '-', '×': '\\times ', '÷': '\\div ', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', 'π': '\\pi ', '√': '√' }[c] || c; const L = v.slice(0, p - 1), R = v.slice(p); if (c === '$') { T.value = L + R; T.selectionStart = T.selectionEnd = L.length; return commit(1); } if (c === '√') { T.value = L + R; T.selectionStart = T.selectionEnd = L.length; return ins('\\sqrt{}'); } if (c.length > 1) return set(L + c, R);
      if (!Q.raw) { const nl = L.lastIndexOf('\n') + 1, S0 = JSON.stringify(Q.slots), r = type(L, R, c, Q.slots); if (r.L.length < nl) { } if (r.L + r.R !== v || r.L.length !== p) { Q.undo = { v: r.L + r.R, p: r.L.length, L: L + c, R }; T.value = r.L + r.R; T.selectionStart = T.selectionEnd = r.L.length; } else Q.undo = null; } }
    else Q.undo = null; draw();
  });
  T.addEventListener('keydown', e => {
    if (!Q || e.isComposing) return; if ((e.metaKey || e.ctrlKey) && /^Key[SPOF]$/.test(e.code)) { commit(1); return; } e.stopPropagation(); const k = e.key, p = T.selectionStart, v = T.value, one = p === T.selectionEnd, M = e.metaKey || e.ctrlKey; const eat = () => { e.preventDefault(); };
    if (sg && (k === 'ArrowDown' || k === 'ArrowUp')) { eat(); sg.moved = true; sg.i = (sg.i + (k === 'ArrowDown' ? 1 : -1) + sg.A.length) % sg.A.length; $$('button', SG).forEach((b, i) => { b.classList.toggle('on', i === sg.i); if (i === sg.i) b.scrollIntoView({ block: 'nearest' }); }); return; }
    if (k === 'Escape') { eat(); if (sg) { sg = null; SG.classList.remove('on'); return; } return cancel(); }
    if (k === 'Enter') { eat(); if (e.shiftKey || e.altKey) return newline(); if (sg && sg.moved) return pickSg(sg.i); return commit(1); }
    if (k === 'Tab') { eat(); if (sg && !e.shiftKey) return pickSg(sg.i); const R = v.slice(p); if (e.shiftKey) { const a = v.lastIndexOf('{}', p - 2); if (a >= 0) { T.selectionStart = T.selectionEnd = a + 1; draw(); } return; } let a = v.indexOf('{}', v.slice(p - 1, p + 1) === '{}' ? p + 1 : p); if (a >= 0) { T.selectionStart = T.selectionEnd = a + 1; Q.slots.push({ l: a + 1, r: v.length - a - 1, c: '}', k: /[\^_]/.test(v[a - 1]) ? v[a - 1] : 'den' }); return draw(); } const b = R.search(/\}/); if (b >= 0) { T.selectionStart = T.selectionEnd = p + b + 1; return draw(); } return commit(1); }
    if (k === 'ArrowRight' && one && p === v.length && !M && !e.shiftKey) { eat(); return commit(1); } if (k === 'ArrowLeft' && one && p === 0 && !M && !e.shiftKey) { eat(); return commit(-1); }
    if (k === 'Backspace' && one && !M && !e.altKey) { const u = Q.undo; if (u && v === u.v && p === u.p) { eat(); Q.undo = null; Q.slots = []; T.value = u.L + u.R; T.selectionStart = T.selectionEnd = u.L.length; return draw(); } if (!v) { eat(); return cancel(true); } const L = v.slice(0, p), R = v.slice(p); if (R[0] === '}' && L.endsWith('{')) { let m; if ((m = /\\frac\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}\{$/.exec(L))) { eat(); return set(L.slice(0, m.index) + m[1], R.slice(1)); } if ((m = /(?:[\^_]|\\[a-zA-Z]+(?:\[\d*\])?)\{$/.exec(L)) && !/^\}\{/.test(R)) { eat(); return set(L.slice(0, m.index), R.slice(1)); } } }
    if (M && e.code === 'KeyZ' && !e.altKey) { eat(); const H = Q.H; if (e.shiftKey ? Q.hi < H.length - 1 : Q.hi > 0) { Q.hi += e.shiftKey ? 1 : -1; T.value = H[Q.hi].v; T.selectionStart = T.selectionEnd = H[Q.hi].p; Q.slots = []; Q.undo = null; draw(); } return; }
    if (M && e.code === 'KeyE') { eat(); return commit(1); }
  });
  ['keyup', 'click'].forEach(ev => T.addEventListener(ev, e => { if (Q && (ev === 'click' || /^(Arrow|Home|End)/.test(e.key)) && !sg) draw(); }));
  // ปิดช่องที่ตัวย่อเปิดค้างไว้ และแปลงคำย่อคำสุดท้าย ก่อนขึ้นบรรทัดใหม่หรือจบ
  function settle(v, p, slots) {
    let L = v.slice(0, p), R = v.slice(p); for (let g = 0; g < 9 && slots.length; g++) { const n = slots.length, q = slots.map(x => ({ ...x })), r = type(L, R, ' ', q); if (q.length >= n) break; if (r.L.length + r.R.length > L.length + R.length + 40) break; L = r.L; R = r.R; slots.splice(0, 99, ...q); }
    const m = /(?:^|[^a-zA-Z\\])([a-zA-Z]{2,})$/.exec(L); if (m && W[m[1]] && !inText(L)) L = L.slice(0, -m[1].length) + W[m[1]] + (/^[a-zA-Z]/.test(R) ? ' ' : ''); return { L, R };
  }
  function newline() { let p = T.selectionStart; if (!Q.raw) { const e = settle(T.value, p, Q.slots); let d = 0; for (let i = e.L.lastIndexOf('\n') + 1; i < e.L.length; i++) { if (e.L[i] === '\\') i++; else if (e.L[i] === '{') d++; else if (e.L[i] === '}') d--; } while (d > 0 && e.R) { if (e.R[0] === '{') d++; else if (e.R[0] === '}') d--; e.L += e.R[0]; e.R = e.R.slice(1); } T.value = e.L + e.R; p = e.L.length; T.selectionStart = T.selectionEnd = p; Q.slots = []; } T.setRangeText('\n', p, T.selectionEnd, 'end'); if (!Q.raw) Q.disp = true; Q.undo = null; draw(); }
  B.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !Q) return; const d = b.dataset; if (d.s) ins(SY[+d.s][1]); else if (d.g) pickSg(+d.g); else if (d.f) { const u = unjoin(d.f); Q.raw = u.raw; Q.gap = u.gap; if (/\n/.test(u.v)) Q.disp = true; T.value = ''; if (u.v.includes('{}')) ins(u.v); else set(u.v, ''); } else if (d.a === 'nl') newline(); else if (d.a === 'disp') { Q.disp = !Q.disp; if (!Q.disp) Q.eq = null; draw(); } else if (d.a === 'eq') { Q.eq = Q.eq ? null : (Q.o.eq || 'q' + Math.random().toString(36).slice(2, 9)); if (Q.eq) Q.disp = true; draw(); } else if (d.a === 'fav') { const x = tidy(val(T.value)); if (x) { const was = fav.L.includes(x); favSet(x, !was); toast(was ? 'เอาออกจากสมการที่ใช้บ่อยแล้ว' : 'เก็บไว้ในสมการที่ใช้บ่อยแล้ว'); draw(); } } else if (d.a === 'full') { const s = commit(0); if (s) openMath(s); return; } else if (d.a === 'del') { T.value = ''; commit(1); return; } else if (d.a === 'ok') { commit(1); return; } T.focus({ preventScroll: true }); });

  /* ---------- เปิด / จบ ---------- */
  function caret(sp, dir, keep) { const ed = sp.closest('[contenteditable="true"]'); if (!ed) return; let n = dir < 0 ? sp.previousSibling : sp.nextSibling; const r = document.createRange(); if (dir < 0) { if (n && n.nodeType === 3) r.setStart(n, n.length); else r.setStartBefore(sp); } else if (keep && (!n || n.nodeType !== 3 || !n.length)) r.setStartAfter(sp); else { if (!n || n.nodeType !== 3) { n = document.createTextNode(' '); sp.after(n); } else if (!n.length) n.nodeValue = ' '; r.setStart(n, /^\s/.test(n.nodeValue) && Q0.auto ? 1 : 0); } r.collapse(true); ed.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r.cloneRange(); }
  let Q0 = {}, eatSp = null;
  function open(sp) {
    if (Q) commit(0); pull(); let ed, isNew = !sp;
    if (isNew) { const s = getSelection(), a = s.rangeCount && s.anchorNode, r = a && (a.nodeType === 1 ? a : a.parentElement).closest('#flow [contenteditable="true"]') ? s.getRangeAt(0).cloneRange() : lastRange, n = r && r.startContainer; ed = n && n.isConnected && (n.nodeType === 1 ? n : n.parentElement).closest('#flow [contenteditable="true"]'); if (!ed) { toast('คลิกตำแหน่งในข้อความก่อน'); return false; } sp = mkMath(''); const t = r.toString(); if (t && t.length < 120 && !/\n/.test(t)) sp.dataset.tex = t.trim(); r.deleteContents(); r.insertNode(sp); } else ed = sp.closest('#flow [contenteditable="true"]'); if (!ed) return false;
    const tex = sp.dataset.tex || '', u = unjoin(tex); Q = { sp, ed, isNew, raw: !!u.raw, gap: u.gap, disp: sp.dataset.disp === '1', eq: sp.dataset.eq || null, o: { tex, disp: sp.dataset.disp === '1', eq: sp.dataset.eq || null }, slots: [], undo: null, v0: u.v, H: [], hi: -1 };
    sp.classList.add('qedit'); T.value = u.v; B.classList.add('on'); draw(); T.focus({ preventScroll: true }); T.selectionStart = T.selectionEnd = T.value.length; draw(); return true;
  }
  function close() { B.classList.remove('on'); SG.classList.remove('on'); sg = null; if (Q) Q.sp.classList.remove('qedit', 'bad'); }
  function done(q) { if (q.ed.isConnected) { renderMath(q.ed); syncFrom(q.ed); } if (window.npNumSync) npNumSync(); changed(true); schedulePaginate(); }
  function commit(dir) {
    if (!Q) return null; const q = Q, v = T.value; let t = q.o.tex; const disp = !!q.disp;
    if (v !== q.v0 || q.isNew) { if (!q.raw) { const e = settle(v, T.selectionStart, q.slots), w = e.L + e.R; t = join(w, q.gap || GAP); if (q.isNew) t = pretty(t); } else t = v; t = tidy(t); }
    close(); Q = null; if (!q.sp.isConnected) return null;
    if (!t) { const n = q.sp.nextSibling; Q0 = {}; const r = document.createRange(); r.setStartBefore(q.sp); r.collapse(true); q.sp.remove(); if (dir) { q.ed.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r.cloneRange(); } done(q); return null; }
    const same = t === q.o.tex && disp === q.o.disp && q.eq === q.o.eq; q.sp.dataset.tex = t; if (disp) q.sp.dataset.disp = '1'; else delete q.sp.dataset.disp; if (q.eq && disp) q.sp.dataset.eq = q.eq; else { delete q.sp.dataset.eq; delete q.sp.dataset.eqn; } if (!same) used(t);
    Q0 = { auto: false }; if (q.isNew) { const n = q.sp.nextSibling; if (!n || n.nodeType !== 3 || !/^[\s\u00a0.,)\]!?:;ๆ”]/.test(n.nodeValue)) { q.sp.after(document.createTextNode(' ')); Q0.auto = true; } }
    if (dir) caret(q.sp, dir, same && !q.isNew); if (same && !q.isNew) renderMath(q.ed); else done(q); if (dir > 0 && Q0.auto) eatSp = q.sp; return q.sp;
  }
  function cancel(bk) { const q = Q; if (!q) return; if (!q.isNew) { T.value = q.v0; q.disp = q.o.disp; q.eq = q.o.eq; commit(1); return; } const typed = q.dollar && !bk; close(); Q = null; const n = document.createTextNode(typed ? '$' : ''); q.sp.replaceWith(n); const r = document.createRange(); r.setStart(n, n.length); r.collapse(true); q.ed.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lastRange = r.cloneRange(); syncFrom(q.ed); }
  window.npQuick = sp => open(sp || null); window.npQuickOn = () => !!Q;
  document.addEventListener('pointerdown', e => { eatSp = null; if (Q && !B.contains(e.target)) { if (e.target.closest && e.target.closest('.mx') === Q.sp) { e.preventDefault(); setTimeout(() => T.focus({ preventScroll: true }), 0); return; } commit(0); } }, true);
  $('#scroller').addEventListener('scroll', () => { if (Q) place(); }); addEventListener('resize', () => { if (Q) place(); }); if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (Q) place(); });
  const _ra = renderAll; renderAll = function () { if (Q) { close(); Q = null; } return _ra.apply(this, arguments); };
  // $ ในข้อความ → เปิดกล่อง · หลังจบสมการ เว้นวรรคที่พิมพ์ซ้ำถูกรวม และเครื่องหมายวรรคตอนชิดสมการ
  document.addEventListener('beforeinput', e => {
    const ed = e.target.closest && e.target.closest('#flow [contenteditable="true"]'); if (!ed || e.isComposing) return; const E = eatSp; eatSp = null;
    if (E && e.inputType === 'insertText' && e.data) { const n = E.nextSibling, s = getSelection(); if (n && n.nodeType === 3 && s.anchorNode === n && s.anchorOffset === 1) { if (e.data === ' ') { e.preventDefault(); return; } if (/^[.,)\]!?:;ๆ]/.test(e.data)) { n.deleteData(0, 1); const r = document.createRange(); r.setStart(n, 0); r.collapse(true); s.removeAllRanges(); s.addRange(r); } } }
    if (e.inputType !== 'insertText' || e.data !== '$' || ed.dataset.fxe || (typeof PG !== 'undefined' && PG.xs)) return; const s = getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0), n = r.startContainer, L = n.nodeType === 3 ? n.nodeValue.slice(0, r.startOffset) : ''; if (/^[=＝]/.test(ed.textContent.trim()) && ed.dataset.cell) return;
    if (L.endsWith('\\')) { e.preventDefault(); n.replaceData(r.startOffset - 1, 1, '$'); r.setStart(n, L.length); r.collapse(true); syncFrom(ed); return; }
    e.preventDefault(); lastRange = r.cloneRange(); if (open(null)) Q.dollar = true;
  }, true);
  scAdd(IM ? '⌘E' : 'Ctrl+E', 'พิมพ์สมการในบรรทัด (หรือกด $)', 'แทรก', () => npQuick(null), e => (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === 'KeyE' && !!(document.activeElement && document.activeElement.closest('#flow [contenteditable="true"]')));

  /* ---------- ตัวแก้สมการแบบเต็ม: แท็บใช้บ่อย + จัดตรงเท่ากับ ---------- */
  CAT = ['ใช้บ่อย', '\\bigstar', []]; MXCAT.unshift(CAT); mxCat = 1; catFill(); buildPalette();
  { const r = $('#mxSrc'), w = document.createElement('div'); w.className = 'row'; w.style.cssText = 'margin:4px 0;gap:6px'; w.innerHTML = '<button class="tb" id="mxAl" title="ขึ้นบรรทัดใหม่ในช่องด้านบน แล้วกดปุ่มนี้">≡ จัดตรงเครื่องหมาย =</button><button class="tb" id="mxFv">☆ เก็บไว้ใช้บ่อย</button>'; r.after(w); $('#mxAl').onclick = () => { const v = r.value.trim(); if (/^\\begin\{aligned\}/.test(v) || !/\n/.test(v)) { toast('ขึ้นบรรทัดใหม่ในช่องพิมพ์ก่อน แล้วกดอีกครั้ง'); return; } r.value = join(v); $('#mxDisp').value = '1'; mxPreview(); }; $('#mxFv').onclick = () => { const x = r.value.trim(); if (!x) return; const was = fav.L.includes(x); favSet(x, !was); toast(was ? 'เอาออกจากสมการที่ใช้บ่อยแล้ว' : 'เก็บไว้ในสมการที่ใช้บ่อยแล้ว'); }; }
  window.npQM = { type, join, unjoin, pretty, atom, sim(s) { let L = '', R = ''; const q = []; for (const c of s) { if (c === '→') { const k = q.pop(); if (k) { L += k.c; R = R.slice(k.c.length); } continue; } const r = type(L, R, c, q); L = r.L; R = r.R; } return L + '|' + R; } };
})();
