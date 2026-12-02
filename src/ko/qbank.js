// Kho tạo câu hỏi trắc nghiệm cho từng loại mục học. K cung cấp danh sách mục (WL, FCL, GL, HC, ITEMS).
import { mkChoice, shuf } from './quiz.js';
const pick = a => a[Math.floor(Math.random() * a.length)];

export function makeBank(K) {
  const { WL, GL, HC, FCL, ITEMS } = K;
  const EXP = GL.flatMap(g => g.exs.map(e => ({ k: e[0], vn: e[1], g })));
  const B = {
    w: (it, pool = WL) => mkChoice(it, pool, { q: it.k, sub: "Nghĩa là gì?", f: x => x.v, expl: `${it.k} (${it.r}) = ${it.v}.`, say: it.s, id: it.id, lesson: it.lesson, descr: x => `nghĩa của «${x.k}»` }),
    wr: (it, pool = WL) => mkChoice(it, pool, { q: it.v, sub: "Từ tiếng Hàn là gì?", f: x => x.k, expl: `${it.v} = ${it.k} (${it.r}).`, say: it.s, hearAfter: true, id: it.id, lesson: it.lesson, descr: x => `từ có nghĩa «${x.v}»` }),
    let: it => mkChoice(it, FCL.l, { q: it.k, sub: "Chữ này đọc là gì?", f: x => x.r, expl: `${it.k} đọc là ${it.r}.`, say: it.s, id: it.id, descr: x => `cách đọc của ${x.k}` }),
    h1: h => mkChoice(h, FCL.h, { q: h.hj, sub: "Âm Hán Việt là gì?", f: x => x.hv, expl: `${h.hj} = ${h.hv} (${h.k}, ${h.v}).`, say: h.s, id: h.id, lesson: h.lesson, descr: x => `âm Hán Việt của ${x.hj}` }),
    h2: h => mkChoice(h, FCL.h, { q: h.hj, sub: "Nghĩa là gì?", f: x => x.v, expl: `${h.hj} (${h.hv}) = ${h.v}.`, say: h.s, id: h.id, lesson: h.lesson, descr: x => `nghĩa của ${x.hj}` }),
    h3: h => mkChoice(h, FCL.h, { q: h.hv, sub: `Nghĩa: ${h.v}. Chữ Hán nào?`, f: x => x.hj, expl: `${h.hv} = ${h.hj} (${h.k}).`, say: h.s, hearAfter: true, id: h.id, lesson: h.lesson, descr: x => `chữ Hán của «${x.hv}»` }),
    h4: h => mkChoice(h, FCL.h, { q: h.hj, sub: "Đọc tiếng Hàn là gì?", f: x => x.k, expl: `${h.hj} đọc là ${h.k} (${h.v}).`, say: h.s, hearAfter: true, id: h.id, lesson: h.lesson, descr: x => `cách đọc của ${x.hj}` }),
    c1: c => mkChoice(c, HC, { q: c.c, sub: "Âm Hán Việt là gì?", f: x => x.hv, expl: `${c.c} = ${c.hv} (${c.um}), trong ${c.words.join(", ")}.`, say: c.um, descr: x => `âm Hán Việt của ${x.c}` }),
    c2: c => mkChoice(c, HC, { q: c.c, sub: "Đọc tiếng Hàn là gì?", f: x => x.um, expl: `${c.c} đọc là ${c.um} (${c.hv}).`, say: c.um, hearAfter: true, descr: x => `cách đọc của ${x.c}` }),
    c3: c => mkChoice(c, HC, { q: c.hv, sub: "Chữ Hán nào có âm này?", f: x => x.c, expl: `${c.hv} = ${c.c} (${c.um}).`, say: c.um, hearAfter: true, descr: x => `chữ «${x.hv}»` }),
    gm: g => mkChoice(g, GL, { q: g.k, sub: "Mẫu câu này có nghĩa gì?", f: x => x.m, expl: `${g.k}: ${g.m}. ${g.v}`, say: g.s, id: g.id, lesson: g.lesson, descr: x => `nghĩa của mẫu ${x.k}` }),
    gx: g => { const e = pick(g.exs); return mkChoice(g, GL, { q: e[0], sub: "Câu này dùng mẫu ngữ pháp nào?", f: x => x.k, expl: `${e[0]} = ${e[1]} (mẫu ${g.k}).`, say: e[0], id: g.id, lesson: g.lesson, descr: x => `mẫu «${x.m}»` }); },
    gv: g => { const e = pick(g.exs), me = EXP.find(x => x.k === e[0]); return mkChoice(me, EXP, { q: e[1], sub: "Câu tiếng Hàn nào đúng?", f: x => x.k, expl: `${e[1]} = ${e[0]}.`, say: e[0], hearAfter: true, id: g.id, lesson: g.lesson, descr: x => `câu có nghĩa «${x.vn}»` }); }
  };
  // câu hỏi bất kỳ cho một mục (dùng ở Ghi nhớ)
  B.any = it => {
    if (it.t === "Chữ cái") return B.let(it);
    if (it.t === "Từ vựng") return Math.random() < .5 ? B.w(it) : B.wr(it);
    if (it.t === "Hán-Hàn") return B[pick(["h1", "h2", "h3", "h4"])](it);
    if (it.t === "Ngữ pháp") return B.gm(it);
    const pool = Object.values(ITEMS).filter(x => x.t === it.t);
    return mkChoice(it, pool, { q: it.k, sub: "Nghĩa là gì?", f: x => x.v, expl: `${it.k} = ${it.v}.`, say: it.s, id: it.id, lesson: it.lesson, descr: x => `nghĩa của «${x.k}»` });
  };
  B.EXP = EXP;
  return B;
}
