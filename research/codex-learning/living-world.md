# 11 · Khi khách quen đứng bên kia quầy

[Thử trước khi đọc lời giải](quay.html) · [Tóm tắt](TOM-TAT.md) · [Danh mục](README.md)

**Đề xuất để thử** — Cho một người khách quay lại với mục đích riêng. Họ nhớ việc ta từng làm, còn điều họ cần hôm nay phải nghe hoặc đọc mới biết. Một chiếc ghế đặt đúng chỗ có thể kể được chuyện hôm qua. Nếu nó còn chỉ luôn đáp án hôm nay, ta mất cơ hội biết người chơi có hiểu câu hay không.

Đây là nghiên cứu thiết kế độc lập. Chưa thử với người học, chưa chốt cốt truyện hoặc kế hoạch cho Claude. Không cần giả định rằng mô phỏng cả làng sẽ hữu ích hơn viết kỹ một cuộc gặp.

## Đối chiếu với game

Mốc đọc [cc49c94 trên nhánh stage-8](https://github.com/minhha-online/chinese-learn-game/tree/cc49c94f760442bef178aca35c4a219030a56a21). Mốc này khác bản 6ea8a0c trong các báo cáo cũ. Tên nhánh và ghi chú phiên làm việc không xác nhận Stage 1 đã được nghiệm thu.

- [Mã chợ đêm](https://github.com/minhha-online/chinese-learn-game/blob/cc49c94f760442bef178aca35c4a219030a56a21/src/stages/market.ts) đưa 茶, 包子, 鸡蛋, 买, 卖 và 两 vào CHAPTER1. Lời hướng dẫn nối tiền với mua và hàng với bán. Đây là phản hồi trực quan tốt cho lần gặp đầu. Nếu tiền luôn lộ trước khi chọn, người chơi có thể bỏ qua động từ. Đây là nguy cơ cần quan sát, chưa phải lỗi đã tái hiện.
- [Ghi chú Session 4](https://github.com/minhha-online/chinese-learn-game/blob/cc49c94f760442bef178aca35c4a219030a56a21/design/land-1-plan.md) mô tả mục tiêu 100 đồng qua phà và trò Bát Giới mua bánh của khách bằng ghế. Cơ hội còn bỏ ngỏ trong tình huống này là theo dấu chiếc ghế sau chuyến phà. Đừng lấy ghế làm hình phạt vĩnh viễn cho một lần nghe sai.
- [Here](https://github.com/minhha-online/chinese-learn-game/blob/cc49c94f760442bef178aca35c4a219030a56a21/src/play/here.ts) có tick, draw và probe tùy chọn theo địa điểm. Quan sát được vật di chuyển chưa chứng minh thế giới nhớ gì sau khi đổi cảnh. Cần thử rời chợ, tải lại và quay về. Phạm vi đọc trên không đủ kết luận toàn game thiếu ký ức NPC.

Khác với [cảm xúc](storytelling.md), [động lực](motivation.md) và [ngữ pháp](grammar.md), câu hỏi lần này là **thông tin nào được phép giữ nguyên qua nhiều lần gặp, thông tin nào phải thay đổi để tiếng Trung vẫn cần thiết?**

## Bằng chứng và giới hạn

| Nguồn | Có căn cứ | Suy luận cần thử trong game |
|---|---|---|
| [Smith & Vela, 2001](https://doi.org/10.3758/BF03196157), tổng quan và phân tích gộp về trí nhớ theo bối cảnh | Bối cảnh môi trường có thể hỗ trợ nhớ lại. Tác động phụ thuộc các tín hiệu khác lúc học và lúc nhớ. | Giữ gương mặt quen để hỗ trợ lúc đầu, sau đó đổi người và địa điểm riêng từng bước. Chưa biết cảnh 3D nào gây phụ thuộc. |
| [Karpicke & Roediger, 2008](https://doi.org/10.1126/science.1152408), thí nghiệm từ vựng ngoại ngữ | Trong điều kiện nghiên cứu, tiếp tục truy hồi sau lần đúng đầu giúp nhớ lâu hơn. Học lại đơn thuần sau lần đúng không đem lại cùng lợi ích. | Sau khi đóng quầy, tự viết lời nhắn cho người giao hàng. Chọn đúng giữa hai nút chưa đo được tự viết. |
| [Cepeda và cộng sự, 2006](https://doi.org/10.1037/0033-2909.132.3.354), tổng hợp thực nghiệm | Khoảng cách giữa các lần học có quan hệ với thời gian cần duy trì trí nhớ. | Một đêm trôi qua trong vài giây chỉ tạo nhịp truyện. Ghi thời gian thực giữa các lần dùng từ. Không suy ra một lịch tối ưu cho mọi người. |
| [Swain & Lapkin, 1995](https://doi.org/10.1093/applin/16.3.371), nghiên cứu quá trình tạo lời viết ở người học tiếng Pháp | Khi tự diễn đạt, người học có thể nhận ra điều mình chưa biết và thử sửa. | Cho so lời nhắn với cách viết tự nhiên sau khi gửi. Chưa có căn cứ rằng một mẫu câu phù hợp với mọi người mới học tiếng Trung. |

Về gắn bó, [Bopp và cộng sự, 2019, *Exploring Emotional Attachment to Game Characters*](https://scholar.google.com/scholar?q=Bopp+Exploring+Emotional+Attachment+to+Game+Characters) nghiên cứu trải nghiệm do người chơi thuật lại. Có nhiều cách quan tâm đến nhân vật. Việc thương một người, thích khả năng của họ và tò mò về bí mật của họ có thể dẫn đến cùng một lượt quay lại. Không thể từ số lượt đó suy ra tình cảm hoặc năng lực ngoại ngữ.

## Ba tiền lệ thương mại

- [Stardew Valley · lịch Leah](https://stardewvalleywiki.com/Leah) cho phép học thói quen qua mùa và thời tiết. Mượn khả năng dự đoán nơi gặp. Tránh cảnh người mới tra wiki chỉ để tìm người giao bài. Cho phép hỏi ở quầy, gửi giấy hoặc hẹn lại miễn phí.
- [Hades · Supergiant](https://www.supergiantgames.com/games/hades/) biến việc về nhà sau nhiều lượt chơi thành cơ hội gặp lại dàn nhân vật. Mượn cách để thất bại cũng mở lời thoại có ý nghĩa. Nếu ba chuyện cùng xảy ra, ưu tiên lời hẹn chưa xong, rồi sự kiện mới, cuối cùng mới đến câu chào. Đừng buộc chơi thua để lấy từ còn thiếu.
- [The Legend of Zelda: Majora’s Mask · sổ tay](https://zeldawiki.wiki/wiki/Bombers%27_Notebook) gắn nhân vật với lịch và biến cố trong chu kỳ ba ngày. Mượn cách ghi lại điều người chơi đã phát hiện. Đồng hồ đếm ngược dễ cạnh tranh với thời gian giải mã tiếng Trung. Khi đọc, nghe lại hoặc mở trợ giúp, cho cuộc gặp chờ.

Đây là quan sát cơ chế, không phải bằng chứng chúng cải thiện học tập. Chỉ nên giữ lịch nếu người chơi có thể giải thích vì sao nhân vật đổi chỗ và có cách gặp lại hợp lý.

## Một câu chuyện có thể chơi thử bằng giấy

A Lan bán trứng sáng sớm, chiều đi đón cha ở bến, tối mua bánh về nhà. Cô muốn cha nghỉ chân nhưng ông thích tự đi chợ. Người chơi có thể cho mượn ghế hoặc đi cùng ông. Hai cách đều thể hiện quan tâm. Ông có quyền nói mình muốn gì.

| Lần gặp | Thứ người chơi nhìn thấy | Điều còn thiếu và hành động |
|---|---|---|
| Tối đầu, quầy bánh | Bát Giới tập ngồi xổm vì quầy chỉ còn một ghế. A Lan nhìn về bến. | 我要两个包子。Wǒ yào liǎng ge bāozi. Tôi muốn hai bánh bao. / I’d like two buns. Chọn món và số lượng. Cho thấy bánh sau khi chọn. |
| Sau khi giao hàng | Cha cô tới. Có hai cách giúp, được dịch đầy đủ vì đây là lựa chọn tình cảm. | Nếu cho mượn ghế, lần sau chân ghế được quấn dây cho khỏi cập kênh. Nếu đi cùng, ông dạy đường tắt, rồi chờ ta ở lối đó. Cả hai đường đều dẫn tới cùng cơ hội học. |
| Sáng khác, trời mưa | Quầy trống, vệt bánh xe dẫn tới mái hiên. Dưới mái hiên có hai sạp. | 我在桥下。Wǒ zài qiáo xià. Tôi ở dưới cầu. / I’m under the bridge. Chỉ dùng khi đã học 桥 và 下 hoặc cho học ngay. Dấu xe giúp tìm vùng, lời nhắn phân biệt dưới cầu với đầu cầu. |
| Gặp lại bên phà | A Lan và ta đều có trứng và tiền. Chưa ai chìa tay. | 我卖鸡蛋。Wǒ mài jīdàn. Tôi bán trứng. / I sell eggs. Ta đưa tiền. Nếu cô nói 我买鸡蛋, ta đưa trứng. Đổi vai theo nhu cầu có thật, chẳng hạn sáng bán hàng, hôm sau mua thêm cho bữa cơm. |
| Vài ngày thực sau, quán khác | Người lạ nhờ viết biển cho quầy bán trứng. Không có bảng từ. | Tự viết 卖鸡蛋 trên giấy hoặc gõ. Sau đó mới hiện mẫu. Gõ bằng bộ gõ có gợi ý và tự viết tay là hai bằng chứng khác nhau. |

**Kiểm tra logic cảnh mưa.** Nếu mái hiên chỉ có một điểm tương tác thì vệt bánh xe đã giải hết câu đố. Để người học tìm được cả hai sạp bằng mắt, một ở đầu cầu, một dưới gầm cầu. Khi chưa biết 桥, cho chạm vào cầu để nghe tên. Ghi nhận trợ giúp, vẫn cho đi tiếp.

**Ký ức có giới hạn.** Ông nhớ ai đi cùng mình. A Lan chỉ cảm ơn khi chứng kiến hoặc được ông kể. Nếu ghế đã trả, lời thoại chuyển sang hỏi ghế còn lung lay không. Không tự suy ra người chơi keo kiệt khi họ chọn đi bộ. Nếu họ vắng mặt một tháng, chỉ tóm lại lời hẹn còn hiệu lực. Không trừ tình cảm, không làm ông ốm vì người chơi nghỉ học.

**Sửa sai có ích.** Khi hai bên cùng chìa tiền, Bát Giới hỏi “Thế ai mang trứng?” Cho nghe lại câu, rồi xem chữ, rồi mới giải nghĩa. Đảo vị trí hai nút ở lần sau. Nếu người chơi cố tình gây cười, hỏi trước xem họ dự đoán ai sẽ cầm trứng. Đừng suy ra năng lực chỉ từ hành động gây cười.

## Cùng một người, nhiều mức ngôn ngữ

Giữ tính cách thẳng thắn và mục tiêu bán trứng. Điều chỉnh theo kỹ năng đang dùng. Người đọc tốt vẫn có thể cần câu nghe ngắn.

| Điều đã làm được | A Lan nói | Việc thật cần làm |
|---|---|---|
| Mới gặp từ | 鸡蛋。Jīdàn. Trứng. / Eggs. | Chạm nghe, xem vật, không chấm. |
| Nhận ra món | 我卖鸡蛋。Tôi bán trứng. / I sell eggs. | Chọn hướng trao đổi. |
| Đã phân biệt mua và bán | 今天我卖鸡蛋，明天我买鸡蛋。Hôm nay tôi bán trứng, mai tôi mua trứng. / Today I sell eggs, tomorrow I buy them. | Ghi lịch giao trứng cho ngày mai. |
| Hiểu lời nhờ gián tiếp | 鸡蛋快卖完了，能帮我留两个吗？Trứng sắp bán hết rồi, giữ giúp tôi hai quả được không? / The eggs are almost sold out. Could you set two aside for me? | Ngừng bán khi còn hai quả và tự viết lời nhắn cho ca sau. |

Ở dòng cuối A Lan nhờ người đang trông quầy giữ trứng cho mình. Cho phép câu trả lời ngắn và nhiều cách diễn đạt. Một lời nhờ khéo cần ngữ cảnh xã hội. Không dùng số chữ để tự động suy ra cấp HSK. Khi nghe, cho phát lại không giới hạn, tách lượt có phụ đề. Khi đọc, có pinyin và tiếng Việt theo yêu cầu. Không cần micrô.

## Kiểm toán cơ hội và kiểm tra giả thuyết

[Bảng cũ](coverage.tsv) ghi 茶 hsk1_0017, 两 hsk1_0111, 今天 hsk1_0094 và 明天 hsk1_0129. Hai từ chỉ ngày được xếp Stage 6 trong bảng đó. Vì vậy câu về ngày mai phù hợp để **quay lại** chợ sau khi học ngày tháng. Không bắt người mới qua Stage 4 bằng câu ấy.

Với từng ID được giao, kiểm riêng các cột đã gặp, cần hiểu để hành động, tự tạo không gợi ý, kiểm tra trễ và áp dụng ở nơi khác. Tính độ phủ từng cột bằng số ID duy nhất có bằng chứng chia tổng ID được giao ở phiên bản đang xét. Lập danh sách thiếu theo từng nhánh chơi. Nếu chỉ nhánh cho mượn ghế có 两, nhánh đi bộ có thể nhờ mang hai bánh. Đừng cộng hai nhánh để tuyên bố một người đã học đủ. Chưa kiểm toán lại toàn bộ HSK.

**Thử nghiệm sau khi có bản chơi phù hợp**

1. Lần đầu thử với người mới Việt Nam, quan sát họ tìm A Lan, kể lại ai nhớ chuyện gì và dự đoán hướng chuyển hàng. Cho phép giải thích bằng tiếng Việt. Ghi riêng lỗi điều khiển, hiểu sai vai, không nhận âm và chủ ý đùa.
2. So sánh hai phiên bản cùng số câu, từ, phần thưởng, thời gian và lần truy hồi. Bản A có ghế được sửa vì người chơi cho mượn. Bản B có ghế tương tự do chủ quầy sửa độc lập. Đảo thứ tự và bộ từ giữa người chơi. Hỏi họ có nhận thấy quan hệ nhân quả. Nếu không, chưa kiểm tra được tác dụng của ký ức.
3. Sau khoảng một tuần, đo tự viết trước khi lộ đáp án. Dùng các mục tương đương khác cho nghe giọng mới và đọc biển ở nơi lạ. Ghi số đúng lần đầu trên tổng lượt thử, mức trợ giúp và người không quay lại riêng. Một tuần là mốc thử, không phải chuẩn thành thạo.
4. Đo riêng lượt tự quay lại khi không thưởng và lý do. Nếu người chơi nhớ chiếc ghế nhưng đảo 买/卖, giữ cảnh và sửa cách dạy vai. Nếu chỉ đúng khi có A Lan, thử cùng giọng ở cảnh khác rồi đổi giọng ở cảnh cũ. Nếu tìm đường tốn nhiều thời gian hơn giao dịch, thử biển chỉ đường trước khi thêm lịch phức tạp.

**Phản ví dụ quan trọng** — Người chơi có thể tự hào vì tìm đúng đường nhờ dấu xe. Đó là thành công khám phá. Chỉ ghi nhận hiểu 下 khi đổi lời nhắn mà giữ nguyên dấu xe khiến họ đổi nơi tìm đúng hướng. Demo bên cạnh minh họa phép thử tương tự cho 买 và 卖. Một vài lượt đúng vẫn có thể do đoán.

**Nghiên cứu 12 đề xuất** — Làm sao dạy người mới tự cứu cuộc hội thoại khi chỉ hiểu một phần? So sánh xin nhắc lại, xác nhận một chi tiết, diễn đạt lại và mở bản dịch. Đánh giá bằng việc giải quyết được hiểu nhầm mới, không yêu cầu nói.
