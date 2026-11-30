// Dữ liệu tiếng Hàn. Cùng kiểu với vocab.js / data.js của phần tiếng Nhật: mỗi dòng ngăn cách bằng "|".
// Thêm từ/câu mới chỉ cần thêm một dòng đúng định dạng.

// [chữ, cách đọc, âm tiết mẫu, romaji]
export const CONS = [["ㄱ","g / k","가","ga"],["ㄴ","n","나","na"],["ㄷ","d / t","다","da"],["ㄹ","r / l","라","ra"],["ㅁ","m","마","ma"],["ㅂ","b / p","바","ba"],["ㅅ","s","사","sa"],["ㅇ","câm / ng","아","a"],["ㅈ","j","자","ja"],["ㅊ","ch","차","cha"],["ㅋ","k bật hơi","카","ka"],["ㅌ","t bật hơi","타","ta"],["ㅍ","p bật hơi","파","pa"],["ㅎ","h","하","ha"]];
// [chữ, cách đọc (gần giống tiếng Việt), âm tiết mẫu]
export const VOW = [["ㅏ","a","아"],["ㅓ","eo (ơ)","어"],["ㅗ","o (ô)","오"],["ㅜ","u","우"],["ㅡ","eu (ư)","으"],["ㅣ","i","이"],["ㅐ","ae (e)","애"],["ㅔ","e (ê)","에"],["ㅑ","ya","야"],["ㅕ","yeo (yơ)","여"],["ㅛ","yo (yô)","요"],["ㅠ","yu","유"]];
// Chỉ số trong bảng Unicode Hangul (dùng để ghép phụ âm + nguyên âm thành âm tiết), cùng thứ tự với CONS và VOW
export const CL = [0,2,3,5,6,7,9,11,12,14,15,16,17,18];
export const VL = [0,4,8,13,18,20,1,5,2,6,12,17];

// Từ vựng theo chủ đề: [tên chủ đề, các dòng "chữ Hàn|romaji|nghĩa|câu ví dụ|nghĩa câu ví dụ"]
export const W = [
["Chào hỏi",`안녕하세요|annyeonghaseyo|Xin chào|안녕하세요, 만나서 반가워요.|Xin chào, rất vui được gặp bạn.
감사합니다|gamsahamnida|Cảm ơn|도와주셔서 감사합니다.|Cảm ơn vì đã giúp tôi.
미안해요|mianhaeyo|Xin lỗi|늦어서 미안해요.|Xin lỗi vì đến muộn.
네|ne|Vâng / Dạ|네, 맞아요.|Vâng, đúng rồi.
아니요|aniyo|Không|아니요, 괜찮아요.|Không, tôi ổn.
안녕히 가세요|annyeonghi gaseyo|Tạm biệt (nói với người đi)||`],
["Gia đình & bạn bè",`엄마|eomma|Mẹ|엄마가 요리해요.|Mẹ nấu ăn.
아빠|appa|Bố|아빠는 회사에 가요.|Bố đi làm.
언니|eonni|Chị (em gái gọi)||
오빠|oppa|Anh (em gái gọi)||
친구|chingu|Bạn bè|친구를 만나요.|Gặp bạn.
나|na|Tôi (thân mật)||`],
["Đồ ăn thức uống",`물|mul|Nước|물을 마셔요.|Uống nước.
밥|bap|Cơm|밥을 먹어요.|Ăn cơm.
김치|gimchi|Kim chi||
커피|keopi|Cà phê|커피를 좋아해요.|Tôi thích cà phê.
맛있어요|masisseoyo|Ngon||
과일|gwail|Trái cây||`],
["Trường học",`학교|hakgyo|Trường học|학교에 가요.|Đi đến trường.
선생님|seonsaengnim|Giáo viên||
학생|haksaeng|Học sinh|저는 학생이에요.|Tôi là học sinh.
책|chaek|Sách|책을 읽어요.|Đọc sách.
공부|gongbu|Việc học|한국어를 공부해요.|Học tiếng Hàn.
이름|ireum|Tên|이름이 뭐예요?|Tên bạn là gì?`],
["Đời sống",`한국|hanguk|Hàn Quốc||
집|jip|Nhà|집에 있어요.|Ở nhà.
고양이|goyangi|Mèo|고양이가 있어요.|Có con mèo.
강아지|gangaji|Cún con||
사랑|sarang|Tình yêu||
좋아요|joayo|Thích / Tốt||`]
];

// Từ Hán-Hàn: [từ Hàn, chữ Hán, âm Hán Việt, nghĩa]
export const HJ = [["학교","學校","học hiệu","trường học"],["학생","學生","học sinh","học sinh"],["선생","先生","tiên sinh","thầy cô"],["대학","大學","đại học","đại học"],["전화","電話","điện thoại","điện thoại"],["시간","時間","thời gian","thời gian"],["한국","韓國","Hàn quốc","Hàn Quốc"],["운동","運動","vận động","tập thể thao"],["음식","飲食","ẩm thực","đồ ăn"],["가족","家族","gia tộc","gia đình"],["도서관","圖書館","đồ thư quán","thư viện"],["공부","工夫","công phu","việc học"]];

// Ngữ pháp: [mẫu câu, nghĩa ngắn, giải thích, [[câu Hàn, nghĩa], ...]]
export const GR = [
["N + 이에요 / 예요","Là (lịch sự)","Danh từ có patchim (phụ âm cuối) thì dùng 이에요; không có patchim thì dùng 예요.",[["학생이에요.","Tôi là học sinh."],["친구예요.","Là bạn."]]],
["N + 은 / 는","Trợ từ chủ đề","Có patchim → 은, không có → 는. Giống \"còn về…, thì…\" trong tiếng Việt.",[["저는 학생이에요.","Tôi là học sinh."],["물은 시원해요.","Nước thì mát."]]],
["N + 이 / 가","Trợ từ chủ ngữ","Có patchim → 이, không có → 가. Nhấn vào người hoặc vật làm hành động.",[["고양이가 있어요.","Có con mèo."],["친구가 와요.","Bạn đến."]]],
["N + 을 / 를","Trợ từ tân ngữ","Có patchim → 을, không có → 를. Đứng sau thứ bị tác động.",[["물을 마셔요.","Uống nước."],["커피를 마셔요.","Uống cà phê."]]],
["N + 에 가요 / 에 있어요","Đến / ở (nơi chốn)","Trợ từ 에 chỉ nơi đến hoặc nơi tồn tại.",[["학교에 가요.","Đi đến trường."],["집에 있어요.","Ở nhà."]]],
["있어요 / 없어요","Có / Không có","Dùng cho vật, người, và cả khái niệm như thời gian, tiền.",[["시간이 있어요.","Tôi có thời gian."],["돈이 없어요.","Tôi không có tiền."]]],
["V + 아요 / 어요","Đuôi động từ lịch sự","Gốc động từ + 아요/어요. Dùng hàng ngày với người lớn tuổi, người mới quen.",[["가요.","Đi."],["먹어요.","Ăn."],["공부해요.","Học bài."]]]
];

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
Cần giúp|모르겠어요|moreugesseoyo|Tôi không hiểu / không biết`;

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
["학교___ 가요.",["에","를","이","은"],"에","에 chỉ nơi đến: 학교에 가요 (đi đến trường)."]
];
