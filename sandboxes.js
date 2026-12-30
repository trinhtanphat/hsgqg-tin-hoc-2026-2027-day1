(() => {
  'use strict';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs = {}) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  };

  /* ===================== 1. TASK SANDBOX ===================== */
  function runTaskTrace(L, R, w) {
    const N = w.length;
    const S = new Array(N + 1).fill(0);
    for (let i = N - 1; i >= 0; i--) S[i] = S[i + 1] + w[i];
    const base = S[0];
    const NEG = -1e18;
    const dp = new Array(N + 1).fill(NEG);
    const parent = new Array(N + 1).fill(-1);
    dp[0] = 0;

    const dq = [];
    const steps = [{
      i: 0,
      sVal: S[0],
      winText: '—',
      winL: -1,
      winR: -1,
      dqSnap: [],
      dpVal: 0,
      note: `Khởi tạo i = 0: DP[0] = 0. Tổng cơ sở S[0] = ${base} sẽ cộng ở bước cuối.`
    }];

    for (let i = 1; i <= N; i++) {
      const removedExp = [];
      while (dq.length && dq[0] < i - R) {
        removedExp.push(dq.shift());
      }
      const j = i - L;
      const removedDom = [];
      let added = null;
      if (j >= 0 && dp[j] > NEG / 2) {
        while (dq.length && dp[dq[dq.length - 1]] <= dp[j]) {
          removedDom.push(dq.pop());
        }
        dq.push(j);
        added = j;
      }
      if (dq.length) {
        const bestJ = dq[0];
        dp[i] = S[i] + dp[bestJ];
        parent[i] = bestJ;
      }
      const parts = [];
      parts.push(`i = ${i}, S[${i}] = ${S[i]}.`);
      if (removedExp.length) parts.push(`Xóa hết hạn khỏi đầu deque: [${removedExp.join(', ')}].`);
      if (added !== null) {
        let s = `Thêm ứng viên j = ${added} (DP=${dp[added]})`;
        if (removedDom.length) s += `, pop cuối bị lấn át: [${removedDom.join(', ')}]`;
        parts.push(s + '.');
      } else if (j >= 0) {
        parts.push(`Bỏ qua j = ${j} vì DP[${j}] không đạt được.`);
      }
      if (dq.length) {
        parts.push(`Đầu deque là j = ${dq[0]} (DP = ${dp[dq[0]]}) ⇒ DP[${i}] = ${S[i]} + ${dp[dq[0]]} = ${dp[i]}.`);
      } else {
        parts.push(`Deque rỗng ⇒ DP[${i}] không đạt được.`);
      }
      steps.push({
        i,
        sVal: S[i],
        winL: Math.max(0, i - R),
        winR: i - L,
        winText: i - L >= 0 ? `${Math.max(0, i - R)}…${i - L}` : '—',
        dqSnap: dq.map(idx => ({ idx, val: dp[idx] })),
        dpVal: dp[i] > NEG / 2 ? dp[i] : null,
        note: parts.join(' ')
      });
    }

    const cuts = new Set();
    let feasible = dp[N] > NEG / 2;
    let groups = [];
    if (feasible) {
      let cur = N;
      while (cur > 0) {
        const prev = parent[cur];
        groups.push(w.slice(prev, cur));
        if (prev > 0) cuts.add(prev);
        cur = prev;
      }
      groups.reverse();
    }
    return { base, total: feasible ? base + dp[N] : null, feasible, steps, cuts, groups, S };
  }

  function createTaskSandbox() {
    const box = el('div', 'sandbox');
    const head = el('div', 'sb-head');
    head.append(el('strong', '', 'Sandbox DP + Hàng đợi đơn điệu'));
    const presetsWrap = el('div', 'sb-presets');
    const presets = [
      { label: 'Ví dụ đề (9)', L: 1, R: 6, w: '5 1 -2 3 1 -2' },
      { label: 'Subtask 1 (R=N, w>0)', L: 2, R: 7, w: '4 3 5 2 6 1 3' },
      { label: 'L = R = 2', L: 2, R: 2, w: '3 -1 4 2 -5 6' },
      { label: 'Toàn âm', L: 1, R: 4, w: '-4 -2 -5 -1' }
    ];
    head.append(presetsWrap);

    const body = el('div', 'sb-body');
    const form = el('div', 'sb-form');
    const fL = el('label', 'sb-field'); fL.append('L'); const inL = el('input'); inL.type = 'number'; inL.min = '1'; inL.max = '14'; inL.value = '1'; fL.append(inL);
    const fR = el('label', 'sb-field'); fR.append('R'); const inR = el('input'); inR.type = 'number'; inR.min = '1'; inR.max = '14'; inR.value = '6'; fR.append(inR);
    const fW = el('label', 'sb-field grow'); fW.append('Dãy w (cách nhau dấu cách, tối đa 14 số)'); const inW = el('input'); inW.type = 'text'; inW.value = '5 1 -2 3 1 -2'; fW.append(inW);
    const runBtn = el('button', 'sb-run', 'Chạy mô phỏng'); runBtn.type = 'button';
    form.append(fL, fR, fW, runBtn);

    const errBox = el('div', 'sb-error'); errBox.hidden = true;
    const stage = el('div', 'task-blocks');
    const dqRow = el('div', 'task-deque-row');
    const tblWrap = el('div', 'table-wrap');
    const table = el('table');
    const thead = el('thead');
    const htr = el('tr');
    ['i', 'S[i]', 'Cửa sổ j', 'Deque (j:DP)', 'DP[i]'].forEach(h => {
      const th = el('th', '', h); th.scope = 'col'; htr.append(th);
    });
    thead.append(htr);
    const tbody = el('tbody');
    table.append(thead, tbody);
    tblWrap.append(table);

    const ctr = el('div', 'sb-controls');
    const grp = el('div', 'sb-btn-group');
    const prev = el('button', 'sb-btn', '← Trước'); prev.type = 'button';
    const play = el('button', 'sb-btn', 'Chạy tự động'); play.type = 'button';
    const next = el('button', 'sb-btn primary-step', 'Tiếp →'); next.type = 'button';
    const reset = el('button', 'sb-btn', 'Về đầu'); reset.type = 'button';
    grp.append(prev, play, next, reset);
    const counter = el('span', 'sb-counter');
    ctr.append(grp, counter);

    const note = el('div', 'sb-note'); note.setAttribute('aria-live', 'polite');
    const answer = el('div', 'sb-answer');

    body.append(form, errBox, stage, dqRow, tblWrap, ctr, note, answer);
    box.append(head, body);

    let trace = null, wArr = [], idx = 0, timer = null, rowEls = [];
    const presetBtns = [];

    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; play.textContent = 'Chạy tự động'; }
    }

    function renderStep() {
      if (!trace) return;
      const st = trace.steps[idx];
      const isLast = idx === trace.steps.length - 1;

      stage.replaceChildren();
      wArr.forEach((val, k) => {
        const pos = k + 1;
        const cell = el('div', 'task-cell');
        if (st.i === pos) cell.classList.add('is-current');
        else if (st.winL >= 0 && pos > st.winL && pos <= st.i) cell.classList.add('in-window');
        if (isLast && trace.feasible && trace.cuts.has(pos)) cell.classList.add('cut-after');
        cell.append(el('span', 'idx', `w[${pos}]`), el('span', 'wt', String(val)));
        stage.append(cell);
      });

      dqRow.replaceChildren(el('span', '', 'Hàng đợi đơn điệu:'));
      if (!st.dqSnap.length) {
        dqRow.append(el('span', 'mono', 'trống'));
      } else {
        st.dqSnap.forEach((d, pos) => {
          const item = el('span', 'dq-item' + (pos === 0 ? ' front' : ''), `${d.idx}: ${d.val}`);
          dqRow.append(item);
        });
      }

      rowEls.forEach((r, k) => {
        r.classList.toggle('current', k === idx);
        if (k === idx) r.setAttribute('aria-current', 'step');
        else r.removeAttribute('aria-current');
      });

      counter.textContent = `Bước ${idx + 1} / ${trace.steps.length}`;
      note.textContent = st.note;
      prev.disabled = idx === 0;
      next.disabled = idx === trace.steps.length - 1;
    }

    function compute() {
      stopAuto();
      errBox.hidden = true;
      const raw = inW.value.trim().split(/[\s,]+/).filter(Boolean);
      const w = raw.map(Number);
      const L = Number(inL.value);
      const R = Number(inR.value);
      if (!w.length || w.length > 14 || w.some(x => !Number.isInteger(x) || Math.abs(x) > 1e6)) {
        errBox.textContent = 'Nhập từ 1 đến 14 số nguyên w[i] trong khoảng [-10^6, 10^6].';
        errBox.hidden = false; return;
      }
      if (!Number.isInteger(L) || !Number.isInteger(R) || L < 1 || R < L || R > w.length) {
        errBox.textContent = `Cần đảm bảo 1 ≤ L ≤ R ≤ N (hiện tại N = ${w.length}).`;
        errBox.hidden = false; return;
      }
      wArr = w;
      trace = runTaskTrace(L, R, w);
      idx = 0;
      tbody.replaceChildren();
      rowEls = trace.steps.map(st => {
        const tr = el('tr');
        const dqStr = st.dqSnap.length ? st.dqSnap.map(d => `${d.idx}:${d.val}`).join(', ') : '—';
        [String(st.i), String(st.sVal), st.winText, dqStr, st.dpVal === null ? 'NEG' : String(st.dpVal)].forEach(c => {
          const td = el('td', 'mono', c); tr.append(td);
        });
        tbody.append(tr);
        return tr;
      });

      if (trace.feasible) {
        const splitText = trace.groups.map(g => `[${g.join(', ')}]`).join(' | ');
        answer.textContent = `Đáp án: ${trace.total} = S[0](${trace.base}) + DP[${w.length}](${trace.total - trace.base}) · Chia tối ưu: ${splitText}`;
      } else {
        answer.textContent = `Không tồn tại cách chia hợp lệ với N = ${w.length}, L = ${L}, R = ${R}.`;
      }
      renderStep();
    }

    presets.forEach((p, k) => {
      const b = el('button', 'sb-preset' + (k === 0 ? ' active' : ''), p.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        presetBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        inL.value = String(p.L);
        inR.value = String(p.R);
        inW.value = p.w;
        compute();
      });
      presetBtns.push(b);
      presetsWrap.append(b);
    });

    runBtn.addEventListener('click', () => {
      presetBtns.forEach(x => x.classList.remove('active'));
      compute();
    });
    prev.addEventListener('click', () => { stopAuto(); if (idx > 0) { idx--; renderStep(); } });
    next.addEventListener('click', () => { stopAuto(); if (trace && idx + 1 < trace.steps.length) { idx++; renderStep(); } });
    reset.addEventListener('click', () => { stopAuto(); idx = 0; renderStep(); });
    play.addEventListener('click', () => {
      if (!trace) return;
      if (timer) { stopAuto(); return; }
      if (idx === trace.steps.length - 1) idx = 0;
      play.textContent = 'Tạm dừng';
      timer = setInterval(() => {
        if (idx + 1 < trace.steps.length) { idx++; renderStep(); }
        else stopAuto();
      }, 900);
    });

    compute();
    return box;
  }

  /* ===================== 2. STRING SANDBOX ===================== */
  function createStringSandbox() {
    const box = el('div', 'sandbox');
    const head = el('div', 'sb-head');
    head.append(el('strong', '', 'Sandbox Xếp hạng offline & Fenwick'));
    const presetsWrap = el('div', 'sb-presets');

    const presets = [
      {
        label: 'Ví dụ đề (16 thao tác)',
        s0: 'abaca',
        ops: [
          { t: 2, k: 1 }, { t: 1, p: 0, l: 3, r: 4, c: 'b' }, { t: 2, k: 2 },
          { t: 1, p: 0, l: 1, r: 5, c: 'a' }, { t: 2, k: 1 }, { t: 2, k: 3 },
          { t: 1, p: 0, l: 4, r: 4, c: 'b' }, { t: 2, k: 2 }, { t: 1, p: 2, l: 2, r: 4, c: 'b' },
          { t: 2, k: 4 }, { t: 2, k: 5 }, { t: 1, p: 1, l: 3, r: 3, c: 'a' },
          { t: 2, k: 3 }, { t: 1, p: 0, l: 5, r: 5, c: 'z' }, { t: 2, k: 5 }, { t: 2, k: 7 }
        ]
      },
      {
        label: 'Ví dụ cab (trùng aab)',
        s0: 'cab',
        ops: [
          { t: 2, k: 1 }, { t: 1, p: 0, l: 1, r: 2, c: 'a' }, { t: 2, k: 1 },
          { t: 1, p: 0, l: 1, r: 1, c: 'a' }, { t: 2, k: 2 }, { t: 1, p: 1, l: 3, r: 3, c: 'c' }, { t: 2, k: 3 }
        ]
      }
    ];
    head.append(presetsWrap);

    const body = el('div', 'sb-body');
    const form = el('div', 'sb-form');
    const fP = el('label', 'sb-field'); fP.append('p (gốc)'); const inP = el('input'); inP.type = 'number'; inP.min = '0'; inP.value = '0'; fP.append(inP);
    const fL = el('label', 'sb-field'); fL.append('l'); const inL = el('input'); inL.type = 'number'; inL.min = '1'; inL.value = '1'; fL.append(inL);
    const fR = el('label', 'sb-field'); fR.append('r'); const inR = el('input'); inR.type = 'number'; inR.min = '1'; inR.value = '2'; fR.append(inR);
    const fC = el('label', 'sb-field'); fC.append('ký tự c'); const inC = el('input'); inC.type = 'text'; inC.maxLength = '1'; inC.value = 'a'; inC.style.width = '64px'; fC.append(inC);
    const addUpd = el('button', 'sb-run', 'Thêm thao tác 1'); addUpd.type = 'button';
    const fK = el('label', 'sb-field'); fK.append('hỏi k'); const inK = el('input'); inK.type = 'number'; inK.min = '1'; inK.value = '1'; fK.append(inK);
    const addQ = el('button', 'sb-btn', 'Thêm truy vấn 2'); addQ.type = 'button';
    form.append(fP, fL, fR, fC, addUpd, fK, addQ);

    const errBox = el('div', 'sb-error'); errBox.hidden = true;
    const grid = el('div', 'str-grid');
    const leftP = el('div', 'str-panel');
    leftP.append(el('h5', '', 'Dòng thời gian các thao tác'));
    const opList = el('div', 'str-list');
    leftP.append(opList);

    const rightP = el('div', 'str-panel');
    rightP.append(el('h5', '', 'Thứ tự offline (chuỗi, ID) & bit Fenwick'));
    const rankList = el('div', 'str-list');
    rightP.append(rankList);
    grid.append(leftP, rightP);

    const ctr = el('div', 'sb-controls');
    const grp = el('div', 'sb-btn-group');
    const prev = el('button', 'sb-btn', '← Trước'); prev.type = 'button';
    const play = el('button', 'sb-btn', 'Chạy tự động'); play.type = 'button';
    const next = el('button', 'sb-btn primary-step', 'Tiếp →'); next.type = 'button';
    const reset = el('button', 'sb-btn', 'Về đầu'); reset.type = 'button';
    grp.append(prev, play, next, reset);
    const counter = el('span', 'sb-counter');
    ctr.append(grp, counter);

    const diffBar = el('div', 'str-diff-bar');
    const note = el('div', 'sb-note'); note.setAttribute('aria-live', 'polite');
    const answer = el('div', 'sb-answer');

    body.append(form, errBox, diffBar, grid, ctr, note, answer);
    box.append(head, body);

    let s0 = '', ops = [], versions = [], sortedOrder = [], events = [], idx = 0, timer = null;
    const presetBtns = [];
    const stopAuto = () => {
      if (timer) { clearInterval(timer); timer = null; play.textContent = 'Chạy tự động'; }
    };

    function rebuild(goEnd = false) {
      versions = [{ id: 0, text: s0, desc: `S0 = ${s0}` }];
      events = [{ kind: 'init', active: new Set([0]), hit: -1, opIdx: -1, note: `Ban đầu chỉ có S0 = "${s0}" được bật bit 1 trên Fenwick.` }];
      const active = new Set([0]);
      ops.forEach((op, oi) => {
        if (op.t === 1) {
          const base = versions[op.p].text;
          const nextText = base.slice(0, op.l - 1) + op.c.repeat(op.r - op.l + 1) + base.slice(op.r);
          const id = versions.length;
          versions.push({ id, text: nextText, desc: `1 ${op.p} ${op.l} ${op.r} ${op.c} → S${id} = ${nextText}` });
          active.add(id);
          events.push({
            kind: 'upd', active: new Set(active), hit: id, opIdx: oi,
            parentId: op.p, l: op.l, r: op.r, c: op.c,
            note: `Tạo S${id} từ S${op.p} (gán [${op.l}, ${op.r}] = '${op.c}') → "${nextText}". Bật bit tại vị trí offline của S${id}.`
          });
        } else {
          const curSorted = [...active].sort((a, b) => {
            if (versions[a].text !== versions[b].text) return versions[a].text < versions[b].text ? -1 : 1;
            return a - b;
          });
          const ansId = curSorted[op.k - 1];
          events.push({
            kind: 'qry', active: new Set(active), hit: ansId, opIdx: oi, ansId, k: op.k,
            note: `Truy vấn 2 ${op.k}: tìm phần tử đang bật thứ ${op.k} trên Fenwick → S${ansId} = "${versions[ansId].text}".`
          });
        }
      });
      sortedOrder = versions.map(v => v.id).sort((a, b) => {
        if (versions[a].text !== versions[b].text) return versions[a].text < versions[b].text ? -1 : 1;
        return a - b;
      });
      inP.max = String(versions.length - 1);
      inL.max = String(s0.length);
      inR.max = String(s0.length);
      inK.max = String(versions.length);
      idx = goEnd ? events.length - 1 : 0;
      const outputs = events.filter(e => e.kind === 'qry').map(e => e.ansId);
      answer.textContent = outputs.length ? `Kết quả các truy vấn loại 2: ${outputs.join(' · ')}` : 'Chưa có truy vấn loại 2.';
      render();
    }

    function render() {
      const ev = events[idx];
      opList.replaceChildren();
      const s0Row = el('div', 'str-row' + (idx === 0 ? ' is-hit' : ' active-bit'));
      s0Row.append(el('span', 'str-bit', 'init'), el('span', 'str-text', `S0 = ${s0}`), el('span', 'mono', 'ID 0'));
      opList.append(s0Row);
      let vCount = 0;
      ops.forEach((op, oi) => {
        const row = el('div', 'str-row' + (ev.opIdx === oi ? ' is-hit' : ''));
        if (op.t === 1) {
          vCount++;
          row.append(el('span', 'str-bit', `#${oi + 1}`), el('span', 'str-text', `1 ${op.p} ${op.l} ${op.r} ${op.c}`), el('span', 'mono', `S${vCount}`));
        } else {
          row.append(el('span', 'str-bit', `#${oi + 1}`), el('span', 'str-text', `2 ${op.k}`), el('span', 'mono', 'hỏi'));
        }
        row.addEventListener('click', () => { idx = oi + 1; render(); });
        row.style.cursor = 'pointer';
        opList.append(row);
      });

      rankList.replaceChildren();
      sortedOrder.forEach((id, rIdx) => {
        const on = ev.active.has(id);
        const row = el('div', 'str-row ' + (id === ev.hit ? 'is-hit' : on ? 'active-bit' : 'inactive'));
        row.append(
          el('span', 'str-bit', on ? 'bit 1' : 'bit 0'),
          el('span', 'str-text', versions[id].text),
          el('span', 'mono', `S${id} (#${rIdx + 1})`)
        );
        rankList.append(row);
      });

      diffBar.replaceChildren();
      if (ev.kind === 'upd') {
        diffBar.append(el('span', 'str-diff-lbl', `Biến đổi S${ev.parentId} → S${ev.hit}:`));
        const chars = el('span', 'str-chars');
        const txt = versions[ev.hit].text;
        for (let ci = 0; ci < txt.length; ci++) {
          const ch = el('span', 'str-ch' + (ci + 1 >= ev.l && ci + 1 <= ev.r ? ' changed' : ''), txt[ci]);
          chars.append(ch);
        }
        diffBar.append(chars);
      } else if (ev.kind === 'qry') {
        diffBar.append(el('span', 'str-diff-lbl', `Kết quả truy vấn hạng ${ev.k}:`), el('span', 'mono', `S${ev.ansId} = "${versions[ev.ansId].text}"`));
      } else {
        diffBar.append(el('span', 'str-diff-lbl', 'Trạng thái ban đầu:'), el('span', 'mono', `S0 = "${s0}"`));
      }

      counter.textContent = `Bước ${idx + 1} / ${events.length}`;
      note.textContent = ev.note;
      prev.disabled = idx === 0;
      next.disabled = idx === events.length - 1;
    }

    presets.forEach((p, k) => {
      const b = el('button', 'sb-preset' + (k === 0 ? ' active' : ''), p.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        stopAuto();
        presetBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        errBox.hidden = true;
        s0 = p.s0;
        ops = p.ops.map(o => ({ ...o }));
        rebuild(false);
      });
      presetBtns.push(b);
      presetsWrap.append(b);
    });

    addUpd.addEventListener('click', () => {
      errBox.hidden = true;
      const p = Number(inP.value), l = Number(inL.value), r = Number(inR.value);
      const c = (inC.value || '').trim().toLowerCase();
      if (!Number.isInteger(p) || p < 0 || p >= versions.length) {
        errBox.textContent = `Chỉ số p phải nằm trong [0, ${versions.length - 1}].`; errBox.hidden = false; return;
      }
      if (!Number.isInteger(l) || !Number.isInteger(r) || l < 1 || r < l || r > s0.length) {
        errBox.textContent = `Đoạn [l, r] phải thỏa 1 ≤ l ≤ r ≤ ${s0.length}.`; errBox.hidden = false; return;
      }
      if (!/^[a-z]$/.test(c)) {
        errBox.textContent = 'Ký tự c phải là một chữ cái tiếng Anh thường (a–z).'; errBox.hidden = false; return;
      }
      ops.push({ t: 1, p, l, r, c });
      rebuild(true);
    });

    addQ.addEventListener('click', () => {
      errBox.hidden = true;
      const k = Number(inK.value);
      if (!Number.isInteger(k) || k < 1 || k > versions.length) {
        errBox.textContent = `Thứ hạng k phải nằm trong [1, ${versions.length}].`; errBox.hidden = false; return;
      }
      ops.push({ t: 2, k });
      rebuild(true);
    });

    prev.addEventListener('click', () => { stopAuto(); if (idx > 0) { idx--; render(); } });
    next.addEventListener('click', () => { stopAuto(); if (idx + 1 < events.length) { idx++; render(); } });
    reset.addEventListener('click', () => { stopAuto(); idx = 0; render(); });
    play.addEventListener('click', () => {
      if (timer) { stopAuto(); return; }
      if (idx === events.length - 1) idx = 0;
      play.textContent = 'Tạm dừng';
      timer = setInterval(() => {
        if (idx + 1 < events.length) { idx++; render(); }
        else stopAuto();
      }, 950);
    });

    s0 = presets[0].s0;
    ops = presets[0].ops.map(o => ({ ...o }));
    rebuild(false);
    return box;
  }

  /* ===================== 3. LKCANDY SANDBOX ===================== */
  function createCandySandbox() {
    const box = el('div', 'sandbox');
    const head = el('div', 'sb-head');
    head.append(el('strong', '', 'Sandbox Quét hai ngưỡng (t, S−t)'));
    const presetsWrap = el('div', 'sb-presets');
    const presets = [
      { label: 'Test 1 (→ 5)', S: 10, K: 2, sq: [[6, 7], [4, 5], [2, 4]], rd: [[5, 6], [4, 6], [3, 4]] },
      { label: 'Test 2 (→ 0)', S: 8, K: 1, sq: [[5, 6], [1, 3], [4, 5]], rd: [[2, 4], [6, 7], [4, 5]] },
      { label: 'Test 3 (→ −1)', S: 10, K: 2, sq: [[4, 6], [3, 4]], rd: [[4, 6], [3, 5]] }
    ];
    head.append(presetsWrap);

    const body = el('div', 'sb-body');
    const custom = el('details', 'candy-editor');
    custom.append(el('summary', '', 'Tự nhập bộ test nhỏ (S ≤ 30, N ≤ 8)'));
    const edBody = el('div', 'detail-body');
    const edRow = el('div', 'sb-form');
    const fS = el('label', 'sb-field'); fS.append('S'); const inS = el('input'); inS.type = 'number'; inS.min = '1'; inS.max = '30'; inS.value = '10'; fS.append(inS);
    const fK = el('label', 'sb-field'); fK.append('K'); const inK = el('input'); inK.type = 'number'; inK.min = '1'; inK.max = '8'; inK.value = '2'; fK.append(inK);
    const fLines = el('label', 'sb-field grow'); fLines.append('Mỗi dòng: x a y b (tối đa 8 dòng)');
    const inLines = el('textarea'); inLines.rows = 3; inLines.className = 'sb-textarea';
    inLines.value = '6 7 5 6\n4 5 4 6\n2 4 3 4';
    fLines.append(inLines);
    const applyBtn = el('button', 'sb-run', 'Áp dụng test'); applyBtn.type = 'button';
    edRow.append(fS, fK, fLines, applyBtn);
    const errBox = el('div', 'sb-error'); errBox.hidden = true;
    edBody.append(edRow, errBox);
    custom.append(edBody);

    const chartWrap = el('div', 'candy-chart-wrap');
    const sliderRow = el('div', 'candy-slider-row');
    const sLabel = el('label', '', 'Ngưỡng vuông t = 4');
    const slider = el('input'); slider.type = 'range'; slider.min = '0'; slider.step = '1';
    const jumpOpt = el('button', 'sb-btn primary-step', 'Nhảy tới t* tối ưu'); jumpOpt.type = 'button';
    sliderRow.append(sLabel, slider, jumpOpt);

    const stats = el('div', 'candy-stats');
    const boxesGrid = el('div', 'candy-boxes-grid');
    const sqCol = el('div', 'box-col');
    const rdCol = el('div', 'box-col');
    boxesGrid.append(sqCol, rdCol);

    const note = el('div', 'sb-note'); note.setAttribute('aria-live', 'polite');
    const answer = el('div', 'sb-answer');

    body.append(custom, chartWrap, sliderRow, stats, boxesGrid, note, answer);
    box.append(head, body);

    let data = presets[0], bestT = null, bestCost = null, series = [];
    const presetBtns = [];

    function evalAt(tc, t) {
      const n = tc.sq.length, M = n + tc.K, u = tc.S - t;
      const items = [];
      tc.sq.forEach(([x, a], i) => {
        const ok = a >= t;
        items.push({ side: 0, i, x, cap: a, ok, need: ok ? Math.max(0, t - x) : Infinity, slope: ok && t >= x ? 1 : 0 });
      });
      tc.rd.forEach(([y, b], i) => {
        const ok = b >= u;
        items.push({ side: 1, i, x: y, cap: b, ok, need: ok ? Math.max(0, u - y) : Infinity, slope: ok && u > y ? -1 : 0 });
      });
      const valid = items.filter(it => it.ok).sort((a, b) => a.need !== b.need ? a.need - b.need : a.side - b.side || b.x - a.x || b.i - a.i);
      const chosenSet = new Set();
      let cost = null, slope = 0;
      if (valid.length >= M) {
        cost = 0;
        for (let k = 0; k < M; k++) {
          cost += valid[k].need;
          slope += valid[k].slope;
          chosenSet.add(`${valid[k].side}-${valid[k].i}`);
        }
      }
      return { t, u, M, validCount: valid.length, cost, slope, items, chosenSet };
    }

    function loadCase(tc) {
      data = tc;
      series = [];
      bestT = null; bestCost = null;
      for (let t = 0; t <= tc.S; t++) {
        const r = evalAt(tc, t);
        series.push(r);
        if (r.cost !== null && (bestCost === null || r.cost < bestCost)) {
          bestCost = r.cost; bestT = t;
        }
      }
      slider.max = String(tc.S);
      const initT = bestT !== null ? bestT : Math.floor(tc.S / 2);
      slider.value = String(initT);
      jumpOpt.disabled = bestT === null;
      if (bestCost === null) {
        answer.textContent = 'Không có ngưỡng t nào đủ M hộp hợp lệ ⇒ Đáp án: −1.';
      } else {
        answer.textContent = `Chi phí tối ưu toàn cục: ${bestCost} (đạt tại t* = ${bestT}, ngưỡng tròn S−t* = ${tc.S - bestT}).`;
      }
      render(initT);
    }

    function render(t) {
      const r = series[t];
      sLabel.textContent = `Ngưỡng vuông t = ${t} · Tròn S−t = ${r.u}`;

      // Draw SVG cost curve
      const W = 680, H = 190, pl = 44, pr = 18, pt = 18, pb = 28;
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'candy-chart', role: 'img', 'aria-label': 'Biểu đồ chi phí C(t) theo ngưỡng t' });
      const feas = series.filter(s => s.cost !== null);
      const maxC = feas.length ? Math.max(4, ...feas.map(s => s.cost)) : 6;
      const sx = x => pl + (x / data.S) * (W - pl - pr);
      const sy = y => H - pb - (y / maxC) * (H - pt - pb);

      // Grid & axes
      for (let g = 0; g <= 3; g++) {
        const yv = Math.round((maxC * g) / 3);
        const yy = sy(yv);
        svg.append(svgEl('line', { x1: pl, y1: yy, x2: W - pr, y2: yy, stroke: 'var(--line-soft)', 'stroke-width': 1 }));
        const txt = svgEl('text', { x: pl - 8, y: yy + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11, 'font-family': 'IBM Plex Mono, monospace' });
        txt.textContent = String(yv);
        svg.append(txt);
      }
      svg.append(svgEl('line', { x1: pl, y1: H - pb, x2: W - pr, y2: H - pb, stroke: 'var(--line)', 'stroke-width': 1.2 }));
      for (let xv = 0; xv <= data.S; xv++) {
        const lbl = svgEl('text', { x: sx(xv), y: H - 8, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 11, 'font-family': 'IBM Plex Mono, monospace' });
        lbl.textContent = String(xv);
        svg.append(lbl);
      }

      // Draw contiguous feasible polylines
      let seg = [];
      const flushSeg = () => {
        if (seg.length > 1) {
          svg.append(svgEl('polyline', {
            points: seg.map(s => `${sx(s.t)},${sy(s.cost)}`).join(' '),
            fill: 'none', stroke: 'var(--teal)', 'stroke-width': 2.5, 'stroke-linejoin': 'round'
          }));
        }
        seg = [];
      };
      series.forEach(s => {
        if (s.cost !== null) {
          seg.push(s);
          svg.append(svgEl('circle', { cx: sx(s.t), cy: sy(s.cost), r: s.t === bestT ? 5 : 3.5, fill: s.t === bestT ? 'var(--amber)' : 'var(--teal)' }));
        } else {
          flushSeg();
          svg.append(svgEl('line', { x1: sx(s.t) - 3, y1: H - pb - 4, x2: sx(s.t) + 3, y2: H - pb - 10, stroke: 'var(--bad)', 'stroke-width': 1.8 }));
          svg.append(svgEl('line', { x1: sx(s.t) + 3, y1: H - pb - 4, x2: sx(s.t) - 3, y2: H - pb - 10, stroke: 'var(--bad)', 'stroke-width': 1.8 }));
        }
      });
      flushSeg();

      // Current t vertical indicator
      svg.append(svgEl('line', { x1: sx(t), y1: pt - 4, x2: sx(t), y2: H - pb, stroke: 'var(--ink)', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
      if (r.cost !== null) {
        svg.append(svgEl('circle', { cx: sx(t), cy: sy(r.cost), r: 6.5, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2 }));
      }
      chartWrap.replaceChildren(svg);

      // Stats
      stats.replaceChildren(
        el('span', '', `M = N+K = ${r.M}`),
        el('span', '', `Hộp hợp lệ: ${r.validCount}/${2 * data.sq.length}`),
        el('span', '', `Chi phí C(${t}) = ${r.cost === null ? 'Không khả thi' : r.cost}`),
        el('span', '', `Độ dốc phải: ${r.cost === null ? '—' : (r.slope > 0 ? '+' : '') + r.slope}`)
      );

      // Box grids
      sqCol.replaceChildren(el('h5', '', `Hộp vuông (cần ≥ ${t})`));
      rdCol.replaceChildren(el('h5', '', `Hộp tròn (cần ≥ ${r.u})`));
      r.items.forEach(it => {
        const chosen = r.chosenSet.has(`${it.side}-${it.i}`);
        const card = el('div', 'box-card' + (chosen ? ' chosen' : !it.ok ? ' invalid' : ''));
        const name = `${it.side === 0 ? 'Vuông' : 'Tròn'} ${it.i + 1} · ${it.x}/${it.cap}`;
        const status = !it.ok ? 'Không đủ chứa' : chosen ? `Chọn (+${it.need})` : `Dự phòng (+${it.need})`;
        card.append(el('span', 'mono', name), el('span', 'box-state', status));
        (it.side === 0 ? sqCol : rdCol).append(card);
      });

      if (r.cost === null) {
        note.textContent = `Tại t = ${t}, chỉ có ${r.validCount} hộp đủ sức chứa (< M = ${r.M}), không thể bảo đảm ${data.K} cặp tốt cho mọi cách ghép.`;
      } else {
        const sqChosen = r.items.filter(it => it.side === 0 && r.chosenSet.has(`0-${it.i}`)).length;
        const rdChosen = r.M - sqChosen;
        note.textContent = `Đang chọn ${sqChosen} hộp vuông ≥ ${t} và ${rdChosen} hộp tròn ≥ ${r.u}. Vì ${sqChosen} + ${rdChosen} − ${data.sq.length} = ${data.K}, mọi cách ghép đều có ít nhất ${data.K} cặp ≥ ${data.S}. Tổng thêm: ${r.cost}.`;
      }
    }

    presets.forEach((p, k) => {
      const b = el('button', 'sb-preset' + (k === 0 ? ' active' : ''), p.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        presetBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        errBox.hidden = true;
        inS.value = String(p.S);
        inK.value = String(p.K);
        inLines.value = p.sq.map((sq, idx) => `${sq[0]} ${sq[1]} ${p.rd[idx][0]} ${p.rd[idx][1]}`).join('\n');
        loadCase(p);
      });
      presetBtns.push(b);
      presetsWrap.append(b);
    });

    applyBtn.addEventListener('click', () => {
      errBox.hidden = true;
      const S = Number(inS.value), K = Number(inK.value);
      const rawLines = inLines.value.trim().split('\n').map(l => l.trim()).filter(Boolean);
      if (!Number.isInteger(S) || S < 1 || S > 30) {
        errBox.textContent = 'Nhập S là số nguyên trong [1, 30] để biểu đồ dễ quan sát.'; errBox.hidden = false; return;
      }
      if (!rawLines.length || rawLines.length > 8) {
        errBox.textContent = 'Nhập từ 1 đến 8 dòng hộp (mỗi dòng 4 số x a y b).'; errBox.hidden = false; return;
      }
      if (!Number.isInteger(K) || K < 1 || K > rawLines.length) {
        errBox.textContent = `Cần đảm bảo 1 ≤ K ≤ N (hiện tại N = ${rawLines.length}).`; errBox.hidden = false; return;
      }
      const sq = [], rd = [];
      for (let i = 0; i < rawLines.length; i++) {
        const nums = rawLines[i].split(/[\s,]+/).map(Number);
        if (nums.length !== 4 || nums.some(v => !Number.isInteger(v) || v < 1 || v > 30)) {
          errBox.textContent = `Dòng ${i + 1} phải gồm 4 số nguyên trong [1, 30].`; errBox.hidden = false; return;
        }
        const [x, a, y, b] = nums;
        if (x > a || y > b) {
          errBox.textContent = `Dòng ${i + 1} vi phạm x ≤ a hoặc y ≤ b.`; errBox.hidden = false; return;
        }
        sq.push([x, a]); rd.push([y, b]);
      }
      presetBtns.forEach(x => x.classList.remove('active'));
      loadCase({ label: 'Tùy chỉnh', S, K, sq, rd });
    });

    slider.addEventListener('input', () => render(Number(slider.value)));
    jumpOpt.addEventListener('click', () => {
      if (bestT !== null) { slider.value = String(bestT); render(bestT); }
    });

    loadCase(presets[0]);
    return box;
  }

  window.SANDBOXES = {
    task: createTaskSandbox,
    string: createStringSandbox,
    lkcandy: createCandySandbox
  };
})();
