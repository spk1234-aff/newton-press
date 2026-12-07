'use strict';
/* ===================== สมการ LaTeX ในรูปวาด (วาดเป็น SVG ล้วน ส่งออก PDF ได้เหมือนบนจอ) =====================
   ข้อความในรูป (ชื่อจุด ข้อความ ข้อความในกล่อง ฯลฯ) พิมพ์ LaTeX ได้ เช่น  r = \frac{mv}{qB}   \sqrt{x^2+1}   \vec{F}   \theta
   - ข้อความเดิมที่ไม่มีคำสั่ง \ (นอกจาก \mathrm{..}) ใช้ตัววาดเดิมทุกประการ → รูปในไฟล์เก่าไม่เปลี่ยน
   - ใส่ $...$ ครอบหรือไม่ก็ได้ · ภาษาไทยพิมพ์ปนได้เลย (หรือ \text{...})
   figTexBox(str, fs, bold) → {w, a, d} ขนาดจริงของข้อความ (ใช้กันตัวอักษรทับ) · figTextW(str, fs) → ความกว้างข้อความแบบเดิม */
(function () {
  const RAW = {"R":{"250":" ","278":"!',.:;[]il|∣","500":"\"$*/0123456789\\^_ago{}~°∥∅∘∗","833":"#%mΔ∇√","778":"&+<=>@KOQΘΥΨ−×÷±∓≤≥≈≡⊥⊂⊆∝∼","389":"()t⟨⟩","333":"-","472":"?","750":"AHNUVXYΠ","708":"B","722":"CTwΣΦΩ∠","764":"D","681":"EP","653":"F","785":"G","361":"I","514":"J","625":"LΓ","917":"M","736":"R","556":"Sbdhnpu∀∃","1028":"W","611":"Z","444":"cez⌈⌉⌊⌋","306":"fj","528":"kqvxy","392":"r","394":"s","694":"Λ","667":"Ξ∈∪∩¬∧∨","1000":"→←↔⇒⇔∞","889":"△","1172":"…⋯","417":"∫ℓ","531":"∂","275":"′","540":"ℏ"},"M":{"250":" ","500":"0123456789","750":"A","759":"BR","715":"C","828":"DXϖ","738":"E","643":"F","786":"G","831":"HΠ","440":"I","555":"J","849":"K","681":"L","970":"M","803":"N","763":"OΘ","642":"P","791":"Q","613":"S","584":"T","683":"UZ","583":"VλΥ","944":"W","581":"Y","529":"a","429":"b","433":"c","520":"d","466":"eε","490":"fy","477":"g","576":"hκ","345":"i","412":"j","521":"k","298":"l","878":"m","600":"n","485":"ovο","503":"p","446":"q","451":"r","469":"sθ","361":"t","572":"ux","716":"w","465":"z","640":"α","566":"β","518":"γ","444":"δ","438":"ζξ","497":"η","354":"ι","603":"μ","494":"ν","570":"π","517":"ρϱ","571":"σ","437":"τ","540":"υ","654":"φ","626":"χ","651":"ψ","622":"ω","406":"ϵ","591":"ϑ","596":"ϕ","615":"Γ","833":"Δ","694":"Λ","742":"Ξ","780":"Σ","667":"Φ","612":"Ψ","772":"Ω"},"A":{"722":"ACDNRUVXY","667":"BELTZ∴∵","611":"FP","778":"GHKOQ","389":"I∥","500":"J","944":"M","556":"S","1000":"W"},"T":{"330":" -","224":"!I","318":"\"{}","616":"#","552":"$","895":"%","647":"&","183":"'","290":"()","436":"*","628":"+<=>฿−×÷","247":",.:;","413":"/","553":"0123456789","432":"?","820":"@","612":"Aม","578":"BPขถฤ","621":"C","659":"D","537":"EF","650":"Gฎฏภฦ","674":"HN","403":"J","575":"K","540":"L","838":"M","743":"O","745":"Q","579":"RT","538":"S_","712":"U","596":"Vhnu","899":"W","639":"X","559":"Y","648":"Z","299":"[]","400":"\\","630":"^","312":"`","526":"a","613":"bdpq","506":"c","572":"e","315":"f","475":"g","218":"i","237":"j","483":"kาำ","306":"l","919":"m","608":"o","332":"r","431":"s","364":"t","521":"v","775":"w","486":"x","515":"y","491":"z","234":"|","636":"~","590":"ก","584":"ฃ","601":"คฅศ","624":"ฆ","449":"ง","561":"จ","576":"ฉแ","581":"ช","587":"ซ","794":"ฌญ","524":"ฐ","705":"ฑ","813":"ฒ","830":"ณ","598":"ดตฯ","657":"ท","512":"ธว","642":"น","654":"บป","582":"ผฝลส","683":"พฟ","573":"ย","492":"ร","670":"ษ","653":"ห","694":"ฬ","592":"อ","569":"ฮ","546":"ะ","0":"ัิีึืฺุู็่้๊๋์ํ๎","310":"เ","362":"โ","370":"ใ","373":"ไ","313":"ๅ","610":"ๆ","688":"๏","686":"๐๑๒๓๔๕๖๗๘๙","798":"๚","1066":"๛","324":"°","732":"…"}};
  const MET = {}; Object.keys(RAW).forEach(f => { const o = MET[f] = {}; Object.entries(RAW[f]).forEach(([w, cs]) => { for (const ch of cs) o[ch] = +w / 1000; }); });
  const FAM = { M: 'KaTeX_Math', R: 'KaTeX_Main', A: 'KaTeX_AMS', T: 'THS', S: 'KaTeX_Size1' };
  const THK = 1.12;                                   // ภาษาไทยขยาย 1.12 เท่า (เท่าตัววาดเดิม)
  const cw = (ch, f) => { if (/[ัิ-ฺ็-๎]/.test(ch)) return 0; const t = MET[f] || MET.R; let w = t[ch]; if (w === undefined) w = MET.R[ch]; if (w === undefined) w = /[฀-๿]/.test(ch) ? .55 : .6; return f === 'T' ? w * THK : w; };
  const sw = (s, f) => { let w = 0; for (const ch of s) w += cw(ch, f); return w; };
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n1 = v => +(+v).toFixed(2);

  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', ell: 'ℓ' };
  const GREEKU = { Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
  // สัญลักษณ์: [ตัวอักษร, ชนิด (b=ตัวดำเนินการ r=ความสัมพันธ์ o=ทั่วไป), ฟอนต์]
  const SYM = { times: ['×', 'b'], cdot: ['⋅', 'b'], div: ['÷', 'b'], pm: ['±', 'b'], mp: ['∓', 'b'], ast: ['∗', 'b'], circ: ['∘', 'b'], cup: ['∪', 'b'], cap: ['∩', 'b'], land: ['∧', 'b'], lor: ['∨', 'b'], wedge: ['∧', 'b'], vee: ['∨', 'b'],
    le: ['≤', 'r'], leq: ['≤', 'r'], ge: ['≥', 'r'], geq: ['≥', 'r'], ne: ['≠', 'r'], neq: ['≠', 'r'], approx: ['≈', 'r'], equiv: ['≡', 'r'], sim: ['∼', 'r'], propto: ['∝', 'r'], to: ['→', 'r'], rightarrow: ['→', 'r'], leftarrow: ['←', 'r'], leftrightarrow: ['↔', 'r'], Rightarrow: ['⇒', 'r'], Leftrightarrow: ['⇔', 'r'], implies: ['⇒', 'r'], iff: ['⇔', 'r'], in: ['∈', 'r'], notin: ['∉', 'r'], subset: ['⊂', 'r'], subseteq: ['⊆', 'r'], perp: ['⊥', 'r'], parallel: ['∥', 'r'], mid: ['∣', 'r'], lt: ['<', 'r'], gt: ['>', 'r'],
    infty: ['∞', 'o'], degree: ['°', 'o'], angle: ['∠', 'o'], triangle: ['△', 'o'], emptyset: ['∅', 'o'], varnothing: ['∅', 'o'], ldots: ['…', 'o'], dots: ['…', 'o'], cdots: ['⋯', 'o'], partial: ['∂', 'o'], nabla: ['∇', 'o'], prime: ['′', 'o'], forall: ['∀', 'o'], exists: ['∃', 'o'], neg: ['¬', 'o'], lnot: ['¬', 'o'], hbar: ['ℏ', 'o'], therefore: ['∴', 'r', 'A'], because: ['∵', 'r', 'A'],
    sum: ['∑', 'o', 'S'], int: ['∫', 'o', 'S'], lvert: ['∣', 'o'], rvert: ['∣', 'o'], vert: ['∣', 'o'], lVert: ['∥', 'o'], rVert: ['∥', 'o'], Vert: ['∥', 'o'], lceil: ['⌈', 'o'], rceil: ['⌉', 'o'], lfloor: ['⌊', 'o'], rfloor: ['⌋', 'o'], langle: ['⟨', 'o'], rangle: ['⟩', 'o'], lbrace: ['{', 'o'], rbrace: ['}', 'o'], '{': ['{', 'o'], '}': ['}', 'o'], '%': ['%', 'o'], '$': ['$', 'o'], '_': ['_', 'o'], '&': ['&', 'o'], '#': ['#', 'o'], backslash: ['\\', 'o'] };
  const FUNCS = /^(sin|cos|tan|sec|csc|cosec|cot|arcsin|arccos|arctan|sinh|cosh|tanh|log|ln|exp|lim|max|min|det|gcd|mod|arg|deg|dim|Re|Im)$/;
  const SPACES = { ',': .17, ':': .22, ';': .28, '!': -.17, ' ': .25, quad: 1, qquad: 2, enspace: .5, thinspace: .17 };
  const IGN = /^(displaystyle|textstyle|scriptstyle|limits|nolimits|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|mathstrut|strut|nobreak|notag)$/;
  const UNICLS = { '=': 'r', '<': 'r', '>': 'r', '≤': 'r', '≥': 'r', '≠': 'r', '≈': 'r', '≡': 'r', '→': 'r', '←': 'r', '⇒': 'r', '∈': 'r', '⊥': 'r', '∥': 'r', '+': 'b', '−': 'b', '×': 'b', '÷': 'b', '±': 'b', '⋅': 'b', '·': 'b' };

  /* ---------- อ่าน LaTeX เป็นโครงสร้าง ---------- */
  function parse(src) {
    let i = 0; const s = src;
    const L = /[a-zA-Z]/, GK = /[α-ωΑ-Ωϕϑϵϱℓ]/, TH = /[฀-๿]/;
    function arg() { // อาร์กิวเมนต์ 1 ตัว: {..} หรือโทเค็นเดียว
      while (s[i] === ' ') i++;
      if (s[i] === '{') { i++; const r = seq('}'); return r; }
      if (i >= s.length) return [];
      const a = atom(); return a ? [a] : [];
    }
    function raw() { while (s[i] === ' ') i++; if (s[i] !== '{') { const c = s[i] || ''; i++; return c; } let d = 0, t = ''; i++; while (i < s.length) { if (s[i] === '{') d++; else if (s[i] === '}') { if (!d) break; d--; } t += s[i++]; } i++; return t; }
    function delim() { while (s[i] === ' ') i++; if (s[i] === '\\') { const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i)); i += m[0].length; const y = SYM[m[1]]; return y ? y[0] : (m[1] === '|' ? '∥' : ''); } const c = s[i++]; return c === '.' ? '' : c === '|' ? '∣' : c; }
    function atom() {
      const ch = s[i];
      if (ch === '\\') {
        const m = /^\\([a-zA-Z]+|.|$)/.exec(s.slice(i)); i += m[0].length; const nm = m[1];
        if (/^[a-zA-Z]+$/.test(nm) && !/^(text|textrm|mathrm|textnormal|mbox|operatorname|textbf|mathbf|boldsymbol|bm|textit|mathit|mathbb|mathcal|left|right)$/.test(nm)) while (s[i] === ' ') i++;   // วรรคหลังชื่อคำสั่งไม่นับ (แบบ LaTeX)
        if (nm === 'frac' || nm === 'dfrac' || nm === 'tfrac' || nm === 'cfrac') { const a = arg(), b = arg(); return { t: 'frac', a, b, k: nm === 'tfrac' ? .7 : nm === 'frac' ? .85 : 1 }; }
        if (nm === 'binom') { const a = arg(), b = arg(); return { t: 'lr', l: '(', r: ')', body: [{ t: 'frac', a, b, k: .85, nobar: 1 }] }; }
        if (nm === 'sqrt') { let idx = null; while (s[i] === ' ') i++; if (s[i] === '[') { const j = s.indexOf(']', i); idx = parse(s.slice(i + 1, j)); i = j + 1; } return { t: 'sqrt', body: arg(), idx }; }
        if (/^(vec|overrightarrow|overline|bar|hat|widehat|dot|ddot|tilde|underline)$/.test(nm)) return { t: 'acc', k: nm, body: arg() };
        if (/^(text|textrm|mathrm|textnormal|mbox|operatorname|textbf|mathbf|boldsymbol|bm|textit|mathit|mathbb|mathcal)$/.test(nm)) { const r = raw(); return { t: 'run', s: r, f: nm === 'mathbb' ? 'A' : (nm === 'textit' || nm === 'mathit') ? 'M' : 'R', b: /bf|bold|bm/.test(nm), it: nm === 'textit' || nm === 'mathit' }; }
        if (nm === 'left') { const l = delim(); const body = seq('\\right'); const r = delim(); return { t: 'lr', l, r, body }; }
        if (nm === 'right') { i -= m[0].length; return null; }
        if (GREEK[nm]) return { t: 'c', s: GREEK[nm], f: 'M' };
        if (GREEKU[nm]) return { t: 'c', s: GREEKU[nm], f: 'R' };
        if (SYM[nm]) { const y = SYM[nm]; return { t: 'c', s: y[0], f: y[2] || 'R', cls: y[1] }; }
        if (FUNCS.test(nm)) return { t: 'c', s: nm, f: 'R', cls: 'f' };
        if (SPACES[nm] !== undefined) return { t: 'sp', w: SPACES[nm] };
        if (nm === '\\') return { t: 'sp', w: .5 };
        if (nm === 'not') return { t: 'sp', w: 0 };
        if (IGN.test(nm) || nm === '') return { t: 'sp', w: 0 };
        return { t: 'c', s: nm, f: 'R' };            // คำสั่งที่ไม่รู้จัก: แสดงชื่อเป็นตัวตรง
      }
      if (ch === '{') { i++; return { t: 'g', body: seq('}') }; }
      if (ch === '$') { i++; return { t: 'sp', w: 0 }; }
      if (ch === ' ') { while (s[i] === ' ') i++; return { t: 'sp', w: .25, lit: 1 }; }
      if (ch === '~') { i++; return { t: 'sp', w: .25, lit: 1 }; }
      if (TH.test(ch)) { let w = ''; while (i < s.length && (TH.test(s[i]) || (s[i] === ' ' && TH.test(s[i + 1] || '')))) w += s[i++]; return { t: 'run', s: w, f: 'T' }; }
      if (L.test(ch)) { let w = ''; while (i < s.length && L.test(s[i])) w += s[i++]; return FUNCS.test(w) ? { t: 'c', s: w, f: 'R', cls: 'f' } : { t: 'c', s: w, f: 'M' }; }
      if (GK.test(ch)) { i++; return { t: 'c', s: ch, f: /[Α-Ω]/.test(ch) ? 'R' : 'M' }; }
      if (/[\d.]/.test(ch)) { let w = ''; while (i < s.length && /[\d.,]/.test(s[i]) && !(s[i] === ',' && !/\d/.test(s[i + 1] || ''))) w += s[i++]; return { t: 'c', s: w, f: 'R' }; }
      i++;
      const c2 = ch === '-' ? '−' : ch === '*' ? '⋅' : ch === "'" ? '′' : ch === '|' ? '∣' : ch;
      return { t: 'c', s: c2, f: 'R', cls: UNICLS[c2] };
    }
    function seq(end) {
      const out = [];
      while (i < s.length) {
        if (end === '}' && s[i] === '}') { i++; break; }
        if (end === '\\right' && s.startsWith('\\right', i)) { i += 6; break; }
        if (s[i] === '}') { i++; continue; }
        if (s[i] === '^' || s[i] === '_') {
          const up = s[i] === '^'; i++; const a = arg();
          let base = out.pop(); if (!base || base.t === 'sp') { if (base) out.push(base); base = { t: 'g', body: [] }; }
          if (base.t !== 'scr') base = { t: 'scr', base, sup: null, sub: null };
          if (up) base.sup = (base.sup || []).concat(a); else base.sub = (base.sub || []).concat(a);
          out.push(base); continue;
        }
        const a = atom(); if (a) out.push(a); else if (end !== '\\right') i++;
      }
      return out;
    }
    return seq(null);
  }

  /* ---------- จัดวาง: กล่อง {w, a, d, draw(x, y, c)} หน่วย px ---------- */
  const TXT = (x, y, str, f, fs, c, it, b) => `<text x="${n1(x)}" y="${n1(y)}" font-family="${FAM[f]}" font-size="${n1(f === 'T' ? fs * THK : fs)}"${it ? ' font-style="italic"' : ''}${b ? ' font-weight="700"' : ''} fill="${c}" xml:space="preserve">${e(str)}</text>`;
  const LN = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function hbox(list, fs, B) {
    const bx = []; let prev = null;
    list.forEach((nd, k) => {
      const b = box(nd, fs, B); if (!b) return;
      // ระยะห่างอัตโนมัติรอบ = + − × (ถ้าผู้พิมพ์ไม่ได้เว้นวรรคเอง)
      const cls = nd.t === 'c' ? nd.cls : null, nx = list[k + 1], pv = list[k - 1];
      const litP = pv && pv.t === 'sp', litN = nx && nx.t === 'sp';
      if (cls === 'r') { b.l = litP ? 0 : .26 * fs; b.r = litN ? 0 : .26 * fs; }
      else if (cls === 'b') { const unary = !pv || (pv.t === 'c' && (pv.cls === 'r' || pv.cls === 'b' || /^[(\[{,]$/.test(pv.s))) || (pv.t === 'sp' && (!list[k - 2] || (list[k - 2].t === 'c' && /^[rb]$/.test(list[k - 2].cls || '')))); if (!unary) { b.l = litP ? 0 : .2 * fs; b.r = litN ? 0 : .2 * fs; } }
      else if (cls === 'f') { if (nx && !litN && !(nx.t === 'c' && /^[(\[]/.test(nx.s)) && nx.t !== 'lr') b.r = .16 * fs; if (pv && !litP && pv.t === 'c' && !pv.cls && !/[(\[]$/.test(pv.s)) b.l = .16 * fs; }
      if (nd.t === 'frac' ) { b.l = (b.l || 0) + .06 * fs; b.r = (b.r || 0) + .06 * fs; }
      bx.push(b); prev = nd;
    });
    if (bx.length) { bx[0].l = 0; bx[bx.length - 1].r = 0; }
    let w = 0, a = 0, d = 0; bx.forEach(b => { w += (b.l || 0) + b.w + (b.r || 0); a = Math.max(a, b.a); d = Math.max(d, b.d); });
    return { w, a, d, draw: (x, y, c) => { let o = ''; bx.forEach(b => { x += b.l || 0; o += b.draw(x, y, c); x += b.w + (b.r || 0); }); return o; } };
  }
  function box(nd, fs, B) {
    const bw = B ? 1.07 : 1;
    if (nd.t === 'sp') return { w: nd.w * fs, a: 0, d: 0, draw: () => '' };
    if (nd.t === 'c') { const it = nd.f === 'M', f = nd.f, big = f === 'S'; const w = sw(nd.s, f) * fs * bw; return { w, a: (big ? .75 : /[a-zαγεικμνοπρστυωχηϵ⋅−+=×]/.test(nd.s) && !/[bdfhkltβδζθλξϕψ]/.test(nd.s) && nd.s.length === 1 ? .48 : .72) * fs, d: (big ? .25 : /[gjpqyβγζημξρφχψ(),;\[\]{}∣∫]/.test(nd.s) ? .22 : .02) * fs, draw: (x, y, c) => TXT(x, y, nd.s, f, fs, c, it, B) }; }
    if (nd.t === 'run') { // ข้อความตัวตรง: แยกช่วงไทย / ละติน
      const parts = []; let cur = '', th = null; for (const ch of nd.s) { const t = /[฀-๿]/.test(ch) ? true : /\s/.test(ch) ? th : false; if (th !== null && t !== th && cur) { parts.push([cur, th]); cur = ''; } th = t === null ? false : t; cur += ch; } if (cur) parts.push([cur, th]);
      const P = parts.map(([t, isTh]) => { const f = isTh ? 'T' : nd.f; return { t, f, w: sw(t, f) * fs * (nd.b || B ? 1.07 : 1) }; });
      const hasTh = P.some(p => p.f === 'T');
      return { w: P.reduce((q, p) => q + p.w, 0), a: (hasTh ? 1.05 : .72) * fs, d: (hasTh ? .32 : .2) * fs, draw: (x, y, c) => { let o = ''; P.forEach(p => { o += TXT(x, y, p.t, p.f, fs, c, nd.it, nd.b || B); x += p.w; }); return o; } };
    }
    if (nd.t === 'g') return hbox(nd.body, fs, B);
    if (nd.t === 'scr') {
      const b = box(nd.base, fs, B), k = Math.max(fs * .72, 7.5), su = nd.sup && hbox(nd.sup, k, B), sb = nd.sub && hbox(nd.sub, k, B);
      const tall = b.a > .8 * fs || b.d > .3 * fs;
      const up = su ? Math.max(.38 * fs, tall ? b.a - .42 * k : 0) : 0, dn = sb ? Math.max(.22 * fs, tall ? b.d + .12 * k : 0) : 0;
      const gap = .04 * fs, w = b.w + gap + Math.max(su ? su.w : 0, sb ? sb.w : 0);
      return { w, a: Math.max(b.a, su ? up + su.a : 0), d: Math.max(b.d, sb ? dn + sb.d : 0), draw: (x, y, c) => b.draw(x, y, c) + (su ? su.draw(x + b.w + gap, y - up, c) : '') + (sb ? sb.draw(x + b.w + gap, y + dn, c) : '') };
    }
    if (nd.t === 'frac') {
      const k = Math.max(fs * nd.k, 8), A = hbox(nd.a, k, B), D = hbox(nd.b, k, B), pad = .1 * fs, w = Math.max(A.w, D.w) + 2 * pad, ax = .26 * fs, gp = .13 * fs, th = Math.max(.9, .045 * fs);
      const aA = Math.max(A.a, .6 * k), dA = Math.max(A.d, .05 * k), aD = Math.max(D.a, .68 * k);
      return { w, a: ax + gp + dA + aA, d: -ax + gp + aD + D.d, draw: (x, y, c) => A.draw(x + (w - A.w) / 2, y - ax - gp - dA, c) + D.draw(x + (w - D.w) / 2, y - ax + gp + aD, c) + (nd.nobar ? '' : LN(`M${n1(x + .02 * fs)} ${n1(y - ax)}H${n1(x + w - .02 * fs)}`, c, th)) };
    }
    if (nd.t === 'sqrt') {
      const b = hbox(nd.body, fs, B), a = Math.max(b.a, .62 * fs) + .14 * fs, d = Math.max(b.d, .04 * fs), sgw = .5 * fs, th = Math.max(.9, .045 * fs);
      const ib = nd.idx ? hbox(nd.idx, Math.max(fs * .55, 7), B) : null, off = ib ? Math.max(0, ib.w - .28 * fs) : 0;
      const w = off + sgw + b.w + .06 * fs;
      return { w, a, d, draw: (x, y, c) => { const x0 = x + off, top = y - a + th / 2, bot = y + d; const h = a + d;
        return (ib ? ib.draw(x, y - a * .52, c) : '') + LN(`M${n1(x0 + .04 * fs)} ${n1(bot - h * .42)}L${n1(x0 + .14 * fs)} ${n1(bot - h * .48)}L${n1(x0 + .3 * fs)} ${n1(bot)}L${n1(x0 + sgw - .02 * fs)} ${n1(top)}H${n1(x0 + sgw + b.w + .06 * fs)}`, c, th) + b.draw(x0 + sgw, y, c); } };
    }
    if (nd.t === 'acc') {
      const b = hbox(nd.body, fs, B), th = Math.max(.85, .045 * fs), k = nd.k;
      if (k === 'underline') return { w: b.w, a: b.a, d: b.d + .14 * fs, draw: (x, y, c) => b.draw(x, y, c) + LN(`M${n1(x)} ${n1(y + b.d + .08 * fs)}H${n1(x + b.w)}`, c, th) };
      const g = .1 * fs, hh = /vec|overrightarrow|hat|tilde/.test(k) ? .2 * fs : /dot/.test(k) ? .14 * fs : .06 * fs;
      const ba = Math.max(b.a, .46 * fs);
      return { w: Math.max(b.w, .4 * fs), a: ba + g + hh, d: b.d, draw: (x, y, c) => { const w = Math.max(b.w, .4 * fs), bxo = (w - b.w) / 2, yy = y - ba - g - hh / 2, xl = x + (k === 'vec' ? Math.max(0, w / 2 - .34 * fs) + .04 * fs : .02 * fs), xr = x + (k === 'vec' ? Math.min(w, w / 2 + .34 * fs) + .06 * fs : w); let o = b.draw(x + bxo, y, c);
        if (k === 'vec' || k === 'overrightarrow') o += LN(`M${n1(xl)} ${n1(yy)}H${n1(xr)}M${n1(xr - .16 * fs)} ${n1(yy - .11 * fs)}L${n1(xr)} ${n1(yy)}L${n1(xr - .16 * fs)} ${n1(yy + .11 * fs)}`, c, th);
        else if (k === 'hat' || k === 'widehat') o += LN(`M${n1(x + w / 2 - Math.min(w / 2, .22 * fs))} ${n1(yy + hh / 2)}L${n1(x + w / 2)} ${n1(yy - hh / 2)}L${n1(x + w / 2 + Math.min(w / 2, .22 * fs))} ${n1(yy + hh / 2)}`, c, th);
        else if (k === 'tilde') o += LN(`M${n1(x + w / 2 - .22 * fs)} ${n1(yy + .04 * fs)}q${n1(.11 * fs)} ${n1(-.14 * fs)} ${n1(.22 * fs)} 0t${n1(.22 * fs)} 0`, c, th);
        else if (k === 'dot' || k === 'ddot') o += (k === 'dot' ? [0] : [-.12, .12]).map(q => `<circle cx="${n1(x + w / 2 + q * fs + .04 * fs)}" cy="${n1(yy)}" r="${n1(.05 * fs)}" fill="${c}"/>`).join('');
        else o += LN(`M${n1(x + .02 * fs)} ${n1(yy)}H${n1(x + w - .02 * fs)}`, c, th);
        return o; } };
    }
    if (nd.t === 'lr') {
      const b = hbox(nd.body, fs, B), ax = .26 * fs, half = Math.max(b.a - ax, b.d + ax, .5 * fs), sc = Math.max(1, half / (.5 * fs));
      const dw = ch => ch ? cw(ch, 'R') * fs : 0, wl = dw(nd.l), wr = dw(nd.r);
      const D = (ch, x, y, c) => !ch ? '' : sc <= 1.05 ? TXT(x, y, ch, 'R', fs, c) : `<g transform="translate(0 ${n1((y - ax) * (1 - sc))}) scale(1 ${n1(sc)})">${TXT(x, y, ch, 'R', fs, c)}</g>`;
      return { w: wl + b.w + wr, a: Math.max(b.a, ax + half), d: Math.max(b.d, half - ax), draw: (x, y, c) => D(nd.l, x, y, c) + b.draw(x + wl, y, c) + D(nd.r, x + wl + b.w, y, c) };
    }
    return null;
  }

  const isTex = s => /\\(?!mathrm\{)|\$/.test(String(s)) || /\\mathrm\{[^}]*[\\{]/.test(String(s));
  const cache = new Map();
  const layout = (str, fs, b) => { const key = fs + '|' + (b ? 1 : 0) + '|' + str; let r = cache.get(key); if (!r) { r = hbox(parse(String(str)), fs, b); if (cache.size > 4000) cache.clear(); cache.set(key, r); } return r; };
  window.figTexIs = isTex;
  window.figTexBox = (str, fs, b) => { const r = layout(str, fs || 15, b); return { w: r.w, a: r.a, d: r.d }; };
  window.figTex = (x, y, str, o = {}) => { const fs = o.fs || 15, r = layout(str, fs, o.b), a = o.a || 'middle'; const x0 = a === 'start' ? +x : a === 'end' ? +x - r.w : +x - r.w / 2; return `<g class="ftx">${r.draw(x0, +y, o.c || CL.dark)}</g>`; };
  // ความกว้างของข้อความแบบเดิม (ไม่มี LaTeX) จากความกว้างตัวอักษรจริงของฟอนต์
  window.figTextW = (str, fs) => { if (isTex(str)) return layout(str, fs).w; let s = String(str).replace(/\\mathrm\{([^}]*)\}/g, '$1').replace(/\*/g, '·').replace(/-/g, '−'), w = 0, k = 1, dep = 0, one = false;
    for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '^' || ch === '_') { if (s[i + 1] === '{') { k = .72; dep = 1; i++; } else { k = .72; one = true; } continue; } if (ch === '}' && dep) { dep = 0; k = 1; continue; } if (ch === '{') continue;
      w += cw(ch, /[฀-๿]/.test(ch) ? 'T' : /[a-zA-Zα-ω]/.test(ch) ? 'M' : 'R') * k; if (one && !/[\da-zA-Z.′']/.test(s[i + 1] || '')) { one = false; k = 1; } }
    return w * fs; };

  const _sm = svgMath;
  svgMath = function (x, y, str, o) { return isTex(str) ? figTex(x, y, str, o || {}) : _sm.apply(this, arguments); };
})();
