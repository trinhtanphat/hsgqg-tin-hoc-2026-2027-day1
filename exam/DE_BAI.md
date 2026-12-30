# HSGQG Tin học năm học 2026–2027 · Ngày 1 (30/12/2026)

**Nguồn:** bốn ảnh đề do người dùng cung cấp, lưu nguyên bản trong cùng thư mục. Phần văn bản dưới đây diễn giải đầy đủ yêu cầu, định dạng dữ liệu, ràng buộc, phân nhóm và ví dụ để tiện đọc; khi cần đối chiếu chữ gốc, xem ảnh đề.

- Thời gian thi: **180 phút**.
- Mỗi bài: giới hạn thời gian **1 giây**, bộ nhớ **1536 MB**.
- Ba bài: TASK 7 điểm, STRING 7 điểm, LKCANDY 6 điểm.
- Ngôn ngữ: PAS, CPP hoặc PY. Máy chấm tham khảo: Intel Core i9-13900K 3.20 GHz.
- Cấm dùng định hướng biên dịch chứa các từ khóa: `pragma`, `optimize`, `target`, `O3`, `Ofast`, `unroll-loops`, `avx`, `avx2`, `fma`, `omit-frame-pointer`.

Ảnh đề: [trang 1](page-1.png) · [trang 2](page-2.png) · [trang 3](page-3.png) · [trang 4](page-4.png).

## Bài 1 — TASK (7 điểm)

Có N công việc theo thứ tự, công việc thứ i có giá trị nguyên w_i. Mỗi ngày phải thực hiện một khối liên tiếp từ L đến R công việc, theo đúng thứ tự. Giá trị nhận được từ một công việc bằng w_i nhân với số thứ tự ngày thực hiện (ngày đầu là ngày 1). Hãy chia dãy thành các ngày hợp lệ để tổng giá trị lớn nhất. Dữ liệu bảo đảm tồn tại cách chia hết N công việc.

**Dữ liệu:** TASK.INP, dòng đầu N L R, dòng tiếp theo N số nguyên w_1,…,w_N.

**Kết quả:** TASK.OUT, một số nguyên là tổng giá trị lớn nhất.

**Ràng buộc:** 1≤L≤R≤N≤10^6, |w_i|≤10^6.

| Tỷ lệ | Điều kiện bổ sung |
|---|---|
|20%|N≤2000, R=N, mọi w_i>0|
|30%|N≤200|
|25%|N≤2000|
|25%|Không có ràng buộc bổ sung|

**Ví dụ**

```text
6 1 6
5 1 -2 3 1 -2
```

```text
9
```

Chia thành ngày 1: [5], ngày 2: [1,-2], ngày 3: [3,1,-2]; tổng 5+2×(1−2)+3×(3+1−2)=9.

## Bài 2 — STRING (7 điểm)

Ban đầu có chuỗi S_0 độ dài N, chỉ gồm chữ cái tiếng Anh thường. Sau t lần tạo phiên bản, các chuỗi có ID 0…t vẫn tồn tại. Xử lý Q thao tác:

- Loại 1 `1 p l r c`: tạo chuỗi S_(t+1) từ S_p bằng cách gán toàn bộ ký tự vị trí l…r thành ký tự c. Chuỗi S_p và các phiên bản trước giữ nguyên.
- Loại 2 `2 k`: xếp các chuỗi đang tồn tại theo thứ tự từ điển tăng dần; nếu nội dung trùng nhau, ID nhỏ hơn đứng trước. In ID của chuỗi đứng thứ k.

**Dữ liệu:** STRING.INP, dòng đầu N Q, dòng thứ hai S_0, tiếp theo Q dòng thao tác.

**Kết quả:** STRING.OUT, mỗi thao tác loại 2 in ID trên một dòng.

**Ràng buộc:** 1≤N,Q≤400000; 0≤p≤t; 1≤l≤r≤N; 1≤k≤t+1. Có ít nhất một thao tác loại 2.

| Tỷ lệ | Điều kiện bổ sung |
|---|---|
|20%|N,Q≤2000 và mọi thao tác loại 1 có l=r|
|24%|N×Q≤10^7|
|22%|Mọi thao tác loại 1 có l=r|
|18%|Mọi thao tác loại 2 có k=1|
|16%|Không có ràng buộc bổ sung|

**Ví dụ**

```text
5 16
abaca
2 1
1 0 3 4 b
2 2
1 0 1 5 a
2 1
2 3
1 0 4 4 b
2 2
1 2 2 4 b
2 4
2 5
1 1 3 3 a
2 3
1 0 5 5 z
2 5
2 7
```

```text
0
1
2
1
3
1
4
5
6
4
```

Các phiên bản lần lượt: S₀=abaca, S₁=abbba, S₂=aaaaa, S₃=ababa, S₄=abbba, S₅=ababa, S₆=abacz. Thứ tự cuối theo (nội dung, ID): S₂, S₃, S₅, S₀, S₆, S₁, S₄.

## Bài 3 — LKCANDY (6 điểm)

Có N hộp vuông và N hộp tròn. Hộp vuông thứ i ban đầu có x_i viên kẹo, chứa tối đa a_i viên. Hộp tròn thứ i ban đầu có y_i viên, chứa tối đa b_i viên. Có thể thêm kẹo vào từng hộp, không vượt sức chứa. Sau đó ghép mỗi hộp vuông với đúng một hộp tròn để trao cho N trẻ em. Một trẻ có ít nhất S viên nếu tổng hai hộp nhận được ≥S. Cần bảo đảm có ít nhất K trẻ nhận đủ số kẹo đó với **mọi** cách ghép một-một.

Hãy tìm lượng kẹo ít nhất cần thêm để bảo đảm yêu cầu, hoặc −1 nếu không thể.

**Dữ liệu:** LKCANDY.INP, dòng đầu T. Mỗi test bắt đầu bằng N S K, rồi N dòng x_i a_i y_i b_i.

**Kết quả:** LKCANDY.OUT, mỗi test in một số nguyên nhỏ nhất hoặc −1.

**Ràng buộc:** 1≤T≤5, 1≤K≤N≤2×10^5, 1≤S≤2×10^9; 1≤x_i≤a_i≤10^9, 1≤y_i≤b_i≤10^9.

| Tỷ lệ | Điều kiện bổ sung |
|---|---|
|20%|K=1, N≤5, mọi a_i bằng nhau và ≤5, mọi y_i=b_i|
|20%|K=1, N≤500, mọi a_i bằng nhau, mọi y_i=b_i|
|15%|N≤50000, mọi a_i bằng nhau, mọi y_i=b_i|
|15%|N≤50000, mọi y_i=b_i|
|15%|N≤50000|
|15%|Không có ràng buộc bổ sung|

**Ví dụ**

```text
3
3 10 2
6 7 5 6
4 5 4 6
2 4 3 4
3 8 1
5 6 2 4
1 3 6 7
4 5 4 5
2 10 2
4 6 4 6
3 4 3 5
```

```text
5
0
-1
```

Ở test đầu, thêm 2 viên vào hộp vuông thứ 3, 1 viên vào hộp tròn thứ 1 và 2 viên vào hộp tròn thứ 2. Khi đó vuông (6,4,4), tròn (6,6,3): mọi ghép có ít nhất hai cặp tổng ≥10. Tổng thêm tối thiểu là 5. Test 2 không cần thêm; test 3 không thể bảo đảm yêu cầu.

---

Lời giải ở website và mã C++17 trong thư mục `solutions/` được tự biên soạn độc lập, không phải lời giải chính thức hoặc xác nhận AC của ban tổ chức.
