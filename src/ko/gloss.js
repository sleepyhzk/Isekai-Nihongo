// Phân tích câu tiếng Hàn: tách từ, tách trợ từ, nhận dạng dạng chia của động từ, số, chữ Hán. Dùng cho nút 🔍.
import { LESSONS, HJ, DL, PHR, DAYS, MONTHS } from './data.js';
import { PS } from './readings.js';
import { VERBS, conj, sino, native, nativeBefore, COUNT } from './conj.js';
import { translit } from './hangul.js';

const SUF = [["에서는","ở / từ (nơi hành động) + trợ từ chủ đề"],["에서","ở, từ (nơi diễn ra hành động)"],["에는","đến, ở, vào + trợ từ chủ đề"],["에","đến, ở, vào (thời gian)"],["은","trợ từ chủ đề"],["는","trợ từ chủ đề"],["이","trợ từ chủ ngữ"],["가","trợ từ chủ ngữ"],["을","trợ từ tân ngữ"],["를","trợ từ tân ngữ"],["도","cũng"],["의","của"],["하고","và, cùng với"],["부터","từ (điểm bắt đầu)"],["까지","đến (điểm kết thúc)"],["만","chỉ"],["으로","bằng, hướng về"],["로","bằng, hướng về"],["와","và"],["과","và"],["이에요","là (lịch sự)"],["예요","là (lịch sự)"],["은요","còn … thì sao"],["는요","còn … thì sao"],["요","hậu tố lịch sự"]].sort((a, b) => b[0].length - a[0].length);
// từ không nằm trong danh sách bài học
const GX = { "네": "vâng", "아니요": "không", "아": "à", "그래요": "vậy à, đúng vậy", "안녕하세요": "xin chào", "감사합니다": "cảm ơn (trang trọng)", "민": "Min (tên người)", "지수": "Jisu (tên người)", "씨": "hậu tố lịch sự sau tên (anh, chị, bạn)", "제": "của tôi (rút gọn của 저의)", "친구": "bạn bè", "우리": "chúng tôi, chúng ta", "매일": "mỗi ngày", "그리고": "và, rồi", "그렇지만": "nhưng", "모두": "tất cả", "안": "không (phủ định)", "아니에요": "không phải là", "이": "này (từ chỉ định)", "이거": "cái này (nói thân mật)", "거": "cái, thứ (của)", "어서": "nhanh lên, xin mời", "시간": "thời gian", "제발": "làm ơn", "정말": "thật sự", "또": "lại, nữa", "좀": "một chút" };
const NUMS = new Map();
const addNum = (k, v) => { if (!NUMS.has(k)) NUMS.set(k, v); };
for (let n = 1; n <= 99; n++) { addNum(native(n), `${n} (số thuần Hàn)`); addNum(nativeBefore(n), `${n} (dạng số thuần Hàn đứng trước đơn vị đếm)`); }
for (let n = 0; n <= 10000; n++) addNum(sino(n), `${n} (số Hán-Hàn)`);
addNum("스무", "20 (đứng trước đơn vị đếm)");
const UNIT = Object.fromEntries(COUNT.map(c => [c[0], c[2].toLowerCase()]));
const DIG = { "공": 0, "영": 0, "일": 1, "이": 2, "삼": 3, "사": 4, "오": 5, "육": 6, "칠": 7, "팔": 8, "구": 9 };

const HM = new Map(HJ.map(h => [h[0], h]));
const G = new Map();
const put = (k, e) => { if (!G.has(k)) G.set(k, e); };
LESSONS.forEach(l => l.w.split("\n").forEach(line => { const [k, r, v] = line.split("|"); put(k, { v, base: k, hanja: HM.get(k) }); }));
VERBS.forEach(w => { put(w.k, { v: w.v, base: w.k }); conj(w.k, w.kind, w.irr).forEach(f => { if (f.id !== "dict") put(f.form, { v: w.v, base: w.k, note: "dạng " + f.label.toLowerCase() + " của " + w.k }); }); });
LESSONS.forEach(l => l.w.split("\n").forEach(line => { const [k, , v] = line.split("|"); if (k.endsWith("다") && !VERBS.some(x => x.k === k)) conj(k, "V", "").forEach(f => { if (f.id !== "dict") put(f.form, { v, base: k, note: "dạng " + f.label.toLowerCase() + " của " + k }); }); }));
HJ.forEach(h => put(h[0], { v: h[3], base: h[0], hanja: h }));
DAYS.concat(MONTHS).forEach(d => put(d[0], { v: d[2], base: d[0] }));
Object.entries(GX).forEach(([k, v]) => put(k, { v }));

const lookup = s => {
  if (G.has(s)) return G.get(s);
  if (NUMS.has(s)) return { v: NUMS.get(s), num: true };
  const m = /^([공영일이삼사오육칠팔구]+)$/.exec(s);
  if (m && m[1].length >= 3) return { v: "đọc từng chữ số: " + [...m[1]].map(c => DIG[c]).join(""), num: true };
  for (const u of Object.keys(UNIT).sort((a, b) => b.length - a.length)) if (s.endsWith(u) && s.length > u.length && NUMS.has(s.slice(0, -u.length))) return { v: NUMS.get(s.slice(0, -u.length)).split(" ")[0] + " " + UNIT[u], num: true };
  return null;
};
export function analyzeToken(tok) {
  const t = tok.replace(/[.,!?~…"]/g, "");
  if (!t) return null;
  const whole = lookup(t);
  if (whole) return { t, parts: [{ t, ...whole }] };
  for (const [s, v] of SUF) {
    if (t.length > s.length && t.endsWith(s)) {
      const stem = t.slice(0, -s.length), e = lookup(stem);
      if (e) return { t, parts: [{ t: stem, ...e }, { t: s, v, particle: true }] };
    }
  }
  return { t, parts: [], unknown: true };
}
export const analyze = sentence => sentence.split(/\s+/).map(analyzeToken).filter(Boolean);

// ví dụ lấy từ các câu khác trong app
const EXS = [];
LESSONS.forEach(l => l.w.split("\n").forEach(line => { const [, , , e, ev] = line.split("|"); if (e) EXS.push([e, ev]); }));
DL.forEach(d => EXS.push([d[2], d[4]]));
PS.forEach(p => p.lines.split("\n").forEach(l => { const [k, , v] = l.split("|"); EXS.push([k, v]); }));
PHR.split("\n").forEach(l => { const [, k, , v] = l.split("|"); EXS.push([k, v]); });
export const examplesFor = (w, except) => { const seen = new Set(), out = []; for (const [k, v] of EXS) { if (k !== except && k.includes(w) && !seen.has(k)) { seen.add(k); out.push([k, v]); if (out.length >= 3) break; } } return out; };

export function hanjaLine(h) {
  const [k, hj, hv] = h, ks = [...k], hs = [...hj], vs = hv.split(" ");
  if (ks.length !== hs.length || hs.length !== vs.length) return `${hj} (${hv})`;
  return hs.map((c, i) => `${c} (${ks[i]}, ${vs[i].toLowerCase()})`).join(" + ");
}

// HTML phân tích một câu/từ. idOf(base) trả về id mục ★ nếu có.
export function glossHtml(text, rom, idOf) {
  const toks = analyze(text), r = rom || translit(text, true);
  const rows = toks.map(x => {
    const first = x.parts[0], base = first && first.base, id = base && idOf ? idOf(base) : null;
    const mean = x.unknown ? '<span class="kmu">Chưa có nghĩa</span>' : x.parts.map(p => `${p.particle ? "<i>" + p.t + "</i> " : ""}${p.v}${p.note ? ` <small class="kmu">(${p.note})</small>` : ""}`).join(" + ");
    return `<tr><td><button class="kmini" data-p="${x.t}">🔊</button><b>${x.t}</b></td><td class="kmu">${translit(x.t, true)}</td><td>${mean}</td><td>${id ? `<button class="kmini kst ${"" }" data-s="${id}">★</button>` : ""}</td></tr>`;
  }).join("");
  const hanja = []; toks.forEach(x => x.parts.forEach(p => { if (p.hanja && !hanja.includes(p.hanja[0])) hanja.push(p.hanja[0]); }));
  const hl = hanja.map(k => { const h = HJ.find(x => x[0] === k); return `<div class="kex"><b>${k}</b> = ${h[1]}: ${hanjaLine(h)}</div>`; }).join("");
  const ex = []; toks.forEach(x => { const p = x.parts[0]; if (p && p.base && ex.length < 3) examplesFor(p.base.replace(/다$/, ""), text).forEach(e => { if (ex.length < 3 && !ex.some(y => y[0] === e[0])) ex.push(e); }); });
  return `<div class="kgl"><div class="kr"><b>Phiên âm:</b> ${r}</div><div class="kwrap"><table class="ktb">${rows}</table></div>${hl ? `<div class="kmu">Thành phần chữ Hán</div>${hl}` : ""}${ex.length ? `<div class="kmu">Ví dụ khác trong app</div>${ex.map(e => `<div class="kex">${e[0]} <small class="kmu">${e[1]}</small></div>`).join("")}` : ""}</div>`;
}
