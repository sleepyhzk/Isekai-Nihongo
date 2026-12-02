// Mục Phụ lục: đọc số, lượng từ, giờ giấc và ngày tháng, trợ từ và liên từ.
import { APPX, numberToChinese, yearToChinese, timeToChinese, periodOfDay } from "./data.js";
import { shuf } from "../ko/quiz.js";

export default function makeApp(K) {
  const { $ } = K;
  let at = 0;
  const esc = s => String(s).replace(/"/g, "&quot;");
  const box = a => `<div class="kch">${a.map(x => `<button class="kbox" data-p="${esc(x[0])}"><b>${x[0]}</b><small>${x[1]} · ${x[2]}</small></button>`).join("")}</div>`;
  const HSK_NUMS = [["零", "líng", "0"], ["一", "yī", "1"], ["二", "èr", "2"], ["三", "sān", "3"], ["四", "sì", "4"], ["五", "wǔ", "5"], ["六", "liù", "6"], ["七", "qī", "7"], ["八", "bā", "8"], ["九", "jiǔ", "9"], ["十", "shí", "10"], ["百", "bǎi", "100"], ["千", "qiān", "1.000"], ["万", "wàn", "10.000"], ["亿", "yì", "100.000.000"], ["两", "liǎng", "2 (trước lượng từ)"]];

  const tabNum = () => `<p class="sub">Số tiếng Trung đọc theo từng nhóm 4 chữ số (万, 亿). Số 2 trước lượng từ đọc là 两. Gõ một số để xem cách đọc.</p><div class="krow"><input class="kin" id="nin" inputmode="numeric" placeholder="Ví dụ 3500" style="max-width:220px"><button class="pill alt" id="nrd">🎲 Số ngẫu nhiên</button><button class="pill alt" id="nqz">📝 Luyện nghe số</button></div><div class="kdet" id="nout">Nhập số ở trên ✨</div><h2 class="kh">Chữ số và đơn vị</h2>${box(HSK_NUMS)}<h2 class="kh">Quy tắc</h2><div class="kdesc"><p>Số 10–19 đọc 十, 十一…, không đọc 一十. Số có số 0 ở giữa đọc 零: 105 = 一百零五. Hàng chục nghìn đọc 万: 12.000 = 一万二千.</p><p>Số 2: đọc 二 khi đếm hoặc ở cuối số, đọc 两 trước lượng từ và trước 百 千 万 亿 (两个人, 两百, 两千).</p><p>Năm đọc từng chữ số: 2026 = 二〇二六年.</p></div>`;
  const tabMw = () => `<p class="sub">Lượng từ đứng giữa số và danh từ: số + lượng từ + danh từ (三本书). Chạm vào ví dụ để nghe.</p>` + APPX.mw.map(m => `<div class="kcard"><div class="kt"><div class="kk">${m.mw} <small class="kmu">${m.py}</small></div><div class="kr">${m.note}</div><div class="kex">${m.ex.map(e => `<button class="kmini" data-p="${esc(e[0])}">🔊</button><b>${e[0]}</b> <span class="kmu">${e[1]}</span> <small>${e[2]}</small>`).join("<br>")}</div></div><button class="ib" data-p="${esc(m.mw)}">🔊</button></div>`).join("");
  const tabTime = () => `<p class="sub">Giờ dùng 点, phút dùng 分, 半 là rưỡi, 刻 là 15 phút. Ngày tháng đọc số + 月 / 号 (nói) hoặc 日 (viết).</p><h2 class="kh">Đọc giờ</h2><div class="krow"><select class="kin ksel" id="th">${Array.from({ length: 24 }, (_, i) => `<option value="${i}">${i} giờ</option>`).join("")}</select><select class="kin ksel" id="tm">${[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => `<option value="${m}">${m} phút</option>`).join("")}</select></div><div class="kdet" id="tout"></div><h2 class="kh">Đọc ngày tháng</h2><div class="krow"><select class="kin ksel" id="dy">${[2024, 2025, 2026, 2027].map(y => `<option value="${y}"${y === 2026 ? " selected" : ""}>năm ${y}</option>`).join("")}</select><select class="kin ksel" id="dm">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">tháng ${i + 1}</option>`).join("")}</select><select class="kin ksel" id="dd">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">ngày ${i + 1}</option>`).join("")}</select></div><div class="kdet" id="dout"></div><h2 class="kh">Các thứ trong tuần</h2>${box(APPX.week)}<h2 class="kh">Các tháng</h2>${box(APPX.month)}<h2 class="kh">Từ chỉ thời gian</h2>${box(APPX.time)}<h2 class="kh">Khoảng thời gian</h2>${box(APPX.dur)}`;
  const tabPart = () => `<p class="sub">Trợ từ và liên từ là “keo dính” của câu tiếng Trung. Chạm 🔊 để nghe ví dụ.</p>` + APPX.part.map(g => `<h2 class="kh">${g.title}</h2>` + g.rows.map(r => `<div class="kcard"><div class="kt"><div class="kk">${r[0]} <small class="kmu">${r[1]}</small></div><div class="kr">${r[2]}</div><div class="kex"><b>${r[3]}</b> <span class="kmu">${r[4]}</span> <small>${r[5]}</small></div></div><button class="ib" data-p="${esc(r[3])}">🔊</button></div>`).join("")).join("");

  function numQuiz() {
    const ns = [() => 1 + Math.floor(Math.random() * 99), () => 100 + Math.floor(Math.random() * 900), () => 1000 + Math.floor(Math.random() * 9000), () => 10000 + Math.floor(Math.random() * 90000)];
    const qs = Array.from({ length: 10 }, (_, i) => {
      const n = ns[Math.min(3, Math.floor(i / 3))](), r = numberToChinese(n), fmt = x => x.toLocaleString("vi-VN"), wr = new Set([n]);
      while (wr.size < 4) { const d = n + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * Math.max(2, n / 5))); if (d > 0) wr.add(d); }
      const o = shuf([...wr]);
      return { q: "🔊 Đây là số mấy?", sub: "Nghe và chọn số", o: o.map(fmt), a: o.indexOf(n), say: r.h, auto: true, expl: `${r.h} (${r.p}) = ${fmt(n)}.` };
    });
    K.runQuiz({ sec: 8, title: "Luyện nghe số", qs, again: numQuiz, back: open, backLabel: "Phụ lục" });
  }
  function draw() {
    $("#ab").innerHTML = [tabNum, tabMw, tabTime, tabPart][at]();
    if (at === 0) {
      const out = () => {
        const n = parseInt(($("#nin").value || "").replace(/\D/g, ""), 10);
        if (isNaN(n)) { $("#nout").innerHTML = "Nhập số ở trên ✨"; return; }
        const r = numberToChinese(n); if (!r) { $("#nout").innerHTML = "Số quá lớn, hãy thử nhỏ hơn 1 nghìn tỷ."; return; }
        $("#nout").innerHTML = `<div class="kbig" style="font-size:34px">${r.h}</div><div class="kr">${r.p}</div><div>${n.toLocaleString("vi-VN")}</div><div class="krow"><button class="ib" data-p="${r.h}">🔊</button></div>`; K.bind($("#nout"));
      };
      $("#nin").oninput = out; $("#nrd").onclick = () => { $("#nin").value = [1 + Math.floor(Math.random() * 99), 100 + Math.floor(Math.random() * 900), 1000 + Math.floor(Math.random() * 99000)][Math.floor(Math.random() * 3)]; out(); K.say(numberToChinese(+$("#nin").value).h); }; $("#nqz").onclick = numQuiz;
    } else if (at === 2) {
      const tt = () => { const h = +$("#th").value, m = +$("#tm").value, t = timeToChinese(h, m), p = periodOfDay(h); $("#tout").innerHTML = `<div class="kbig" style="font-size:34px">${p.h}${t.h}</div><div class="kr">${p.p} ${t.p}</div><div>${h}:${String(m).padStart(2, "0")}${m === 30 ? " · cũng nói là rưỡi" : m === 15 || m === 45 ? " · 刻 = 15 phút" : ""}</div><div class="krow"><button class="ib" data-p="${p.h}${t.h}">🔊</button></div>`; K.bind($("#tout")); };
      const dt = () => { const y = +$("#dy").value, m = +$("#dm").value, d = +$("#dd").value, yy = yearToChinese(y), mm = numberToChinese(m), dd = numberToChinese(d); $("#dout").innerHTML = `<div class="kbig" style="font-size:30px">${yy.h}年${mm.h}月${dd.h}号</div><div class="kr">${yy.p} nián ${mm.p} yuè ${dd.p} hào</div><div>Ngày ${d} tháng ${m} năm ${y} · viết trang trọng dùng 日 thay cho 号</div><div class="krow"><button class="ib" data-p="${yy.h}年${mm.h}月${dd.h}号">🔊</button></div>`; K.bind($("#dout")); };
      ["th", "tm"].forEach(i => $("#" + i).onchange = tt); ["dy", "dm", "dd"].forEach(i => $("#" + i).onchange = dt); tt(); dt();
    }
    K.bind($("#ab"));
  }
  const open = () => {
    K.page(8, `${K.chips([[0, "Số đếm"], [1, "Lượng từ"], [2, "Giờ & ngày tháng"], [3, "Trợ từ & liên từ"]], at, "data-at")}<div id="ab"></div>`);
    document.querySelectorAll("[data-at]").forEach(b => b.onclick = () => { at = +b.dataset.at; document.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    draw();
  };
  return open;
}
