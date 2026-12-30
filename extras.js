(() => {
  'use strict';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  /* ========== 1. Interactive Complexity & Memory Estimator ========== */
  function createEstimator() {
    const wrap = el('div', 'tool-card');
    wrap.append(
      el('h3', '', 'Ước lượng khối lượng tính toán và bộ nhớ'),
      el('p', 'tool-desc', 'Kéo thanh trượt kích thước dữ liệu để đối chiếu trực quan số phép toán lý thuyết và RAM ước tính với giới hạn 1 giây · 1536 MB của đề.')
    );

    const grid = el('div', 'est-sliders');

    const makeSlider = (label, min, max, step, val, fmt) => {
      const box = el('div', 'est-field');
      const top = el('div', 'est-top');
      const lbl = el('label', '', label);
      const out = el('span', 'mono est-val', fmt(val));
      top.append(lbl, out);
      const inp = el('input');
      inp.type = 'range'; inp.min = String(min); inp.max = String(max);
      inp.step = String(step); inp.value = String(val);
      box.append(top, inp);
      return { box, inp, out, fmt };
    };

    const sTaskN = makeSlider('TASK · N', 1000, 1000000, 1000, 1000000, v => v.toLocaleString('vi-VN'));
    const sStrN = makeSlider('STRING · N = Q', 1000, 400000, 1000, 400000, v => v.toLocaleString('vi-VN'));
    const sCandyN = makeSlider('LKCANDY · N (với T = 5)', 1000, 200000, 1000, 200000, v => v.toLocaleString('vi-VN'));

    grid.append(sTaskN.box, sStrN.box, sCandyN.box);

    const outWrap = el('div', 'est-results');

    const makeMeter = (cls, name, sub) => {
      const row = el('div', 'est-row ' + cls);
      const head = el('div', 'est-row-head');
      const left = el('div');
      left.append(el('strong', '', name), el('span', 'est-sub', sub));
      const right = el('div', 'mono est-metrics');
      head.append(left, right);
      const bar = el('div', 'est-bar');
      const fill = el('span');
      bar.append(fill);
      const note = el('div', 'est-note');
      row.append(head, bar, note);
      return { row, right, fill, note };
    };

    const mTask = makeMeter('accent-amber', 'TASK · DP + Deque', 'O(N) · tối đa 10⁶');
    const mStr = makeMeter('accent-violet', 'STRING · Persistent + Fenwick', 'O(N + Q log N) · tối đa 4×10⁵');
    const mCandy = makeMeter('accent-teal', 'LKCANDY · Sweep + 2 cặp Heap', 'O(T · N log N) · T = 5');

    outWrap.append(mTask.row, mStr.row, mCandy.row);
    wrap.append(grid, outWrap);

    const fmtOps = n => {
      if (n >= 1e9) return (n / 1e9).toFixed(2) + ' tỷ';
      if (n >= 1e6) return (n / 1e6).toFixed(1) + ' triệu';
      if (n >= 1e3) return (n / 1e3).toFixed(0) + ' nghìn';
      return String(Math.round(n));
    };

    function update() {
      const tn = Number(sTaskN.inp.value);
      const sn = Number(sStrN.inp.value);
      const cn = Number(sCandyN.inp.value);
      sTaskN.out.textContent = sTaskN.fmt(tn);
      sStrN.out.textContent = sStrN.fmt(sn);
      sCandyN.out.textContent = sCandyN.fmt(cn);

      // TASK: ~3*N ops, (8+4)*N bytes
      const tOps = tn * 3;
      const tMem = (tn * 12) / (1024 * 1024);
      mTask.right.textContent = `~${fmtOps(tOps)} phép · ${tMem.toFixed(1)} MB`;
      mTask.fill.style.width = `${Math.min(100, (tOps / 1.5e8) * 100).toFixed(1)}%`;
      mTask.note.textContent = `RAM chiếm ${(tMem / 1536 * 100).toFixed(1)}% giới hạn · Rất dư thời gian (mẫu đo ~0,10–0,15s ở N = 10⁶).`;

      // STRING: H = ceil(log2(sn)), ~2*sn*H nodes allocated (8 bytes) + rank buffers
      const H = Math.max(1, Math.ceil(Math.log2(sn)));
      const sOps = sn * (2 * H + Math.log2(sn));
      const sMem = (sn * (2 * H * 8 + 40)) / (1024 * 1024);
      const sPct = Math.min(100, (sOps / 1.5e8) * 100);
      mStr.right.textContent = `~${fmtOps(sOps)} phép · ~${Math.round(sMem)} MB`;
      mStr.fill.style.width = `${sPct.toFixed(1)}%`;
      mStr.note.textContent = `Độ sâu cây H = ${H}, RAM chiếm ~${(sMem / 1536 * 100).toFixed(1)}% · ${sn >= 300000 ? 'Sát trần hằng số: cần tránh cấp phát lại vector.' : 'Thoải mái trong giới hạn 1 giây.'}`;

      // LKCANDY: T=5, 4*N events sorted + heap ops
      const cOps = 5 * 4 * cn * Math.max(1, Math.log2(4 * cn));
      const cMem = (cn * 4 * 12 + cn * 64) / (1024 * 1024);
      const cPct = Math.min(100, (cOps / 1.5e8) * 100);
      mCandy.right.textContent = `~${fmtOps(cOps)} phép · ~${Math.round(cMem)} MB`;
      mCandy.fill.style.width = `${cPct.toFixed(1)}%`;
      mCandy.note.textContent = `T = 5 test nối tiếp, RAM chiếm ~${(cMem / 1536 * 100).toFixed(1)}% · ${cn >= 150000 ? 'Nên giữ struct gọn nhẹ và đọc I/O tắt sync.' : 'Chạy nhanh trên cả CPU phổ thông.'}`;
    }

    [sTaskN, sStrN, sCandyN].forEach(s => s.inp.addEventListener('input', update));
    update();
    return wrap;
  }

  /* ========== 2. Filterable Pitfalls & Bug Atlas ========== */
  const BUGS = [
    { prob: 'TASK', cls: 'accent-amber', title: 'Tràn số nguyên 32-bit int', symptom: 'Sai số âm hoặc rất lớn ở test N ≥ 10⁴', cause: 'Tổng cực đại đạt N(N+1)/2 × 10⁶ ≈ 5 × 10¹⁷, vượt xa INT_MAX (2,1 × 10⁹).', fix: 'Dùng long long cho toàn bộ tổng đuôi S[i], mảng DP và đáp án cuối.' },
    { prob: 'TASK', cls: 'accent-amber', title: 'Gán trạng thái DP không đạt là 0', symptom: 'Đáp án lớn hơn thực tế khi L > 1', cause: 'Cho phép thuật toán xuất phát từ một vị trí i chưa từng chia hợp lệ.', fix: 'Dùng hằng âm sâu NEG = -(1LL << 62) và bỏ qua khi f[j] == NEG.' },
    { prob: 'TASK', cls: 'accent-amber', title: 'Cộng cơ sở S[0] hai lần', symptom: 'Lệch đúng một lượng S[0]', cause: 'Đặt DP[0] = S[0] rồi lại in S[0] + DP[N].', fix: 'Khởi tạo DP[0] = 0; chỉ cộng base = S[0] đúng một lần khi in kết quả.' },
    { prob: 'TASK', cls: 'accent-amber', title: 'Xóa nhầm biên j = i − R', symptom: 'Mất ứng viên hợp lệ dài đúng R công việc', cause: 'Viết q[head] <= i − R thay vì < i − R.', fix: 'Chỉ pop khỏi đầu deque khi q[head] < i − R.' },
    { prob: 'STRING', cls: 'accent-violet', title: 'So sánh trực tiếp ID nút gốc', symptom: 'Thứ hạng lộn xộn dù tạo đúng chuỗi', cause: 'ID nút chỉ phản ánh thứ tự cấp phát, không phản ánh thứ tự từ điển.', fix: 'Xếp hạng chính xác bằng counting sort cặp (rank trái, rank phải) từ lá lên gốc.' },
    { prob: 'STRING', cls: 'accent-violet', title: 'Dùng rolling hash không xử lý va chạm', symptom: 'Hai chuỗi khác nhau bị gán cùng hạng ở test lớn', cause: 'Với 4×10⁵ chuỗi, xác suất đụng độ hash đơn tăng cao khi bị test đối kháng.', fix: 'Dùng thứ hạng cặp chính xác O(1) mỗi phép so sánh, không phụ thuộc hash.' },
    { prob: 'STRING', cls: 'accent-violet', title: 'Sai thứ tự counting sort hai lượt', symptom: 'Xâu sai thứ tự dù cùng tiền tố nửa trái', cause: 'Sắp theo nửa trái trước rồi nửa phải sẽ phá thứ tự nửa trái.', fix: 'Sắp ổn định theo half-right trước, rồi sắp ổn định theo half-left.' },
    { prob: 'STRING', cls: 'accent-violet', title: 'Gộp các phiên bản nội dung giống nhau', symptom: 'Hạng k trả về thiếu phiên bản trùng lặp', cause: 'Đề yêu cầu mỗi phiên bản đều chiếm 1 vị trí riêng; trùng thì ID nhỏ trước.', fix: 'Giữ mỗi ID một chỉ số riêng trên Fenwick, sắp ổn định theo (rank, ID).' },
    { prob: 'LKCANDY', cls: 'accent-teal', title: 'Nhầm cạnh xấu là ≤ S thay vì < S', symptom: 'Chi phí luôn lớn hơn đáp án mẫu', cause: 'Đề quy định tổng ≥ S đã là bạn nhỏ may mắn.', fix: 'Cạnh xấu chỉ tồn tại khi tổng kẹo hai hộp nhỏ hơn hẳn S.' },
    { prob: 'LKCANDY', cls: 'accent-teal', title: 'Đảo thứ tự sự kiện tại cùng mốc t', symptom: 'Sai ở biên a[i] = t hoặc b[i] = S − t', cause: 'Xóa hộp vuông quá sớm hoặc chưa kịp thêm hộp tròn khi đánh giá chi phí.', fix: 'Tại t: thêm tròn b = S−t → cân bằng & lấy min → sau đó mới xóa vuông a = t.' },
    { prob: 'LKCANDY', cls: 'accent-teal', title: 'Nhân (next − t) * slope bằng int', symptom: 'Tràn số ở test S = 2 × 10⁹, N = 2 × 10⁵', cause: 'Tích hai số int vượt 2,1 × 10⁹ trước khi cộng vào biến long long.', fix: 'Ép kiểu tường minh: cost += 1LL * (next - t) * slope.' },
    { prob: 'LKCANDY', cls: 'accent-teal', title: 'Quên xóa lười phần tử cũ ở đỉnh heap', symptom: 'Tính trùng chi phí hoặc trừ nhầm hộp đã rời', cause: 'Khi đổi hộp hoặc hết hạn, bản sao cũ vẫn nằm sâu trong priority_queue.', fix: 'Kiểm tra state[s][id] khớp 1 (spare) hoặc 2 (kept) bằng hàm clean() trước khi đọc đỉnh.' }
  ];

  function createBugAtlas() {
    const wrap = el('div', 'tool-card');
    wrap.append(
      el('h3', '', 'Bảng tra cứu nhanh 12 lỗi dễ gặp'),
      el('p', 'tool-desc', 'Lọc theo bài toán để đối chiếu triệu chứng, nguyên nhân gốc và cách khắc phục trước khi nộp.')
    );

    const bar = el('div', 'tier-bar');
    bar.setAttribute('role', 'tablist');
    const filters = ['Tất cả', 'TASK', 'STRING', 'LKCANDY'];
    const btns = [];
    const tw = el('div', 'table-wrap');
    const table = el('table');
    const thead = el('thead'), htr = el('tr');
    ['Bài', 'Lỗi', 'Triệu chứng', 'Cách khắc phục'].forEach(h => {
      const th = el('th', '', h); th.scope = 'col'; htr.append(th);
    });
    thead.append(htr);
    const tbody = el('tbody');
    table.append(thead, tbody);
    tw.append(table);

    function render(f) {
      btns.forEach(b => b.classList.toggle('active', b.dataset.f === f));
      tbody.replaceChildren();
      const rows = f === 'Tất cả' ? BUGS : BUGS.filter(b => b.prob === f);
      rows.forEach(b => {
        const tr = el('tr');
        tr.append(
          el('td', 'table-link ' + b.cls, b.prob),
          el('td', 'bug-title', b.title),
          el('td', '', `${b.symptom}. ${b.cause}`),
          el('td', '', b.fix)
        );
        tbody.append(tr);
      });
    }

    filters.forEach(f => {
      const b = el('button', 'tier-btn' + (f === 'Tất cả' ? ' active' : ''), f);
      b.type = 'button'; b.dataset.f = f;
      b.addEventListener('click', () => render(f));
      btns.push(b);
      bar.append(b);
    });

    render('Tất cả');
    wrap.append(bar, tw);
    return wrap;
  }

  /* ========== 3. Copyable Stress-Test Script Generator ========== */
  const SCRIPTS = {
    TASK: {
      compile: 'g++ -std=c++17 -O2 -Wall -Wextra -Wshadow -Wconversion solutions/TASK.cpp -o TASK\ng++ -std=c++17 -O1 -g -fsanitize=address,undefined TASK_brute.cpp -o TASK_brute',
      py: `import random, subprocess\nrng = random.Random(2026)\nfor t in range(1, 501):\n    N = rng.randint(1, 15)\n    L = rng.randint(1, N)\n    R = rng.randint(L, N)\n    if (N + R - 1) // R * L > N: continue\n    w = [rng.randint(-50, 50) for _ in range(N)]\n    inp = f"{N} {L} {R}\\n" + " ".join(map(str, w)) + "\\n"\n    fast = subprocess.check_output(["./TASK"], input=inp, text=True).strip()\n    slow = subprocess.check_output(["./TASK_brute"], input=inp, text=True).strip()\n    if fast != slow:\n        print("WA test", t, "\\n" + inp, "fast:", fast, "slow:", slow); break\nelse:\n    print("PASS all feasible tests")`
    },
    STRING: {
      compile: 'g++ -std=c++17 -O2 -Wall -Wextra -Wshadow -Wconversion solutions/STRING.cpp -o STRING\ng++ -std=c++17 -O1 -g -fsanitize=address,undefined STRING_brute.cpp -o STRING_brute',
      py: `import random, subprocess\nrng = random.Random(2026)\nfor t in range(1, 301):\n    N = rng.choice([1, 2, 3, 5, 8, 9, 16, 17, 25])\n    Q = rng.randint(1, 60)\n    alpha = rng.choice(["ab", "abc", "az"])\n    s0 = "".join(rng.choice(alpha) for _ in range(N))\n    ops, cur = [], 0\n    for _ in range(Q):\n        if rng.random() < 0.55:\n            l = rng.randint(1, N); r = rng.randint(l, N)\n            ops.append(f"1 {rng.randint(0, cur)} {l} {r} {rng.choice(alpha)}")\n            cur += 1\n        else:\n            ops.append(f"2 {rng.randint(1, cur + 1)}")\n    inp = f"{N} {Q}\\n{s0}\\n" + "\\n".join(ops) + "\\n"\n    fast = subprocess.check_output(["./STRING"], input=inp, text=True).strip()\n    slow = subprocess.check_output(["./STRING_brute"], input=inp, text=True).strip()\n    if fast != slow:\n        print("WA test", t, "\\n" + inp); break\nelse:\n    print("PASS 300 tests")`
    },
    LKCANDY: {
      compile: 'g++ -std=c++17 -O2 -Wall -Wextra -Wshadow -Wconversion solutions/LKCANDY.cpp -o LKCANDY\ng++ -std=c++17 -O1 -g -fsanitize=address,undefined LKCANDY_oracle.cpp -o LKCANDY_oracle',
      py: `import random, subprocess\nrng = random.Random(2026)\nfor t in range(1, 501):\n    n = rng.randint(1, 25)\n    S = rng.choice([1, 2, 10, 10**9, 2 * 10**9])\n    K = rng.randint(1, n)\n    V = 12 if S <= 20 else 10**9\n    lines = ["1", f"{n} {S} {K}"]\n    for _ in range(n):\n        x = rng.randint(1, V); a = rng.randint(x, V)\n        y = rng.randint(1, V); b = rng.randint(y, V)\n        lines.append(f"{x} {a} {y} {b}")\n    inp = "\\n".join(lines) + "\\n"\n    fast = subprocess.check_output(["./LKCANDY"], input=inp, text=True).strip()\n    slow = subprocess.check_output(["./LKCANDY_oracle"], input=inp, text=True).strip()\n    if fast != slow:\n        print("WA test", t, "\\n" + inp, "fast:", fast, "slow:", slow); break\nelse:\n    print("PASS 500 tests")`
    }
  };

  function createStressBox() {
    const wrap = el('div', 'tool-card');
    wrap.append(
      el('h3', '', 'Script tự kiểm thử ngẫu nhiên (stress test)'),
      el('p', 'tool-desc', 'Lệnh biên dịch an toàn (không chứa từ khóa cấm) kèm script Python đối chiếu với lời giải chậm/oracle.')
    );

    const bar = el('div', 'tier-bar');
    bar.setAttribute('role', 'tablist');
    const codeBox = el('div', 'codebox');
    const top = el('div', 'code-top');
    const title = el('span', '', 'stress_TASK.py');
    const copyBtn = el('button', 'code-btn', 'Sao chép script'); copyBtn.type = 'button';
    top.append(title, copyBtn);
    const pre = el('pre');
    const codeEl = el('code', 'stress-code');
    pre.append(codeEl);
    codeBox.append(top, pre);

    let currentText = '';
    const btns = [];
    function select(name) {
      btns.forEach(b => b.classList.toggle('active', b.dataset.p === name));
      const sc = SCRIPTS[name];
      title.textContent = `${name} · biên dịch & stress_test.py`;
      currentText = `# 1. Biên dịch\n${sc.compile}\n\n# 2. stress_${name.toLowerCase()}.py\n${sc.py}`;
      codeEl.textContent = currentText;
    }

    ['TASK', 'STRING', 'LKCANDY'].forEach((p, idx) => {
      const b = el('button', 'tier-btn' + (idx === 0 ? ' active' : ''), p);
      b.type = 'button'; b.dataset.p = p;
      b.addEventListener('click', () => select(p));
      btns.push(b);
      bar.append(b);
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(currentText);
        copyBtn.textContent = 'Đã sao chép';
        setTimeout(() => { copyBtn.textContent = 'Sao chép script'; }, 1600);
      } catch { /* ignore */ }
    });

    select('TASK');
    wrap.append(bar, codeBox);
    return wrap;
  }

  window.mountExtras = () => {
    const slot = document.getElementById('extrasSlot');
    if (!slot) return;
    slot.replaceChildren(createEstimator(), createBugAtlas(), createStressBox());
  };
})();
