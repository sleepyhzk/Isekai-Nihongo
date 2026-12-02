// Luyện gõ tiếng Trung: hiện nghĩa tiếng Việt, người học gõ pinyin (không cần dấu thanh) hoặc chữ Hán.
import { matchTyped, plain } from "./data.js";

const strip = s => String(s).replace(/[，。！？、；：“”‘’（）《》…—～·,.!?;:()"'\s]/g, "");
const promptOf = it => it.t === "Hán tự" ? `${it.hv ? it.hv + " · " : ""}${it.v}` : it.t === "Bộ thủ" ? `Bộ ${it.v}${it.hv ? " (" + it.hv + ")" : ""}` : it.t === "Pinyin" ? `Âm tiết mẫu của «${it.sym}»` : it.t === "Ngữ pháp" ? it.ex[2] : it.v;
const shownK = it => it.t === "Ngữ pháp" ? strip(it.ex[0].split("|").join("")) : it.t === "Pinyin" ? it.hz : it.k;
const answerR = it => it.t === "Ngữ pháp" ? it.ex[1].split("|").join(" ") : it.t === "Pinyin" ? it.py : it.r;
const showAns = it => `${shownK(it)}${answerR(it) ? " (" + answerR(it) + ")" : ""}`;

export function runTyping(K, o) {
  const { $ } = K, items = o.items.slice(), N = items.length, wrong = [];
  let i = 0, errs = 0, shown = false, t0 = Date.now();
  const next = () => { i++; show(); };
  const show = () => {
    if (i >= N) return end();
    const it = items[i]; shown = false;
    const big = it.t === "Pinyin" ? `<div style="font-size:64px;line-height:1.1;margin-bottom:6px">${it.hz}</div>` : "";
    K.page(o.sec, `<p class="sub">${o.title} · ${i + 1}/${N} · Sai ${errs}</p><div class="kqq">${big}${promptOf(it)}<small>Gõ pinyin (không cần dấu thanh, ü gõ là v hoặc u) hoặc chữ Hán</small></div><input class="kin" id="kti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án rồi nhấn Enter…"><div id="kfb"></div><div class="krow"><button class="pill alt" id="kck">Kiểm tra</button><button class="pill alt" id="ksk">Bỏ qua, xem đáp án</button></div>`);
    const inp = $("#kti"); if (inp.focus) inp.focus();
    const ok = v => matchTyped(v, shownK(it), answerR(it));
    const good = () => { $("#kfb").innerHTML = `<p class="kex">✔ Đúng rồi! <b>${showAns(it)}</b></p>`; K.say(it.s || it.k); shown = true; setTimeout(() => { if (shown && items[i] === it) next(); }, 650); };
    const bad = skip => { if (shown) return next(); errs++; wrong.push(it); shown = true; $("#kfb").innerHTML = `<p class="kex">${skip ? "Đáp án: " : "Chưa đúng. Đáp án: "}<b>${showAns(it)}</b></p><div class="krow"><button class="pill alt" id="knx">Tiếp →</button></div>`; $("#knx").onclick = next; K.say(it.s || it.k); };
    const check = force => { if (shown) return; const v = inp.value; if (!v.trim()) return; if (ok(v)) good(); else if (force) bad(false); };
    inp.oninput = () => check(false);
    inp.onkeydown = e => { if (e.key === "Enter") { if (shown) next(); else check(true); } };
    $("#kck").onclick = () => { if (shown) next(); else check(true); };
    $("#ksk").onclick = () => { if (shown) next(); else bad(true); };
  };
  const end = () => {
    const secs = Math.round((Date.now() - t0) / 1000), ids = [...new Set(wrong.map(x => x.id).filter(Boolean))];
    K.page(o.sec, `<div class="kdet"><div class="kbig">${N - new Set(wrong).size}/${N}</div><b>${wrong.length ? "Xong rồi, ôn lại các mục sai nhé" : "Hoàn hảo, không sai mục nào! 🎉"}</b><br><small class="kmu">${o.title} · ${secs} giây · Sai ${errs} lần</small></div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button>${o.back ? `<button class="pill alt" id="kbk">← ${o.backLabel || "Quay lại"}</button>` : ""}${ids.length ? `<button class="pill alt" id="kst">★ Thêm mục sai vào Ghi nhớ</button>` : ""}</div>${wrong.length ? `<h2 class="kh">Các mục sai</h2>` + [...new Set(wrong)].map(it => `<div class="kcard"><div class="kt"><div class="kk">${shownK(it)}</div><div class="kr">${answerR(it) || ""}</div><div class="kv">${promptOf(it)}</div></div><button class="ib" data-p="${it.s || it.k}">🔊</button></div>`).join("") : ""}`);
    K.bind(); K.setKb(null);
    $("#kre").onclick = () => o.again(); if (o.back) $("#kbk").onclick = () => o.back();
    const s = $("#kst"); if (s) s.onclick = () => { ids.forEach(k => K.star.add(k)); K.saveStar(); K.toast("Đã thêm " + ids.length + " mục vào Ghi nhớ"); s.hidden = true; };
  };
  show();
}
export { plain };
