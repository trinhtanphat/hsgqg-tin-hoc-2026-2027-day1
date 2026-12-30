(() => {
  'use strict';
  const root=document.getElementById('lessons');
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const append=(p,...children)=>{for(const c of children)p.append(c);return p};
  const paragraph=(x)=>el('p','',x);
  const title=(num,text)=>append(el('h3','mini-title'),el('span','label',num),el('span','',text));
  const formula=s=>el('div','formula',s);
  function info(label,text){return append(el('div','info'),el('b','',label),paragraph(text))}
  function proof(item){const d=el('details');d.open=!!item.open;const body=el('div','detail-body');for(const p of item.paragraphs||[])body.append(paragraph(p));if(item.formula)body.append(formula(item.formula));d.append(el('summary','',item.title),body);return d}
  function makeSpec(d){
    const box=el('details','problem-spec');box.append(el('summary','','Đề bài · ràng buộc, phân nhóm và ví dụ gốc'));
    const b=el('div','detail-body'),s=d.spec;
    b.append(el('span','spec-label',s.points),el('span','spec-label','1 giây'),el('span','spec-label','1536 MB'),el('h4','','Dữ liệu / kết quả'),paragraph(s.format),el('h4','','Ràng buộc'),paragraph(s.limits),el('h4','','Phân nhóm chấm'));
    const list=el('ul','pitfalls');for(const g of s.groups)list.append(el('li','',g));b.append(list,el('h4','','Ví dụ trong đề · Input'),el('pre','',s.sampleIn),el('h4','','Output'),el('pre','',s.sampleOut),paragraph('Xem nguyên văn trên ảnh đề ở đầu trang hoặc tải bản diễn giải đầy đủ.'));
    box.append(b);return box;
  }
  function makeDemo(data){
    const box=el('div','demo'),top=append(el('div','demo-top'),el('span','',data.title||'Minh họa từng bước'),el('span','small','TƯƠNG TÁC'));
    const body=el('div','demo-content');
    if(data.input)body.append(el('div','demo-input',data.input));
    const table=el('table'),thead=el('thead'),tr=el('tr');for(const h of data.headers){const th=el('th','',h);th.scope='col';tr.append(th)}thead.append(tr);table.append(thead);
    const tbody=el('tbody'),rows=[];for(const row of data.rows){const r=el('tr');row.forEach(c=>r.append(el('td','',String(c))));tbody.append(r);rows.push(r)}table.append(tbody);
    body.append(append(el('div','table-wrap'),table));
    const ctr=el('div','demo-controls'),prev=el('button','prev','← Bước trước'),next=el('button','next','Bước tiếp →'),count=el('span','step-counter');
    prev.type=next.type='button';ctr.append(prev,count,next);
    const note=el('div','step-note');note.setAttribute('aria-live','polite');body.append(ctr,note);
    if(data.output)body.append(el('p','answer','Kết quả: '+data.output));
    let i=0;function update(){rows.forEach((r,k)=>{r.classList.toggle('current',k===i);if(k===i)r.setAttribute('aria-current','step');else r.removeAttribute('aria-current')});count.textContent='Bước '+(i+1)+'/'+rows.length;note.textContent=(data.notes||[])[i]||'Quan sát dòng đang được đánh dấu.';prev.disabled=i===0;next.disabled=i===rows.length-1}
    prev.addEventListener('click',()=>{if(i>0){i--;update()}});next.addEventListener('click',()=>{if(i+1<rows.length){i++;update()}});
    update();box.append(top,body);return box
  }
  function highlight(code,source){
    code.replaceChildren();const pattern=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#\w+[^\n]*|\b(?:int|long|void|bool|char|double|float|size_t|auto|const|using|namespace|return|if|else|for|while|continue|break|struct|class|public|private|vector|queue|deque|set|map|pair|string|cin|cout|true|false|nullptr|inline|static|unsigned)\b|\b\d+[a-zA-Z]*\b)/gm;
    let pos=0;for(const m of source.matchAll(pattern)){code.append(document.createTextNode(source.slice(pos,m.index)));const tok=m[0],cls=/^\/\//.test(tok)||/^\/\*/.test(tok)?'token-comment':/^['"]/.test(tok)?'token-string':/^\s*#/.test(tok)?'token-pre':/^\d/.test(tok)?'token-number':'token-keyword';code.append(el('span',cls,tok));pos=m.index+tok.length}code.append(document.createTextNode(source.slice(pos)));
  }
  function makeCode(filename){
    const box=el('div','codebox'),top=el('div','code-top'),actions=el('div','code-actions'),copy=el('button','copy-btn','Sao chép'),download=el('a','download','Tải .cpp');
    copy.type='button';copy.disabled=true;download.href='solutions/'+filename;download.download=filename;actions.append(copy,download);top.append(el('span','',filename+' · C++17'),actions);
    const pre=el('pre'),code=el('code','', 'Đang tải mã nguồn…');pre.append(code);box.append(top,pre);
    let source='';fetch('solutions/'+filename).then(r=>{if(!r.ok)throw Error('missing');return r.text()}).then(s=>{source=s;highlight(code,s);copy.disabled=false}).catch(()=>{code.textContent='Không tải được mã trực tiếp. Dùng nút Tải .cpp để mở file nguồn.'});
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(source);copy.textContent='Đã sao chép';setTimeout(()=>copy.textContent='Sao chép',1800)}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);copy.textContent='Đã chọn code'}});
    return box
  }
  function render(d){
    const article=el('article','lesson '+d.color);article.id=d.id;
    const header=append(el('div','lesson-head'),el('div','lesson-index',d.number),append(el('div'),el('h2','',d.name),el('p','subtitle',d.subtitle)));
    const body=el('div','lesson-body'),chips=el('div','chips');for(const s of d.tags||[])chips.append(el('span','chip',s));body.append(chips,title('1','Bài toán cần làm gì?'),append(el('div','intro'),info('DỮ LIỆU & QUY TẮC',d.input),info('MỤC TIÊU',d.goal)));if(d.spec)body.append(makeSpec(d));body.append(title('2','Quan sát quan trọng'));
    body.append(append(el('div','callout'),el('strong','',d.ideaTitle),paragraph(d.idea)));
    if(d.formula)body.append(formula(d.formula));
    if(d.explain)for(const p of d.explain)body.append(paragraph(p));
    body.append(title('3','Thuật toán từng bước'));
    const steps=el('ol','steps');for(const s of d.steps)steps.append(append(el('li'),el('strong','',s.title),paragraph(s.text)));body.append(steps,title('4','Ví dụ để nhìn thấy thuật toán'),makeDemo(d.demo));
    body.append(title('5','Vì sao thuật toán đúng?'));for(const x of d.proof||[])body.append(proof(x));
    body.append(title('6','Độ phức tạp và các mức giải'));
    const grid=el('div','complexity');for(const m of d.metrics||[]){grid.append(append(el('div','metric'),el('small','',m.label),el('b','',m.value),paragraph(m.note||'')))}body.append(grid);for(const s of d.subtasks||[])body.append(proof(s));
    body.append(title('7','Những lỗi dễ mắc'));const ul=el('ul','pitfalls');for(const t of d.pitfalls||[])ul.append(el('li','',t));body.append(ul,title('8','Mã nguồn C++17'),makeCode(d.file));if(d.reference){const box=el('details');const detail=el('div','detail-body');const link=el('a','paper-download','Tải bản C++ tham khảo ↓');link.href='solutions/reference/'+d.reference.file;link.download=d.reference.file;detail.append(paragraph(d.reference.text),link);box.append(el('summary','','Bản tham khảo ban đầu (giữ nguyên)'),detail);body.append(box)}body.append(title('9','Kiểm thử và giới hạn xác minh'),append(el('div','evidence'),el('b','',d.evidenceTitle||'Kiểm thử độc lập'),paragraph(d.evidence)));
    article.append(header,body);return article
  }
  for(const lesson of (window.LESSONS||[]))root.append(render(lesson));
  const links=[...document.querySelectorAll('[data-nav]')];
  const clearActive=()=>links.forEach(l=>{l.classList.remove('active');l.removeAttribute('aria-current')});
  window.addEventListener('hashchange',()=>{if(!['#task','#string','#lkcandy'].includes(location.hash))clearActive()});
  if('IntersectionObserver' in window){const ob=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){if(!entry.target.classList.contains('lesson')){clearActive();continue}links.forEach(l=>{const on=l.dataset.nav===entry.target.id;l.classList.toggle('active',on);if(on)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})}},{rootMargin:'-15% 0px -65% 0px'});for(const section of document.querySelectorAll('.lesson,#overview,#paper,#method'))ob.observe(section)}
})();
