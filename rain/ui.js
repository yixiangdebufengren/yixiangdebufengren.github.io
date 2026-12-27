import {catalog} from './jackets.js?v=p23a';
// Shared by the standalone fallback and the renderer, even across cache keys.
const $ = id => document.getElementById(id);
const reader = $('reader');
const desk = reader._readingDesk ??= setup();
export function ui(toggle,reset,classic){ return desk.connect(toggle,reset,classic); }

function setup(){
  const page=$('page'), heading=$('heading'), library=$('library'), door=$('door');
  const query=$('query'), filters=$('filters'), items=$('items'), count=$('count');
  const places={town:'雨夜便利店',sea:'汐见站',cafe:'花日和'};
  const titles={posts:'书架',tags:'标签',archives:'归档',music:'深夜电台',help:'使用帮助'};
  const panels=Object.keys(titles), shelves=new Map();
  let toggle,mode,place,posts,pending,request,epoch=0,selected='',active,leaving=false,rows=[];
  const tabs=el('nav','','shelfTabs'), shortcuts=el('div','','bookTools');
  tabs.setAttribute('aria-label','文章浏览');
  for(const k of ['posts','tags','archives']){
    const tab=button(titles[k],()=>{if(k!==mode)open(k);else reader.scrollTop=0});
    tab.dataset.panel=k;tabs.append(tab);
  }
  const resetFilters=button('清除筛选',()=>{query.value=selected=year.value='';if(mode==='archives')months('');filter()});
  const find=el('div','','lookup'), summary=el('div','','summaryLine');
  query.before(tabs,find);find.append(query,button('搜索',()=>{filter();query.blur();first()?.focus()}));
  query.setAttribute('enterkeyhint','search');query.setAttribute('aria-controls','items');
  count.before(summary);summary.append(count,resetFilters);items.before(shortcuts);
  const year=picker('archiveYear','年份'),month=picker('archiveMonth','月份');
  function picker(id,label){const s=el('select');s.id=id;s.setAttribute('aria-label',label);return s}
  function options(node,all,values,unit,current){
    node.replaceChildren(new Option(all,''));
    for(const v of values)node.add(new Option(Number(v)+unit,v));
    node.value=values.includes(current)?current:'';
  }
  const dates=()=>posts.map(p=>p.date).filter(d=>/^\d{4}-(0[1-9]|1[0-2])/.test(d));
  function months(value){
    const list=dates().filter(d=>!year.value||d.startsWith(year.value));
    options(month,'全部月份',[...new Set(list.map(d=>d.slice(5,7)))].sort(),' 月',value);
  }
  function calendar(s){
    options(year,'全部年份',[...new Set(dates().map(d=>d.slice(0,4)))].sort().reverse(),' 年',s.year);
    months(s.month);filters.append(year,month);
    year.onchange=()=>{months('');filter()};month.onchange=filter;
  }
  function snapshot(){
    return {query:query.value,selected,year:year.value,month:month.value,top:reader.scrollTop,tagsTop:filters.scrollTop,
      focus:document.activeElement?.closest('#items a')?.getAttribute('href')};
  }
  function cache(){if(reader.open&&!library.hidden&&!query.disabled)shelves.set(mode,snapshot())}
  function first(){return items.querySelector('a')}
  function filter(){reader.scrollTop=0;render();cache()}
  function el(tag,text='',cls=''){
    const n=document.createElement(tag); n.textContent=text; if(cls)n.className=cls; return n;
  }
  function button(text,fn){const b=el('button',text); b.type='button'; b.onclick=fn; return b;}
  function modified(e){return e.ctrlKey||e.metaKey||e.shiftKey||e.altKey;}
  function store(key,value){try{localStorage.setItem('yxr.read.'+key,value)}catch{}}
  function recall(key){try{return localStorage.getItem('yxr.read.'+key)}catch{return null}}
  function percent(p){return Math.min(1,Math.max(0,Number(recall(p.url))||0));}
  function remember(){
    if(!active)return;
    const range=active.paper.scrollHeight-active.paper.clientHeight;
    if(range>0)store(active.p.url,String(active.paper.scrollTop/range));
  }
  function stop(){
    epoch++; request?.abort(); remember(); active=null;
    page.replaceChildren(); page.hidden=true; reader.classList.remove('reading');
  }
  addEventListener('pagehide',remember);
  const load=catalog;
  function today(){
    const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
    return posts[day%posts.length];
  }
  function last(){const url=recall('last');return posts.find(p=>p.url===url)}
  function tools(){
    shortcuts.replaceChildren();
    if(!posts.length||mode!=='posts')return;
    shortcuts.append(button('今日一篇',()=>readBook(today(),'daily')));
    const p=last();
    if(p){const resume=button('续读 · '+p.title,()=>readBook(p,'resume'));resume.title=p.title;shortcuts.append(resume)}
  }
  function tags(){
    const all=[...new Set(posts.flatMap(p=>p.tags))];
    if(!all.includes(selected))selected='';
    for(const tag of ['',...all]){
      const b=button('',()=>{selected=selected===tag?'':tag;filter()}); b.dataset.tag=tag;filters.append(b);
    }
  }
  const fold=t=>t.normalize('NFKC').toLowerCase();
  function render(){
    if(!posts||library.hidden)return;
    lastQuery=query.value;
    const terms=fold(query.value.trim()).split(/\s+/).filter(Boolean);
    const archive=mode==='archives';
    const matches=posts.filter(p=>{
      if(archive&&((year.value&&p.date.slice(0,4)!==year.value)||(month.value&&p.date.slice(5,7)!==month.value)))return false;
      const hay=fold([p.title,p.date,...p.tags].join(' '));return terms.every(t=>hay.includes(t));
    });
    if(mode==='tags'){
      const amounts=new Map([['',matches.length]]);
      for(const p of matches)for(const tag of p.tags)amounts.set(tag,(amounts.get(tag)||0)+1);
      for(const chip of filters.children){
        const tag=chip.dataset.tag,n=amounts.get(tag)||0;
        chip.textContent=`${tag||'全部'} ${n}`;chip.disabled=!!tag&&!n&&selected!==tag;
        chip.setAttribute('aria-pressed',String(selected===tag));
      }
    }
    rows=matches.filter(p=>!selected||p.tags.includes(selected));
    if(archive)rows.sort((a,b)=>b.date.localeCompare(a.date));
    resetFilters.hidden=!(selected||terms.length||archive&&(year.value||month.value));
    shortcuts.hidden=!resetFilters.hidden||!shortcuts.childElementCount;
    count.textContent=rows.length?`${selected?selected+' · ':''}${rows.length} 篇`:posts.length?'没有匹配的文章':'暂无公开文章';
    const list=document.createDocumentFragment();items.classList.toggle('timeline',archive);
    const rack=mode==='posts'&&place==='town';items.classList.toggle('bookRack',rack);
    let group;
    for(const p of rows){
      const a=el('a');a.href=p.url;
      if(rack){a.style.setProperty('--binding',['#21655f','#8d473c','#35527b','#79536c','#806135','#315846'][p.i%6]);a.setAttribute('aria-label','阅读：'+p.title)}
      a.onclick=e=>{if(!modified(e)){e.preventDefault();readBook(p)}};
      const title=el('span',p.title,'entryTitle');
      if(archive){
        const m=p.date.slice(0,7);
        if(group!==m){group=m;list.append(el('h3',m?`${m.slice(0,4)} 年 ${Number(m.slice(5))} 月`:'日期未知'))}
        a.append(el('time',p.date?p.date.slice(8,10)+' 日':'—'),title);
      }else{
        const details=el('span','','entryInfo');details.append(el('time',p.date));
        if(p.tags.length)details.append(el('small',p.tags.join('　')));
        const progress=Math.round(percent(p)*100);
        if(progress)details.append(el('small',progress+'%','bookmark'));
        a.append(el('span',String(p.i+1).padStart(2,'0'),'folio'),title,details);
      }
      list.append(a);
    }
    items.replaceChildren(list);
  }
  async function radio(id){
    const audio=$('radio').querySelector('audio'); if(audio.src)return;
    try{
      const res=await fetch('../music/music.json');
      const tracks=(await res.json()).filter(t=>typeof t?.url==='string'&&t.url.startsWith('/music/')&&new URL(t.url,location.href).origin===location.origin);
      if(id!==epoch)return;
      function choose(i){audio.src=tracks[i].url;$('track').textContent=tracks[i].title; audio.onended=()=>{choose((i+1)%tracks.length);audio.play().catch(()=>{})}}
      choose(0);
    }catch{if(id===epoch)$('track').textContent='暂无本地歌曲'}
  }
  // A session adds one panel and at most one book; switching replaces the book.
  function change(state,replace=false){history[replace?'replaceState':'pushState'](state,'')}
  function open(key){
    if(leaving||typeof key!=='string')return;
    if(key==='about'){window.open(document.querySelector('[data-key=about]').href,'_blank','noopener');return}
    const direct=key==='daily'||key==='resume'||/^book:\d+$/.test(key);
    if(!direct&&!panels.includes(key))return;
    const old=history.state||{}, panel=direct?'posts':key;
    if(direct&&old.book&&posts&&reader.open){
      const p=key==='daily'?today():key==='resume'?last():posts.find(p=>p.i===Number(key.slice(5)));
      if(p)return readBook(p,key);
    }
    cache();
    const state={...old,panel,book:null,source:'',shelf:direct?null:shelves.get(panel),deskDepth:old.panel?(old.deskDepth||1):1};
    change(state,!!old.panel);
    return show(state,direct?key:'');
  }
  async function show(state,direct=''){
    stop(); const id=epoch;
    const scene=new URLSearchParams(location.search).get('place');
    place=reader.dataset.place=['sea','cafe'].includes(scene)?scene:'town';
    mode=reader.dataset.panel=state.panel;
    const shelf=state.shelf||{};
    heading.textContent=['music','help'].includes(mode)?titles[mode]:'文章目录';
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.panel===mode));
    resetFilters.hidden=shortcuts.hidden=true;
    $('guide').hidden=mode!=='help';$('radio').hidden=mode!=='music';library.hidden=['music','help'].includes(mode);
    filters.replaceChildren();items.replaceChildren();shortcuts.replaceChildren();
    query.value=shelf.query||''; selected=mode==='tags'?shelf.selected||'':'';
    if(!reader.open)reader.showModal();reader.scrollTop=0;
    if(mode==='help')return;
    if(mode==='music')return radio(id);
    count.textContent='正在读取文章…';query.disabled=true;
    try{posts=await (pending??=load().catch(err=>{pending=null;throw err}))}
    catch{
      if(id!==epoch)return;
      count.textContent='文章列表暂时无法载入。';const a=el('a','前往经典归档 →');a.href='../archives/';
      items.append(button('重试',()=>show(state,direct)),a);return;
    }
    if(id!==epoch||!reader.open||leaving)return;
    query.disabled=false;
    if(mode==='tags')tags();else if(mode==='archives')calendar(shelf);
    tools();render();reader.scrollTop=shelf.top||0;filters.scrollTop=shelf.tagsTop||0;
    if(!state.book&&!direct){
      const target=[...items.querySelectorAll('a')].find(a=>a.getAttribute('href')===shelf.focus);
      (target||tabs.querySelector('[aria-pressed=true]')).focus({preventScroll:true});
    }
    const p=direct==='daily'?today():direct==='resume'?last():direct?posts.find(p=>p.i===Number(direct.slice(5))):posts.find(p=>p.url===state.book);
    if(p)return readBook(p,direct||state.source,!!state.book);
    if(direct==='resume')count.textContent='还没有书签，从这里挑一本吧。';
    else if(state.book||direct)count.textContent='这本书暂不在架上，请另选一本。';
  }
  function sync(){
    cache();leaving=false;
    const state=history.state||{};
    if(panels.includes(state.panel))return show(state);
    stop();if(reader.open)reader.close();
    if((door.dataset.inside==='true')!==!!state.inside)toggle?.(true);
  }
  function back(close=false){
    if(leaving||!reader.open)return;
    const s=history.state||{};
    if(!s.deskDepth){change({...s,panel:null,book:null},true);sync();return}
    cache();leaving=true;stop();history.go(close?-s.deskDepth:-1);
  }
  // Fresh HTML nodes only. Parse in a template so discarded resources stay inert.
  const allowed=new Set('p div section article span h1 h2 h3 h4 h5 h6 a img figure figcaption blockquote pre code kbd ol ul li dl dt dd hr br em i b u strong del s small sub sup mark table caption thead tbody tfoot tr td th details summary ruby rt'.split(' '));
  function clean(html,base){
    const t=el('template');t.innerHTML=html;
    const src=t.content.querySelector('#article-container');
    if(!src||src.querySelector('#hexo-blog-encrypt,.hbe-input,#hbePass,input[type=password],[data-hbe]'))throw Error();
    src.querySelectorAll('script,style,iframe,form,object,embed,link,meta,base,svg,math,noscript,template,.gutter,.highlight-tools').forEach(n=>n.remove());
    function copy(node,parent){
      if(node.nodeType===3){parent.append(node.data);return}
      if(node.nodeType!==1)return;
      const tag=node.localName;
      const n=allowed.has(tag)?el(tag):parent;
      if(n!==parent){
        parent.append(n);
        if(tag==='img'||tag==='a'){
          const img=tag==='img',key=img?'src':'href',value=(img&&node.dataset.src)||node.getAttribute(key);
          if(img)n.alt=node.getAttribute('alt')||'';
          try{const u=new URL(value,base);if(value&&['https:','http:'].includes(u.protocol)){
            n[key]=u.href;if(!img){n.target='_blank';n.rel='noopener noreferrer'}else n.referrerPolicy='no-referrer';
          }}catch{}
        }
      }
      for(const child of node.childNodes)copy(child,n);
    }
    const article=el('article');copy(src,article);
    if(!article.textContent.trim()&&!article.querySelector('img'))throw Error();return article;
  }
  async function readBook(p,source='',restore=false){
    if(leaving||!reader.open)return;
    const s=history.state||{};
    if(!restore){
      const shelf=s.book?s.shelf:{...snapshot(),focus:source?'':p.url};
      if(!s.book)shelves.set(mode,shelf);
      if(!s.book)change({...s,shelf},true);
      change({...s,shelf,book:p.url,source,deskDepth:(s.deskDepth||1)+(s.book?0:1)},!!s.book);
    }
    stop(); const id=epoch;
    library.hidden=true;reader.classList.add('reading');page.hidden=false;reader.scrollTop=0;
    const b=button('← 返回'+titles[mode],()=>back());b.id='shelfBack';heading.replaceChildren(b);
    const sequence=rows.includes(p)?rows:posts;
    const i=sequence.indexOf(p),paper=el('div','','leaf'),nav=el('nav','','turner'),meter=el('span','—');paper.tabIndex=0;
    const stamp=el('small',[places[place],source==='daily'?'今日一篇':'',...p.tags].filter(Boolean).join(' · '));
    const full=el('a','查看原文');full.href=p.url;
    const status=el('p','正在载入正文…');status.role='status';
    paper.append(stamp,el('h1',p.title),el('time',p.date),full,status);
    function turn(step){
      const next=sequence[i+step],btn=button(step<0?'‹ 上一篇':'下一篇 ›',()=>readBook(next));
      btn.disabled=!next;if(next)btn.title=next.title;return btn;
    }
    const prev=turn(-1),next=turn(1);
    nav.append(prev,meter,next);page.replaceChildren(paper,nav);paper.focus({preventScroll:true});
    paper.onkeydown=e=>{
      if(e.target!==paper||modified(e)||e.repeat)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?prev:next).click()}
    };
    const controller=request=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
    try{
      const res=await fetch(p.url,{signal:controller.signal,redirect:'error'});if(!res.ok)throw Error();
      const html=await res.text();if(id!==epoch)return;
      const article=clean(html,res.url||full.href);if(article.textContent.includes('[SongList] 未读取到歌曲数据'))article.textContent='这篇合辑需要在原文播放器里查看。';status.replaceWith(article);
      const ratio=percent(p);store('last',p.url);
      const progress=()=>{const max=paper.scrollHeight-paper.clientHeight;meter.textContent=`${i+1} / ${sequence.length}　${max>0?Math.round(100*paper.scrollTop/max):100}%`};
      let restoring=ratio>0;
      function position(){if(id!==epoch)return;if(restoring)paper.scrollTop=ratio*(paper.scrollHeight-paper.clientHeight);progress()}
      for(const event of ['wheel','touchstart','pointerdown','keydown'])paper.addEventListener(event,()=>{restoring=false},{once:true});
      for(const img of article.querySelectorAll('img')){img.onload=img.onerror=position}
      position();active={p,paper};paper.onscroll=()=>{if(id===epoch){progress();if(!restoring)remember()}};
    }catch{
      if(id!==epoch)return;
      status.textContent='本页无法展示，请打开原文查看。';status.append(button('重试',()=>readBook(p,source,true)));
    }finally{clearTimeout(timer)}
  }
  // Keep the result nodes stable on duplicate IME commits (including blur on tap).
  let composing=false,lastQuery;
  function input(){if(lastQuery!==query.value)filter()}
  query.oncompositionstart=()=>{composing=true};
  query.oncompositionend=()=>{composing=false;input()};
  query.oninput=input;
  query.onkeydown=e=>{
    if(composing||e.isComposing||e.keyCode===229||modified(e))return;
    if(e.key==='Escape'&&query.value){e.preventDefault();query.value='';filter()}
    if(e.key==='Enter'||e.key==='ArrowDown'){
      e.preventDefault();const link=first();
      if(e.key==='Enter'&&rows.length===1)link?.click();else if(link)link.focus();else query.blur();
    }
  };
  items.onkeydown=e=>{
    if(modified(e)||!['ArrowDown','ArrowUp'].includes(e.key))return;
    const links=[...items.querySelectorAll('a')],i=links.indexOf(e.target);
    if(i<0)return;e.preventDefault();
    (e.key==='ArrowUp'?links[i-1]||query:links[i+1])?.focus();
  };
  reader.addEventListener('keydown',e=>{
    if(!library.hidden&&e.key==='/'&&!modified(e)&&e.target!==query&&!e.isComposing){e.preventDefault();query.focus()}
  });
  // The visual viewport shrinks independently of dvh when a phone keyboard opens.
  function fit(){const v=window.visualViewport;if(v){reader.style.setProperty('--usable',v.height+'px');reader.style.top=v.offsetTop+'px'}}
  window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);fit();
  $('close').onclick=()=>back(true); reader.onclick=e=>{if(e.target===reader)back(true)};
  reader.oncancel=e=>{e.preventDefault();back()}; $('help').onclick=()=>open('help');
  for(const link of document.querySelectorAll('[data-key]')){
    if(link.dataset.key==='about'){link.target='_blank';link.rel='noopener';continue}
    if(panels.includes(link.dataset.key))link.onclick=e=>{if(!modified(e)){e.preventDefault();open(link.dataset.key)}};
  }
  addEventListener('popstate',sync);
  const api={open,restore(){if(history.state?.panel&&!reader.open)sync()},
    ready(){document.body.dataset.scene='ready';door.disabled=$('reset').disabled=false},
    fail(){document.body.dataset.scene='failed';door.disabled=$('reset').disabled=true},
    inside(value){door.dataset.inside=String(!!value);door.querySelector('span').textContent=value?'回到街角':'走进店里'}
  };
  api.restore();
  return {connect(fn,reset,classic){
    toggle=fn;door.onclick=()=>toggle();$('reset').onclick=()=>reset();
    $('classic').onclick=e=>{if(classic&&!modified(e)){e.preventDefault();classic()}};
    return api;
  }};
}
