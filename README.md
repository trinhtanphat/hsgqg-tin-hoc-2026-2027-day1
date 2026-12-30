# HSGQG Tin học 2026–2027 · Ngày 1

Bộ lời giải **tham khảo độc lập** sau buổi thi ngày 30/12/2026, trình bày bằng tiếng Việt. Không phải lời giải chính thức hoặc xác nhận AC của ban tổ chức.

## Nội dung

- `TASK`: tổng đuôi, quy hoạch động và hàng đợi đơn điệu.
- `STRING`: cây phân đoạn bền vững, xếp hạng chuỗi chính xác và Fenwick.
- `LKCANDY`: hai ngưỡng, matching/định lý König, quét mốc và heap.

Mỗi bài có tóm tắt tự diễn đạt, ý tưởng, minh họa từng bước, chứng minh, độ phức tạp, lỗi dễ mắc, mã C++17 để tải về và phạm vi kiểm thử. Bao gồm 4 ảnh đề nguyên bản do người dùng cung cấp trong `exam/`, kèm bản diễn giải đầy đủ yêu cầu, ràng buộc, phân nhóm và ví dụ trong `exam/DE_BAI.md`.

## Sử dụng

Mở website GitHub Pages từ trang repo. Nội dung HTML/CSS/JS chạy hoàn toàn trong trình duyệt, không máy chủ, không tài khoản, không theo dõi người dùng và không thư viện bên ngoài.

Để xem local, chạy máy chủ tĩnh trong thư mục repo (ví dụ `python -m http.server 8080`) rồi mở `http://127.0.0.1:8080/`. File nguồn nằm trong `solutions/`. Biên dịch từng bài bằng C++17, ví dụ:

```sh
g++ -std=c++17 -O2 -Wall -Wextra solutions/TASK.cpp -o TASK
```

Chương trình hỗ trợ file I/O theo tên bài nếu file đầu vào tồn tại; nếu không sẽ đọc stdin và ghi stdout. Không thay đổi đề gốc.

## Lưu ý về kiểm thử

Đối chiếu vét cạn ngẫu nhiên và kiểm thử biên chỉ chứng minh những trường hợp đã chạy. Thời gian và bộ nhớ trên máy kiểm thử cloud không phải số đo chính thức tại hệ thống chấm. Mã C++ không được công bố là AC nếu chưa chấm trên hệ thống chính thức.

Mã nguồn trong `solutions/` khớp nguyên byte mã đã kiểm thử độc lập:

| Bài | SHA-256 |
|---|---|
|TASK|`ae5b6a98917f4c7d630c1d2085ba24382038921cc0fe05077f736e632c4097c2`|
|STRING tối ưu|`0ed0f5a97c09d0863bedfccd48137f28a3356dbc8ca8bd72598b4c450af0189e`|
|LKCANDY tối ưu|`c72a5935fe836f340678d3722e235298acfc1efb00f568d56b8878d1b2981283`|
|STRING tham khảo|`b331a2ce829a59e09cac3f01f45c1d3753c1fe4d712077267254e7effc81a5d5`|
|LKCANDY tham khảo|`7720caa590261217b41a4bce1c40fa3bb52d96bd382d73f9295fa9f36e56f633`|

Website là tài liệu học thuật tự diễn giải, dành cho ôn tập sau buổi thi. Ảnh gốc không phải lời giải chính thức.

## Bản tối ưu cập nhật

Mặc định `solutions/STRING.cpp` dùng khóa chính xác, dense table/radix; `solutions/LKCANDY.cpp` dùng tag/radix/heapify và fread. Hai bản cũ giữ nguyên byte trong `solutions/reference/`, nhằm học và đối chiếu. TASK và bốn ảnh đề nguyên bản không thay đổi.

| Bài | Dữ liệu cloud, median 3 lượt | Cũ → mới |
|---|---|---|
| STRING | Đoạn rộng | 1,3732 → 1,0637 s |
| STRING | Nhánh ngẫu nhiên | 1,5577 → 1,4781 s |
| STRING | Sửa điểm + truy vấn | 0,9841 → 0,9649 s |
| STRING | Chuỗi trùng | 0,0898 → 0,0907 s |
| LKCANDY | Mixed, T=5 × N=200.000 | 0,8009 → 0,3421 s |
| LKCANDY | Dense, T=5 × N=200.000 | 1,298 → 0,8321 s |

STRING giảm RSS 12,7–23,3% tại trường hợp lớn; kiểm chứng độc lập 1.333 bộ/900.625 truy vấn PASS. LKCANDY kiểm chứng độc lập 12.916 ca PASS. Cùng kết quả với bản tham khảo. Số đo phụ thuộc phần cứng, không xác nhận đạt 1 giây hay AC chính thức. Xem chi tiết chứng minh và kiểm thử trên Pages.
