// Independent of the renderer: the reading interface also works if main.js fails.
const byId = id => document.getElementById(id);
const reader = byId('reader'), query = byId('query'), filters = byId('filters');
const items = byId('items'), count = byId('count'), door = byId('door');
const titles = {music:'深夜电台',posts:'挑一本书', tags:'标签', archives:'归档', help:'使用帮助'};
let mode, posts, pending, selected = '';

function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

async function load() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('./posts.json', {signal:controller.signal});
    if (!response.ok) throw Error('posts');
    const data = await response.json();
    return data.filter(p => p && typeof p.url === 'string' && /^\/(?![\\/])/.test(p.url))
      .map(({title,url,date,tags}) => ({title:String(title || '无题'),url,date:String(date || ''),tags:Array.isArray(tags) ? [...new Set(tags.map(t => String(t || '').trim()).filter(Boolean))] : []}))
      .sort((a,b) => b.date.localeCompare(a.date));
  } finally { clearTimeout(timer); }
}

function render() {
  if (!posts) return;
  const q = query.value.trim().toLowerCase();
  const matches = posts.filter(p => [p.title,p.date,...p.tags].join(' ').toLowerCase().includes(q));
  const rows = selected ? matches.filter(p => p.tags.includes(selected)) : matches;
  if (mode === 'tags') {
    const totals = tagCounts(matches);
    for (const chip of filters.children) {
      const tag = chip.dataset.tag;
      const n = tag ? totals.get(tag) || 0 : matches.length;
      chip.textContent = `${tag || '全部'} · ${n}`;
      chip.disabled = !!tag && !n && tag !== selected;
      chip.setAttribute('aria-pressed',String(tag === selected));
    }
  }
  count.textContent = rows.length ? `共 ${rows.length} 篇` : posts.length ? '没有匹配的文章，试试其他关键词或标签。' : '暂无文章';
  const list = document.createDocumentFragment();
  const archive = mode === 'archives';
  items.classList.toggle('timeline',archive);
  let month;
  for (const p of rows) {
    const link = document.createElement('a');
    link.href = p.url;
    if (archive) {
      const key = p.date.slice(0,7);
      if (month !== key) {
        month = key;
        list.append(el('h3',month ? `${month.slice(0,4)} 年 ${month.slice(5)} 月` : '日期未知'));
      }
      const day = el('time',p.date ? p.date.slice(8)+' 日' : '—');
      if (p.date) day.dateTime = p.date;
      link.append(day,el('span',p.title));
    } else {
      link.className='volume';link.style.setProperty('--cover',['#21655f','#8d473c','#35527b','#79536c','#806135'][posts.indexOf(p)%5]);
      link.append(el('small','VOL. '+String(posts.indexOf(p)+1).padStart(2,'0')),el('span',p.title),el('time',p.date));
    }
    link.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();readBook(p)};
    list.append(link);
  }
  items.replaceChildren(list);
}

function tagCounts(rows) {
  const counts = new Map();
  for (const p of rows) for (const tag of p.tags) counts.set(tag,(counts.get(tag) || 0)+1);
  return counts;
}

function buildTags() {
  const sorted = [...tagCounts(posts)].sort((a,b) => b[1]-a[1]);
  for (const tag of ['', ...sorted.map(([name]) => name)]) {
    const button = el('button','');
    button.dataset.tag = tag;
    button.onclick = () => {
      selected = tag === selected ? '' : tag;
      render();
    };
    filters.append(button);
  }
}

let generation = 0;
async function open(key,restore=false) {
  if(key==='daily'){
    await open('posts');if(reader.open&&mode==='posts'&&posts?.length){const d=new Date();const index=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%posts.length;readBook(posts[index])}return
  }
  if(key.startsWith('book:')){await open('posts');if(reader.open&&mode==='posts'&&posts?.[+key.slice(5)])readBook(posts[+key.slice(5)]);return}
  if (key === 'about') {
    window.open(document.querySelector('[data-key=about]').href,'_blank','noopener');
    return;
  }
  if (!Object.hasOwn(titles,key)) return;
  if(!restore)push({panel:key});
  const id = ++generation;
  mode = key;
  byId('heading').textContent = titles[key];
  byId('guide').hidden = key !== 'help';
  byId('radio').hidden=key!=='music';byId('library').hidden = key === 'help'||key==='music';
  filters.replaceChildren();
  items.replaceChildren();
  query.value = selected = '';
  if (!reader.open) reader.showModal();
  reader.scrollTop = 0;
  if (key === 'help') return;
  if(key==='music'){
    const audio=byId('radio').querySelector('audio');if(audio.src)return;
    try{const tracks=await (await fetch('../music/music.json')).json();const choose=i=>{const song=tracks[i]; if(!song.url.startsWith('/music/'))throw Error();audio.src=song.url;byId('track').textContent=song.title;audio.onended=()=>{choose((i+1)%tracks.length);audio.play().catch(()=>{})}};choose(0)}catch{byId('track').textContent='暂无本地歌曲'}return;
  }
  count.textContent = '正在读取文章…';
  try {
    posts = await (pending ??= load());
  } catch {
    pending = null;
    if (id !== generation) return;
    count.textContent = '文章列表暂时无法载入。';
    const retry = el('button','重试');
    retry.onclick = () => open(key,true);
    const archive = el('a','前往经典归档 →');
    archive.href = '../archives/';
    items.append(retry, archive);
    return;
  }
  if (id !== generation) return;
  if (key === 'tags') buildTags();
  render();
}

query.oninput = render;
byId('close').onclick = leave;
reader.onclick = event => { if (event.target === reader) leave(); };
byId('help').onclick = () => open('help');
for (const link of document.querySelectorAll('[data-key]')) {
  if (Object.hasOwn(titles,link.dataset.key)) link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(link.dataset.key);
  };
}

const page=byId('page'),heading=byId('heading'),library=byId('library');
let saved=0,request;
function push(obj){history.pushState({...history.state,...obj},'')}
function leave(){history.go(history.state?.book?-2:-1)}
document.querySelector('[data-key=about]').target='_blank';
reader.oncancel=e=>{e.preventDefault();history.back()};
function putBack(){request?.abort();page.replaceChildren();page.hidden=true;reader.classList.remove('reading');heading.textContent=titles[mode];library.hidden=['help','music'].includes(mode);reader.scrollTop=saved}
async function sync(toggle){
 const state=history.state||{};
 if(!state.panel){if(reader.open){putBack();reader.close();generation++}if((door.dataset.inside==='true')!==!!state.inside)toggle(true);return}
 if(!reader.open)await open(state.panel,true);
 if(state.book){const p=posts?.find(p=>p.url===state.book);if(p)readBook(p,true)}else if(!page.hidden)putBack()
}
async function readBook(p,restore=false){
 if(!restore)push({book:p.url});saved=reader.scrollTop;library.hidden=true;reader.classList.add('reading');page.hidden=false;reader.scrollTop=0;
 const back=el('button','← 返回'+({archives:'归档',tags:'标签'}[mode] || '书架'));back.id='shelfBack';back.onclick=()=>history.back();heading.replaceChildren(back);
 const status=el('p','正在翻开…'),full=el('a','在新窗口读原文 ↗');full.href=p.url;full.target='_blank';full.rel='noopener';page.replaceChildren(el('h1',p.title),full,status);
 request?.abort();request=new AbortController();const {signal}=request;
 try{const res=await fetch(p.url,{signal});if(!res.ok)throw Error();const doc=new DOMParser().parseFromString(await res.text(),'text/html');const article=doc.querySelector('#article-container');if(!article||signal.aborted)throw Error();
 article.querySelectorAll('script,style,iframe,form,object,embed,link,meta,base,svg').forEach(n=>n.remove());
 for(const n of article.querySelectorAll('*')){const src=n.dataset.src||n.getAttribute('src'),href=n.getAttribute('href');for(const a of [...n.attributes])if(!['alt','title','colspan','rowspan','controls'].includes(a.name))n.removeAttribute(a.name);
 for(const [key,val] of [['href',href],['src',src]])if(val){try{const url=new URL(val,res.url);if(['https:','http:'].includes(url.protocol)){n.setAttribute(key,url.href);if(key==='href'){n.target='_blank';n.rel='noopener'}}}catch{}}}
 const frame=el('iframe','');frame.title=p.title;frame.setAttribute('sandbox','allow-popups allow-popups-to-escape-sandbox');frame.srcdoc=`<!doctype html><meta charset=utf-8><style>body{margin:0 4%;font:17px/1.95 serif;color:#342c25;overflow-wrap:anywhere;padding-bottom:60px}img,video{max-width:100%;height:auto}pre,table{display:block;overflow:auto;background:#e9e1cf;padding:12px}figure{margin:0}a{color:#17655f}blockquote{border-left:3px solid #b49565;margin:0;padding-left:14px}h2{font-size:21px}</style>${article.outerHTML}`;status.replaceWith(frame)
 }catch{if(!signal.aborted)status.textContent='本页无法展示，请用上面的原文链接。'}
}

export function ui(toggle, reset, classic) {
  const resetBtn = byId('reset');
  door.onclick = () => toggle();
  addEventListener('popstate',()=>sync(toggle));
  resetBtn.onclick = () => reset();
  byId('classic').onclick = event => {
    if (!classic || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    classic();
  };
  return {
    open,
    restore(){if(history.state?.panel)sync(toggle)},
    ready() {
      document.body.dataset.scene = 'ready';
      door.disabled = resetBtn.disabled = false;
    },
    fail() {
      document.body.dataset.scene = 'failed';
      door.disabled = resetBtn.disabled = true;
    },
    inside(value) {
      door.dataset.inside = String(!!value);
      door.querySelector('span').textContent = value ? '回到街角' : '走进店里';
    }
  };
}
