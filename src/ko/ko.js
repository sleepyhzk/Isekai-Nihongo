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
  const say = (t, rate = .85, cb, pitch) => { try { stopSay(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; if (kv) u.voice = kv; u.rate = rate; if (pitch) u.pitch = pitch; if (cb) { u.onend = cb; u.onerror = cb; } speechSynthesis.speak(u); } catch (e) { if (cb) cb(); } };
  addEventListener("keydown", e => { if (getLang() !== "ko" || !kb || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; kb(e); });

  const sBtn = id => `<button class="ib ${star.has(id) ? "on" : ""}" data-s="${id}" title="Đưa vào Ghi nhớ">★</button>`;
  const idOf = base => WBASE.get(base) || null;
  const bind = (root = document) => {
    root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => say(b.dataset.p));
    root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const k = b.dataset.s; star.has(k) ? star.delete(k) : star.add(k); b.classList.toggle("on"); saveStar(); });
    root.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const p = b.closest(".kcard").querySelector(".kgp"), t = b.dataset.g; if (!p.hidden && p.dataset.t === t) { p.hidden = true; return; } p.dataset.t = t; p.innerHTML = glossHtml(t, b.dataset.gr || "", idOf); p.hidden = false; bind(p); });
  };
  const card = it => `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div>${it.e ? `<div class="kex">${it.e}<br><small>${it.ev}</small></div>` : ""}</div><button class="ib" data-p="${it.s}" title="Nghe">🔊</button><button class="ib" data-g="${it.e || it.k}" data-gr="${it.e ? "" : it.r}" title="Phân tích">🔍</button>${sBtn(it.id)}<div class="kgp" hidden></div></div>`;
  const page = (i, html) => { leave(); stopSay(); try { speechSynthesis.cancel(); } catch (e) {} clearTimeout(autoT); kb = null; curS = i; setBack(home); $("#back").hidden = false; const m = KM[i]; $("#app").innerHTML = `<div style="color:${m[4]};font-size:12px">${m[2]}</div><h1>${m[1]}</h1>` + html; };
  const chips = (list, on, attr) => `<div class="kch">${list.map(([k, n]) => `<button class="chip ${k == on ? "on" : ""}" ${attr}="${k}">${n}</button>`).join("")}</div>`;
  const rec = (g, c, sel) => { document.querySelectorAll(sel).forEach(b => b.onclick = () => { document.querySelectorAll(sel).forEach(x => x.classList.toggle("on", x == b)); c(b); }); };

  const K = { $, toast, say, page, chips, bind, sBtn, card, idOf, star, saveStar, fc, best, saveBest: () => SV("kk_t", best), SV, LS, shuf, setKb: f => { kb = f; }, setAuto: t => { autoT = t; }, clearAuto: () => clearTimeout(autoT), live: i => curS === i && getLang() === "ko", ITEMS, WL, PL, SL, PSL, HJL, GL, HC: HCH, FCL, sec: i => SEC[i](), flash: o => s2(o), runTyping: o => runTyping(K, o), runQuiz: o => runQuiz(K, o), runPuzzle: o => runPuzzle(K, o) };
  K.bank = makeBank(K);
  const s0 = makeIntro(K), s6 = makeShadow(K), s8 = makeApp(K), tests = makeTest(K);

  function khome() {
    leave(); stopSay(); clearTimeout(autoT); kb = null; curS = -1; setCount(star.size);
    document.body.classList.add("ishome"); setBack(home); $("#back").hidden = true;
    $("#app").innerHTML = `<div class="hw" aria-hidden="true"><span>학</span></div><div class="kn">마나비</div><h1>Chào bạn,<br><b>hôm nay học gì?</b></h1><p class="sub">Chọn một mục để bắt đầu. Mỗi mục có bài học, thẻ ghi nhớ và bài luyện riêng.</p><p class="sub kmu">Lộ trình bám khung Sơ cấp 1 của các giáo trình chuẩn như Sejong Korean (세종한국어): Hangul rồi 10 bài. Nội dung do mình tự soạn, không sao chép từ sách.</p>` + KM.map((m, i) => `<div class="row" data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="ic" style="color:${m[4]}">${m[0]}</span><div><h3>${m[1]}<small>${m[2]}</small></h3><p>${m[3]}</p></div>${m[5] ? `<span class="wm" aria-hidden="true">${m[5]}</span>` : ""}</div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
    document.querySelectorAll(".row").forEach(r => r.onclick = () => SEC[+r.dataset.i]());
  }

  // ===== 02 Từ vựng (theo bài) =====
  let vt = -1;
  const typeWords = (list, title) => { const items = shuf(list).slice(0, 25); K.runTyping({ sec: 1, title, items, again: () => typeWords(list, title), back: s1, backLabel: "Từ vựng" }); };
  function s1() {
    const cats = [[-1, "Tất cả"], ...W.map((c, i) => [i, "Bài " + (i + 1)])];
    page(1, `<p class="sub">Nghĩa luôn hiện sẵn; chạm vào nghĩa để ẩn đi khi muốn tự kiểm tra. 🔊 nghe, 🔍 phân tích câu, ★ ghi nhớ.</p>${chips(cats, vt, "data-ct")}<div id="kg"></div><div class="krow"><button class="pill alt" id="vfc">🃏 Flashcard</button><button class="pill alt" id="vty">✍ Luyện gõ</button></div><div id="kl"></div>`);
    const cur = () => WL.filter(w => vt < 0 || w.lesson == vt + 1);
    const draw = () => { $("#kg").innerHTML = vt < 0 ? "" : `<p class="sub"><b>Bài ${vt + 1}: ${LESSONS[vt].t} (${LESSONS[vt].k})</b><br>${LESSONS[vt].goal}</p>`; $("#kl").innerHTML = cur().map(card).join(""); bind($("#kl")); };
    rec(0, b => { vt = +b.dataset.ct; draw(); }, "[data-ct]");
    $("#vfc").onclick = () => s2({ src: "w", lesson: vt + 1 });
    $("#vty").onclick = () => typeWords(cur(), vt < 0 ? "Luyện gõ: tất cả bài" : "Luyện gõ: bài " + (vt + 1));
    draw();
  }

  // ===== 03 Flashcard (lặp lại ngắt quãng: 1, 3, 7, 14, 30, 60 ngày; sai thì quay lại sau 10 phút) =====
  const FS = { src: "all", lesson: 0, q: [], i: 0, show: false, bad: [], peek: false }, DAYS_SRS = [1, 3, 7, 14, 30, 60];
  const pool = src => src == "star" ? [...star].map(k => ITEMS[k]).filter(x => x && !["Ngữ pháp"].includes(x.t)) : src == "wrong" ? Object.keys(fc).filter(k => fc[k].w).map(k => ITEMS[k]).filter(Boolean) : src == "all" ? [...FCL.l, ...FCL.w, ...FCL.p, ...FCL.h] : src == "w" && FS.lesson ? FCL.w.filter(x => x.lesson == FS.lesson) : FCL[src];
  const buildQ = (src, ids) => { const now = Date.now(), p = ids ? ids.map(k => ITEMS[k]) : pool(src), due = [], nw = [], later = []; p.forEach(it => { const s = fc[it.id]; (s ? (s.d <= now ? due : later) : nw).push(it); }); return [...shuf(due), ...shuf(nw), ...shuf(later)]; };
  function s2(o) {
    if (o && o.src) { FS.src = o.src; FS.lesson = o.lesson || 0; FS.q = buildQ(o.src); FS.i = 0; FS.show = false; FS.bad = []; }
    else if (!FS.q.length) { FS.q = buildQ(FS.src); FS.i = 0; FS.bad = []; }
    const now = Date.now(), pl = pool(FS.src), nd = pl.filter(it => fc[it.id] && fc[it.id].d <= now).length, nn = pl.filter(it => !fc[it.id]).length;
    const src = [["all", "Tất cả"], ["l", "Chữ cái"], ["w", "Từ vựng"], ["p", "Giao tiếp"], ["h", "Hán-Hàn"], ["star", "★ Đã đánh dấu"], ["wrong", "Chưa thuộc"]];
    const it = FS.q[FS.i];
    let body;
    if (!it) body = `<div class="kdet">${FS.q.length ? `Hết lượt rồi 🎉<br>Bạn vừa ôn ${FS.q.length} thẻ, ${FS.bad.length} thẻ chưa thuộc.` : "Nguồn này đang trống. Hãy thử nguồn khác hoặc đánh dấu ★ vài mục."}<div class="krow">${FS.bad.length ? `<button class="pill alt" id="fre">🔁 Học lại thẻ chưa thuộc</button>` : ""}<button class="pill alt" id="fsh">🔀 Xáo trộn lại</button></div></div>`;
    else body = `<div class="kfc" id="kfc"><div class="kfk">${it.k}</div><div class="kfr">${it.r}</div><div class="kfb ${FS.show || FS.peek ? "on" : ""}"><b>${it.v}</b>${it.e ? `<div class="kex">${it.e}<br><small>${it.ev}</small></div>` : ""}</div><small class="kmu">Thẻ ${FS.i + 1}/${FS.q.length} · ${it.t} · Space hoặc chạm để lật</small></div><div class="krow"><button class="pill alt" id="fno">← Chưa thuộc</button><button class="ib" data-p="${it.s}">🔊</button>${sBtn(it.id)}<button class="pill alt" id="fyes">Thuộc rồi →</button></div>`;
    page(2, `<p class="sub">Đến hạn ôn: <b>${nd}</b> · Thẻ mới: <b>${nn}</b>. Thẻ được sắp xếp: đến hạn trước, rồi thẻ mới.</p>${chips(src, FS.src, "data-fs")}<div class="krow">${FS.src == "w" ? `<select class="kin ksel" id="fls"><option value="0">Tất cả bài</option>${LESSONS.map(l => `<option value="${l.n}" ${FS.lesson == l.n ? "selected" : ""}>Bài ${l.n}: ${l.t}</option>`).join("")}</select>` : ""}<button class="chip ${FS.peek ? "on" : ""}" id="fpk">👁 Luôn hiện nghĩa</button><button class="chip" id="fsf">🔀 Xáo trộn</button></div>${body}`);
    document.querySelectorAll("[data-fs]").forEach(b => b.onclick = () => s2({ src: b.dataset.fs }));
    const sel = $("#fls"); if (sel) sel.onchange = e => s2({ src: "w", lesson: +e.target.value });
    $("#fpk").onclick = () => { FS.peek = !FS.peek; s2(); };
    $("#fsf").onclick = () => s2({ src: FS.src, lesson: FS.lesson });
    bind();
    const flip = () => { FS.show = !FS.show; const e = document.querySelector(".kfb"); if (e) e.classList.toggle("on", FS.show || FS.peek); }, grade = ok => { if (!it) return; const s = fc[it.id], now = Date.now(); if (ok) { const n = s ? (s.w ? 0 : s.n + 1) : 0; fc[it.id] = { n, d: now + DAYS_SRS[Math.min(n, 5)] * 864e5 }; } else { fc[it.id] = { n: 0, d: now + 6e5, w: 1 }; FS.bad.push(it.id); } SV("kk_fc", fc); FS.i++; FS.show = false; s2(); };
    const k = $("#kfc"); if (k) k.onclick = flip;
    const y = $("#fyes"); if (y) y.onclick = () => grade(1);
    const n = $("#fno"); if (n) n.onclick = () => grade(0);
    const re = $("#fre"); if (re) re.onclick = () => { FS.q = buildQ(FS.src, FS.bad); FS.i = 0; FS.bad = []; s2(); };
    const sh = $("#fsh"); if (sh) sh.onclick = () => s2({ src: FS.src, lesson: FS.lesson });
    kb = e => { if (e.key == " ") { e.preventDefault(); flip(); } else if (e.key == "ArrowRight") grade(1); else if (e.key == "ArrowLeft") grade(0); else if (e.key == "ArrowDown" && it) { e.preventDefault(); const b = document.querySelector("[data-s]"); if (b) b.click(); } };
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
      const a = $("#mfs"); if (a) a.onclick = () => s2({ src: mt == 0 ? "star" : "wrong" });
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
