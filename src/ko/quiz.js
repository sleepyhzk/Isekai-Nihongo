// Bộ máy trắc nghiệm dùng chung cho Kiểm tra, Luyện nhớ Hán-Hàn, Ngữ pháp, Ghi nhớ và phát âm.
// Câu hỏi: { q, sub, o: [nhãn...], a: chỉ số đúng, say, expl, why(j), id, lesson, hearAfter, auto }
export const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Tạo câu hỏi 4 đáp án từ một mục; f(x) lấy nhãn đáp án; descr(x) mô tả mục để giải thích vì sao đáp án sai
export function mkChoice(it, pool, p) {
  const seen = new Set([p.f(it)]), wrong = [];
  shuf(pool).forEach(x => { if (wrong.length < 3 && !seen.has(p.f(x))) { seen.add(p.f(x)); wrong.push(x); } });
  const opts = shuf([it, ...wrong]);
  return { q: p.q, sub: p.sub, o: opts.map(p.f), a: opts.indexOf(it), say: p.say, expl: p.expl, id: p.id, lesson: p.lesson, hearAfter: p.hearAfter, auto: p.auto,
    why: j => { const x = opts[j]; return x && x !== it && p.descr ? `«${p.f(x)}» là ${p.descr(x)}.` : ""; } };
}

export function runQuiz(K, o) {
  const { $, setKb } = K, qs = o.qs, N = qs.length, wrong = [];
  let i = 0, score = 0, done = false;
  const show = () => {
    if (i >= N) return end();
    const q = qs[i]; done = false;
    K.page(o.sec, `<p class="sub">${o.title} · Câu ${i + 1}/${N} · Đúng ${score}</p><div class="kqq">${q.q}<small>${q.sub || ""}</small></div>${q.say && !q.hearAfter ? `<div class="krow"><button class="pill alt" data-p="${q.say}">🔊 Nghe</button></div>` : ""}<div class="kopts">${q.o.map((x, j) => `<button class="kopt" data-o="${j}"><i>${j + 1}</i>${x}</button>`).join("")}</div><div id="kfb"></div>`);
    K.bind();
    const pick = j => {
      if (done) return; done = true;
      const ok = j === q.a; if (ok) score++; else wrong.push(q);
      document.querySelectorAll("[data-o]").forEach(b => { const n = +b.dataset.o; if (n === q.a) b.classList.add("ok"); else if (n === j) b.classList.add("no"); });
      const why = !ok && q.why ? q.why(j) : "";
      $("#kfb").innerHTML = `<p class="kex">${ok ? "Chính xác! " : "Chưa đúng. "}${q.expl || ""}${why ? `<br><small class="kmu">${why}</small>` : ""}</p><div class="krow"><button class="pill alt" id="knx">${i + 1 >= N ? "Xem kết quả →" : "Câu tiếp →"}</button></div>`;
      $("#knx").onclick = () => { i++; show(); };
      if (q.say) K.say(q.say);
    };
    document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => pick(+b.dataset.o));
    setKb(e => { if (/^[1-9]$/.test(e.key) && q.o[+e.key - 1] != null) pick(+e.key - 1); else if ((e.key === "Enter" || e.key === " ") && done) { e.preventDefault(); i++; show(); } });
    if (q.auto && q.say) K.say(q.say, .8);
  };
  const end = () => {
    if (o.key) { const b = K.best; if (b[o.key] == null || score > b[o.key]) { b[o.key] = score; K.saveBest(); } }
    const pass = score / N >= .8, ids = [...new Set(wrong.map(q => q.id).filter(Boolean))], ls = [...new Set(wrong.map(q => q.lesson).filter(Boolean))].sort((a, b) => a - b);
    K.page(o.sec, `<div class="kdet"><div class="kbig">${score}/${N}</div><b>${pass ? "Đạt rồi, giỏi quá! 🎉" : "Chưa đạt, ôn thêm chút nữa nhé 💪"}</b><br><small class="kmu">${o.title}${o.key ? ` · Cao nhất: ${K.best[o.key]}/${N}` : ""}</small>${ls.length && !pass ? `<br><small>Nên xem lại: ${ls.map(l => "Bài " + l).join(", ")}</small>` : ""}</div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button>${o.back ? `<button class="pill alt" id="kbk">← ${o.backLabel || "Quay lại"}</button>` : ""}${wrong.length ? `<button class="pill alt" id="kwr">🔂 Ôn lại câu sai</button>` : ""}${ids.length ? `<button class="pill alt" id="kst">★ Thêm câu sai vào Ghi nhớ</button>` : ""}</div>${wrong.length ? `<h2 class="kh">Các câu sai</h2>` + wrong.map(q => `<div class="kcard"><div class="kt"><div class="kk">${q.q}</div><div class="kex">${q.expl || ""}</div></div>${q.say ? `<button class="ib" data-p="${q.say}">🔊</button>` : ""}</div>`).join("") : ""}`);
    K.bind(); setKb(null);
    $("#kre").onclick = () => o.again();
    if (o.back) $("#kbk").onclick = () => o.back();
    const w = $("#kwr"); if (w) w.onclick = () => { const retry = { ...o, key: null, title: "Ôn lại câu sai", qs: wrong.slice() }; retry.again = () => K.runQuiz(retry); K.runQuiz(retry); };
    const s = $("#kst"); if (s) s.onclick = () => { ids.forEach(k => K.star.add(k)); K.saveStar(); K.toast("Đã thêm " + ids.length + " mục vào Ghi nhớ"); s.hidden = true; };
  };
  show();
}
