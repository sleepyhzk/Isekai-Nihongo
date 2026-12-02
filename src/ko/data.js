import { LESSONS } from './lessons.js';
export { LESSONS };
// Dữ liệu tiếng Hàn. Cùng kiểu với vocab.js / data.js của phần tiếng Nhật: mỗi dòng ngăn cách bằng "|".
// Thêm từ/câu mới chỉ cần thêm một dòng đúng định dạng.

// [chữ, cách đọc, âm tiết mẫu, romaji]
export const CONS = [["ㄱ","g / k","가","ga"],["ㄴ","n","나","na"],["ㄷ","d / t","다","da"],["ㄹ","r / l","라","ra"],["ㅁ","m","마","ma"],["ㅂ","b / p","바","ba"],["ㅅ","s","사","sa"],["ㅇ","câm / ng","아","a"],["ㅈ","j","자","ja"],["ㅊ","ch","차","cha"],["ㅋ","k bật hơi","카","ka"],["ㅌ","t bật hơi","타","ta"],["ㅍ","p bật hơi","파","pa"],["ㅎ","h","하","ha"]];
// [chữ, cách đọc (gần giống tiếng Việt), âm tiết mẫu]
export const VOW = [["ㅏ","a","아"],["ㅓ","eo (ơ)","어"],["ㅗ","o (ô)","오"],["ㅜ","u","우"],["ㅡ","eu (ư)","으"],["ㅣ","i","이"],["ㅐ","ae (e)","애"],["ㅔ","e (ê)","에"],["ㅑ","ya","야"],["ㅕ","yeo (yơ)","여"],["ㅛ","yo (yô)","요"],["ㅠ","yu","유"]];
// Chỉ số trong bảng Unicode Hangul (dùng để ghép phụ âm + nguyên âm thành âm tiết), cùng thứ tự với CONS và VOW
export const CL = [0,2,3,5,6,7,9,11,12,14,15,16,17,18];
export const VL = [0,4,8,13,18,20,1,5,2,6,12,17];

export { HJ, HCH } from './hanja.js';

// Giao tiếp: "chủ đề|câu Hàn|romaji|nghĩa"
export const PHR = `Chào hỏi|안녕하세요|annyeonghaseyo|Xin chào
Chào hỏi|안녕히 계세요|annyeonghi gyeseyo|Tạm biệt (nói với người ở lại)
Chào hỏi|처음 뵙겠습니다|cheoeum boepgesseumnida|Rất vui được gặp lần đầu
Chào hỏi|잘 지냈어요?|jal jinaesseoyo?|Dạo này bạn khỏe không?
Giới thiệu|제 이름은 민이에요|je ireumeun minieyo|Tên tôi là Min
Giới thiệu|저는 베트남 사람이에요|jeoneun beteunam saramieyo|Tôi là người Việt Nam
Giới thiệu|한국어를 공부하고 있어요|hangugeoreul gongbuhago isseoyo|Tôi đang học tiếng Hàn
Giới thiệu|잘 부탁드립니다|jal butakdeurimnida|Mong được giúp đỡ
Cảm ơn & xin lỗi|감사합니다|gamsahamnida|Cảm ơn
Cảm ơn & xin lỗi|죄송합니다|joesonghamnida|Xin lỗi (trang trọng)
Cảm ơn & xin lỗi|괜찮아요|gwaenchanayo|Không sao đâu
Mua sắm|얼마예요?|eolmayeyo?|Bao nhiêu tiền vậy?
Mua sắm|이거 주세요|igeo juseyo|Cho tôi cái này
Mua sắm|조금 깎아 주세요|jogeum kkakka juseyo|Giảm giá chút nhé
Mua sắm|카드 돼요?|kadeu dwaeyo?|Thanh toán thẻ được không?
Hỏi đường|화장실이 어디예요?|hwajangsiri eodiyeyo?|Nhà vệ sinh ở đâu?
Hỏi đường|지하철역이 어디예요?|jihacheollyeogi eodiyeyo?|Ga tàu điện ngầm ở đâu?
Ăn uống|잘 먹겠습니다|jal meokgesseumnida|Tôi xin phép ăn
Ăn uống|맛있어요|masisseoyo|Ngon quá
Ăn uống|물 좀 주세요|mul jom juseyo|Cho tôi xin ít nước
Cần giúp|다시 한번 말씀해 주세요|dasi hanbeon malsseumhae juseyo|Xin nói lại một lần nữa
Cần giúp|천천히 말해 주세요|cheoncheonhi malhae juseyo|Xin nói chậm lại
Cần giúp|모르겠어요|moreugesseoyo|Tôi không hiểu / không biết
Chào hỏi|안녕?|annyeong?|Chào (thân mật)
Chào hỏi|오랜만이에요|oraenmanieyo|Lâu rồi không gặp
Chào hỏi|어서 오세요|eoseo oseyo|Mời vào
Chào hỏi|다음에 또 만나요|daeume tto mannayo|Hẹn gặp lại lần sau
Chào hỏi|좋은 하루 보내세요|joeun haru bonaeseyo|Chúc một ngày tốt lành
Chào hỏi|잘 자요|jal jayo|Chúc ngủ ngon
Giới thiệu|어느 나라 사람이에요?|eoneu nara saramieyo?|Bạn là người nước nào?
Giới thiệu|몇 살이에요?|myeot sarieyo?|Bạn bao nhiêu tuổi?
Giới thiệu|무슨 일을 해요?|museun ireul haeyo?|Bạn làm nghề gì?
Giới thiệu|저는 회사원이에요|jeoneun hoesawonieyo|Tôi là nhân viên công ty
Cảm ơn & xin lỗi|고맙습니다|gomapseumnida|Cảm ơn (trang trọng)
Cảm ơn & xin lỗi|천만에요|cheonmaneyo|Không có chi
Cảm ơn & xin lỗi|미안해요|mianhaeyo|Xin lỗi (thân mật)
Cảm ơn & xin lỗi|실례합니다|sillyehamnida|Xin lỗi (khi làm phiền)
Mua sắm|더 싼 거 있어요?|deo ssan geo isseoyo?|Có cái nào rẻ hơn không?
Mua sắm|다른 색 있어요?|dareun saek isseoyo?|Có màu khác không?
Mua sắm|입어 봐도 돼요?|ibeo bwado dwaeyo?|Tôi mặc thử được không?
Mua sắm|영수증 주세요|yeongsujeung juseyo|Cho tôi hóa đơn
Mua sắm|봉투 주세요|bongtu juseyo|Cho tôi túi
Hỏi đường|여기가 어디예요?|yeogiga eodiyeyo?|Đây là đâu vậy?
Hỏi đường|이 길로 쭉 가세요|i gillo jjuk gaseyo|Hãy đi thẳng đường này
Hỏi đường|오른쪽으로 가세요|oreunjjogeuro gaseyo|Hãy rẽ phải
Hỏi đường|왼쪽으로 가세요|oenjjogeuro gaseyo|Hãy rẽ trái
Hỏi đường|택시 타고 싶어요|taeksi tago sipeoyo|Tôi muốn đi taxi
Hỏi đường|여기에서 세워 주세요|yeogieseo sewo juseyo|Xin dừng ở đây
Ăn uống|메뉴 주세요|menyu juseyo|Cho tôi thực đơn
Ăn uống|이거 하나 주세요|igeo hana juseyo|Cho tôi một cái này
Ăn uống|계산해 주세요|gyesanhae juseyo|Xin tính tiền
Ăn uống|안 매운 걸로 주세요|an maeun geollo juseyo|Cho tôi món không cay
Ăn uống|배가 고파요|baega gopayo|Tôi đói bụng
Ăn uống|배불러요|baebulleoyo|Tôi no rồi
Sức khỏe|아파요|apayo|Tôi đau, bị ốm
Sức khỏe|머리가 아파요|meoriga apayo|Tôi đau đầu
Sức khỏe|병원에 가고 싶어요|byeongwone gago sipeoyo|Tôi muốn đi bệnh viện
Điện thoại & hẹn|여보세요|yeoboseyo|Alô
Điện thoại & hẹn|잠깐만 기다려 주세요|jamkkanman gidaryeo juseyo|Xin chờ một chút
Điện thoại & hẹn|내일 시간 있어요?|naeil sigan isseoyo?|Ngày mai bạn có thời gian không?
Điện thoại & hẹn|몇 시에 만날까요?|myeot sie mannalkkayo?|Mấy giờ chúng ta gặp nhau?
Học tập|알겠어요|algesseoyo|Tôi hiểu rồi
Học tập|질문이 있어요|jilmuni isseoyo|Tôi có câu hỏi
Học tập|이게 무슨 뜻이에요?|ige museun tteusieyo?|Cái này nghĩa là gì?
Học tập|한국어로 뭐예요?|hangugeoro mwoyeyo?|Cái này tiếng Hàn là gì?
Học tập|영어 할 수 있어요?|yeongeo hal su isseoyo?|Bạn nói được tiếng Anh không?
Cảm xúc|정말 예뻐요|jeongmal yeppeoyo|Thật là đẹp
Cảm xúc|재미있어요|jaemiisseoyo|Thú vị, vui
Cảm xúc|좋아요|joayo|Tốt, được
Cảm xúc|힘내요|himnaeyo|Cố lên nhé
Cảm xúc|축하해요|chukahaeyo|Chúc mừng`;

// Phụ lục. [chữ Hàn, romaji, ghi chú (có thể rỗng), đặc biệt?]
export const NUM1 = [["하나","hana","1"],["둘","dul","2"],["셋","set","3"],["넷","net","4"],["다섯","daseot","5"],["여섯","yeoseot","6"],["일곱","ilgop","7"],["여덟","yeodeol","8"],["아홉","ahop","9"],["열","yeol","10"],["스물","seumul","20"],["서른","seoreun","30"]];
export const NUM2 = [["일","il","1"],["이","i","2"],["삼","sam","3"],["사","sa","4"],["오","o","5"],["육","yuk","6"],["칠","chil","7"],["팔","pal","8"],["구","gu","9"],["십","sip","10"],["이십","isip","20"],["백","baek","100"],["천","cheon","1.000"],["만","man","10.000"]];
export const DAYS = [["월요일","woryoil","Thứ hai"],["화요일","hwayoil","Thứ ba"],["수요일","suyoil","Thứ tư"],["목요일","mogyoil","Thứ năm"],["금요일","geumyoil","Thứ sáu"],["토요일","toyoil","Thứ bảy"],["일요일","iryoil","Chủ nhật"]];
export const MONTHS = [["일월","irwol","Tháng 1"],["이월","iwol","Tháng 2"],["삼월","samwol","Tháng 3"],["사월","sawol","Tháng 4"],["오월","owol","Tháng 5"],["유월","yuwol","Tháng 6",1],["칠월","chilwol","Tháng 7"],["팔월","palwol","Tháng 8"],["구월","guwol","Tháng 9"],["시월","siwol","Tháng 10",1],["십일월","sibirwol","Tháng 11"],["십이월","sibiwol","Tháng 12"]];
export const COUNTERS = [["개","gae","Cái, đồ vật (số thuần Hàn)"],["명","myeong","Người (số thuần Hàn)"],["살","sal","Tuổi (số thuần Hàn)"],["시","si","Giờ (số thuần Hàn)"],["분","bun","Phút (số Hán-Hàn)"],["원","won","Tiền won (số Hán-Hàn)"]];

// Ngữ pháp luyện nhớ: [câu có chỗ trống, các đáp án, đáp án đúng, giải thích]
export const FB = [
["저___ 학생이에요.",["는","은","가","를"],"는","저 kết thúc bằng nguyên âm (không patchim) nên dùng 는."],
["책___ 읽어요.",["을","를","이","가"],"을","책 có patchim ㄱ nên tân ngữ dùng 을."],
["물___ 마셔요.",["을","를","이","가"],"을","물 có patchim ㄹ nên dùng 을."],
["커피___ 마셔요.",["를","을","은","이"],"를","커피 không có patchim nên dùng 를."],
["친구___ 있어요.",["가","이","를","은"],"가","친구 không có patchim, đóng vai chủ ngữ nên dùng 가."],
["학생___에요.",["이","예","가","를"],"이","학생 có patchim ㅇ nên dùng 이에요."],
["친구___요.",["예","이에","를","은"],"예","친구 không có patchim nên dùng 예요."],
["학교___ 가요.",["에","를","이","은"],"에","에 chỉ nơi đến: 학교에 가요 (đi đến trường)."],
["도서관___ 공부해요.",["에서","에","을","가"],"에서","Hành động diễn ra ở đâu thì dùng 에서: 도서관에서 공부해요 (học ở thư viện)."],
["토요일___ 친구를 만나요.",["에","에서","을","이"],"에","Từ chỉ thời gian đi với 에: 토요일에 (vào thứ bảy)."],
["이것은 가방___ 아니에요.",["이","가","을","는"],"이","가방 có patchim ㅇ nên dùng 이 아니에요."]
];

// ----- Suy ra từ LESSONS: từ vựng theo bài, ngữ pháp theo bài, hội thoại theo bài (cho Shadowing) -----
// W: [tên bài, các dòng từ vựng]   GR: [mẫu câu, nghĩa ngắn, giải thích, ví dụ, số bài]   DL: [số bài, vai, câu Hàn, romaji, nghĩa, nhãn]
export const W = LESSONS.map(l => ["Bài " + l.n + ": " + l.t, l.w]);
export const GR = LESSONS.flatMap(l => l.gr.map(g => [...g, l.n]));
export const DL = LESSONS.flatMap(l => l.d.split("\n").map(x => { const [sp, k, r, v] = x.split("|"); return [l.n, sp, k, r, v, "Bài " + l.n + ": " + l.t + " · " + sp]; }));
