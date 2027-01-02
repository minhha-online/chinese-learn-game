# Nhật ký Tây Du · Học cấu tạo chữ trong Sổ từ

**Đề xuất triển khai · 02/01/2027 · Codex**  
Phạm vi của tài liệu là thiết kế và kế hoạch. Hai ảnh dùng dữ liệu minh họa. Các thay đổi dưới đây chưa được phát hành.

**[Bàn giao triển khai và prompt cho AI](IMPLEMENTATION.md)**

[Ba trang Nhật ký](journal.png) · [Học chữ 男](hanzi.png) · [Các bước triển khai](#roadmap) · [Kiểm thử](#checks)

### [Học bằng tai · kế hoạch và minh họa](audio.md)

**[Tải bài nghe thử](luyen-nghe.html)** bằng nút Download raw file trên GitHub, sau đó mở bằng trình duyệt. Có 8 câu dùng âm thanh trong game, nghe thường, nghe chậm, so sánh hai từ và luyện lại. Bản thử độc lập, dùng ngoại tuyến. Không thay đổi bản lưu.

Khi học từ mới, cho nghe mẫu và xem cấu tạo. Khi ôn, cho nghe trước khi hiện chữ, rồi chọn nghĩa hoặc làm theo lời. Nếu hiểu đúng mà không viết được, mở đúng nhóm nét để luyện. Xem [cách tính kết quả nghe](audio.md#scores) và [các bước A1–A5 đi cùng J1–J6](audio.md#delivery).

## Quyết định

Đưa **xem cấu tạo → ghép khi đã che mẫu → viết lại từ trí nhớ** vào trang từ đã gặp. Lần đầu học, người chơi có thể xem cách ghép. Khi đến hạn ôn, cho thử viết trước để đo xem còn nhớ gì. Nếu bí, người chơi có thể mở lại cấu tạo và thử tiếp.

Lý do chọn cách này là người học có thể nhận ra mảnh đúng trong ba lựa chọn nhưng vẫn quên chữ khi gặp ô trống. Bài ghép giúp tìm ra phần nào bị quên. Bài viết ở lần ôn sau mới cho biết có tự nhớ được hay chưa. Giữ cùng một Sổ từ và một lịch ôn để việc học theo sát chuyến đi trong game.

| Cách học | Dùng khi nào | Giới hạn |
|---|---|---|
| Xem bảng thành phần | Gặp chữ mới hoặc cần gợi ý | Chỉ xem thì chưa có bằng chứng nhớ |
| Ghép nhóm nét | Luyện vị trí, phân biệt mảnh dễ nhầm | Có thể đoán đúng hoặc làm theo mẫu |
| Viết khi đã ẩn chữ | Kiểm tra khả năng tự nhớ | Khó cho người mới, cần đường quay về xem phần bị quên |

**Bản đầu** dùng sáu chữ đã có bài ghép. Giữ chế độ ôn thẻ và viết trực tiếp cho người đã biết chữ. Không bắt hoàn thành bài ghép để mở chặng hoặc tiếp tục cốt truyện.

## 1. Nhật ký trên điện thoại

![Ba trang đỏ mận với chữ kem và nút vàng. Hành trình hiển thị nhiệm vụ, Sổ từ có nút nghe và lọc từ đến hạn, Tiến độ có lịch học và độ chính xác.](journal.png)

### Hành trình

- Giữ một tên địa điểm và một câu nhiệm vụ. Lấy vị trí từ trò chơi, giữ nguyên gợi ý cần thiết. Nếu lời thoại dài, cho mở **Xem thêm**. Quảng trường làng là điểm đầu, không gán cứng thành chặng 01 như số ví dụ trong ảnh.
- **Hôm nay** có tối đa hai lối tắt. Chạm **3 từ đến hạn** để ôn đúng danh sách đó. Chạm **Luyện lại 2 từ** để xem các từ viết sai hôm nay. Đếm từ duy nhất để người viết sai một từ bốn lần vẫn nhận một bài luyện. Khi rỗng, chỉ hiện “Đã ôn xong hôm nay”.
- Thu gọn **Chặng đã đi** bên dưới. Mở ra vẫn xem được từ, ôn thẻ, đọc lại truyện đủ điều kiện, xem ruy băng và kỷ vật. Giữ các mục do `addSection` đăng ký. Ẩn nội dung tương lai.
- **Tiếp tục chơi** đóng Nhật ký và trở về đúng cảnh, không tự trả lời hay tiến bước. Khi mở từ màn hình tiêu đề, dùng lệnh tiếp tục hiện có hoặc **Bắt đầu** nếu chưa có bản lưu.

### Sổ từ

- Giữ tìm kiếm theo chữ, pinyin có hoặc không dấu và nghĩa, bộ lọc chặng, đã đánh sao, mới gặp và hay sai. Chỉ đưa **Tất cả** và **Đến hạn** ra hàng đầu. Đưa các bộ lọc còn lại vào nút lọc, hiển thị số bộ lọc đang bật.
- Mỗi hàng gồm từ, pinyin, nghĩa ngắn và nút nghe riêng. Chạm hàng mở chi tiết, chạm loa chỉ phát tiếng. Nếu tắt âm hoặc thiếu giọng, thông báo lý do. Giữ ví dụ, Hán Việt, đánh sao và ôn riêng trong chi tiết.
- Đơn vị của danh sách và lịch ôn là **từ** theo ID, kể cả từ nhiều chữ. Dùng **chữ** khi nói về từng ký tự. Với 树林, cho chọn 林 để xem cấu tạo, giữ 树林 làm đơn vị ôn. Không tự thêm 林, 木 vào bộ từ đã gặp.
- Nút **Ôn N từ đến hạn** dùng phần giao giữa bộ lọc hiện tại và hàng đợi đến hạn. Nếu còn 0, đổi thành **Ôn tự chọn**. Khi chưa có từ, chỉ đường về game. Khi tìm không thấy, cho xóa lọc.

### Tiến độ

- **7 ngày qua** tính từ hôm nay lùi sáu ngày theo ngày địa phương, sắp cũ đến mới. Đánh dấu hôm nay và ghi ngày cụ thể khi chạm. Phân biệt ngày chưa có dữ liệu với ngày có dữ liệu nhưng không luyện. Giữ đường vào báo cáo tuần và các cặp hay nhầm.
- **Vốn từ** dùng cách đếm hiện có. Đã gặp = đang luyện + đã thuộc. Nhớ lâu là một phần của đã thuộc. Chạm số để mở đúng danh sách từ. Không cộng cả bốn số.
- **Nghe, đọc, viết** hiển thị đúng ngay lần đầu trên tổng số lượt gần nhất của từng kỹ năng. Ví dụ **43% · đúng 3/7 lần**. Tách rõ khoảng đo này khỏi lịch 7 ngày. Khi thiếu mẫu, ghi “Chưa đủ lượt”. Ưu tiên mở kỹ năng cần luyện, cho xem hai kỹ năng khác.
- **Luyện viết lại** mở đúng các từ còn sai có dữ liệu nét, cho bỏ chọn trước khi viết. Nếu không xác định được ID từ lịch sử, dùng **Chọn từ để viết**. Không suy ra bốn từ sai từ tỷ lệ 3/7.

## 2. Học một chữ

![Ví dụ 男. Trang cấu tạo chỉ vị trí của 田 và 力. Bài ghép yêu cầu tìm mảnh dưới. Bài viết chỉ còn pinyin, nghĩa và ô trống.](hanzi.png)

Ví dụ dùng [男 · hsk1_0138](../../assets/data/chinese/words_hsk1_03.json), nán, nam. Đây là một từ có sẵn trong game. Chỉ mở bài khi người học đã gặp từ.

1. **Cấu tạo.** Chạm 田 (tián, ruộng) để tô năm nét phía trên của 男. Chạm 力 (lì, sức) để tô hai nét phía dưới. Tô trực tiếp trên chữ bằng dữ liệu nét. Cho xem từng nhóm theo thứ tự viết khi muốn. Chỉ bật **Ghép thử** khi có đủ nét.
2. **Ghép.** Ẩn chữ đích, giữ 田 ở trên, chọn 力 cho ô dưới. Mảnh đã đặt vẫn hiện trong khay ở trạng thái đã dùng. Chọn bằng chạm hoặc bàn phím, cho đổi trước khi kiểm tra. Nếu chọn 女, báo “Thử lại phần dưới” và giữ nguyên phần trên. Gợi ý lần sau có thể làm sáng nhóm nét cần tìm. Khi đúng, hiện cả chữ và mở **Viết thử**. Với bài ghép đầy đủ, cho đặt cả hai phần như hiện tại.
3. **Viết thử.** Chỉ hiện nán, nghĩa và âm thanh, bỏ mẫu khỏi cả nhãn trợ năng của đề. Giữ bộ kiểm tra từng nét của game. **Viết lại** xóa nét, giữ cờ trợ giúp trong lượt. **Xem mẫu** bật trợ giúp. Nút cuối ảnh minh họa là **Kiểm tra**. Khi triển khai dùng **Tiếp** sau nét cuối theo luồng có sẵn, tránh chấm hai lần.
4. **Kết thúc.** Hiện một câu cụ thể như “Bạn đã ghép đúng phần dưới” hoặc “Bạn đã dùng gợi ý khi viết”. **Về Sổ từ** khôi phục hàng, bộ lọc và vị trí cuộn. Đóng giữa chừng không tạo lượt sai.
5. **Đến hạn lần sau.** Bắt đầu ở ô viết trống nếu người học chọn luyện viết. Chỉ mở cấu tạo khi họ yêu cầu hoặc sau khi đã trả lời. Nếu vừa xem mẫu, lượt thử ngay sau đó chỉ là luyện có hỗ trợ.

### Nội dung và giới hạn

| Nhóm | Mẫu có sẵn | Điểm cần kiểm tra |
|---|---|---|
| Trên – dưới | 男, 留 | Dùng nhóm nét theo vị trí. Không tự gán tên chữ độc lập cho phần trên của 留 |
| Ngoài – trong | 国, 回 | Phân biệt 囗 và 口. Với 国, nét đóng khung viết sau phần trong |
| Trái – phải | 林, 朋 | Hai mảnh giống nhau có thể đổi chỗ. Cho ghép cả hai thay vì hỏi một câu chỉ có một lựa chọn |

Tách **nhóm nét nhìn thấy**, **bộ thủ tra cứu**, **thành phần gợi âm hoặc gợi nghĩa** và **mẹo nhớ**. Bản đầu chỉ bắt buộc nhóm nét và vị trí. Âm, nghĩa của mảnh độc lập chỉ hiện sau khi kiểm duyệt. Ví dụ “ruộng” và “sức” là nghĩa của hai chữ riêng. Không dùng chúng để khẳng định nguồn gốc của 男.

Nếu chỉ có dữ liệu nét, cho xem thứ tự nét và viết. Nếu thiếu cả nét, vẫn cho nghe, tra nghĩa và ôn thẻ. Nếu có nhiều cách đọc, lấy âm của từ đang học. Không suy diễn cách đọc từng chữ từ chuỗi pinyin của từ ghép.

## 3. Quy tắc giao diện

Dùng màu từ [index.html](../../index.html) và [phông chữ đóng gói](../../src/fonts.ts). Hình minh họa ở Hành trình dùng nét kem, khăn đỏ của Ngộ Không. Không đặt tranh trên màn hình ôn. Ảnh PNG trong thư mục này chỉ dùng để duyệt thiết kế. Khi làm giao diện, vẽ chữ bằng phông của game hoặc dữ liệu nét để đảm bảo chính xác.

| Vai trò | Quy tắc |
|---|---|
| Nền, chữ, điểm nhấn | Đỏ mận `#2A0A14`, kem `#FFE9C4`, vàng `#F2B32C`. Chữ đỏ mận trên nút vàng. Hạn chế viền lồng nhau |
| Cỡ chữ đề xuất | Tiêu đề 24 px, nội dung 16–17 px, chú thích 14 px, chữ Hán trong hàng từ 30 px. Cho phép tăng cỡ chữ |
| Điện thoại | Lề 16 px, khoảng cách theo bội 4 px, vùng chạm tối thiểu 44 × 44 px. Một nút chính cuối trang, chừa vùng an toàn và thanh trình duyệt |
| Màn hình thấp | Thu nhỏ tranh trước. Nội dung cuộn, nút không đè lên hàng cuối. Khi bàn phím mở cho nút đi theo nội dung. Ô viết phải nằm trọn trong vùng thao tác |
| Điều hướng | Hỗ trợ VI/EN, phím Tab, Enter, Escape, tiêu điểm rõ. Đánh dấu tab bằng chữ đậm và gạch chân. Đặt tên cho nút loa, đọc vị trí mảnh và phản hồi, không bắt kéo thả. Tôn trọng giảm chuyển động |

## 4. Điểm tích hợp và dữ liệu

| Việc | Nơi triển khai | Điều kiện giữ nguyên |
|---|---|---|
| Ba tab trong hộp thoại hiện có | [book.ts](../../src/book/book.ts), [journey.ts](../../src/book/journey.ts), [book.css](../../src/book/book.css) | Bảo toàn các lối vào từ tiêu đề, cảnh chơi, ôn tập và tổng kết. Giữ chặn tra đáp án khi `answerAtStake()` |
| Từ đã gặp và đến hạn | [collection.ts](../../src/game/collection.ts), [review.ts](../../src/game/review.ts), [practice.ts](../../src/book/practice.ts) | Lấy ID hợp lệ từ `collected`, lọc theo giao diện, gọi `queues(...).due` rồi chuyển đúng ID sang `setUp`. Tính lại sau khi ôn hoặc đổi ngày |
| Thống kê | [journey.ts](../../src/game/journey.ts), [X04](../upgrades/work/x04/README.md), [recent.ts](../../src/upgrades/integration/x04/recent.ts) | Tái sử dụng `counts`, `skillShares` và dữ liệu báo cáo tuần. Chuỗi đúng sai tổng hợp không chứa ID từ |
| Ghép chữ | [I02](../efficiency/i02/handoff.md), [host.ts](../../src/efficiency/i02/host.ts), [puzzle.ts](../../src/efficiency/e02a/puzzle.ts), [sáu bài](../../tools/efficiency/e02b/puzzles.json) | Giữ kiểm tra `build`, `puzzleOf(w)`, `available(puzzle, HZ)`. Mỗi bài gắn với ID từ và ký tự có thật trong từ |
| Luyện viết | [choose.ts](../../src/book/choose.ts), [write.ts](../../src/book/write.ts), [drills.ts](../../src/book/drills.ts) | Tận dụng ô viết, kiểm tra từng nét, chọn từ, ôn lại lỗi. Chỉ gọi luồng chấm chính thức một lần mỗi lượt |

### Từ kết quả đến bài luyện

- **Lỗi hôm nay** dùng `readRecent(save, today)`. Chỉ lấy sự kiện viết hôm nay, trong các ID đã gặp. Giữ kết quả mới nhất cho mỗi ID theo thứ tự lưu. Lấy các ID còn sai, lọc bằng `eligible('write', ids)`. Nếu đúng nhờ gợi ý, đưa vào nhóm cần hỗ trợ riêng khi xem chi tiết. Không gắn nhãn sai. Trang Tiến độ dùng cùng quy tắc trong 7 ngày và ghi rõ phạm vi.
- **Giới hạn dữ liệu.** X04 giữ tối đa 600 lượt đầu trong 30 ngày. Không coi dữ liệu thiếu là thất bại. Kiểm tra loại sự kiện của từng bài trước khi hứa cập nhật ngay. Nếu lượt sửa lỗi trong vòng viết không được ghi vào X04, hiển thị kết quả trong vòng đó và ghi nhãn lịch sử là “Lần kiểm tra gần nhất”.
- **Bản đầu không thay cấu trúc bản lưu.** Xem thành phần, ghép và viết thử liền sau mẫu chỉ phản hồi trong phiên. Kết quả ghép dùng `solved`, `assisted` và lần kiểm tra đầu tiên. Hoàn tác, làm lại hoặc mở mẫu không xóa dấu đã trợ giúp trong cùng lượt. Không gọi `right`, `miss`, `rate` hay ghi T13 từ bài ghép. Dùng callback cục bộ của `writing` cho viết thử.
- **Ôn thật** đi qua luồng viết hiện hành. Nếu mở cấu tạo giữa bài, phải đánh dấu có trợ giúp trước khi hiện đáp án và giữ cờ tới cuối lượt. Nếu chưa truyền được cờ xuyên suốt, chỉ mở cấu tạo sau khi đã chốt bài. Không tự tăng mức đã thuộc, nhớ lâu hoặc tạo lịch thứ hai.
- **Mở rộng sau thử nghiệm.** Nếu cần xem lịch sử ghép qua nhiều ngày, thiết kế sự kiện riêng theo ID từ, vị trí ký tự, phiên bản bài, ngày, kết quả lần đầu và trợ giúp. Trước khi lưu cần kiểm thử bản lưu cũ, tài khoản, đồng bộ và giới hạn dung lượng. Không lưu ảnh nét viết. Chưa hiển thị phần trăm “nhớ cấu tạo” khi chưa có bằng chứng.

### Kiểm duyệt nội dung

Dùng nhóm nét hiện có và `acceptedLayouts` để tìm mảnh thật cho từng vị trí. Không hiển thị mảnh gây nhiễu như một thành phần đúng. Chỉ số nét trong dữ liệu bắt đầu từ 0. Ví dụ 男 có 田 ở 0–4 và 力 ở 5–6. Với 国, khung ngoài dùng 0, 1, 7.

Đề xuất bảng chú giải riêng cạnh dữ liệu E02B, tra theo bài và ID mảnh. Mỗi mục có tên hiển thị VI/EN, cách đọc nếu phù hợp, nghĩa, loại nhận định, nguồn, giấy phép và tình trạng duyệt. Khi thiếu nguồn hoặc chưa duyệt, chỉ hiện vị trí và nét. Giữ nguyên ID, định dạng HSK và tài nguyên âm thanh. Trước khi tăng số bài, kiểm tra quyền dùng dữ liệu và phông, mời người đọc Trung–Việt kiểm tra từng mục. Chọn thêm chữ theo tần suất gặp và lỗi viết thực tế của nhóm thử.

<a id="roadmap"></a>

## 5. Thứ tự triển khai

Mỗi bước là một phần có thể kiểm tra độc lập. Các bước dưới đây chưa được nhận làm. Trước khi sửa mã, kiểm tra [STATUS](../../STATUS.md) và phối hợp với phần báo cáo X04, Sổ từ I02 và luyện viết đang có.

| Bước | Công việc | Xong khi |
|---|---|---|
| J1 · Ghi nhận hành vi hiện tại | Liệt kê điểm mở, tình huống khóa đáp án, thao tác quay lại. Chuẩn bị bản lưu trống, 7 từ, từ ghép, có lỗi lặp và không có lịch sử | Có kiểm thử tái hiện được số liệu, quyền mở và trạng thái sau khi đóng |
| J2 · Khung Nhật ký | Tạo ba tab, bố cục di động và nhãn VI/EN. Dùng cờ giao diện mới có thể tắt để trở về giao diện cũ | Hành trình mở đúng cảnh. Sổ từ nhớ bộ lọc. Không mất chức năng cũ khi chuyển tab |
| J3 · Theo dõi và ôn | Nối lịch, tỷ lệ, hàng đợi và nút luyện lại. Tách nghe một lần khỏi nghe có hỗ trợ theo [A2](audio.md#delivery). Gắn từng số với đúng danh sách | Đếm đúng qua nửa đêm, không lặp ID. Từ màn hình Tiến độ mở được bài viết đúng nhóm |
| J4 · Làm trọn một chữ | Thử 男 từ trang từ tới nghe câu, tô nét, ghép, viết thử, quay về. Thử nghe viết có ngữ cảnh theo [A3](audio.md#delivery). Tách chế độ luyện có mẫu khỏi vòng ôn thật | Ghép đúng hoặc dùng trợ giúp không làm thay đổi lịch ôn. Viết thật chỉ chấm một lần |
| J5 · Phủ sáu chữ | Kiểm duyệt chú giải, cụm nét, trường hợp khung bao và mảnh trùng. Thêm trạng thái thiếu dữ liệu | Cả sáu bài hoạt động qua lối vào bình thường khi đã gặp từ. Tắt `build` vẫn dùng được Sổ từ |
| J6 · Thử trên điện thoại | Chạy kiểm thử, quan sát người học mới, sửa lỗi, thử lại rồi mở dần | Không lộ đáp án, không đổi tiến độ ngoài ý muốn. Có kết quả thử thực tế và cách quay lui |

<a id="checks"></a>

## 6. Kiểm thử và quyết định phát hành

- [ ] **Số liệu.** 7 từ đã gặp, 7 đang luyện, 0 thuộc, 0 nhớ lâu. Ba lượt đúng trên bảy hiển thị 43%. Bốn lần sai cùng ID chỉ tạo một mục. Sai rồi đúng sạch thì mục đó biến mất khi có sự kiện mới. Kiểm tra lọc kết hợp và lịch sử bị cắt.
- [ ] **Cấu tạo.** Đúng, sai, đổi lựa chọn, gợi ý, làm lại, thoát giữa bài. Hoán đổi hai mảnh của 林 và 朋 vẫn đúng. Kiểm tra 国 với khung đóng sau cùng. Bỏ dữ liệu một mảnh thì bài ghép không hiện. Với từ nhiều chữ, ghép một chữ không chấm cả từ.
- [ ] **An toàn tiến độ.** So sánh bản lưu trước và sau khi chỉ xem, ghép và viết thử. Không thay đổi từ, lịch, ngày, kỹ năng hay bước truyện. Thử tài khoản và khách, bản lưu cũ, tải lại, đổi ngôn ngữ và tính năng tắt. Không cho tra đáp án trong câu hỏi bị khóa.
- [ ] **Thiết bị.** 320 × 568, 360 × 640, 390 × 844, xoay ngang, máy tính, Safari iPhone và Chrome Android thật. Kiểm tra nút dưới cùng, bàn phím tìm kiếm, chữ lớn, cuộn và thao tác vẽ không kéo trang.
- [ ] **Khi triển khai mã.** Chạy `node tools/efficiency/e02b/check.mjs`, `npm run build`, `npm run test:unit`, sau đó các bài Playwright của Sổ từ, I02, X04, viết, bản lưu cũ và truyện theo [AGENTS.md](../../AGENTS.md). Kiểm tra Test game trên main.
- [ ] **Thử với người học.** Đề xuất 5 người mới. Tự tìm nhiệm vụ, tìm một từ đến hạn, giải thích vị trí hai phần của 男 và mở bài viết lại. Mục tiêu ít nhất 4/5 hoàn thành mỗi việc không cần chỉ dẫn. Hẹn một lần ôn khác ngày, ghi số lượt viết đúng ngay lần đầu không gợi ý trên tổng lượt thử. Báo riêng số bỏ qua và số dùng gợi ý. Mẫu nhỏ này dùng để tìm điểm vướng.
- [ ] **Quay lui.** Khi có lỗi mất tiến độ, lộ đáp án hoặc kẹt điều hướng, tắt riêng giao diện mới. Giữ bài ghép cũ, báo cáo tuần và luồng ôn hiện có. Chỉ tăng số chữ khi đã kiểm tra lại các lỗi và nội dung.

## Tham chiếu

- [Lộ trình Sổ từ](../word-review-plan.md) · [Thiết kế E02](../learning-efficiency.md#e02) · [Kiểm tra dữ liệu E02B](../efficiency/e02b/handoff.md)
- [Anki](https://docs.ankiweb.net/studying.html) cho cách hiển thị số thẻ đến hạn, [WaniKani](https://www.wanikani.com/) cho ôn cách quãng, [Lichess](https://lichess.org/training/themes) cho lối vào bài luyện theo nhóm. Lịch ôn và cách chấm vẫn theo game.
