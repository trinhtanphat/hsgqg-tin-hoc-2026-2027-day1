(() => {
  'use strict';

  const svg = (tag, attrs = {}, text) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  };

  function wrapFigure(title, caption, graphic) {
    const fig = document.createElement('figure');
    fig.className = 'concept-fig';
    const head = document.createElement('div');
    head.className = 'concept-fig-head';
    head.textContent = title;
    const stage = document.createElement('div');
    stage.className = 'concept-fig-stage';
    stage.append(graphic);
    const cap = document.createElement('figcaption');
    cap.textContent = caption;
    fig.append(head, stage, cap);
    return fig;
  }

  /* 1. TASK: Day multiplier decomposition into suffix sums S[0] + S[b1] + S[b2] */
  function taskDiagram() {
    const W = 720, H = 228;
    const g = svg('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'concept-svg',
      role: 'img',
      'aria-label': 'Sơ đồ phân rã hệ số ngày thành tổng đuôi tại mỗi điểm cắt'
    });

    const cols = [
      { label: 'w₁=5', day: 1, x: 110 },
      { label: 'w₂=1', day: 2, x: 205 },
      { label: 'w₃=-2', day: 2, x: 300 },
      { label: 'w₄=3', day: 3, x: 395 },
      { label: 'w₅=1', day: 3, x: 490 },
      { label: 'w₆=-2', day: 3, x: 585 }
    ];
    const bw = 82, bh = 36;
    const rowY = [132, 88, 44]; // Layer 1 (base), Layer 2 (cut after 1), Layer 3 (cut after 3)
    const layerNames = ['Cơ sở S[0] = 6', 'Cắt b₁=1: +S[1]=1', 'Cắt b₂=3: +S[3]=2'];

    layerNames.forEach((name, r) => {
      g.append(svg('text', {
        x: 12, y: rowY[r] + 22,
        fill: r === 0 ? 'var(--ink-soft)' : 'var(--amber)',
        'font-size': 12, 'font-weight': 600,
        'font-family': 'Plus Jakarta Sans, system-ui, sans-serif'
      }, name));
    });

    // Cut lines
    [199, 389].forEach((cx, idx) => {
      g.append(svg('line', {
        x1: cx, y1: 24, x2: cx, y2: 186,
        stroke: 'var(--amber)', 'stroke-width': 1.8, 'stroke-dasharray': '5 4'
      }));
      g.append(svg('text', {
        x: cx, y: 18, 'text-anchor': 'middle',
        fill: 'var(--amber)', 'font-size': 11, 'font-weight': 600,
        'font-family': 'IBM Plex Mono, monospace'
      }, `cắt b${idx + 1}=${idx === 0 ? 1 : 3}`));
    });

    cols.forEach(c => {
      for (let layer = 0; layer < c.day; layer++) {
        const y = rowY[layer];
        const isBase = layer === 0;
        g.append(svg('rect', {
          x: c.x, y, width: bw, height: bh, rx: 6,
          fill: isBase ? 'var(--surface-subtle)' : 'var(--amber-bg)',
          stroke: isBase ? 'var(--line)' : 'var(--amber-line)',
          'stroke-width': 1.2
        }));
        g.append(svg('text', {
          x: c.x + bw / 2, y: y + 22, 'text-anchor': 'middle',
          fill: isBase ? 'var(--ink)' : 'var(--amber)',
          'font-size': 12, 'font-weight': 600,
          'font-family': 'IBM Plex Mono, monospace'
        }, c.label));
      }
      g.append(svg('text', {
        x: c.x + bw / 2, y: 194, 'text-anchor': 'middle',
        fill: 'var(--muted)', 'font-size': 11,
        'font-family': 'IBM Plex Mono, monospace'
      }, `Ngày ${c.day}`));
    });

    g.append(svg('text', {
      x: W - 14, y: 218, 'text-anchor': 'end',
      fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 600,
      'font-family': 'IBM Plex Mono, monospace'
    }, 'Tổng = S[0] + S[1] + S[3] = 6 + 1 + 2 = 9'));

    return wrapFigure(
      'Minh họa hình học · Đổi thứ tự cộng từ cột sang hàng',
      'Mỗi công việc thực hiện ở ngày d được đếm d lần (d cột ô vuông). Đọc theo từng hàng ngang cho thấy mọi điểm cắt nội bộ b đóng góp độc lập đúng một tổng đuôi S[b].',
      g
    );
  }

  /* 2. STRING: Persistent Segment Tree branch sharing S0 -> S1 */
  function stringDiagram() {
    const W = 720, H = 248;
    const g = svg('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'concept-svg',
      role: 'img',
      'aria-label': 'Sơ đồ chia sẻ nhánh trong cây phân đoạn bền vững từ S0 sang S1'
    });

    const node = (cx, cy, label, sub, kind) => {
      const w = 104, h = 40;
      const fill = kind === 'new' ? 'var(--violet-bg)' : kind === 'uni' ? 'var(--teal-bg)' : 'var(--surface-subtle)';
      const stroke = kind === 'new' ? 'var(--violet)' : kind === 'uni' ? 'var(--teal)' : 'var(--line)';
      const tc = kind === 'new' ? 'var(--violet)' : kind === 'uni' ? 'var(--teal)' : 'var(--ink)';
      g.append(svg('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 8, fill, stroke, 'stroke-width': 1.4 }));
      g.append(svg('text', {
        x: cx, y: cy - 2, 'text-anchor': 'middle', fill: tc,
        'font-size': 12, 'font-weight': 600, 'font-family': 'IBM Plex Mono, monospace'
      }, label));
      g.append(svg('text', {
        x: cx, y: cy + 13, 'text-anchor': 'middle', fill: 'var(--muted)',
        'font-size': 10.5, 'font-family': 'IBM Plex Mono, monospace'
      }, sub));
    };
    const edge = (x1, y1, x2, y2, kind) => {
      g.append(svg('line', {
        x1, y1, x2, y2,
        stroke: kind === 'new' ? 'var(--violet)' : kind === 'shared' ? 'var(--teal)' : 'var(--line)',
        'stroke-width': kind === 'new' ? 1.8 : 1.4,
        'stroke-dasharray': kind === 'shared' ? '5 4' : ''
      }));
    };

    // Legend
    g.append(svg('text', { x: 16, y: 20, fill: 'var(--muted)', 'font-size': 11.5, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' },
      'Gán đoạn [3, 4] = b lên S₀ = "abaca" (đệm thành "abacaaaa") để tạo S₁ = "abbba":'));

    // Clean binary split of length 8: [1..4] and [5..8], then [1..2] and [3..4]
    // Level 3 (roots)
    const s0r = [170, 62], s1r = [540, 62];
    // Level 2
    const l2_14_old = [170, 132], l2_14_new = [460, 132], l2_58_shared = [625, 132];
    // Level 1
    const l1_12_shared = [170, 204], l1_34_old = [310, 204], l1_34_uni = [460, 204];

    // Edges S0
    edge(s0r[0], s0r[1] + 20, l2_14_old[0], l2_14_old[1] - 20, 'old');
    edge(s0r[0] + 30, s0r[1] + 20, l2_58_shared[0] - 26, l2_58_shared[1] - 20, 'shared');
    edge(l2_14_old[0], l2_14_old[1] + 20, l1_12_shared[0], l1_12_shared[1] - 20, 'shared');
    edge(l2_14_old[0] + 25, l2_14_old[1] + 20, l1_34_old[0], l1_34_old[1] - 20, 'old');

    // Edges S1
    edge(s1r[0] - 20, s1r[1] + 20, l2_14_new[0], l2_14_new[1] - 20, 'new');
    edge(s1r[0] + 25, s1r[1] + 20, l2_58_shared[0], l2_58_shared[1] - 20, 'shared');
    edge(l2_14_new[0] - 32, l2_14_new[1] + 20, l1_12_shared[0] + 40, l1_12_shared[1] - 20, 'shared');
    edge(l2_14_new[0], l2_14_new[1] + 20, l1_34_uni[0], l1_34_uni[1] - 20, 'new');

    // Draw nodes
    node(s0r[0], s0r[1], 'Gốc S₀', 'abacaaaa', 'old');
    node(s1r[0], s1r[1], 'Gốc S₁ (mới)', 'abbbaaaa', 'new');
    node(l2_14_old[0], l2_14_old[1], '[1..4]', 'abac', 'old');
    node(l2_14_new[0], l2_14_new[1], '[1..4] (mới)', 'abbb', 'new');
    node(l2_58_shared[0], l2_58_shared[1], '[5..8] (chung)', 'aaaa', 'uni');
    node(l1_12_shared[0], l1_12_shared[1], '[1..2] (chung)', 'ab', 'uni');
    node(l1_34_old[0], l1_34_old[1], '[3..4]', 'ac', 'old');
    node(l1_34_uni[0], l1_34_uni[1], 'ID = 1 (b)', 'bb', 'uni');

    // Note on right
    g.append(svg('text', {
      x: 545, y: 204, fill: 'var(--muted)', 'font-size': 11,
      'font-family': 'Plus Jakarta Sans, system-ui, sans-serif'
    }, 'Đoạn phủ kín trả'));
    g.append(svg('text', {
      x: 545, y: 219, fill: 'var(--teal)', 'font-size': 11, 'font-weight': 600,
      'font-family': 'IBM Plex Mono, monospace'
    }, 'ngay ID đồng nhất 1'));

    return wrapFigure(
      'Minh họa cấu trúc · Chia sẻ nhánh trong cây phân đoạn bền vững',
      'Nét đứt màu xanh chỉ các nhánh không đổi được tái sử dụng giữa S₀ và S₁. Đoạn [3..4] bị phủ kín bởi ký tự b nên trả thẳng nút đồng nhất ID = 1 thay vì đi sâu xuống lá.',
      g
    );
  }

  /* 3. LKCANDY: König vertex cover diagram for sample 1 */
  function candyDiagram() {
    const W = 720, H = 236;
    const g = svg('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'concept-svg',
      role: 'img',
      'aria-label': 'Sơ đồ đồ thị hai phía cạnh xấu và phủ đỉnh König cho Test 1 LKCANDY'
    });

    g.append(svg('text', { x: 16, y: 20, fill: 'var(--muted)', 'font-size': 11.5, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' },
      'Test 1 (N=3, K=2, S=10) sau khi thêm 5 kẹo: Vuông (6, 4, 4) — Tròn (6, 6, 3)'));

    const sq = [
      { id: 'V1', val: 6, y: 66, kept: true },
      { id: 'V2', val: 4, y: 126, kept: true },
      { id: 'V3', val: 4, y: 186, kept: true }
    ];
    const rd = [
      { id: 'T1', val: 6, y: 66, kept: true },
      { id: 'T2', val: 6, y: 126, kept: true },
      { id: 'T3', val: 3, y: 186, kept: false }
    ];

    const lx = 205, rx = 435;
    // Draw bad edges (sum < 10)
    sq.forEach(s => {
      rd.forEach(r => {
        if (s.val + r.val < 10) {
          g.append(svg('line', {
            x1: lx + 48, y1: s.y, x2: rx - 48, y2: r.y,
            stroke: 'var(--bad)', 'stroke-width': 2, 'stroke-dasharray': '5 4'
          }));
          g.append(svg('text', {
            x: (lx + rx) / 2, y: (s.y + r.y) / 2 - 4, 'text-anchor': 'middle',
            fill: 'var(--bad)', 'font-size': 10.5, 'font-weight': 600,
            'font-family': 'IBM Plex Mono, monospace'
          }, `${s.val}+${r.val}=${s.val + r.val}<10`));
        }
      });
    });

    // Draw square vertices
    sq.forEach(s => {
      g.append(svg('rect', {
        x: lx - 48, y: s.y - 20, width: 96, height: 40, rx: 8,
        fill: 'var(--teal-bg)', stroke: 'var(--teal)', 'stroke-width': 1.4
      }));
      g.append(svg('text', {
        x: lx, y: s.y + 5, 'text-anchor': 'middle',
        fill: 'var(--teal)', 'font-size': 12.5, 'font-weight': 600,
        'font-family': 'IBM Plex Mono, monospace'
      }, `${s.id} · ${s.val} ≥ 4`));
    });

    // Draw round vertices
    rd.forEach(r => {
      g.append(svg('rect', {
        x: rx - 48, y: r.y - 20, width: 96, height: 40, rx: 20,
        fill: r.kept ? 'var(--teal-bg)' : 'var(--bad-bg)',
        stroke: r.kept ? 'var(--teal)' : 'var(--bad)',
        'stroke-width': 1.4
      }));
      g.append(svg('text', {
        x: rx, y: r.y + 5, 'text-anchor': 'middle',
        fill: r.kept ? 'var(--teal)' : 'var(--bad)',
        'font-size': 12.5, 'font-weight': 600,
        'font-family': 'IBM Plex Mono, monospace'
      }, r.kept ? `${r.id} · ${r.val} ≥ 6` : `${r.id} · 3 (phủ)`));
    });

    // Annotations
    g.append(svg('text', { x: 16, y: 126, fill: 'var(--teal)', 'font-size': 12, 'font-weight': 600, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' }, 'A′ = 3 hộp ≥ 4'));
    g.append(svg('text', { x: 515, y: 96, fill: 'var(--teal)', 'font-size': 12, 'font-weight': 600, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' }, 'B′ = 2 hộp ≥ 6'));
    g.append(svg('text', { x: 515, y: 115, fill: 'var(--ink-soft)', 'font-size': 11.5, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' }, '|A′| + |B′| = 5 = N + K'));
    g.append(svg('text', { x: 515, y: 186, fill: 'var(--bad)', 'font-size': 11.5, 'font-weight': 600, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' }, 'Phủ đỉnh: {T3}'));
    g.append(svg('text', { x: 515, y: 204, fill: 'var(--muted)', 'font-size': 11, 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif' }, 'Kích thước 1 ≤ N−K = 1'));

    return wrapFigure(
      'Minh họa định lý König · Phủ đỉnh mọi cạnh xấu (tổng < S)',
      'Đường đứt nét đỏ là các cạnh xấu (tổng < 10). Bỏ đi phủ đỉnh {T3} kích thước ≤ N−K = 1 sẽ triệt tiêu toàn bộ cạnh xấu; 5 hộp còn lại đảm bảo ít nhất 2 cặp tốt trong mọi phép ghép.',
      g
    );
  }

  window.DIAGRAMS = {
    task: taskDiagram,
    string: stringDiagram,
    lkcandy: candyDiagram
  };
})();
