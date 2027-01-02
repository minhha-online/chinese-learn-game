# Bàn giao triển khai Nhật ký Tây Du

**Phạm vi** · Triển khai giao diện, theo dõi tiến độ, học cấu tạo chữ và luyện nghe vào game hiện tại. Tài liệu này giao việc, chưa xác nhận tính năng đã phát hành. Mốc đối chiếu mã nguồn là [1672724](https://github.com/minhha-online/chinese-learn-game/commit/1672724ef5c70418e509d3301fdfd7dbfec7fc51). Luôn kiểm tra lại main hiện tại.

## Prompt để sao chép

```text
Hãy triển khai trực tiếp trong repo https://github.com/minhha-online/chinese-learn-game tính năng Nhật ký Tây Du cho người Việt học tiếng Trung trên điện thoại. Làm đến khi có thể chơi và kiểm thử trong game chính. Không dừng ở việc viết kế hoạch, dựng mockup hoặc tạo app riêng.

Đồng bộ main, đọc AGENTS.md và STATUS.md mới nhất. Đọc trọn docs/hanzi-journal/IMPLEMENTATION.md, README.md và audio.md trong cùng thư mục. Xem journal.png, hanzi.png, listen.png, answer.png và thử luyen-nghe.html. Kiểm tra phần đã được làm kể từ khi viết tài liệu. Nhận phần việc còn trống theo quy tắc repo, không ghi đè công việc người khác.

Triển khai J1–J6 và A1–A4 theo thứ tự trong bản bàn giao. Ưu tiên ba tab Hành trình, Sổ từ, Tiến độ, giao diện mobile tối giản đỏ mận – kem – vàng, ôn đúng từ đến hạn, học cấu tạo sáu chữ, nghe từ và câu, phân biệt thanh, nghe rồi viết, luyện lại lỗi. Dùng dữ liệu và âm thanh thật của game. Giữ VI/EN, tiến độ cũ, khóa đáp án, các lối vào và tính năng hiện có. Tách luyện có trợ giúp khỏi kiểm tra độc lập. A5 là phần mở rộng sau thử nghiệm.

Làm từng phần có thể kiểm thử, tiếp tục sang phần tiếp theo khi đạt. Chạy các kiểm tra bắt buộc theo AGENTS.md, kiểm chứng trên màn hình điện thoại, commit và push theo quy trình repo, theo dõi Test game và cập nhật STATUS.md. Báo cáo bằng tiếng Việt kèm commit, ảnh, cách mở, số liệu kiểm thử và phần chưa xác minh. Nếu bị chặn, làm tiếp phần độc lập và ghi rõ điểm tiếp tục. Không tự xác nhận đã thử máy thật, duyệt tiếng Trung hoặc chứng minh hiệu quả học khi chưa có bằng chứng.
```

## Mở những gì trước khi sửa

| Tài liệu | Dùng để quyết định |
|---|---|
| [AGENTS.md](../../AGENTS.md) · [STATUS.md](../../STATUS.md) | Quyền sửa, phần đang có người làm, nhận việc, kiểm thử, đưa lên main |
| [Thiết kế Nhật ký](README.md) · [Ba tab](journal.png) · [Học chữ 男](hanzi.png) | Nội dung màn hình, số liệu, điều hướng và mốc J1–J6 |
| [Học bằng tai](audio.md) · [Trước khi trả lời](listen.png) · [Sau khi trả lời](answer.png) | Thứ tự trợ giúp, cách tính kết quả, mốc A1–A5 |
| [Bản nghe thử](luyen-nghe.html) | Chạy thử 8 câu. Chỉ dùng để tham khảo cách tương tác. Không nhúng HTML, danh sách đáp án cố định hoặc 16 tệp base64 vào game |
| [Sổ từ hiện tại](../word-review-plan.md) · [I02](../efficiency/i02/handoff.md) · [X04](../upgrades/work/x04/README.md) | Các lối vào, hoạt động và báo cáo phải giữ |
| [Giấy phép](../../LICENSE-NOTES.md) · [Kiểm tra ngôn ngữ và giọng](../upgrades/work/audit/README.md) | Quyền dùng âm thanh, từ vựng và yêu cầu kiểm duyệt |

**Thứ tự ưu tiên khi có khác biệt.** Tôn trọng yêu cầu mới nhất của chủ dự án và quy trình repo. Mã nguồn xác định phần đã có. Hai bản thiết kế quy định hành vi cần đạt. Ảnh hướng dẫn bố cục. Ví dụ, không gán cứng “Chặng 01”, “3 chữ” hoặc “43%”. Tính theo bản lưu. Dùng “từ” khi đếm ID học và “chữ” khi nói về từng ký tự. Với ô viết kiểm tra từng nét, giữ nút **Tiếp** sau nét cuối thay cho lần chấm thứ hai.

## Bắt đầu bằng một hành trình có thể chơi

1. Mở trò chơi với bản lưu mới. Đi từ quảng trường đến khi có từ đầu tiên. Mở Nhật ký, chạm một từ, nghe mẫu, trở lại đúng cảnh. Ghi lại hành vi ban đầu, đường dẫn và màn hình bằng test hoặc ảnh trước khi thay giao diện.
2. Chuẩn bị thêm bản lưu thử bằng fixture trong bộ test hiện có. Chọn dữ liệu hợp lệ gồm 男, một từ nhiều chữ và một cặp dễ nhầm. Không tự cấp từ cho người chơi thật. Có ít nhất một bài kiểm thử đi qua lối vào công khai, không phụ thuộc đường dẫn ẩn.
3. Hoàn thiện một vòng cho 男 trước khi nhân rộng. Mở từ đã gặp → nghe nán → chạm 田 để sáng 5 nét trên, 力 để sáng 2 nét dưới → ẩn mẫu và ghép → viết thử → quay lại đúng hàng. Khi ôn ở lượt riêng, phát 他是男老师。 trước khi hiện lời giải. Yêu cầu viết chữ chỉ giới tính trong câu. Không bắt người chơi đoán 男 chỉ từ nán.
4. So sánh bản lưu trước và sau. Xem, nghe mẫu, ghép và viết thử không đổi lịch ôn, trạng thái đã thuộc, điểm kỹ năng hoặc bước truyện. Khi chấm vòng ôn thật, đối chiếu số lần ghi và kết quả với luồng hiện hành.

## Các phần việc theo thứ tự

### 1 · J1 và A1. Khảo sát và kiểm thử nền

- Kiểm tra các điểm vào ở tiêu đề, nút sổ trong game, phím J, ôn tập và tổng kết bài. Xác định trường hợp mở sổ khi đang có câu hỏi. Giữ `answerAtStake()` trong [book.ts](../../src/book/book.ts). Đóng bằng X hoặc Escape phải dừng âm và trả tiêu điểm đúng chỗ.
- Kiểm tra [audio.ts](../../src/audio.ts) với từ, câu, lời thoại và bản chậm. Phân biệt có đường dẫn, tải thành công, phát hết tự nhiên và bị hủy. Cờ tắt tiếng và trạng thái bị giữ âm ở chặng 8 phải được tôn trọng.
- Chuẩn bị kiểm thử cho hồ sơ trống, hồ sơ cũ thiếu lịch sử, nhiều lượt sai cùng từ, khác ngày, nhiều chữ cùng một từ, thiếu âm và thiếu nét. Ghi rõ chỗ cần phối hợp nếu phần báo cáo X04 hoặc âm thanh đang có người sửa.

### 2 · J2. Khung giao diện thật

- Dùng lại hộp thoại của [Sổ từ](../../src/book/book.ts), [Hành trình](../../src/book/journey.ts) và [CSS](../../src/book/book.css). Giữ các đối tượng điều khiển game hiện có. Tách trạng thái giao diện gồm tab, tìm kiếm, bộ lọc, ID đang xem, vị trí cuộn và phần tử để trả tiêu điểm. Chỉ lưu trong phiên khi không cần đồng bộ.
- **Hành trình** có tên vị trí, một nhiệm vụ ngắn, tối đa hai việc hôm nay và nút chơi tiếp. Giữ danh sách chặng cũ, xem từ, ôn thẻ, đọc truyện, ruy băng và mục do `addSection` bổ sung ở vùng thu gọn. Không lộ địa điểm chưa đến.
- **Sổ từ** hỗ trợ tìm chữ, pinyin có hoặc không dấu và nghĩa. Giữ lọc chặng, đã đánh sao, khó, mới gặp, đến hạn. Chạm loa chỉ phát âm. Chạm hàng mở chi tiết, ví dụ, Hán Việt và hoạt động đang có. Nút quay lại không làm mất kết quả tìm kiếm.
- **Tiến độ** ưu tiên lịch 7 ngày, vốn từ và kỹ năng cần luyện. Mỗi số có ý nghĩa cụ thể và thao tác tiếp theo. Nếu thiếu ID thì đưa sang bộ chọn từ với nhãn rõ ràng.
- Dùng màu của [index.html](../../index.html) gồm nền `#2A0A14`, chữ `#FFE9C4`, điểm nhấn `#F2B32C`. Dùng phông game, một nút chính, nét vẽ nhẹ ở Hành trình, không chồng nhiều khung. Bố cục phải chịu được màn hình hẹp, bàn phím, thanh trình duyệt, chữ lớn và nhãn tiếng Anh dài. Vùng chạm tối thiểu 44 × 44 px.

### 3 · J3 và A2. Theo dõi để chọn đúng bài

- Từ danh sách ID đã gặp hợp lệ, áp bộ lọc rồi dùng [queues](../../src/game/review.ts) để đếm và mở chính tập đó. Khi không có hạn, cho ôn tự chọn. Sau mỗi vòng hoặc sang ngày, đọc lại dữ liệu. Không tự tạo bộ lập lịch thứ hai.
- Dùng [counts và skillShares](../../src/game/journey.ts), báo cáo tuần X04 và [readRecent](../../src/upgrades/integration/x04/recent.ts). Đã gặp = đang luyện + đã thuộc. Nhớ lâu là một phần của đã thuộc. Độ chính xác gần nhất khác với số ngày đã học. Không gán thiếu dữ liệu thành 0%.
- Với lỗi viết, lọc đúng kỹ năng và khoảng ngày, lấy lượt gần nhất mỗi ID theo thứ tự sự kiện, chỉ giữ từ còn sai và đủ nét. Tách lượt đúng sau hỗ trợ nếu dữ liệu cho phép. Tận dụng [bộ chọn](../../src/book/choose.ts) và [eligible](../../src/book/drills.ts). Không rút danh sách từ sai từ một con số phần trăm.
- Vòng nghe dùng các từ đủ điều kiện, ưu tiên quá hạn rồi tới mục hay nhầm. Thử 5 mục mỗi vòng ngắn, giảm số lượng nếu thiếu từ. Không dùng nội dung chưa gặp làm đáp án gây nhiễu. Nếu thiếu lựa chọn phân biệt được, đổi dạng hoặc cho nghe mẫu. Không ép người mới làm đủ tám câu như bản thử.
- Trước khi chọn, ẩn chữ, pinyin, nghĩa đích và gợi ý vô tình qua nhãn trợ năng. Sau khi chốt, hiện câu, pinyin, nghĩa, nút nghe chậm và cặp đối chiếu. Thử 买 và 卖 theo cả hai chiều. Kiểm tra trong câu khác với cùng vật phẩm để phát hiện đoán theo danh từ. Không khẳng định nguyên nhân chỉ từ một lần sai.

### 4 · J4, J5 và A3. Ghép chữ, nghe rồi viết

Dùng [wordActivities](../../src/efficiency/i02/host.ts), [bộ ghép E02A](../../src/efficiency/e02a/puzzle.ts) và [dữ liệu E02B](../../tools/efficiency/e02b/puzzles.json). Đối chiếu theo ID và ký tự trong từ. Không sửa ID HSK hay tự gán nghĩa cho cụm nét.

| ID hiện tại | Từ được đọc | Phần luyện | Trường hợp phải kiểm tra |
|---|---|---|---|
| hsk1_0138 | 男 | 男 | 田 ở trên và 力 ở dưới, tổng 7 nét |
| hsk1_0139 | 男朋友 | 朋 | Đổi chỗ hai mảnh tương đương vẫn đúng. Loa cấp từ đọc đủ 男朋友 |
| hsk1_0066 | 国 | 国 | Khung 囗 khác 口. Nét đóng khung viết sau cùng |
| hsk1_0081 | 回 | 回 | Phân biệt khung ngoài và phần trong |
| hsk4_0478 | 留 | 留 | Nhóm 田 nằm dưới. Không tự suy diễn nguồn gốc phần trên |
| hsk4_0690 | 树林 | 林 | Hai 木 có thể đổi chỗ. Ghép 林 không tự chấm cả 树林 |

Cho phép chạm hoặc dùng bàn phím, đổi lựa chọn, hoàn tác và gợi ý. Giữ trạng thái trợ giúp dù đặt lại. Thiếu nhóm nét thì đưa về viết nếu đủ dữ liệu, nếu không thì vẫn tra nghĩa và nghe. Chỉ hiện âm và nghĩa riêng của một mảnh khi đã xác minh. Phân biệt bộ thủ tra cứu, thành phần gợi nghĩa, gợi âm và mẹo nhớ.

**Âm và kết quả phải đi cùng một câu hỏi.** Đề xuất mỗi lượt có một mã câu, ID từ, kiểu bài, mã bản đọc, số lần phát trọn vẹn, mức hỗ trợ, lựa chọn đầu và trạng thái đã chốt. Bắt đầu trong bộ nhớ. Không thay đổi cấu trúc bản lưu chỉ để phục vụ bản thử.

1. Chỉ phát sau thao tác người dùng. Hủy âm trước khi đổi câu. Trình phát chỉ báo hoàn tất khi đúng mã câu và kết thúc tự nhiên. Hủy trước khi gọi dừng vì dừng cũng có thể kích hoạt sự kiện kết thúc. Không dựa vào `canHear` hay `talk.t` làm bằng chứng.
2. Nhấn liên tục, rời ứng dụng, quay lại, lỗi tải, tắt tiếng, mất âm hoặc bấm “Không nghe được” không tạo lượt sai. Cho phát lại hoặc chuyển sang đọc. Không dùng giọng máy chưa duyệt để chấm. Tệp chậm không có thì ẩn nút.
3. Phân biệt kết quả đúng sau một lần phát thường, đúng sau nghe lại, đúng có trợ giúp, sai, xem đáp án, bỏ qua và lỗi kỹ thuật. Khi cần nhãn duy nhất, ưu tiên trợ giúp hơn nghe lại. Lần sửa không ghi đè câu trả lời đầu.
4. Trong [ô viết](../../src/book/write.ts), giữ chế độ viết hiện tại. Thêm chế độ nghe viết có ngữ cảnh, ban đầu không lộ chữ và pinyin. Lần lượt cho nghe lại, nghe chậm, nghĩa, pinyin, cấu tạo rồi mẫu nét theo yêu cầu. Ghi cờ hỗ trợ trước khi lộ gợi ý. Viết sau khi vừa xem mẫu là luyện thử.
5. Chỉ ghi kết quả chính thức qua luồng có sẵn khi đúng loại bài và đủ bằng chứng. Xem [sự kiện học](../../src/learning/events.ts). Không mượn mã T2 hay T13 để gán sai kỹ năng. Một lần sai chính tả không tự động thành lỗi nghe. Nếu chưa lưu được thông tin tốc độ và số lượt phát, chỉ hiển thị phân tích mới ở cuối phiên và ghi rõ giới hạn.

### 5 · J6 và A4. Kiểm chứng và đưa lên main

| Tình huống | Kết quả cần chứng minh |
|---|---|
| 7 từ đã gặp, 7 đang luyện, chưa thuộc từ nào. Viết đúng 3 trong 7 lượt hợp lệ | Hiện 43% và 3/7. Số đã gặp là 7, không phải 14 |
| 3 từ đến hạn, bộ lọc chỉ giữ 2 từ | Bấm ôn mở đúng 2 ID. Bỏ lọc thì tính lại |
| Sai cùng một từ 4 lần trong ngày, sau đó tự viết đúng trong một lượt được ghi | Danh sách luyện lại từ 1 mục về 0. Nếu không có lịch sử theo ID thì mở chọn tay |
| 8 câu nghe gồm 4 đúng ngay, 1 đúng sau chậm, 1 sai, 1 xem lời giải, 1 bỏ qua | Hiện 4/6 đúng sau một lần nghe thường, 2 chưa trả lời. Nút luyện lại lấy 4 mục, không thay tỷ lệ ban đầu |
| Chạm hai lần vào đáp án, đổi câu lúc âm đang tải, phát lỗi hoặc đóng giữa lượt | Tối đa một kết quả đầu. Âm cũ không phát ở câu mới. Không phạt lỗi kỹ thuật |
| Bản lưu trước tính năng mới, chơi khách, tài khoản, ngoại tuyến, tính năng ghép bị tắt | Đọc được bản lưu, không mất tiến độ. Các luồng học cũ vẫn dùng được |
| Điện thoại 320 × 568, 360 × 640, 390 × 844, xoay ngang, bàn phím và máy tính | Chạm được hàng cuối, ô viết không cuộn theo nét, không cắt dấu tiếng Việt, không lộ đáp án khi dùng trình đọc màn hình |

**Kiểm thử theo quy trình hiện hành.** Dùng Node phù hợp [package.json](../../package.json) và cài phụ thuộc bằng `npm ci` khi cần. Trước mỗi lần đẩy mã game, đồng bộ main, chạy lại trên đúng bản cần đẩy. Đối chiếu [AGENTS.md](../../AGENTS.md) mới nhất, nhất là lịch kiểm thử ngày và đêm theo giờ Việt Nam.

```sh
node tools/efficiency/e02b/check.mjs
npm run build
npm run test:unit
npm run test:changed -- --list
npm run test:changed
```

Kiểm tra danh sách đã bao gồm các bài liên quan và `tests/integration/story.spec.ts`. Dùng Playwright chạy bổ sung các tệp còn thiếu về Sổ từ, I02, X04, viết, âm thanh, bản lưu cũ, giao diện di động và điều hướng. Chạy trên bản build mới. Làm theo yêu cầu build riêng cho tài khoản hoặc tệp đơn khi cần. Không tự khởi chạy toàn bộ bộ test vào khung giờ repo giới hạn. Không sửa kỳ vọng đúng để che lỗi.

**Bàn giao từng phần.** Cập nhật main an toàn, kiểm tra diff, không force-push. Theo dõi **Test game** của đúng commit. Cập nhật [STATUS.md](../../STATUS.md) theo quy ước, không tự ghi Approved. Nếu lỗi phát âm hoặc chấm điểm, cho phép tắt riêng luồng mới và tiếp tục ôn theo cách cũ. Phân biệt kết quả tự động, kiểm tra trên máy thật, kiểm duyệt ngôn ngữ và đánh giá ghi nhớ sau 1 hoặc 7 ngày. Báo cáo rõ mục nào chưa làm được.

**Sau thử nghiệm · A5.** Ghi âm tự so sánh, nhiều giọng đọc và lịch sử nghe chi tiết qua nhiều ngày là phần mở rộng. Nếu triển khai ghi âm sau này, chỉ xin quyền khi người học chủ động chọn, giới hạn thời lượng, dừng micro khi rời trang, cho xóa và giữ bản ghi trong RAM. Không đưa âm giọng người chơi vào bản lưu hoặc gửi ra ngoài. Từ chối micro vẫn học được.

## Mẫu báo cáo cho chủ dự án

- **Đã chơi được** — đường vào từ game chính, các mốc đã xong và cách thử nhanh.
- **Đã thay đổi** — liên kết commit và ảnh trước/sau trên điện thoại của ba tab, một bài ghép, một câu nghe và một lượt viết.
- **Đã kiểm tra** — tên lệnh, số bài chạy, kết quả, liên kết Test game và tình trạng bản phát hành.
- **Còn thiếu** — điểm chưa có dữ liệu, máy thật, câu cần duyệt, phép đo chưa thực hiện hoặc lỗi chưa xử lý.
- **Khi cần tiếp tục** — commit gần nhất, bước còn lại đầu tiên, điều kiện tái hiện, cách tắt phần mới và tình trạng nhận việc trong STATUS.
