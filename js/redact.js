/* Gerçek metin redaksiyonu: sayfa içerik akışındaki metin gösterim
 * operatörlerini (Tj/TJ/'/") konumlarını dağıta kaldırır.
 *
 * Amaç: "kapat + yeniden yaz" yerine eski metnin PDF'in gerçek içeriğinden
 * silinmesi. Böylece arama/kopyalama eski metni bulamaz.
 *
 * Kullanır: js/export.js (buildPdf), _dev/redact.html (test).
 * Bağımlılık: window.PDFLib (pdf-lib). */

const P = window.PDFLib;

const OP = P.PDFOperatorNames;
const CONCAT = OP.ConcatTransformationMatrix;
const PUSH = OP.PushGraphicsState;
const POP = OP.PopGraphicsState;
const BEGIN_TEXT = OP.BeginText;
const SET_TEXT_MATRIX = OP.SetTextMatrix;
const MOVE_TEXT = OP.MoveText;
const MOVE_TEXT_SET_LEADING = OP.MoveTextSetLeading;
const NEXT_LINE = OP.NextLine;
const SET_LEADING = OP.SetTextLineHeight;
const SHOW_TEXT = OP.ShowText;
const SHOW_ADJ = OP.ShowTextAdjusted;
const SHOW_LINE = OP.ShowTextLine;
const SHOW_LINE_SPACE = OP.ShowTextLineAndSpace;

const WHITE = new Set([0, 9, 10, 12, 13, 32]);
const DELIMS = new Set([40, 41, 60, 62, 91, 93, 123, 125, 47, 37]); // ( ) < > [ ] { } / %

const isRegular = (b) => !WHITE.has(b) && !DELIMS.has(b);
const latin = (bytes, s, e) => new TextDecoder('latin1').decode(bytes.subarray(s, e));

function concat(m, c) {
  return [
    m[0] * c[0] + m[1] * c[2],
    m[0] * c[1] + m[1] * c[3],
    m[2] * c[0] + m[3] * c[2],
    m[2] * c[1] + m[3] * c[3],
    m[4] * c[0] + m[5] * c[2] + c[4],
    m[4] * c[1] + m[5] * c[3] + c[5],
  ];
}

function textPos(tm, ctm) {
  const m = concat(tm, ctm);
  return [m[4], m[5]];
}

/* PDF içerik akışını tokenlere böer. Her token bayt aralığını taşır;
 * doldurma sırasında aralıklar atlanır. */
export function tokenize(bytes) {
  const toks = [];
  const n = bytes.length;
  let i = 0;
  while (i < n) {
    const b = bytes[i];
    if (WHITE.has(b)) {
      const s = i;
      while (i < n && WHITE.has(bytes[i])) i++;
      toks.push({ k: 'ws', s, e: i });
      continue;
    }
    if (b === 37) { // %
      const s = i;
      while (i < n && bytes[i] !== 10 && bytes[i] !== 13) i++;
      toks.push({ k: 'comment', s, e: i });
      continue;
    }
    if (b === 40) { // ( literal string
      const s = i;
      let depth = 0;
      while (i < n) {
        const c = bytes[i];
        if (c === 92) { i += 2; continue; }
        if (c === 40) depth++;
        else if (c === 41) { depth--; i++; if (depth <= 0) break; continue; }
        i++;
      }
      toks.push({ k: 'str', s, e: i });
      continue;
    }
    if (b === 60) { // < hex | << dict
      if (bytes[i + 1] === 60) {
        const s = i;
        let depth = 0;
        while (i < n) {
          if (bytes[i] === 60 && bytes[i + 1] === 60) { depth++; i += 2; continue; }
          if (bytes[i] === 62 && bytes[i + 1] === 62) { depth--; i += 2; if (depth <= 0) break; continue; }
          i++;
        }
        toks.push({ k: 'dict', s, e: i });
      } else {
        const s = i;
        i++;
        while (i < n && bytes[i] !== 62) i++;
        if (i < n) i++;
        toks.push({ k: 'hexstr', s, e: i });
      }
      continue;
    }
    if (b === 91) { // [ array
      const s = i;
      let depth = 0;
      while (i < n) {
        const c = bytes[i];
        if (c === 40) { // iç içe literal string
          let d = 0;
          while (i < n) {
            const cc = bytes[i];
            if (cc === 92) { i += 2; continue; }
            if (cc === 40) d++;
            else if (cc === 41) { d--; i++; if (d <= 0) break; continue; }
            i++;
          }
          continue;
        }
        if (c === 91) depth++;
        else if (c === 93) { depth--; i++; if (depth <= 0) break; continue; }
        i++;
      }
      toks.push({ k: 'array', s, e: i });
      continue;
    }
    if (b === 47) { // / isim
      const s = i;
      i++;
      while (i < n && isRegular(bytes[i])) i++;
      toks.push({ k: 'name', s, e: i });
      continue;
    }
    if ((b >= 48 && b <= 57) || b === 43 || b === 45 || b === 46) {
      const s = i;
      i++;
      while (i < n && ((bytes[i] >= 48 && bytes[i] <= 57) || bytes[i] === 43 || bytes[i] === 45 || bytes[i] === 46)) i++;
      toks.push({ k: 'num', s, e: i });
      continue;
    }
    if (isRegular(b)) {
      const s = i;
      while (i < n && isRegular(bytes[i])) i++;
      const op = latin(bytes, s, i);
      if (op === 'BI') {
        // inline resim: ID'den sonra EI'ye kadar ham veri
        let j = i;
        while (j < n) {
          if (bytes[j] === 69 && bytes[j + 1] === 73 && (j + 2 >= n || WHITE.has(bytes[j + 2]) || DELIMS.has(bytes[j + 2]))) {
            j += 2;
            break;
          }
          j++;
        }
        toks.push({ k: 'other', s, e: j });
        i = j;
        continue;
      }
      toks.push({ k: 'op', s, e: i, op });
      continue;
    }
    toks.push({ k: 'other', s: i, e: i + 1 });
    i++;
  }
  return toks;
}

const OPERAND = new Set(['num', 'name', 'str', 'hexstr', 'array', 'dict']);

function hitTarget(x, y, targets, tol) {
  const padX = Math.max(tol || 0, 12);
  const padY = Math.max(tol || 0, 10);
  for (const t of targets) {
    if (!Array.isArray(t) || t.length < 4) continue;
    const minX = Math.min(t[0], t[2]) - padX;
    const maxX = Math.max(t[0], t[2]) + padX;
    const minY = Math.min(t[1], t[3]) - padY;
    const maxY = Math.max(t[1], t[3]) + padY;
    if (x >= minX && x <= maxX && y >= minY && y <= maxY) return true;
  }
  return false;
}

/* İçerik akışından hedef dikdörtgenler içindeki metin gösterimlerini çıkarır.
 * targets: [[x0,y0,x1,y1], ...] PDF kullanıcı uzayı (döndürmesiz).
 * Döner: { bytes, removed, shown } */
export function redactContent(bytes, targets, tol = 0.6) {
  const toks = tokenize(bytes);
  const removeIdx = new Set();
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  let tm = [1, 0, 0, 1, 0, 0];
  let tlm = [1, 0, 0, 1, 0, 0];
  let leading = 0;
  let pending = [];
  let shown = 0;
  let removed = 0;

  const num = (t) => parseFloat(latin(bytes, t.s, t.e));
  const nums = (arr, k) => arr.slice(-k).map(p => num(p.t));
  for (let ti = 0; ti < toks.length; ti++) {
    const t = toks[ti];
    if (t.k === 'ws' || t.k === 'comment') continue;
    if (OPERAND.has(t.k)) { pending.push({ t, i: ti }); continue; }
    const op = t.op;
    if (op === PUSH) {
      stack.push({ ctm: ctm.slice(), tm: tm.slice(), tlm: tlm.slice(), leading });
    } else if (op === POP) {
      const s = stack.pop();
      if (s) { ctm = s.ctm; tm = s.tm; tlm = s.tlm; leading = s.leading; }
    } else if (op === BEGIN_TEXT) {
      tm = [1, 0, 0, 1, 0, 0];
      tlm = tm.slice();
    } else if (op === CONCAT) {
      if (pending.length >= 6) ctm = concat(nums(pending, 6), ctm);
    } else if (op === SET_TEXT_MATRIX) {
      if (pending.length >= 6) { tm = nums(pending, 6); tlm = tm.slice(); }
    } else if (op === MOVE_TEXT) {
      if (pending.length >= 2) {
        const [tx, ty] = nums(pending, 2);
        tlm = concat([1, 0, 0, 1, tx, ty], tlm);
        tm = tlm.slice();
      }
    } else if (op === MOVE_TEXT_SET_LEADING) {
      if (pending.length >= 2) {
        const [tx, ty] = nums(pending, 2);
        leading = -ty;
        tlm = concat([1, 0, 0, 1, tx, ty], tlm);
        tm = tlm.slice();
      }
    } else if (op === NEXT_LINE) {
      tlm = concat([1, 0, 0, 1, 0, -leading], tlm);
      tm = tlm.slice();
    } else if (op === SET_LEADING) {
      if (pending.length) leading = num(pending[pending.length - 1].t);
    } else if (op === SHOW_LINE || op === SHOW_LINE_SPACE) {
      // ' ve " önce yeni satıra geçer
      tlm = concat([1, 0, 0, 1, 0, -leading], tlm);
      tm = tlm.slice();
      const p = textPos(tm, ctm);
      shown++;
      if (hitTarget(p[0], p[1], targets, tol)) {
        for (const pp of pending) removeIdx.add(pp.i);
        removeIdx.add(ti);
        removed++;
      }
    } else if (op === SHOW_TEXT || op === SHOW_ADJ) {
      const p = textPos(tm, ctm);
      shown++;
      if (hitTarget(p[0], p[1], targets, tol)) {
        for (const pp of pending) removeIdx.add(pp.i);
        removeIdx.add(ti);
        removed++;
      }
    }
    pending = [];
  }

  if (!removed) return { bytes, removed: 0, shown };

  const out = new Uint8Array(bytes.length);
  let w = 0;
  for (let ti = 0; ti < toks.length; ti++) {
    if (removeIdx.has(ti)) continue;
    const t = toks[ti];
    if (t.k === 'ws') {
      // sekme/boşlukları koru (yoksa `TjTj` gibi birleşme olur)
      for (let k = t.s; k < t.e; k++) out[w++] = bytes[k];
      continue;
    }
    for (let k = t.s; k < t.e; k++) out[w++] = bytes[k];
  }
  return { bytes: out.subarray(0, w), removed, shown };
}

/* Test/araç için: akıştaki metin gösterimlerini konum ve ham metinle listeler. */
export function inspectContent(bytes) {
  const toks = tokenize(bytes);
  const positions = [];
  const dos = [];
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  let tm = [1, 0, 0, 1, 0, 0];
  let tlm = [1, 0, 0, 1, 0, 0];
  let leading = 0;
  let pending = [];
  const num = (t) => parseFloat(latin(bytes, t.s, t.e));
  const nums = (arr, k) => arr.slice(-k).map(p => num(p.t));
  for (let ti = 0; ti < toks.length; ti++) {
    const t = toks[ti];
    if (t.k === 'ws' || t.k === 'comment') continue;
    if (OPERAND.has(t.k)) { pending.push({ t, i: ti }); continue; }
    const op = t.op;
    if (op === PUSH) stack.push({ ctm: ctm.slice(), tm: tm.slice(), tlm: tlm.slice(), leading });
    else if (op === POP) { const s = stack.pop(); if (s) { ctm = s.ctm; tm = s.tm; tlm = s.tlm; leading = s.leading; } }
    else if (op === BEGIN_TEXT) { tm = [1, 0, 0, 1, 0, 0]; tlm = tm.slice(); }
    else if (op === CONCAT) { if (pending.length >= 6) ctm = concat(nums(pending, 6), ctm); }
    else if (op === SET_TEXT_MATRIX) { if (pending.length >= 6) { tm = nums(pending, 6); tlm = tm.slice(); } }
    else if (op === MOVE_TEXT) { if (pending.length >= 2) { const [tx, ty] = nums(pending, 2); tlm = concat([1, 0, 0, 1, tx, ty], tlm); tm = tlm.slice(); } }
    else if (op === MOVE_TEXT_SET_LEADING) { if (pending.length >= 2) { const [tx, ty] = nums(pending, 2); leading = -ty; tlm = concat([1, 0, 0, 1, tx, ty], tlm); tm = tlm.slice(); } }
    else if (op === NEXT_LINE) { tlm = concat([1, 0, 0, 1, 0, -leading], tlm); tm = tlm.slice(); }
    else if (op === OP.DrawObject) { const n = pending.length ? latin(bytes, pending[pending.length - 1].t.s, pending[pending.length - 1].t.e) : ''; dos.push(n); }
    else if (op === SHOW_LINE || op === SHOW_LINE_SPACE) {
      tlm = concat([1, 0, 0, 1, 0, -leading], tlm); tm = tlm.slice();
      const p = textPos(tm, ctm);
      const s = pending.length ? latin(bytes, pending[pending.length - 1].t.s, pending[pending.length - 1].t.e) : '';
      positions.push({ op, x: +p[0].toFixed(2), y: +p[1].toFixed(2), text: s });
    } else if (op === SHOW_TEXT || op === SHOW_ADJ) {
      const p = textPos(tm, ctm);
      const s = pending.length ? latin(bytes, pending[pending.length - 1].t.s, pending[pending.length - 1].t.e) : '';
      positions.push({ op, x: +p[0].toFixed(2), y: +p[1].toFixed(2), text: s.slice(0, 40) });
    }
    pending = [];
  }
  return { positions, dos };
}

function concatBytes(list, sep) {
  let total = 0;
  for (const b of list) total += b.length;
  total += sep * Math.max(0, list.length - 1);
  const out = new Uint8Array(total);
  let o = 0;
  list.forEach((b, i) => {
    if (i) out[o++] = 10;
    out.set(b, o);
    o += b.length;
  });
  return out;
}

/* Sayfanın Contents akış(lar)ını okur, redaksiyonu uygular, yeni tek akış yazar.
 * Döner: { removed, shown, error } */
export function redactPageContents(page, targets, tol = 0.6) {
  const name = P.PDFName.of('Contents');
  const raw = page.node.get(name);
  if (!raw) return { removed: 0, shown: 0, error: 'Contents yok' };
  const ctx = page.doc.context;
  let looked;
  try { looked = ctx.lookup(raw); } catch (err) { return { removed: 0, shown: 0, error: String(err.message || err) }; }
  let refs = [];
  if (looked && typeof looked.size === 'function' && Array.isArray(looked.array)) {
    for (const r of looked.array) { try { refs.push(ctx.lookup(r)); } catch { /* yoksay */ } }
  } else {
    refs = [looked];
  }
  const chunks = [];
  for (const s of refs) {
    try { chunks.push(P.decodePDFRawStream(s).decode()); } catch { /* yoksay */ }
  }
  if (!chunks.length) return { removed: 0, shown: 0, error: 'Akım çözülemedi' };
  const merged = chunks.length === 1 ? chunks[0] : concatBytes(chunks, 1);
  const res = redactContent(merged, targets, tol);
  if (res.removed) {
    const stream = ctx.flateStream(res.bytes);
    const ref = ctx.nextRef();
    ctx.assign(ref, stream);
    page.node.set(name, ref);
  }
  return res;
}
