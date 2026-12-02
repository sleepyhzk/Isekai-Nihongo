// Lộ trình Sơ cấp 1 (bám khung các giáo trình chuẩn như Sejong Korean 세종한국어 1A-1B; nội dung do mình tự soạn, không sao chép từ sách).
// Mỗi bài: n = số bài, t = tên, k = tên tiếng Hàn, goal = mục tiêu,
// w = từ vựng (dòng "chữ Hàn|romaji|nghĩa|câu ví dụ|nghĩa câu ví dụ"),
// gr = ngữ pháp [mẫu câu, nghĩa ngắn, giải thích, [[câu Hàn, nghĩa], ...]],
// d = hội thoại (dòng "vai|câu Hàn|romaji|nghĩa").
export const LESSONS = [
{ n: 1, t: "Giới thiệu bản thân", k: "자기소개", goal: "Chào hỏi, nói tên, quốc tịch, nghề nghiệp.",
w: `저|jeo|Tôi (lịch sự)|저는 민이에요.|Tôi là Min.
이름|ireum|Tên||
사람|saram|Người|저는 베트남 사람이에요.|Tôi là người Việt Nam.
학생|haksaeng|Học sinh, sinh viên|저는 학생이에요.|Tôi là sinh viên.
선생님|seonsaengnim|Giáo viên||
회사원|hoesawon|Nhân viên công ty||
의사|uisa|Bác sĩ||
한국|hanguk|Hàn Quốc||
베트남|beteunam|Việt Nam||
반가워요|bangawoyo|Rất vui (được gặp)|만나서 반가워요.|Rất vui được gặp bạn.`,
gr: [["N + 이에요 / 예요", "Là (lịch sự)", "Danh từ có patchim (phụ âm cuối) thì dùng 이에요; không có patchim thì dùng 예요.", [["학생이에요.", "Tôi là học sinh."], ["의사예요.", "Tôi là bác sĩ."]]],
["N + 은 / 는", "Trợ từ chủ đề", "Có patchim thì dùng 은, không có thì dùng 는. Giống 'còn về…, thì…' trong tiếng Việt.", [["저는 민이에요.", "Tôi là Min."], ["저는 베트남 사람이에요.", "Tôi là người Việt Nam."]]]],
d: `A|안녕하세요? 저는 민이에요.|annyeonghaseyo? jeoneun minieyo.|Xin chào. Tôi là Min.
B|안녕하세요? 저는 지수예요.|annyeonghaseyo? jeoneun jisuyeyo.|Xin chào. Tôi là Jisu.
A|지수 씨는 한국 사람이에요?|jisu ssineun hanguk saramieyo?|Jisu là người Hàn Quốc phải không?
B|네, 한국 사람이에요. 민 씨는요?|ne, hanguk saramieyo. min ssineunyo?|Vâng, tôi là người Hàn. Còn Min?
A|저는 베트남 사람이에요. 학생이에요.|jeoneun beteunam saramieyo. haksaengieyo.|Tôi là người Việt Nam. Tôi là sinh viên.
B|만나서 반가워요.|mannaseo bangawoyo.|Rất vui được gặp bạn.` },

{ n: 2, t: "Địa điểm", k: "장소", goal: "Nói đi đâu, làm gì ở đâu; hỏi địa điểm.",
w: `학교|hakgyo|Trường học|학교에 가요.|Đi đến trường.
회사|hoesa|Công ty||
집|jip|Nhà|집에 있어요.|Ở nhà.
식당|sikdang|Nhà hàng, quán ăn||
병원|byeongwon|Bệnh viện||
은행|eunhaeng|Ngân hàng||
가게|gage|Cửa hàng||
공원|gongwon|Công viên||
도서관|doseogwan|Thư viện|도서관에서 공부해요.|Học ở thư viện.
어디|eodi|Ở đâu||
뭐|mwo|Cái gì|뭐 해요?|Bạn làm gì vậy?`,
gr: [["N + 에 가요 / 와요", "Đi / đến (nơi chốn)", "에 chỉ nơi đến. 가요 là đi, 와요 là đến. Hai động từ này học như từ cố định, bài 5 sẽ giải thích cách chia.", [["은행에 가요.", "Tôi đi đến ngân hàng."], ["친구가 학교에 와요.", "Bạn đến trường."]]],
["N + 에서", "Ở (nơi diễn ra hành động)", "에서 chỉ nơi hành động xảy ra, khác với 에 (nơi đến hoặc nơi tồn tại).", [["도서관에서 공부해요.", "Tôi học ở thư viện."], ["식당에서 먹어요.", "Tôi ăn ở nhà hàng."]]]],
d: `A|어디에 가요?|eodie gayo?|Bạn đi đâu vậy?
B|도서관에 가요.|doseogwane gayo.|Tôi đi thư viện.
A|도서관에서 뭐 해요?|doseogwaneseo mwo haeyo?|Bạn làm gì ở thư viện?
B|공부해요. 민 씨는 어디에 가요?|gongbuhaeyo. min ssineun eodie gayo?|Học bài. Min đi đâu vậy?
A|저는 은행에 가요.|jeoneun eunhaenge gayo.|Tôi đi ngân hàng.` },

{ n: 3, t: "Đồ vật", k: "물건", goal: "Hỏi và nói tên đồ vật ở gần hay xa.",
w: `책|chaek|Sách||
가방|gabang|Cặp, túi||
휴대폰|hyudaepon|Điện thoại di động||
지갑|jigap|Ví||
우산|usan|Ô, dù||
시계|sigye|Đồng hồ||
컴퓨터|keompyuteo|Máy tính||
의자|uija|Ghế||
책상|chaeksang|Bàn học||
이것|igeot|Cái này||
그것|geugeot|Cái đó||
저것|jeogeot|Cái kia||
고마워요|gomawoyo|Cảm ơn (thân mật)||`,
gr: [["이것 / 그것 / 저것", "Cái này / cái đó / cái kia", "이것 ở gần người nói, 그것 ở gần người nghe, 저것 ở xa cả hai.", [["이것은 책이에요.", "Cái này là quyển sách."], ["저것은 뭐예요?", "Cái kia là cái gì?"]]],
["N + 이 / 가 아니에요", "Không phải là N", "Có patchim thì dùng 이 아니에요, không có patchim thì dùng 가 아니에요.", [["이것은 가방이 아니에요.", "Cái này không phải là cặp."], ["저는 의사가 아니에요.", "Tôi không phải là bác sĩ."]]]],
d: `A|이것은 뭐예요?|igeoseun mwoyeyo?|Cái này là cái gì?
B|그것은 우산이에요.|geugeoseun usanieyo.|Cái đó là cái ô.
A|저것도 우산이에요?|jeogeotdo usanieyo?|Cái kia cũng là ô à?
B|아니요, 우산이 아니에요. 가방이에요.|aniyo, usani anieyo. gabangieyo.|Không, không phải ô. Là cái cặp.
A|아, 그래요? 고마워요.|a, geuraeyo? gomawoyo.|À, vậy à? Cảm ơn nhé.` },

{ n: 4, t: "Số và số điện thoại", k: "숫자와 전화번호", goal: "Đọc số Hán-Hàn, hỏi số điện thoại và tuổi.",
w: `전화번호|jeonhwabeonho|Số điện thoại||
번호|beonho|Số (thứ tự)||
나이|nai|Tuổi||
몇|myeot|Mấy, bao nhiêu||
살|sal|Tuổi (đơn vị đếm)||
숫자|sutja|Con số||
영|yeong|Số không (0)||
공|gong|Số không (đọc số điện thoại)||`,
gr: [["N이 / 가 뭐예요?", "N là gì? (hỏi thông tin)", "Dùng để hỏi tên, số điện thoại, nghề nghiệp, v.v.", [["이름이 뭐예요?", "Tên bạn là gì?"], ["전화번호가 뭐예요?", "Số điện thoại của bạn là gì?"]]],
["몇 + 살 / 번", "Mấy tuổi / số mấy", "Hỏi tuổi dùng 몇 살 (trả lời bằng số thuần Hàn). Số điện thoại đọc bằng số Hán-Hàn, số 0 đọc là 공 hoặc 영.", [["몇 살이에요?", "Bạn bao nhiêu tuổi?"], ["스물두 살이에요.", "Tôi 22 tuổi."]]]],
d: `A|이름이 뭐예요?|ireumi mwoyeyo?|Tên bạn là gì?
B|저는 지수예요. 민 씨는 몇 살이에요?|jeoneun jisuyeyo. min ssineun myeot sarieyo?|Tôi là Jisu. Min bao nhiêu tuổi?
A|스물두 살이에요.|seumul du sarieyo.|Tôi 22 tuổi.
B|전화번호가 뭐예요?|jeonhwabeonhoga mwoyeyo?|Số điện thoại của bạn là gì?
A|공일공의 이삼사오의 육칠팔구예요.|gongilgongui isamsaoui yukchilpalguyeyo.|Là 010-2345-6789.` },

{ n: 5, t: "Sinh hoạt hằng ngày", k: "일상생활", goal: "Chia động từ lịch sự và nói về việc hằng ngày.",
w: `먹다|meokda|Ăn|밥을 먹어요.|Tôi ăn cơm.
마시다|masida|Uống|물을 마셔요.|Tôi uống nước.
가다|gada|Đi||
오다|oda|Đến||
보다|boda|Xem, nhìn|영화를 봐요.|Tôi xem phim.
만나다|mannada|Gặp|친구를 만나요.|Tôi gặp bạn.
공부하다|gongbuhada|Học||
일하다|ilhada|Làm việc||
자다|jada|Ngủ||
읽다|ikda|Đọc|책을 읽어요.|Tôi đọc sách.
영화|yeonghwa|Phim||`,
gr: [["V + 아요 / 어요", "Đuôi động từ lịch sự", "Bỏ 다 để lấy gốc động từ. Nguyên âm cuối của gốc là ㅏ hoặc ㅗ thì thêm 아요, còn lại thêm 어요; động từ 하다 thành 해요. Nhiều từ rút gọn: 마시다 thành 마셔요, 보다 thành 봐요.", [["먹어요.", "Ăn."], ["가요.", "Đi."], ["마셔요.", "Uống."], ["공부해요.", "Học bài."]]],
["N + 을 / 를", "Trợ từ tân ngữ", "Có patchim thì dùng 을, không có thì dùng 를. Đứng sau thứ bị tác động.", [["밥을 먹어요.", "Tôi ăn cơm."], ["영화를 봐요.", "Tôi xem phim."]]]],
d: `A|뭐 해요?|mwo haeyo?|Bạn đang làm gì vậy?
B|책을 읽어요. 민 씨는요?|chaegeul ilgeoyo. min ssineunyo?|Tôi đọc sách. Còn Min?
A|저는 영화를 봐요.|jeoneun yeonghwareul bwayo.|Tôi xem phim.
B|친구도 영화를 봐요?|chingudo yeonghwareul bwayo?|Bạn của Min cũng xem phim à?
A|아니요, 친구는 공부해요.|aniyo, chinguneun gongbuhaeyo.|Không, bạn tôi học bài.` },

{ n: 6, t: "Món ăn", k: "음식", goal: "Nói thích hay không thích, phủ định với 안.",
w: `김치|gimchi|Kim chi||
비빔밥|bibimbap|Cơm trộn||
불고기|bulgogi|Thịt bò nướng kiểu Hàn||
라면|ramyeon|Mì gói||
커피|keopi|Cà phê|커피를 좋아해요.|Tôi thích cà phê.
물|mul|Nước||
밥|bap|Cơm||
음식|eumsik|Món ăn, đồ ăn||
맛있다|masitda|Ngon|맛있어요.|Ngon quá.
맵다|maepda|Cay|매워요.|Cay.
좋아하다|joahada|Thích||
싫어하다|sireohada|Ghét, không thích||`,
gr: [["N + 을/를 좋아해요 / 싫어해요", "Thích / không thích N", "Đặt 을/를 sau danh từ rồi thêm 좋아해요 hoặc 싫어해요.", [["김치를 좋아해요.", "Tôi thích kim chi."], ["라면을 싫어해요.", "Tôi không thích mì gói."]]],
["안 + V / A", "Phủ định (không)", "Đặt 안 trước động từ hoặc tính từ. Với động từ dạng N + 하다, đặt 안 trước 해요: 공부 안 해요.", [["커피를 안 마셔요.", "Tôi không uống cà phê."], ["안 매워요.", "Không cay."]]]],
d: `A|한국 음식을 좋아해요?|hanguk eumsigeul joahaeyo?|Bạn thích đồ ăn Hàn không?
B|네, 비빔밥을 좋아해요. 민 씨는요?|ne, bibimbabeul joahaeyo. min ssineunyo?|Vâng, tôi thích bibimbap. Còn Min?
A|저는 김치를 좋아해요. 라면은 안 좋아해요.|jeoneun gimchireul joahaeyo. ramyeoneun an joahaeyo.|Tôi thích kim chi. Mì gói thì không thích.
B|김치는 매워요?|gimchineun maewoyo?|Kim chi có cay không?
A|네, 매워요. 맛있어요.|ne, maewoyo. masisseoyo.|Có, cay. Ngon lắm.` },

{ n: 7, t: "Ngày tháng và thứ", k: "날짜와 요일", goal: "Nói ngày, tháng, thứ và hẹn theo thời gian.",
w: `오늘|oneul|Hôm nay||
내일|naeil|Ngày mai||
어제|eoje|Hôm qua||
월|wol|Tháng||
일|il|Ngày (trong tháng)||
요일|yoil|Thứ (trong tuần)||
주말|jumal|Cuối tuần||
생일|saengil|Sinh nhật||
무슨|museun|Gì, nào||
언제|eonje|Khi nào||`,
gr: [["N + 에 (thời gian)", "Vào lúc…", "Thêm 에 sau từ chỉ thời gian như thứ, ngày, giờ. Không dùng 에 với 오늘, 내일, 어제.", [["토요일에 친구를 만나요.", "Thứ bảy tôi gặp bạn."], ["주말에 공부해요.", "Cuối tuần tôi học."]]],
["월 / 일 (tháng / ngày)", "Đọc ngày tháng", "Dùng số Hán-Hàn: 삼월 (tháng 3), 십오일 (ngày 15). Lưu ý đặc biệt: tháng 6 là 유월, tháng 10 là 시월.", [["오늘은 십이월 오일이에요.", "Hôm nay là ngày 5 tháng 12."], ["생일이 언제예요?", "Sinh nhật bạn khi nào?"]]]],
d: `A|오늘은 무슨 요일이에요?|oneureun museun yoirieyo?|Hôm nay là thứ mấy?
B|오늘은 금요일이에요.|oneureun geumyoirieyo.|Hôm nay là thứ sáu.
A|주말에 뭐 해요?|jumare mwo haeyo?|Cuối tuần bạn làm gì?
B|토요일에 친구를 만나요. 민 씨는요?|toyoire chingureul mannayo. min ssineunyo?|Thứ bảy tôi gặp bạn. Còn Min?
A|저는 일요일에 공부해요.|jeoneun iryoire gongbuhaeyo.|Tôi học vào Chủ nhật.` },

{ n: 8, t: "Giờ giấc", k: "시간", goal: "Đọc giờ, phút và nói khoảng thời gian.",
w: `시|si|Giờ||
분|bun|Phút||
반|ban|Rưỡi (30 phút)||
지금|jigeum|Bây giờ||
아침|achim|Buổi sáng||
점심|jeomsim|Buổi trưa||
저녁|jeonyeok|Buổi tối||
일어나다|ireonada|Thức dậy||
수업|sueop|Giờ học, lớp học||
시작하다|sijakada|Bắt đầu||
끝나다|kkeunnada|Kết thúc||`,
gr: [["시 / 분 (giờ / phút)", "Đọc giờ", "Giờ dùng số thuần Hàn (한 시, 두 시, 세 시…), phút dùng số Hán-Hàn (오 분, 십 분, 삼십 분). 30 phút còn nói là 반 (rưỡi).", [["지금 세 시예요.", "Bây giờ là 3 giờ."], ["두 시 삼십 분이에요.", "Bây giờ là 2 giờ 30."]]],
["N + 부터 N + 까지", "Từ … đến …", "부터 chỉ điểm bắt đầu, 까지 chỉ điểm kết thúc.", [["아홉 시부터 여섯 시까지 일해요.", "Tôi làm việc từ 9 giờ đến 6 giờ."], ["월요일부터 금요일까지 학교에 가요.", "Tôi đi học từ thứ hai đến thứ sáu."]]]],
d: `A|지금 몇 시예요?|jigeum myeot sieyo?|Bây giờ là mấy giờ?
B|지금 여덟 시 삼십 분이에요.|jigeum yeodeol si samsip bunieyo.|Bây giờ là 8 giờ 30.
A|수업은 몇 시에 시작해요?|sueobeun myeot sie sijakaeyo?|Lớp học bắt đầu lúc mấy giờ?
B|아홉 시에 시작해요.|ahop sie sijakaeyo.|Bắt đầu lúc 9 giờ.
A|몇 시에 끝나요?|myeot sie kkeunnayo?|Mấy giờ kết thúc?
B|열두 시에 끝나요.|yeoldu sie kkeunnayo.|Kết thúc lúc 12 giờ.` },

{ n: 9, t: "Giá cả và mua sắm", k: "가격과 쇼핑", goal: "Hỏi giá, gọi mua đồ và đếm số lượng.",
w: `원|won|Won (tiền Hàn)||
얼마|eolma|Bao nhiêu (tiền)||
사과|sagwa|Táo||
우유|uyu|Sữa||
빵|ppang|Bánh mì||
싸다|ssada|Rẻ||
비싸다|bissada|Đắt||
주세요|juseyo|Cho tôi (xin)||
개|gae|Cái (đơn vị đếm)||
카드|kadeu|Thẻ||
현금|hyeongeum|Tiền mặt||
어서 오세요|eoseo oseyo|Mời vào (chào khách)||`,
gr: [["얼마예요? / 원", "Hỏi giá / đơn vị won", "Giá đọc bằng số Hán-Hàn rồi thêm 원: 삼천 원 (3.000 won), 만 오천 원 (15.000 won).", [["이거 얼마예요?", "Cái này bao nhiêu tiền?"], ["오천 원이에요.", "Giá 5.000 won."]]],
["N + 주세요 / 개", "Cho tôi N / đếm cái", "주세요 dùng khi gọi món hoặc mua đồ. Đếm đồ vật: số thuần Hàn + 개 (한 개, 두 개, 세 개).", [["사과 두 개 주세요.", "Cho tôi 2 quả táo."], ["물 주세요.", "Cho tôi nước."]]]],
d: `A|안녕하세요. 어서 오세요.|annyeonghaseyo. eoseo oseyo.|Xin chào. Mời quý khách vào.
B|사과 얼마예요?|sagwa eolmayeyo?|Táo bao nhiêu tiền vậy?
A|한 개에 천오백 원이에요.|han gae-e cheon-obaek wonieyo.|1.500 won một quả.
B|세 개 주세요.|se gae juseyo.|Cho tôi 3 quả.
A|사천오백 원이에요. 카드도 돼요.|sacheon-obaek wonieyo. kadeudo dwaeyo.|4.500 won. Thanh toán thẻ cũng được.` },

{ n: 10, t: "Vị trí", k: "위치", goal: "Nói đồ vật hay địa điểm nằm ở đâu, hỏi đường gần.",
w: `위|wi|Trên||
아래|arae|Dưới||
앞|ap|Trước||
뒤|dwi|Sau||
옆|yeop|Bên cạnh||
안|an|Bên trong||
밖|bak|Bên ngoài||
여기|yeogi|Ở đây||
저기|jeogi|Ở kia||
근처|geuncheo|Gần đây, vùng lân cận||
있다|itda|Có, ở||
없다|eopda|Không có||
실례합니다|sillyehamnida|Xin lỗi (khi làm phiền)||`,
gr: [["N + 이 / 가 있어요 / 없어요", "Có / không có N", "Danh từ chỉ vật hoặc người đứng trước, thêm 이 (có patchim) hoặc 가 (không có patchim), rồi 있어요 hoặc 없어요.", [["가방이 있어요.", "Có cái cặp."], ["시간이 없어요.", "Tôi không có thời gian."]]],
["N + 위 / 아래 / 앞 / 뒤 / 옆 + 에 있어요", "Ở vị trí …", "Danh từ chỉ vị trí đứng sau vật làm mốc, rồi thêm 에: 책상 위에 있어요 (ở trên bàn).", [["지갑이 책상 위에 있어요.", "Cái ví ở trên bàn."], ["은행은 학교 옆에 있어요.", "Ngân hàng ở cạnh trường."]]]],
d: `A|실례합니다. 은행이 어디에 있어요?|sillyehamnida. eunhaengi eodie isseoyo?|Xin lỗi. Ngân hàng ở đâu vậy?
B|저기 병원 옆에 있어요.|jeogi byeongwon yeope isseoyo.|Ở kia, cạnh bệnh viện.
A|이 근처에 있어요?|i geuncheoe isseoyo?|Nó có ở gần đây không?
B|네, 이 근처에 있어요.|ne, i geuncheoe isseoyo.|Vâng, ở gần đây.
A|감사합니다.|gamsahamnida.|Cảm ơn bạn.` }
];
