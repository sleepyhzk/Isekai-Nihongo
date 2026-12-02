// Chia động từ / tính từ tiếng Hàn và đọc số, giờ giấc. Chỉ dùng logic thuần, không đụng tới giao diện.
import { dec, mk } from './hangul.js';

const POS = [0, 2, 8, 9];                         // ㅏ ㅑ ㅗ ㅘ → 아, còn lại → 어
const last = s => s.slice(-1), head = s => s.slice(0, -1);
const setF = (s, f) => { const d = dec(last(s)); return head(s) + mk(d.i, d.m, f); };
const dropF = s => setF(s, 0);
const fin = s => dec(last(s)).f;

// gốc động từ + 아/어 (đã rút gọn), chưa có 요
function ae(stem, irr = "") {
  if (irr === "b") return dropF(stem) + (stem === "돕" || stem === "곱" ? "와" : "워");
  if (irr === "d") stem = setF(stem, 8);
  if (irr === "s") { const s0 = dropF(stem), d = dec(last(s0)); return s0 + (POS.includes(d.m) ? "아" : "어"); }
  if (irr === "reu") { const p = stem[stem.length - 2], pd = dec(p); return stem.slice(0, -2) + setF(p, 8) + (POS.includes(pd.m) ? "라" : "러"); }
  const d = dec(last(stem));
  if (d.f > 0) return stem + (POS.includes(d.m) ? "아" : "어");
  if (last(stem) === "하") return head(stem) + "해";
  switch (d.m) {
    case 0: case 4: case 1: case 5: case 6: return stem;
    case 8: return head(stem) + mk(d.i, 9);
    case 13: return head(stem) + mk(d.i, 14);
    case 20: return head(stem) + mk(d.i, 6);
    case 11: return head(stem) + mk(d.i, 10);
    case 18: { const p = stem.length > 1 ? dec(stem[stem.length - 2]) : null; return head(stem) + mk(d.i, p && POS.includes(p.m) ? 0 : 4); }
    default: return stem + "어";
  }
}
// gốc dùng với đuôi có 으: [chữ, loại] loại v = kết thúc nguyên âm, l = kết thúc ㄹ, c = có patchim, x = nguyên âm nhưng cần chèn 으
function ue(stem, irr = "") {
  if (irr === "b") return [dropF(stem) + "우", "v"];
  if (irr === "d") return [setF(stem, 8), "c"];
  if (irr === "s") return [dropF(stem), "x"];
  if (irr === "reu") return [stem, "v"];
  const f = fin(stem); return [stem, f === 0 ? "v" : f === 8 ? "l" : "c"];
}
const myeon = ([s, k]) => k === "v" || k === "l" ? s + "면" : s + "으면";
const seyo = ([s, k]) => k === "v" ? s + "세요" : k === "l" ? dropF(s) + "세요" : s + "으세요";
const lPlus = X => ([s, k]) => k === "v" ? setF(s, 8) + X : k === "l" ? s + X : s + "을" + X;

export const FORMS = [
  ["dict", "Dạng từ điển", "사전형"], ["polite", "Lịch sự thân mật (-아요/어요)", "해요체"], ["formal", "Trang trọng (-ㅂ니다/습니다)", "합니다체"],
  ["past", "Quá khứ (-았/었어요)", "과거"], ["future", "Tương lai, dự đoán (-(으)ㄹ 거예요)", "미래"], ["neg", "Phủ định (안)", "부정"],
  ["cant", "Không thể (못)", "불가능"], ["want", "Muốn (-고 싶어요)", "희망"], ["hon", "Xin hãy, kính ngữ (-(으)세요)", "존대"],
  ["please", "Làm giúp (-아/어 주세요)", "부탁"], ["because", "Vì, rồi (-아/어서)", "이유"], ["but", "Nhưng (-지만)", "대조"],
  ["if", "Nếu (-(으)면)", "조건"], ["will", "Sẽ làm (-(으)ㄹ게요)", "약속"]
];
const ONLY_V = ["cant", "want", "hon", "please", "will"];

// dict: dạng từ điển (kết thúc bằng 다); kind: "V" động từ, "A" tính từ; irr: "", "b", "d", "s", "reu", "n" (danh từ + 하다)
export function conj(dict, kind = "V", irr = "") {
  const stem = dict.slice(0, -1), n = irr === "n", ir = n ? "" : irr;
  const a = ae(stem, ir), u = ue(stem, ir), polite = a + "요";
  const noun = n && dict.endsWith("하다") && dict.length > 2 ? dict.slice(0, -2) : "";
  const fb = fin(stem) === 8 ? dropF(stem) : stem;
  const out = {
    dict, polite,
    formal: fin(fb) ? fb + "습니다" : setF(fb, 17) + "니다",
    past: setF(a, 20) + "어요",
    future: lPlus(" 거예요")(u),
    neg: noun ? noun + " 안 해요" : "안 " + polite,
    cant: noun ? noun + " 못 해요" : "못 " + polite,
    want: stem + "고 싶어요", hon: seyo(u), please: a + " 주세요", because: a + "서", but: stem + "지만",
    if: myeon(u), will: lPlus("게요")(u)
  };
  return FORMS.filter(f => kind === "V" || !ONLY_V.includes(f[0])).map(f => ({ id: f[0], label: f[1], ko: f[2], form: out[f[0]] }));
}

// Danh sách động từ/tính từ: "dạng từ điển|romaji|nghĩa|loại(V/A)|bất quy tắc"
export const VERBS = `가다|gada|Đi|V|
오다|oda|Đến|V|
보다|boda|Xem, nhìn|V|
먹다|meokda|Ăn|V|
마시다|masida|Uống|V|
만나다|mannada|Gặp|V|
자다|jada|Ngủ|V|
읽다|ikda|Đọc|V|
쓰다|sseuda|Viết, dùng|V|
사다|sada|Mua|V|
주다|juda|Cho, tặng|V|
받다|batda|Nhận|V|
앉다|anda|Ngồi|V|
서다|seoda|Đứng|V|
타다|tada|Đi (xe), cưỡi|V|
내리다|naerida|Xuống|V|
입다|ipda|Mặc|V|
닫다|datda|Đóng|V|
쉬다|swida|Nghỉ ngơi|V|
되다|doeda|Trở thành|V|
배우다|baeuda|Học|V|
가르치다|gareuchida|Dạy|V|
기다리다|gidarida|Chờ|V|
일어나다|ireonada|Thức dậy|V|
끝나다|kkeunnada|Kết thúc|V|
있다|itda|Có, ở|V|
없다|eopda|Không có|V|
하다|hada|Làm|V|
공부하다|gongbuhada|Học bài|V|n
일하다|ilhada|Làm việc|V|n
운동하다|undonghada|Tập thể thao|V|n
전화하다|jeonhwahada|Gọi điện|V|n
요리하다|yorihada|Nấu ăn|V|n
청소하다|cheongsohada|Dọn dẹp|V|n
시작하다|sijakada|Bắt đầu|V|n
좋아하다|joahada|Thích|V|
싫어하다|sireohada|Ghét|V|
살다|salda|Sống|V|
만들다|mandeulda|Làm ra, chế tạo|V|
알다|alda|Biết|V|
놀다|nolda|Chơi|V|
열다|yeolda|Mở|V|
듣다|deutda|Nghe|V|d
걷다|geotda|Đi bộ|V|d
묻다|mutda|Hỏi|V|d
돕다|dopda|Giúp đỡ|V|b
모르다|moreuda|Không biết|V|reu
부르다|bureuda|Gọi, hát|V|reu
짓다|jitda|Xây, đặt tên|V|s
크다|keuda|To, lớn|A|
작다|jakda|Nhỏ|A|
예쁘다|yeppeuda|Đẹp|A|
바쁘다|bappeuda|Bận|A|
아프다|apeuda|Đau, ốm|A|
좋다|jota|Tốt, thích|A|
많다|manta|Nhiều|A|
맛있다|masitda|Ngon|A|
재미있다|jaemiitda|Thú vị|A|
싸다|ssada|Rẻ|A|
비싸다|bissada|Đắt|A|
길다|gilda|Dài|A|
멀다|meolda|Xa|A|
맵다|maepda|Cay|A|b
춥다|chupda|Lạnh|A|b
덥다|deopda|Nóng|A|b
쉽다|swipda|Dễ|A|b
어렵다|eoryeopda|Khó|A|b
다르다|dareuda|Khác|A|reu`.split("\n").map(l => { const [k, r, v, kind, irr] = l.split("|"); return { k, r, v, kind, irr: irr || "" }; });

// ----- Đọc số -----
const D1 = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const N1 = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"], NT = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const group = g => { let s = ""; const t = Math.floor(g / 1000) % 10, h = Math.floor(g / 100) % 10, d = Math.floor(g / 10) % 10, o = g % 10; if (t) s += (t > 1 ? D1[t] : "") + "천"; if (h) s += (h > 1 ? D1[h] : "") + "백"; if (d) s += (d > 1 ? D1[d] : "") + "십"; if (o) s += D1[o]; return s; };
export function sino(n) {
  if (n === 0) return "영";
  const parts = [], e = Math.floor(n / 1e8), m = Math.floor(n / 1e4) % 1e4, r = n % 1e4;
  if (e) parts.push(sino(e) + "억");
  if (m) parts.push(m === 1 ? "만" : group(m) + "만");
  if (r) parts.push(group(r));
  return parts.join(" ");
}
export const native = n => (n >= 1 && n <= 99) ? NT[Math.floor(n / 10)] + N1[n % 10] : "";
export function nativeBefore(n) {                       // dạng đứng trước đơn vị đếm: 한, 두, 세, 네, 스무
  if (n === 20) return "스무";
  const t = NT[Math.floor(n / 10)], o = n % 10;
  return t + ({ 1: "한", 2: "두", 3: "세", 4: "네" }[o] || N1[o]);
}
export const hourRead = h => nativeBefore(h) + " 시";
export const minuteRead = m => m === 0 ? "" : m === 30 ? "삼십 분 (hoặc 반)" : sino(m) + " 분";
export const COUNT = [["개", "gae", "Cái, đồ vật", "n"], ["명", "myeong", "Người", "n"], ["마리", "mari", "Con (động vật)", "n"], ["권", "gwon", "Quyển (sách)", "n"], ["잔", "jan", "Ly, cốc", "n"], ["병", "byeong", "Chai", "n"], ["대", "dae", "Chiếc (xe, máy)", "n"], ["장", "jang", "Tờ, tấm", "n"], ["살", "sal", "Tuổi", "n"], ["시", "si", "Giờ", "n"], ["번", "beon", "Lần, số", "s"], ["분", "bun", "Phút", "s"], ["원", "won", "Won (tiền)", "s"], ["층", "cheung", "Tầng", "s"], ["월", "wol", "Tháng", "s"], ["일", "il", "Ngày", "s"]];
