// Mục Kiểm tra: theo từng bài (từ vựng, ngữ pháp, chữ Hán), tổng hợp 40 câu và các dạng nhanh.
import { LESSONS, FB } from './data.js';
import { shuf } from './quiz.js';

export default function makeTest(K) {
  const { $, WL, GL, HJL, FCL } = K, B = K.bank, pick = a => a[Math.floor(Math.random() * a.length)];
  const fillQ = () => { const f = pick(FB), o = shuf(f[1]), full = f[0].replace("___", f[2]); return { q: f[0], sub: "Chọn trợ từ đúng", o, a: o.indexOf(f[2]), say: full, expl: f[3] + " → " + full, why: j => `«${o[j]}» không đúng ở đây.` }; };
  const rep = (n, fn) => Array.from({ length: n }, fn);
  const lessonQs = n => {
    const qs = [];
    WL.filter(w => w.lesson == n).forEach((w, i) => qs.push(i % 2 ? B.wr(w) : B.w(w)));
    GL.filter(g => g.lesson == n).forEach(g => { qs.push(B.gm(g)); qs.push(B.gx(g)); });
    HJL.filter(h => h.lesson == n).forEach(h => qs.push(B.h1(h)));
    return shuf(qs);
  };
  const lessonCount = n => WL.filter(w => w.lesson == n).length + 2 * GL.filter(g => g.lesson == n).length + HJL.filter(h => h.lesson == n).length;
  const allQs = () => shuf([...rep(12, (_, i) => i % 2 ? B.wr(pick(WL)) : B.w(pick(WL))), ...rep(8, (_, i) => B[["gm", "gx", "gv"][i % 3]](pick(GL))), ...rep(8, (_, i) => B[["h1", "h2", "h3", "h4"][i % 4]](pick(HJL))), ...rep(6, () => B.let(pick(FCL.l))), ...rep(6, fillQ)]);
  const MODES = [["l", "Chữ cái", "Nhìn chữ, chọn cách đọc.", () => rep(10, () => B.let(pick(FCL.l)))], ["w", "Từ vựng (Hàn → Việt)", "Nhìn từ Hàn, chọn nghĩa.", () => rep(10, () => B.w(pick(WL)))], ["wr", "Từ vựng (Việt → Hàn)", "Nhìn nghĩa, chọn từ Hàn.", () => rep(10, () => B.wr(pick(WL)))], ["h", "Từ Hán-Hàn", "Nhìn chữ Hán, chọn âm Hán Việt, nghĩa hoặc từ Hàn.", () => rep(10, (_, i) => B[["h1", "h2", "h3", "h4"][i % 4]](pick(HJL)))], ["g", "Ngữ pháp", "Điền trợ từ và nhận mẫu câu.", () => rep(10, (_, i) => i % 2 ? B[["gm", "gx", "gv"][i % 3]](pick(GL)) : fillQ())], ["mix", "Tổng hợp nhanh", "Trộn mọi dạng, 10 câu.", () => allQs().slice(0, 10)]];

  const open = () => {
    K.page(9, `<p class="sub">Đạt từ 80%. Điểm cao nhất được lưu. Sai câu nào sẽ có giải thích và gợi ý bài cần xem lại.</p><h2 class="kh">Theo bài</h2>` + LESSONS.map(l => `<div class="row" data-qm="b${l.n}"><span class="n">${String(l.n).padStart(2, "0")}</span><div><h3>Bài ${l.n}: ${l.t}<small>${l.k}</small></h3><p>${lessonCount(l.n)} câu: từ vựng, ngữ pháp${HJL.some(h => h.lesson == l.n) ? ", chữ Hán" : ""}${K.best["b" + l.n] != null ? ` · Cao nhất: <b>${K.best["b" + l.n]}/${lessonCount(l.n)}</b>` : ""}</p></div></div>`).join("") + `<h2 class="kh">Tổng hợp</h2><div class="row" data-qm="all"><span class="n">★</span><div><h3>Tổng hợp Sơ cấp 1<small>40 câu</small></h3><p>Từ vựng, ngữ pháp, chữ Hán, chữ cái và trợ từ${K.best.all != null ? ` · Cao nhất: <b>${K.best.all}/40</b>` : ""}</p></div></div><h2 class="kh">Theo dạng (10 câu)</h2>` + MODES.map((m, i) => `<div class="row" data-qm="m${m[0]}"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${m[1]}</h3><p>${m[2]}${K.best["q" + m[0]] != null ? ` · Cao nhất: <b>${K.best["q" + m[0]]}/10</b>` : ""}</p></div></div>`).join(""));
    document.querySelectorAll("[data-qm]").forEach(r => r.onclick = () => run(r.dataset.qm));
  };
  const run = id => {
    let title, qs, key;
    if (id[0] === "b") { const n = +id.slice(1); title = `Bài ${n}: ${LESSONS[n - 1].t}`; qs = lessonQs(n); key = id; }
    else if (id === "all") { title = "Tổng hợp Sơ cấp 1"; qs = allQs(); key = "all"; }
    else { const m = MODES.find(x => "m" + x[0] === id); title = m[1]; qs = m[3](); key = "q" + m[0]; }
    K.runQuiz({ sec: 9, title, qs, key, again: () => run(id), back: open, backLabel: "Danh sách bài kiểm tra" });
  };
  return { open, lessonQs, allQs, MODES, lessonCount };
}
