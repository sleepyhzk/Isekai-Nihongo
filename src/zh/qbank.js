// Kho tạo câu hỏi trắc nghiệm tiếng Trung cho từng loại mục học.
import { mkChoice, shuf } from "../ko/quiz.js";
import { WL, CL, HL, RL, GL, FCL, ITEMS } from "./items.js";
import { wordsWith } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const HV = HL.filter(h => h.hv);
const EXP = GL.flatMap(g => g.exs.map(e => ({ k: e[0].split("|").join(""), vn: e[2], g })));
// Chọn đáp án gây nhiễu cùng cấp HSK cho dễ nhầm hơn
const near = (it, pool) => { const s = pool.filter(x => x.hsk === it.hsk); return s.length >= 12 ? s : pool; };

export const B = {
  w: it => mkChoice(it, near(it, WL), { q: it.k, sub: it.r, f: x => x.v, expl: `${it.k} (${it.r}) = ${it.v}.${it.hv ? " Hán Việt: " + it.hv + "." : ""}`, say: it.s, hearAfter: false, id: it.id, descr: x => `nghĩa của «${x.k}»` }),
  wr: it => mkChoice(it, near(it, WL), { q: it.v, sub: "Từ tiếng Trung là gì?", f: x => x.k, expl: `${it.v} = ${it.k} (${it.r}).`, say: it.s, hearAfter: true, id: it.id, descr: x => `từ có nghĩa «${x.v}»` }),
  wp: it => mkChoice(it, near(it, WL), { q: it.k, sub: `${it.v} · Đọc là gì?`, f: x => x.r, expl: `${it.k} đọc là ${it.r}.`, say: it.s, hearAfter: true, id: it.id, descr: x => `cách đọc của «${x.k}»` }),
  c: it => mkChoice(it, CL.filter(x => x.hsk === it.hsk), { q: it.k, sub: it.r, f: x => x.v, expl: `${it.k} = ${it.v}.`, say: it.s, id: it.id, descr: x => `nghĩa của «${x.k}»` }),
  h1: h => mkChoice(h, HV, { q: h.k, sub: h.r, f: x => x.hv, expl: `${h.k} (${h.r}): ${h.hv}, nghĩa là ${h.v}.`, say: h.s, hearAfter: true, id: h.id, descr: x => `âm Hán Việt của ${x.k}` }),
  h2: h => mkChoice(h, HL, { q: h.k, sub: h.r, f: x => x.v, expl: h.hv ? `Âm Hán Việt: ${h.hv}.` : `${h.k} (${h.r}) = ${h.v}.`, say: h.s, hearAfter: true, id: h.id, descr: x => `nghĩa của ${x.k}` }),
  h3: h => mkChoice(h, HV, { q: `${h.hv} · ${h.v}`, sub: "Chữ Hán nào?", f: x => x.k, expl: `${h.k} (${h.r}).`, say: h.s, hearAfter: true, id: h.id, descr: x => `chữ «${x.hv}»` }),
  h4: h => { const w = wordsWith(h.k, 1)[0]; return mkChoice(h, HL, { q: h.k, sub: "Đọc pinyin là gì?", f: x => x.r, expl: w ? `Trong từ ${w.k} (${w.r}): ${w.v}.` : `${h.k} đọc là ${h.r}.`, say: h.s, hearAfter: true, id: h.id, descr: x => `cách đọc của ${x.k}` }); },
  r1: r => mkChoice(r, RL, { q: r.k, sub: `${r.r} · ${r.hv}`, f: x => x.v, expl: `Ví dụ: ${r.examples.slice(0, 4).join(" ")}`, say: r.s, id: r.id, descr: x => `nghĩa của bộ ${x.k}` }),
  r2: r => mkChoice(r, RL, { q: `${r.v} (${r.hv})`, sub: "Bộ thủ nào?", f: x => x.k, expl: `${r.k} ${r.r}. Ví dụ: ${r.examples.slice(0, 4).join(" ")}`, say: r.s, hearAfter: true, id: r.id, descr: x => `bộ «${x.v}»` }),
  gm: g => mkChoice(g, GL, { q: g.k, sub: "Mẫu câu này có nghĩa gì?", f: x => x.m, expl: `${g.k}: ${g.m}. ${g.v}`, say: g.s, id: g.id, lesson: g.lesson, descr: x => `tên mẫu ${x.k}` }),
  gx: g => { const e = pick(g.exs), zh = e[0].split("|").join(""); return mkChoice(g, GL, { q: zh, sub: `${e[2]} · Câu này dùng mẫu nào?`, f: x => x.k, expl: `${zh} = ${e[2]} (mẫu ${g.k}).`, say: zh, id: g.id, lesson: g.lesson, descr: x => `mẫu «${x.m}»` }); },
  gv: g => { const e = pick(g.exs), zh = e[0].split("|").join(""), me = EXP.find(x => x.k === zh) || EXP[0]; return mkChoice(me, EXP, { q: e[2], sub: "Câu tiếng Trung nào đúng?", f: x => x.k, expl: `${e[2]} = ${zh}.`, say: zh, hearAfter: true, id: g.id, lesson: g.lesson, descr: x => `câu có nghĩa «${x.vn}»` }); },
  l: it => mkChoice(it, FCL.l.filter(x => x.kind === it.kind), { q: it.k, sub: `Âm tiết mẫu: ${it.hz} (${it.vi})`, f: x => x.py, expl: `${it.k}: ${it.tip} Ví dụ ${it.hz} ${it.py}.`, say: it.hz, id: it.id, descr: x => `âm tiết mẫu của «${x.k}»` }),
};
// câu hỏi bất kỳ cho một mục (dùng ở Ghi nhớ)
B.any = it => {
  if (it.t === "Từ vựng") return pick([B.w, B.wr, B.wp])(it);
  if (it.t === "Giao tiếp") return B.c(it);
  if (it.t === "Hán tự") return pick(it.hv ? [B.h1, B.h2, B.h3, B.h4] : [B.h2, B.h4])(it);
  if (it.t === "Bộ thủ") return pick([B.r1, B.r2])(it);
  if (it.t === "Ngữ pháp") return B.gm(it);
  if (it.t === "Pinyin") return B.l(it);
  const pool = Object.values(ITEMS).filter(x => x.t === it.t);
  return mkChoice(it, pool, { q: it.k, sub: "Nghĩa là gì?", f: x => x.v, expl: `${it.k} = ${it.v}.`, say: it.s, id: it.id, descr: x => `nghĩa của «${x.k}»` });
};
B.EXP = EXP;
export { shuf };
