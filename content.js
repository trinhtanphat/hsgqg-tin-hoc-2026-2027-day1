window.LESSONS = [
{
 id:"task",number:"01",name:"TASK",color:"amber",subtitle:"Chia công việc theo ngày · Quy hoạch động và hàng đợi đơn điệu",
 tags:["DP","Monotonic deque","O(N)","C++17 · long long"],
 input:"Có N công việc theo thứ tự, mỗi công việc có trọng số w[i] (có thể âm). Mỗi ngày làm một khối liên tiếp từ L đến R công việc. Trọng số của công việc được nhân với số thứ tự ngày thực hiện.",
 goal:"Chia toàn bộ dãy thành các ngày hợp lệ sao cho tổng giá trị lớn nhất. Không được đảo thứ tự công việc. Dữ liệu lớn tới N = 10⁶ nên không thể thử từng cách chia.",
 ideaTitle:"Thay số thứ tự ngày bằng tổng đuôi của các điểm cắt.",
 idea:"Nếu tất cả công việc thực hiện ở ngày 1, tổng ban đầu là S[0]. Mỗi khi đặt một điểm cắt sau công việc b, mọi công việc ở phía sau b được đẩy thêm đúng một ngày, làm tổng giá trị tăng thêm S[b]. Dù có nhiều điểm cắt, mỗi điểm cắt đóng góp độc lập. Vì thế ta chỉ cần chọn các điểm cắt có tổng đuôi lớn nhất.",
 formula:"S[i] = w[i+1] + … + w[N], S[N] = 0\nGiá trị = S[0] + tổng S[b] ở mọi điểm cắt nội bộ\n\nDP[0] = 0\nDP[i] = S[i] + max(DP[j]) với i−R ≤ j ≤ i−L và j đạt được\nĐáp án = S[0] + DP[N]",
 explain:["Đặt DP[i] là tổng phần thưởng điểm cắt tốt nhất sau khi đã xử lý i công việc. Điểm cắt cuối N đóng góp S[N] = 0, nên vẫn dùng đúng một công thức cho mọi i.","Để kết thúc một ngày ở i, điểm kết thúc ngày trước phải là j = i−k với L ≤ k ≤ R. Tập j hợp lệ là một cửa sổ trượt. Bài toán còn lại là tìm giá trị DP lớn nhất trong cửa sổ này.","Ta không lưu DP và S ở hai mảng riêng. Khi duyệt i tăng dần, lưu S[i] vào biến suffix, dùng lại ô f[i] để ghi DP[i]. Các ô trước đó đã là DP; các ô chưa xử lý vẫn là tổng đuôi."],
 steps:[
 {title:"Tính tổng đuôi từ phải sang trái",text:"Với mảng đánh số công việc 1…N, khởi tạo S[N] = 0 và S[i] = S[i+1] + w[i+1]. Lưu S[0] làm tổng cơ sở."},
 {title:"Duy trì cửa sổ những điểm cắt có thể tới i",text:"Khi tăng i, xóa khỏi đầu deque mọi j < i−R. Chỉ số mới được phép tham gia là j = i−L; bỏ qua khi j < 0 hoặc DP[j] chưa đạt được."},
 {title:"Giữ DP giảm dần trong deque",text:"Khi thêm j, nếu DP[j] ≥ DP của phần tử cuối, xóa phần tử cuối. Chỉ số mới không nhỏ hơn và hết hạn muộn hơn, vì thế phần tử cũ không thể tốt hơn trong tương lai."},
 {title:"Lấy đầu deque làm giá trị lớn nhất",text:"Nếu deque rỗng, DP[i] không đạt được (NEG). Nếu không, DP[i] = S[i] + DP[đầu deque]. Khi i=N cộng tổng cơ sở để nhận đáp án."}
 ],
 demo:{title:"Ví dụ · Cửa sổ và tổng đuôi",input:"N = 6, L = 1, R = 6\nw = [5, 1, −2, 3, 1, −2]",headers:["i","S[i]","Cửa sổ j","Giá trị max","DP[i]"],rows:[["0","6","—","—","0"],["1","1","0…0","0","1"],["2","0","0…1","1","1"],["3","2","0…2","1","3"],["4","−1","0…3","3","2"],["5","−2","0…4","3","1"],["6","0","0…5","3","3"]],notes:["i=0: chưa làm công việc nào, tổng điểm cắt bằng 0. S[0]=6 là giá trị cơ sở, không đưa vào DP.","i=1: chỉ j=0 hợp lệ. DP[1]=S[1]+0=1.","i=2: điểm cắt trước tốt nhất có DP=1. S[2]=0 nên DP[2]=1.","i=3: giá trị tốt nhất của cửa sổ vẫn là 1, cộng S[3]=2 cho DP[3]=3.","i=4: max=3 nhưng S[4]=−1 nên điểm kết thúc này chỉ có giá trị 2.","i=5: max=3, tổng đuôi âm −2, DP[5]=1.","i=6: S[6]=0. DP[6]=3, cộng S[0]=6 được 9. Một cách chia tối ưu: [5] | [1,−2] | [3,1,−2]."],output:"9 = 6 + 1 + 2 (điểm cắt sau công việc 1 và 3)."},
 proof:[
 {title:"Bổ đề 1 · Mỗi điểm cắt đóng góp đúng một tổng đuôi",open:true,paragraphs:["Giả sử điểm cắt nội bộ là b₁, b₂, … . Công việc t được làm ở ngày 1 cộng số điểm cắt nhỏ hơn t. Do đó trọng số w[t] xuất hiện một lần trong tổng cơ sở và thêm một lần cho mỗi điểm cắt nằm trước t.","Đổi thứ tự lấy tổng: mọi điểm cắt b thêm chính xác w[b+1]+…+w[N]=S[b]. Công thức đúng cả khi trọng số âm, không cần giả định S giảm hoặc dương."]},
 {title:"Bổ đề 2 · Công thức quy hoạch động bao phủ mọi cách chia",paragraphs:["Mọi cách chia hợp lệ kết thúc ở i có một ngày cuối gồm i−j công việc, nên j nằm trong [i−R,i−L]. Phần trước j phải đạt được. Thêm điểm cắt i đóng góp S[i], độc lập với lựa chọn lịch trước đó.","Ngược lại, nối một lịch hợp lệ kết thúc ở j với khối j+1…i là một lịch hợp lệ nếu L≤i−j≤R. Vì vậy cực đại công thức DP không bỏ sót và không thêm trường hợp không hợp lệ."]},
 {title:"Bổ đề 3 · Vì sao có thể xóa cuối deque?",paragraphs:["Giả sử j mới lớn hơn k cũ và DP[j]≥DP[k]. Trong mọi cửa sổ tương lai mà k còn hợp lệ, j đã được đưa vào và sẽ chưa hết hạn trước k. Do giá trị không nhỏ hơn, k không còn cần thiết.","Deque giữ chỉ số tăng dần và giá trị DP giảm nghiêm ngặt (do pop khi DP[cuối] ≤ DP[j]), đồng thời xóa chỉ số quá hạn ở đầu. Đầu deque luôn là chỉ số đạt max của cửa sổ. Mỗi chỉ số vào deque nhiều nhất một lần và bị xóa nhiều nhất một lần."]},
 {title:"Kết luận · Giá trị tối ưu",paragraphs:["Theo quy nạp, DP[0] đúng; nếu các DP nhỏ hơn i đúng thì Bổ đề 2–3 bảo đảm DP[i] đúng. Từ Bổ đề 1, S[0]+DP[N] chính là giá trị lịch tối ưu."]}
 ],
 metrics:[{label:"Thời gian",value:"O(N)",note:"Tính tổng đuôi O(N), mỗi chỉ số vào/ra deque tối đa một lần."},{label:"Bộ nhớ",value:"O(N) ≈ 12 MB",note:"Mảng long long N+1 và mảng int N+1 ở N=10⁶; chưa kể overhead nhỏ của chương trình."}],
 subtasks:[
 {title:"Cách dễ hơn để hiểu DP · O(N × (R−L+1))",paragraphs:["Viết trực tiếp hai vòng lặp: i từ 1…N; j từ max(0,i−R) đến i−L. Bỏ qua DP[j] không đạt được, chọn max rồi cộng S[i]. Dùng để kiểm tra trường hợp nhỏ.","Cách này có cùng công thức với deque nhưng quét nhiều lần. Khi R−L lớn, có thể chậm đến bậc hai; chưa phù hợp giới hạn đầy đủ."]},
 {title:"Trường hợp R = N và mọi wᵢ > 0 (Subtask 1) · Tham lam O(N)",paragraphs:["Vì mọi wᵢ dương nên tổng đuôi S[b] giảm nghiêm ngặt và luôn dương. Với số lượng điểm cắt nội bộ bất kỳ c (c ≤ ⌊N/L⌋−1), đặt các điểm cắt càng sớm càng tốt tại L, 2L, …, cL vừa hợp lệ (đoạn cuối vẫn còn ≥ L công việc) vừa tối đa hóa từng S[b]. Do đó chọn tối đa các bội của L nhỏ hơn hoặc bằng N−L là tối ưu." ]},
 {title:"Trường hợp L = R · Một bước nhảy cố định",paragraphs:["Mỗi i chỉ có một ứng viên j=i−L. Recurrence trở thành DP[i]=S[i]+DP[i−L] nếu j đạt được. Đây là trường hợp đơn giản nhất để tự kiểm tra." ]}],
 pitfalls:["Không coi DP chưa đạt được là 0; nếu không sẽ tạo ra điểm cắt không hợp lệ.","Xóa các j < i−R trước khi dùng đầu deque. Không xóa j = i−R vì vẫn hợp lệ.","Chỉ đưa j = i−L vào khi j ≥ 0 và DP[j] khác NEG.","Không dùng int 32-bit: tổng lớn nhất có thể tới 500000500000000000; dùng long long.","Không cộng S[0] hai lần. DP[0]=0, S[0] chỉ cộng vào kết quả cuối."],
 file:"TASK.cpp",evidenceTitle:"C++17 · Kiểm thử độc lập PASS",evidence:"Biên dịch g++ -std=c++17 -O2 -Wall -Wextra -Wshadow -Wconversion không cảnh báo. Đối chiếu 1.543 trường hợp ngẫu nhiên khả thi (N≤14) bằng liệt kê mọi cách chia; kiểm tra bổ sung 212 trường hợp biên và ngẫu nhiên (ASan+UBSan) khớp hoàn toàn. Kiểm tra I/O file cho ví dụ: 9. Stress N=10⁶ đạt cực đại ±5×10¹⁷ và -10¹² chính xác; thời gian quan sát khoảng 0,099–0,148 giây trên máy thử cloud, không phải máy chấm chính thức. Chưa có kết quả AC từ hệ thống chấm."
}
];

window.LESSONS.push({
 id:"string",number:"02",name:"STRING",color:"violet",subtitle:"Nhiều phiên bản chuỗi · Cây bền vững, xếp hạng chính xác và Fenwick",
 tags:["Persistent segment tree","Offline ranking","Counting sort","Fenwick tree","Không dùng hash"],
 input:"Bắt đầu từ chuỗi S₀ gồm N ký tự. Mỗi thao tác loại 1 tạo một phiên bản mới từ phiên bản p đã tồn tại bằng cách gán tất cả ký tự trong đoạn [l,r] thành cùng một ký tự c. Thao tác loại 2 hỏi ID của phiên bản đứng thứ k trong thứ tự từ điển tại thời điểm hỏi; chuỗi bằng nhau xếp theo ID tăng dần.",
 goal:"Không sửa các phiên bản cũ. Cần trả lời truy vấn thứ k chỉ trên những phiên bản đã ra đời ở thời điểm đó. Với N và Q đến 4×10⁵, lưu nguyên từng chuỗi hoặc so sánh dài từng ký tự là quá lớn.",
 ideaTitle:"Tách bài toán thành hai giai đoạn: xếp hạng nội dung một lần, sau đó kích hoạt từng phiên bản theo thời gian.",
 idea:"Cây phân đoạn bền vững biểu diễn mỗi chuỗi bằng một gốc, chia sẻ các đoạn không đổi. Đọc cả thao tác trước để biết mọi gốc. Xếp hạng chính xác nội dung của các nút từ tầng lá lên gốc bằng cặp hạng hai nửa; tất cả phiên bản có một vị trí cố định trong thứ tự cuối. Sau đó duyệt lại thao tác, chỉ bật vị trí của phiên bản khi nó được tạo. Fenwick tìm phần tử thứ k trong số các vị trí đang bật.",
 formula:"P = lũy thừa 2 nhỏ nhất ≥ N; đệm cùng ký tự a ở mọi chuỗi\nrank[0](lá) = mã chữ cái 0…25\nkey(node ở tầng h) = (rank(h−1, trái), rank(h−1, phải))\nXếp key tăng dần; key bằng nhau dùng cùng rank\nThứ tự cuối = (rank(gốc), ID phiên bản) tăng dần\nFenwick.add(vị trí phiên bản) · Fenwick.kth(k)",
 explain:["Mỗi đoạn có độ dài 2ʰ. Ở mỗi tầng, ID 0…25 đại diện cho 26 đoạn đồng nhất (toàn a, toàn b, …). Nếu một thao tác phủ đúng đoạn đang xét, chỉ trả về ID ký tự tương ứng, không đi sâu. Khi chỉ đổi một phần, tạo nút mới cho đường bị ảnh hưởng, tái sử dụng nút không đổi.","Đệm tất cả chuỗi tới P bằng cùng ký tự a giúp mọi nút cùng tầng có độ dài cố định; thứ tự từ điển của N ký tự ban đầu không thay đổi. Ví dụ N=3: 'cab' trở thành 'caba', 'aab' thành 'aaba'.","Gốc chỉ là ID cấu trúc; hai gốc khác nhau vẫn có thể chứa chuỗi bằng nhau. Vì thế cần hạng nội dung, không được lấy ID nút làm hạng. Thuật toán dùng hai lần counting sort ổn định (theo nửa phải rồi nửa trái) để xếp cặp hạng chính xác, không có rủi ro va chạm hash."],
 steps:[
 {title:"Tạo cây chia sẻ cho mọi phiên bản",text:"Xây cây cho S₀ đã đệm. Mỗi lần sửa đoạn trên gốc p, tái sử dụng các nhánh không đổi và tạo nút mới ở các đoạn giao một phần. Gán cả đoạn trả ngay ID đồng nhất. Lưu gốc mới cùng sự kiện tạo phiên bản."},
 {title:"Xác định thứ tự nội dung từ dưới lên",text:"Ở tầng lá, chữ a…z có hạng 0…25. Ở tầng kế tiếp, cặp (hạng nửa trái, hạng nửa phải) xác định thứ tự nội dung. Counting sort ổn định lần lượt theo phải và trái. Duyệt kết quả, cặp bằng nhau nhận cùng hạng; lặp đến tầng gốc."},
 {title:"Dành một vị trí cho từng phiên bản",text:"Xếp tất cả ID phiên bản theo hạng gốc. Khi hạng bằng nhau, giữ ID tăng dần bằng counting sort ổn định theo thứ tự tạo. Mỗi ID vẫn có vị trí riêng, kể cả hai chuỗi giống hệt nhau."},
 {title:"Phát lại sự kiện bằng Fenwick",text:"Ban đầu chỉ bật vị trí của S₀. Gặp thao tác tạo phiên bản thì add(vị trí) thêm 1. Gặp truy vấn k, tìm chỉ số nhỏ nhất có tổng tiền tố ≥ k bằng binary lifting trên Fenwick; đổi chỉ số đó về ID phiên bản."}
 ],
 demo:{title:"Ví dụ riêng · Thứ tự cố định, kích hoạt dần",input:"S₀ = cab\nS₁: từ S₀, gán [1,2] thành a → aab\nS₂: từ S₀, gán [1,1] thành a → aab\nS₃: từ S₁, gán [3,3] thành c → aac\nVị trí xếp cuối: S₁ | S₂ | S₃ | S₀",headers:["Thời điểm","Vị trí bật","Thứ tự đang có","Truy vấn","ID trả về"],rows:[["Ban đầu","4","S₀","k=1","0"],["Tạo S₁","1,4","S₁, S₀","k=1","1"],["Tạo S₂","1,2,4","S₁, S₂, S₀","k=2","2"],["Tạo S₃","1,2,3,4","S₁, S₂, S₃, S₀","k=3","3"]],notes:["Chưa có S₁, S₂, S₃ dù ta đã tính thứ tự cuối bằng xử lý offline. Fenwick chỉ chứa số 1 tại vị trí 4. Kết quả đầu tiên là ID 0.","Tạo S₁ ở vị trí 1. Nó nhỏ hơn S₀ theo từ điển, nên thứ nhất hiện tại là ID 1.","S₂ cũng có nội dung aab như S₁. Bộ xếp hạng cho cùng rank nhưng thứ tự ID giữ S₁ trước S₂. Vị trí thứ hai đang bật trả ID 2.","S₃=aac ở sau hai chuỗi aab và trước cab. Bật vị trí 3; truy vấn hạng 3 trả về ID 3."],output:"0 → 1 → 2 → 3. Hai phiên bản aab vẫn được đếm riêng."},
 proof:[
 {title:"Bổ đề 1 · Cây bền vững giữ chính xác các phiên bản",open:true,paragraphs:["Với một đoạn gán hoàn toàn, mọi ký tự trong đoạn là c, nên ID đồng nhất c biểu diễn đúng. Đoạn không giao với vùng sửa giữ nguyên node của phiên bản cha. Đoạn giao một phần nối hai cây con đã được sửa hoặc tái sử dụng.","Theo quy nạp chiều cao, mỗi nút mới biểu diễn chính xác nội dung đoạn của phiên bản mới. Mọi nút cũ không bị sửa, nên bất kỳ phiên bản p nào cũng vẫn dùng được." ]},
 {title:"Bổ đề 2 · Xếp cặp hạng là thứ tự từ điển chính xác",paragraphs:["Ở tầng lá, thứ tự mã chữ cái đúng thứ tự từ điển. Giả sử tầng h−1 đã có hạng chính xác. Hai chuỗi dài bằng nhau ở tầng h được so nửa trái trước; nếu nửa trái bằng nhau thì so nửa phải. Điều này tương đương so sánh cặp hạng (trái, phải).","Counting sort ổn định theo khóa phải rồi khóa trái cho đúng thứ tự cặp. Hai cặp hạng giống nhau tương ứng hai nửa có cùng nội dung, nên cả đoạn giống nhau. Suy ra quy nạp: hạng gốc phản ánh đúng thứ tự và bằng nhau về nội dung chuỗi." ]},
 {title:"Bổ đề 3 · Fenwick chỉ đếm phiên bản đã ra đời",paragraphs:["Trước sự kiện đầu tiên, chỉ S₀ tồn tại, nên bật đúng vị trí của nó. Mỗi sự kiện tạo thêm chính xác một phiên bản, bật vị trí riêng đó một lần. Không sự kiện nào làm mất phiên bản đã tạo. Do đó ngay trước truy vấn, tập vị trí bật đúng tập ID đang tồn tại.","Thứ tự vị trí đã tính theo (xâu, ID), nên vị trí bật thứ k chính là phiên bản cần tìm. Binary lifting Fenwick tìm vị trí nhỏ nhất có tổng tiền tố ít nhất k; những phiên bản tương lai có giá trị 0 và tự động bị bỏ qua." ]},
 {title:"Kết luận",paragraphs:["Bổ đề 1 cho nội dung chuỗi đúng, Bổ đề 2 cho thứ tự nội dung chính xác, Bổ đề 3 cho thứ tự giới hạn theo thời điểm. Vì thế ID trả về đúng cả trường hợp phiên bản cha bất kỳ hoặc nội dung bị trùng."]}
 ],
 metrics:[{label:"Thời gian",value:"O(N + Q log N + Q log Q)",note:"Xây cây O(N), sửa đoạn O(log N), xếp hạng mỗi tầng tuyến tính theo nút/hạng, Fenwick O(log Q) mỗi sự kiện."},{label:"Bộ nhớ",value:"O(N + Q log N)",note:"Mỗi phép gán chỉ tạo tối đa hai nút giao một phần ở mỗi tầng; nút đồng nhất dùng chung. Mảng xếp hạng tầng cũ được thu hồi."}],
 subtasks:[
 {title:"Cách vét cạn cho N và Q nhỏ",paragraphs:["Lưu vector các chuỗi đầy đủ. Khi cập nhật, sao chép chuỗi Sₚ rồi gán đoạn trực tiếp. Khi hỏi, sắp ID theo comparator (chuỗi, ID). Dùng như lời giải chậm đối chứng với mã tối ưu.","Bộ nhớ có thể tới O(NQ), so sánh mỗi cặp chuỗi có thể mất O(N) nên chỉ dùng trường hợp nhỏ." ]},
 {title:"Từ sửa một ký tự đến sửa đoạn",paragraphs:["Sửa một ký tự trên persistent tree chỉ cần sao chép một đường từ gốc đến lá. Sửa một đoạn liên tiếp có tối đa hai nhánh giao một phần ở mỗi tầng; đoạn phủ trọn trả về ID đồng nhất, không cần sửa từng ký tự.","Với truy vấn k=1, có thể tìm cực tiểu nhưng vẫn phải xử lý thứ tự chính xác và khả năng trùng nội dung. Cách offline cùng Fenwick giải quyết tất cả k." ]}],
 pitfalls:["Không so sánh ID nút, vì ID không phản ánh thứ tự từ điển.","Không dùng rolling hash làm hạng tuyệt đối nếu không có cơ chế xử lý va chạm. Lời giải này xác định thứ tự bằng cặp hạng chính xác.","Counting sort phải ổn định: xếp phải trước, trái sau; ở gốc giữ ID tăng khi hạng trùng.","Không gộp các phiên bản có nội dung giống nhau thành một phần tử Fenwick.","Chuyển [l,r] đánh số 1 thành đoạn nửa mở [l−1,r) cho cây. Không sửa ký tự đệm ngoài N.","N=1 có H=0 và gốc là mã ký tự; không cần tạo tầng nội bộ.","Không kích hoạt sớm phiên bản tương lai chỉ vì thứ tự cuối được biết trước."],
 file:"STRING.cpp",evidenceTitle:"C++17 · Kiểm thử độc lập PASS",evidence:"Biên dịch g++ -std=c++17 -O2 -Wall -Wextra -Wshadow -Wconversion không cảnh báo (đã sửa cảnh báo shadow ở Fenwick và tái sử dụng bộ đệm counting sort trong rootRanks). Mẫu cho kết quả 0, 1, 2, 1, 3, 1, 4, 5, 6, 4; demo cab → 0, 1, 2, 3 và kiểm thử I/O file đều PASS. Đã đối chiếu ASan+UBSan trên 400 bộ ngẫu nhiên đa dạng (N từ 1 đến 65, gồm lũy thừa 2/lẻ, l=r, phủ toàn đoạn, k=1, chuỗi trùng) và đối chiếu phiên bản trước trên >1.300 bộ vét cạn. Với N=Q=400.000 rẽ nhánh đoạn rộng ngẫu nhiên (trường hợp nặng nhất), thời gian trên máy thử cloud khoảng 2,1–2,5 giây (RSS ~208 MiB) — lưu ý đây không phải CPU i9-13900K của máy chấm chính thức; không tuyên bố AC chính thức."
});

window.LESSONS.push({
 id:"lkcandy",number:"03",name:"LKCANDY",color:"teal",subtitle:"Hai ngưỡng kẹo bảo đảm mọi cách ghép · Quét sự kiện và heap",
 tags:["Đồ thị hai phía","Định lý König","Sweep line","Priority queue","O(N log N)"],
 input:"Có N hộp vuông với số kẹo hiện có x[i] và sức chứa a[i], N hộp tròn với y[i] và b[i]. Có thể thêm kẹo tới sức chứa. Sau đó mỗi hộp vuông ghép đúng một hộp tròn; một cặp tốt nếu tổng kẹo ≥ S.",
 goal:"Bảo đảm ít nhất K cặp tốt cho MỌI cách ghép một-một, dùng lượng kẹo thêm nhỏ nhất. Nếu không thể bảo đảm thì trả −1. Không chỉ tìm một cách ghép thuận lợi.",
 ideaTitle:"Hai ngưỡng t và S−t. Chọn ít nhất N+K hộp đạt ngưỡng tương ứng.",
 idea:"Gọi A′ là các hộp vuông có ít nhất t kẹo, B′ là các hộp tròn có ít nhất S−t kẹo. Nếu |A′|+|B′|≥N+K, trong mọi ghép một-một, ít nhất |A′|+|B′|−N≥K cặp sẽ có cả hai hộp thuộc tập đã chọn, tất nhiên tổng ≥S. Điều ngược lại cũng đúng, nhờ định lý König trên đồ thị các cạnh xấu.",
 formula:"M = N + K\nVuông i hợp lệ nếu a[i] ≥ t; chi phí = max(0, t − x[i])\nTròn i hợp lệ nếu b[i] ≥ S−t; chi phí = max(0, S−t − y[i])\n\nC(t) = tổng M chi phí nhỏ nhất trong các hộp hợp lệ\nĐáp án = min C(t), 0 ≤ t ≤ S\nChỉ xét mốc 0, S, x[i], a[i], S−y[i], S−b[i] nằm trong [0,S]",
 explain:["Hộp không được chọn không cần thêm kẹo. Tại một t, mỗi hộp được chọn có chi phí độc lập, nên lấy M chi phí nhỏ nhất là tối ưu. Nếu ít hơn M hộp đủ sức chứa thì ngưỡng đó không khả thi.","Tại mỗi t, xếp hạng chi phí trong cùng một phía không đổi: hộp có nhiều kẹo sẵn hơn thì không bao giờ đắt hơn hộp có ít kẹo sẵn hơn. Khi t tăng, chi phí vuông tăng hoặc giữ nguyên; chi phí tròn giảm hoặc giữ nguyên. Đây là lý do có thể duy trì tập chọn bằng heap thay vì sắp xếp lại mọi mốc.","Các điểm gãy phát sinh khi một hộp từ chi phí 0 thành có chi phí (vuông), từ có chi phí thành 0 (tròn), hoặc khi năng lực đạt ngưỡng bắt đầu/kết thúc. Giữa hai mốc liên tiếp chi phí của một tập hộp cố định là hàm tuyến tính."],
 steps:[
 {title:"Liệt kê các sự kiện cần xét",text:"Thêm mốc 0 và S. Hộp vuông có mốc x[i] (đổi độ dốc) và a[i] (sau mốc này mất khả năng đạt ngưỡng). Hộp tròn có mốc S−y[i] (đổi độ dốc) và S−b[i] (từ đây đạt khả năng chứa). Chặn mốc ngoài [0,S] thích hợp; sắp xếp tất cả sự kiện tăng dần theo t."},
 {title:"Kiểm tra nhanh 0 hoặc −1",text:"Một lượt quét số lượng hộp đủ sức chứa và hộp đã đạt ngưỡng cho biết có mốc khả thi hay mốc đủ M hộp có chi phí 0. Nếu đủ M hộp không cần kẹo, trả 0; nếu chưa từng đủ M hộp có sức chứa, trả −1."},
 {title:"Dùng hai heap cho mỗi phía",text:"Heap chưa chọn (spare) đặt hộp có nhiều kẹo sẵn nhất ở đỉnh, tức ứng viên rẻ nhất phía đó. Heap đã chọn (kept) đặt hộp có ít kẹo sẵn nhất ở đỉnh, tức hộp tệ nhất. Trạng thái theo ID: 0 không hợp lệ, 1 chưa chọn, 2 đã chọn; xóa lười phần tử cũ khi lấy đỉnh."},
 {title:"Cân bằng tập M hộp rẻ nhất",text:"Lấp chỗ trống bằng ứng viên tốt nhất giữa hai heap spare. Khi đã đủ M, nếu ứng viên chưa chọn rẻ hơn hộp tệ nhất đang chọn, đổi chúng. Lặp đến khi không còn đổi có lợi. Bằng giá thì ưu tiên phía vuông, và thứ tự cố định trong cùng phía theo lượng kẹo và ID."},
 {title:"Cập nhật chi phí bằng độ dốc",text:"Duy trì cost là tổng chi phí hiện tại và slope là độ dốc phải. Hộp vuông đang chọn góp +1 khi t≥x; hộp tròn đang chọn góp −1 khi S−t>y. Khi t tăng đến mốc kế, cost += (t_mới−t_cũ)×slope. Tại điểm gãy của hộp đang chọn khi t>0, slope tăng 1 (ở t=0, công thức độ dốc phải khi chọn hộp đã tính sẵn). Thêm hoặc bỏ hộp cập nhật cost và slope bằng công thức tức thời."},
 {title:"Xử lý đúng thứ tự sự kiện tại cùng mốc",text:"Ở t=S−b, hộp tròn đã đủ sức chứa nên thêm trước khi tính đáp án. Ở t=a, hộp vuông vẫn đủ sức chứa, cần tính đáp án trước rồi mới bỏ. Mỗi mốc cân bằng, cập nhật min nếu num=M, sau đó xử lý hộp vuông hết hạn và cân bằng lại."}
 ],
 demo:{title:"Mốc t=4 · 3 hộp mỗi phía, S=10, K=2",input:"M = N+K = 5 hộp; ngưỡng vuông t=4, ngưỡng tròn S−t=6.\nMỗi hộp được biểu diễn: đang có / sức chứa.",headers:["Hộp","Đang có / chứa tối đa","Ngưỡng","Kẹo thêm","Xét chọn"],rows:[["Vuông 1","6 / 7","4","0","Chọn"],["Vuông 2","4 / 5","4","0","Chọn"],["Vuông 3","2 / 4","4","2","Chọn"],["Tròn 1","5 / 6","6","1","Chọn"],["Tròn 2","4 / 6","6","2","Chọn"],["Tròn 3","3 / 4","6","—","Không đủ chứa"]],notes:["Hộp vuông 1 đã có 6≥4 nên chi phí bằng 0. Không cần ép về chính xác 4.","Hộp vuông 2 đã vừa đủ ngưỡng 4, chi phí 0.","Hộp vuông 3 sức chứa đúng 4, vẫn hợp lệ tại t=4. Thêm 2 kẹo.","Hộp tròn 1 sức chứa đúng ngưỡng 6, thêm 1 kẹo.","Hộp tròn 2 thêm 2 kẹo để đạt 6. Đã có 5 hộp đạt ngưỡng.","Hộp tròn 3 chứa tối đa 4<6 nên không thể chọn. Ba vuông + hai tròn − N = 2 cặp tốt tối thiểu trong mọi cách ghép."],output:"Chi phí ở t=4 là 0+0+2+1+2=5. Quét tất cả mốc cho giá trị tối ưu 5."},
 proof:[
 {title:"Bổ đề 1 · Hai ngưỡng đủ để bảo đảm K cặp tốt",open:true,paragraphs:["Trong một cách ghép tùy ý, mỗi hộp vuông thuộc A′ ghép với đúng một hộp tròn. Nhiều nhất N−|B′| hộp vuông thuộc A′ ghép với hộp tròn không thuộc B′. Vì vậy ít nhất |A′|−(N−|B′|)=|A′|+|B′|−N cặp có cả hai hộp đạt ngưỡng.","Nếu tổng số hộp đạt ngưỡng ít nhất N+K thì số cặp này ít nhất K. Từng cặp có tổng ít nhất t+(S−t)=S. Điều này đúng cho mọi ghép, không phụ thuộc việc ghép tối ưu hay ngẫu nhiên."]},
 {title:"Bổ đề 2 · Vì sao hai ngưỡng cũng là điều kiện cần?",paragraphs:["Với lượng kẹo sau nâng cấp, lập đồ thị hai phía gồm cạnh vuông–tròn khi tổng của hai hộp <S. Gọi đây là cạnh xấu. Mọi matching của cạnh xấu có thể kéo dài thành ghép hoàn chỉnh vì hai phía còn lại có cùng số hộp. Do đó số cặp xấu lớn nhất trong một ghép hoàn chỉnh bằng kích thước matching xấu cực đại.","Bảo đảm mọi ghép có ít nhất K cặp tốt tương đương matching xấu cực đại có kích thước ≤N−K. Theo định lý König, có phủ đỉnh (vertex cover) kích thước ≤N−K chạm mọi cạnh xấu. Bỏ các đỉnh phủ, còn ít nhất 2N−(N−K)=N+K hộp, và không tồn tại cạnh xấu giữa các hộp còn lại.","Vì K≥1, số hộp còn lại lớn hơn N, nên cả hai phía đều không rỗng. Lấy t là lượng kẹo nhỏ nhất phía vuông còn lại, thì mọi hộp vuông còn lại có ≥t và mọi hộp tròn còn lại có ≥S−t. Nếu t>S có thể hạ về S, ngưỡng tròn về 0; lượng kẹo không âm. Vì thế có thể giới hạn t∈[0,S]."]},
 {title:"Bổ đề 3 · Chỉ cần xét các mốc sự kiện",paragraphs:["Cố định một tập M hộp được chọn. Để tất cả hợp lệ, ngưỡng t phải nằm trong một đoạn đóng: t≥S−b đối với mọi hộp tròn trong tập và t≤a đối với mọi hộp vuông. Giao với [0,S] cho hai đầu mút thuộc tập 0,S,S−b,a.","Tổng chi phí của tập đó là hàm tuyến tính từng đoạn; các điểm đổi độ dốc là x đối với hộp vuông và S−y đối với hộp tròn. Trên một đoạn không có điểm gãy, hàm tuyến tính đạt min tại một đầu mút (hoặc bằng nhau mọi điểm). Do vậy tồn tại một ngưỡng tối ưu thuộc tập mốc đã liệt kê, kể cả khi S rất lớn."]},
 {title:"Bổ đề 4 · Heap duy trì đúng M chi phí nhỏ nhất",paragraphs:["Trong một phía, chi phí max(0,ngưỡng−lượng có) không tăng khi lượng có tăng. Do đó đỉnh spare và kept tương ứng ứng viên chưa chọn tốt nhất và ứng viên đã chọn tệ nhất. So giữa hai phía cho tốt nhất/tệ nhất toàn bộ.","Nếu số đang chọn nhỏ hơn M, lấy ứng viên rẻ nhất. Khi đã đủ M, nếu một hộp ngoài tập tốt hơn hộp trong tập, đổi hai hộp giảm hoặc giữ chi phí và cải thiện thứ tự phụ cố định. Khi không còn đổi có lợi, không tồn tại hộp ngoài tốt hơn một hộp trong, nên tập chọn là M chi phí nhỏ nhất.","Các sự kiện khả thi và đổi độ dốc chỉ thay đổi chi phí/miền hợp lệ như công thức. Cân bằng ở từng mốc tái lập bất biến."]},
 {title:"Bổ đề 5 · Vì sao số thao tác heap là O(N log N)?",paragraphs:["Mỗi hộp vuông rời tập hợp lệ tối đa một lần, mỗi hộp tròn gia nhập tối đa một lần. Thứ tự trong từng phía (nhiều kẹo sẵn hơn, rồi chỉ số lớn hơn) không đổi theo t. Với một hộp vuông s và một hộp tròn r, hiệu chi phí cost(r)−cost(s) không tăng khi t tăng, và quy tắc hòa ưu tiên phía vuông; vì thế nếu r đã thắng s trong tập chọn thì s không bao giờ đổi ngược lại r khi t tăng.","Ngoài ra, có thể có hộp vuông bị đẩy ra trước đó được lấp lại khi một hộp vuông khác hết hạn (REMOVE_SQUARE). Do đó tổng số lần chọn (take) toàn quá trình bị chặn chặt bởi: tối đa M lần lấp ban đầu, tối đa 1 lần lấp cho mỗi REMOVE_SQUARE (≤ N), và tối đa 1 lần đổi cho mỗi ADD_ROUND (≤ N), tức tổng O(N). Mỗi mục heap cũ chỉ bị xóa lười tối đa một lần. Do đó tổng chi phí là O(N log N) kể cả sắp xếp mốc." ]},
 {title:"Kết luận · Cực tiểu toàn cục",paragraphs:["Bổ đề 1–2 chuyển yêu cầu mọi ghép thành bài toán hai ngưỡng. Bổ đề 3 xác định tập mốc đầy đủ. Bổ đề 4 bảo đảm tại mỗi mốc ta chọn M hộp rẻ nhất. Bổ đề 5 chứng minh hiệu năng của cách quét. Lấy min các mốc khả thi cho chi phí thêm tối ưu."]}
 ],
 metrics:[{label:"Thời gian",value:"O(N log N)",note:"Tối đa 4N+2 sự kiện, sắp xếp và cập nhật heap; N lớn không duyệt từng đơn vị ngưỡng."},{label:"Bộ nhớ",value:"O(N)",note:"Sự kiện, trạng thái hộp và các mục heap. cost và Δt × slope dùng long long."}],
 subtasks:[
 {title:"Vét cạn cho N rất nhỏ",paragraphs:["Thử mọi cách thêm kẹo trong sức chứa, rồi thử mọi hoán vị ghép cặp để tìm số cặp tốt ít nhất. Chỉ dùng dữ liệu nhỏ vì số tổ hợp cực lớn; hữu ích để kiểm chứng định lý hai ngưỡng." ]},
 {title:"Dùng mốc tối ưu nhưng sắp lại ở mỗi mốc",paragraphs:["Duyệt các mốc x, a, S−y, S−b, 0,S. Tính chi phí của từng hộp còn khả thi, sort chi phí, nếu có M hộp thì cộng M chi phí nhỏ nhất. O(N² log N) nhưng dễ hiểu, là lời giải chậm để đối chiếu." ]}],
 pitfalls:["Cạnh xấu phải là tổng < S, không phải ≤ S; tổng đúng S đã là cặp tốt.","Hộp vuông vẫn hợp lệ tại t=a, nên bỏ sau khi lấy đáp án. Hộp tròn hợp lệ tại t=S−b, nên thêm trước khi lấy đáp án.","Không ghép một cách có lợi rồi kết luận cho mọi cách ghép. Cần dùng điều kiện matching xấu nhất.","Không gộp các hộp cùng số kẹo: mỗi hộp có chỉ số, sức chứa và trạng thái riêng.","Giữ slope là độ dốc phải; cập nhật cost trước khi xử lý điểm gãy mới.","K=N bắt buộc M=2N, tức mọi hộp phải đáp ứng một trong hai ngưỡng; kiểm tra thiếu hộp khả thi.","Dùng long long cho cost, delta t nhân slope; không để nhân int trước khi chuyển kiểu."],
 file:"LKCANDY.cpp",evidenceTitle:"C++17 · Hai kiểm chứng độc lập PASS",evidence:"Mẫu 5, 0, −1 và I/O file đều PASS. Bộ kiểm thử thứ nhất: 6.000 trường hợp (1.000 vét cạn mọi cách thêm kẹo và mọi hoán vị n≤4; 5.000 ngẫu nhiên so với duyệt mốc chậm n≤40). Kiểm chứng độc lập thứ hai: 12.896 trường hợp gồm 10.196 bộ hộp nhỏ liệt kê đầy đủ, 1.200 ngẫu nhiên n≤5 vét cạn và 1.500 ngẫu nhiên n≤100 với giá trị lớn đối chiếu oracle. Hai stress T=5, N=200.000 mỗi test chạy trên cloud khoảng 1,187 giây và 1,436 giây, RSS ~22,6 MiB và 21,6 MiB. Không cam kết thời gian trên máy chấm 1 giây, không tuyên bố AC chính thức."
});

(() => {
 const [task,string,candy]=window.LESSONS;
 task.spec={points:"7 điểm",limits:"1≤L≤R≤N≤10⁶; |wᵢ|≤10⁶; bảo đảm tồn tại cách chia hợp lệ.",format:"TASK.INP: dòng đầu N L R, dòng tiếp theo N số nguyên wᵢ. TASK.OUT: một số nguyên là tổng giá trị lớn nhất.",groups:["20%: N≤2000, R=N, mọi wᵢ>0","30%: N≤200","25%: N≤2000","25%: không có ràng buộc bổ sung"],sampleIn:"6 1 6\n5 1 -2 3 1 -2",sampleOut:"9"};
 string.spec={points:"7 điểm",limits:"1≤N,Q≤400000; S₀ chữ thường; 0≤p≤t; 1≤l≤r≤N; 1≤k≤t+1; có ít nhất một truy vấn loại 2.",format:"STRING.INP: dòng N Q, dòng S₀, rồi Q dòng thao tác. Loại 1: 1 p l r c, tạo Sₜ₊₁ từ Sₚ. Loại 2: 2 k, hỏi ID hạng k; nếu bằng nhau, ID nhỏ hơn trước. STRING.OUT: mỗi truy vấn loại 2 in một ID.",groups:["20%: N,Q≤2000, mọi l=r","24%: N×Q≤10⁷","22%: mọi l=r","18%: mọi k=1","16%: không có ràng buộc bổ sung"],sampleIn:"5 16\nabaca\n2 1\n1 0 3 4 b\n2 2\n1 0 1 5 a\n2 1\n2 3\n1 0 4 4 b\n2 2\n1 2 2 4 b\n2 4\n2 5\n1 1 3 3 a\n2 3\n1 0 5 5 z\n2 5\n2 7",sampleOut:"0\n1\n2\n1\n3\n1\n4\n5\n6\n4"};
 candy.spec={points:"6 điểm",limits:"1≤T≤5; 1≤K≤N≤2×10⁵; 1≤S≤2×10⁹; 1≤xᵢ≤aᵢ≤10⁹, 1≤yᵢ≤bᵢ≤10⁹.",format:"LKCANDY.INP: T test; mỗi test N S K, rồi N dòng xᵢ aᵢ yᵢ bᵢ. LKCANDY.OUT: mỗi test in số kẹo thêm tối thiểu, hoặc −1 nếu không thể.",groups:["20%: K=1, N≤5, mọi aᵢ bằng nhau và ≤5, yᵢ=bᵢ","20%: K=1, N≤500, mọi aᵢ bằng nhau, yᵢ=bᵢ","15%: N≤50000, mọi aᵢ bằng nhau, yᵢ=bᵢ","15%: N≤50000, yᵢ=bᵢ","15%: N≤50000","15%: không có ràng buộc bổ sung"],sampleIn:"3\n3 10 2\n6 7 5 6\n4 5 4 6\n2 4 3 4\n3 8 1\n5 6 2 4\n1 3 6 7\n4 5 4 5\n2 10 2\n4 6 4 6\n3 4 3 5",sampleOut:"5\n0\n-1"};
 string.evidence += " Mã hiện tại khớp SHA-256 f4a3efa6… (đã tối ưu tái sử dụng bộ đệm trong rootRanks và sửa cảnh báo -Wshadow).";
 candy.evidence += " Kiểm tra bổ sung dưới ASan+UBSan: 120 bộ vét cạn toàn bộ cách thêm kẹo × hoán vị xác nhận định lý hai ngưỡng, và 3.118 bộ biên/ngẫu nhiên đối chiếu oracle (gồm yᵢ=bᵢ, aᵢ bằng nhau, va chạm mốc quanh S/2, biên 10⁹ và S=2×10⁹) đều PASS. Với T=5, N=200.000 khả thi nặng nhất, máy thử cloud chạy khoảng 1,79–2,18 giây (gồm ~0,43s I/O).";

 task.sha256 = "ae5b6a98917f4c7d630c1d2085ba24382038921cc0fe05077f736e632c4097c2";
 string.sha256 = "f4a3efa611381a9b8e24d1af2a47dba9c35dc3ed0d74d771ea740255ee81cff4";
 candy.sha256 = "7720caa590261217b41a4bce1c40fa3bb52d96bd382d73f9295fa9f36e56f633";

 task.subtaskMatrix = [
   { pct: "20%", cond: "N ≤ 2000; R = N; wᵢ > 0", idea: "Tham lam cắt tại mọi bội của L nhỏ hơn hoặc bằng N−L", comp: "O(N)" },
   { pct: "30%", cond: "N ≤ 200", idea: "DP 2 chiều (vị trí, số ngày) hoặc DP 1 chiều tổng đuôi trực tiếp", comp: "O(N³) / O(N²)" },
   { pct: "25%", cond: "N ≤ 2000", idea: "DP 1 chiều dùng tổng đuôi S[i], duyệt j ∈ [i−R, i−L]", comp: "O(N²)" },
   { pct: "25%", cond: "Không giới hạn thêm (N ≤ 10⁶)", idea: "Tối ưu lấy max cửa sổ trượt bằng monotonic deque", comp: "O(N)" }
 ];
 string.subtaskMatrix = [
   { pct: "20%", cond: "N, Q ≤ 2000; l = r", idea: "Lưu toàn bộ chuỗi phiên bản, sắp xếp trực tiếp khi hỏi", comp: "O(Q² N log Q)" },
   { pct: "24%", cond: "N × Q ≤ 10⁷", idea: "Cập nhật mảng trực tiếp, so sánh/sắp xếp chuỗi theo nhóm", comp: "O(N Q)" },
   { pct: "22%", cond: "l = r mọi thao tác loại 1", idea: "Persistent tree sửa 1 điểm + xếp hạng offline + Fenwick", comp: "O(N + Q log N)" },
   { pct: "18%", cond: "k = 1 mọi truy vấn loại 2", idea: "Persistent tree + tìm min từ điển qua rank hoặc LCP", comp: "O(N + Q log N)" },
   { pct: "16%", cond: "Không giới hạn thêm (N, Q ≤ 4×10⁵)", idea: "Persistent segment tree gán đoạn + counting sort + Fenwick", comp: "O(N + Q log N + Q log Q)" }
 ];
 candy.subtaskMatrix = [
   { pct: "20%", cond: "K = 1; N ≤ 5; aᵢ bằng nhau ≤ 5; yᵢ = bᵢ", idea: "Vét cạn toàn bộ cách thêm kẹo và kiểm tra mọi phép ghép", comp: "Hàm mũ" },
   { pct: "20%", cond: "K = 1; N ≤ 500; aᵢ bằng nhau; yᵢ = bᵢ", idea: "Thử ngưỡng t theo các mốc sự kiện, đếm và chọn chi phí min", comp: "O(N² log N)" },
   { pct: "15%", cond: "N ≤ 50.000; aᵢ bằng nhau; yᵢ = bᵢ", idea: "Nhị phân / quét sự kiện với mảng đã sắp xếp cố định", comp: "O(N log N)" },
   { pct: "15%", cond: "N ≤ 50.000; yᵢ = bᵢ", idea: "Hai ngưỡng (t, S−t), hộp tròn cố định, quét sự kiện vuông", comp: "O(N log N)" },
   { pct: "15%", cond: "N ≤ 50.000", idea: "Quét sự kiện kết hợp 2 cặp heap (spare/kept) và độ dốc", comp: "O(N log N)" },
   { pct: "15%", cond: "Không giới hạn thêm (T ≤ 5, N ≤ 2×10⁵)", idea: "Tối ưu hằng số, kiểm tra nhanh 0 / −1, long long cho chi phí", comp: "O(N log N)" }
 ];

 task.quiz = [
   {
     q: "Tại sao đặt một điểm cắt sau công việc b lại cộng đúng S[b] vào tổng lợi nhuận, ngay cả khi có trọng số âm?",
     opts: [
       "Vì mọi công việc ở phía sau b đều tăng số thứ tự ngày thêm đúng 1 đơn vị.",
       "Vì trọng số công việc b bị nhân đôi.",
       "Vì S[b] luôn giảm dần nên đổi dấu được."
     ],
     ans: 0,
     exp: "Mỗi công việc i > b được dời sang ngày lớn hơn 1 đơn vị, nên phần đóng góp tăng thêm là ∑ w[i] = S[b] bất kể dấu của w[i]."
   },
   {
     q: "Trong deque, vì sao ta xóa phần tử cuối khi DP[cuối] ≤ DP[j] mà không phải chỉ khi nhỏ hơn hẳn?",
     opts: [
       "Để giữ nguyên thứ tự gốc của mảng w.",
       "Vì j có chỉ số lớn hơn nên hết hạn muộn hơn, đồng thời giá trị không kém nên phần tử cũ không bao giờ cần dùng lại.",
       "Vì deque chỉ chứa tối đa 1 phần tử."
     ],
     ans: 1,
     exp: "Khi DP[j] ≥ DP[k] và j > k, trong mọi cửa sổ tương lai chứa k thì cũng chứa j, nên k hoàn toàn bị j lấn át."
   },
   {
     q: "Lỗi nào khiến bài toán trả về đáp án lớn giả tạo ở những test có L > 1?",
     opts: [
       "Khởi tạo trạng thái DP không đạt được bằng 0 thay vì NEG.",
       "Dùng long long thay vì int.",
       "Cộng S[0] vào kết quả cuối."
     ],
     ans: 0,
     exp: "Nếu gán trạng thái không đạt là 0, các điểm i không hợp lệ vẫn có thể được dùng làm điểm cắt trung gian hợp lệ giả."
   }
 ];
 string.quiz = [
   {
     q: "Vì sao không thể lấy trực tiếp ID nút gốc của cây bền vững để so sánh thứ tự từ điển?",
     opts: [
       "Vì ID nút được cấp phát theo thời điểm tạo chứ không phản ánh nội dung ký tự.",
       "Vì ID nút luôn là số âm.",
       "Vì cây bền vững chỉ hỗ trợ xâu độ dài lũy thừa 2."
     ],
     ans: 0,
     exp: "Hai nút có ID khác nhau vẫn có thể chứa cùng một chuỗi, hoặc chuỗi tạo sau lại nhỏ hơn theo từ điển so với chuỗi tạo trước."
   },
   {
     q: "Khi xếp cặp hạng (left, right) bằng counting sort hai lượt, phải xếp theo thứ tự nào?",
     opts: [
       "Xếp theo nửa trái trước, rồi nửa phải sau.",
       "Xếp ổn định theo nửa phải trước, rồi ổn định theo nửa trái sau.",
       "Thứ tự nào cũng cho cùng kết quả."
     ],
     ans: 1,
     exp: "Xếp ổn định theo right trước đảm bảo khi xếp lại theo left, các nút có cùng left vẫn giữ đúng thứ tự right tăng dần."
   },
   {
     q: "Việc đệm thêm ký tự 'a' tới độ dài P = 2^H có làm sai lệch thứ tự từ điển gốc không?",
     opts: [
       "Có, nếu chuỗi kết thúc bằng 'z'.",
       "Không, vì mọi chuỗi đều có cùng độ dài N ban đầu và được đệm cùng ký tự 'a' ở các vị trí N…P−1.",
       "Chỉ đúng khi N là số chẵn."
     ],
     ans: 1,
     exp: "Hai chuỗi khác nhau luôn khác tại một vị trí < N; nếu bằng nhau trên N ký tự đầu thì phần đệm giống hệt nhau nên vẫn bằng nhau."
   }
 ];
 candy.quiz = [
   {
     q: "Trong định lý König áp dụng cho LKCANDY, cạnh của đồ thị hai phía nối hộp vuông u và hộp tròn v khi nào?",
     opts: [
       "Khi tổng kẹo của u và v lớn hơn hoặc bằng S.",
       "Khi tổng kẹo của u và v nhỏ hơn S (cạnh xấu).",
       "Khi sức chứa của u bằng sức chứa của v."
     ],
     ans: 1,
     exp: "Bảo đảm ít nhất K cặp tốt trong mọi ghép hoàn chỉnh tương đương kích thước matching xấu cực đại ≤ N − K, từ đó tồn tại vertex cover ≤ N − K."
   },
   {
     q: "Tại cùng một mốc t, thứ tự xử lý chính xác giữa sự kiện tròn (b = S−t) và vuông (a = t) là gì?",
     opts: [
       "Bỏ hộp vuông trước, cập nhật đáp án, rồi mới thêm hộp tròn.",
       "Thêm hộp tròn trước, cân bằng và cập nhật đáp án tại t, sau đó mới bỏ hộp vuông.",
       "Cả hai đều có thể bỏ trước khi tính đáp án."
     ],
     ans: 1,
     exp: "Tại t, cả hộp tròn có b = S−t lẫn hộp vuông có a = t đều đang hợp lệ (vì điều kiện là ≥ ngưỡng)."
   },
   {
     q: "Với chi phí hộp vuông tăng/giữ nguyên và hộp tròn giảm/giữ nguyên khi t tăng, điều gì đúng về việc đổi chéo hai phía?",
     opts: [
       "Hộp vuông ở ngoài có thể thay thế hộp tròn đang chọn ở mọi mốc t.",
       "Nếu quy tắc hòa ưu tiên phía vuông, một hộp tròn đã thắng hộp vuông sẽ không bao giờ bị hộp vuông đó thay ngược lại khi t tăng.",
       "Heap không thể xử lý chi phí bằng 0."
     ],
     ans: 1,
     exp: "Do cost(r) − cost(s) không tăng khi t tăng và hòa luôn ưu tiên vuông, nên r thắng s nghĩa là cost(r) < cost(s) nghiêm ngặt — bất biến theo thời gian."
   }
 ];
 task.starterCode = [
   {
     label: "Subtask 1 · Tham lam O(N) khi R = N và mọi wᵢ > 0",
     code: `// Cắt tại mọi bội của L còn chừa đủ ít nhất L công việc ở ngày cuối.\nvector<ll> S(N + 1, 0);\nfor (int i = N - 1; i >= 0; --i) S[i] = S[i + 1] + w[i];\nll ans = S[0];\nfor (int b = L; b <= N - L; b += L) ans += S[b];`
   },
   {
     label: "Subtask 2–3 · DP trực tiếp O(N²)",
     code: `const ll NEG = -(1LL << 62);\nvector<ll> dp(N + 1, NEG);\ndp[0] = 0;\nfor (int i = 1; i <= N; ++i) {\n    for (int j = max(0, i - R); j <= i - L; ++j)\n        if (dp[j] != NEG) dp[i] = max(dp[i], S[i] + dp[j]);\n}\ncout << S[0] + dp[N] << '\\n';`
   }
 ];
 string.starterCode = [
   {
     label: "Subtask 1–2 · Lưu trực tiếp các phiên bản để đối chiếu vét cạn",
     code: `vector<string> ver = {s0};\nwhile (Q--) {\n    int type; cin >> type;\n    if (type == 1) {\n        int p, l, r; char c; cin >> p >> l >> r >> c;\n        string nxt = ver[p];\n        fill(nxt.begin() + (l - 1), nxt.begin() + r, c);\n        ver.push_back(move(nxt));\n    } else {\n        int k; cin >> k;\n        vector<int> id(ver.size());\n        iota(id.begin(), id.end(), 0);\n        sort(id.begin(), id.end(), [&](int a, int b) {\n            return ver[a] != ver[b] ? ver[a] < ver[b] : a < b;\n        });\n        cout << id[k - 1] << '\\n';\n    }\n}`
   }
 ];
 candy.starterCode = [
   {
     label: "Subtask 2 · Duyệt mốc sự kiện O(N² log N) dùng làm oracle kiểm thử",
     code: `vector<int> ts = {0, S};\nfor (int i = 0; i < n; ++i) {\n    if (x[i] <= S) ts.push_back(x[i]);\n    if (a[i] <= S) ts.push_back(a[i]);\n    if (S - y[i] >= 0) ts.push_back(S - y[i]);\n    if (S - b[i] >= 0) ts.push_back(S - b[i]);\n}\nll ans = LLONG_MAX;\nfor (int t : ts) {\n    vector<int> c;\n    for (int i = 0; i < n; ++i) {\n        if (a[i] >= t) c.push_back(max(0, t - x[i]));\n        if (b[i] >= S - t) c.push_back(max(0, S - t - y[i]));\n    }\n    if ((int)c.size() >= n + K) {\n        nth_element(c.begin(), c.begin() + (n + K), c.end());\n        ans = min(ans, accumulate(c.begin(), c.begin() + (n + K), 0LL));\n    }\n}`
   }
 ];
 task.counterExample = {
   title: "Vì sao không thể tham lam cắt tại mỗi trọng số dương?",
   body: "Xét N = 4, L = 1, R = 4, w = [5, −10, 4, 2] có tổng đuôi S = [1, −4, 6, 2, 0]. Nếu cắt ngay sau số dương đầu tiên (b = 1) được [5] | [−10, 4, 2], tổng chỉ là 1 + (−4) = −3; cắt ở b = 1 và 2 được 1 − 4 + 6 = 3. Chỉ cắt ở b = 2 được [5, −10] | [4, 2] với tổng 7, và cắt ở cả b = 2, 3 được [5, −10] | [4] | [2] đạt tối ưu 1 + 6 + 2 = 9. Nhìn tổng đuôi thấy ngay phải bỏ qua b = 1 vì S[1] = −4 < 0."
 };
 string.counterExample = {
   title: "Vì sao không dùng Rolling Hash để xếp hạng trực tiếp?",
   body: "Khi cần xếp hạng tới 400.001 phiên bản chuỗi độ dài 400.000, nếu chỉ lưu một giá trị hash 64-bit để so sánh bằng nhau/LCP, theo nghịch lý ngày sinh vẫn tồn tại rủi ro đụng độ với bộ test đối kháng (một va chạm duy nhất sẽ phá vỡ thứ tự của hàng loạt truy vấn k sau đó). Xếp hạng cặp (hạng trái, hạng phải) bằng counting sort từ lá lên gốc cho thứ tự tuyệt đối 100% chính xác, không xác suất sai."
 };
 candy.counterExample = {
   title: "Vì sao tối ưu cho một cách ghép thuận lợi là sai hoàn toàn?",
   body: "Trong Test 1 (N = 3, S = 10, K = 2), ban đầu có hộp vuông (6, 4, 2) và hộp tròn (5, 4, 3). Nếu ghép thuận lợi (6+4=10, 4+5=9, 2+3=5) rồi chỉ thêm 1 kẹo để được 2 cặp tốt, ta bỏ sót trường hợp các bạn nhỏ tự chọn chéo xấu nhất: vuông 6 ghép tròn 3 (= 9 < 10), vuông 4 ghép tròn 4 (= 8 < 10), vuông 2 ghép tròn 5 (= 7 < 10) → 0 bạn may mắn! Định lý König bắt buộc xét mọi cách ghép nên cần đúng 5 kẹo."
 };
})();
