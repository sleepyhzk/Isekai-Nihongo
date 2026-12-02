// Mục Phụ lục: chia động từ, đọc số và đơn vị đếm, giờ giấc và ngày tháng.
import { NUM1, NUM2, DAYS, MONTHS } from './data.js';
import { conj, VERBS, sino, native, nativeBefore, hourRead, COUNT, FORMS } from './conj.js';

const IRR = { "": "", b: "bất quy tắc ㅂ", d: "bất quy tắc ㄷ", s: "bất quy tắc ㅅ", reu: "bất quy tắc 르", n: "danh từ + 하다" };
const TIMEW = [["어제","eoje","Hôm qua"],["그저께","geujeokke","Hôm kia"],["오늘","oneul","Hôm nay"],["내일","naeil","Ngày mai"],["모레","more","Ngày kia"],["지난주","jinanju","Tuần trước"],["이번 주","ibeon ju","Tuần này"],["다음 주","daeum ju","Tuần sau"],["지난달","jinandal","Tháng trước"],["이번 달","ibeon dal","Tháng này"],["다음 달","daeum dal","Tháng sau"],["작년","jangnyeon","Năm ngoái"],["올해","olhae","Năm nay"],["내년","naenyeon","Năm sau"],["오전","ojeon","Buổi sáng (AM)"],["오후","ohu","Buổi chiều (PM)"],["밤","bam","Đêm"]];
const DUR = [["한 시간","han sigan","1 tiếng"],["두 시간","du sigan","2 tiếng"],["삼십 분","samsip bun","30 phút"],["일주일","iljuil","1 tuần"],["한 달","han dal","1 tháng"],["일 년","il nyeon","1 năm"]];

export default function makeApp(K) {
  const { $ } = K;
  let at = 0, sel = null, vq = "";
  const box = a => `<div class="kch">${a.map(x => `<button class="kbox ${x[3] ? "sp" : ""}" data-p="${x[0]}"><b>${x[0]}</b><small>${x[1]}${x[2] ? " · " + x[2] : ""}</small></button>`).join("")}</div>`;

  function conjTable(w) {
    const rows = conj(w.k, w.kind, w.irr);
    return `<div class="kdet"><div class="kbig" style="font-size:38px">${w.k}</div><div><b>${w.r}</b> · ${w.v} · ${w.kind === "V" ? "Động từ" : "Tính từ"}${w.irr ? " · " + IRR[w.irr] : ""}</div></div>` + rows.map(f => `<div class="kcard"><div class="kt"><div class="kk">${f.form}</div><div class="kr">${f.label}</div></div><button class="ib" data-p="${f.form}">🔊</button></div>`).join("");
  }
  const tabConj = () => `<p class="sub">Chọn một từ hoặc tự nhập dạng từ điển (kết thúc bằng 다) để chia ra ${FORMS.length} dạng thường dùng. Tính từ không có dạng 못, -고 싶어요, -(으)세요, -아/어 주세요, -(으)ㄹ게요.</p><input class="kin" id="cvq" placeholder="Tìm: 먹다, meokda, ăn…" value="${vq}"><div class="kch" id="cvl"></div><div id="cvr"></div><h2 class="kh">Tự nhập từ</h2><div class="krow"><input class="kin" id="cci" placeholder="Dạng từ điển, ví dụ 걷다" style="max-width:220px"><select class="kin ksel" id="ccs"><option value="V">Động từ</option><option value="A">Tính từ</option></select><select class="kin ksel" id="cci2"><option value="">Thường</option><option value="b">ㅂ bất quy tắc</option><option value="d">ㄷ bất quy tắc</option><option value="s">ㅅ bất quy tắc</option><option value="reu">르 bất quy tắc</option><option value="n">Danh từ + 하다</option></select><button class="pill alt" id="ccb">Chia</button></div><h2 class="kh">Quy tắc chính</h2><div class="kdesc"><p>Gốc động từ = bỏ 다. Gốc kết thúc ㅏ/ㅗ thì thêm 아요, còn lại thêm 어요; 하다 thành 해요.</p><p>ㅂ bất quy tắc: 맵다 → 매워요, 돕다 → 도와요. ㄷ: 듣다 → 들어요. ㅅ: 짓다 → 지어요. 르: 모르다 → 몰라요.</p><p>Gốc kết thúc ㅡ rút gọn: 쓰다 → 써요, 바쁘다 → 바빠요. Gốc kết thúc ㄹ bỏ ㄹ trước ㅂ, ㅅ: 살다 → 삽니다, 사세요.</p></div>`;
  const tabNum = () => `<p class="sub">Số Hán-Hàn đọc được mọi số; số thuần Hàn chỉ dùng từ 1 đến 99. Gõ một số để xem cách đọc.</p><div class="krow"><input class="kin" id="nin" inputmode="numeric" placeholder="Ví dụ 3500" style="max-width:200px"><select class="kin ksel" id="nct">${COUNT.map(c => `<option value="${c[0]}">${c[0]} (${c[2]})</option>`).join("")}</select></div><div class="kdet" id="nout">Nhập số ở trên ✨</div><h2 class="kh">Số thuần Hàn</h2>${box(NUM1)}<h2 class="kh">Số Hán-Hàn</h2>${box(NUM2)}<h2 class="kh">Đơn vị đếm</h2><p class="sub">Đơn vị dùng số thuần Hàn: ${COUNT.filter(c => c[3] === "n").map(c => c[0]).join(", ")}. Đơn vị dùng số Hán-Hàn: ${COUNT.filter(c => c[3] === "s").map(c => c[0]).join(", ")}.</p>` + COUNT.map(c => { const f = c[3] === "n" ? [1, 2, 3, 4, 5].map(n => nativeBefore(n) + " " + c[0]) : [1, 2, 3, 4, 5].map(n => sino(n) + " " + c[0]); return `<div class="kcard"><div class="kt"><div class="kk">${c[0]} <small class="kmu">${c[1]} · ${c[2]}</small></div><div class="kex">${f.join(" · ")}<br><small class="kmu">Hỏi: 몇 ${c[0]}?</small></div></div><button class="ib" data-p="${f[1]}">🔊</button></div>`; }).join("");
  const tabTime = () => `<p class="sub">Giờ dùng số thuần Hàn + 시, phút dùng số Hán-Hàn + 분. Ngày tháng dùng số Hán-Hàn.</p><h2 class="kh">Đọc giờ</h2><div class="krow"><select class="kin ksel" id="th">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1} giờ</option>`).join("")}</select><select class="kin ksel" id="tm">${[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => `<option value="${m}">${m} phút</option>`).join("")}</select></div><div class="kdet" id="tout"></div><h2 class="kh">Đọc ngày tháng</h2><div class="krow"><select class="kin ksel" id="dm">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">tháng ${i + 1}</option>`).join("")}</select><select class="kin ksel" id="dd">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">ngày ${i + 1}</option>`).join("")}</select></div><div class="kdet" id="dout"></div><h2 class="kh">Các thứ trong tuần</h2>${box(DAYS)}<h2 class="kh">Các tháng</h2><p class="sub">Ô màu hồng là trường hợp đặc biệt: tháng 6 là 유월 (không phải 육월), tháng 10 là 시월 (không phải 십월).</p>${box(MONTHS)}<h2 class="kh">Từ chỉ thời gian</h2>${box(TIMEW)}<h2 class="kh">Khoảng thời gian</h2>${box(DUR)}`;

  const month = m => m === 6 ? "유월" : m === 10 ? "시월" : sino(m) + "월";
  function draw() {
    $("#ab").innerHTML = [tabConj, tabNum, tabTime][at]();
    if (at === 0) {
      const list = () => { const q = vq.toLowerCase(); const f = VERBS.filter(w => !q || (w.k + w.r + w.v).toLowerCase().includes(q)).slice(0, 200); $("#cvl").innerHTML = f.map(w => `<button class="chip ${sel === w ? "on" : ""}" data-vi="${VERBS.indexOf(w)}">${w.k} · ${w.v}</button>`).join(""); document.querySelectorAll("[data-vi]").forEach(b => b.onclick = () => { sel = VERBS[+b.dataset.vi]; $("#cvr").innerHTML = conjTable(sel); K.bind($("#cvr")); list(); }); };
      $("#cvq").oninput = e => { vq = e.target.value; list(); };
      $("#ccb").onclick = () => { const d = $("#cci").value.trim(); if (!/[가-힣]다$/.test(d) || d.length < 2) { K.toast("Hãy nhập dạng từ điển, kết thúc bằng 다"); return; } sel = { k: d, r: "tự nhập", v: "từ bạn nhập", kind: $("#ccs").value, irr: $("#cci2").value }; $("#cvr").innerHTML = conjTable(sel); K.bind($("#cvr")); };
      list(); if (sel) { $("#cvr").innerHTML = conjTable(sel); K.bind($("#cvr")); }
    } else if (at === 1) {
      const out = () => { const n = parseInt(($("#nin").value || "").replace(/\D/g, ""), 10), c = COUNT.find(x => x[0] === $("#nct").value) || COUNT[0]; if (isNaN(n)) { $("#nout").innerHTML = "Nhập số ở trên ✨"; return; } if (n > 999999999999) { $("#nout").innerHTML = "Số quá lớn, hãy thử nhỏ hơn 1 nghìn tỷ."; return; } const s = sino(n), nat = n >= 1 && n <= 99 ? native(n) : "", nb = n >= 1 && n <= 99 ? nativeBefore(n) : ""; $("#nout").innerHTML = `<div class="kbig" style="font-size:34px">${s}</div><div>Số Hán-Hàn · ${n.toLocaleString("vi-VN")}</div>${nat ? `<div class="kk" style="margin-top:10px">${nat}</div><div>Số thuần Hàn · với đơn vị đếm: <b>${nb} ${c[0]}</b></div>` : `<div class="kmu" style="margin-top:8px">Số thuần Hàn chỉ dùng từ 1 đến 99.</div>`}${c[3] === "s" ? `<div style="margin-top:8px">${s} ${c[0]}</div>` : ""}<div class="krow"><button class="ib" data-p="${s}">🔊</button></div>`; K.bind($("#nout")); };
      $("#nin").oninput = out; $("#nct").onchange = out;
    } else {
      const tt = () => { const h = +$("#th").value, m = +$("#tm").value; $("#tout").innerHTML = `<div class="kbig" style="font-size:34px">${hourRead(h)}${m ? " " + (m === 30 ? "삼십 분" : sino(m) + " 분") : ""}</div><div>${h}:${String(m).padStart(2, "0")}${m === 30 ? " · cũng nói là " + hourRead(h) + " 반" : ""}</div><div class="krow"><button class="ib" data-p="${hourRead(h)}${m ? " " + sino(m) + " 분" : ""}">🔊</button></div>`; K.bind($("#tout")); };
      const dt = () => { const m = +$("#dm").value, d = +$("#dd").value; $("#dout").innerHTML = `<div class="kbig" style="font-size:34px">${month(m)} ${sino(d)}일</div><div>Ngày ${d} tháng ${m}${m === 6 || m === 10 ? " · tháng này đọc đặc biệt" : ""}</div><div class="krow"><button class="ib" data-p="${month(m)} ${sino(d)}일">🔊</button></div>`; K.bind($("#dout")); };
      $("#th").onchange = tt; $("#tm").onchange = tt; $("#dm").onchange = dt; $("#dd").onchange = dt; tt(); dt();
    }
    K.bind($("#ab"));
  }
  const open = () => {
    K.page(8, `${K.chips([[0, "Chia động từ"], [1, "Số đếm"], [2, "Giờ & ngày tháng"]], at, "data-at")}<div id="ab"></div>`);
    document.querySelectorAll("[data-at]").forEach(b => b.onclick = () => { at = +b.dataset.at; document.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    draw();
  };
  return open;
}
