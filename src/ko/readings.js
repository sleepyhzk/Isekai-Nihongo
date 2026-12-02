// Đoạn văn một người cho Shadowing: mỗi bài một đoạn. Dòng "câu Hàn|romaji|nghĩa".
export const PS = [
{ n: 1, t: "Giới thiệu", lines: `안녕하세요. 제 이름은 민이에요.|annyeonghaseyo. je ireumeun minieyo.|Xin chào. Tên tôi là Min.
저는 베트남 사람이에요.|jeoneun beteunam saramieyo.|Tôi là người Việt Nam.
저는 학생이에요.|jeoneun haksaengieyo.|Tôi là sinh viên.
제 친구는 한국 사람이에요.|je chinguneun hanguk saramieyo.|Bạn của tôi là người Hàn Quốc.
만나서 반가워요.|mannaseo bangawoyo.|Rất vui được gặp bạn.` },
{ n: 2, t: "Đi đâu hôm nay", lines: `저는 학교에 가요.|jeoneun hakgyoe gayo.|Tôi đi đến trường.
학교에서 한국어를 공부해요.|hakgyoeseo hangugeoreul gongbuhaeyo.|Tôi học tiếng Hàn ở trường.
친구는 도서관에 가요.|chinguneun doseogwane gayo.|Bạn tôi đi thư viện.
도서관에서 책을 읽어요.|doseogwaneseo chaegeul ilgeoyo.|Bạn đọc sách ở thư viện.
우리는 식당에서 만나요.|urineun sikdangeseo mannayo.|Chúng tôi gặp nhau ở nhà hàng.` },
{ n: 3, t: "Đồ của tôi", lines: `이것은 제 가방이에요.|igeoseun je gabangieyo.|Cái này là cặp của tôi.
그것은 제 우산이에요.|geugeoseun je usanieyo.|Cái đó là ô của tôi.
저것은 제 휴대폰이 아니에요.|jeogeoseun je hyudaeponi anieyo.|Cái kia không phải điện thoại của tôi.
저것은 친구의 휴대폰이에요.|jeogeoseun chinguui hyudaeponieyo.|Cái kia là điện thoại của bạn tôi.
컴퓨터도 제 거예요.|keompyuteodo je geoyeyo.|Máy tính cũng là của tôi.` },
{ n: 4, t: "Tuổi và số điện thoại", lines: `제 이름은 민이에요.|je ireumeun minieyo.|Tên tôi là Min.
저는 스물두 살이에요.|jeoneun seumul du sarieyo.|Tôi 22 tuổi.
친구는 스물한 살이에요.|chinguneun seumulhan sarieyo.|Bạn tôi 21 tuổi.
제 전화번호는 공일공의 이삼사오의 육칠팔구예요.|je jeonhwabeonhoneun gongilgongui isamsaoui yukchilpalguyeyo.|Số điện thoại của tôi là 010-2345-6789.
친구의 전화번호가 뭐예요?|chinguui jeonhwabeonhoga mwoyeyo?|Số điện thoại của bạn tôi là gì?` },
{ n: 5, t: "Một ngày của tôi", lines: `저는 매일 도서관에 가요.|jeoneun maeil doseogwane gayo.|Mỗi ngày tôi đều đến thư viện.
도서관에서 책을 읽어요.|doseogwaneseo chaegeul ilgeoyo.|Tôi đọc sách ở thư viện.
친구를 만나요.|chingureul mannayo.|Tôi gặp bạn.
친구하고 영화를 봐요.|chinguhago yeonghwareul bwayo.|Tôi xem phim cùng bạn.
그리고 집에서 공부해요.|geurigo jibeseo gongbuhaeyo.|Và tôi học bài ở nhà.` },
{ n: 6, t: "Món tôi thích", lines: `저는 한국 음식을 좋아해요.|jeoneun hanguk eumsigeul joahaeyo.|Tôi thích đồ ăn Hàn Quốc.
비빔밥을 좋아해요.|bibimbabeul joahaeyo.|Tôi thích bibimbap.
김치도 좋아해요.|gimchido joahaeyo.|Tôi cũng thích kim chi.
그렇지만 라면은 안 좋아해요.|geureochiman ramyeoneun an joahaeyo.|Nhưng tôi không thích mì gói.
커피는 매일 마셔요.|keopineun maeil masyeoyo.|Tôi uống cà phê mỗi ngày.` },
{ n: 7, t: "Cuối tuần", lines: `오늘은 금요일이에요.|oneureun geumyoirieyo.|Hôm nay là thứ sáu.
내일은 토요일이에요.|naeireun toyoirieyo.|Ngày mai là thứ bảy.
토요일에 친구를 만나요.|toyoire chingureul mannayo.|Thứ bảy tôi gặp bạn.
일요일에는 집에서 쉬어요.|iryoireneun jibeseo swieoyo.|Chủ nhật tôi nghỉ ngơi ở nhà.
제 생일은 십이월 오일이에요.|je saengireun sibiwol oirieyo.|Sinh nhật tôi là ngày 5 tháng 12.` },
{ n: 8, t: "Lịch của tôi", lines: `저는 일곱 시에 일어나요.|jeoneun ilgop sie ireonayo.|Tôi thức dậy lúc 7 giờ.
여덟 시에 아침을 먹어요.|yeodeol sie achimeul meogeoyo.|Tôi ăn sáng lúc 8 giờ.
아홉 시부터 열두 시까지 수업이 있어요.|ahop sibuteo yeoldu sikkaji sueobi isseoyo.|Tôi có giờ học từ 9 giờ đến 12 giờ.
열두 시 삼십 분에 점심을 먹어요.|yeoldu si samsip bune jeomsimeul meogeoyo.|Tôi ăn trưa lúc 12 giờ 30.
저녁에는 집에서 쉬어요.|jeonyeogeneun jibeseo swieoyo.|Buổi tối tôi nghỉ ngơi ở nhà.` },
{ n: 9, t: "Đi mua sắm", lines: `오늘은 가게에 가요.|oneureun gagee gayo.|Hôm nay tôi đi đến cửa hàng.
사과는 한 개에 천 원이에요.|sagwaneun han gae-e cheon wonieyo.|Một quả táo giá 1.000 won.
사과를 두 개 사요.|sagwareul du gae sayo.|Tôi mua 2 quả táo.
우유도 한 개 사요.|uyudo han gae sayo.|Tôi cũng mua 1 hộp sữa.
모두 삼천 원이에요.|modu samcheon wonieyo.|Tất cả là 3.000 won.` },
{ n: 10, t: "Khu nhà tôi", lines: `제 집은 학교 근처에 있어요.|je jibeun hakgyo geuncheoe isseoyo.|Nhà tôi ở gần trường.
집 앞에 공원이 있어요.|jip ape gongwoni isseoyo.|Trước nhà có công viên.
공원 옆에 은행이 있어요.|gongwon yeope eunhaengi isseoyo.|Cạnh công viên có ngân hàng.
은행 뒤에 식당이 있어요.|eunhaeng dwie sikdangi isseoyo.|Phía sau ngân hàng có nhà hàng.
식당 안에 사람이 많아요.|sikdang ane sarami manayo.|Trong nhà hàng có nhiều người.` }
];
