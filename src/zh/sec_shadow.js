// Mục Shadowing tiếng Trung: giao diện và chức năng giống Shadowing tiếng Nhật và tiếng Hàn.
// Bốn chế độ: hội thoại 2 người (đóng vai A/B), đoạn văn 1 người, câu giao tiếp theo chủ đề, vấn đáp (nghe câu hỏi, tự trả lời, xem đáp án).
// Có tranh SVG, nút ▶ tự động nghe rồi nói theo, ghi âm, đọc liền, lặp câu, tốc độ, rê chuột vào từ để xem pinyin, bảng phân tích từng từ, ★ ghi nhớ.
import { SHADOW, CONV_CATS, segment, wordHanViet } from "./data.js";
import { scene } from "../scene.js";

// Khóa cảnh (tranh nền) dùng chung bộ tranh với tiếng Nhật; đổi chữ Nhật trên biển hiệu sang chữ Trung
const SCN = ["meet", "street", "school", "phone", "home", "cafe", "office", "station", "shop", "outdoor"];
const sceneZh = (key, mode) => scene(key, mode, null).replace(/くだもの/g, "水果").replace(/駅/g, "站").replace(/あ い う/g, "ā á ǎ");
const PSPLIT = /([，。！？、；：“”‘’（）《》…—～·,.!?;:()"'\s]+)/;

export default function makeShadow(K) {
  const { $, say, SL, PSL, CL, star, saveStar, toast, ITEMS } = K;

  // Từ lẻ người học tự ★ trong bảng phân tích (không nằm trong từ vựng) được lưu lại để còn hiện ở mục Ghi nhớ
  const XW = K.LS("zz_xw", {});
  Object.values(XW).forEach(it => { ITEMS[it.id] = it; });

  // Các bộ đơn vị theo chế độ
  const UNITS = {
    dlg: SHADOW.dlg.map(u => ({ id: u.id, n: u.vi, hsk: u.hsk, zh: u.title, items: SL.filter(x => x.unit === u.id) })),
    psg: SHADOW.psg.map(u => ({ id: u.id, n: u.vi, hsk: u.hsk, zh: u.title, items: PSL.filter(x => x.unit === u.id) })),
    conv: CONV_CATS.map(c => ({ id: c[0], n: c[1], hsk: 0, zh: "", items: CL.filter(x => x.cat === c[0]) })).filter(u => u.items.length),
    qa: SHADOW.dlg.map(u => { const it = SL.filter(x => x.unit === u.id); return { id: "q" + u.id, n: u.vi, hsk: u.hsk, zh: u.title, items: it.map((x, i) => (x.sp === "A" && it[i + 1] && it[i + 1].sp === "B" ? { ...x, ans: it[i + 1] } : null)).filter(Boolean) }; }).filter(u => u.items.length),
  };
  const MODES = [["dlg", "🗣", "Hội thoại 2 người", "会话 · Nghe rồi nói theo vai A / B"], ["psg", "📖", "Đoạn văn 1 người", "文章 · Mỗi bài một đoạn văn theo từ vựng HSK"], ["conv", "💬", "Câu giao tiếp", "常用句 · Câu thường dùng theo chủ đề"], ["qa", "❓", "Vấn đáp", "问答 · Nghe câu hỏi, tự trả lời rồi xem đáp án"]];

  const OPT = { j: 1, r: 1, v: 1, w: 1, sp: 1, loop: 0, cont: 0, role: 0, pv: 0, vb: "auto", ...K.LS("zz_shs", {}) };
  if (![.5, .75, 1].includes(OPT.sp)) OPT.sp = 1;
  const POS = { m: "dlg", u: {}, ...K.LS("zz_shp", {}) };
  if (!UNITS[POS.m]) POS.m = "dlg";
  const done = new Set(K.LS("zz_sh", []));
  const sv = () => K.SV("zz_shs", OPT);
  let curExit = null;
  const esc = s => String(s).replace(/"/g, "&quot;");

  function render() {
    if (curExit) curExit();
    const mode = POS.m, dlg = mode === "dlg", qa = mode === "qa", para = mode === "psg";
    const units = UNITS[mode], ui = Math.min(Math.max(+POS.u[mode] || 0, 0), units.length - 1), unit = units[ui];
    const set = unit.items, N = set.length, sid = mode + unit.id;
    K.SV("zz_shp", POS);
    let idx = 0, auto = false, recording = false, speaking = false, fin = false, tok = 0, rec = null, recWatch = 0, dead = false, reveal = false;
    const mine = {};
    const alive = () => !dead && K.live(6);
    const cur = () => set[idx];
    const roleOn = dlg || qa;
    const myTurn = () => dlg && OPT.role && cur().sp === OPT.role;
    const pitchOf = it => dlg ? (it.sp === "B" ? (OPT.vb === "auto" ? .85 : 1) : 1.12) : undefined;
    const voiceOf = it => dlg && it.sp === "B" && OPT.vb !== "auto" ? OPT.vb : undefined;

    const mark = () => { if (!done.has(sid)) { done.add(sid); K.SV("zz_sh", [...done]); const t = document.querySelector('#sht [data-t="' + ui + '"]'); if (t && !t.textContent.includes("✓")) t.append(" ✓"); } };
    const tgStar = () => { const it = cur(); star.has(it.id) ? star.delete(it.id) : star.add(it.id); saveStar(); paint(); toast(star.has(it.id) ? "Đã thêm vào Ghi nhớ" : "Đã bỏ khỏi Ghi nhớ"); };
    const talk = () => document.querySelectorAll(".sc .pp").forEach(g => g.classList.toggle("talk", speaking && (dlg ? g.dataset.p === cur().sp : true)));
    const stopAll = () => { tok++; try { speechSynthesis.cancel(); } catch (e) {} speaking = false; talk(); };
    const stopAuto = () => { auto = false; K.clearAuto(); const g = $("#gp i"); if (g) { g.style.transition = "none"; g.style.width = "0"; } };
    const exit = () => { dead = true; stopAuto(); stopAll(); clearInterval(recWatch); if (recording && rec) { try { rec.stop(); } catch (e) {} } Object.values(mine).forEach(u => URL.revokeObjectURL(u)); };
    curExit = exit;

    const speak = (it, cb) => { const t0 = Date.now(), my = ++tok; speaking = true; talk(); say(it.k, OPT.sp * .85, () => { if (my !== tok) return; speaking = false; talk(); if (cb) cb(Date.now() - t0); }, pitchOf(it), voiceOf(it)); };
    const play = cb => speak(cur(), cb);
    const gapThen = (ms, fn) => {
      const g = $("#gp i");
      if (g) { g.style.transition = "none"; g.style.width = "0"; void g.offsetWidth; g.style.transition = "width " + ms + "ms linear"; g.style.width = "100%"; }
      K.setAuto(setTimeout(() => { if (g) { g.style.transition = "none"; g.style.width = "0"; } fn(); }, ms));
    };
    const step = () => {
      if (!auto || !alive()) return;
      const after = () => {
        if (!auto || !alive()) return;
        if (OPT.loop) { reveal = false; step(); return; }
        if (idx < N - 1) { idx++; reveal = false; paint(); step(); } else { auto = false; fin = true; mark(); paint(); toast("Đã nghe hết bài 🎉"); }
      };
      if (myTurn()) { gapThen(Math.max(3000, cur().k.length * 330), after); return; }
      play(el => {
        if (!auto || !alive()) return;
        if (qa) { gapThen(OPT.cont ? 1500 : Math.max(4500, cur().k.length * 400), () => { if (!auto || !alive()) return; reveal = true; paint(); speak(cur().ans, el2 => { if (!auto || !alive()) return; gapThen(OPT.cont ? 350 : Math.max(2200, Math.round(el2 * 1.25) + 800), after); }); }); return; }
        gapThen(OPT.cont ? 350 : Math.max(2200, Math.round(el * 1.25) + 800), after);
      });
    };
    const startAuto = () => { if (recording) return; if (fin) { idx = 0; fin = false; } auto = true; paint(); step(); };
    const toggleAuto = () => { if (auto) { stopAuto(); stopAll(); paint(); } else startAuto(); };
    const pickIdx = (k, pl) => {
      if (recording && rec) rec.stop();
      stopAuto(); stopAll(); idx = Math.min(N - 1, Math.max(0, k)); fin = false; reveal = false; if (idx === N - 1) mark(); paint();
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
    const mm = MODES.find(m => m[0] === mode);
    $("#app").innerHTML = `<div style="color:#818cf8;font-size:12px">跟读 · Shadowing</div><h1 class="sh-h">${unit.n}${unit.zh ? ` <small style="font-size:.55em;color:var(--mu)">${unit.zh}</small>` : ""}</h1>
<div class="shm">${MODES.map(m => `<button class="shmb ${m[0] === mode ? "on" : ""}" data-m="${m[0]}"><span class="shi">${m[1]}</span><b>${m[2]}</b><small>${m[3]}</small></button>`).join("")}</div>
<div class="sht" id="sht">${units.map((u, k) => `<button class="${k == ui ? "on" : ""}" data-t="${k}"><i>${k + 1}</i>${u.n}${u.hsk ? ` · HSK ${u.hsk}` : ""}${done.has(mode + u.id) ? " ✓" : ""}</button>`).join("")}</div>
<div class="shw"><div class="shl"><div class="shs">${sceneZh(SCN[ui % SCN.length], dlg || qa ? "d" : "p")}</div><div class="shc">
<div id="shmeta"></div><div class="shsj"><button class="ib sst" id="shst" title="Ghi nhớ câu này (↓)">★</button><div id="shj"></div></div><div id="shr"></div><div id="shv"></div><div id="sha"></div><div id="shwd"></div><div class="shturn" id="shturn" hidden>🎤 Đến lượt bạn: hãy nói câu này</div>
<div class="gbar" id="gp"><i></i></div>
<input type="range" class="shrg" id="shrg" min="0" max="${Math.max(0, N - 1)}" value="0" aria-label="Chọn câu">
<div class="shctl"><button class="big" id="au" title="Tự động nghe và nói theo (Space)">▶</button><button class="sm2" id="pv" title="Câu trước (←)">⏮</button><button class="sm2" id="nx" title="Câu sau (→)">⏭</button><button class="sm2" id="rp" title="Nghe lại câu này (R)">🔊</button><button class="sm2" id="rc" title="Ghi âm giọng bạn">🎤</button><button class="sm2" id="mp" title="Nghe lại giọng bạn" hidden>▶︎</button><span class="sp">${[.5, .75, 1].map(spd).join("")}<button id="lp" class="${OPT.loop ? "on" : ""}" title="Lặp lại câu hiện tại (L)">⟳ Lặp câu</button><button id="ct" class="${OPT.cont ? "on" : ""}" title="Đọc liền một mạch đến hết đoạn, không dừng chờ bạn nói theo (C)">▶▶ Đọc liền</button></span></div>
<div class="shopt"><span class="tg2">${tgl("j", "Chữ Hán")}${tgl("r", "Pinyin")}${tgl("v", "Nghĩa")}${tgl("w", "Từ")}</span>${dlg ? `<span class="tg2">${[0, "A", "B"].map(r => `<button data-role="${r}" class="${(OPT.role || 0) == r ? "on" : ""}">${r == 0 ? "Nghe cả hai vai" : "Tôi nói vai " + r}</button>`).join("")}</span><select class="pill" id="vbs" title="Giọng vai B"><option value="auto">Giọng B: tự chọn (hạ giọng)</option>${voices.map(v => `<option value="${esc(v.name)}">${v.name}</option>`).join("")}</select>` : ""}</div>
<div class="shhint">Space: tự động nghe/nói · ←/→: đổi câu · R: nghe lại · L: lặp · C: đọc liền · ↓: ★ ghi nhớ${qa ? " · V: xem đáp án" : ""}</div></div></div>
<div class="shr2"><h4>${mm[2]} <span>${N} câu</span></h4>${para ? `<div class="pvt"><button data-pv="0">Từng câu</button><button data-pv="1">Cả đoạn</button></div>` : ""}<div id="shli"></div></div></div>`;

    // Hiện từng từ: giữ nguyên dấu câu, rê chuột vào từ để xem pinyin
    const tokenHtml = text => text.split(PSPLIT).map(p => { if (!p) return ""; if (PSPLIT.test(p) && !/[\u4e00-\u9fff]/.test(p)) return p.replace(/\s+/g, ""); return segment(p).map(c => `<span class="tk"${c.r ? ` data-r="${esc(c.r)}"` : ""} data-x="${esc(c.t)}">${c.t}</span>`).join(""); }).join("");
    const ansBlock = a => `<div class="shturn" style="color:var(--tx)"><b style="font-size:22px">${a.k}</b> <button class="ib" id="ansp" title="Nghe đáp án">🔊</button><div class="kr">${a.r}</div><div>${a.v}</div></div>`;

    function paint() {
      if (dead || !document.getElementById("shmeta")) return;
      const it = cur();
      $("#shmeta").innerHTML = `<span>▤ câu ${idx + 1}/${N}</span>${dlg ? `<span class="spk ${it.sp}">${it.sp}</span>` : ""}${qa ? `<span class="spk A">Hỏi</span>` : ""}`;
      $("#shj").innerHTML = OPT.j ? tokenHtml(it.k) : '<span class="m" style="font-size:20px">Nghe rồi nói theo…</span>';
      $("#shr").textContent = OPT.r ? it.r : "";
      $("#shv").textContent = OPT.v ? it.v : "";
      $("#sha").innerHTML = qa ? (reveal ? ansBlock(it.ans) : `<div class="krow" style="justify-content:flex-start"><button class="pill alt" id="rv">👁 Xem đáp án (V)</button></div>`) : "";
      const ap = $("#ansp"); if (ap) ap.onclick = () => { stopAuto(); stopAll(); speak(it.ans); };
      const rv = $("#rv"); if (rv) rv.onclick = () => { stopAuto(); reveal = true; paint(); };
      document.querySelectorAll("#shj .tk").forEach(k => k.onclick = () => {
        document.querySelectorAll("#shj .tk.on").forEach(x => x.classList.remove("on")); k.classList.add("on");
        const wt = k.dataset.x; if (!wt || (recording && rec)) return; stopAuto(); stopAll(); say(wt, OPT.sp * .85);
      });
      // Bảng phân tích từng từ
      const wl = [], seen = new Set();
      segment(it.k).forEach(c => { if (seen.has(c.t)) return; seen.add(c.t); wl.push({ t: c.t, r: c.r, m: c.v, g: wordHanViet(c.t), id: c.id || "x" + c.t }); });
      $("#shwd").innerHTML = OPT.w && wl.length ? `<div class="wd-h">Phân tích từ <span>${wl.length} từ · bấm chữ để nghe, bấm ★ để học</span></div><div class="wd-l">${wl.map((c, k) => `<div class="wd-c${c.m ? "" : " wd-nm"}${star.has(c.id) ? " wd-st" : ""}"><button class="wd-s" data-w="${k}" title="Thêm vào Ghi nhớ">★</button><button class="wd-j" data-wp="${k}">${c.t}</button><div class="wd-r">${c.r || ""}</div><div class="wd-m">${c.m || "Chưa có nghĩa"}</div>${c.g ? `<div class="wd-g">Hán Việt: ${c.g}</div>` : ""}</div>`).join("")}</div>` : "";
      document.querySelectorAll("#shwd [data-wp]").forEach(b => b.onclick = () => { stopAuto(); stopAll(); say(wl[+b.dataset.wp].t, OPT.sp * .85); paint(); });
      document.querySelectorAll("#shwd [data-w]").forEach(b => b.onclick = () => {
        const c = wl[+b.dataset.w];
        if (star.has(c.id)) { star.delete(c.id); toast("Đã bỏ khỏi Ghi nhớ"); }
        else {
          if (!ITEMS[c.id]) { const o = { id: c.id, k: c.t, r: c.r || "", v: c.m || "(chưa có nghĩa)", s: c.t, t: "Từ vựng", hsk: "extra", topic: "" }; ITEMS[c.id] = o; XW[c.id] = o; K.SV("zz_xw", XW); }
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
    document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { POS.u[mode] = +b.dataset.t; render(); });
    const drawList = () => {
      const bx = $("#shli"), pv = para && OPT.pv; bx.className = pv ? "para" : "";
      bx.innerHTML = pv
        ? `<p class="pj">${set.map((x, k) => `<span class="psn" data-k="${k}">${x.k}</span>`).join("")}</p>${OPT.v ? `<p class="pm">${set.map((x, k) => `<span class="slv" data-k="${k}">${x.v}</span>`).join(" ")}</p>` : ""}`
        : set.map((x, k) => `<div class="sl" data-k="${k}"><span class="pl">▶</span><div><b>${dlg ? x.sp + "：" : ""}${x.k}</b><small>${x.v}</small></div></div>`).join("");
      bx.querySelectorAll(".sl,.psn,.slv").forEach(r => r.onclick = () => { if (auto && +r.dataset.k == idx) { toggleAuto(); return; } pickIdx(+r.dataset.k, 1); });
      paint();
    };
    drawList();
    document.querySelectorAll("[data-pv]").forEach(b => b.onclick = () => { OPT.pv = +b.dataset.pv; sv(); drawList(); });
    $("#au").onclick = toggleAuto; $("#pv").onclick = () => go(-1); $("#nx").onclick = () => go(1); $("#rp").onclick = replay; $("#rc").onclick = toggleRec; $("#shst").onclick = tgStar;
    $("#mp").onclick = () => { stopAuto(); stopAll(); const u = mine[idx]; if (u) new Audio(u).play(); };
    $("#shrg").oninput = e => pickIdx(+e.target.value, 0); $("#shrg").onchange = () => { if (!myTurn()) play(); };
    document.querySelectorAll("[data-tg]").forEach(b => b.onclick = () => { OPT[b.dataset.tg] = OPT[b.dataset.tg] ? 0 : 1; sv(); paint(); if (b.dataset.tg == "v" && para && OPT.pv) drawList(); });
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
      else if ((e.key === "v" || e.key === "V") && qa) { stopAuto(); reveal = true; paint(); }
    });
    paint();
  }

  function open() {
    K.page(6, "");
    render();
  }
  return open;
}
