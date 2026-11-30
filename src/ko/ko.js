// Phần tiếng Hàn của Manabi. Dùng chung khung (thanh trên, đèn lồng, độ sáng, nút Quay lại) với phần tiếng Nhật.
// main.js tạo module này một lần qua createKo(ctx) và gọi ko.home() / ko.memo().
import { getLang } from '../lang.js';
import { CONS, VOW, CL, VL, W, HJ, GR, PHR, NUM1, NUM2, DAYS, MONTHS, COUNTERS, FB } from './data.js';

const KM = [["입","Làm quen","입문","Học bảng chữ cái Hangul, ghép chữ thành âm tiết.","#4dd0e1",""],["어","Từ vựng","어휘","Học từ theo chủ đề, nghe phát âm, xem ví dụ.","#4ade80","어휘"],["암","Flashcard","암기","Ôn thẻ chữ, từ và câu theo lịch lặp lại.","#38bdf8",""],["한","Từ Hán-Hàn","한자어","So âm Hán Việt với từ gốc Hán trong tiếng Hàn.","#9b87f5","한자"],["기","Ghi nhớ","기억","Gom mục đã ★ và thẻ chưa thuộc để ôn lại.","#ff7eb6",""],["문","Ngữ pháp","문법","Trợ từ và đuôi câu qua ví dụ, rồi tự luyện.","#fbbf24","문법"],["따","Shadowing","따라하기","Nghe từng câu rồi nói theo, quen nhịp điệu.","#818cf8",""],["회","Giao tiếp","회화","Mẫu câu giao tiếp cơ bản dùng ngay mỗi ngày.","#fb923c","회화"],["부","Phụ lục","부록","Số đếm, thứ, tháng để tra nhanh.","#34d399",""],["시","Kiểm tra","시험","Quiz chữ cái, từ vựng, Hán-Hàn, ngữ pháp.","#f87171","시험"]];

const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const SV = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// ----- Kho mục học: mỗi mục có id riêng để ★ và Flashcard dùng chung -----
const ITEMS = {}, FCL = { l: [], w: [], p: [], h: [] };
const add = (g, it) => { ITEMS[it.id] = it; FCL[g].push(it); };
CONS.forEach((c, i) => add("l", { id: "l" + i, k: c[0], r: c[3], v: "Phụ âm · đọc " + c[1], s: c[2], t: "Chữ cái" }));
VOW.forEach((c, i) => add("l", { id: "l" + (20 + i), k: c[0], r: c[1], v: "Nguyên âm", s: c[2], t: "Chữ cái" }));
const WL = [];
W.forEach(([cat, txt]) => txt.split("\n").forEach(l => { const [k, r, v, e, ev] = l.split("|"); const it = { id: "w" + WL.length, k, r, v, e, ev, cat, s: k, t: "Từ vựng" }; WL.push(it); add("w", it); }));
const PL = PHR.split("\n").map((l, i) => { const [cat, k, r, v] = l.split("|"); const it = { id: "p" + i, k, r, v, cat, s: k, t: "Giao tiếp" }; add("p", it); return it; });
HJ.forEach((h, i) => add("h", { id: "h" + i, k: h[0], r: h[1] + " · Hán Việt: " + h[2], v: h[3], s: h[0], hj: h[1], hv: h[2], t: "Hán-Hàn" }));
GR.forEach((g, i) => { ITEMS["g" + i] = { id: "g" + i, k: g[0], r: g[1], v: g[2], s: g[3][0][0], t: "Ngữ pháp" }; });

// ----- Giọng đọc: dùng giọng tiếng Hàn của trình duyệt (Edge có giọng "Natural" tự nhiên nhất) -----
let kv = null;
const pickVoice = () => { try { const v = speechSynthesis.getVoices().filter(x => /^ko/i.test(x.lang)); kv = v.find(x => /natural|online|sunhi|heami|yuna/i.test(x.name)) || v[0] || null; } catch (e) {} };
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}

export function createKo(ctx) {
  const { $, toast, leave, setBack, stopSay, home, setCount } = ctx;
  let star = new Set(LS("kk_star", [])), fc = LS("kk_fc", {}), best = LS("kk_t", {});
  let curS = -1, kb = null, autoT = 0;
  const saveStar = () => { SV("kk_star", [...star]); setCount(star.size); };
  const say = (t, rate = .85, cb) => { try { stopSay(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; if (kv) u.voice = kv; u.rate = rate; if (cb) { u.onend = cb; u.onerror = cb; } speechSynthesis.speak(u); } catch (e) { if (cb) cb(); } };
  addEventListener("keydown", e => { if (getLang() !== "ko" || !kb || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; kb(e); });

  const sBtn = id => `<button class="ib ${star.has(id) ? "on" : ""}" data-s="${id}" title="Đưa vào Ghi nhớ">★</button>`;
  const bind = (root = document) => {
    root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => say(b.dataset.p));
    root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const k = b.dataset.s; star.has(k) ? star.delete(k) : star.add(k); b.classList.toggle("on"); saveStar(); });
  };
  const card = it => `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div>${it.e ? `<div class="kex">${it.e}<br><small>${it.ev}</small></div>` : ""}</div><button class="ib" data-p="${it.s}" title="Nghe">🔊</button>${sBtn(it.id)}</div>`;
  const page = (i, html) => { leave(); stopSay(); try { speechSynthesis.cancel(); } catch (e) {} clearTimeout(autoT); kb = null; curS = i; setBack(home); $("#back").hidden = false; const m = KM[i]; $("#app").innerHTML = `<div style="color:${m[4]};font-size:12px">${m[2]}</div><h1>${m[1]}</h1>` + html; };
  const chips = (list, on, attr) => `<div class="kch">${list.map(([k, n]) => `<button class="chip ${k == on ? "on" : ""}" ${attr}="${k}">${n}</button>`).join("")}</div>`;

  function khome() {
    leave(); stopSay(); clearTimeout(autoT); kb = null; curS = -1; setCount(star.size);
    document.body.classList.add("ishome"); setBack(home); $("#back").hidden = true;
    $("#app").innerHTML = `<div class="hw" aria-hidden="true"><span>학</span></div><div class="kn">마나비</div><h1>Chào bạn,<br><b>hôm nay học gì?</b></h1><p class="sub">Chọn một mục để bắt đầu. Mỗi mục có bài học, thẻ ghi nhớ và bài luyện riêng.</p>` + KM.map((m, i) => `<div class="row" data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="ic" style="color:${m[4]}">${m[0]}</span><div><h3>${m[1]}<small>${m[2]}</small></h3><p>${m[3]}</p></div>${m[5] ? `<span class="wm" aria-hidden="true">${m[5]}</span>` : ""}</div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`;
    document.querySelectorAll(".row").forEach(r => r.onclick = () => SEC[+r.dataset.i]());
  }

  // ===== 01 Làm quen =====
  function s0() {
    const L = (a, t) => a.map((c, i) => `<button class="kc" data-l="${t}${i}"><b>${c[0]}</b><small>${c[1]}</small></button>`).join("");
    page(0, `<p class="sub">Hangul có 14 phụ âm và 10 nguyên âm cơ bản (mình thêm ㅐ, ㅔ để bạn quen sớm). Chạm vào chữ để nghe phát âm.</p><h2 class="kh">Phụ âm 자음</h2><div class="kg">${L(CONS, "c")}</div><h2 class="kh">Nguyên âm 모음</h2><div class="kg">${L(VOW, "v")}</div><div class="kdet" id="kd">Chọn một chữ ở trên ✨</div><h2 class="kh">Ghép chữ thành âm tiết</h2><p class="sub">Một âm tiết = phụ âm + nguyên âm. Chọn mỗi bên một chữ và xem ghép ra gì.</p><div class="kch" id="kbc">${CONS.map((c, i) => `<button class="chip ${i ? "" : "on"}" data-bc="${i}">${c[0]}</button>`).join("")}</div><div class="kch" id="kbv">${VOW.map((c, i) => `<button class="chip ${i ? "" : "on"}" data-bv="${i}">${c[0]}</button>`).join("")}</div><div class="kdet" id="kb"></div>`);
    let bi = 0, bv = 0;
    const syl = () => String.fromCharCode(0xAC00 + (CL[bi] * 21 + VL[bv]) * 28);
    const draw = (sp) => { const s = syl(); $("#kb").innerHTML = `<div class="kbig">${s}</div><div>${CONS[bi][0]} + ${VOW[bv][0]} = <b>${s}</b></div>`; if (sp) say(s, .7); };
    document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { const t = b.dataset.l[0], i = +b.dataset.l.slice(1), c = t == "c" ? CONS[i] : VOW[i]; $("#kd").innerHTML = `<div class="kbig">${c[0]}</div><div><b>${c[1]}</b>${t == "c" ? ` · ví dụ <b>${c[2]}</b> (${c[3]})` : ` · ví dụ <b>${c[2]}</b>`}</div>`; say(c[2], .7); });
    document.querySelectorAll("[data-bc]").forEach(b => b.onclick = () => { bi = +b.dataset.bc; document.querySelectorAll("[data-bc]").forEach(x => x.classList.toggle("on", x == b)); draw(1); });
    document.querySelectorAll("[data-bv]").forEach(b => b.onclick = () => { bv = +b.dataset.bv; document.querySelectorAll("[data-bv]").forEach(x => x.classList.toggle("on", x == b)); draw(1); });
    draw(0);
  }

  // ===== 02 Từ vựng =====
  let vt = -1;
  function s1() {
    const cats = [[-1, "Tất cả"], ...W.map((c, i) => [i, c[0]])];
    page(1, `<p class="sub">Nghĩa luôn hiện sẵn; chạm vào nghĩa để ẩn đi khi muốn tự kiểm tra. 🔊 để nghe, ★ để ghi nhớ.</p>${chips(cats, vt, "data-ct")}<div id="kl"></div>`);
    const draw = () => { $("#kl").innerHTML = WL.filter(w => vt < 0 || W[vt][0] == w.cat).map(card).join(""); bind($("#kl")); };
    document.querySelectorAll("[data-ct]").forEach(b => b.onclick = () => { vt = +b.dataset.ct; document.querySelectorAll("[data-ct]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    draw();
  }

  // ===== 03 Flashcard (lặp lại ngắt quãng: 1, 3, 7, 14, 30, 60 ngày; sai thì quay lại sau 10 phút) =====
  const FS = { src: "all", q: [], i: 0, show: false, bad: [] }, DAYS_SRS = [1, 3, 7, 14, 30, 60];
  const pool = src => src == "star" ? [...star].map(k => ITEMS[k]).filter(x => x && x.t != "Ngữ pháp") : src == "wrong" ? Object.keys(fc).filter(k => fc[k].w).map(k => ITEMS[k]).filter(Boolean) : src == "all" ? [...FCL.l, ...FCL.w, ...FCL.p, ...FCL.h] : FCL[src];
  const buildQ = (src, ids) => { const now = Date.now(), p = ids ? ids.map(k => ITEMS[k]) : pool(src), due = [], nw = [], later = []; p.forEach(it => { const s = fc[it.id]; (s ? (s.d <= now ? due : later) : nw).push(it); }); return [...shuf(due), ...shuf(nw), ...shuf(later)]; };
  function s2(o) {
    if (o && o.src) { FS.src = o.src; FS.q = buildQ(o.src); FS.i = 0; FS.show = false; FS.bad = []; }
    else if (!FS.q.length) { FS.q = buildQ(FS.src); FS.i = 0; FS.bad = []; }
    const now = Date.now(), nd = pool(FS.src).filter(it => fc[it.id] && fc[it.id].d <= now).length, nn = pool(FS.src).filter(it => !fc[it.id]).length;
    const src = [["all", "Tất cả"], ["l", "Chữ cái"], ["w", "Từ vựng"], ["p", "Giao tiếp"], ["h", "Hán-Hàn"], ["star", "★ Đã đánh dấu"], ["wrong", "Chưa thuộc"]];
    const it = FS.q[FS.i];
    let body;
    if (!it) body = `<div class="kdet">${FS.q.length ? `Hết lượt rồi 🎉<br>Bạn vừa ôn ${FS.q.length} thẻ, ${FS.bad.length} thẻ chưa thuộc.` : "Nguồn này đang trống. Hãy thử nguồn khác hoặc đánh dấu ★ vài mục."}<div class="krow">${FS.bad.length ? `<button class="pill alt" id="fre">🔁 Học lại thẻ chưa thuộc</button>` : ""}<button class="pill alt" id="fsh">🔀 Xáo trộn lại</button></div></div>`;
    else body = `<div class="kfc" id="kfc"><div class="kfk">${it.k}</div><div class="kfr">${it.r}</div><div class="kfb ${FS.show ? "on" : ""}"><b>${it.v}</b>${it.e ? `<div class="kex">${it.e}<br><small>${it.ev}</small></div>` : ""}</div><small class="kmu">Thẻ ${FS.i + 1}/${FS.q.length} · ${it.t} · Space hoặc chạm để lật</small></div><div class="krow"><button class="pill alt" id="fno">← Chưa thuộc</button><button class="ib" data-p="${it.s}">🔊</button>${sBtn(it.id)}<button class="pill alt" id="fyes">Thuộc rồi →</button></div>`;
    page(2, `<p class="sub">Đến hạn ôn: <b>${nd}</b> · Thẻ mới: <b>${nn}</b>. Thẻ nhớ được sắp xếp: đến hạn trước, rồi thẻ mới.</p>${chips(src, FS.src, "data-fs")}${body}`);
    document.querySelectorAll("[data-fs]").forEach(b => b.onclick = () => s2({ src: b.dataset.fs }));
    bind();
    const flip = () => { FS.show = !FS.show; const e = document.querySelector(".kfb"); if (e) e.classList.toggle("on", FS.show); }, grade = ok => { if (!it) return; const s = fc[it.id], now = Date.now(); if (ok) { const n = s ? (s.w ? 0 : s.n + 1) : 0; fc[it.id] = { n, d: now + DAYS_SRS[Math.min(n, 5)] * 864e5 }; } else { fc[it.id] = { n: 0, d: now + 6e5, w: 1 }; FS.bad.push(it.id); } SV("kk_fc", fc); FS.i++; FS.show = false; s2(); };
    const k = $("#kfc"); if (k) k.onclick = flip;
    const y = $("#fyes"); if (y) y.onclick = () => grade(1);
    const n = $("#fno"); if (n) n.onclick = () => grade(0);
    const re = $("#fre"); if (re) re.onclick = () => { FS.q = buildQ(FS.src, FS.bad); FS.i = 0; FS.bad = []; s2(); };
    const sh = $("#fsh"); if (sh) sh.onclick = () => s2({ src: FS.src });
    kb = e => { if (e.key == " ") { e.preventDefault(); flip(); } else if (e.key == "ArrowRight") grade(1); else if (e.key == "ArrowLeft") grade(0); else if (e.key == "ArrowDown" && it) { e.preventDefault(); const b = document.querySelector("[data-s]"); if (b) b.click(); } };
  }

  // ===== 04 Từ Hán-Hàn =====
  function s3() {
    page(3, `<p class="sub">Khoảng 60% từ vựng tiếng Hàn có gốc Hán. Quen âm Hán Việt là bạn đoán được nghĩa rất nhanh: 전화 = 電話 = "điện thoại".</p>` + FCL.h.map(it => `<div class="kcard"><div class="kt"><div class="kk">${it.k} <span class="khj">${it.hj}</span></div><div class="kr">Hán Việt: <b>${it.hv}</b></div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div></div><button class="ib" data-p="${it.s}">🔊</button>${sBtn(it.id)}</div>`).join(""));
    bind();
  }

  // ===== 05 Ghi nhớ =====
  let mt = 0;
  function memo(t) {
    if (t != null) mt = t;
    const wrong = Object.keys(fc).filter(k => fc[k].w && ITEMS[k]), ok = Object.keys(fc).filter(k => !fc[k].w && ITEMS[k]), st = [...star].filter(k => ITEMS[k]);
    const lists = [st, wrong, ok], cur = lists[mt];
    page(4, `<p class="sub">Gom các mục đã ★ và kết quả chấm Flashcard.</p>${chips([[0, `★ Đã đánh dấu (${st.length})`], [1, `Chưa thuộc (${wrong.length})`], [2, `Thuộc rồi (${ok.length})`]], mt, "data-mt")}<div class="krow">${mt == 0 && st.length ? `<button class="pill alt" id="mfs">🃏 Học nhanh các mục ★</button>` : ""}${mt == 1 && wrong.length ? `<button class="pill alt" id="mfw">🃏 Học lại thẻ chưa thuộc</button>` : ""}</div><div id="ml">${cur.length ? cur.map(k => { const it = ITEMS[k]; return `<div class="kcard"><div class="kt"><div class="kk">${it.k}</div><div class="kr">${it.r}</div><div class="kv" onclick="this.classList.toggle('h')">${it.v}</div><small class="kmu">${it.t}</small></div><button class="ib" data-p="${it.s}">🔊</button>${mt == 0 ? `<button class="ib" data-rm="${k}" title="Bỏ khỏi Ghi nhớ">🗑</button>` : ""}</div>`; }).join("") : `<p class="sub">Chưa có mục nào ở đây.</p>`}</div>`);
    document.querySelectorAll("[data-mt]").forEach(b => b.onclick = () => memo(+b.dataset.mt));
    document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { star.delete(b.dataset.rm); saveStar(); memo(); });
    const a = $("#mfs"); if (a) a.onclick = () => s2({ src: "star" });
    const b = $("#mfw"); if (b) b.onclick = () => s2({ src: "wrong" });
    bind($("#ml"));
  }

  // ===== 06 Ngữ pháp =====
  function s5() {
    page(5, `<p class="sub">Tiếng Hàn đặt động từ ở cuối câu: Chủ ngữ + Tân ngữ + Động từ. Chạm 🔊 để nghe ví dụ.</p><div class="krow"><button class="pill alt" id="gq">🧠 Luyện nhớ ngữ pháp</button></div>` + GR.map((g, i) => `<div class="kcard kgr"><div class="kt"><div class="kk">${g[0]}</div><div class="kr">${g[1]}</div><p class="kdesc">${g[2]}</p>${g[3].map(e => `<div class="kex"><button class="kmini" data-p="${e[0]}">🔊</button><b>${e[0]}</b> <small>${e[1]}</small></div>`).join("")}</div>${sBtn("g" + i)}</div>`).join(""));
    bind(); $("#gq").onclick = () => s9("g");
  }

  // ===== 07 Shadowing =====
  const SH = { i: 0, rate: 1, ro: true, vn: true, loop: false, auto: false };
  function s6() {
    page(6, `<div id="shw"></div><h2 class="kh">Tất cả câu</h2><div id="shl">${PL.map((p, i) => `<button class="kli" data-si="${i}"><b>${p.k}</b> <small>${p.v}</small></button>`).join("")}</div>`);
    const draw = () => {
      const p = PL[SH.i];
      $("#shw").innerHTML = `<div class="kdet ksh"><small class="kmu">Câu ${SH.i + 1}/${PL.length} · ${p.cat}</small><div class="kbig2">${p.k}</div>${SH.ro ? `<div class="kr">${p.r}</div>` : ""}${SH.vn ? `<div class="kv2">${p.v}</div>` : ""}</div><div class="krow"><button class="ib" id="shp" title="Câu trước">⏮</button><button class="pill alt" id="sha">${SH.auto ? "⏸ Dừng" : "▶ Tự động nghe và nói theo"}</button><button class="ib" id="shn" title="Câu sau">⏭</button></div><div class="krow"><button class="ib" id="shs" title="Nghe lại">🔊</button><button class="chip ${SH.loop ? "on" : ""}" id="shl2">⟳ Lặp câu</button>${[.5, .75, 1].map(r => `<button class="chip ${SH.rate == r ? "on" : ""}" data-r="${r}">${r}×</button>`).join("")}<button class="chip ${SH.ro ? "on" : ""}" id="sro">Phiên âm</button><button class="chip ${SH.vn ? "on" : ""}" id="svn">Nghĩa</button>${sBtn(p.id)}</div>`;
      bind($("#shw"));
      $("#shp").onclick = () => go(-1); $("#shn").onclick = () => go(1); $("#shs").onclick = () => say(p.k, SH.rate * .85);
      $("#shl2").onclick = () => { SH.loop = !SH.loop; draw(); }; $("#sro").onclick = () => { SH.ro = !SH.ro; draw(); }; $("#svn").onclick = () => { SH.vn = !SH.vn; draw(); };
      document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { SH.rate = +b.dataset.r; draw(); });
      $("#sha").onclick = () => { SH.auto = !SH.auto; if (SH.auto) play(); else { clearTimeout(autoT); speechSynthesis.cancel(); } draw(); };
    };
    const live = () => curS == 6 && getLang() == "ko";
    const go = d => { clearTimeout(autoT); SH.i = (SH.i + d + PL.length) % PL.length; draw(); if (SH.auto) play(); };
    const play = () => { if (!live()) return; const p = PL[SH.i]; say(p.k, SH.rate * .85, () => { if (!live() || !SH.auto) return; autoT = setTimeout(() => { if (!live() || !SH.auto) return; if (SH.loop) play(); else go(1); }, 2200 / SH.rate); }); };
    document.querySelectorAll("[data-si]").forEach(b => b.onclick = () => { SH.i = +b.dataset.si; draw(); say(PL[SH.i].k, SH.rate * .85); window.scrollTo(0, 0); });
    kb = e => { if (e.key == " ") { e.preventDefault(); $("#sha").click(); } else if (e.key == "ArrowRight") go(1); else if (e.key == "ArrowLeft") go(-1); else if (e.key == "r" || e.key == "R") $("#shs").click(); else if (e.key == "ArrowDown") { e.preventDefault(); const b = document.querySelector("#shw [data-s]"); if (b) b.click(); } };
    SH.auto = false; draw();
  }

  // ===== 08 Giao tiếp =====
  let ct = "", cq = "";
  function s7() {
    const cats = [["", "Tất cả"], ...[...new Set(PL.map(p => p.cat))].map(c => [c, c])];
    page(7, `<p class="sub">Mẫu câu dùng ngay khi mới học. Nghĩa luôn hiện sẵn, chạm vào nghĩa để ẩn đi. 🔊 để nghe, ★ để ghi nhớ.</p><input class="kin" id="kq" placeholder="Tìm câu tiếng Hàn, phiên âm hoặc nghĩa…" value="${cq}">${chips(cats, ct, "data-cc")}<div id="kl"></div>`);
    const draw = () => { const f = PL.filter(p => (!ct || p.cat == ct) && (p.k + p.r + p.v).toLowerCase().includes(cq)); $("#kl").innerHTML = f.map(card).join("") || `<p class="sub">Không tìm thấy câu nào.</p>`; bind($("#kl")); };
    $("#kq").oninput = e => { cq = e.target.value.toLowerCase(); draw(); };
    document.querySelectorAll("[data-cc]").forEach(b => b.onclick = () => { ct = b.dataset.cc; document.querySelectorAll("[data-cc]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    draw();
  }

  // ===== 09 Phụ lục =====
  let at = 0;
  function s8() {
    const box = (a, big) => `<div class="kch">${a.map(x => `<button class="kbox ${x[3] ? "sp" : ""}" data-p="${x[0]}"><b>${x[0]}</b><small>${x[1]}${x[2] ? " · " + x[2] : ""}</small></button>`).join("")}</div>`;
    const tabs = [[0, "Số đếm"], [1, "Thứ & tháng"], [2, "Đơn vị đếm"]];
    page(8, `${chips(tabs, at, "data-at")}<div id="al"></div>`);
    const draw = () => {
      $("#al").innerHTML = [`<p class="sub">Số thuần Hàn dùng để đếm đồ vật, tuổi, giờ. Số Hán-Hàn dùng cho ngày tháng, tiền, số điện thoại, phút.</p><h2 class="kh">Số thuần Hàn</h2>${box(NUM1)}<h2 class="kh">Số Hán-Hàn</h2>${box(NUM2)}`, `<h2 class="kh">Các thứ trong tuần</h2>${box(DAYS)}<h2 class="kh">Các tháng (số Hán-Hàn + 월)</h2><p class="sub">Ô màu hồng là trường hợp đặc biệt: tháng 6 là 유월 (không phải 육월), tháng 10 là 시월 (không phải 십월).</p>${box(MONTHS)}`, `<p class="sub">Đơn vị đếm đứng sau số. Mỗi đơn vị đi với số thuần Hàn hoặc số Hán-Hàn cố định.</p>${box(COUNTERS)}`][at];
      bind($("#al"));
    };
    document.querySelectorAll("[data-at]").forEach(b => b.onclick = () => { at = +b.dataset.at; document.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    draw();
  }

  // ===== 10 Kiểm tra =====
  const LET = [...FCL.l];
  const mk = (it, q, sub, pool, f, expl) => { const seen = new Set([f(it)]), wrong = []; shuf(pool).forEach(x => { if (wrong.length < 3 && !seen.has(f(x))) { seen.add(f(x)); wrong.push(x); } }); const o = shuf([it, ...wrong]); return { q, sub, o: o.map(f), a: o.findIndex(x => x == it), say: it.s, expl, id: it.id }; };
  const QG = {
    l: () => { const it = LET[Math.floor(Math.random() * LET.length)]; return mk(it, it.k, "Chữ này đọc là gì?", LET, x => x.r, `${it.k} đọc là ${it.r}.`); },
    w: () => { const it = WL[Math.floor(Math.random() * WL.length)]; return mk(it, it.k, "Nghĩa là gì?", WL, x => x.v, `${it.k} (${it.r}) = ${it.v}.`); },
    wr: () => { const it = WL[Math.floor(Math.random() * WL.length)]; return mk(it, it.v, "Từ tiếng Hàn là gì?", WL, x => x.k, `${it.v} = ${it.k} (${it.r}).`); },
    h: () => { const it = FCL.h[Math.floor(Math.random() * FCL.h.length)]; return mk(it, it.hj, "Chữ Hán này là từ tiếng Hàn nào?", FCL.h, x => x.k, `${it.hj} = ${it.hv} → ${it.k} (${it.v}).`); },
    g: () => { const f = FB[Math.floor(Math.random() * FB.length)], o = shuf(f[1]); return { q: f[0], sub: "Chọn trợ từ đúng", o, a: o.indexOf(f[2]), say: f[0].replace("___", f[2]), expl: f[3] + " → " + f[0].replace("___", f[2]) }; }
  };
  const MODES = [["l", "Chữ cái", "Nhìn chữ, chọn cách đọc."], ["w", "Từ vựng (Hàn → Việt)", "Nhìn từ Hàn, chọn nghĩa."], ["wr", "Từ vựng (Việt → Hàn)", "Nhìn nghĩa, chọn từ Hàn."], ["h", "Từ Hán-Hàn", "Nhìn chữ Hán, chọn từ Hàn."], ["g", "Ngữ pháp", "Điền trợ từ đúng vào chỗ trống."], ["mix", "Tổng hợp", "Trộn mọi dạng ở trên."]];
  const N_Q = 10;
  function s9(mode) {
    if (mode) return runQuiz(mode);
    page(9, `<p class="sub">Mỗi lượt ${N_Q} câu ngẫu nhiên, đạt từ 80%. Điểm cao nhất mỗi dạng được lưu lại.</p>` + MODES.map((m, i) => `<div class="row" data-qm="${m[0]}"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${m[1]}</h3><p>${m[2]}${best[m[0]] != null ? ` · Cao nhất: <b>${best[m[0]]}/${N_Q}</b>` : ""}</p></div></div>`).join(""));
    document.querySelectorAll("[data-qm]").forEach(r => r.onclick = () => runQuiz(r.dataset.qm));
  }
  function runQuiz(mode) {
    const keys = ["l", "w", "wr", "h", "g"], qs = Array.from({ length: N_Q }, () => QG[mode == "mix" ? keys[Math.floor(Math.random() * keys.length)] : mode]()), wrong = [];
    let i = 0, score = 0, done = false;
    const title = MODES.find(m => m[0] == mode)[1];
    const show = () => {
      if (i >= qs.length) return end();
      const q = qs[i]; done = false;
      page(9, `<p class="sub">${title} · Câu ${i + 1}/${N_Q} · Đúng ${score}</p><div class="kqq">${q.q}<small>${q.sub}</small></div><div class="krow"><button class="pill alt" data-p="${q.say}">🔊 Nghe</button></div><div class="kopts">${q.o.map((o, j) => `<button class="kopt" data-o="${j}"><i>${j + 1}</i>${o}</button>`).join("")}</div><div id="kfb"></div>`);
      const pick = j => { if (done) return; done = true; const ok = j == q.a; if (ok) score++; else wrong.push(q); document.querySelectorAll("[data-o]").forEach(b => { const n = +b.dataset.o; if (n == q.a) b.classList.add("ok"); else if (n == j) b.classList.add("no"); }); $("#kfb").innerHTML = `<p class="kex">${ok ? "Chính xác! " : "Chưa đúng. "}${q.expl}</p><div class="krow"><button class="pill alt" id="knx">${i + 1 >= N_Q ? "Xem kết quả →" : "Câu tiếp →"}</button></div>`; $("#knx").onclick = () => { i++; show(); }; say(q.say); };
      document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => pick(+b.dataset.o));
      kb = e => { if (/^[1-4]$/.test(e.key) && q.o[+e.key - 1] != null) pick(+e.key - 1); else if ((e.key == "Enter" || e.key == " ") && done) { e.preventDefault(); i++; show(); } };
    };
    const end = () => {
      if (best[mode] == null || score > best[mode]) { best[mode] = score; SV("kk_t", best); }
      const pass = score / N_Q >= .8, ids = wrong.map(q => q.id).filter(Boolean);
      page(9, `<div class="kdet"><div class="kbig">${score}/${N_Q}</div><b>${pass ? "Đạt rồi, giỏi quá! 🎉" : "Chưa đạt, ôn thêm chút nữa nhé 💪"}</b><br><small class="kmu">${title} · Cao nhất: ${best[mode]}/${N_Q}</small></div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button><button class="pill alt" id="kbk">← Chọn dạng khác</button>${ids.length ? `<button class="pill alt" id="kst">★ Thêm câu sai vào Ghi nhớ</button>` : ""}</div>${wrong.length ? `<h2 class="kh">Các câu sai</h2>` + wrong.map(q => `<div class="kcard"><div class="kt"><div class="kk">${q.q}</div><div class="kex">${q.expl}</div></div><button class="ib" data-p="${q.say}">🔊</button></div>`).join("") : ""}`);
      bind(); $("#kre").onclick = () => runQuiz(mode); $("#kbk").onclick = () => s9();
      const st = $("#kst"); if (st) st.onclick = () => { ids.forEach(k => star.add(k)); saveStar(); toast("Đã thêm " + ids.length + " mục vào Ghi nhớ"); st.hidden = true; };
    };
    show();
  }

  const SEC = [s0, s1, s2, s3, () => memo(), s5, s6, s7, s8, () => s9()];
  return { home: khome, memo: () => memo(0) };
}
