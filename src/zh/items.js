// Kho mục học tiếng Trung: mỗi mục có id riêng để ★, Flashcard, Ghi nhớ và Kiểm tra dùng chung.
// Loại mục (t): Từ vựng, Giao tiếp, Hán tự, Bộ thủ, Ngữ pháp, Pinyin, Hội thoại, Đoạn văn.
import { VOCAB, CONV, HANZI, RADICALS, GRAMMAR, PY, SHADOW, HSK_LABEL, wordHanViet, wordsWith } from "./data.js";

export const ITEMS = {};
export const FCL = { l: [], w: [], p: [], h: [], r: [] };
const add = (g, it) => { ITEMS[it.id] = it; FCL[g].push(it); return it; };

// Pinyin: thanh mẫu và vận mẫu
export const PL = [];
[...PY.init.map(g => ["Thanh mẫu", g]), ...PY.fin.map(g => ["Vận mẫu", g])].forEach(([kind, g]) => g.rows.forEach(([sym, hz, py, vi, tip]) => {
  const it = add("l", { id: "p" + sym, sym, k: sym, r: `${hz} ${py}`, v: tip, e: hz, ev: `${py} · ${vi}`, s: hz, hz, py, vi, tip, grp: g.title, kind, t: "Pinyin" }); PL.push(it);
}));

// Từ vựng
export const WL = VOCAB.map(w => add("w", { ...w, t: "Từ vựng", hv: wordHanViet(w.k) }));
// Giao tiếp
export const CL = CONV.map(c => add("p", c));
// Hán tự
export const HL = HANZI.map(h => add("h", { id: "h" + h.c, k: h.c, r: h.py, v: h.vi, hv: h.hv, hsk: h.hsk, s: h.c, t: "Hán tự" }));
// Bộ thủ
export const RL = RADICALS.map(r => add("r", { id: "r" + r.c, k: r.c, r: r.py, v: r.vi, hv: r.hv, variant: r.variant, strokes: r.strokes, examples: r.examples, s: r.c, t: "Bộ thủ" }));
// Ngữ pháp (không vào Flashcard)
export const GL = GRAMMAR.map(g => { const it = { id: "g" + g.n, k: g.pattern, m: g.title, r: `HSK ${g.hsk} · ${g.title}`, v: g.explain.join(" "), exs: g.ex, ex: g.ex[0], hsk: String(g.hsk), lesson: g.n, s: g.ex[0][0].split("|").join(""), t: "Ngữ pháp" }; ITEMS[it.id] = it; return it; });
// Shadowing: câu của hội thoại và đoạn văn
export const SL = [], PSL = [];
SHADOW.dlg.forEach(u => u.lines.forEach((l, i) => { const it = { id: "d" + u.id + "_" + i, k: l.zh, r: l.py, v: l.vi, sp: l.role, unit: u.id, s: l.zh, t: "Hội thoại", cat: u.title }; ITEMS[it.id] = it; SL.push(it); }));
SHADOW.psg.forEach(u => u.lines.forEach((l, i) => { const it = { id: "q" + u.id + "_" + i, k: l.zh, r: l.py, v: l.vi, unit: u.id, s: l.zh, t: "Đoạn văn", cat: u.title }; ITEMS[it.id] = it; PSL.push(it); }));

export const WBASE = new Map(); WL.forEach(w => { if (!WBASE.has(w.k)) WBASE.set(w.k, w.id); });
export const idOf = base => WBASE.get(base) || null;
export { HSK_LABEL, wordsWith };
