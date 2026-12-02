// Mục Shadowing tiếng Hàn: giao diện và chức năng giống hệt Shadowing tiếng Nhật (main.js, hàm shadow()).
// Hai chế độ: hội thoại 2 người (đóng vai A/B) và đoạn văn 1 người. Có tranh SVG, nút ▶ tự động nghe rồi nói theo,
// ghi âm, đọc liền, lặp câu, tốc độ, rê chuột vào từ để xem phiên âm, bảng phân tích từng từ, ★ ghi nhớ.
import { LESSONS } from './data.js';
import { analyzeToken, hanjaLine } from './gloss.js';
import { translit } from './hangul.js';
import { sceneKo } from '../scene.js';

// Khóa cảnh (tranh nền) cho 10 bài, dùng chung bộ tranh với tiếng Nhật
const SCN = ["meet", "street", "school", "phone", "home", "cafe", "office", "station", "shop", "outdoor"];
const PUNCT = /[.,!?~…"“”]/g;

export default function makeShadow(K) {
  const { $, say, SL, PSL, star, saveStar, toast, idOf, ITEMS } = K;

  // Từ lẻ người học tự ★ trong bảng phân tích (không nằm trong từ vựng bài) được lưu lại để còn hiện ở mục Ghi nhớ
  const XW = K.LS("kk_xw", {});
  Object.values(XW).forEach(it => { ITEMS[it.id] = it; });

  const OPT = { j: 1, r: 1, v: 1, w: 1, sp: 1, loop: 0, cont: 0, role: 0, pv: 0, vb: "auto", ...K.LS("kk_shs", {}) };
  if (![.5, .75, 1].includes(OPT.sp)) OPT.sp = 1;
  const POS = { m: "dlg", l: 1, ...K.LS("kk_shp", {}) };
  if (POS.m !== "dlg" && POS.m !== "psg") POS.m = "dlg";
  if (!(POS.l >= 1 && POS.l <= LESSONS.length)) POS.l = 1;
  const done = new Set(K.LS("kk_sh", []));
  const sv = () => K.SV("kk_shs", OPT);
  let curExit = null;

  const tokens = text => text.split(/\s+/).filter(Boolean).map(w => ({ w, t: w.replace(PUNCT, "") }));
  const meaningOf = x => x.unknown ? "" : x.parts.map(p => (p.particle ? p.t + " " : "") + p.v).join(" + ");
  const noteOf = x => { const n = []; x.parts.forEach(p => { if (p.note) n.push(p.note); if (p.hanja) n.push(hanjaLine(p.hanja)); }); return n.join(" · "); };
  const esc = s => String(s).replace(/"/g, "&quot;");

  function render() {
    if (curExit) curExit();
    const dlg = POS.m === "dlg", lesson = POS.l, lm = LESSONS[lesson - 1];
    const set = (dlg ? SL : PSL).filter(x => x.lesson === lesson), N = set.length, sid = (dlg ? "dlg" : "psg") + lesson;
    K.SV("kk_shp", POS);
    let idx = 0, auto = false, recording = false, speaking = false, fin = false, tok = 0, rec = null, recWatch = 0, dead = false;
    const mine = {};
    const alive = () => !dead && K.live(6);
    const cur = () => set[idx];
    const myTurn = () => dlg && OPT.role && cur().sp === OPT.role;
    const pitchOf = it => dlg ? (it.sp === "B" ? (OPT.vb === "auto" ? .85 : 1) : 1.12) : undefined;
    const voiceOf = it => dlg && it.sp === "B" && OPT.vb !== "auto" ? OPT.vb : undefined;

    const mark = () => { if (!done.has(sid)) { done.add(sid); K.SV("kk_sh", [...done]); const t = document.querySelector('#sht [data-t="' + lesson + '"]'); if (t && !t.textContent.includes("✓")) t.append(" ✓"); } };
    const tgStar = () => { const it = cur(); star.has(it.id) ? star.delete(it.id) : star.add(it.id); saveStar(); paint(); toast(star.has(it.id) ? "Đã thêm vào Ghi nhớ" : "Đã bỏ khỏi Ghi nhớ"); };
    const talk = () => document.querySelectorAll(".sc .pp").forEach(g => g.classList.toggle("talk", speaking && g.dataset.p === cur().sp));
    const stopAll = () => { tok++; try { speechSynthesis.cancel(); } catch (e) {} speaking = false; talk(); };
    const stopAuto = () => { auto = false; K.clearAuto(); const g = $("#gp i"); if (g) { g.style.transition = "none"; g.style.width = "0"; } };
    const exit = () => { dead = true; stopAuto(); stopAll(); clearInterval(recWatch); if (recording && rec) { try { rec.stop(); } catch (e) {} } Object.values(mine).forEach(u => URL.revokeObjectURL(u)); };
    curExit = exit;

    const play = cb => {
      const t0 = Date.now(), it = cur(), my = ++tok; speaking = true; talk();
      say(it.k, OPT.sp * .85, () => { if (my !== tok) return; speaking = false; talk(); if (cb) cb(Date.now() - t0); }, pitchOf(it), voiceOf(it));
    };
    const gapThen = (ms, fn) => {
      const g = $("#gp i");
      if (g) { g.style.transition = "none"; g.style.width = "0"; void g.offsetWidth; g.style.transition = "width " + ms + "ms linear"; g.style.width = "100%"; }
      K.setAuto(setTimeout(() => { if (g) { g.style.transition = "none"; g.style.width = "0"; } fn(); }, ms));
    };
    const step = () => {
      if (!auto || !alive()) return;
      const after = () => {
        if (!auto || !alive()) return;
        if (OPT.loop) { step(); return; }
        if (idx < N - 1) { idx++; paint(); step(); } else { auto = false; fin = true; mark(); paint(); toast("Đã nghe hết bài 🎉"); }
      };
      if (myTurn()) { gapThen(Math.max(3000, cur().k.length * 330), after); return; }
      play(el => { if (!auto || !alive()) return; gapThen(OPT.cont ? 350 : Math.max(2200, Math.round(el * 1.25) + 800), after); });
    };
    const startAuto = () => { if (recording) return; if (fin) { idx = 0; fin = false; } auto = true; paint(); step(); };
    const toggleAuto = () => { if (auto) { stopAuto(); stopAll(); paint(); } else startAuto(); };
    const pickIdx = (k, pl) => {
      if (recording && rec) rec.stop();
      stopAuto(); stopAll(); idx = Math.min(N - 1, Math.max(0, k)); fin = false; if (idx === N - 1) mark(); paint();
      if (pl) { if (OPT.loop) startAuto(); else if (!myTurn()) play(); }
    };
    const go = d => { if (idx + d > N - 1) { stopAuto(); stopAll(); mark(); paint(); toast("Đã hết bài. Chọn bài khác ở thanh trên nhé"); return; } pickIdx(idx + d, 1); };
    const replay = () => pickIdx(idx, 1);
    const toggleRec = async () => {
      if (recording) { try { rec.stop(); } catch (e) {} return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Trình duyệt này chưa hỗ trợ ghi âm"); return; }
      stopAuto(); stopAll(); const k = idx;
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = [];
        rec = new MediaRecorder(st);
        rec.ondataavailable = e => ch.push(e.data);
        rec.onstop = () => { st.getTracks().forEach(t => t.stop()); clearInterval(recWatch); recording = false; if (mine[k]) URL.revokeObjectURL(mine[k]); mine[k] = URL.createObjectURL(new Blob(ch, { type: rec.mimeType || "audio/webm" })); paint(); };
        rec.start(); recording = true; paint();
        clearInterval(recWatch); recWatch = setInterval(() => { if (!alive()) { try { rec.stop(); } catch (e) {} clearInterval(recWatch); } }, 700);
      } catch (e) { toast("Không mở được micro. Hãy cho phép quyền micro cho trang này."); }
    };

    const tgl = (k, lab) => `<button data-tg="${k}" class="${OPT[k] ? "on" : ""}">${lab}</button>`;
    const spd = v => `<button data-sp="${v}" class="${OPT.sp == v ? "on" : ""}">${v}×</button>`;
    const voices = K.voices();
    $("#app").innerHTML = `<div style="color:#818cf8;font-size:12px">따라하기 · Shadowing</div><h1 class="sh-h">Bài ${lesson} · ${lm.t}</h1>
<div class="shm"><button class="shmb ${dlg ? "on" : ""}" data-m="dlg"><span class="shi">🗣</span><b>Hội thoại 2 người</b><small>대화 · Nghe rồi nói theo vai A / B</small></button><button class="shmb ${dlg ? "" : "on"}" data-m="psg"><span class="shi">📖</span><b>Đoạn văn 1 người</b><small>글 · Mỗi bài một đoạn văn theo từ vựng và ngữ pháp của bài</small></button></div>
<div class="sht" id="sht">${LESSONS.map(l => `<button class="${l.n == lesson ? "on" : ""}" data-t="${l.n}"><i>${l.n}</i>${l.t}${done.has((dlg ? "dlg" : "psg") + l.n) ? " ✓" : ""}</button>`).join("")}</div>
<div class="shw"><div class="shl"><div class="shs">${sceneKo(SCN[lesson - 1] || "street", dlg ? "d" : "p")}</div><div class="shc">
<div id="shmeta"></div><div class="shsj"><button class="ib sst" id="shst" title="Ghi nhớ câu này (↓)">★</button><div id="shj"></div></div><div id="shr"></div><div id="shv"></div><div id="shwd"></div><div class="shturn" id="shturn" hidden>🎤 Đến lượt bạn: hãy nói câu này</div>
<div class="gbar" id="gp"><i></i></div>
<input type="range" class="shrg" id="shrg" min="0" max="${Math.max(0, N - 1)}" value="0" aria-label="Chọn câu">
<div class="shctl"><button class="big" id="au" title="Tự động nghe và nói theo (Space)">▶</button><button class="sm2" id="pv" title="Câu trước (←)">⏮</button><button class="sm2" id="nx" title="Câu sau (→)">⏭</button><button class="sm2" id="rp" title="Nghe lại câu này (R)">🔊</button><button class="sm2" id="rc" title="Ghi âm giọng bạn">🎤</button><button class="sm2" id="mp" title="Nghe lại giọng bạn" hidden>▶︎</button><span class="sp">${[.5, .75, 1].map(spd).join("")}<button id="lp" class="${OPT.loop ? "on" : ""}" title="Lặp lại câu hiện tại (L)">⟳ Lặp câu</button><button id="ct" class="${OPT.cont ? "on" : ""}" title="Đọc liền một mạch đến hết đoạn, không dừng chờ bạn nói theo (C)">▶▶ Đọc liền</button></span></div>
<div class="shopt"><span class="tg2">${tgl("j", "Chữ Hàn")}${tgl("r", "Phiên âm")}${tgl("v", "Nghĩa")}${tgl("w", "Từ")}</span>${dlg ? `<span class="tg2">${[0, "A", "B"].map(r => `<button data-role="${r}" class="${(OPT.role || 0) == r ? "on" : ""}">${r == 0 ? "Nghe cả hai vai" : "Tôi nói vai " + r}</button>`).join("")}</span><select class="pill" id="vbs" title="Giọng vai B"><option value="auto">Giọng B: tự chọn (hạ giọng)</option>${voices.map(v => `<option value="${esc(v.name)}">${v.name}</option>`).join("")}</select>` : ""}</div>
<div class="shhint">Space: tự động nghe/nói · ←/→: đổi câu · R: nghe lại · L: lặp · C: đọc liền · ↓: ★ ghi nhớ</div></div></div>
<div class="shr2"><h4>${dlg ? "Hội thoại" : "Nội dung đoạn văn"} <span>${N} câu</span></h4>${dlg ? "" : `<div class="pvt"><button data-pv="0">Từng câu</button><button data-pv="1">Cả đoạn</button></div>`}<div id="shli"></div></div></div>`;

    function paint() {
      if (dead || !document.getElementById("shmeta")) return;
      const it = cur();
      $("#shmeta").innerHTML = `<span>▤ câu ${idx + 1}/${N}</span>${dlg ? `<span class="spk ${it.sp}">${it.sp}</span>` : ""}`;
      const tk = tokens(it.k);
      $("#shj").innerHTML = OPT.j ? tk.map(c => `<span class="tk"${c.t ? ` data-r="${esc(translit(c.t, true))}"` : ""} data-x="${esc(c.t)}">${c.w}</span>`).join(" ") : '<span class="m" style="font-size:20px">Nghe rồi nói theo…</span>';
      $("#shr").textContent = OPT.r ? it.r : "";
      $("#shv").textContent = OPT.v ? it.v : "";
      document.querySelectorAll("#shj .tk").forEach(k => k.onclick = () => {
        document.querySelectorAll("#shj .tk.on").forEach(x => x.classList.remove("on")); k.classList.add("on");
        const wt = k.dataset.x; if (!wt || (recording && rec)) return; stopAuto(); stopAll(); say(wt, OPT.sp * .85);
      });
      // Bảng phân tích từng từ
      const wl = [], seen = new Set();
      tk.forEach(c => { if (!c.t || seen.has(c.t)) return; seen.add(c.t); const x = analyzeToken(c.t); if (x) wl.push({ t: c.t, x, m: meaningOf(x), g: noteOf(x) }); });
      wl.forEach(c => { const b = c.x.parts[0] && c.x.parts[0].base; c.id = (b && idOf(b)) || "x" + c.t; });
      $("#shwd").innerHTML = OPT.w && wl.length ? `<div class="wd-h">Phân tích từ <span>${wl.length} từ · bấm chữ để nghe, bấm ★ để học</span></div><div class="wd-l">${wl.map((c, k) => `<div class="wd-c${c.m ? "" : " wd-nm"}${star.has(c.id) ? " wd-st" : ""}"><button class="wd-s" data-w="${k}" title="Thêm vào Ghi nhớ">★</button><button class="wd-j" data-wp="${k}">${c.t}</button><div class="wd-r">${translit(c.t, true)}</div><div class="wd-m">${c.m || "Chưa có nghĩa"}</div>${c.g ? `<div class="wd-g">${c.g}</div>` : ""}</div>`).join("")}</div>` : "";
      document.querySelectorAll("#shwd [data-wp]").forEach(b => b.onclick = () => { stopAuto(); stopAll(); say(wl[+b.dataset.wp].t, OPT.sp * .85); paint(); });
      document.querySelectorAll("#shwd [data-w]").forEach(b => b.onclick = () => {
        const c = wl[+b.dataset.w];
        if (star.has(c.id)) { star.delete(c.id); toast("Đã bỏ khỏi Ghi nhớ"); }
        else {
          if (!ITEMS[c.id]) { const o = { id: c.id, k: c.t, r: translit(c.t, true), v: c.m || "(chưa có nghĩa)", s: c.t, t: "Từ vựng" }; ITEMS[c.id] = o; XW[c.id] = o; K.SV("kk_xw", XW); }
          star.add(c.id); toast("Đã thêm “" + c.t + "” vào Ghi nhớ");
        }
        saveStar(); paint();
      });
      $("#shturn").hidden = !myTurn(); $("#shst").classList.toggle("on", star.has(it.id));
      $("#shrg").value = idx;
      document.querySelectorAll(".sl,.psn").forEach((r, k) => { r.classList.toggle("on", k == idx); r.classList.toggle("st", star.has(set[k].id)); const pl = r.querySelector(".pl"); if (pl) pl.textContent = k == idx && auto ? "⏸" : "▶"; });
      document.querySelectorAll(".slv").forEach((r, k) => r.classList.toggle("on", k == idx));
      document.querySelectorAll("[data-pv]").forEach(b => b.classList.toggle("on", (OPT.pv ? 1 : 0) == +b.dataset.pv));
      const on = document.querySelector(".sl.on,.psn.on"), bx = $("#shli");
      if (on && bx) bx.scrollTop = on.offsetTop - bx.offsetTop - bx.clientHeight / 2 + on.clientHeight / 2;
      $("#au").textContent = auto ? "⏸" : "▶"; $("#rc").classList.toggle("rec", recording); $("#rc").textContent = recording ? "⏹" : "🎤"; $("#mp").hidden = !mine[idx];
      document.querySelectorAll("[data-tg]").forEach(b => b.classList.toggle("on", !!OPT[b.dataset.tg]));
      document.querySelectorAll("[data-sp]").forEach(b => b.classList.toggle("on", OPT.sp == +b.dataset.sp));
      $("#lp").classList.toggle("on", !!OPT.loop);
      document.querySelectorAll("[data-role]").forEach(b => b.classList.toggle("on", (OPT.role || 0) == b.dataset.role));
      talk();
    }

    document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { POS.m = b.dataset.m; render(); });
    document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { POS.l = +b.dataset.t; render(); });
    const drawList = () => {
      const bx = $("#shli"), pv = !dlg && OPT.pv; bx.className = pv ? "para" : "";
      bx.innerHTML = pv
        ? `<p class="pj">${set.map((x, k) => `<span class="psn" data-k="${k}">${x.k}</span>`).join(" ")}</p>${OPT.v ? `<p class="pm">${set.map((x, k) => `<span class="slv" data-k="${k}">${x.v}</span>`).join(" ")}</p>` : ""}`
        : set.map((x, k) => `<div class="sl" data-k="${k}"><span class="pl">▶</span><div><b>${dlg ? x.sp + "：" : ""}${x.k}</b><small>${x.v}</small></div></div>`).join("");
      bx.querySelectorAll(".sl,.psn,.slv").forEach(r => r.onclick = () => { if (auto && +r.dataset.k == idx) { toggleAuto(); return; } pickIdx(+r.dataset.k, 1); });
      paint();
    };
    drawList();
    document.querySelectorAll("[data-pv]").forEach(b => b.onclick = () => { OPT.pv = +b.dataset.pv; sv(); drawList(); });
    $("#au").onclick = toggleAuto; $("#pv").onclick = () => go(-1); $("#nx").onclick = () => go(1); $("#rp").onclick = replay; $("#rc").onclick = toggleRec; $("#shst").onclick = tgStar;
    $("#mp").onclick = () => { stopAuto(); stopAll(); const u = mine[idx]; if (u) new Audio(u).play(); };
    $("#shrg").oninput = e => pickIdx(+e.target.value, 0); $("#shrg").onchange = () => { if (!myTurn()) play(); };
    document.querySelectorAll("[data-tg]").forEach(b => b.onclick = () => { OPT[b.dataset.tg] = OPT[b.dataset.tg] ? 0 : 1; sv(); paint(); if (b.dataset.tg == "v" && !dlg && OPT.pv) drawList(); });
    document.querySelectorAll("[data-sp]").forEach(b => b.onclick = () => { OPT.sp = +b.dataset.sp; sv(); paint(); });
    const toggleCont = () => { OPT.cont = OPT.cont ? 0 : 1; sv(); $("#ct").classList.toggle("on", !!OPT.cont); toast(OPT.cont ? "Đọc liền: đọc một mạch đến hết, không dừng chờ bạn nói theo" : "Đã tắt Đọc liền: có khoảng nghỉ để bạn nói theo"); };
    const toggleLoop = () => { OPT.loop = OPT.loop ? 0 : 1; sv(); paint(); };
    $("#lp").onclick = toggleLoop; $("#ct").onclick = toggleCont;
    document.querySelectorAll("[data-role]").forEach(b => b.onclick = () => { OPT.role = b.dataset.role == 0 ? 0 : b.dataset.role; sv(); stopAuto(); stopAll(); paint(); });
    const vb = $("#vbs"); if (vb) { vb.value = OPT.vb; if (vb.value !== OPT.vb) vb.value = "auto"; vb.onchange = () => { OPT.vb = vb.value; sv(); }; }
    document.querySelectorAll(".shm button,.sht button,.shl button,.shopt button").forEach(el => { el.onmousedown = e => e.preventDefault(); });
    const ta = $("#sht .on"), sb = $("#sht"); if (ta && sb) sb.scrollLeft = ta.offsetLeft - sb.clientWidth / 2 + ta.clientWidth / 2;
    K.setKb(e => {
      if (e.key === " ") { e.preventDefault(); toggleAuto(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); tgStar(); }
      else if (e.key === "r" || e.key === "R") replay();
      else if (e.key === "l" || e.key === "L") toggleLoop();
      else if (e.key === "c" || e.key === "C") toggleCont();
    });
    paint();
  }

  function open() {
    K.page(6, "");
    render();
  }
  return open;
}
