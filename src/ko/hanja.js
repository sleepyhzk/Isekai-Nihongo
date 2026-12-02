// Từ Hán-Hàn: "từ Hàn|chữ Hán|âm Hán Việt (mỗi âm tiết một chữ)|nghĩa". Thêm từ mới chỉ cần thêm một dòng.
export const HW = [
["Nơi chốn",`학교|學校|học hiệu|trường học
은행|銀行|ngân hàng|ngân hàng
병원|病院|bệnh viện|bệnh viện
회사|會社|hội xã|công ty
공원|公園|công viên|công viên
식당|食堂|thực đường|nhà hàng, quán ăn
약국|藥局|dược cục|hiệu thuốc
도서관|圖書館|đồ thư quán|thư viện
대학|大學|đại học|đại học
공항|空港|không cảng|sân bay
시장|市場|thị trường|chợ
백화점|百貨店|bách hóa điếm|trung tâm bách hóa
편의점|便宜店|tiện nghi điếm|cửa hàng tiện lợi`],
["Trường học",`학생|學生|học sinh|học sinh, sinh viên
선생|先生|tiên sinh|thầy cô
교실|敎室|giáo thất|phòng học
교수|敎授|giáo thụ|giáo sư
수업|授業|thụ nghiệp|giờ học
시험|試驗|thí nghiệm|kỳ thi
숙제|宿題|túc đề|bài tập về nhà
공부|工夫|công phu|việc học
졸업|卒業|tốt nghiệp|tốt nghiệp
입학|入學|nhập học|nhập học
질문|質問|chất vấn|câu hỏi
대답|對答|đối đáp|câu trả lời
설명|說明|thuyết minh|giải thích
연습|練習|luyện tập|luyện tập
발음|發音|phát âm|phát âm`],
["Đời sống",`가족|家族|gia tộc|gia đình
전화|電話|điện thoại|điện thoại
번호|番號|phiên hiệu|số (thứ tự)
숫자|數字|số tự|con số
생일|生日|sinh nhật|sinh nhật
주말|週末|chu mạt|cuối tuần
요일|曜日|diệu nhật|thứ trong tuần
시간|時間|thời gian|thời gian
음식|飲食|ẩm thực|món ăn
운동|運動|vận động|tập thể thao
영화|映畫|ánh họa|phim
음악|音樂|âm nhạc|âm nhạc
사진|寫眞|tả chân|ảnh
여행|旅行|lữ hành|du lịch
약속|約束|ước thúc|cuộc hẹn
준비|準備|chuẩn bị|chuẩn bị
가격|價格|giá cách|giá cả`],
["Giao thông",`지하철|地下鐵|địa hạ thiết|tàu điện ngầm
자동차|自動車|tự động xa|ô tô
비행기|飛行機|phi hành cơ|máy bay
기차|汽車|khí xa|tàu hỏa
교통|交通|giao thông|giao thông
주소|住所|trú sở|địa chỉ`],
["Xã hội và văn hóa",`한국|韓國|Hàn quốc|Hàn Quốc
한국어|韓國語|Hàn quốc ngữ|tiếng Hàn
외국|外國|ngoại quốc|nước ngoài
문화|文化|văn hóa|văn hóa
역사|歷史|lịch sử|lịch sử
경제|經濟|kinh tế|kinh tế
사회|社會|xã hội|xã hội
결혼|結婚|kết hôn|kết hôn
신문|新聞|tân văn|báo`]
];
// HJ: [từ Hàn, chữ Hán, âm Hán Việt, nghĩa, nhóm]
export const HJ = HW.flatMap(([g, t]) => t.split("\n").map(l => { const [k, h, hv, v] = l.split("|"); return [k, h, hv, v, g]; }));
// Chữ Hán đơn: suy ra từ các từ có số âm tiết Hàn = số chữ Hán = số âm Hán Việt
export const HCH = (() => {
  const m = new Map();
  HJ.forEach(([k, h, hv, v]) => {
    const hs = [...h], ks = [...k], vs = hv.split(" ");
    if (hs.length !== ks.length || hs.length !== vs.length) return;
    hs.forEach((c, i) => { const key = c + ks[i], e = m.get(key) || { c, um: ks[i], hv: vs[i].toLowerCase(), words: [] }; if (!e.words.includes(k)) e.words.push(k); m.set(key, e); });
  });
  return [...m.values()];
})();
