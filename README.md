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
|STRING|`b331a2ce829a59e09cac3f01f45c1d3753c1fe4d712077267254e7effc81a5d5`|
|LKCANDY|`7720caa590261217b41a4bce1c40fa3bb52d96bd382d73f9295fa9f36e56f633`|

Website là tài liệu học thuật tự diễn giải, dành cho ôn tập sau buổi thi. Ảnh gốc không phải lời giải chính thức.
