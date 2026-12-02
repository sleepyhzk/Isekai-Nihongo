// Mục Làm quen: 4 chặng: nhận mặt chữ, nhớ bằng hình ảnh, luyện gõ phản xạ, phát âm cơ bản.
import { CONS, VOW, CL, VL } from './data.js';
import { INIT, MED, RI, RM, TENSE, COMPOUND, TBL_C, TBL_V, MN, PR, mk, sylAnswers, norm } from './hangul.js';
import { shuf, mkChoice } from './quiz.js';

export default function makeIntro(K) {
  const { $, say, bind } = K;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let st1 = 0, hideR = false, kp = K.LS("kk_kp", {}), kp3 = K.LS("kk_kp3", {});
  const back = `<div class="krow" style="justify-content:flex-start"><button class="pill alt" id="kb0">← Làm quen</button></div>`;
  const hook = () => { const b = $("#kb0"); if (b) b.onclick = open; };

  // ----- Landing -----
  function open() {
    const rows = [["01", "Nhận mặt chữ", "Bảng chữ cơ bản, âm căng, nguyên âm ghép và bảng ghép âm tiết.", "#4dd0e1", "字"], ["02", "Nhớ bằng hình ảnh", "Mỗi chữ một hình và một câu liên tưởng để nhớ lâu.", "#ff7eb6", "象"], ["03", "Luyện gõ phản xạ", "Nhìn âm tiết, gõ phiên âm thật nhanh, đo thời gian và lỗi.", "#fbbf24", "速"], ["04", "Phát âm cơ bản", "Patchim, liên âm, âm căng, nguyên âm ghép, biến âm mũi, có luyện nghe.", "#818cf8", "音"]];
    K.page(0, `<p class="sub">Hangul chỉ có 14 phụ âm và 10 nguyên âm cơ bản. Đi lần lượt qua 4 chặng này, từ nhận mặt chữ đến nói đúng.</p>` + rows.map((r, i) => `<div class="row" data-st="${i + 1}"><span class="n">${r[0]}</span><span class="ic" style="color:${r[3]}">${r[4].length ? ["한", "상", "빠", "음"][i] : ""}</span><div><h3>${r[1]}</h3><p>${r[2]}</p></div></div>`).join(""));
    document.querySelectorAll("[data-st]").forEach(r => r.onclick = () => [null, stage1, stage2, stage3, stage4][+r.dataset.st]());
  }

  // ----- Chặng 1: nhận mặt chữ -----
  function stage1() {
    K.page(0, `${back}${K.chips([[0, "Chữ cơ bản"], [1, "Âm căng và nguyên âm ghép"], [2, "Bảng ghép âm tiết"]], st1, "data-s1")}<div class="krow" style="justify-content:flex-start"><button class="chip ${hideR ? "on" : ""}" id="hr">🙈 Ẩn phiên âm</button></div><div id="s1b"></div>`);
    hook();
    const L = (a, f) => a.map(c => `<button class="kc" data-sy="${f(c)}"><b>${c[0]}</b><small>${c[1]}</small></button>`).join("");
    let bi = 0, bv = 0;
    const draw = () => {
      let h = "";
      if (st1 === 0) h = `<h2 class="kh">Phụ âm 자음 (14)</h2><div class="kg">${L(CONS, c => c[2])}</div><h2 class="kh">Nguyên âm 모음 (10 + ㅐ ㅔ)</h2><div class="kg">${L(VOW, c => c[2])}</div><p class="sub">Chạm vào chữ để nghe âm tiết mẫu.</p>`;
      else if (st1 === 1) h = `<p class="sub">Âm căng (ㄲ ㄸ ㅃ ㅆ ㅉ) là phụ âm đôi, đọc siết cổ họng, không bật hơi. Nguyên âm ghép kết hợp từ hai nguyên âm đơn.</p><h2 class="kh">Âm căng 경음</h2><div class="kg">${L(TENSE, c => c[2])}</div><h2 class="kh">Nguyên âm ghép 이중모음</h2><div class="kg">${L(COMPOUND, c => c[2])}</div>`;
      else {
        const th = TBL_V.map(m => `<th>${MED[m]}</th>`).join("");
        const rows = TBL_C.map(c => `<tr><th>${INIT[c]}</th>${TBL_V.map(m => { const s = mk(c, m); return `<td><button class="kbox" data-sy="${s}"><b>${s}</b><small>${RI[c]}${RM[m]}</small></button></td>`; }).join("")}</tr>`).join("");
        h = `<p class="sub">Bảng này ghép mỗi phụ âm với mỗi nguyên âm cơ bản. Chạm vào ô để nghe.</p><div class="kwrap"><table class="kbt"><tr><th></th>${th}</tr>${rows}</table></div><h2 class="kh">Tự ghép</h2><div class="kch" id="bc">${CONS.map((c, i) => `<button class="chip ${i ? "" : "on"}" data-bc="${i}">${c[0]}</button>`).join("")}</div><div class="kch" id="bv">${VOW.map((c, i) => `<button class="chip ${i ? "" : "on"}" data-bv="${i}">${c[0]}</button>`).join("")}</div><div class="kdet" id="bd"></div>`;
      }
      $("#s1b").innerHTML = `<div class="${hideR ? "khide" : ""}">${h}</div>`;
      document.querySelectorAll("[data-sy]").forEach(b => b.onclick = () => say(b.dataset.sy, .7));
      if (st1 === 2) {
        const bd = () => { const s = mk(CL[bi], VL[bv]); $("#bd").innerHTML = `<div class="kbig">${s}</div><div>${CONS[bi][0]} + ${VOW[bv][0]} = <b>${s}</b> (${RI[CL[bi]]}${RM[VL[bv]]})</div>`; return s; };
        document.querySelectorAll("[data-bc]").forEach(b => b.onclick = () => { bi = +b.dataset.bc; document.querySelectorAll("[data-bc]").forEach(x => x.classList.toggle("on", x == b)); say(bd(), .7); });
        document.querySelectorAll("[data-bv]").forEach(b => b.onclick = () => { bv = +b.dataset.bv; document.querySelectorAll("[data-bv]").forEach(x => x.classList.toggle("on", x == b)); say(bd(), .7); });
        bd();
      }
    };
    document.querySelectorAll("[data-s1]").forEach(b => b.onclick = () => { st1 = +b.dataset.s1; document.querySelectorAll("[data-s1]").forEach(x => x.classList.toggle("on", x == b)); draw(); });
    $("#hr").onclick = () => { hideR = !hideR; $("#hr").classList.toggle("on", hideR); draw(); };
    draw();
  }

  // ----- Chặng 2: nhớ bằng hình ảnh -----
  const LETTERS = [...CONS.map(c => ({ c: c[0], snd: c[1], ex: c[2] })), ...VOW.map(c => ({ c: c[0], snd: c[1], ex: c[2] }))];
  function stage2(mode = "all") {
    let q = LETTERS.filter(l => mode === "all" || (mode === "c" ? CONS.some(c => c[0] === l.c) : VOW.some(c => c[0] === l.c)));
    q = shuf(q).sort((a, b) => (kp[a.c] ? 1 : 0) - (kp[b.c] ? 1 : 0));
    let i = 0, shown = false, no = [];
    const show = () => {
      const l = q[i], done = Object.keys(kp).filter(k => kp[k]).length;
      if (!l) { K.page(0, `${back}<div class="kdet"><div class="kbig">🎉</div><b>Hết lượt</b><br><small class="kmu">Đã nhớ ${done}/${LETTERS.length} chữ${no.length ? " · còn " + no.length + " chữ chưa nhớ" : ""}</small></div><div class="krow"><button class="pill alt" id="m2">🔁 Học lại</button></div>`); hook(); $("#m2").onclick = () => stage2(mode); return; }
      K.page(0, `${back}${K.chips([["all", "Tất cả"], ["c", "Phụ âm"], ["v", "Nguyên âm"]], mode, "data-m2")}<p class="sub">Đã nhớ <b>${done}/${LETTERS.length}</b> chữ · Thẻ ${i + 1}/${q.length}. Chạm thẻ để xem hình gợi nhớ.</p><div class="kfc" id="mc"><div class="kfk" style="font-size:72px">${l.c}</div><div class="kfb ${shown ? "on" : ""}"><div style="font-size:54px">${MN[l.c][0]}</div><div style="margin-top:8px">${MN[l.c][1]}</div><b>Âm: ${l.snd} (${l.ex})</b></div><small class="kmu">Space hoặc chạm để lật</small></div><div class="krow"><button class="pill alt" id="mno">← Chưa nhớ</button><button class="ib" data-p="${l.ex}">🔊</button><button class="pill alt" id="myes">Nhớ rồi →</button></div>`);
      hook(); bind();
      document.querySelectorAll("[data-m2]").forEach(b => b.onclick = () => stage2(b.dataset.m2));
      const flip = () => { shown = !shown; const e = document.querySelector(".kfb"); if (e) e.classList.toggle("on", shown); if (shown) say(l.ex, .7); };
      const go = ok => { kp[l.c] = ok ? 1 : 0; K.SV("kk_kp", kp); if (!ok) no.push(l); i++; shown = false; show(); };
      $("#mc").onclick = flip; $("#myes").onclick = () => go(1); $("#mno").onclick = () => go(0);
      K.setKb(e => { if (e.key === " ") { e.preventDefault(); flip(); } else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(0); });
    };
    show();
  }

  // ----- Chặng 3: luyện gõ phản xạ -----
  const SCOPES = [["Âm tiết cơ bản (가 나 다…)", () => CONS.map(c => c[2])], ["Nguyên âm (아 어 오…)", () => VOW.map(c => c[2])], ["Ghép ngẫu nhiên (30 âm tiết)", () => Array.from({ length: 30 }, () => mk(pick(TBL_C), pick(TBL_V)))], ["Âm căng và nguyên âm ghép", () => [...TENSE.map(t => t[2]), ...COMPOUND.map(c => c[2])]]];
  function stage3() {
    K.page(0, `${back}<p class="sub">Nhìn âm tiết và gõ phiên âm La-tinh thật nhanh (ví dụ 가 → ga, 어 → eo). Gõ đúng sẽ tự sang chữ kế tiếp.</p>` + SCOPES.map((s, i) => `<div class="row" data-sc="${i}"><span class="n">0${i + 1}</span><div><h3>${s[0]}</h3><p>${kp3[i] != null ? `Nhanh nhất: <b>${kp3[i]} giây</b>` : "Chưa luyện"}</p></div></div>`).join(""));
    hook(); document.querySelectorAll("[data-sc]").forEach(r => r.onclick = () => type3(+r.dataset.sc));
  }
  function type3(sc) {
    const list = shuf(SCOPES[sc][1]()), N = list.length, missed = []; let i = 0, errs = 0; const t0 = Date.now();
    const show = () => {
      if (i >= N) return end();
      const ch = list[i], acc = sylAnswers(ch), maxL = Math.max(...acc.map(a => a.length));
      K.page(0, `${back}<p class="sub">${SCOPES[sc][0]} · ${i + 1}/${N} · Lỗi ${errs}</p><div class="kqq" style="font-size:96px">${ch}</div><input class="kin" id="kti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ phiên âm…"><div id="kfb" class="kmu" style="text-align:center;min-height:24px"></div><div class="krow"><button class="pill alt" id="ksk">Bỏ qua</button></div>`);
      hook(); const inp = $("#kti"); if (inp.focus) inp.focus();
      inp.oninput = () => { const v = norm(inp.value); if (acc.includes(v)) { i++; show(); } else if (v.length >= maxL) { errs++; missed.push(ch); $("#kfb").innerHTML = `Chưa đúng, đáp án: <b>${acc[0]}</b>`; inp.value = ""; } };
      $("#ksk").onclick = () => { errs++; missed.push(ch); i++; show(); };
    };
    const end = () => {
      const secs = Math.round((Date.now() - t0) / 100) / 10; if (!errs && (kp3[sc] == null || secs < kp3[sc])) { kp3[sc] = secs; K.SV("kk_kp3", kp3); }
      const uniq = [...new Set(missed)];
      K.page(0, `${back}<div class="kdet"><div class="kbig">${secs}s</div><b>${errs ? "Xong rồi, còn " + errs + " lỗi" : "Không sai chữ nào! 🎉"}</b><br><small class="kmu">${SCOPES[sc][0]} · ${N} chữ</small></div><div class="krow"><button class="pill alt" id="kre">🔁 Làm lại</button></div>${uniq.length ? `<h2 class="kh">Chữ hay sai</h2><div class="kch">${uniq.map(c => `<button class="kbox" data-p="${c}"><b>${c}</b><small>${sylAnswers(c)[0]}</small></button>`).join("")}</div>` : ""}`);
      hook(); bind(); $("#kre").onclick = () => type3(sc);
    };
    show();
  }

  // ----- Chặng 4: phát âm cơ bản -----
  const prQs = p => {
    const qs = [];
    p.sets.forEach(set => { for (let n = 0; n < 2; n++) { const w = pick(set), o = shuf(set); qs.push({ q: "🔊", sub: "Bạn nghe thấy từ nào?", o: o.map(x => `${x[0]} (${x[1]}) · ${x[2]}`), a: o.indexOf(w), say: w[0], auto: true, expl: `${w[0]} (${w[1]}) = ${w[2]}.` }); } });
    p.qa.forEach(([w, ok, bad]) => { const o = shuf([ok, ...bad]); qs.push({ q: w, sub: "Cách đọc đúng là gì?", o, a: o.indexOf(ok), say: w, hearAfter: true, expl: `${w} đọc là ${ok}.` }); });
    return shuf(qs);
  };
  function stage4() {
    K.page(0, `${back}<p class="sub">Năm bài phát âm giúp bạn đọc đúng ngay từ đầu. Mỗi bài có quy tắc, ví dụ và phần luyện nghe.</p>` + PR.map((p, i) => `<div class="row" data-pr="${i}"><span class="n">0${i + 1}</span><div><h3>${p.t}<small>${p.k}</small></h3><p>${p.intro.slice(0, 80)}…${K.best["pr" + p.id] != null ? ` · Cao nhất: <b>${K.best["pr" + p.id]}</b>` : ""}</p></div></div>`).join("") + `<div class="krow"><button class="pill alt" id="pall">🎧 Ôn tất cả phát âm (10 câu)</button></div>`);
    hook(); document.querySelectorAll("[data-pr]").forEach(r => r.onclick = () => lesson(+r.dataset.pr));
    $("#pall").onclick = () => K.runQuiz({ sec: 0, title: "Ôn tất cả phát âm", qs: shuf(PR.flatMap(prQs)).slice(0, 10), key: "prall", again: () => $("#pall").onclick(), back: stage4, backLabel: "Bài phát âm" });
  }
  function lesson(i) {
    const p = PR[i], hasQ = p.sets.length || p.qa.length;
    K.page(0, `${back}<div style="color:#818cf8;font-size:12px">${p.k}</div><h2 class="kh" style="font-size:20px;color:var(--tx)">${p.t}</h2><p class="sub">${p.intro}</p><div class="kdesc">${p.rules.map(r => `<p>• ${r}</p>`).join("")}</div><h2 class="kh">Ví dụ</h2>` + p.ex.map(e => `<div class="kcard"><div class="kt"><div class="kk">${e[0]}</div><div class="kr">${e[1]} · ${e[2]}</div><div class="kex"><small class="kmu">${e[3]}</small></div></div><button class="ib" data-p="${e[0]}">🔊</button></div>`).join("") + (p.sets.length ? `<h2 class="kh">So sánh nghe hai từ gần giống</h2>` + p.sets.map((s, n) => `<div class="kcard"><div class="kt">${s.map(w => `<span class="kk" style="font-size:22px">${w[0]}</span> <small class="kmu">${w[1]} · ${w[2]}</small>`).join("<br>")}</div><button class="ib" data-seq="${n}">▶</button></div>`).join("") : "") + (hasQ ? `<div class="krow"><button class="pill alt" id="plq">🎧 Luyện nghe</button></div>` : ""));
    hook(); bind();
    document.querySelectorAll("[data-seq]").forEach(b => b.onclick = () => { const s = p.sets[+b.dataset.seq]; let n = 0; const go = () => { if (n < s.length && K.live(0)) say(s[n++][0], .6, () => setTimeout(go, 450)); }; go(); });
    const q = $("#plq"); if (q) q.onclick = () => K.runQuiz({ sec: 0, title: "Luyện nghe: " + p.t, qs: prQs(p), key: "pr" + p.id, again: () => q.onclick(), back: () => lesson(i), backLabel: "Bài phát âm" });
  }
  return open;
}
