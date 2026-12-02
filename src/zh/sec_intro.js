// Mục Làm quen (Pinyin): 5 chặng: bảng âm, nhớ bằng thẻ, luyện phản xạ gõ pinyin, phát âm cơ bản, luyện nghe.
import { PY } from "./data.js";
import { PL } from "./items.js";
import { shuf } from "../ko/quiz.js";

export default function makeIntro(K) {
  const { $, say, bind } = K;
  const prog = K.LS("zz_ip", {});
  const mark = k => { prog[k] = 1; K.SV("zz_ip", prog); };
  const back = `<div class="krow" style="justify-content:flex-start"><button class="pill alt" id="kb0">← Làm quen</button></div>`;
  const hook = () => { const b = $("#kb0"); if (b) b.onclick = open; };
  const esc = s => String(s).replace(/"/g, "&quot;");

  // Đường cong cao độ của thanh điệu (thang 1–5 của Triệu Nguyên Nhiệm)
  const toneSvg = shape => {
    const d = shape.replace(/\D/g, "").split("").map(Number);
    if (!d.length) return `<svg viewBox="0 0 60 40" width="60" height="40"><circle cx="30" cy="30" r="3" fill="currentColor" opacity=".5"/></svg>`;
    const pts = d.length === 1 ? [[10, 40 - d[0] * 6], [50, 40 - d[0] * 6]] : d.map((v, i) => [10 + i * 40 / (d.length - 1), 40 - v * 6.4]);
    return `<svg viewBox="0 0 60 44" width="60" height="44"><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#4dd0e1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };

  function open() {
    const rows = [["01", "Bảng âm", "Thanh mẫu, vận mẫu và 4 thanh điệu: chạm để nghe, so với âm tiếng Việt.", "#4dd0e1", "表"], ["02", "Nhớ bằng thẻ", "Mỗi thẻ là một thanh mẫu hoặc vận mẫu kèm cách đọc so với tiếng Việt.", "#ff7eb6", "卡"], ["03", "Luyện phản xạ", "Nhìn chữ mẫu, gõ pinyin của nó. Gõ đúng tự sang chữ kế.", "#fbbf24", "速"], ["04", "Phát âm cơ bản", "Biến điệu thanh 3, 不 và 一, phân biệt z c s, zh ch sh, j q x, ü, âm tiết 儿 và các cặp dễ nhầm.", "#818cf8", "音"], ["05", "Luyện nghe", "Nghe âm thanh rồi chọn đúng cách đọc: cặp dễ nhầm và 4 thanh điệu.", "#34d399", "听"]];
    K.page(0, `<p class="sub">Pinyin gồm 21 thanh mẫu, 36 vận mẫu và 4 thanh điệu cộng khinh thanh. Đi lần lượt qua 5 chặng này, từ nhận mặt âm đến nghe và nói đúng.</p>` + rows.map((r, i) => `<div class="row" data-st="${i + 1}"><span class="n">${r[0]}</span><span class="ic" style="color:${r[3]}">${r[4]}</span><div><h3>${r[1]}${prog[["tbl", "cards", "type", "pron", "listen"][i]] ? " ✓" : ""}</h3><p>${r[2]}</p></div></div>`).join("") + `<div style="border-top:1px solid var(--ln)"></div>`);
    document.querySelectorAll("[data-st]").forEach(r => r.onclick = () => [st1, st2, st3, st4, st5][+r.dataset.st - 1]());
  }

  // ----- 1. Bảng âm -----
  let tab = 0;
  function st1() {
    K.page(0, `${back}${K.chips([[0, "Thanh mẫu"], [1, "Vận mẫu"], [2, "Thanh điệu"]], tab, "data-tb")}<div id="tb"></div>`); hook();
    const draw = () => {
      let h = "";
      if (tab < 2) {
        h = `<p class="sub">${tab === 0 ? "21 thanh mẫu (phụ âm đầu) chia theo vị trí phát âm." : "36 vận mẫu (phần vần) gồm vận đơn, vận kép, vận ba và vận mũi."} Chạm vào ô để nghe chữ mẫu.</p>` + (tab === 0 ? PY.init : PY.fin).map(g => `<h2 class="kh">${g.title}</h2><p class="kdesc">${g.note}</p><div class="kch">${g.rows.map(r => `<button class="kbox" data-p="${r[1]}" data-tip="${esc(r[4])}"><b>${r[0]}</b><small>${r[1]} ${r[2]} · ${r[3]}</small></button>`).join("")}</div>`).join("") + `<div class="kdet" id="tip">Chạm vào một ô để xem cách đọc so với tiếng Việt ✨</div>`;
      } else {
        h = `<p class="sub">Tiếng Trung phổ thông có 4 thanh và khinh thanh. Cùng một âm tiết, đổi thanh là đổi nghĩa: mā (mẹ), má (gai), mǎ (ngựa), mà (mắng).</p>` + PY.tones.map(t => `<div class="kcard"><div class="kt"><div class="kk">${t.mark} <span class="khj">${t.name}</span></div><div class="kr">${t.vn}</div><div class="kex">${t.ex.map(e => `<button class="kmini" data-p="${e.hz}">🔊</button>${e.hz} ${e.py} <small class="kmu">${e.vi}</small>`).join("<br>")}</div></div><div style="text-align:center;min-width:64px">${toneSvg(t.shape)}<small class="kmu">${t.shape.replace(/\D/g, "") || "nhẹ"}</small></div></div>`).join("");
      }
      $("#tb").innerHTML = h; bind($("#tb"));
      document.querySelectorAll("[data-tip]").forEach(b => b.addEventListener("click", () => { $("#tip").innerHTML = `<div class="kbig">${b.querySelector("b").textContent}</div><div>${b.dataset.tip}</div>`; }));
    };
    document.querySelectorAll("[data-tb]").forEach(b => b.onclick = () => { tab = +b.dataset.tb; document.querySelectorAll("[data-tb]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    mark("tbl"); draw();
  }

  // ----- 2. Nhớ bằng thẻ -----
  function st2() { mark("cards"); K.flash({ src: "l", top: "-1" }); K.setBack(open); }

  // ----- 3. Luyện phản xạ -----
  let scope = "all";
  function st3() {
    K.page(0, `${back}<p class="sub">Nhìn chữ mẫu, gõ pinyin của nó (không cần dấu thanh). Gõ đúng tự sang chữ kế.</p>${K.chips([["Thanh mẫu", "Thanh mẫu"], ["Vận mẫu", "Vận mẫu"], ["all", "Cả hai"]], scope, "data-sc")}<div class="krow"><button class="pill" id="go3">✍ Bắt đầu</button></div>`); hook();
    document.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => { scope = b.dataset.sc; st3(); });
    $("#go3").onclick = () => run();
    function run() { mark("type"); const items = shuf(PL.filter(x => scope === "all" || x.kind === scope)).slice(0, 25); K.runTyping({ sec: 0, title: "Gõ pinyin", items, again: run, back: st3, backLabel: "Luyện phản xạ" }); }
  }

  // ----- 4. Phát âm cơ bản -----
  let pk = PY.pron[0].key;
  function st4() {
    K.page(0, `${back}<p class="sub">Những quy tắc phát âm hay gặp nhất. Chọn một chủ đề, chạm 🔊 để nghe từng ví dụ.</p>${K.chips(PY.pron.map(p => [p.key, p.title]), pk, "data-pk")}<div id="pb"></div><h2 class="kh">Cặp âm dễ nhầm</h2><p class="sub">Nghe thử từng cặp để tập phân biệt. Chạm vào chữ để nghe.</p><div id="pp"></div>`); hook();
    const draw = () => {
      const p = PY.pron.find(x => x.key === pk);
      $("#pb").innerHTML = `<h2 class="kh">${p.title}</h2>${p.intro.map(t => `<p class="kdesc">${t}</p>`).join("")}${p.rules.length ? `<div class="kch">${p.rules.map(r => `<span class="chip on">${r}</span>`).join("")}</div>` : ""}<div class="kwrap"><table class="ktb">${p.examples.map(e => `<tr><td><button class="kmini" data-p="${e[0]}">🔊</button><b>${e[0]}</b></td><td class="kmu">${e[1]}</td><td>${e[2]}</td><td class="kmu">${e[3] || ""}</td></tr>`).join("")}</table></div>`;
      bind($("#pb"));
    };
    $("#pp").innerHTML = `<div class="kwrap"><table class="ktb">${PY.pairs.map(p => `<tr><td class="kmu">${p[6]}</td><td><button class="kmini" data-p="${p[0]}">🔊</button><b>${p[0]}</b> ${p[1]} <small class="kmu">${p[2]}</small></td><td><button class="kmini" data-p="${p[3]}">🔊</button><b>${p[3]}</b> ${p[4]} <small class="kmu">${p[5]}</small></td></tr>`).join("")}</table></div>`;
    bind($("#pp"));
    document.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => { pk = b.dataset.pk; document.querySelectorAll("[data-pk]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    mark("pron"); draw();
  }

  // ----- 5. Luyện nghe -----
  function st5() {
    const run = () => {
      const pairQs = shuf(PY.pairs).slice(0, 10).map(p => { const first = Math.random() < .5, hz = first ? p[0] : p[3], py = first ? p[1] : p[4], o = shuf([p[1], p[4]]); return { q: "🔊 Bạn vừa nghe âm nào?", sub: `Cặp ${p[6]}`, o, a: o.indexOf(py), say: hz, auto: true, expl: `${p[0]} ${p[1]} (${p[2]}) – ${p[3]} ${p[4]} (${p[5]})` }; });
      const tc = ["妈", "麻", "马", "骂"], names = ["Thanh 1 (mā)", "Thanh 2 (má)", "Thanh 3 (mǎ)", "Thanh 4 (mà)"];
      const toneQs = Array.from({ length: 6 }, () => { const n = Math.floor(Math.random() * 4); return { q: "🔊 Đây là thanh mấy?", sub: "Nghe thanh điệu", o: names, a: n, say: tc[n], auto: true, expl: "mā – má – mǎ – mà" }; });
      K.runQuiz({ sec: 0, title: "Luyện nghe", qs: shuf([...pairQs, ...toneQs]), key: "listen", again: run, back: open, backLabel: "Làm quen" });
      mark("listen");
    };
    run();
  }
  return open;
}
