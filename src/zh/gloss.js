// Phân tích câu/từ tiếng Trung cho nút 🔍: tách từ, pinyin, nghĩa, từng chữ Hán kèm âm Hán Việt, ví dụ khác trong app.
import { segment, breakdown, CONV, VOCAB, wordHanViet, stripPunct } from "./data.js";

const exFor = (word, text) => {
  const out = [], seen = new Set([stripPunct(text)]);
  [...CONV.map(c => [c.k, c.v]), ...VOCAB.map(w => [w.k, w.v])].forEach(e => {
    if (out.length >= 3 || e[0].length < 2 || e[0] === word || seen.has(stripPunct(e[0])) || !e[0].includes(word)) return;
    seen.add(stripPunct(e[0])); out.push(e);
  });
  return out;
};

export function glossHtml(text, py) {
  const toks = segment(text), ids = new Set();
  const rows = toks.map(x => {
    const hv = x.unknown ? "" : wordHanViet(x.t);
    return `<tr><td><button class="kmini" data-p="${x.t}">🔊</button><b>${x.t}</b></td><td class="kmu">${x.r || ""}</td><td>${x.v || '<span class="kmu">Chưa có nghĩa</span>'}${hv ? ` <small class="kmu">· Hán Việt: ${hv}</small>` : ""}</td><td>${x.id && !ids.has(x.id) && ids.add(x.id) ? `<button class="kmini kst" data-s="${x.id}">★</button>` : ""}</td></tr>`;
  }).join("");
  const chars = []; toks.forEach(x => breakdown(x.t).forEach(h => { if (!chars.some(c => c.c === h.c)) chars.push(h); }));
  const hl = chars.map(h => `<div class="kex"><b>${h.c}</b> ${h.py} = ${h.hv || "(không có âm Hán Việt)"}: ${h.vi}</div>`).join("");
  const ex = []; toks.forEach(x => { if (x.t.length >= 1 && !x.unknown) exFor(x.t, text).forEach(e => { if (ex.length < 3 && !ex.some(y => y[0] === e[0])) ex.push(e); }); });
  return `<div class="kgl">${py ? `<div class="kr"><b>Pinyin:</b> ${py}</div>` : ""}<div class="kwrap"><table class="ktb">${rows}</table></div>${hl ? `<div class="kmu">Thành phần chữ Hán và âm Hán Việt</div>${hl}` : ""}${ex.length ? `<div class="kmu">Ví dụ khác trong app</div>${ex.map(e => `<div class="kex">${e[0]} <small class="kmu">${e[1]}</small></div>`).join("")}` : ""}</div>`;
}
