// Phần tiếng Trung của Manabi. Dùng chung khung (thanh trên, đèn lồng, độ sáng, nút Quay lại) với phần tiếng Nhật và tiếng Hàn.
// main.js tạo module này một lần qua createZh(ctx) và gọi zh.home() / zh.memo().
import { getLang } from "../lang.js";
import { shuf, runQuiz } from "../ko/quiz.js";
import { runTyping } from "./typing.js";
import { runPuzzle, puzzleItems } from "./puzzle.js";
import { glossHtml } from "./gloss.js";
import { HSK_LABEL, HSK_KEYS, TOPICS, TOPIC_LABEL, CONV_CATS, HANZI_LESSONS, HANZI, RADICALS, HANZI_MAP, wordsWith, wordHanViet, breakdown, stripPunct, plain } from "./data.js";
import { ITEMS, FCL, WL, CL, HL, RL, GL, SL, PSL, PL, idOf } from "./items.js";
import { B } from "./qbank.js";
import makeIntro from "./sec_intro.js";
import makeShadow from "./sec_shadow.js";
import makeApp from "./sec_app.js";
import makeTest from "./sec_test.js";

export const ZM = [["入", "Làm quen", "入门", "Pinyin: thanh mẫu, vận mẫu, 4 thanh điệu, luyện gõ và luyện nghe.", "#4dd0e1", ""], ["词", "Từ vựng", "词汇", "Hơn 1.100 từ HSK 1–3, chia theo cấp và chủ đề, có nghe và phân tích.", "#4ade80", "词汇"], ["卡", "Flashcard", "闪卡", "Ôn thẻ pinyin, từ, câu và Hán tự theo lịch lặp lại.", "#38bdf8", ""], ["汉", "Hán tự", "汉字", "742 chữ, 59 bộ thủ, âm Hán Việt, tra chữ và tập viết.", "#9b87f5", "汉字"], ["记", "Ghi nhớ", "记忆", "Gom mục đã ★ và thẻ chưa thuộc để ôn lại.", "#ff7eb6", ""], ["法", "Ngữ pháp", "语法", "40 cấu trúc HSK 1–3, ghép câu và luyện nhớ.", "#fbbf24", "语法"], ["跟", "Shadowing", "跟读", "Hội thoại, đoạn văn, vấn đáp, đóng vai và ghi âm giọng bạn.", "#818cf8", ""], ["话", "Giao tiếp", "会话", "100 mẫu câu theo chủ đề dùng ngay mỗi ngày.", "#fb923c", "会话"], ["附", "Phụ lục", "附录", "Số đếm, lượng từ, giờ giấc, ngày tháng và trợ từ.", "#34d399", ""], ["考", "Kiểm tra", "测验", "Kiểm tra theo cấp HSK, chủ đề, Hán tự, ngữ pháp và tổng hợp.", "#f87171", "测验"]];

const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const SV = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// ----- Giọng đọc: dùng giọng tiếng Trung phổ thông của trình duyệt (Edge có giọng "Natural" tự nhiên nhất) -----
let zv = null;
const pickVoice = () => { try { const v = speechSynthesis.getVoices().filter(x => /^zh[-_](cn|hans)|^zh$|^cmn/i.test(x.lang.replace("_", "-")) || /^zh/i.test(x.lang)); const cn = v.filter(x => !/hk|tw|yue|cantonese|hant/i.test(x.lang + x.name)); const L = cn.length ? cn : v; zv = L.find(x => /natural|online|xiaoxiao|xiaoyi|yunxi|huihui/i.test(x.name)) || L[0] || null; } catch (e) {} };
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}

export function createZh(ctx) {
  const { $, toast, leave, setBack, stopSay, home, setCount } = ctx;
  const star = new Set(LS("zz_star", [])), fc = LS("zz_fc", {}), best = LS("zz_t", {});
  let curS = -1, kb = null, autoT = 0;
  const saveStar = () => { SV("zz_star", [...star]); setCount(star.size); };
  const zhVoices = () => { try { return speechSynthesis.getVoices().filter(x => /^zh/i.test(x.lang)); } catch (e) { return []; } };
  const say = (t, rate = .85, cb, pitch, vname) => { try { stopSay(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "zh-CN"; const vv = vname && zhVoices().find(x => x.name === vname); if (vv) u.voice = vv; else if (zv) u.voice = zv; u.rate = rate; if (pitch) u.pitch = pitch; if (cb) { u.onend = cb; u.onerror = cb; } speechSynthesis.speak(u); } catch (e) { if (cb) cb(); } };
  addEventListener("keydown", e => { if (getLang() !== "zh" || !kb || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; kb(e); });

  const esc = x => String(x).replace(/"/g, "&quot;");
  const sBtn = id => `<button class="ib ${star.has(id) ? "on" : ""}" data-s="${id}" title="Đưa vào Ghi nhớ">★</button>`;
  const bind = (root = document) => {
    root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => say(b.dataset.p));
    root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const k = b.dataset.s; star.has(k) ? star.delete(k) : star.add(k); b.classList.toggle("on"); saveStar(); });
    root.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const p = b.closest(".kcard,.card").querySelector(".kgp"), t = b.dataset.g; if (!p.hidden && p.dataset.t === t) { p.hidden = true; return; } p.dataset.t = t; p.innerHTML = glossHtml(t, b.dataset.gr || ""); p.hidden = false; bind(p); });
  };
  const hvOf = it => (it.hv ? ` · Hán Việt: ${it.hv}` : "");
  const card = it => `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div></div><button class="ib" data-p="${esc(it.s)}" title="Nghe">🔊</button><button class="ib" data-g="${esc(it.k)}" data-gr="${esc(it.r)}" title="Phân tích">🔍</button>${sBtn(it.id)}<div class="kgp" hidden></div></div>`;
  const page = (i, html) => { leave(); stopSay(); try { speechSynthesis.cancel(); } catch (e) {} clearTimeout(autoT); kb = null; curS = i; setBack(home); $("#back").hidden = false; const m = ZM[i]; $("#app").innerHTML = `<div style="color:${m[4]};font-size:12px">${m[2]}</div><h1>${m[1]}</h1>` + html; };
  const chips = (list, on, attr) => `<div class="kch">${list.map(([k, n]) => `<button class="chip ${k == on ? "on" : ""}" ${attr}="${k}">${n}</button>`).join("")}</div>`;
  const rec = (g, c, sel) => { document.querySelectorAll(sel).forEach(b => b.onclick = () => { document.querySelectorAll(sel).forEach(x => x.classList.toggle("on", x == b)); c(b); }); };

  const K = { $, toast, say, voices: zhVoices, setBack, page, chips, bind, sBtn, card, idOf, star, saveStar, fc, best, saveBest: () => SV("zz_t", best), SV, LS, shuf, setKb: f => { kb = f; }, setAuto: t => { autoT = t; }, clearAuto: () => clearTimeout(autoT), live: i => curS === i && getLang() === "zh", ITEMS, WL, CL, SL, PSL, PL, HL, RL, GL, FCL, sec: i => SEC[i](), flash: o => s2(o), runTyping: o => runTyping(K, o), runQuiz: o => runQuiz(K, o), runPuzzle: o => runPuzzle(K, o), bank: B };
  const s0 = makeIntro(K), s6 = makeShadow(K), s8 = makeApp(K), tests = makeTest(K);

  function zhome() {
    leave(); stopSay(); clearTimeout(autoT); kb = null; curS = -1; setCount(star.size);
    document.body.classList.add("ishome"); setBack(home); $("#back").hidden = true;
    $("#app").innerHTML = `<div class="hw" aria-hidden="true"><span>学</span></div><div class="kn">学汉语</div><h1>Chào bạn,<br><b>hôm nay học gì?</b></h1><p class="sub">Chọn một mục để bắt đầu. Mỗi mục có bài học, thẻ ghi nhớ và bài luyện riêng.</p><p class="sub kmu">Lộ trình bám khung HSK 1–3 (chuẩn HSK 3.0): Pinyin rồi từ vựng, Hán tự, ngữ pháp. Nội dung do mình tự soạn, không sao chép từ sách.</p>` + ZM.map((m, i) => `<div class="row" data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="ic" style="color:${m[4]}">${m[0]}</span><div><h3>${m[1]}<small>${m[2]}</small></h3><p>${m[3]}</p></div>${m[5] ? `<span class="wm" aria-hidden="true">${m[5]}</span>` : ""}</div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
    document.querySelectorAll(".row").forEach(r => r.onclick = () => SEC[+r.dataset.i]());
  }

  // ===== 02 Từ vựng: theo cấp HSK hoặc theo chủ đề =====
  let vm = "hsk", vq = "", vshow = 40;
  const groupsOf = mode => mode === "hsk" ? HSK_KEYS.map(k => [k, HSK_LABEL[k], WL.filter(w => w.hsk === k)]) : TOPICS.map(([k, n]) => [k, n, WL.filter(w => w.topic === k)]);
  function s1(g) {
    if (g == null) {
      page(1, `<p class="sub">Học từ theo cấp HSK hoặc theo chủ đề: nghe phát âm, chạm vào nghĩa để ẩn/hiện, ★ để ghi nhớ, 🔍 để xem từng chữ và âm Hán Việt.</p>${chips([["hsk", "Theo cấp HSK"], ["topic", "Theo chủ đề"]], vm, "data-vm")}<input class="kin" id="vqi" placeholder="Tìm từ: chữ Hán, pinyin hoặc nghĩa…" value="${esc(vq)}"><div id="vb"></div>`);
      const draw = () => {
        const q = vq.trim().toLowerCase();
        if (q) {
          const f = WL.filter(w => (w.k + " " + w.r + " " + plain(w.r) + " " + w.v).toLowerCase().includes(q) || plain(w.r).includes(plain(q) || "§")).slice(0, 80);
          $("#vb").innerHTML = f.length ? f.map(card).join("") + (f.length >= 80 ? `<p class="sub">Hiện 80 kết quả đầu, hãy gõ cụ thể hơn.</p>` : "") : `<p class="sub">Không tìm thấy từ nào.</p>`; bind($("#vb")); return;
        }
        $("#vb").innerHTML = groupsOf(vm).map(([k, n, list], j) => `<div class="row" data-vg="${k}"><span class="n">${String(j + 1).padStart(2, "0")}</span><div><h3>${n}<small>${vm === "hsk" ? "HSK" : "Chủ đề"}</small></h3><p>${list.length} từ</p></div></div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
        document.querySelectorAll("[data-vg]").forEach(r => r.onclick = () => { vshow = 40; s1(r.dataset.vg); });
      };
      rec(0, b => { vm = b.dataset.vm; draw(); }, "[data-vm]");
      $("#vqi").oninput = e => { vq = e.target.value; draw(); };
      draw(); return;
    }
    const grp = groupsOf(vm).find(x => x[0] === g) || groupsOf(vm)[0], ws = grp[2];
    page(1, ""); setBack(() => s1());
    const draw = () => {
      $("#app").innerHTML = `<h1>${grp[1]}</h1><p class="sub">${ws.length} từ · ${vm === "hsk" ? "Cấp " + grp[1] : "Chủ đề: " + grp[1]}</p><button class="pill" id="pr">✍ Luyện gõ</button> <button class="pill" id="fcb">🃏 Flashcard</button> <button class="pill" id="vqz">📝 Trắc nghiệm</button><div id="list"></div>${vshow < ws.length ? `<div class="krow"><button class="pill alt" id="vmore">Hiện thêm (${ws.length - vshow} từ nữa)</button></div>` : ""}`;
      $("#pr").onclick = () => typeWords(ws, "Luyện gõ: " + grp[1], g);
      $("#fcb").onclick = () => { s2({ src: "w", top: vm === "hsk" ? "h" + g : "t" + g }); setBack(() => s1(g)); };
      $("#vqz").onclick = () => K.runQuiz({ sec: 1, title: "Trắc nghiệm: " + grp[1], qs: shuf(ws).slice(0, 15).map((w, i) => [B.w, B.wr, B.wp][i % 3](w)), again: () => $("#vqz").onclick(), back: () => s1(g), backLabel: grp[1] });
      $("#list").innerHTML = ws.slice(0, vshow).map(it => `<div class="card"><div class="t"><div class="jp">${it.k}</div><div class="sub" style="margin:2px 0">${it.r}${hvOf(it)}</div><div class="vi" onclick="this.classList.toggle('h')">${it.v}</div></div><button class="ib" data-g="${esc(it.k)}" data-gr="${esc(it.r)}" title="Phân tích">🔍</button><button class="ib" data-p="${esc(it.s)}" title="Nghe">🔊</button>${sBtn(it.id)}<div class="kgp" hidden></div></div>`).join("");
      bind($("#list"));
      const m = $("#vmore"); if (m) m.onclick = () => { vshow += 60; draw(); };
    };
    draw();
  }
  const typeWords = (list, title, g) => { const items = shuf(list).slice(0, 25); K.runTyping({ sec: 1, title, items, again: () => typeWords(list, title, g), back: () => s1(g), backLabel: "Danh sách từ" }); };

  // ===== 03 Flashcard: lặp lại ngắt quãng 1, 3, 7, 14, 30, 60 ngày; sai thì quay lại sau 10 phút =====
  const FS = { src: "w", top: "-1", eye: 0, shuf: 0, ...LS("zz_fcs", {}) }, DAYS_SRS = [1, 3, 7, 14, 30, 60];
  const fcSave = () => { SV("zz_fc", fc); SV("zz_fcs", { eye: FS.eye }); };
  // Mỗi thẻ có thể thuộc nhiều nhóm lọc: [khóa, nhãn]
  const fcTops = it => it.t === "Từ vựng" ? [["h" + it.hsk, HSK_LABEL[it.hsk]], ["t" + it.topic, "Chủ đề: " + (TOPIC_LABEL[it.topic] || "Khác")]] : it.t === "Giao tiếp" ? [[it.cat, (CONV_CATS.find(c => c[0] === it.cat) || [0, it.cat])[1]]] : it.t === "Hán tự" ? [["h" + it.hsk, HSK_LABEL[it.hsk]]] : it.t === "Pinyin" ? [[it.kind, it.kind]] : [[it.t, it.t]];
  const fcAll = () => [...FCL.l, ...FCL.w, ...FCL.p, ...FCL.h, ...FCL.r];
  const fcBase = (src, top) => {
    const own = id => ITEMS[id] && ITEMS[id].t !== "Ngữ pháp" && ITEMS[id].t !== "Hội thoại" && ITEMS[id].t !== "Đoạn văn";
    let p = src == "all" ? fcAll() : src == "star" ? [...star].filter(own).map(k => ITEMS[k]) : src == "no" ? Object.keys(fc).filter(k => own(k) && fc[k].w).map(k => ITEMS[k]) : src == "ok" ? Object.keys(fc).filter(k => own(k) && !fc[k].w).map(k => ITEMS[k]) : FCL[src] || [];
    if (top != null && String(top) !== "-1") p = p.filter(it => fcTops(it).some(m => m[0] == top));
    return p;
  };
  function s2(o) {
    if (o) { if (o.src) FS.src = o.src == "wrong" ? "no" : o.src; if (o.src && o.top == null) FS.top = "-1"; if (o.top != null) FS.top = String(o.top); if (o.shuf != null) FS.shuf = o.shuf; }
    page(2, "");
    const now = Date.now(), dueAll = fcAll().filter(it => fc[it.id] && fc[it.id].d <= now).length;
    const SR = [["all", "Tất cả"], ["l", "Pinyin"], ["w", "Từ vựng"], ["p", "Giao tiếp"], ["h", "Hán tự"], ["r", "Bộ thủ"], ["star", "★ Đã đánh dấu"]]; if (FS.src == "no") SR.push(["no", "Chưa thuộc"]); if (FS.src == "ok") SR.push(["ok", "Thuộc rồi"]);
    const isMix = ["all", "star", "no", "ok"].includes(FS.src), base = fcBase(FS.src, FS.top), inSrc = fcBase(FS.src, "-1");
    const tops = new Map(); inSrc.forEach(it => fcTops(it).forEach(m => { const e = tops.get(m[0]) || [m[1], 0]; e[1]++; tops.set(m[0], e); }));
    const rk = it => { const r = fc[it.id]; return r ? (r.d <= now ? 0 : 2) : 1; };
    let pool = FS.shuf ? shuf(base) : [...base]; pool.sort((x, y) => rk(x) - rk(y) || (rk(x) == 0 ? fc[x.id].d - fc[y.id].d : 0));
    $("#app").innerHTML = `<div class="fchips">${SR.map(([k, n]) => `<button class="${k == FS.src ? "go" : "pill alt"}" data-fs="${k}">${n} <small>${fcBase(k, "-1").length}</small></button>`).join("")}<select class="pill" id="ftp"${isMix ? " hidden" : ""}><option value="-1">Tất cả nhóm</option>${isMix ? "" : [...tops.entries()].map(([k, [n, c]]) => `<option value="${esc(k)}">${n} (${c})</option>`).join("")}</select><button class="${FS.shuf ? "go" : "pill alt"}" id="fsh" title="Xáo trộn">🔀</button><button class="pill alt" id="frv" title="Xem thẻ chưa thuộc và thuộc rồi trong Ghi nhớ">📋 Ghi nhớ</button><span class="fdue" title="Thẻ đến hạn được xếp lên đầu">${dueAll ? `${dueAll} đến hạn` : "Chưa có thẻ đến hạn"}</span></div><div id="fcc"></div><p class="m" style="text-align:center;margin-top:10px;font-size:12px">Phím tắt: Space xem/ẩn nghĩa, ← chưa thuộc, → thuộc rồi, ↓ đánh dấu, E nghe câu ví dụ</p>`;
    $("#ftp").value = String(FS.top); if ($("#ftp").value !== String(FS.top)) { FS.top = "-1"; $("#ftp").value = "-1"; }
    const nf = el => { if (el) el.onmousedown = e => e.preventDefault(); };
    document.querySelectorAll("[data-fs]").forEach(b => { nf(b); b.onclick = () => s2({ src: b.dataset.fs, top: "-1" }); });
    nf($("#frv")); $("#frv").onclick = () => memo(1); nf($("#fsh")); $("#fsh").onclick = () => s2({ shuf: FS.shuf ? 0 : 1 }); $("#ftp").onchange = () => { const v = $("#ftp").value; $("#ftp").blur(); s2({ top: v }); };
    let i = 0, sh = !!FS.eye; const okc = [], no = [];
    const end = () => { kb = null; $("#fcc").innerHTML = `<div class="fcard" style="align-items:center;justify-content:center;text-align:center"><h2 style="margin:0 0 10px">Hết thẻ!</h2><div class="chips2"><span class="c1"><b>${okc.length}</b> thuộc rồi</span><span class="c2"><b>${no.length}</b> chưa thuộc</span></div><div class="acts2" style="margin-top:22px">${no.length ? `<button class="go" id="fre">Ôn ${no.length} thẻ chưa thuộc</button>` : ""}<button class="pill alt" id="fag">Học lại bộ này</button></div></div>`;
      if (no.length) $("#fre").onclick = () => { pool = no.slice(); no.length = 0; okc.length = 0; i = 0; sh = !!FS.eye; draw(); }; $("#fag").onclick = () => s2(); };
    const grade = g => { const it = pool[i], r = fc[it.id], t = Date.now(); if (g) { const n = r ? (r.w ? 0 : r.n + 1) : 0; fc[it.id] = { n, d: t + DAYS_SRS[Math.min(n, 5)] * 864e5 }; } else fc[it.id] = { n: 0, d: t + 6e5, w: 1 }; fcSave(); (g ? okc : no).push(it); i++; sh = !!FS.eye; draw(); };
    const tgStar = it => { star.has(it.id) ? star.delete(it.id) : star.add(it.id); saveStar(); return star.has(it.id); };
    const back = it => `<div class="fvi">${it.v}</div>${it.hv ? `<div class="m">Hán Việt: ${it.hv}</div>` : ""}${it.e ? `<div class="fex">${it.e} <button class="fib fxs" id="fxs" title="Nghe ví dụ (E)">🔊</button>${it.ev ? `<br><span class="m">${it.ev}</span>` : ""}</div>` : ""}${it.t === "Hán tự" ? `<div class="fex">${wordsWith(it.k, 3).map(w => `${w.k} <span class="m">${w.r} · ${w.v}</span>`).join("<br>")}</div>` : ""}`;
    const draw = () => {
      if (!$("#fcc")) { kb = null; return; }
      if (!pool.length) { kb = null; $("#fcc").innerHTML = `<div class="fcard" style="align-items:center;justify-content:center;text-align:center"><p class="sub">Không có thẻ nào trong bộ lọc này.</p><button class="go" id="fall">Xem tất cả thẻ</button></div>`; $("#fall").onclick = () => s2({ src: "w", top: "-1" }); return; }
      if (i >= pool.length) return end();
      const it = pool[i], N = pool.length, sen = it.t === "Giao tiếp";
      $("#fcc").innerHTML = `<div class="pbar"><i style="width:${i / N * 100}%"></i></div><div class="fcard"><div class="fch"><span>${i + 1} / ${N} <span class="ftag">${fcTops(it)[0][1]}</span></span><span class="fci"><button class="fib ${star.has(it.id) ? "on" : ""}" id="fst" title="Ghi nhớ (↓)">★</button><button class="fib ${FS.eye ? "on" : ""}" id="fey" title="Luôn hiện nghĩa">👁</button></span></div><div class="fcb"><div class="fjw${sen ? " sen" : ""}">${it.k}</div><div class="frd">${it.t === "Pinyin" ? "" : it.r}<button class="fib" id="fsy" title="Nghe">🔊</button></div><div class="fback" id="fbk"${sh ? "" : " hidden"}>${back(it)}</div><div class="m" id="fhint">Nhấn <kbd>Space</kbd> hoặc chạm vào thẻ để ${sh ? "ẩn" : "xem"} nghĩa</div></div></div><div class="fgr"><button class="fno" id="fn">← Chưa thuộc</button><button class="fyes" id="fy">Thuộc rồi →</button></div>`;
      document.querySelectorAll("#fcc button").forEach(nf);
      $("#fsy").onclick = () => say(it.s); if ($("#fxs")) $("#fxs").onclick = () => say(it.e);
      $("#fst").onclick = () => $("#fst").classList.toggle("on", tgStar(it));
      $("#fey").onclick = () => { FS.eye = FS.eye ? 0 : 1; fcSave(); sh = !!FS.eye || sh; draw(); };
      const flip = () => { sh = !sh; if (sh) say(it.s); draw(); };
      $("#fn").onclick = () => grade(0); $("#fy").onclick = () => grade(1); $("#fcc .fcard").onclick = e => { if (!e.target.closest("button")) flip(); };
      kb = e => { if (e.key == " " || e.key == "Enter") { e.preventDefault(); flip(); } else if (e.key == "ArrowLeft") { e.preventDefault(); grade(0); } else if (e.key == "ArrowRight") { e.preventDefault(); grade(1); } else if (e.key == "ArrowDown") { e.preventDefault(); $("#fst").classList.toggle("on", tgStar(it)); } else if ((e.key == "e" || e.key == "E") && $("#fxs") && sh) { e.preventDefault(); $("#fxs").click(); } };
    };
    draw();
  }

  // ===== 04 Hán tự: theo bài, bộ thủ, tra chữ, tập viết, luyện nhớ =====
  const HT_TABS = [[0, "Theo bài"], [4, "Bộ thủ"], [1, "Tra chữ"], [3, "Tập viết"], [2, "Luyện nhớ"]];
  let ht = 0, hlsn = 0, hq = "";
  const hanziQs = (list, max = 15) => shuf(list).slice(0, max).map(h => B[shuf(h.hv ? ["h1", "h2", "h3", "h4"] : ["h2", "h4"])[0]](h));
  const hanziQuiz = (list, title, key) => K.runQuiz({ sec: 3, title, qs: hanziQs(list), key, again: () => hanziQuiz(list, title, key), back: s3, backLabel: "Hán tự" });
  const radQuiz = () => K.runQuiz({ sec: 3, title: "Luyện nhớ bộ thủ", qs: shuf(RL).slice(0, 15).map((r, i) => B[i % 2 ? "r2" : "r1"](r)), key: "rad", again: radQuiz, back: s3, backLabel: "Hán tự" });
  const hanziDetail = h => { const it = ITEMS["h" + h.c], ws = wordsWith(h.c, 6); return `<div class="kbig">${h.c}</div><div><b>${h.py}</b>${h.hv ? ` · Hán Việt: <b>${h.hv}</b>` : ""} · ${h.vi}</div><div class="krow"><button class="ib" data-p="${h.c}">🔊</button>${sBtn(it.id)}</div>${ws.length ? `<div class="kex">${ws.map(w => `${w.k} <small class="kmu">${w.r} · ${w.v}</small>`).join("<br>")}</div>` : ""}`; };
  function writing() {
    const chars = [...new Set(WL.filter(w => w.k.length === 1).map(w => w.k))];
    let ci = 0, drawing = false, guide = true, strokes = 0, last = null;
    page(3, `<p class="sub">Chọn chữ rồi dùng ngón tay hoặc chuột viết lên ô. Bật “Nét gợi ý” để tô mờ chữ mẫu làm hướng dẫn.</p>${chips(HT_TABS, 3, "data-ht")}<div class="krow"><button class="pill alt" id="wpv">‹</button><button class="chip on" id="wch" style="font-size:34px;padding:4px 18px">${chars[0]}</button><button class="pill alt" id="wnx">›</button><button class="pill alt" id="wsd">🔊</button><button class="pill alt" id="wgd">👁 Nét gợi ý</button><button class="pill alt" id="wcl">🧹 Xóa</button></div><div class="krow"><canvas id="wcv" style="width:min(86vw,340px);height:min(86vw,340px);touch-action:none;background:var(--card);border:2px dashed var(--ln);border-radius:22px"></canvas></div><p class="sub" id="wif" style="text-align:center"></p>`);
    const cv = $("#wcv"), g = cv.getContext("2d");
    const setup = () => { const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); };
    const paint = () => {
      const r = cv.getBoundingClientRect(); g.clearRect(0, 0, r.width, r.height);
      const css = getComputedStyle(document.documentElement), ln = css.getPropertyValue("--ln").trim() || "#888";
      g.save(); g.strokeStyle = ln; g.setLineDash([6, 6]); g.lineWidth = 1; g.beginPath(); g.moveTo(r.width / 2, 0); g.lineTo(r.width / 2, r.height); g.moveTo(0, r.height / 2); g.lineTo(r.width, r.height / 2); g.stroke(); g.restore();
      if (guide) { g.save(); g.font = `${r.width * .78}px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = css.getPropertyValue("--tx").trim() || "#fff"; g.globalAlpha = .13; g.fillText(chars[ci], r.width / 2, r.height / 2 + r.height * .04); g.restore(); }
      g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#ef4444"; g.lineWidth = 5;
    };
    const info = () => { const h = HANZI_MAP.get(chars[ci]), w = WL.find(x => x.k === chars[ci]); $("#wch").textContent = chars[ci]; $("#wif").innerHTML = `${ci + 1}/${chars.length} · ${h ? `${h.py}${h.hv ? " · " + h.hv : ""} · ${h.vi}` : w ? w.r + " · " + w.v : ""}`; };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { drawing = true; cv.setPointerCapture(e.pointerId); last = pos(e); strokes++; g.beginPath(); g.moveTo(...last); g.lineTo(last[0] + .1, last[1]); g.stroke(); };
    cv.onpointermove = e => { if (!drawing) return; const p = pos(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    const go = d => { ci = (ci + d + chars.length) % chars.length; strokes = 0; paint(); info(); say(chars[ci], .7); };
    $("#wpv").onclick = () => go(-1); $("#wnx").onclick = () => go(1); $("#wsd").onclick = () => say(chars[ci], .7);
    $("#wgd").onclick = () => { guide = !guide; paint(); $("#wgd").classList.toggle("on", guide); }; $("#wcl").onclick = paint;
    $("#wgd").classList.toggle("on", guide);
    rec(0, b => { ht = +b.dataset.ht; s3(); }, "[data-ht]");
    requestAnimationFrame(() => { setup(); info(); });
  }
  function s3() {
    if (ht === 3) return writing();
    page(3, `${chips(HT_TABS, ht, "data-ht")}<div id="hb"></div>`);
    const draw = () => {
      let h = "";
      if (ht === 0) {
        const L = HANZI_LESSONS[hlsn] || HANZI_LESSONS[0];
        h = `<p class="sub">${HANZI.length} chữ trong ${HANZI_LESSONS.length} bài, mỗi bài tối đa 20 chữ theo cấp HSK gặp lần đầu. Chạm vào chữ để nghe, xem âm Hán Việt và các từ chứa nó.</p><div class="kch" style="max-height:132px;overflow:auto">${HANZI_LESSONS.map((l, i) => `<button class="chip ${i === hlsn ? "on" : ""}" data-hl="${i}">${l.n}</button>`).join("")}</div><h2 class="kh">Bài ${L.n} · ${L.label} · ${L.chars.length} chữ</h2><div class="krow" style="justify-content:flex-start"><button class="pill alt" id="hfl">🃏 Flashcard bài này</button><button class="pill alt" id="hql">📝 Luyện nhớ bài này</button></div><div class="kg">${L.chars.map((c, i) => `<button class="kc" data-hc="${i}"><b>${c.c}</b><small>${c.py}${c.hv ? " · " + c.hv : ""}</small></button>`).join("")}</div><div class="kdet" id="hd">Chọn một chữ ở trên ✨</div>`;
      } else if (ht === 4) {
        h = `<p class="sub">57 bộ thủ thông dụng nhất: nhớ bộ thủ giúp đoán nghĩa và tra chữ nhanh hơn. Chạm để nghe.</p><div class="krow" style="justify-content:flex-start"><button class="pill alt" id="rfl">🃏 Flashcard bộ thủ</button><button class="pill alt" id="rqz">📝 Luyện nhớ bộ thủ</button></div>` + RL.map(r => `<div class="kcard"><div class="kt"><div class="kk">${r.k} ${r.variant ? `<span class="khj">${r.variant}</span>` : ""}</div><div class="kr">${r.r} · Hán Việt: <b>${r.hv}</b> · ${r.strokes} nét</div><div class="kv" onclick="this.classList.toggle('h')">${r.v}</div><div class="kex">${r.examples.slice(0, 8).join(" ")}</div></div><button class="ib" data-p="${r.k}">🔊</button>${sBtn(r.id)}</div>`).join("");
      } else if (ht === 1) {
        h = `<p class="sub">Tra chữ Hán theo chữ, pinyin (không cần dấu), âm Hán Việt hoặc nghĩa tiếng Việt.</p><input class="kin" id="hqi" placeholder="Ví dụ: 学, xue, học, trường…" value="${esc(hq)}"><div id="hsr"></div>`;
      } else {
        h = `<p class="sub">Mỗi lượt 15 câu: đoán âm Hán Việt, nghĩa, chữ Hán hoặc cách đọc pinyin. Đạt từ 80%.</p><h2 class="kh">Theo cấp HSK</h2><div class="krow" style="justify-content:flex-start">${HSK_KEYS.map(k => `<button class="pill alt" data-hqk="${k}">📝 ${HSK_LABEL[k]}</button>`).join("")}<button class="pill alt" data-hqk="all">📝 Tất cả</button></div><h2 class="kh">Bộ thủ</h2><div class="krow" style="justify-content:flex-start"><button class="pill alt" id="hqr">📝 Luyện nhớ bộ thủ</button></div>`;
      }
      $("#hb").innerHTML = h;
      rec(0, b => { hlsn = +b.dataset.hl; draw(); }, "[data-hl]");
      document.querySelectorAll("[data-hc]").forEach(b => b.onclick = () => { const c = HANZI_LESSONS[hlsn].chars[+b.dataset.hc]; $("#hd").innerHTML = hanziDetail(c); bind($("#hd")); say(c.c, .7); });
      const fl = $("#hfl"); if (fl) fl.onclick = () => { s2({ src: "h", top: "h" + HANZI_LESSONS[hlsn].hsk }); };
      const ql = $("#hql"); if (ql) ql.onclick = () => { const L = HANZI_LESSONS[hlsn]; hanziQuiz(L.chars.map(c => ITEMS["h" + c.c]), "Luyện nhớ Hán tự bài " + L.n, "hz" + L.n); };
      const rf = $("#rfl"); if (rf) rf.onclick = () => s2({ src: "r" });
      const rq = $("#rqz") || $("#hqr"); if (rq) rq.onclick = radQuiz;
      document.querySelectorAll("[data-hqk]").forEach(b => b.onclick = () => { const k = b.dataset.hqk, list = HL.filter(h => k === "all" || h.hsk === k); hanziQuiz(list, "Luyện nhớ Hán tự: " + (k === "all" ? "tất cả" : HSK_LABEL[k]), "hz" + k); });
      const qi = $("#hqi"); if (qi) {
        const sr = () => {
          const q = hq.trim().toLowerCase(), pq = plain(q);
          const f = !q ? [] : HANZI.filter(h => h.c === q || [...q].includes(h.c) || h.hv.toLowerCase() === q || (pq && plain(h.py) === pq) || h.vi.toLowerCase().includes(q) || (h.hv && h.hv.toLowerCase().includes(q))).slice(0, 40);
          $("#hsr").innerHTML = !q ? `<p class="sub">Gõ để tra, ví dụ “xue” hoặc “học”.</p>` : f.length ? f.map(h => `<div class="kcard"><div class="kt"><div class="kk">${h.c}</div><div class="kr">${h.py}${h.hv ? " · Hán Việt: " + h.hv : ""}</div><div class="kv" onclick="this.classList.toggle('h')">${h.vi}</div><div class="kex">${wordsWith(h.c, 4).map(w => `${w.k} <small class="kmu">${w.r} · ${w.v}</small>`).join("<br>")}</div></div><button class="ib" data-p="${h.c}">🔊</button>${sBtn("h" + h.c)}</div>`).join("") : `<p class="sub">Không tìm thấy chữ nào.</p>`;
          bind($("#hsr"));
        };
        qi.oninput = e => { hq = e.target.value; sr(); }; sr();
      }
      bind($("#hb"));
    };
    rec(0, b => { ht = +b.dataset.ht; s3(); }, "[data-ht]");
    draw();
  }

  // ===== 05 Ghi nhớ =====
  let mt = 0, mq = "";
  const itemRow = (it, rm) => `<div class="kcard"><div class="kt"><div class="kk">${it.t === "Ngữ pháp" ? it.k : it.k}</div><div class="kr">${it.t === "Pinyin" ? it.r : it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.t === "Ngữ pháp" ? it.m : it.v}</div><small class="kmu">${it.t}</small></div><button class="ib" data-p="${esc(it.s)}">🔊</button>${rm ? `<button class="ib" data-rm="${it.id}" title="Bỏ khỏi Ghi nhớ">🗑</button>` : ""}</div>`;
  function memo(t) {
    if (t != null) mt = t;
    const wrong = Object.keys(fc).filter(k => fc[k].w && ITEMS[k]), ok = Object.keys(fc).filter(k => !fc[k].w && ITEMS[k]), st = [...star].filter(k => ITEMS[k]), lists = [st, wrong, ok];
    page(4, `<p class="sub">Gom các mục đã ★ và kết quả chấm Flashcard.</p>${chips([[0, `★ Đã đánh dấu (${st.length})`], [1, `Chưa thuộc (${wrong.length})`], [2, `Thuộc rồi (${ok.length})`]], mt, "data-mt")}<input class="kin" id="mqi" placeholder="Tìm trong danh sách…" value="${esc(mq)}"><div class="krow" id="mact"></div><div id="ml"></div>`);
    const cur = () => lists[mt].filter(k => !mq || (ITEMS[k].k + ITEMS[k].r + (ITEMS[k].v || "") + plain(ITEMS[k].r || "")).toLowerCase().includes(mq));
    const draw = () => {
      const c = cur(), typeable = c.filter(k => ITEMS[k].t !== "Ngữ pháp");
      $("#mact").innerHTML = c.length ? `${mt < 2 && c.some(k => ITEMS[k].t !== "Ngữ pháp" && ITEMS[k].t !== "Hội thoại" && ITEMS[k].t !== "Đoạn văn") ? `<button class="pill alt" id="mfs">🃏 Học nhanh</button>` : ""}${typeable.length ? `<button class="pill alt" id="mty">✍ Luyện gõ</button>` : ""}<button class="pill alt" id="mqz">📝 Trắc nghiệm</button>` : "";
      $("#ml").innerHTML = c.length ? c.map(k => itemRow(ITEMS[k], mt == 0)).join("") : `<p class="sub">Chưa có mục nào ở đây.</p>`;
      document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { star.delete(b.dataset.rm); saveStar(); memo(); });
      const a = $("#mfs"); if (a) a.onclick = () => s2({ src: mt == 0 ? "star" : "no" });
      const y = $("#mty"); if (y) y.onclick = () => K.runTyping({ sec: 4, title: "Luyện gõ: Ghi nhớ", items: shuf(typeable.map(k => ITEMS[k])).slice(0, 25), again: () => memo(), back: () => memo(), backLabel: "Ghi nhớ" });
      const z = $("#mqz"); if (z) z.onclick = () => K.runQuiz({ sec: 4, title: "Trắc nghiệm: Ghi nhớ", qs: shuf(c).slice(0, 15).map(k => B.any(ITEMS[k])), again: () => z.onclick(), back: () => memo(), backLabel: "Ghi nhớ" });
      bind($("#ml"));
    };
    rec(0, b => { memo(+b.dataset.mt); }, "[data-mt]");
    $("#mqi").oninput = e => { mq = e.target.value.toLowerCase(); draw(); };
    draw();
  }

  // ===== 06 Ngữ pháp =====
  let gt = 0;
  const gset = () => GL.filter(g => !gt || g.hsk == gt);
  function grammarQuiz() {
    const gs = gset(), types = ["gm", "gx", "gv"];
    const qs = gt ? shuf(gs.flatMap(g => types.map(t => B[t](g)))).slice(0, 20) : shuf(GL).slice(0, 15).map((g, i) => B[types[i % 3]](g));
    K.runQuiz({ sec: 5, title: gt ? `Luyện nhớ ngữ pháp HSK ${gt}` : "Luyện nhớ ngữ pháp: tất cả", qs, key: "gr" + gt, again: grammarQuiz, back: s5, backLabel: "Ngữ pháp" });
  }
  function grammarPuzzle() {
    const pairs = gset().flatMap(g => g.exs.map(e => [e[0], e[2], g.hsk]));
    const items = shuf(puzzleItems(pairs)).slice(0, 8);
    if (!items.length) { toast("Chưa có câu đủ dài để ghép"); return; }
    K.runPuzzle({ sec: 5, title: gt ? `Ghép câu HSK ${gt}` : "Ghép câu: tất cả", items, again: grammarPuzzle, back: s5, backLabel: "Ngữ pháp" });
  }
  function s5() {
    page(5, `<p class="sub">Tiếng Trung không chia động từ: trật tự từ và trợ từ quyết định ý nghĩa. Chọn cấp HSK, chạm 🔊 để nghe và 🔍 để phân tích ví dụ.</p>${chips([[0, "Tất cả"], ...[1, 2, 3].map(n => [n, "HSK " + n])], gt, "data-gt")}<div class="krow"><button class="pill alt" id="gpz">🧩 Ghép câu</button><button class="pill alt" id="gqz">🧠 Luyện nhớ</button></div><div id="gl"></div>`);
    const draw = () => { $("#gl").innerHTML = gset().map(g => `<div class="kcard kgr"><div class="kt"><div class="kk">${g.k}</div><div class="kr">${g.hsk ? "HSK " + g.hsk : ""} · Bài ${g.lesson} · ${g.m}</div><p class="kdesc">${g.v}</p>${g.exs.map(e => { const zh = e[0].split("|").join(""); return `<div class="kex"><button class="kmini" data-p="${esc(zh)}">🔊</button><button class="kmini" data-g="${esc(zh)}" data-gr="${esc(e[1].split("|").join(" "))}">🔍</button><b>${zh}</b><br><span class="kmu">${e[1].split("|").join(" ")}</span> <small>${e[2]}</small></div>`; }).join("")}</div>${sBtn(g.id)}<div class="kgp" hidden></div></div>`).join(""); bind($("#gl")); };
    rec(0, b => { gt = +b.dataset.gt; draw(); }, "[data-gt]");
    $("#gpz").onclick = grammarPuzzle; $("#gqz").onclick = grammarQuiz; draw();
  }

  // ===== 08 Giao tiếp =====
  let ct = "", cl = "", cq = "";
  function s7() {
    const cats = [["", "Tất cả"], ...CONV_CATS];
    page(7, `<p class="sub">${CL.length} mẫu câu dùng ngay khi mới học. Nghĩa luôn hiện sẵn, chạm vào nghĩa để ẩn đi. 🔊 nghe, 🔍 phân tích, ★ ghi nhớ.</p><input class="kin" id="kq" placeholder="Tìm câu tiếng Trung, pinyin hoặc nghĩa…" value="${esc(cq)}">${chips([["", "Mọi cấp"], ["1", "HSK 1"], ["2", "HSK 2"], ["3", "HSK 3"]], cl, "data-cl")}${chips(cats, ct, "data-cc")}<div class="krow" style="justify-content:flex-start"><button class="pill alt" id="cfc">🃏 Flashcard giao tiếp</button><button class="pill alt" id="cqz">📝 Trắc nghiệm</button></div><div id="kl"></div>`);
    const set = () => CL.filter(p => (!ct || p.cat == ct) && (!cl || p.hsk == cl) && (!cq || (p.k + p.r + p.v + plain(p.r)).toLowerCase().includes(cq) || plain(p.r).includes(plain(cq) || "§")));
    const draw = () => { const f = set(); $("#kl").innerHTML = f.map(card).join("") || `<p class="sub">Không tìm thấy câu nào.</p>`; bind($("#kl")); };
    $("#kq").oninput = e => { cq = e.target.value.toLowerCase(); draw(); };
    rec(0, b => { ct = b.dataset.cc; draw(); }, "[data-cc]"); rec(0, b => { cl = b.dataset.cl; draw(); }, "[data-cl]");
    $("#cfc").onclick = () => s2({ src: "p", top: ct || "-1" });
    $("#cqz").onclick = () => { const f = set(); if (f.length < 4) { toast("Cần ít nhất 4 câu để làm trắc nghiệm"); return; } K.runQuiz({ sec: 7, title: "Trắc nghiệm giao tiếp", qs: shuf(f).slice(0, 12).map(B.c), again: () => $("#cqz").onclick(), back: s7, backLabel: "Giao tiếp" }); };
    draw();
  }

  const SEC = [s0, s1, s2, s3, () => memo(), s5, s6, s7, s8, tests.open];
  return { home: zhome, memo: () => memo(0), _K: K };
}
