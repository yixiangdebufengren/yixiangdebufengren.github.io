const prefix = 'rain:hill:film:v1:';
const css = `
.hill-film,.hill-film *{box-sizing:border-box}
.hill-film{width:min(94vw,510px);max-width:none;max-height:92vh;max-height:92dvh;margin:auto;padding:0 16px 16px;overflow:auto;overscroll-behavior:contain;border:1px solid #e3cfac52;border-radius:21px;color:#ffe9c3;background:radial-gradient(ellipse at top,#2a4253,#101e30);box-shadow:0 18px 70px #02091699;font:14px/1.55 system-ui,sans-serif;text-align:center;color-scheme:dark}
.hill-film::backdrop{background:#030c1ac7;backdrop-filter:blur(5px)}
.hill-film :is(header,footer,small){display:flex;align-items:center;justify-content:space-between;gap:8px}
.hill-film header{position:sticky;top:0;z-index:1;background:#23394b;padding:7px 14px;margin:0 -16px 14px;letter-spacing:.12em}
.hill-film button{background:#0e203480;color:inherit;border:1px solid #ffedc850;min-height:44px;min-width:44px;padding:6px 14px;border-radius:25px;font:inherit;cursor:pointer;touch-action:manipulation}
.hill-film button:disabled{opacity:.4;cursor:default}
.hill-film button:enabled:active{transform:translateY(1px)}
.hill-film .save{background:#ffdca1;color:#462719;flex:1;font-weight:600}
.hill-film figure{padding:12px 12px 10px;margin:6px auto 17px;background:linear-gradient(118deg,#fffdf4,#ede4d1);border-radius:3px;box-shadow:0 9px 15px #0005;color:#343e46;width:fit-content;max-width:100%}
.hill-film img{display:block;width:auto;min-width:min(58vw,240px);max-width:100%;height:auto;max-height:46vh;max-height:46dvh;object-fit:contain;margin:auto;background:#15202b}
.hill-film small{margin-top:9px;font:11px/1.6 monospace;letter-spacing:.04em;color:#885236}
.hill-film small:after{content:'';width:33px;height:8px;background:linear-gradient(90deg,#b44339 33%,#db9c4d 33% 66%,#517581 66%)}
.hill-film textarea,.hill-film figcaption{display:block;width:100%;background:transparent;border:0;border-bottom:1px dashed #8b6c505e;color:#253746;font:16px/1.5 KaiTi,serif;padding:6px;text-align:left;resize:none;white-space:pre-wrap;overflow-wrap:anywhere;color-scheme:light}
.hill-film figcaption:empty{display:none}
.hill-film [role=status]{font-size:13px;color:#d5e5eb;margin:12px 0 0}
@media(prefers-reduced-motion:no-preference){.hill-film .fresh img{animation:hill-develop .85s ease-out}}
@keyframes hill-develop{from{opacity:.16;filter:sepia(1) brightness(2)}}`;

export function film(canvas, render) {
  const dialog = document.createElement('dialog');
  dialog.className = 'hill-film';
  dialog.setAttribute('aria-label','花日和胶片相机');
  dialog.innerHTML = `<style>${css}</style><header><strong></strong><button type="button" aria-label="关闭" autofocus>×</button></header><div></div><footer></footer><p role="status"></p>`;
  document.body.append(dialog);
  const find = s => dialog.querySelector(s);
  const stage = find('div'), controls = find('footer'), status = find('p');
  find('button').onclick = () => dialog.close();
  dialog.onclose = () => { if (!dialog.open) { stage.replaceChildren(); controls.replaceChildren(); } };
  function page(title, message) {
    find('strong').textContent = title;
    status.textContent = message;
    stage.replaceChildren(); controls.replaceChildren();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function button(label, action, primary=false) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.disabled = !action;
    b.onclick = action;
    if (primary) b.className = 'save';
    controls.append(b);
  }
  function print(photo, draft=false) {
    if (!/^data:image\/(jpeg|png);base64,/.test(photo.src)) throw Error('Invalid film');
    const card = document.createElement('figure');
    const image = new Image();
    image.alt = '花日和 · 此刻的景色';
    image.onerror = () => { if(card.isConnected) status.textContent = '这张底片无法显示。'; };
    image.src = photo.src;
    const stamp = document.createElement('small');
    stamp.textContent = '花日和  /  ' + photo.time;
    const caption = document.createElement(draft ? 'textarea' : 'figcaption');
    if (draft) {
      card.className = 'fresh';
      caption.rows = 2; caption.maxLength = 100;
      caption.placeholder = '把这一刻的风和光，写成一句留白…';
      caption.setAttribute('aria-label','照片留言，最多 100 字');
      caption.spellcheck = false; caption.autocomplete = 'off';
    } else caption.textContent = photo.note;
    card.append(image,stamp,caption); stage.append(card);
    return caption;
  }
  function shoot() {
    try {
      // Copy synchronously, before WebGL discards the drawing buffer.
      render();
      const {width,height} = canvas;
      if (!width || !height) throw Error('No frame');
      const frame = document.createElement('canvas');
      const scale = Math.min(1,1440/Math.max(width,height));
      frame.width = Math.round(scale*width); frame.height = Math.round(scale*height);
      frame.getContext('2d').drawImage(canvas,0,0,frame.width,frame.height);
      const now = new Date();
      const time = [now.getFullYear(),now.getMonth()+1,now.getDate(),now.getHours(),now.getMinutes()]
        .map(n => String(n).padStart(2,'0')).join('.').replace(/\.(\d\d)\.(\d\d)$/, ' $1:$2');
      const photo = {time,src:frame.toDataURL('image/jpeg',.88)};
      page('花日和  /  即时胶片','仅保存在此浏览器，清除站点数据后会丢失。');
      const input = print(photo,true);
      button('重拍',shoot);
      button('收进相册',()=>{
        try {
          photo.note = input.value.trim();
          localStorage.setItem(prefix+Date.now()+':'+Math.random(),JSON.stringify(photo));
        } catch {
          status.textContent = '未保存。请检查浏览器存储权限和剩余空间后重试。';
          return;
        }
        browse(true);
      },true);
    } catch {
      page('花日和  /  胶片','没能拍下画面，请等景色加载完成后重试。');
      button('重新拍摄',shoot,true);
    }
  }
  function browse(saved) {
    let keys;
    try { keys = Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().reverse(); }
    catch { page('花日和  /  相册','无法打开本地相册，请检查浏览器存储权限。'); return; }
    if (!keys.length) {
      page('花日和  /  相册','相册还空着。回到花日和，趁光线刚好，按一次快门吧。');
      button('返回取景',()=>dialog.close(),true); return;
    }
    function show(i, notice='') {
      page('花日和  /  相册',notice || '照片仅保存在此浏览器。');
      try { print(JSON.parse(localStorage.getItem(keys[i]))); }
      catch { status.textContent = '无法读取这张底片。'; }
      button('上一张',i ? ()=>show(i-1) : null);
      controls.append(`${i+1} / ${keys.length}`);
      button('下一张',i+1<keys.length ? ()=>show(i+1) : null);
    }
    show(0,saved ? '已收进本地相册。' : '');
  }
  return {shoot, album:()=>browse(false)};
}
