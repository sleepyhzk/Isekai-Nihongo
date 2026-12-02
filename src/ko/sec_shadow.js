// Mục Shadowing: hội thoại hai người (đóng vai A hoặc B) và đoạn văn một người, có ghi âm, bảng từng từ, đọc liền.
import { LESSONS } from './data.js';
import { glossHtml } from './gloss.js';

const SCN = ["🙋‍♀️ 🤝 🙋‍♂️", "🏫 🏦 🏥", "🎒 📱 ☂️", "🔢 📞 🎂", "🍚 📖 🎬", "🍜 🌶️ ☕", "📅 🗓️ 🎉", "⏰ 🌅 🌙", "🛒 🍎 💳", "📍 🏞️ 🏦"];

export default function makeShadow(K) {
  const { $, say, SL, PSL } = K;
  // auto: 0 tắt, 1 nghe rồi nói theo, 2 đọc liền
  const SH = { mode: "dlg", lesson: 1, i: 0, rate: 1, ro: true, vn: true, w: false, loop: false, auto: 0, role: "none", whole: false, recording: false, recUrl: "" };
  let rec = null, stream = null;
  const lines = () => (SH.mode === "dlg" ? SL : PSL).filter(x => x.lesson === SH.lesson);
  const live = () => K.live(6);
  const pitchOf = it => SH.mode === "dlg" ? (it.sp === "B" ? .85 : 1.12) : undefined;
  const mine = it => SH.mode === "dlg" && SH.role !== "none" && it.sp === SH.role;
  const stopAuto = () => { SH.auto = 0; K.clearAuto(); try { speechSynthesis.cancel(); } catch (e) {} };

  const advance = () => {
    if (!live() || !SH.auto) return;
    if (SH.loop && SH.auto === 1) { step(); return; }
    if (SH.i < lines().length - 1) { SH.i++; draw(); step(); } else { SH.auto = 0; draw(); }
  };
  function step() {
    if (!live() || !SH.auto) return;
    const it = lines()[SH.i];
    if (SH.auto === 1 && mine(it)) { K.setAuto(setTimeout(advance, Math.max(2500, it.k.length * 350 / SH.rate))); return; }
    say(it.k, SH.rate * .85, () => { if (!live() || !SH.auto) return; K.setAuto(setTimeout(advance, SH.auto === 2 ? 150 : Math.max(1800, it.k.length * 220 / SH.rate))); }, pitchOf(it));
  }
  const go = d => { K.clearAuto(); const n = lines().length; SH.i = (SH.i + d + n) % n; clearRec(); draw(); if (SH.auto) step(); };
  const clearRec = () => { if (SH.recUrl) { try { URL.revokeObjectURL(SH.recUrl); } catch (e) {} } SH.recUrl = ""; };
  async function toggleRec() {
    if (SH.recording) { try { rec.stop(); } catch (e) {} return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { K.toast("Trình duyệt này chưa hỗ trợ ghi âm"); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { clearRec(); SH.recUrl = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })); SH.recording = false; stream.getTracks().forEach(t => t.stop()); if (live()) draw(); };
      stopAuto(); rec.start(); SH.recording = true; draw();
    } catch (e) { K.toast("Không mở được micro. Hãy cho phép quyền micro cho trang này."); }
  }

  function draw() {
    const L = lines(), it = L[SH.i], lm = LESSONS[SH.lesson - 1];
    const badge = SH.mode === "dlg" ? `<span class="kbadge ${it.sp}">${it.sp}</span>` : "";
    const turn = SH.auto === 1 && mine(it) ? `<div class="kmu" style="margin-top:6px">🎤 Đến lượt bạn: hãy nói câu này</div>` : "";
    const whole = SH.whole ? `<div class="kdet kpara">${L.map((x, n) => `<span class="${n === SH.i ? "cur" : ""}">${SH.mode === "dlg" ? `<b>${x.sp}:</b> ` : ""}${x.k}</span>`).join(" ")}${SH.vn ? `<div class="kmu" style="margin-top:10px">${L.map(x => x.v).join(" ")}</div>` : ""}</div>` : "";
    $("#shw").innerHTML = `${K.chips([["dlg", "Hội thoại 2 người"], ["psg", "Đoạn văn 1 người"]], SH.mode, "data-sm")}${K.chips(LESSONS.map(l => [l.n, "Bài " + l.n]), SH.lesson, "data-sl")}${SH.mode === "dlg" ? K.chips([["none", "Nghe cả hai vai"], ["A", "Tôi nói vai A"], ["B", "Tôi nói vai B"]], SH.role, "data-sr") : ""}<div class="kscene">${SCN[SH.lesson - 1]}</div><div class="kdet ksh"><small class="kmu">Bài ${lm.n}: ${lm.t} · Câu ${SH.i + 1}/${L.length}${SH.auto ? " · " + (SH.auto === 2 ? "đang đọc liền" : "đang chạy") : ""}</small><div class="kbig2">${badge}${it.k}</div>${SH.ro ? `<div class="kr">${it.r}</div>` : ""}${SH.vn ? `<div class="kv2">${it.v}</div>` : ""}${turn}</div>${whole}<div class="krow"><button class="ib" id="shp" title="Câu trước">⏮</button><button class="pill alt" id="sha">${SH.auto === 1 ? "⏸ Dừng" : "▶ Nghe rồi nói theo"}</button><button class="pill alt" id="shc">${SH.auto === 2 ? "⏸ Dừng" : "▶▶ Đọc liền"}</button><button class="ib" id="shn" title="Câu sau">⏭</button></div><div class="krow"><button class="ib" id="shs" title="Nghe lại">🔊</button><button class="chip ${SH.loop ? "on" : ""}" id="shl2">⟳ Lặp câu</button>${[.5, .75, 1].map(r => `<button class="chip ${SH.rate == r ? "on" : ""}" data-r="${r}">${r}×</button>`).join("")}<button class="chip ${SH.ro ? "on" : ""}" id="sro">Phiên âm</button><button class="chip ${SH.vn ? "on" : ""}" id="svn">Nghĩa</button><button class="chip ${SH.w ? "on" : ""}" id="swd">Từng từ</button><button class="chip ${SH.whole ? "on" : ""}" id="swh">Cả ${SH.mode === "dlg" ? "hội thoại" : "đoạn"}</button>${K.sBtn(it.id)}</div><div class="krow"><button class="pill alt ${SH.recording ? "rec" : ""}" id="shr">${SH.recording ? "⏹ Dừng ghi" : "🎤 Ghi âm giọng bạn"}</button>${SH.recUrl ? `<audio controls src="${SH.recUrl}"></audio>` : ""}</div>${SH.w ? `<div class="kcard kgwrap">${glossHtml(it.k, it.r, K.idOf)}</div>` : ""}`;
    $("#shl").innerHTML = L.map((x, n) => `<button class="kli ${n === SH.i ? "on" : ""}" data-si="${n}">${SH.mode === "dlg" ? `<span class="kbadge ${x.sp}">${x.sp}</span>` : ""}<b>${x.k}</b> <small>${x.v}</small></button>`).join("");
    K.bind($("#shw"));
    const q = (s, f) => document.querySelectorAll(s).forEach(f);
    q("[data-sm]", b => b.onclick = () => { stopAuto(); SH.mode = b.dataset.sm; SH.i = 0; clearRec(); draw(); });
    q("[data-sl]", b => b.onclick = () => { stopAuto(); SH.lesson = +b.dataset.sl; SH.i = 0; clearRec(); draw(); });
    q("[data-sr]", b => b.onclick = () => { SH.role = b.dataset.sr; draw(); });
    q("[data-r]", b => b.onclick = () => { SH.rate = +b.dataset.r; draw(); });
    q("[data-si]", b => b.onclick = () => { K.clearAuto(); SH.i = +b.dataset.si; clearRec(); draw(); say(lines()[SH.i].k, SH.rate * .85, null, pitchOf(lines()[SH.i])); window.scrollTo(0, 0); });
    $("#shp").onclick = () => go(-1); $("#shn").onclick = () => go(1);
    $("#shs").onclick = () => say(it.k, SH.rate * .85, null, pitchOf(it));
    $("#shl2").onclick = () => { SH.loop = !SH.loop; draw(); }; $("#sro").onclick = () => { SH.ro = !SH.ro; draw(); }; $("#svn").onclick = () => { SH.vn = !SH.vn; draw(); };
    $("#swd").onclick = () => { SH.w = !SH.w; draw(); }; $("#swh").onclick = () => { SH.whole = !SH.whole; draw(); };
    $("#sha").onclick = () => { if (SH.auto === 1) { stopAuto(); } else { stopAuto(); SH.auto = 1; step(); } draw(); };
    $("#shc").onclick = () => { if (SH.auto === 2) { stopAuto(); } else { stopAuto(); SH.auto = 2; SH.i = 0; step(); } draw(); };
    $("#shr").onclick = toggleRec;
  }
  function open() {
    K.page(6, `<p class="sub">Nghe từng câu rồi nói theo ngay. Ở chế độ hội thoại, hãy chọn vai A hoặc B: app đọc vai còn lại và chờ bạn nói. Bật "Từng từ" để xem nghĩa và cách đọc từng từ trong câu.</p><div id="shw"></div><h2 class="kh">Tất cả câu</h2><div id="shl"></div>`);
    stopAuto(); SH.i = Math.min(SH.i, lines().length - 1); draw();
    K.setKb(e => { if (e.key === " ") { e.preventDefault(); $("#sha").click(); } else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "r" || e.key === "R") $("#shs").click(); else if (e.key === "l" || e.key === "L") $("#shl2").click(); else if (e.key === "c" || e.key === "C") $("#shc").click(); else if (e.key === "ArrowDown") { e.preventDefault(); const b = document.querySelector("#shw [data-s]"); if (b) b.click(); } });
  }
  return open;
}
