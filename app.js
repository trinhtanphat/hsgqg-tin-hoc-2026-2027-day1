(() => {
  'use strict';

  const root = document.getElementById('lessons');
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const append = (p, ...children) => { for (const c of children) if (c) p.append(c); return p; };
  const paragraph = (text, cls = '') => el('p', cls, text);
  const sectionTitle = (num, text) => append(el('h3', 'mini-title'), el('span', 'mini-num', num), el('span', '', text));
  const formula = s => el('div', 'formula', s);

  const STORE_THEME = 'hsgqg2026_theme';
  const STORE_DONE = 'hsgqg2026_done';
  const STORE_QUIZ = 'hsgqg2026_quiz';
  const STORE_FONT = 'hsgqg2026_font';
  const STORE_CHECK = 'hsgqg2026_checklist';

  const readJSON = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };
  const writeJSON = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
  };

  /* ---------------- Theme ---------------- */
  const heroThemeBtn = document.getElementById('themeToggleHero');
  const sideThemeBtn = document.getElementById('themeToggleSide');
  function applyTheme(mode) {
    document.documentElement.dataset.theme = mode;
    if (heroThemeBtn) heroThemeBtn.textContent = mode === 'dark' ? 'Giao diện sáng' : 'Giao diện tối';
    if (sideThemeBtn) sideThemeBtn.textContent = mode === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối';
    try { localStorage.setItem(STORE_THEME, mode); } catch { /* ignore */ }
  }
  const savedTheme = (() => {
    try { return localStorage.getItem(STORE_THEME); } catch { return null; }
  })();
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
  const toggleTheme = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  if (heroThemeBtn) heroThemeBtn.addEventListener('click', toggleTheme);
  if (sideThemeBtn) sideThemeBtn.addEventListener('click', toggleTheme);

  /* ---------------- Study progress ---------------- */
  const doneState = readJSON(STORE_DONE, {});
  const doneInputs = [...document.querySelectorAll('input[data-done]')];
  const progressBar = document.getElementById('studyProgressBar');
  const progressText = document.getElementById('studyProgressText');
  function refreshProgress() {
    let count = 0;
    doneInputs.forEach(inp => {
      const id = inp.dataset.done;
      inp.checked = !!doneState[id];
      if (doneState[id]) count++;
    });
    const pct = doneInputs.length ? Math.round((count / doneInputs.length) * 100) : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (progressText) progressText.textContent = `${count} / ${doneInputs.length} bài đã xem xong`;
  }
  doneInputs.forEach(inp => {
    inp.addEventListener('change', () => {
      doneState[inp.dataset.done] = inp.checked;
      writeJSON(STORE_DONE, doneState);
      refreshProgress();
    });
  });
  refreshProgress();

  /* ---------------- Reader font size ---------------- */
  const fontBtns = [...document.querySelectorAll('button[data-font]')];
  function applyFont(sz) {
    document.documentElement.dataset.fontsize = sz;
    fontBtns.forEach(b => b.classList.toggle('active', b.dataset.font === sz));
    try { localStorage.setItem(STORE_FONT, sz); } catch { /* ignore */ }
  }
  const savedFont = (() => { try { return localStorage.getItem(STORE_FONT); } catch { return null; } })();
  applyFont(['sm', 'md', 'lg'].includes(savedFont) ? savedFont : 'md');
  fontBtns.forEach(b => b.addEventListener('click', () => applyFont(b.dataset.font)));

  /* ---------------- Pre-submit checklist ---------------- */
  const checkState = readJSON(STORE_CHECK, {});
  document.querySelectorAll('input[data-check]').forEach(inp => {
    const key = inp.dataset.check;
    inp.checked = !!checkState[key];
    inp.addEventListener('change', () => {
      checkState[key] = inp.checked;
      writeJSON(STORE_CHECK, checkState);
    });
  });

  /* ---------------- Inline-confirmed progress reset ---------------- */
  const resetBtn = document.getElementById('resetProgressBtn');
  if (resetBtn) {
    let armed = false, armTimer = null;
    resetBtn.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        resetBtn.textContent = 'Bấm lại để xác nhận';
        armTimer = setTimeout(() => { armed = false; resetBtn.textContent = 'Đặt lại tiến độ'; }, 3200);
        return;
      }
      clearTimeout(armTimer);
      armed = false;
      try {
        localStorage.removeItem(STORE_DONE);
        localStorage.removeItem(STORE_QUIZ);
        localStorage.removeItem(STORE_CHECK);
      } catch { /* ignore */ }
      window.location.reload();
    });
  }

  /* ---------------- Lightbox for original exam pages ---------------- */
  const examPages = [
    { src: 'exam/page-1.png', title: 'Trang 1 / 4 · Tổng quan & TASK' },
    { src: 'exam/page-2.png', title: 'Trang 2 / 4 · Subtask TASK & STRING' },
    { src: 'exam/page-3.png', title: 'Trang 3 / 4 · Ví dụ STRING & LKCANDY' },
    { src: 'exam/page-4.png', title: 'Trang 4 / 4 · Subtask & ví dụ LKCANDY' }
  ];
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbStage = document.getElementById('lbStage');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbZoom = document.getElementById('lbZoom');
  const lbDownload = document.getElementById('lbDownload');
  const lbClose = document.getElementById('lbClose');
  let lbIdx = 0, lbZoomed = false;

  function renderLightbox() {
    const p = examPages[lbIdx];
    lbImg.src = p.src;
    lbImg.alt = p.title;
    lbTitle.textContent = p.title;
    lbDownload.href = p.src;
    lbPrev.disabled = lbIdx === 0;
    lbNext.disabled = lbIdx === examPages.length - 1;
    lbStage.classList.toggle('zoomed', lbZoomed);
    lbZoom.textContent = lbZoomed ? 'Thu nhỏ 100%' : 'Phóng to 175%';
  }
  function openLightbox(index) {
    lbIdx = index; lbZoomed = false;
    renderLightbox();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLightbox() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.paper-thumb').forEach(btn => {
    btn.addEventListener('click', () => openLightbox(Number(btn.dataset.pageIndex) || 0));
  });
  const openFirst = document.getElementById('openLightboxFirst');
  if (openFirst) openFirst.addEventListener('click', () => openLightbox(0));
  if (lbPrev) lbPrev.addEventListener('click', () => { if (lbIdx > 0) { lbIdx--; lbStage.scrollTop = 0; renderLightbox(); } });
  if (lbNext) lbNext.addEventListener('click', () => { if (lbIdx + 1 < examPages.length) { lbIdx++; lbStage.scrollTop = 0; renderLightbox(); } });
  if (lbZoom) lbZoom.addEventListener('click', () => { lbZoomed = !lbZoomed; renderLightbox(); });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbStage) lbStage.addEventListener('click', e => { if (e.target === lbStage) closeLightbox(); });
  /* ---------------- Shortcut modal ---------------- */
  const shortcutModal = document.getElementById('shortcutModal');
  const openShortcutsBtn = document.getElementById('openShortcutsBtn');
  const openShortcutsFooter = document.getElementById('openShortcutsFooter');
  const closeShortcutsBtn = document.getElementById('closeShortcutsBtn');
  function setShortcutModal(open) {
    if (!shortcutModal) return;
    shortcutModal.hidden = !open;
    if (open) {
      document.body.style.overflow = 'hidden';
      if (closeShortcutsBtn) closeShortcutsBtn.focus();
    } else if (!lb || lb.hidden) {
      document.body.style.overflow = '';
    }
  }
  if (openShortcutsBtn) openShortcutsBtn.addEventListener('click', () => setShortcutModal(true));
  if (openShortcutsFooter) openShortcutsFooter.addEventListener('click', () => setShortcutModal(true));
  if (closeShortcutsBtn) closeShortcutsBtn.addEventListener('click', () => setShortcutModal(false));
  if (shortcutModal) shortcutModal.addEventListener('click', e => { if (e.target === shortcutModal) setShortcutModal(false); });

  const printPageBtn = document.getElementById('printPageBtn');
  if (printPageBtn) printPageBtn.addEventListener('click', () => window.print());

  const jumpLessonByDelta = delta => {
    const visible = [...document.querySelectorAll('article.lesson')].filter(a => !a.hidden);
    if (!visible.length) return;
    const mid = window.scrollY + window.innerHeight * 0.28;
    let curIdx = -1;
    visible.forEach((a, i) => {
      const top = a.getBoundingClientRect().top + window.scrollY;
      if (top <= mid) curIdx = i;
    });
    const nextIdx = delta > 0
      ? Math.min(visible.length - 1, curIdx + 1)
      : Math.max(0, curIdx <= 0 ? 0 : curIdx - 1);
    visible[nextIdx].scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.addEventListener('keydown', e => {
    if (lb && !lb.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft' && lbIdx > 0) { lbIdx--; lbStage.scrollTop = 0; renderLightbox(); }
      if (e.key === 'ArrowRight' && lbIdx + 1 < examPages.length) { lbIdx++; lbStage.scrollTop = 0; renderLightbox(); }
      return;
    }
    if (e.key === 'Escape' && shortcutModal && !shortcutModal.hidden) {
      setShortcutModal(false);
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '?') {
      e.preventDefault();
      setShortcutModal(shortcutModal ? shortcutModal.hidden : false);
    } else if (!shortcutModal || shortcutModal.hidden) {
      if (e.key === 't' || e.key === 'T') toggleTheme();
      else if (e.key === 'j' || e.key === 'J') jumpLessonByDelta(1);
      else if (e.key === 'k' || e.key === 'K') jumpLessonByDelta(-1);
    }
  });

  /* ---------------- Lesson builders ---------------- */
  function makeInfo(label, text) {
    return append(el('div', 'info'), el('b', '', label), paragraph(text));
  }

  function makeProof(item, isProof = false) {
    const d = el('details', isProof ? 'proof-item' : '');
    d.open = !!item.open;
    const body = el('div', 'detail-body');
    for (const p of item.paragraphs || []) body.append(paragraph(p));
    if (item.formula) body.append(formula(item.formula));
    d.append(el('summary', '', item.title), body);
    return d;
  }

  function makeSpec(d) {
    const box = el('details', 'problem-spec');
    box.append(el('summary', '', 'Đề bài chi tiết · ràng buộc, phân nhóm và ví dụ gốc'));
    const b = el('div', 'detail-body'), s = d.spec;
    b.append(
      el('div', 'spec-meta', `${s.points} · 1 giây · 1536 MB`),
      el('h4', '', 'Dữ liệu và kết quả'), paragraph(s.format),
      el('h4', '', 'Ràng buộc'), paragraph(s.limits),
      el('h4', '', 'Phân nhóm chấm')
    );
    const list = el('ul', 'pitfalls');
    for (const g of s.groups) list.append(el('li', '', g));
    const sampleBar = el('div', 'sample-actions');
    const copyIn = el('button', 'outline-btn', 'Chép input mẫu'); copyIn.type = 'button';
    copyIn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(s.sampleIn);
        copyIn.textContent = 'Đã chép input';
        setTimeout(() => { copyIn.textContent = 'Chép input mẫu'; }, 1600);
      } catch { /* ignore */ }
    });
    const dlIn = el('a', 'outline-btn', `Tải ${d.name}.INP`);
    dlIn.download = `${d.name}.INP`;
    dlIn.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(s.sampleIn + '\n');
    sampleBar.append(copyIn, dlIn);
    b.append(
      list,
      el('h4', '', 'Ví dụ gốc · Input'), el('pre', '', s.sampleIn),
      el('h4', '', 'Ví dụ gốc · Output'), el('pre', '', s.sampleOut),
      sampleBar
    );
    box.append(b);
    return box;
  }

  function makeSubtaskTiers(d) {
    const wrap = el('div');
    const bar = el('div', 'tier-bar');
    bar.setAttribute('role', 'tablist');
    const b1 = el('button', 'tier-btn active', 'Lộ trình ăn điểm từng subtask'); b1.type = 'button'; b1.setAttribute('role', 'tab');
    const b2 = el('button', 'tier-btn', 'Các cách tiếp cận bổ sung'); b2.type = 'button'; b2.setAttribute('role', 'tab');
    bar.append(b1, b2);

    const p1 = el('div', 'tier-panel');
    if (d.subtaskMatrix) {
      const tw = el('div', 'table-wrap');
      const tbl = el('table');
      const th = el('thead'), tr = el('tr');
      ['Tỷ lệ', 'Ràng buộc', 'Hướng tiếp cận', 'Độ phức tạp'].forEach(label => {
        const cell = el('th', '', label); cell.scope = 'col'; tr.append(cell);
      });
      th.append(tr);
      const tb = el('tbody');
      for (const row of d.subtaskMatrix) {
        const r = el('tr');
        r.append(
          el('td', 'mono', row.pct),
          el('td', '', row.cond),
          el('td', '', row.idea),
          el('td', 'mono', row.comp)
        );
        tb.append(r);
      }
      tbl.append(th, tb);
      tw.append(tbl);
      p1.append(tw);
    }

    const p2 = el('div', 'tier-panel'); p2.hidden = true;
    for (const s of d.subtasks || []) p2.append(makeProof(s, false));
    for (const sc of d.starterCode || []) {
      const box = el('div', 'codebox starter-code');
      const top = el('div', 'code-top');
      const cpy = el('button', 'code-btn', 'Chép đoạn mã'); cpy.type = 'button';
      cpy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(sc.code);
          cpy.textContent = 'Đã chép';
          setTimeout(() => { cpy.textContent = 'Chép đoạn mã'; }, 1500);
        } catch { /* ignore */ }
      });
      top.append(el('span', '', sc.label), cpy);
      const pre = el('pre'), code = el('code');
      sc.code.split('\n').forEach((line, i) => {
        const row = el('span', 'code-line');
        row.append(el('span', 'code-ln', String(i + 1)));
        const src = el('span', 'code-src');
        appendHighlightedLine(src, line);
        row.append(src);
        code.append(row);
      });
      pre.append(code);
      box.append(top, pre);
      p2.append(box);
    }

    const selectTab = idx => {
      b1.classList.toggle('active', idx === 0);
      b2.classList.toggle('active', idx === 1);
      p1.hidden = idx !== 0;
      p2.hidden = idx !== 1;
    };
    b1.addEventListener('click', () => selectTab(0));
    b2.addEventListener('click', () => selectTab(1));

    wrap.append(bar, p1, p2);
    return wrap;
  }

  function appendHighlightedLine(target, lineText) {
    const pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#\w+[^\n]*|\b(?:int|long|void|bool|char|double|float|size_t|uint64_t|unsigned|auto|const|using|namespace|return|if|else|for|while|continue|break|struct|class|enum|public|private|explicit|vector|queue|priority_queue|deque|set|map|pair|string|cin|cout|true|false|nullptr|inline|static|move|greater|less|iota|sort|min|max|swap|freopen|fopen|fclose)\b|\b\d+[a-zA-Z]*\b)/gm;
    let pos = 0;
    for (const m of lineText.matchAll(pattern)) {
      if (m.index > pos) target.append(document.createTextNode(lineText.slice(pos, m.index)));
      const tok = m[0];
      const cls = /^\/\//.test(tok) || /^\/\*/.test(tok) ? 'token-comment'
        : /^['"]/.test(tok) ? 'token-string'
        : /^\s*#/.test(tok) ? 'token-pre'
        : /^\d/.test(tok) ? 'token-number'
        : 'token-keyword';
      target.append(el('span', cls, tok));
      pos = m.index + tok.length;
    }
    if (pos < lineText.length) target.append(document.createTextNode(lineText.slice(pos)));
  }

  function makeCode(d) {
    const box = el('div', 'codebox');
    const top = el('div', 'code-top');
    const actions = el('div', 'code-actions');
    const wrapBtn = el('button', 'code-btn', 'Ngắt dòng'); wrapBtn.type = 'button';
    const copy = el('button', 'code-btn', 'Sao chép'); copy.type = 'button'; copy.disabled = true;
    const download = el('a', 'code-btn', 'Tải .cpp'); download.href = 'solutions/' + d.file; download.download = d.file;
    actions.append(wrapBtn, copy, download);
    top.append(el('span', '', `${d.file} · C++17`), actions);

    const pre = el('pre');
    const code = el('code', '', 'Đang tải mã nguồn…');
    pre.append(code);
    box.append(top, pre);

    let source = '';
    fetch('solutions/' + d.file)
      .then(r => { if (!r.ok) throw Error('missing'); return r.text(); })
      .then(s => {
        source = s;
        code.replaceChildren();
        const lines = s.replace(/\n+$/, '\n').split('\n');
        lines.forEach((line, i) => {
          if (i === lines.length - 1 && line === '') return;
          const row = el('span', 'code-line');
          row.append(el('span', 'code-ln', String(i + 1)));
          const srcSpan = el('span', 'code-src');
          appendHighlightedLine(srcSpan, line);
          row.append(srcSpan);
          code.append(row);
        });
        copy.disabled = false;
      })
      .catch(() => {
        code.textContent = 'Không tải được mã nguồn trực tiếp. Dùng nút Tải .cpp để mở tệp.';
      });

    wrapBtn.addEventListener('click', () => {
      const wrapped = box.classList.toggle('wrapped');
      wrapBtn.textContent = wrapped ? 'Bỏ ngắt dòng' : 'Ngắt dòng';
    });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source);
        copy.textContent = 'Đã sao chép';
        setTimeout(() => { copy.textContent = 'Sao chép'; }, 1800);
      } catch {
        const selection = window.getSelection(), range = document.createRange();
        range.selectNodeContents(code); selection.removeAllRanges(); selection.addRange(range);
        copy.textContent = 'Đã chọn code';
      }
    });

    if (d.sha256) {
      const hashBar = el('div', 'code-hash');
      const copyHash = el('button', 'code-btn', 'Sao chép SHA-256'); copyHash.type = 'button';
      copyHash.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(d.sha256);
          copyHash.textContent = 'Đã sao chép';
          setTimeout(() => { copyHash.textContent = 'Sao chép SHA-256'; }, 1600);
        } catch { /* ignore */ }
      });
      hashBar.append(el('span', '', 'SHA-256: ' + d.sha256), copyHash);
      box.append(hashBar);
    }
    return box;
  }

  const quizSaved = readJSON(STORE_QUIZ, {});
  function makeQuiz(d) {
    const wrap = el('div');
    const list = el('div', 'quiz-list');
    const summary = el('div', 'quiz-summary');
    const qs = d.quiz || [];
    if (!quizSaved[d.id]) quizSaved[d.id] = {};

    function updateSummary() {
      let answered = 0, correct = 0;
      qs.forEach((item, qi) => {
        const pick = quizSaved[d.id][qi];
        if (pick !== undefined) {
          answered++;
          if (pick === item.ans) correct++;
        }
      });
      summary.textContent = answered === 0
        ? `Chưa trả lời câu nào (${qs.length} câu).`
        : `Đã trả lời ${answered}/${qs.length} câu · Đúng ${correct}/${answered}.`;
    }

    qs.forEach((item, qi) => {
      const card = el('div', 'quiz-card');
      card.append(el('div', 'quiz-q', `Câu ${qi + 1}: ${item.q}`));
      const opts = el('div', 'quiz-opts');
      const exp = el('div', 'quiz-exp'); exp.hidden = true;
      const btns = [];

      function applyPick(pi) {
        btns.forEach((b, k) => {
          b.disabled = true;
          b.classList.remove('is-correct', 'is-wrong');
          if (k === item.ans) b.classList.add('is-correct');
          else if (k === pi) b.classList.add('is-wrong');
        });
        exp.textContent = (pi === item.ans ? 'Chính xác. ' : 'Chưa đúng. ') + item.exp;
        exp.hidden = false;
      }

      item.opts.forEach((label, pi) => {
        const b = el('button', 'quiz-opt', label);
        b.type = 'button';
        b.addEventListener('click', () => {
          quizSaved[d.id][qi] = pi;
          writeJSON(STORE_QUIZ, quizSaved);
          applyPick(pi);
          updateSummary();
        });
        btns.push(b);
        opts.append(b);
      });

      if (quizSaved[d.id][qi] !== undefined) applyPick(quizSaved[d.id][qi]);
      card.append(opts, exp);
      list.append(card);
    });

    updateSummary();
    wrap.append(list, summary);
    return wrap;
  }

  function renderLesson(d) {
    const colorMap = { amber: 'accent-amber', violet: 'accent-violet', teal: 'accent-teal' };
    const article = el('article', 'lesson ' + (colorMap[d.color] || ''));
    article.id = d.id;

    const headText = append(
      el('div'),
      el('h2', '', d.name),
      el('p', 'subtitle', d.subtitle),
      el('div', 'lesson-meta', (d.tags || []).join(' · '))
    );
    const header = append(el('div', 'lesson-head'), el('div', 'lesson-index', d.number), headText);

    const jumpBar = el('nav', 'lesson-jump');
    jumpBar.setAttribute('aria-label', `Chuyển nhanh mục trong bài ${d.name}`);
    const jumpLabels = {
      spec: 'Đề bài', idea: 'Ý tưởng', steps: 'Các bước', sandbox: 'Sandbox',
      proof: 'Chứng minh', sub: 'Subtask', code: 'Code', test: 'Kiểm thử', quiz: 'Tự kiểm tra'
    };
    const mkSec = (key, num, text) => {
      const h = sectionTitle(num, text);
      h.id = `${d.id}-${key}`;
      const a = el('a', '', jumpLabels[key] || text);
      a.href = `#${h.id}`;
      a.dataset.subTarget = h.id;
      jumpBar.append(a);
      return h;
    };

    const body = el('div', 'lesson-body');
    body.append(
      mkSec('spec', '01', 'Bài toán cần làm gì?'),
      append(el('div', 'intro'), makeInfo('Dữ liệu và quy tắc', d.input), makeInfo('Mục tiêu tối ưu', d.goal)),
      d.spec ? makeSpec(d) : null,

      mkSec('idea', '02', 'Quan sát quan trọng'),
      append(el('div', 'callout'), el('strong', '', d.ideaTitle), paragraph(d.idea)),
      d.formula ? formula(d.formula) : null,
      window.DIAGRAMS && typeof window.DIAGRAMS[d.id] === 'function' ? window.DIAGRAMS[d.id]() : null
    );
    for (const p of d.explain || []) body.append(paragraph(p, 'prose'));
    if (d.counterExample) {
      body.append(
        append(
          el('div', 'counter-box'),
          el('div', 'counter-kicker', 'Phản ví dụ nhanh'),
          el('strong', '', d.counterExample.title),
          paragraph(d.counterExample.body)
        )
      );
    }

    body.append(mkSec('steps', '03', 'Thuật toán từng bước'));
    const steps = el('ol', 'steps');
    for (const s of d.steps) steps.append(append(el('li'), el('strong', '', s.title), paragraph(s.text)));
    body.append(steps);

    body.append(mkSec('sandbox', '04', 'Mô phỏng tương tác'));
    if (window.SANDBOXES && typeof window.SANDBOXES[d.id] === 'function') {
      body.append(window.SANDBOXES[d.id]());
    }

    body.append(mkSec('proof', '05', 'Chứng minh tính đúng đắn'));
    for (const x of d.proof || []) body.append(makeProof(x, true));

    body.append(mkSec('sub', '06', 'Độ phức tạp và lộ trình subtask'));
    const grid = el('div', 'complexity');
    for (const m of d.metrics || []) {
      grid.append(append(el('div', 'metric'), el('small', '', m.label), el('b', '', m.value), paragraph(m.note || '')));
    }
    body.append(grid, makeSubtaskTiers(d));

    body.append(sectionTitle('07', 'Những lỗi dễ mắc'));
    const ul = el('ul', 'pitfalls');
    for (const t of d.pitfalls || []) ul.append(el('li', '', t));
    body.append(ul);

    body.append(mkSec('code', '08', 'Mã nguồn C++17'), makeCode(d));

    body.append(
      mkSec('test', '09', 'Kiểm thử và giới hạn xác minh'),
      append(el('div', 'evidence'), el('strong', '', d.evidenceTitle || 'Kiểm thử độc lập'), paragraph(d.evidence))
    );

    if (d.quiz && d.quiz.length) {
      body.append(mkSec('quiz', '10', 'Câu hỏi tự kiểm tra nhanh'), makeQuiz(d));
    }

    article.append(header, jumpBar, body);
    return article;
  }

  for (const lesson of (window.LESSONS || [])) root.append(renderLesson(lesson));
  if (typeof window.mountExtras === 'function') window.mountExtras();

  /* ---------------- Study toolbar filter ---------------- */
  const filterBtns = [...document.querySelectorAll('button[data-filter]')];
  const lessonArticles = [...document.querySelectorAll('article.lesson')];
  function applyLessonFilter(target, shouldScroll = false) {
    filterBtns.forEach(b => {
      const active = b.dataset.filter === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    lessonArticles.forEach(art => {
      art.hidden = target !== 'all' && art.id !== target;
    });
    if (shouldScroll && target !== 'all') {
      const elTarget = document.getElementById(target);
      if (elTarget) elTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  filterBtns.forEach(b => {
    b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
    b.addEventListener('click', () => applyLessonFilter(b.dataset.filter, true));
  });
  document.querySelectorAll('a[href="#task"], a[href="#string"], a[href="#lkcandy"]').forEach(link => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href').slice(1);
      const art = document.getElementById(id);
      if (art && art.hidden) applyLessonFilter('all', false);
    });
  });

  /* ---------------- Expand/collapse all proofs ---------------- */
  const toggleProofsBtn = document.getElementById('toggleAllProofs');
  let proofsOpen = false;
  if (toggleProofsBtn) {
    toggleProofsBtn.addEventListener('click', () => {
      proofsOpen = !proofsOpen;
      document.querySelectorAll('details.proof-item').forEach(elItem => { elItem.open = proofsOpen; });
      toggleProofsBtn.textContent = proofsOpen ? 'Thu gọn chứng minh' : 'Mở tất cả chứng minh';
    });
  }

  /* ---------------- Reading progress, back-to-top & scroll spy ---------------- */
  const readBar = document.getElementById('readProgressBar');
  const toTopBtn = document.getElementById('toTopBtn');
  const updateReadBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (readBar) readBar.style.width = pct.toFixed(1) + '%';
    if (toTopBtn) toTopBtn.classList.toggle('visible', window.scrollY > 560);
  };
  window.addEventListener('scroll', updateReadBar, { passive: true });
  updateReadBar();
  if (toTopBtn) toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const clearActive = () => navLinks.forEach(l => { l.classList.remove('active'); l.removeAttribute('aria-current'); });
  window.addEventListener('hashchange', () => { if (!['#task', '#string', '#lkcandy'].includes(location.hash)) clearActive(); });
  if ('IntersectionObserver' in window) {
    const ob = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!entry.target.classList.contains('lesson')) { clearActive(); continue; }
        navLinks.forEach(l => {
          const on = l.dataset.nav === entry.target.id;
          l.classList.toggle('active', on);
          if (on) l.setAttribute('aria-current', 'location');
          else l.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-18% 0px -62% 0px' });
    for (const section of document.querySelectorAll('.lesson,#overview,#paper,#tools,#method')) ob.observe(section);

    const subLinks = new Map();
    document.querySelectorAll('.lesson-jump a[data-sub-target]').forEach(a => {
      subLinks.set(a.dataset.subTarget, a);
    });
    const subOb = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const lesson = entry.target.closest('article.lesson');
        if (!lesson) continue;
        lesson.querySelectorAll('.lesson-jump a').forEach(a => a.classList.remove('active'));
        const activeLink = subLinks.get(entry.target.id);
        if (activeLink) activeLink.classList.add('active');
      }
    }, { rootMargin: '-14% 0px -72% 0px' });
    document.querySelectorAll('.lesson-body h3.mini-title[id]').forEach(h => subOb.observe(h));
  }
})();
