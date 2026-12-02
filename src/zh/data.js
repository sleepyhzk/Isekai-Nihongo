// Dữ liệu tiếng Trung của Manabi (HSK 1–3): từ vựng, Hán tự, ngữ pháp, giao tiếp, Shadowing, Pinyin, phụ lục.
// Dữ liệu gốc nằm trong zhdata.json; file này dựng các cấu trúc dùng chung và vài hàm tiện ích (tách từ, âm Hán Việt, đọc số).
import D from "./zhdata.json";

export const HSK_LABEL = { "1": "HSK 1", "2": "HSK 2", "3": "HSK 3", extra: "Bổ sung" };
export const HSK_KEYS = ["1", "2", "3", "extra"];

// ----- Từ vựng -----
export const VOCAB = D.vocab.map(([id, h, py, vi, hsk, topic, speak]) => ({ id: "v" + id, k: h, r: py, v: vi, hsk, topic, s: speak || h }));
export const TOPICS = D.topics;
export const TOPIC_LABEL = Object.fromEntries(TOPICS.map(t => [t[0], t[1]]));

// ----- Hán tự -----
export const HANZI = D.hanzi.map(([c, py, hv, vi, hsk]) => ({ c, py, hv, vi, hsk }));
export const HANZI_MAP = new Map(HANZI.map(h => [h.c, h]));
export const isHan = ch => /[\u4e00-\u9fff]/.test(ch);
export const HANZI_LESSON_SIZE = 20;
export const HANZI_LESSONS = (() => {
  const out = [];
  HSK_KEYS.forEach(k => {
    const list = HANZI.filter(h => h.hsk === k);
    for (let i = 0; i < list.length; i += HANZI_LESSON_SIZE) out.push({ n: out.length + 1, hsk: k, label: HSK_LABEL[k], chars: list.slice(i, i + HANZI_LESSON_SIZE) });
  });
  return out;
})();
export const RADICALS = D.radicals.map(([c, variant, py, hv, vi, strokes, ex]) => ({ c, variant, py, hv, vi, strokes, examples: [...ex] }));

const wordsByChar = new Map();
VOCAB.forEach(w => { for (const ch of new Set(w.k)) { if (!isHan(ch)) continue; const a = wordsByChar.get(ch) || []; a.push(w); wordsByChar.set(ch, a); } });
const rank = w => (w.hsk === "extra" ? 4 : +w.hsk);
// Từ vựng chứa chữ này, ưu tiên từ ngắn và cấp thấp
export const wordsWith = (c, limit = 6) => [...(wordsByChar.get(c) || [])].sort((a, b) => rank(a) - rank(b) || a.k.length - b.k.length).slice(0, limit);
// Âm Hán Việt của cả từ, vd 学习 -> "học tập"
export const wordHanViet = hz => [...hz].map(ch => (HANZI_MAP.get(ch) || {}).hv || "").filter(Boolean).join(" ");
export const breakdown = hz => [...hz].map(ch => HANZI_MAP.get(ch)).filter(Boolean);

// ----- Giao tiếp -----
export const CONV_CATS = D.convCats;
export const CONV = D.conv.map(([id, cat, hsk, zh, py, vi]) => ({ id: "c" + id, cat, hsk: String(hsk), k: zh, r: py, v: vi, s: zh, t: "Giao tiếp" }));

// ----- Ngữ pháp -----
export const GRAMMAR = D.grammar;

// ----- Pinyin -----
export const PY = D.pinyin;

// ----- Shadowing -----
export const SHADOW = D.shadow;

// ----- Phụ lục -----
export const APPX = D.appx;

// ----- Tách từ (khớp từ dài nhất trước): dùng cho nút 🔍 và bảng phân tích Shadowing -----
const FB = { "的": ["de", "của (trợ từ)"], "了": ["le", "(trợ từ hoàn thành)"], "要": ["yào", "muốn, sẽ"], "会": ["huì", "sẽ, biết"], "去": ["qù", "đi"], "玩": ["wán", "chơi"], "书": ["shū", "sách"], "本": ["běn", "cuốn, quyển"], "天": ["tiān", "ngày, trời"], "气": ["qì", "khí hậu"], "饭": ["fàn", "cơm"], "哪": ["nǎ", "nào"], "国": ["guó", "quốc gia"], "请": ["qǐng", "xin mời"], "问": ["wèn", "hỏi"], "洗": ["xǐ", "rửa"], "手": ["shǒu", "tay"], "间": ["jiān", "phòng, khoảng"], "儿": ["er", "(hậu tố)"], "哪儿": ["nǎ er", "ở đâu"], "洗手间": ["xǐ shǒu jiān", "nhà vệ sinh"], "有意思": ["yǒu yì si", "thú vị"], "文": ["wén", "văn"], "中": ["zhōng", "giữa, Trung Quốc"], "语": ["yǔ", "ngôn ngữ"], "中文": ["zhōng wén", "tiếng Trung"], "号": ["hào", "cỡ, số"], "大号": ["dà hào", "cỡ lớn"], "打折": ["dǎ zhé", "giảm giá"], "公斤": ["gōng jīn", "kilôgam"], "苹果": ["píng guǒ", "quả táo"], "特色": ["tè sè", "đặc sắc"], "特色菜": ["tè sè cài", "món đặc sản"], "辣": ["là", "cay"], "买单": ["mǎi dān", "tính tiền"], "饿": ["è", "đói"], "见面": ["jiàn miàn", "gặp mặt"], "锻炼": ["duàn liàn", "tập thể dục"], "身体": ["shēn tǐ", "cơ thể"], "经常": ["jīng cháng", "thường xuyên"], "看书": ["kàn shū", "đọc sách"], "周末": ["zhōu mò", "cuối tuần"], "休息": ["xiū xi", "nghỉ ngơi"], "上班": ["shàng bān", "đi làm"], "地铁": ["dì tiě", "tàu điện ngầm"], "坐": ["zuò", "ngồi, đi (xe)"], "起床": ["qǐ chuáng", "thức dậy"], "早上": ["zǎo shang", "buổi sáng"], "下午": ["xià wǔ", "buổi chiều"], "晚上": ["wǎn shang", "buổi tối"], "出发": ["chū fā", "xuất phát"], "火车": ["huǒ chē", "tàu hỏa"], "开门": ["kāi mén", "mở cửa"], "银行": ["yín háng", "ngân hàng"], "小时": ["xiǎo shí", "giờ"], "等": ["děng", "đợi"], "一直": ["yì zhí", "luôn, thẳng"], "往前": ["wǎng qián", "về phía trước"], "走": ["zǒu", "đi bộ"], "路口": ["lù kǒu", "ngã tư"], "左转": ["zuǒ zhuǎn", "rẽ trái"], "离": ["lí", "cách"], "远": ["yuǎn", "xa"], "最近": ["zuì jìn", "dạo gần đây"], "小明": ["Xiǎo Míng", "Tiểu Minh (tên)"], "高兴": ["gāo xìng", "vui"], "认识": ["rèn shi", "quen biết"], "下次": ["xià cì", "lần sau"], "太": ["tài", "quá"], "贵": ["guì", "đắt"], "便宜": ["pián yi", "rẻ"], "一点": ["yì diǎn", "một chút"], "有点": ["yǒu diǎn", "hơi, một chút"], "男孩": ["nán hái", "bé trai"], "女孩": ["nǚ hái", "bé gái"], "小孩": ["xiǎo hái", "trẻ con"], "面条": ["miàn tiáo", "mì sợi"], "聊天": ["liáo tiān", "trò chuyện"], "买": ["mǎi", "mua"], "件": ["jiàn", "chiếc (lượng từ)"], "衣服": ["yī fu", "quần áo"], "付款": ["fù kuǎn", "thanh toán"], "可以": ["kě yǐ", "có thể"], "有": ["yǒu", "có"], "没有": ["méi yǒu", "không có"], "大": ["dà", "to, lớn"], "两": ["liǎng", "hai"], "几": ["jǐ", "mấy"], "点": ["diǎn", "giờ"], "现在": ["xiàn zài", "bây giờ"], "六": ["liù", "sáu"], "三": ["sān", "ba"], "八": ["bā", "tám"], "每天": ["měi tiān", "mỗi ngày"], "工作": ["gōng zuò", "làm việc"], "个": ["gè", "cái (lượng từ)"], "我": ["wǒ", "tôi"], "你": ["nǐ", "bạn"], "们": ["men", "(số nhiều)"], "想": ["xiǎng", "muốn"], "吃": ["chī", "ăn"], "火锅": ["huǒ guō", "lẩu"], "菜": ["cài", "món ăn"], "好": ["hǎo", "tốt, rất"], "给": ["gěi", "cho"], "杯": ["bēi", "tách (lượng từ)"], "茶": ["chá", "trà"], "什么": ["shén me", "gì"], "服务员": ["fú wù yuán", "nhân viên phục vụ"], "吧": ["ba", "(trợ từ đề nghị)"], "叫": ["jiào", "tên là"], "怎么": ["zěn me", "như thế nào"], "火车站": ["huǒ chē zhàn", "ga tàu hỏa"], "在": ["zài", "ở"], "吗": ["ma", "(trợ từ hỏi)"], "这": ["zhè", "cái này"], "多少": ["duō shao", "bao nhiêu"], "钱": ["qián", "tiền"], "喜欢": ["xǐ huan", "thích"], "学习": ["xué xí", "học"] };
const ENT = new Map();
VOCAB.forEach(w => { if (!ENT.has(w.k)) ENT.set(w.k, { k: w.k, r: w.r, v: w.v, id: w.id }); });
Object.entries(FB).forEach(([k, [r, v]]) => { if (!ENT.has(k)) ENT.set(k, { k, r, v, id: null }); });
const ENTRIES = [...ENT.values()].sort((a, b) => b.k.length - a.k.length);
const MAXLEN = ENTRIES[0] ? ENTRIES[0].k.length : 1;
const BYLEN = new Map(); ENTRIES.forEach(e => { const a = BYLEN.get(e.k[0]) || []; a.push(e); BYLEN.set(e.k[0], a); });
export const PUNCT_RE = /[，。！？、；：“”‘’（）《》【】…—～·,.!?;:()"'\s]/;
export const stripPunct = s => String(s).replace(/[，。！？、；：“”‘’（）《》【】…—～·,.!?;:()"'\s]/g, "");
// Tách câu thành các từ; từ không có trong kho trả về {unknown:true}
export function segment(text) {
  const out = []; const t = String(text).trim(); let i = 0;
  while (i < t.length) {
    const ch = t[i];
    if (PUNCT_RE.test(ch)) { i++; continue; }
    const m = (BYLEN.get(ch) || []).find(e => t.startsWith(e.k, i));
    if (m) { out.push({ t: m.k, r: m.r, v: m.v, id: m.id }); i += m.k.length; continue; }
    const h = HANZI_MAP.get(ch);
    out.push({ t: ch, r: h ? h.py : "", v: h ? h.vi : "", id: null, unknown: !h });
    i++;
  }
  return out;
}
export const lookupWord = tok => ENT.get(stripPunct(tok));

// ----- Đọc số tiếng Trung -----
const DG = [{ h: "零", p: "líng" }, { h: "一", p: "yī" }, { h: "二", p: "èr" }, { h: "三", p: "sān" }, { h: "四", p: "sì" }, { h: "五", p: "wǔ" }, { h: "六", p: "liù" }, { h: "七", p: "qī" }, { h: "八", p: "bā" }, { h: "九", p: "jiǔ" }];
const LIANG = { h: "两", p: "liǎng" };
const UN = { 十: { h: "十", p: "shí" }, 百: { h: "百", p: "bǎi" }, 千: { h: "千", p: "qiān" }, 万: { h: "万", p: "wàn" }, 亿: { h: "亿", p: "yì" } };
function sec(n, lead) {
  const ds = [Math.floor(n / 1000) % 10, Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10], units = ["千", "百", "十", ""], out = [];
  let started = false, zero = false;
  ds.forEach((d, i) => {
    if (d === 0) { if (started) zero = true; return; }
    if (zero) out.push(DG[0]);
    zero = false;
    const tens = units[i] === "十";
    if (!(lead && !started && tens && d === 1)) out.push(d === 2 && units[i] === "千" ? LIANG : DG[d]);
    if (units[i]) out.push(UN[units[i]]);
    started = true;
  });
  return out;
}
function conv(n, lead) {
  if (n >= 1e8) { const hi = Math.floor(n / 1e8), r = n % 1e8, head = hi === 2 ? [LIANG] : conv(hi, lead), out = [...head, UN["亿"]]; if (r > 0) { if (r < 1e7) out.push(DG[0]); out.push(...conv(r, false)); } return out; }
  if (n >= 1e4) { const hi = Math.floor(n / 1e4), r = n % 1e4, head = hi === 2 ? [LIANG] : conv(hi, lead), out = [...head, UN["万"]]; if (r > 0) { if (r < 1000) out.push(DG[0]); out.push(...sec(r, false)); } return out; }
  return sec(n, lead);
}
const joinT = t => ({ h: t.map(x => x.h).join(""), p: t.map(x => x.p).join(" ") });
export const numberToChinese = n => (!Number.isInteger(n) || n < 0 || n > 999999999999 ? null : joinT(n === 0 ? [DG[0]] : conv(n, true)));
export const yearToChinese = y => joinT(String(y).split("").map(c => (c === "0" ? { h: "〇", p: "líng" } : DG[+c])));
export function timeToChinese(h, m) {
  const hour = h % 12 === 0 ? 12 : h % 12, out = [...(hour === 2 ? [LIANG] : conv(hour, true)), { h: "点", p: "diǎn" }];
  if (m === 0) out.push({ h: "整", p: "zhěng" });
  else if (m === 30) out.push({ h: "半", p: "bàn" });
  else if (m === 15) out.push(DG[1], { h: "刻", p: "kè" });
  else if (m === 45) out.push(DG[3], { h: "刻", p: "kè" });
  else { if (m < 10) out.push(DG[0]); out.push(...conv(m, true), { h: "分", p: "fēn" }); }
  return joinT(out);
}
export function periodOfDay(h) {
  if (h < 5) return { h: "凌晨", p: "líng chén" };
  if (h < 9) return { h: "早上", p: "zǎo shang" };
  if (h < 12) return { h: "上午", p: "shàng wǔ" };
  if (h < 13) return { h: "中午", p: "zhōng wǔ" };
  if (h < 18) return { h: "下午", p: "xià wǔ" };
  return { h: "晚上", p: "wǎn shang" };
}

// ----- Pinyin: chuẩn hóa để so đáp án khi luyện gõ (bỏ dấu thanh, số thanh, khoảng trắng; ü và v coi như u) -----
export const plain = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ü/g, "u").replace(/v/g, "u").replace(/[^a-z\u4e00-\u9fff]/g, "");
// Đáp án gõ đúng: chữ Hán trùng khớp hoặc pinyin trùng (không cần dấu); từ có 儿 chấp nhận cả "zher" lẫn "zhe er"
export function matchTyped(input, k, r) {
  const t = String(input).trim(); if (!t) return false;
  if (/[\u4e00-\u9fff]/.test(t)) return stripPunct(t) === stripPunct(k);
  const n = plain(t), ans = plain(r || ""); if (!ans) return false;
  return n === ans || (k.length > 1 && k.endsWith("儿") && ans.endsWith("er") && n === ans.slice(0, -2) + "r");
}
