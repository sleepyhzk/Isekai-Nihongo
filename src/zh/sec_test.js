// Mục Kiểm tra: tổng hợp theo cấp HSK, từ vựng theo cấp và chủ đề, Hán tự, ngữ pháp và các dạng nhanh.
import { HSK_LABEL, HSK_KEYS, TOPICS } from "./data.js";
import { shuf } from "../ko/quiz.js";

export default function makeTest(K) {
  const { $, WL, GL, HL, CL, RL } = K, B = K.bank, pick = a => a[Math.floor(Math.random() * a.length)];
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const smp = (list, n) => shuf(list).slice(0, n);
  const vq = (list, n) => smp(list, n).map((w, i) => [B.w, B.wr, B.wp][i % 3](w));
  const hq = (list, n) => smp(list, n).map((h, i) => B[(h.hv ? ["h1", "h2", "h3", "h4"] : ["h2", "h4"])[i % (h.hv ? 4 : 2)]](h));
  const gq = (list, n) => smp(list, n).map((g, i) => B[["gm", "gx", "gv"][i % 3]](g));
  const cap = lv => lv === "all" ? HSK_KEYS : HSK_KEYS.slice(0, +lv);
  // Tổng hợp theo cấp: 1 = HSK 1, 2 = HSK 1–2, 3 = HSK 1–3
  const mix = lv => {
    const ks = cap(lv), w = WL.filter(x => ks.includes(x.hsk)), h = HL.filter(x => ks.includes(x.hsk)), g = GL.filter(x => +x.hsk <= (+lv || 3)), c = CL.filter(x => +x.hsk <= (+lv || 3));
    return shuf([...vq(w, 16), ...hq(h, 8), ...gq(g, 8), ...rep(4, () => B.c(pick(c))), ...rep(4, () => B.l(pick(K.FCL.l)))]);
  };
  const MODES = [
    ["wv", "Từ vựng (Trung → Việt)", "Nhìn từ Trung, chọn nghĩa.", () => rep(10, () => B.w(pick(WL)))],
    ["wr", "Từ vựng (Việt → Trung)", "Nhìn nghĩa, chọn từ Trung.", () => rep(10, () => B.wr(pick(WL)))],
    ["wp", "Đọc pinyin", "Nhìn chữ, chọn cách đọc đúng.", () => rep(10, () => B.wp(pick(WL)))],
    ["h", "Hán tự", "Chọn âm Hán Việt, nghĩa, chữ hoặc pinyin.", () => hq(HL, 10)],
    ["r", "Bộ thủ", "Nhìn bộ thủ, chọn nghĩa, hoặc ngược lại.", () => rep(10, i => B[i % 2 ? "r2" : "r1"](pick(RL)))],
    ["g", "Ngữ pháp", "Nhận mẫu câu, ghép nghĩa và chọn câu đúng.", () => gq(GL, 10)],
    ["c", "Câu giao tiếp", "Nhìn câu, chọn nghĩa.", () => rep(10, () => B.c(pick(CL)))],
    ["p", "Pinyin (âm tiết mẫu)", "Nhìn thanh mẫu hoặc vận mẫu, chọn âm tiết mẫu.", () => rep(10, () => B.l(pick(K.FCL.l)))],
    ["mix", "Tổng hợp nhanh", "Trộn mọi dạng, 10 câu.", () => mix("all").slice(0, 10)],
  ];
  const open = () => {
    const bt = k => K.best[k] != null ? ` · Cao nhất: <b>${K.best[k]}</b>` : "";
    K.page(9, `<p class="sub">Đạt từ 80%. Điểm cao nhất được lưu. Sai câu nào sẽ có giải thích và gợi ý để thêm vào Ghi nhớ.</p><h2 class="kh">Tổng hợp theo cấp HSK (40 câu)</h2>` + [["1", "Tổng hợp HSK 1"], ["2", "Tổng hợp HSK 1–2"], ["3", "Tổng hợp HSK 1–3"]].map((r, i) => `<div class="row" data-qm="mx${r[0]}"><span class="n">★</span><div><h3>${r[1]}<small>40 câu</small></h3><p>Từ vựng, Hán tự, ngữ pháp, giao tiếp và pinyin${bt("mx" + r[0])}</p></div></div>`).join("") + `<h2 class="kh">Từ vựng theo cấp (20 câu)</h2>` + HSK_KEYS.map((k, i) => `<div class="row" data-qm="vl${k}"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${HSK_LABEL[k]}</h3><p>${WL.filter(w => w.hsk === k).length} từ trong kho${bt("vl" + k)}</p></div></div>`).join("") + `<h2 class="kh">Từ vựng theo chủ đề (15 câu)</h2>` + TOPICS.map((t, i) => `<div class="row" data-qm="vt${t[0]}"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${t[1]}</h3><p>${WL.filter(w => w.topic === t[0]).length} từ${bt("vt" + t[0])}</p></div></div>`).join("") + `<h2 class="kh">Theo dạng (10 câu)</h2>` + MODES.map((m, i) => `<div class="row" data-qm="m${m[0]}"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${m[1]}</h3><p>${m[2]}${bt("q" + m[0])}</p></div></div>`).join(""));
    document.querySelectorAll("[data-qm]").forEach(r => r.onclick = () => run(r.dataset.qm));
  };
  const run = id => {
    let title, qs, key;
    if (id.startsWith("mx")) { const lv = id.slice(2); title = lv === "1" ? "Tổng hợp HSK 1" : "Tổng hợp HSK 1–" + lv; qs = mix(lv).slice(0, 40); key = id; }
    else if (id.startsWith("vl")) { const k = id.slice(2); title = "Từ vựng " + HSK_LABEL[k]; qs = vq(WL.filter(w => w.hsk === k), 20); key = id; }
    else if (id.startsWith("vt")) { const k = id.slice(2); title = "Chủ đề: " + (TOPICS.find(t => t[0] === k) || [0, k])[1]; qs = vq(WL.filter(w => w.topic === k), 15); key = id; }
    else { const m = MODES.find(x => "m" + x[0] === id); title = m[1]; qs = m[3](); key = "q" + m[0]; }
    K.runQuiz({ sec: 9, title, qs, key, again: () => run(id), back: open, backLabel: "Danh sách bài kiểm tra" });
  };
  return { open, MODES };
}
