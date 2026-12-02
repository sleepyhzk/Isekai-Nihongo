// Luyện gõ: hiện nghĩa tiếng Việt, người học gõ chữ Hàn hoặc phiên âm La-tinh.
import { variants, norm } from './hangul.js';

export function answersOf(it) {
  if (it.t === "Ngữ pháp" && it.ex) return variants(it.ex[0]);
  if (it.t === "Chữ cái") return it.r.split("/").map(x => norm(x.replace(/\(.*?\)/g, ""))).filter(Boolean);
  return [...new Set([...variants(it.k), norm(it.r || "")])].filter(Boolean);
}
const promptOf = it => it.t === "Ngữ pháp" && it.ex ? it.ex[1] : it.t === "Chữ cái" ? `Chữ ${it.k} đọc là gì?` : it.t === "Hán-Hàn" ? `${it.hj} (${it.v})` : it.v;
const showAns = it => it.t === "Ngữ pháp" && it.ex ? it.ex[0] : it.t === "Chữ cái" ? `${it.k} = ${it.r}` : `${it.k}${it.r && it.t !== "Hán-Hàn" ? " (" + it.r + ")" : ""}`;

export function runTyping(K, o) {
  const { $ } = K, items = o.items.slice(), N = items.length, wrong = [];
  let i = 0, errs = 0, shown = false, t0 = Date.now();
  const next = () => { i++; show(); };
  const show = () => {
    if (i >= N) return end();
    const it = items[i], acc = answersOf(it); shown = false;
    K.page(o.sec, `<p class="sub">${o.title} · ${i + 1}/${N} · Sai ${errs}</p><div class="kqq">${promptOf(it)}<small>Gõ chữ Hàn hoặc phiên âm La-tinh (ví dụ: annyeonghaseyo)</small></div><input class="kin" id="kti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án rồi nhấn Enter…"><div id="kfb"></div><div class="krow"><button class="pill alt" id="kck">Kiểm tra</button><button class="pill alt" id="ksk">Bỏ qua, xem đáp án</button></div>`);
    const inp = $("#kti"); if (inp.focus) inp.focus();
    const good = () => { $("#kfb").innerHTML = `<p class="kex">✔ Đúng rồi! <b>${showAns(it)}</b></p>`; K.say(it.s || it.k); shown = true; setTimeout(() => { if (shown && items[i] === it) next(); }, 650); };
    const bad = skip => { if (shown) return next(); errs++; wrong.push(it); shown = true; $("#kfb").innerHTML = `<p class="kex">${skip ? "Đáp án: " : "Chưa đúng. Đáp án: "}<b>${showAns(it)}</b></p><div class="krow"><button class="pill alt" id="knx">Tiếp →</button></div>`; $("#knx").onclick = next; K.say(it.s || it.k); };
    const check = force => { if (shown) return; const v = norm(inp.value); if (!v) return; if (acc.includes(v)) good(); else if (force) bad(false); };
    inp.oninput = () => check(false);
    inp.onkeydown = e => { if (e.key === "Enter") { if (shown) next(); else check(true); } };
    $("#kck").onclick = () => { if (shown) next(); else check(true); };
    $("#ksk").onclick = () => { if (shown) next(); else bad(true); };
  };
  const end = () => {
    const secs = Math.round((Date.now() - t0) / 1000), ids = [...new Set(wrong.map(x => x.id).filter(Boolean))];
    K.page(o.sec, `<div class="kdet"><div class="kbig">${N - new Set(wrong).size}/${N}</div><b>${wrong.length ? "Xong rồi, ôn lại các mục sai nhé" : "Hoàn hảo, không sai mục nào! 🎉"}</b><br><small class="kmu">${o.title} · ${secs} giây · Sai ${errs} lần</small></div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button>${o.back ? `<button class="pill alt" id="kbk">← ${o.backLabel || "Quay lại"}</button>` : ""}${ids.length ? `<button class="pill alt" id="kst">★ Thêm mục sai vào Ghi nhớ</button>` : ""}</div>${wrong.length ? `<h2 class="kh">Các mục sai</h2>` + [...new Set(wrong)].map(it => `<div class="kcard"><div class="kt"><div class="kk">${showAns(it)}</div><div class="kv">${promptOf(it)}</div></div><button class="ib" data-p="${it.s || it.k}">🔊</button></div>`).join("") : ""}`);
    K.bind(); K.setKb(null);
    $("#kre").onclick = () => o.again(); if (o.back) $("#kbk").onclick = () => o.back();
    const s = $("#kst"); if (s) s.onclick = () => { ids.forEach(k => K.star.add(k)); K.saveStar(); K.toast("Đã thêm " + ids.length + " mục vào Ghi nhớ"); s.hidden = true; };
  };
  show();
}
