// Ghép câu: sắp xếp các mảnh (từ và trợ từ) thành câu đúng theo nghĩa tiếng Việt.
import { analyze } from './gloss.js';
import { shuf } from './quiz.js';

// Tách câu thành các mảnh nhỏ (gốc từ, trợ từ...). Dấu câu gắn vào mảnh cuối.
export function chunks(sentence) {
  const out = [];
  sentence.split(/\s+/).forEach(tok => {
    const a = analyze(tok)[0], punct = (tok.match(/[.,!?]+$/) || [""])[0];
    if (a && a.parts.length > 1) a.parts.forEach(p => out.push(p.t)); else out.push(tok.replace(/[.,!?]+$/, ""));
    if (punct) out[out.length - 1] += punct;
  });
  return out;
}
export const puzzleItems = pairs => pairs.map(([k, vn, lesson]) => ({ k, vn, lesson, ch: chunks(k) })).filter(x => x.ch.length >= 3);

export function runPuzzle(K, o) {
  const { $ } = K, items = o.items, N = items.length;
  let i = 0, score = 0;
  const show = () => {
    if (i >= N) return end();
    const it = items[i]; let answer = [], bank = shuf(it.ch.map((c, x) => ({ c, x })));
    K.page(o.sec, `<p class="sub">${o.title} · Câu ${i + 1}/${N} · Đúng ${score}</p><div class="kqq">${it.vn}<small>Chạm các mảnh theo đúng thứ tự để ghép câu tiếng Hàn</small></div><div class="kans" id="kans"></div><div class="kbank" id="kbank"></div><div id="kfb"></div><div class="krow"><button class="pill alt" id="kck">Kiểm tra</button><button class="pill alt" id="krs">↺ Làm lại</button></div>`);
    const draw = () => {
      $("#kans").innerHTML = answer.map((a, n) => `<button class="chip on" data-an="${n}">${a.c}</button>`).join("") || `<small class="kmu">Chưa chọn mảnh nào</small>`;
      $("#kbank").innerHTML = bank.map((b, n) => `<button class="chip" data-bn="${n}">${b.c}</button>`).join("");
      document.querySelectorAll("[data-an]").forEach(b => b.onclick = () => { bank.push(answer.splice(+b.dataset.an, 1)[0]); draw(); });
      document.querySelectorAll("[data-bn]").forEach(b => b.onclick = () => { answer.push(bank.splice(+b.dataset.bn, 1)[0]); draw(); });
    };
    draw();
    $("#krs").onclick = () => { bank = shuf(it.ch.map((c, x) => ({ c, x }))); answer = []; draw(); };
    $("#kck").onclick = () => {
      if (bank.length) { $("#kfb").innerHTML = `<p class="kex">Hãy dùng hết các mảnh trước khi kiểm tra.</p>`; return; }
      const ok = answer.map(a => a.c).join("") === it.ch.join("");
      if (ok) score++;
      $("#kfb").innerHTML = `<p class="kex">${ok ? "Chính xác! " : "Chưa đúng. "}<b>${it.k}</b></p><div class="krow"><button class="pill alt" id="knx">${i + 1 >= N ? "Xem kết quả →" : "Câu tiếp →"}</button></div>`;
      $("#knx").onclick = () => { i++; show(); }; K.say(it.k);
    };
  };
  const end = () => {
    K.page(o.sec, `<div class="kdet"><div class="kbig">${score}/${N}</div><b>${score / N >= .8 ? "Giỏi quá! 🎉" : "Cố gắng thêm chút nhé 💪"}</b><br><small class="kmu">${o.title}</small></div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button>${o.back ? `<button class="pill alt" id="kbk">← ${o.backLabel || "Quay lại"}</button>` : ""}</div>`);
    K.setKb(null); $("#kre").onclick = () => o.again(); if (o.back) $("#kbk").onclick = () => o.back();
  };
  show();
}
