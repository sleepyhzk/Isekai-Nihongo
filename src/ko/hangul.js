// Công cụ chữ Hangul: tách/ghép âm tiết, phiên âm La-tinh, bảng ghép chữ, dữ liệu gợi nhớ và bài phát âm.
export const INIT = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
export const MED = ["ㅏ","ㅐ","ㅑ","ㅒ","ㅓ","ㅔ","ㅕ","ㅖ","ㅗ","ㅘ","ㅙ","ㅚ","ㅛ","ㅜ","ㅝ","ㅞ","ㅟ","ㅠ","ㅡ","ㅢ","ㅣ"];
export const RI = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
export const RM = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
// phiên âm patchim (theo cách phát âm) và quy tắc liên âm [phần giữ lại làm patchim, phần chuyển sang âm tiết sau]
export const FT = ["","k","k","k","n","n","n","t","l","k","m","l","l","l","p","l","m","p","p","t","t","ng","t","t","k","t","p","t"];
export const LIA = [null,["","g"],["","kk"],["k","s"],["","n"],["n","j"],["n",""],["","d"],["","r"],["l","g"],["l","m"],["l","b"],["l","s"],["l","t"],["l","p"],["l",""],["","m"],["","b"],["p","s"],["","s"],["","ss"],null,["","j"],["","ch"],["","k"],["","t"],["","p"],["",""]];
// các cách gõ chấp nhận khi luyện gõ phản xạ
export const AI = [["g","k"],["kk"],["n"],["d","t"],["tt"],["r","l"],["m"],["b","p"],["pp"],["s"],["ss"],[""],["j"],["jj"],["ch"],["k"],["t"],["p"],["h"]];

export const dec = c => { const n = c.charCodeAt(0) - 0xAC00; return n < 0 || n > 11171 ? null : { i: Math.floor(n / 588), m: Math.floor((n % 588) / 28), f: n % 28 }; };
export const mk = (i, m, f = 0) => String.fromCharCode(0xAC00 + (i * 21 + m) * 28 + f);
export const norm = s => String(s).toLowerCase().replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");

// Phiên âm cả câu. lia = true: áp dụng liên âm (한국어 → hangugeo)
export function translit(text, lia = false) {
  const cs = [...text].map(c => { const d = dec(c); return d ? { d, ini: RI[d.i], fin: FT[d.f] } : { raw: c }; });
  cs.forEach((c, x) => {
    if (c.raw != null || !lia || !c.d.f || c.d.f === 21) return;
    const n = cs[x + 1];
    if (n && n.d && n.d.i === 11) { const [stay, mov] = LIA[c.d.f]; c.fin = stay; n.ini = mov; }
  });
  return cs.map(c => c.raw != null ? c.raw : c.ini + RM[c.d.m] + c.fin).join("");
}
// các dạng gõ chấp nhận cho một chuỗi Hàn (đã chuẩn hoá)
export const variants = text => [...new Set([norm(translit(text)), norm(translit(text, true)), norm(text)])];
// các dạng gõ chấp nhận cho một âm tiết đơn
export function sylAnswers(ch) { const d = dec(ch); return AI[d.i].map(a => a + RM[d.m]); }

// ----- Bảng chữ -----
export const TENSE = [["ㄲ","kk","까"],["ㄸ","tt","따"],["ㅃ","pp","빠"],["ㅆ","ss","싸"],["ㅉ","jj","짜"]];
export const COMPOUND = [["ㅒ","yae","얘"],["ㅖ","ye","예"],["ㅘ","wa","와"],["ㅙ","wae","왜"],["ㅚ","oe","외"],["ㅝ","wo","워"],["ㅞ","we","웨"],["ㅟ","wi","위"],["ㅢ","ui","의"]];
export const TBL_C = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18];       // chỉ số phụ âm cơ bản
export const TBL_V = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20];                     // 10 nguyên âm cơ bản

// ----- Gợi nhớ hình ảnh: chữ → [emoji, câu liên tưởng] -----
export const MN = {
"ㄱ":["🎣","Giống cái cần câu cong. Nghe như 'gờ' hoặc 'k' nhẹ: 가 (ga)."],
"ㄴ":["🪑","Giống góc chiếc ghế nằm ngang, đọc như 'n': 나 (na)."],
"ㄷ":["🚪","Giống khung cửa mở về bên phải, đọc như 'đ' hoặc 't': 다 (da)."],
"ㄹ":["🐍","Con rắn ngoằn ngoèo, đọc 'r' hoặc 'l': 라 (ra)."],
"ㅁ":["📦","Cái hộp vuông kín, đọc 'm': 마 (ma)."],
"ㅂ":["🪣","Cái xô có hai quai, đọc 'b' hoặc 'p': 바 (ba)."],
"ㅅ":["⛺","Cái lều hoặc ngọn núi nhọn, đọc 's': 사 (sa)."],
"ㅇ":["🥚","Quả trứng tròn. Đứng đầu âm tiết thì im lặng, đứng cuối thì đọc 'ng': 아 (a)."],
"ㅈ":["🎩","Giống ㅅ đội thêm cái nắp, đọc 'j' (gần như 'ch' nhẹ): 자 (ja)."],
"ㅊ":["🎪","ㅈ thêm một nét như ngọn cờ, đọc 'ch' bật hơi: 차 (cha)."],
"ㅋ":["💨","ㄱ thêm một nét, đọc 'k' bật hơi mạnh: 카 (ka)."],
"ㅌ":["🌬️","ㄷ thêm một nét, đọc 't' bật hơi mạnh: 타 (ta)."],
"ㅍ":["🏛️","Giống cái cổng có hai cột, đọc 'p' bật hơi: 파 (pa)."],
"ㅎ":["🎓","Người đội mũ cử nhân, đọc 'h': 하 (ha)."],
"ㅏ":["👉","Nét ngang chỉ sang phải, đọc 'a': 아."],
"ㅓ":["👈","Nét ngang chỉ sang trái, đọc 'eo' (gần 'ơ'): 어."],
"ㅗ":["☝️","Nét chỉ lên trời, đọc 'ô': 오."],
"ㅜ":["👇","Nét chỉ xuống đất, đọc 'u': 우."],
"ㅡ":["➖","Một nét ngang phẳng, đọc 'ư': 으."],
"ㅣ":["📏","Một nét đứng như cây thước, đọc 'i': 이."],
"ㅐ":["🧩","ㅏ ghép với ㅣ, đọc 'e' mở: 애."],
"ㅔ":["🔌","ㅓ ghép với ㅣ, đọc 'ê': 에."],
"ㅑ":["✌️","ㅏ thêm một nét, đọc 'ya': 야."],
"ㅕ":["🤞","ㅓ thêm một nét, đọc 'yeo' (yơ): 여."],
"ㅛ":["🙌","ㅗ thêm một nét, đọc 'yo': 요."],
"ㅠ":["🙏","ㅜ thêm một nét, đọc 'yu': 유."]
};

// ----- Bài phát âm -----
// ex: [chữ Hàn, romaji, nghĩa, ghi chú]; sets: nhóm từ nghe-chọn [[chữ Hàn, romaji, nghĩa], ...]; qa: [từ, cách đọc đúng, [cách đọc sai...]]
export const PR = [
{ id: "batchim", t: "Patchim (phụ âm cuối)", k: "받침", intro: "Phụ âm đứng cuối âm tiết gọi là patchim. Dù viết bằng nhiều phụ âm khác nhau, cuối cùng chỉ có 7 âm được phát ra.",
  rules: ["ㄱ, ㅋ, ㄲ đọc là [k] (bật hơi bị nén lại, không bật ra): 책, 부엌, 밖.", "ㄴ đọc [n]; ㅁ đọc [m]; ㅇ đọc [ng] (như 'ng' trong 'công').", "ㄷ, ㅅ, ㅆ, ㅈ, ㅊ, ㅌ, ㅎ đều đọc là [t]: 옷, 꽃, 낮.", "ㅂ, ㅍ đọc [p]; ㄹ đọc [l].", "Âm cuối k, t, p không bật ra: miệng đóng lại ngay ở cuối âm tiết."],
  ex: [["밥","bap","Cơm","ㅂ → [p]"],["집","jip","Nhà","ㅂ → [p]"],["책","chaek","Sách","ㄱ → [k]"],["부엌","bueok","Bếp","ㅋ → [k]"],["옷","ot","Quần áo","ㅅ → [t]"],["꽃","kkot","Hoa","ㅊ → [t]"],["낮","nat","Ban ngày","ㅈ → [t]"],["산","san","Núi","ㄴ → [n]"],["달","dal","Mặt trăng","ㄹ → [l]"],["공","gong","Quả bóng","ㅇ → [ng]"]],
  sets: [[["산","san","Núi"],["상","sang","Bàn nhỏ, giải thưởng"]],[["밤","bam","Đêm"],["밥","bap","Cơm"]],[["달","dal","Mặt trăng"],["담","dam","Bức tường"]]], qa: [] },
{ id: "lia", t: "Liên âm (nối âm)", k: "연음", intro: "Khi patchim gặp âm tiết sau bắt đầu bằng ㅇ (im lặng), patchim được chuyển sang làm phụ âm đầu của âm tiết sau.",
  rules: ["책이 viết là chaek-i nhưng đọc là chae-gi.", "Bạn phải đọc nối khi nói, không đọc rời từng âm tiết.", "Patchim ㅇ (ng) không nối: 공이 đọc là gong-i.", "Patchim ㅎ thường im lặng khi nối: 좋아요 đọc là jo-a-yo."],
  ex: [["한국어","hangugeo","Tiếng Hàn","한구거"],["먹어요","meogeoyo","Ăn","머거요"],["책이","chaegi","Quyển sách (chủ ngữ)","채기"],["집에","jibe","Ở nhà","지베"],["옷을","oseul","Quần áo (tân ngữ)","오슬"],["읽어요","ilgeoyo","Đọc","일거요"],["있어요","isseoyo","Có, ở","이써요"],["좋아요","joayo","Tốt, thích","조아요"]],
  sets: [], qa: [["먹어요","meogeoyo",["meokeoyo","meogoyo"]],["집에","jibe",["jipe","jibi"]],["책이","chaegi",["chaeki","chaeii"]],["읽어요","ilgeoyo",["ikeoyo","ilkeoyo"]],["옷을","oseul",["otseul","oteul"]]] },
{ id: "tense", t: "Âm căng và âm bật hơi", k: "경음·격음", intro: "Tiếng Hàn có ba bộ phụ âm cùng vị trí: âm thường (ㄱ ㄷ ㅂ ㅈ ㅅ), âm bật hơi (ㅋ ㅌ ㅍ ㅊ) và âm căng (ㄲ ㄸ ㅃ ㅉ ㅆ).",
  rules: ["Âm thường: nhẹ, giữa 'g/k': 달 (dal).", "Âm bật hơi: thổi ra một luồng hơi mạnh (đặt tờ giấy trước miệng sẽ bay): 탈 (tal).", "Âm căng: siết cổ họng, không có hơi bật ra, nghe như 'đ' gấp: 딸 (ttal).", "Chỉ khác âm đầu là đã thành từ khác nghĩa hoàn toàn."],
  ex: [["달","dal","Mặt trăng","thường"],["탈","tal","Mặt nạ","bật hơi"],["딸","ttal","Con gái","căng"],["불","bul","Lửa","thường"],["풀","pul","Cỏ","bật hơi"],["뿔","ppul","Cái sừng","căng"],["사다","sada","Mua","thường"],["싸다","ssada","Rẻ","căng"]],
  sets: [[["달","dal","Mặt trăng"],["탈","tal","Mặt nạ"],["딸","ttal","Con gái"]],[["불","bul","Lửa"],["풀","pul","Cỏ"],["뿔","ppul","Cái sừng"]],[["자다","jada","Ngủ"],["차다","chada","Lạnh, đá"],["짜다","jjada","Mặn"]],[["사다","sada","Mua"],["싸다","ssada","Rẻ"]]], qa: [] },
{ id: "vowel", t: "Nguyên âm ghép", k: "이중모음", intro: "Nguyên âm ghép là các nguyên âm kết hợp từ hai nguyên âm đơn. Nhóm ㅘ ㅝ ㅟ đọc trượt từ 'u/o' sang nguyên âm sau.",
  rules: ["ㅐ và ㅔ ngày nay gần như đọc giống nhau; phân biệt khi viết chứ ít khi khi nói.", "ㅘ (wa), ㅝ (wo), ㅟ (wi): trượt từ ㅗ/ㅜ sang nguyên âm sau.", "ㅚ thường đọc như 'we': 회사 (hoesa).", "ㅢ có ba cách đọc: ui khi đứng đầu, i khi đứng sau phụ âm (희), e khi là trợ từ sở hữu (친구의)."],
  ex: [["과일","gwail","Trái cây","ㅘ"],["뭐","mwo","Cái gì","ㅝ"],["위","wi","Trên","ㅟ"],["회사","hoesa","Công ty","ㅚ"],["왜","wae","Tại sao","ㅙ"],["의사","uisa","Bác sĩ","ㅢ"],["의자","uija","Ghế","ㅢ"]],
  sets: [[["개","gae","Con chó"],["게","ge","Con cua"]],[["불","bul","Lửa"],["벌","beol","Con ong, hình phạt"]],[["눈","nun","Mắt, tuyết"],["논","non","Ruộng lúa"]],[["위","wi","Trên"],["의","ui","Của"]]], qa: [] },
{ id: "nasal", t: "Biến âm mũi", k: "비음화", intro: "Khi patchim k, t, p đứng trước ㄴ hoặc ㅁ, nó bị đổi thành âm mũi tương ứng (ng, n, m).",
  rules: ["ㄱ + ㄴ/ㅁ → ng: 한국말 viết hanguk-mal nhưng đọc hangungmal.", "ㅂ + ㄴ/ㅁ → m: 감사합니다 viết hapnida nhưng đọc hamnida.", "ㄷ, ㅅ, ㅆ... + ㄴ/ㅁ → n: 있는 đọc inneun.", "Đọc theo âm thực tế sẽ nghe tự nhiên hơn nhiều."],
  ex: [["한국말","hangungmal","Tiếng Hàn","ㄱ + ㅁ → ng"],["감사합니다","gamsahamnida","Cảm ơn","ㅂ + ㄴ → m"],["입니다","imnida","Là (trang trọng)","ㅂ + ㄴ → m"],["먹는","meongneun","Đang ăn","ㄱ + ㄴ → ng"],["십만","simman","Một trăm nghìn","ㅂ + ㅁ → m"],["작년","jangnyeon","Năm ngoái","ㄱ + ㄴ → ng"]],
  sets: [], qa: [["감사합니다","gamsahamnida",["gamsahabnida","gamsahapnida"]],["한국말","hangungmal",["hangukmal","hangugmal"]],["입니다","imnida",["ipnida","ibnida"]],["먹는","meongneun",["meokneun","meogneun"]],["십만","simman",["sipman","sibman"]]] }
];
