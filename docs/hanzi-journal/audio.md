# Học bằng tai trong Nhật ký Tây Du

**Bổ sung cho [kế hoạch Nhật ký](README.md) · 02/01/2027**  
[Bản nghe thử ngoại tuyến](luyen-nghe.html) · [Dữ liệu âm](#clips) · [Cách tính kết quả](#scores) · [Thứ tự triển khai](#delivery)

Mục tiêu là nghe một câu mới trong game, biết phải làm gì và nhớ được chữ khi cần viết. Ví dụ, người chơi nghe đúng **买** khi đứng riêng nhưng vẫn giao nhầm đồ khi nghe cả câu. Lúc đó bài kế tiếp nên là một yêu cầu mua bán ngắn với món đồ khác. Đọc lại bảng thanh điệu sẽ khó cho biết họ vướng ở đâu.

## Thử ngay trong tám câu

Mở [luyen-nghe.html](luyen-nghe.html) trên GitHub, chọn **Download raw file** và mở tệp bằng trình duyệt hỗ trợ HTML và JavaScript. Tệp đã chứa 16 đoạn âm thanh của game. Không cần máy chủ, mạng, tài khoản hay micro. Kết quả nằm trong bộ nhớ của trang, không ghi vào trò chơi.

| Trước khi trả lời | Sau khi trả lời |
|---|---|
| ![Chỉ có nút phát, nghe chậm và bốn nghĩa tiếng Việt.](listen.png) | ![Câu vừa nghe, cách đọc, nghĩa và hai nút để đối chiếu mua với bán.](answer.png) |

Bốn từ **男, 女, 买, 卖** và bốn câu tương ứng xuất hiện ngẫu nhiên trong từng nhóm. Thử nghe một lần, chọn nghĩa, rồi nghe hai từ cạnh nhau. Khi đã nghe cả câu, thử nhắc lại trước khi nhìn lời giải. Cuối lượt, **Luyện lại** chỉ lấy câu sai, bỏ qua, xem đáp án hoặc cần nghe thêm. Kết quả lần thử sau được tách riêng.

Bản thử minh họa luồng học. Có thể đoán bằng cách loại trừ khi đã biết bốn từ. Bài kiểm tra khả năng nghe trong game cần thay tình huống và giọng đọc. Từ phần tiếp theo là thiết kế cho game, chưa triển khai.

## 1. Một buổi học từ âm thanh đến hành động

Một phiên gợi ý khoảng 3 phút, có thể dừng sau từng câu. Người mới học được xem và nghe mẫu trước. Người đã đến hạn ôn bắt đầu với âm thanh và không có chữ đích. Không có đồng hồ đếm ngược.

| Lượt | Người chơi làm gì | Phản hồi và bước sau |
|---|---|---|
| 1 · Nghe từ | Nghe mǎi, chọn “mua” trong các nghĩa đã học. Chưa hiện 买, pinyin hay hình gợi đáp án | Nếu sai, hiện cặp đã chọn và đáp án. Nếu đúng, chuyển ngay sang câu |
| 2 · Nghe câu | Nghe 这家店卖水果。 Chọn **bán trái cây** trong bốn tổ hợp mua/bán × quần áo/trái cây | Chọn “mua trái cây” thì tập động từ. Chọn “bán quần áo” thì tập danh từ. Sai cả hai thì cho nghe theo cụm. Đây là giả thuyết cần thử lại |
| 3 · Làm theo lời | Ở chợ, nghe yêu cầu mới. Chọn hành động và vật phẩm. Đổi vị trí vật phẩm giữa lượt | Cho xem câu sau khi chọn. Không trừ vật phẩm hoặc đổi bước truyện trong phiên luyện |
| 4 · Nghe rồi viết | Nghe 他是男老师。 Xác định từ chỉ giới tính rồi viết 男 trên ô trống. Cho nghe lại và mở cấu tạo khi cần | Nếu hiểu đúng nhưng viết sai, chuyển sang nhóm nét 田 và 力. Nếu không hiểu câu, quay lại từ và câu. Không chấm hai lỗi cho một thao tác |
| 5 · Nói theo | Nghe cả câu, chờ một nhịp để tự nói, nghe bản mẫu lần nữa. Lần sau thử nói trước khi phát | Đánh dấu đã luyện. Không tự kết luận phát âm đúng |
| 6 · Đổi tình huống | Sau vài mục khác, nghe lại điểm khó trong một câu khác. Ở lần ôn khác ngày, dùng câu chưa từng phát hoặc giọng thứ hai nếu có | Đúng ngay sau mẫu là kết quả luyện. Đúng ở lần kiểm tra độc lập sau đó là bằng chứng riêng |

**Tránh đề mơ hồ.** 男 và 南 cùng đọc nán. Không phát duy nhất nán rồi buộc chọn một trong hai chữ. 他 và 她 cũng cùng âm tā. Trong ví dụ giáo viên, dấu hiệu nghe được là 男 hoặc 女. Nếu không có ngữ cảnh đủ rõ, đổi đề trước khi phát. Hai câu mua/bán dùng trong bản thử có danh từ khác nhau. Để kiểm tra riêng động từ, cần thêm cặp đối chứng như 我买苹果。 và 我卖苹果。 với cùng người đọc và cùng vật phẩm. Đây là lời đề xuất, cần duyệt và tạo âm trước khi dùng.

## 2. Âm thanh ở từng màn hình

| Màn hình | Hiển thị ban đầu | Khi người học cần giúp |
|---|---|---|
| Hành trình | Trong “Hôm nay” chỉ có một gợi ý nghe khi có từ hợp lệ, ví dụ **Nghe lại 3 từ hay nhầm** | Nhấn mở vòng ngắn. Nếu tắt tiếng, cho chọn bật âm hoặc tiếp tục bằng đọc. Nút tiếp tục chơi luôn hoạt động |
| Sổ từ | Chạm loa ở hàng để nghe từ ở tốc độ tự nhiên. Chạm hàng mở chi tiết | Chi tiết có **Từ**, **Câu**, **Trong truyện** khi có lời thoại phù hợp đã gặp. Tùy chọn **Chậm** chỉ hiện cho bản thực sự có sẵn |
| Cấu tạo | Tách chữ theo nhóm nét như [mockup](hanzi.png). Loa chính luôn đọc mục từ đã chọn, ghi rõ phạm vi | Với 男朋友, phát nánpéngyou ở cấp từ. Chỉ đọc 朋 riêng khi có âm và nhãn được duyệt. Không ghép âm của các mảnh để suy ra âm của chữ |
| Ghép | Có thể phát âm mục tiêu trước khi ghép. Câu hỏi ghép vẫn đo vị trí nét | Sau khi chốt mới cho nghe từ và câu. Nghe 田 rồi 力 là tra hai thành phần độc lập, không phải cách đọc 男 |
| Viết | Giữ **Viết từ trí nhớ** hiện có. Thêm **Nghe rồi viết** với ô trống, nút loa và câu dẫn không lộ chữ | Gợi ý theo thứ tự nghe lại, nghe chậm, nghĩa, pinyin, cấu tạo, mẫu nét. Chỉ mở từng mức theo yêu cầu |
| Tiến độ | Một dòng **Nghe một lần · 5/8** và một nút **Luyện cặp hay nhầm** nếu có bằng chứng | Chạm mở chi tiết từ rời, câu, lượt cần hỗ trợ, số bỏ qua, và danh sách cần luyện. Giữ thống kê nghe cũ có nhãn riêng |

Giữ màu đỏ mận, chữ kem và một nút vàng. Khi làm bài nghe, nút vàng là **Phát**. Sau khi trả lời, chuyển sang **Tiếp**. Vùng chạm tối thiểu 44 px. Không tự phát khi mở sổ. Giảm âm nền khi phát lời, chờ lời kết thúc mới phát hiệu ứng. Không chèn hiệu ứng cho biết đáp án trước lúc chọn.

**Trợ năng.** Dùng nhãn “Phát câu hỏi”, phím phát/dừng và vùng thông báo ngắn. Không lộ đáp án qua tên nút, văn bản ẩn, tiêu đề hoặc thứ tự cố định. Lời thoại và pinyin luôn có thể mở. Nếu mở trước khi trả lời, chuyển lượt đó sang có hỗ trợ. Người chọn học không âm thanh có bài đọc tương đương và tiếp tục được truyện.

## 3. Luyện thanh điệu có đối chứng

1. **Nhận khác biệt.** Phát hai mẫu, hỏi giống hay khác. Nếu chỉ có một bản sao cho mỗi từ, dùng để làm quen. Với bài chấm thật, cần các lần đọc độc lập để tránh nhận ra tệp.
2. **Gắn âm với nghĩa.** Nghe một trong hai từ rồi chọn hành động. Ví dụ 买 mǎi và 卖 mài khác thanh, cùng âm đầu và vần. Đảo chiều luyện. Với 男 nán và 女 nǚ, gọi đây là đối chiếu nghĩa và âm, không gọi là cặp chỉ khác thanh.
3. **Tập trong câu.** Giữ vật phẩm, tốc độ và giọng giống nhau khi kiểm tra thanh. Sau đó đổi một yếu tố mỗi lượt. Nếu người chơi chỉ đúng với một người đọc, thử câu quen bằng giọng khác trước khi tăng độ khó.
4. **Giải thích sau đáp án.** Thanh 3 của 买 khi đứng riêng có thể hạ rồi lên. Trong lời nói liền mạch, nó thường thấp và không lên đủ. Với 我想买…, cần duyệt biến điệu theo cụm. Với 朋友, chú ý âm nhẹ ở 友. Giữ pinyin từ điển và chú thích cách đọc trong câu riêng. Không dùng đường cao độ trang trí như phép đo giọng thật.
5. **Tự nói và so sánh.** Bản đầu chỉ cần khoảng nghỉ để người học nhắc lại. Giai đoạn sau có thể cho giữ nút ghi tối đa 8 giây, nghe xen kẽ bản mẫu và bản thân. Chỉ xin quyền sau khi chạm, có nút xóa ngay, dừng track khi rời trang, giữ trong RAM, không tải lên. Từ chối micro vẫn học đủ. Chưa dùng nhận dạng lời nói hoặc độ giống sóng âm làm điểm phát âm.

<a id="clips"></a>

## 4. Kho âm và cách phát trong game

Đã đối chiếu [sáu bài ghép](../../tools/efficiency/e02b/puzzles.json) với danh sách từ và kiểm tra **36 MP3**. Với mỗi ID dưới đây, đã tìm thấy và giải mã được cả bốn dạng `<id>.mp3`, `<id>_slow.mp3`, `<id>_ex.mp3`, `<id>_ex_slow.mp3`. Kiểm tra kỹ thuật không xác nhận thanh điệu, ngắt câu hay chất lượng sư phạm.

| Từ được đọc | ID và tệp nghe thường | Vai trò |
|---|---|---|
| 男 | [hsk1_0138](../../assets/audio/voice/hsk1_0138.mp3) | Ghép 男, đối chiếu nam và nữ |
| 男朋友 | [hsk1_0139](../../assets/audio/voice/hsk1_0139.mp3) | Bài 朋 nằm trong từ này |
| 国 | [hsk1_0066](../../assets/audio/voice/hsk1_0066.mp3) | Ghép khung ngoài |
| 回 | [hsk1_0081](../../assets/audio/voice/hsk1_0081.mp3) | So khung với 国 |
| 留 | [hsk4_0478](../../assets/audio/voice/hsk4_0478.mp3) | Nhận lại 田 ở vị trí dưới |
| 树林 | [hsk4_0690](../../assets/audio/voice/hsk4_0690.mp3) | Chọn 林 trong từ |
| 女 | [hsk1_0152](../../assets/audio/voice/hsk1_0152.mp3) | So sánh với 男 |
| 买 | [hsk1_0116](../../assets/audio/voice/hsk1_0116.mp3) | Mua, thanh 3 |
| 卖 | [hsk1_0115](../../assets/audio/voice/hsk1_0115.mp3) | Bán, thanh 4 |

**Nguồn.** [Quyền sử dụng](../../LICENSE-NOTES.md) áp dụng cho cả tệp thử ngoại tuyến. Từ và câu theo danh sách HSK 3.0 của cô Trần Mỹ Hạnh (Meidaychinese.com), chỉ dùng phi thương mại và giữ ghi công. Giọng tổng hợp Kokoro 82M v1.1-zh do [công cụ của dự án](../../tools/voice/make_voice.py) tạo. Trước khi phát hành, duyệt theo [quy trình U04](../upgrades/work/audit/README.md) và nghe từng bản thường, chậm, từ, câu. Đánh dấu đúng nghĩa, âm đầu, vần, thanh, âm nhẹ, biến điệu, ngắt hơi, đầu/cuối không bị cắt và âm lượng tương đương. Duyệt lại khi thay tệp. Không mặc định có giọng thứ hai.

### Thay đổi kỹ thuật cần làm

- [Sổ từ](../../src/book/book.ts) đã có nghe thường, chậm và nghe câu. [audio.ts](../../src/audio.ts) có `canHear`, `recorded`, `say`, `startAudio`, `hush`. `canHear` có thể dựa vào giọng máy. `recorded` chỉ xác nhận có đường dẫn thường. `say` không trả kết quả phát. `talk.t` là khoảng thời gian minh họa. Không dùng các tín hiệu này để kết luận đã nghe trọn câu.
- Bổ sung hàm phát riêng cho lượt học, giữ tương thích các nơi đang gọi `say`. Truyền ID từ, kiểu từ/câu/lời thoại, bản thường/chậm và mã lượt. Dùng [book.key](../../src/game/words.ts) và [about](../../src/content/content.ts) nhưng kiểm tra lại đúng ID, nghĩa và bản đọc. Nếu khóa có hậu tố như `:hsk…`, không đưa hậu tố vào máy đọc. Câu trùng văn bản cần xác định bằng ID đã duyệt.
- Trạng thái **chờ → tải → phát → hết tự nhiên**. Chỉ mở đáp án lựa chọn sau lần phát trọn vẹn. Trả trạng thái riêng cho dừng, mất tiếng, trình duyệt chặn, lỗi tải và giải mã. Mỗi lượt có mã riêng. Đặt cờ hủy trước khi dừng nguồn âm vì dừng cũng có thể kích hoạt `onended`. Bỏ phản hồi muộn từ lượt cũ. Khóa chấm sau lựa chọn đầu tiên.
- Khi bị tắt tiếng, bị Quỷ Nuốt Chữ giữ âm ở chặng 8, chuyển ứng dụng hoặc mất thiết bị âm thanh, dừng phát và cho thử lại. Không vượt qua trạng thái tắt tiếng. Có nút **Không nghe được** để bỏ lượt không phạt. Trình duyệt không thể xác nhận người chơi thực sự nghe thấy tiếng từ loa.
- Chỉ dùng bản âm đã duyệt cho lượt kiểm tra. Giọng máy có nhãn riêng, chỉ hỗ trợ tra cứu nếu xác định được cách đọc. Không có tệp chậm thì ẩn nút. Không kéo chậm bằng cách hạ cao độ. Chỉ tải âm của câu đang học và tối đa một câu kế tiếp, tái sử dụng bộ nhớ đệm. Ở chế độ ngoại tuyến, bỏ qua tài nguyên chưa có, không treo màn hình.
- [Bài thanh điệu hiện tại](../../src/book/drills.ts) hiện chữ và nghĩa. [Bộ chọn I01](../../src/efficiency/i01/pick.ts) dùng bài đó cho kỹ năng nghe. Giữ loại bài cũ, phân biệt với nghe không nhìn chữ. [Ô viết](../../src/book/write.ts) hiện pinyin và nghĩa, cần chế độ ẩn riêng khi nghe viết. Chỉ tích hợp sau khi kiểm tra đường thoát và khóa tra đáp án.

<a id="scores"></a>

## 5. Đo tiến bộ và chọn bài tiếp theo

**Một câu chỉ cho một kết quả đầu.** Đọc lời giải, nghe trong Sổ từ và ghép sau mẫu không làm tăng điểm nghe. Một câu viết sai không đủ để kết luận người chơi nghe sai.

| Tín hiệu | Cách ghi | Bài tiếp theo |
|---|---|---|
| Đúng sau một lần phát thường trọn vẹn, chưa xem gợi ý | Đúng độc lập trong dạng bài đó | Thử câu mới ở lần ôn sau |
| Đúng sau phát lại | Đúng sau nghe lại | Giữ tốc độ thường, thử cùng từ trong câu ngắn hơn |
| Đúng sau bản chậm | Đúng có hỗ trợ | Phát lại bản thường sau đáp án, từng bước bỏ trợ giúp |
| Chọn sai | Ghi lựa chọn đầu, cho sửa trong cùng lượt | So mẫu đúng và mẫu đã chọn, hỏi lại sau 2–3 mục khác nếu có |
| Xem lời giải hoặc bỏ qua | Hiện số riêng, không tính đúng hay sai | Đề nghị luyện lại, không tự hạ mức trí nhớ |
| Tệp lỗi, phát bị hủy, tiếng tắt | Không chấm, không đổi lịch | Cho phát lại hoặc đổi bài |
| Hiểu đúng nghĩa, viết sai khi nghe | Lưu hai quan sát nếu có hai tác vụ độc lập | Luyện nhóm nét sai. Không tạo hai lần lên lịch cho cùng một câu |

**Mẫu số.** Với từng loại từ hoặc câu, hiển thị số đáp án đầu đúng sau đúng một lần phát thường chia cho tổng câu đã chọn đáp án hợp lệ, bao gồm cả câu cần trợ giúp. Kèm số lượt nghe lại, chậm, sai, xem lời giải và bỏ qua. Ví dụ 8 câu, 1 bỏ, 1 xem lời giải, 4 đúng ngay, 1 đúng khi nghe chậm và 1 sai thì hiển thị **4/6**, cùng hai lượt không trả lời. Không trộn lượt luyện lại vào tỷ lệ đầu. Với dưới 5 câu mỗi dạng, chỉ ghi phân số và “Cần thêm lượt”. Không thông báo đã thành thạo từ một câu trắc nghiệm.

**Gợi ý cá nhân hóa.** Dùng [hàng đợi đang có](../../src/game/review.ts) và ID đã gặp. Chọn tối đa 5 mục mỗi vòng ngắn, ưu tiên quá hạn. Khi cùng hạn, ưu tiên mục gần nhất còn sai rồi đến mục cần hỗ trợ. Nếu một cặp bị chọn nhầm ít nhất hai lần độc lập, đề xuất đối chiếu hai chiều. Chỉ dùng từ có đúng bản đọc và câu phù hợp chặng. Không đủ mục xen kẽ thì hẹn lại ở vòng sau. Sau hai lần bí liên tiếp, đưa mẫu và cho dừng. Các ngưỡng là giả thuyết để thử, không thay bộ lập lịch hiện tại.

**Lưu trữ.** Giai đoạn thử giữ số lần phát, tốc độ, nguồn, trạng thái, gợi ý, ID câu và lựa chọn trong phiên. Khi tích hợp dài hạn, dùng [quy ước sự kiện](../../src/learning/events.ts) với cùng `question` cho câu và lượt sửa. Xác định `first`, `hint` và `resolved` theo luồng ghi hiện hành. Bổ sung phân loại dạng bài và mức hỗ trợ có phiên bản sau khi kiểm thử đồng bộ. Không gán nhầm T2 hoặc T13 để lấy điểm. [X04](../../src/upgrades/integration/x04/recent.ts) không lưu đủ số lần phát hay tốc độ. Không suy ngược chỉ số nghe một lần từ dữ liệu cũ. Khi chưa nâng cấp lưu trữ, chỉ hiển thị phân tích này ở cuối vòng. Không lưu giọng, văn bản người dùng hay đường nét.

<a id="delivery"></a>

## 6. Thứ tự triển khai và kiểm chứng

| Mốc | Công việc | Cách nghiệm thu |
|---|---|---|
| A0 · Đã có trong tài liệu | Bản thử 8 câu, 16 MP3 nhúng. Kiểm tra giải mã 36 tệp từ repo | Chromium ngoại tuyến nạp HTML vào bộ nhớ, giải mã đủ 16 bản, chạy hết 8 câu và chọn lại đúng 4 mục trong kịch bản thử. Đã thử dừng, âm lỗi, nghe chậm, xem đáp án, bỏ qua và chiều rộng 320/360 px |
| A1 · Cùng J1–J2 | Kiểm tra tệp và cách đọc, trạng thái phát, nút loa trên ba trang | Lỗi, nhấn liên tục, ẩn ứng dụng, chặn tự phát và tắt tiếng không phát chồng hay ghi sai điểm |
| A2 · Cùng J3 | Vòng nghe từ và câu, bộ lọc lỗi, kết quả trong phiên | Thử bộ dữ liệu 4/6 ở trên. Không lộ đáp án qua nhãn hoặc phụ đề. Không sửa bản lưu khi chỉ xem |
| A3 · Cùng J4–J5 | Nối âm, cấu tạo và nghe viết cho sáu mục. Thêm câu đối chứng đã duyệt | Giải quyết đúng từ đa âm, từ ghép, đồng âm, ngữ cảnh và cờ trợ giúp. Không tự động coi ghép đúng là nghe đúng |
| A4 · Cùng J6 | Xác thực trên thiết bị, đánh giá khả năng nhớ qua ngày rồi mới mở rộng | Thử Safari iOS, Chrome Android, tai nghe và loa, ngoại tuyến, cuộc gọi xen ngang, guest, tài khoản, tệp đơn, VI/EN. Chạy bộ kiểm tra của [kế hoạch chính](README.md#checks) và [khôi phục khi gián đoạn](../mobile/resume.md) |
| A5 · Sau thử nghiệm | Ghi âm tự so sánh tùy chọn, thêm giọng đã duyệt, theo dõi nhiều ngày | Kiểm tra từ chối quyền, xóa bản ghi, không truyền âm lên mạng, tương thích dữ liệu cũ và quay lui |

**Cách biết có ích hay không.** Thử hai nhóm từ tương đương cho mỗi người, đổi nhóm giữa người chơi để tránh nhóm dễ hơn luôn được luyện nghe. Một nhóm học theo cách hiện tại, nhóm kia luyện âm trước rồi nhận phản hồi. Giữ tổng thời gian và số lần gặp từ tương đương. Kiểm tra sau 1 ngày và 7 ngày bằng câu chưa học, không gợi ý, cùng điều kiện phát. Đo riêng hiểu câu ngay lần đầu, viết đúng từ trí nhớ, tỷ lệ bỏ qua, thời gian và số người quay lại kiểm tra. Thử thay giọng ở bài riêng để tránh đổi hai yếu tố cùng lúc. Không dùng điểm cuối buổi làm kết luận về trí nhớ dài hạn.

**Điều kiện dừng.** Nếu âm lỗi làm mất điểm, có đề mơ hồ, rò đáp án, ghi hai lần hoặc không thể tiếp tục khi tắt tiếng, tắt riêng luồng mới và giữ Sổ từ hiện tại. Chưa kiểm chứng trên điện thoại thật, chưa có người thẩm âm toàn bộ tệp và chưa có kết quả học qua ngày.
