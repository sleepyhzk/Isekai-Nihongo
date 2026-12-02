// Phần tiếng Hàn của Manabi. Dùng chung khung (thanh trên, đèn lồng, độ sáng, nút Quay lại) với phần tiếng Nhật.
// main.js tạo module này một lần qua createKo(ctx) và gọi ko.home() / ko.memo().
import { getLang } from '../lang.js';
import { CONS, VOW, W, HJ, HCH, GR, PHR, DL, LESSONS } from './data.js';
import { PS } from './readings.js';
import { glossHtml } from './gloss.js';
import { shuf, runQuiz } from './quiz.js';
import { runTyping } from './typing.js';
import { runPuzzle, puzzleItems } from './puzzle.js';
import { makeBank } from './qbank.js';
import makeIntro from './sec_intro.js';
import makeShadow from './sec_shadow.js';
import makeApp from './sec_app.js';
import makeTest from './sec_test.js';

const KM = [["입","Làm quen","입문","Bảng chữ Hangul, nhớ bằng hình ảnh, luyện gõ và phát âm.","#4dd0e1",""],["어","Từ vựng","어휘","Học từ theo bài, nghe phát âm, phân tích câu, luyện gõ.","#4ade80","어휘"],["암","Flashcard","암기","Ôn thẻ chữ, từ và câu theo lịch lặp lại.","#38bdf8",""],["한","Từ Hán-Hàn","한자어","Từ gốc Hán, chữ Hán đơn và âm Hán Việt, có luyện nhớ.","#9b87f5","한자"],["기","Ghi nhớ","기억","Gom mục đã ★ và thẻ chưa thuộc để ôn lại.","#ff7eb6",""],["문","Ngữ pháp","문법","Mẫu câu theo bài, ghép câu và luyện nhớ.","#fbbf24","문법"],["따","Shadowing","따라하기","Hội thoại hai người, đoạn văn, ghi âm giọng bạn.","#818cf8",""],["회","Giao tiếp","회화","Hơn 70 mẫu câu theo chủ đề dùng ngay mỗi ngày.","#fb923c","회화"],["부","Phụ lục","부록","Chia động từ, số đếm, giờ giấc và ngày tháng.","#34d399",""],["시","Kiểm tra","시험","Kiểm tra từng bài, tổng hợp và theo dạng.","#f87171","시험"]];

const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const SV = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// ----- Kho mục học: mỗi mục có id riêng để ★ và Flashcard dùng chung -----
const ITEMS = {}, FCL = { l: [], w: [], p: [], h: [] };
const add = (g, it) => { ITEMS[it.id] = it; FCL[g].push(it); };
CONS.forEach((c, i) => add("l", { id: "l" + i, k: c[0], r: c[3], v: "Phụ âm · đọc " + c[1], s: c[2], t: "Chữ cái" }));
VOW.forEach((c, i) => add("l", { id: "l" + (20 + i), k: c[0], r: c[1], v: "Nguyên âm", s: c[2], t: "Chữ cái" }));
const WL = [];
W.forEach(([cat, txt], ci) => txt.split("\n").forEach(l => { const [k, r, v, e, ev] = l.split("|"); const it = { id: "w" + WL.length, k, r, v, e, ev, cat, lesson: ci + 1, s: k, t: "Từ vựng" }; WL.push(it); add("w", it); }));
const PL = PHR.split("\n").map((l, i) => { const [cat, k, r, v] = l.split("|"); const it = { id: "p" + i, k, r, v, cat, s: k, t: "Giao tiếp" }; add("p", it); return it; });
const HJL = HJ.map((h, i) => { const lw = WL.find(w => w.k === h[0]); const it = { id: "h" + i, k: h[0], hj: h[1], hv: h[2], v: h[3], grp: h[4], r: h[1] + " · Hán Việt: " + h[2], s: h[0], t: "Hán-Hàn", lesson: lw ? lw.lesson : 0 }; add("h", it); return it; });
const GL = GR.map((g, i) => { const it = { id: "g" + i, k: g[0], m: g[1], r: "Bài " + g[4] + " · " + g[1], v: g[2], s: g[3][0][0], exs: g[3], ex: g[3][0], lesson: g[4], t: "Ngữ pháp" }; ITEMS[it.id] = it; return it; });
const SL = DL.map((d, i) => { const it = { id: "d" + i, k: d[2], r: d[3], v: d[4], cat: d[5], lesson: d[0], sp: d[1], s: d[2], t: "Hội thoại" }; ITEMS[it.id] = it; return it; });
const PSL = []; PS.forEach(p => p.lines.split("\n").forEach(l => { const [k, r, v] = l.split("|"); const it = { id: "q" + PSL.length, k, r, v, cat: "Bài " + p.n + ": " + p.t, lesson: p.n, s: k, t: "Đoạn văn" }; ITEMS[it.id] = it; PSL.push(it); }));
const WBASE = new Map(WL.map(w => [w.k, w.id]));

// ----- Giọng đọc: dùng giọng tiếng Hàn của trình duyệt (Edge có giọng "Natural" tự nhiên nhất) -----
let kv = null;
const pickVoice = () => { try { const v = speechSynthesis.getVoices().filter(x => /^ko/i.test(x.lang)); kv = v.find(x => /natural|online|sunhi|heami|yuna/i.test(x.name)) || v[0] || null; } catch (e) {} };
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}

export function createKo(ctx) {
  const { $, toast, leave, setBack, stopSay, home, setCount } = ctx;
  const star = new Set(LS("kk_star", [])), fc = LS("kk_fc", {}), best = LS("kk_t", {});
  let curS = -1, kb = null, autoT = 0;
  const saveStar = () => { SV("kk_star", [...star]); setCount(star.size); };
  const koVoices = () => { try { return speechSynthesis.getVoices().filter(x => /^ko/i.test(x.lang)); } catch (e) { return []; } };
  const say = (t, rate = .85, cb, pitch, vname) => { try { stopSay(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; const vv = vname && koVoices().find(x => x.name === vname); if (vv) u.voice = vv; else if (kv) u.voice = kv; u.rate = rate; if (pitch) u.pitch = pitch; if (cb) { u.onend = cb; u.onerror = cb; } speechSynthesis.speak(u); } catch (e) { if (cb) cb(); } };
  addEventListener("keydown", e => { if (getLang() !== "ko" || !kb || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; kb(e); });

  const esc = x => String(x).replace(/"/g, "&quot;");
  const sBtn = id => `<button class="ib ${star.has(id) ? "on" : ""}" data-s="${id}" title="Đưa vào Ghi nhớ">★</button>`;
  const idOf = base => WBASE.get(base) || null;
  const bind = (root = document) => {
    root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => say(b.dataset.p));
    root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const k = b.dataset.s; star.has(k) ? star.delete(k) : star.add(k); b.classList.toggle("on"); saveStar(); });
    root.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const p = b.closest(".kcard,.card").querySelector(".kgp"), t = b.dataset.g; if (!p.hidden && p.dataset.t === t) { p.hidden = true; return; } p.dataset.t = t; p.innerHTML = glossHtml(t, b.dataset.gr || "", idOf); p.hidden = false; bind(p); });
  };
  const card = it => `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div>${it.e ? `<div class="kex">${it.e}<br><small>${it.ev}</small></div>` : ""}</div><button class="ib" data-p="${it.s}" title="Nghe">🔊</button><button class="ib" data-g="${it.e || it.k}" data-gr="${it.e ? "" : it.r}" title="Phân tích">🔍</button>${sBtn(it.id)}<div class="kgp" hidden></div></div>`;
  const page = (i, html) => { leave(); stopSay(); try { speechSynthesis.cancel(); } catch (e) {} clearTimeout(autoT); kb = null; curS = i; setBack(home); $("#back").hidden = false; const m = KM[i]; $("#app").innerHTML = `<div style="color:${m[4]};font-size:12px">${m[2]}</div><h1>${m[1]}</h1>` + html; };
  const chips = (list, on, attr) => `<div class="kch">${list.map(([k, n]) => `<button class="chip ${k == on ? "on" : ""}" ${attr}="${k}">${n}</button>`).join("")}</div>`;
  const rec = (g, c, sel) => { document.querySelectorAll(sel).forEach(b => b.onclick = () => { document.querySelectorAll(sel).forEach(x => x.classList.toggle("on", x == b)); c(b); }); };

  const K = { $, toast, say, voices: koVoices, setBack, page, chips, bind, sBtn, card, idOf, star, saveStar, fc, best, saveBest: () => SV("kk_t", best), SV, LS, shuf, setKb: f => { kb = f; }, setAuto: t => { autoT = t; }, clearAuto: () => clearTimeout(autoT), live: i => curS === i && getLang() === "ko", ITEMS, WL, PL, SL, PSL, HJL, GL, HC: HCH, FCL, sec: i => SEC[i](), flash: o => s2(o), runTyping: o => runTyping(K, o), runQuiz: o => runQuiz(K, o), runPuzzle: o => runPuzzle(K, o) };
  K.bank = makeBank(K);
  const s0 = makeIntro(K), s6 = makeShadow(K), s8 = makeApp(K), tests = makeTest(K);

  function khome() {
    leave(); stopSay(); clearTimeout(autoT); kb = null; curS = -1; setCount(star.size);
    document.body.classList.add("ishome"); setBack(home); $("#back").hidden = true;
    $("#app").innerHTML = `<div class="hw" aria-hidden="true"><span>학</span></div><div class="kn">마나비</div><h1>Chào bạn,<br><b>hôm nay học gì?</b></h1><p class="sub">Chọn một mục để bắt đầu. Mỗi mục có bài học, thẻ ghi nhớ và bài luyện riêng.</p><p class="sub kmu">Lộ trình bám khung Sơ cấp 1 của các giáo trình chuẩn như Sejong Korean (세종한국어): Hangul rồi 10 bài. Nội dung do mình tự soạn, không sao chép từ sách.</p>` + KM.map((m, i) => `<div class="row" data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="ic" style="color:${m[4]}">${m[0]}</span><div><h3>${m[1]}<small>${m[2]}</small></h3><p>${m[3]}</p></div>${m[5] ? `<span class="wm" aria-hidden="true">${m[5]}</span>` : ""}</div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
    document.querySelectorAll(".row").forEach(r => r.onclick = () => SEC[+r.dataset.i]());
  }

  // ===== 02 Từ vựng (theo bài) =====
  // Giao diện giống Từ vựng tiếng Nhật: danh sách bài → trang bài (Luyện gõ, Flashcard, thẻ từ có 🔍 🔊 ★)
  const typeWords = (list, title, i) => { const items = shuf(list).slice(0, 25); K.runTyping({ sec: 1, title, items, again: () => typeWords(list, title, i), back: () => s1(i), backLabel: i == null ? "Từ vựng" : "Bài " + (i + 1) }); };
  function s1(i) {
    if (i == null) {
      page(1, "");
      $("#app").innerHTML = `<div style="color:#4ade80;font-size:12px">어휘</div><h1>Từ vựng</h1><p class="sub">Học từ theo bài: nghe phát âm, chạm vào nghĩa để ẩn/hiện, ★ để ghi nhớ.</p>` + LESSONS.map((l, j) => `<div class="row" data-l="${j}"><span class="n">${String(j + 1).padStart(2, "0")}</span><div><h3>Bài ${l.n}: ${l.t}<small>${l.k}</small></h3><p>${WL.filter(w => w.lesson == l.n).length} từ mới</p></div></div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
      document.querySelectorAll("[data-l]").forEach(r => r.onclick = () => s1(+r.dataset.l));
      return;
    }
    const lm = LESSONS[i], ws = WL.filter(w => w.lesson == lm.n);
    page(1, ""); setBack(() => s1());
    $("#app").innerHTML = `<h1>Bài ${lm.n}: ${lm.t}</h1><p class="sub">${ws.length} từ mới · ${lm.goal}</p><button class="pill" id="pr">✍ Luyện gõ</button> <button class="pill" id="fcb">🃏 Flashcard</button><div id="list"></div>`;
    $("#pr").onclick = () => typeWords(ws, "Luyện gõ: bài " + lm.n, i);
    $("#fcb").onclick = () => { s2({ src: "w", lesson: lm.n }); setBack(() => s1(i)); };
    $("#list").innerHTML = ws.map(it => `<div class="card"><div class="t"><div class="jp">${it.k}</div><div class="sub" style="margin:2px 0">${it.r}</div><div class="vi" onclick="this.classList.toggle('h')">${it.v}</div></div><button class="ib" data-g="${it.e || it.k}" data-gr="${it.e ? "" : it.r}" title="Phân tích">🔍</button><button class="ib" data-p="${it.s}" title="Nghe">🔊</button>${sBtn(it.id)}<div class="kgp" hidden></div></div>`).join("");
    bind($("#list"));
  }

  // ===== 03 Flashcard: giao diện và cách chấm giống Flashcard tiếng Nhật (lặp lại ngắt quãng 1, 3, 7, 14, 30, 60 ngày; sai thì quay lại sau 10 phút) =====
  const FS = { src: "w", top: "-1", eye: 0, shuf: 0, ...LS("kk_fcs", {}) }, DAYS_SRS = [1, 3, 7, 14, 30, 60];
  const fcSave = () => { SV("kk_fc", fc); SV("kk_fcs", { eye: FS.eye }); };
  const fcCls = it => { const r = fc[it.id]; return !r ? 0 : (r.w ? 1 : 2); };
  const fcMeta = it => it.t === "Chữ cái" ? (/^Phụ âm/.test(it.v) ? ["0", "Phụ âm"] : ["1", "Nguyên âm"]) : it.t === "Từ vựng" && it.lesson ? [String(it.lesson), "Bài " + it.lesson] : it.t === "Giao tiếp" ? [it.cat, it.cat] : it.t === "Hán-Hàn" ? [it.grp, it.grp] : [it.t, it.t];
  const fcAll = () => [...FCL.l, ...FCL.w, ...FCL.p, ...FCL.h];
  const fcBase = (src, top) => {
    const own = id => ITEMS[id] && ITEMS[id].t !== "Ngữ pháp";
    let p = src == "all" ? fcAll() : src == "star" ? [...star].filter(own).map(k => ITEMS[k]) : src == "no" ? Object.keys(fc).filter(k => own(k) && fc[k].w).map(k => ITEMS[k]) : src == "ok" ? Object.keys(fc).filter(k => own(k) && !fc[k].w).map(k => ITEMS[k]) : FCL[src] || [];
    if (top != null && String(top) !== "-1") p = p.filter(it => fcMeta(it)[0] == top);
    return p;
  };
  function s2(o) {
    if (o) { if (o.src) FS.src = o.src == "wrong" ? "no" : o.src; if (o.src && o.top == null) FS.top = "-1"; if (o.lesson) FS.top = String(o.lesson); if (o.top != null) FS.top = String(o.top); if (o.shuf != null) FS.shuf = o.shuf; }
    page(2, "");
    const now = Date.now(), dueAll = fcAll().filter(it => fc[it.id] && fc[it.id].d <= now).length;
    const SR = [["all", "Tất cả"], ["l", "Chữ cái"], ["w", "Từ vựng"], ["p", "Giao tiếp"], ["h", "Hán-Hàn"], ["star", "★ Đã đánh dấu"]]; if (FS.src == "no") SR.push(["no", "Chưa thuộc"]); if (FS.src == "ok") SR.push(["ok", "Thuộc rồi"]);
    const isMix = ["all", "star", "no", "ok"].includes(FS.src), base = fcBase(FS.src, FS.top), inSrc = fcBase(FS.src, "-1");
    const tops = [...new Map(inSrc.map(it => fcMeta(it)).map(m => [m[0], m[1]])).entries()], cnt = t => inSrc.filter(it => fcMeta(it)[0] == t).length;
    const rk = it => { const r = fc[it.id]; return r ? (r.d <= now ? 0 : 2) : 1; };
    let pool = FS.shuf ? shuf(base) : [...base]; pool.sort((x, y) => rk(x) - rk(y) || (rk(x) == 0 ? fc[x.id].d - fc[y.id].d : 0));
    $("#app").innerHTML = `<div class="fchips">${SR.map(([k, n]) => `<button class="${k == FS.src ? "go" : "pill alt"}" data-fs="${k}">${n} <small>${fcBase(k, "-1").length}</small></button>`).join("")}<select class="pill" id="ftp"${isMix ? " hidden" : ""}><option value="-1">Tất cả chủ đề</option>${isMix ? "" : tops.map(([t, n]) => `<option value="${esc(t)}">${n} (${cnt(t)})</option>`).join("")}</select><button class="${FS.shuf ? "go" : "pill alt"}" id="fsh" title="Xáo trộn">🔀</button><button class="pill alt" id="frv" title="Xem thẻ chưa thuộc và thuộc rồi trong Ghi nhớ">📋 Ghi nhớ</button><span class="fdue" title="Thẻ đến hạn được xếp lên đầu">${dueAll ? `${dueAll} đến hạn` : "Chưa có thẻ đến hạn"}</span></div><div id="fcc"></div><p class="m" style="text-align:center;margin-top:10px;font-size:12px">Phím tắt: Space xem/ẩn nghĩa, ← chưa thuộc, → thuộc rồi, ↓ đánh dấu, E nghe câu ví dụ</p>`;
    $("#ftp").value = String(FS.top); if ($("#ftp").value !== String(FS.top)) { FS.top = "-1"; $("#ftp").value = "-1"; }
    const nf = el => { if (el) el.onmousedown = e => e.preventDefault(); };
    document.querySelectorAll("[data-fs]").forEach(b => { nf(b); b.onclick = () => s2({ src: b.dataset.fs, top: "-1" }); });
    nf($("#frv")); $("#frv").onclick = () => memo(1); nf($("#fsh")); $("#fsh").onclick = () => s2({ shuf: FS.shuf ? 0 : 1 }); $("#ftp").onchange = () => { const v = $("#ftp").value; $("#ftp").blur(); s2({ top: v }); };
    let i = 0, sh = !!FS.eye; const okc = [], no = [];
    const end = () => { kb = null; $("#fcc").innerHTML = `<div class="fcard" style="align-items:center;justify-content:center;text-align:center"><h2 style="margin:0 0 10px">Hết thẻ!</h2><div class="chips2"><span class="c1"><b>${okc.length}</b> thuộc rồi</span><span class="c2"><b>${no.length}</b> chưa thuộc</span></div><div class="acts2" style="margin-top:22px">${no.length ? `<button class="go" id="fre">Ôn ${no.length} thẻ chưa thuộc</button>` : ""}<button class="pill alt" id="fag">Học lại bộ này</button></div></div>`;
      if (no.length) $("#fre").onclick = () => { pool = no.slice(); no.length = 0; okc.length = 0; i = 0; sh = !!FS.eye; draw(); }; $("#fag").onclick = () => s2(); };
    const grade = g => { const it = pool[i], r = fc[it.id], t = Date.now(); if (g) { const n = r ? (r.w ? 0 : r.n + 1) : 0; fc[it.id] = { n, d: t + DAYS_SRS[Math.min(n, 5)] * 864e5 }; } else fc[it.id] = { n: 0, d: t + 6e5, w: 1 }; fcSave(); (g ? okc : no).push(it); i++; sh = !!FS.eye; draw(); };
    const tgStar = it => { star.has(it.id) ? star.delete(it.id) : star.add(it.id); saveStar(); return star.has(it.id); };
    const back = it => `<div class="fvi">${it.v}</div>${it.e ? `<div class="fex">${it.e} <button class="fib fxs" id="fxs" title="Nghe câu ví dụ (E)">🔊</button>${it.ev ? `<br><span class="m">${it.ev}</span>` : ""}</div>` : ""}`;
    const draw = () => {
      if (!$("#fcc")) { kb = null; return; }
      if (!pool.length) { kb = null; $("#fcc").innerHTML = `<div class="fcard" style="align-items:center;justify-content:center;text-align:center"><p class="sub">Không có thẻ nào trong bộ lọc này.</p><button class="go" id="fall">Xem tất cả thẻ</button></div>`; $("#fall").onclick = () => s2({ src: "w", top: "-1" }); return; }
      if (i >= pool.length) return end();
      const it = pool[i], N = pool.length, sen = it.t === "Giao tiếp" || it.t === "Hội thoại" || it.t === "Đoạn văn";
      $("#fcc").innerHTML = `<div class="pbar"><i style="width:${i / N * 100}%"></i></div><div class="fcard"><div class="fch"><span>${i + 1} / ${N} <span class="ftag">${fcMeta(it)[1]}</span></span><span class="fci"><button class="fib ${star.has(it.id) ? "on" : ""}" id="fst" title="Ghi nhớ (↓)">★</button><button class="fib ${FS.eye ? "on" : ""}" id="fey" title="Luôn hiện nghĩa">👁</button></span></div><div class="fcb"><div class="fjw${sen ? " sen" : ""}">${it.k}</div><div class="frd">${it.r}<button class="fib" id="fsy" title="Nghe">🔊</button></div><div class="fback" id="fbk"${sh ? "" : " hidden"}>${back(it)}</div><div class="m" id="fhint">Nhấn <kbd>Space</kbd> hoặc chạm vào thẻ để ${sh ? "ẩn" : "xem"} nghĩa</div></div></div><div class="fgr"><button class="fno" id="fn">← Chưa thuộc</button><button class="fyes" id="fy">Thuộc rồi →</button></div>`;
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

  // ===== 04 Từ Hán-Hàn: từ, chữ Hán đơn, luyện nhớ =====
  let ht = 0, hg = "";
  const GRPS = [...new Set(HJ.map(h => h[4]))];
  function hanjaQuiz(kind, group) {
    const list = HJL.filter(h => !group || h.grp == group), types = kind == "c" ? ["c1", "c2", "c3"] : ["h1", "h2", "h3", "h4"], src = kind == "c" ? HCH : list;
    const qs = shuf(src).slice(0, 15).map((x, i) => K.bank[types[i % types.length]](x));
    K.runQuiz({ sec: 3, title: kind == "c" ? "Luyện nhớ chữ Hán đơn" : "Luyện nhớ từ Hán-Hàn" + (group ? ": " + group : ""), qs, key: "hj" + kind + (group || ""), again: () => hanjaQuiz(kind, group), back: s3, backLabel: "Từ Hán-Hàn" });
  }
  function s3() {
    page(3, `${chips([[0, "Từ Hán-Hàn"], [1, "Chữ Hán đơn"], [2, "Luyện nhớ"]], ht, "data-ht")}<div id="hb"></div>`);
    const draw = () => {
      let h = "";
      if (ht == 0) h = `<p class="sub">Khoảng 60% từ vựng tiếng Hàn có gốc Hán. Quen âm Hán Việt là bạn đoán được nghĩa rất nhanh: 전화 = 電話 = điện thoại.</p>${chips([["", "Tất cả"], ...GRPS.map(g => [g, g])], hg, "data-hg")}<div class="krow"><button class="pill alt" id="hfc">🃏 Flashcard Hán-Hàn</button></div>` + HJL.filter(x => !hg || x.grp == hg).map(it => `<div class="kcard"><div class="kt"><div class="kk">${it.k} <span class="khj">${it.hj}</span></div><div class="kr">Hán Việt: <b>${it.hv}</b></div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div></div><button class="ib" data-p="${it.s}">🔊</button>${sBtn(it.id)}</div>`).join("");
      else if (ht == 1) h = `<p class="sub">Mỗi chữ Hán có một âm Hàn và một âm Hán Việt. Chạm vào chữ để nghe và xem các từ chứa nó (${HCH.length} chữ).</p><div class="kg">${HCH.map((c, i) => `<button class="kc" data-hc="${i}"><b>${c.c}</b><small>${c.um} · ${c.hv}</small></button>`).join("")}</div><div class="kdet" id="hd">Chọn một chữ Hán ở trên ✨</div>`;
      else h = `<p class="sub">Mỗi lượt 15 câu: đoán âm Hán Việt, nghĩa, chữ Hán hoặc cách đọc tiếng Hàn. Đạt từ 80%.</p><h2 class="kh">Từ Hán-Hàn</h2>${chips([["", "Tất cả nhóm"], ...GRPS.map(g => [g, g])], hg, "data-hg")}<div class="krow"><button class="pill alt" id="hqw">📝 Luyện nhớ từ Hán-Hàn</button></div><h2 class="kh">Chữ Hán đơn</h2><div class="krow"><button class="pill alt" id="hqc">📝 Luyện nhớ chữ Hán đơn</button></div>`;
      $("#hb").innerHTML = h;
      rec(0, b => { hg = b.dataset.hg; draw(); }, "[data-hg]");
      document.querySelectorAll("[data-hc]").forEach(b => b.onclick = () => { const c = HCH[+b.dataset.hc]; $("#hd").innerHTML = `<div class="kbig">${c.c}</div><div><b>${c.um}</b> · Hán Việt: <b>${c.hv}</b></div><div class="kex">${c.words.map(w => { const x = HJL.find(y => y.k == w); return `${w} ${x ? x.hj : ""} <small class="kmu">${x ? x.v : ""}</small>`; }).join("<br>")}</div>`; say(c.um, .7); });
      const f = $("#hfc"); if (f) f.onclick = () => s2({ src: "h" });
      const w = $("#hqw"); if (w) w.onclick = () => hanjaQuiz("w", hg);
      const c = $("#hqc"); if (c) c.onclick = () => hanjaQuiz("c");
      bind($("#hb"));
    };
    rec(0, b => { ht = +b.dataset.ht; draw(); }, "[data-ht]");
    draw();
  }

  // ===== 05 Ghi nhớ =====
  let mt = 0, mq = "";
  const itemRow = (it, rm) => `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div><small class="kmu">${it.t}</small></div><button class="ib" data-p="${it.s}">🔊</button>${rm ? `<button class="ib" data-rm="${it.id}" title="Bỏ khỏi Ghi nhớ">🗑</button>` : ""}</div>`;
  function memo(t) {
    if (t != null) mt = t;
    const wrong = Object.keys(fc).filter(k => fc[k].w && ITEMS[k]), ok = Object.keys(fc).filter(k => !fc[k].w && ITEMS[k]), st = [...star].filter(k => ITEMS[k]), lists = [st, wrong, ok];
    page(4, `<p class="sub">Gom các mục đã ★ và kết quả chấm Flashcard.</p>${chips([[0, `★ Đã đánh dấu (${st.length})`], [1, `Chưa thuộc (${wrong.length})`], [2, `Thuộc rồi (${ok.length})`]], mt, "data-mt")}<input class="kin" id="mqi" placeholder="Tìm trong danh sách…" value="${mq}"><div class="krow" id="mact"></div><div id="ml"></div>`);
    const cur = () => lists[mt].filter(k => !mq || (ITEMS[k].k + ITEMS[k].r + ITEMS[k].v).toLowerCase().includes(mq));
    const draw = () => {
      const c = cur();
      $("#mact").innerHTML = c.length ? `${mt < 2 ? `<button class="pill alt" id="mfs">🃏 Học nhanh</button>` : ""}<button class="pill alt" id="mty">✍ Luyện gõ</button><button class="pill alt" id="mqz">📝 Trắc nghiệm</button>` : "";
      $("#ml").innerHTML = c.length ? c.map(k => itemRow(ITEMS[k], mt == 0)).join("") : `<p class="sub">Chưa có mục nào ở đây.</p>`;
      document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { star.delete(b.dataset.rm); saveStar(); memo(); });
      const a = $("#mfs"); if (a) a.onclick = () => s2({ src: mt == 0 ? "star" : "no" });
      const y = $("#mty"); if (y) y.onclick = () => K.runTyping({ sec: 4, title: "Luyện gõ: Ghi nhớ", items: shuf(c.map(k => ITEMS[k])).slice(0, 25), again: () => memo(), back: () => memo(), backLabel: "Ghi nhớ" });
      const z = $("#mqz"); if (z) z.onclick = () => K.runQuiz({ sec: 4, title: "Trắc nghiệm: Ghi nhớ", qs: shuf(c).slice(0, 15).map(k => K.bank.any(ITEMS[k])), again: () => z.onclick(), back: () => memo(), backLabel: "Ghi nhớ" });
      bind($("#ml"));
    };
    rec(0, b => { memo(+b.dataset.mt); }, "[data-mt]");
    $("#mqi").oninput = e => { mq = e.target.value.toLowerCase(); draw(); };
    draw();
  }

  // ===== 06 Ngữ pháp (theo bài) =====
  let gt = 0;
  function grammarQuiz() {
    const gs = GL.filter(g => !gt || g.lesson == gt), types = ["gm", "gx", "gv"];
    const qs = gt ? gs.flatMap(g => types.map(t => K.bank[t](g))) : shuf(GL).slice(0, 12).map((g, i) => K.bank[types[i % 3]](g));
    K.runQuiz({ sec: 5, title: gt ? `Luyện nhớ ngữ pháp bài ${gt}` : "Luyện nhớ ngữ pháp: tất cả", qs: shuf(qs), key: "gr" + gt, again: grammarQuiz, back: s5, backLabel: "Ngữ pháp" });
  }
  function grammarPuzzle() {
    const pairs = [...GL.filter(g => !gt || g.lesson == gt).flatMap(g => g.exs.map(e => [e[0], e[1], g.lesson])), ...SL.filter(x => !gt || x.lesson == gt).map(x => [x.k, x.v, x.lesson])];
    const items = shuf(puzzleItems(pairs)).slice(0, 8);
    if (!items.length) { toast("Chưa có câu đủ dài để ghép trong bài này"); return; }
    K.runPuzzle({ sec: 5, title: gt ? `Ghép câu bài ${gt}` : "Ghép câu: tất cả", items, again: grammarPuzzle, back: s5, backLabel: "Ngữ pháp" });
  }
  function s5() {
    page(5, `<p class="sub">Tiếng Hàn đặt động từ ở cuối câu: Chủ ngữ + Tân ngữ + Động từ. Chọn bài, chạm 🔊 để nghe và 🔍 để phân tích ví dụ.</p>${chips([[0, "Tất cả"], ...LESSONS.map(l => [l.n, "Bài " + l.n])], gt, "data-gt")}<div class="krow"><button class="pill alt" id="gpz">🧩 Ghép câu</button><button class="pill alt" id="gqz">🧠 Luyện nhớ</button></div><div id="gl"></div>`);
    const draw = () => { $("#gl").innerHTML = GL.filter(g => !gt || g.lesson == gt).map(g => `<div class="kcard kgr"><div class="kt"><div class="kk">${g.k}</div><div class="kr">Bài ${g.lesson} · ${g.m}</div><p class="kdesc">${g.v}</p>${g.exs.map(e => `<div class="kex"><button class="kmini" data-p="${e[0]}">🔊</button><button class="kmini" data-g="${e[0]}">🔍</button><b>${e[0]}</b> <small>${e[1]}</small></div>`).join("")}</div>${sBtn(g.id)}<div class="kgp" hidden></div></div>`).join(""); bind($("#gl")); };
    rec(0, b => { gt = +b.dataset.gt; draw(); }, "[data-gt]");
    $("#gpz").onclick = grammarPuzzle; $("#gqz").onclick = grammarQuiz; draw();
  }

  // ===== 08 Giao tiếp =====
  let ct = "", cq = "";
  function s7() {
    const cats = [["", "Tất cả"], ...[...new Set(PL.map(p => p.cat))].map(c => [c, c])];
    page(7, `<p class="sub">${PL.length} mẫu câu dùng ngay khi mới học. Nghĩa luôn hiện sẵn, chạm vào nghĩa để ẩn đi. 🔊 nghe, 🔍 phân tích, ★ ghi nhớ.</p><input class="kin" id="kq" placeholder="Tìm câu tiếng Hàn, phiên âm hoặc nghĩa…" value="${cq}">${chips(cats, ct, "data-cc")}<div id="kl"></div>`);
    const draw = () => { const f = PL.filter(p => (!ct || p.cat == ct) && (p.k + p.r + p.v).toLowerCase().includes(cq)); $("#kl").innerHTML = f.map(card).join("") || `<p class="sub">Không tìm thấy câu nào.</p>`; bind($("#kl")); };
    $("#kq").oninput = e => { cq = e.target.value.toLowerCase(); draw(); };
    rec(0, b => { ct = b.dataset.cc; draw(); }, "[data-cc]");
    draw();
  }

  const SEC = [s0, s1, s2, s3, () => memo(), s5, s6, s7, s8, tests.open];
  return { home: khome, memo: () => memo(0), _K: K };
}
