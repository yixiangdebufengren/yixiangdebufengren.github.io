const sky = [
 ['snow','飘雪','M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4'],
 ['rain','落雨','M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 0 1 2 7M9 13l-2 5m7-5-3 8m7-5-2 5'],
 ['clear','晴朗','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'],
 ['fog','薄雾','M5 9a3 3 0 0 1 3-3 5 5 0 0 1 9 1q3 0 3 2M2 12h14m3 0h3M5 16h16M3 20h5m3 0h6'],
 ['storm','雷暴','M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9M13 9l-5 7h4l-1 6 6-9h-5z'],
 ['blizzard','暴雪','M3 7h9a3 3 0 1 0-3-3M2 11h17a2 2 0 1 0-2-2M4 15h4a3 3 0 1 1-3 3M17 14v8m-3.5-6 7 4m-7 0 7-4']
];
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const presets=[[0,'午夜'],[6,'清晨'],[12,'正午'],[18,'日落'],[21,'夜晚']];
const css = `
body div#dial{--sheet:#f8edcf;--seal:#9b321e;--edge:calc(9px + env(safe-area-inset-right));--room:calc(100vw - var(--edge) - 62px - env(safe-area-inset-left));position:fixed;right:var(--edge);top:calc(102px + env(safe-area-inset-top));z-index:12;pointer-events:auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;color:#192f29;color-scheme:light;font:700 13px/1.2 var(--print,serif);font-variant-numeric:tabular-nums}
#dial button{cursor:pointer;background:none;color:inherit;border:0;padding:0;font:inherit;border-radius:0;-webkit-tap-highlight-color:transparent}
#dial button svg{display:block;width:21px;height:21px;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none;pointer-events:none}
body div#dial #dial-toggle,body div#dial #dial-panel{border:1px solid #273a32;border-radius:2px;background:var(--sheet);box-shadow:0 3px 7px #17150955,inset 0 0 0 3px var(--sheet),inset 0 0 0 4px #837b61;color:inherit}
body div#dial #dial-toggle{display:grid;place-items:center;align-content:center;gap:3px;width:46px;height:56px;touch-action:none;font:700 11px/1 monospace}
body div#dial #dial-toggle svg{color:var(--seal)}body div#dial #dial-toggle[aria-expanded=true]{border-color:var(--seal);background:#eed6ac}
body div#dial #dial-panel{position:fixed;right:calc(var(--edge) + 54px);top:50%;transform:translateY(-50%);width:min(286px,var(--room));padding:12px;max-height:96vh;max-height:calc(100dvh - 16px - 2 * max(env(safe-area-inset-top),env(safe-area-inset-bottom)));overflow:auto;overscroll-behavior:contain;scrollbar-width:none}
#dial-panel:not([hidden]){display:grid;gap:8px;align-items:center}
#dial .dial-wheel{position:relative;aspect-ratio:1;margin:auto;width:min(100%,214px);border:3px double #4e5945;border-radius:50%;background:repeating-conic-gradient(from -30deg,#82795e 0 .55deg,transparent .55deg 60deg);touch-action:none}
#dial [data-mode]{position:absolute;transform:translate(-50%,-50%);width:28%;aspect-ratio:1;display:grid;place-content:center;justify-items:center;gap:2px;border-radius:50%}
#dial [aria-pressed=true],#dial [data-mode].aim{background:#efd4ac;color:#842411;box-shadow:inset 0 0 0 2px var(--seal)}
#dial [data-mode].aim{outline:2px dashed var(--seal);outline-offset:2px}
#dial :focus-visible{outline:2px solid #143f39;outline-offset:1px}
@media(hover:hover){#dial button:hover{color:var(--seal);text-decoration:underline}}
#dial .dial-core{position:absolute;inset:34%;display:grid;place-content:center;text-align:center;gap:2px;background:var(--sheet);border:3px double currentColor;border-radius:50%;pointer-events:none}
#dial .dial-core b{font-size:11px}#dial .dial-core span{color:var(--seal);font-size:16px}
#dial .dial-time{min-width:0;text-align:center}
#dial .dial-head{display:flex;align-items:center;justify-content:space-between;border-block:3px double currentColor;padding:4px 0;letter-spacing:.1em}
#dial .dial-head span{color:var(--seal);border:1px solid;padding:2px;font-size:11px;transform:rotate(-3deg)}
#dial .dial-clock{display:block;font:bold 42px/1.1 monospace;letter-spacing:.03em;margin-top:4px}
#dial .dial-track{position:relative;margin:0 0 4px}
#dial .dial-orbit{display:block;width:100%;stroke:currentColor;fill:none}
#dial [data-light=sun] .moon,#dial [data-light=moon] .sun{display:none}
#dial input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0;cursor:ew-resize;touch-action:none}
#dial .dial-track:focus-within{outline:2px solid var(--seal)}
#dial .dial-marks{display:flex;border-block:1px solid}
#dial [data-hour]{flex:1;min-height:44px}#dial [data-hour]+button{border-left:1px dotted #837b61}
#dial [data-hour] small{display:block;font:700 11px/1.3 monospace;margin-top:2px}
@media(max-height:510px) and (min-width:470px){body div#dial{top:calc(78px + env(safe-area-inset-top))}body div#dial #dial-panel{width:min(504px,var(--room));grid-template-columns:44% minmax(0,1fr)}#dial [data-mode]{font-size:12px}#dial .dial-core span{font-size:14px}#dial .dial-core b{font-size:10px}}
@media(max-width:314px),(max-height:510px) and (max-width:530px){#dial [data-hour]{font-size:12px}#dial button svg{width:17px;height:17px}}
`;

// The three quadratic segments share a horizon at 06:00 and 18:00.
const orbit=`<svg class="dial-orbit" viewBox="0 0 264 80" aria-hidden="true">
 <path d="M12 12 Q42 12 72 46 M192 46 Q222 12 252 12" stroke-dasharray="3 3"/>
 <path d="M72 46 Q132 -22 192 46" stroke="#9b321e" stroke-width="1.8"/>
 <path d="M12 54H252${Array.from({length:25},(_,i)=>`M${12+i*10} 54v${i%6?4:8}`).join('')}"/>
 <g text-anchor="middle" stroke="none" fill="currentColor" font-family="monospace" font-size="13">${[0,6,12,18,24].map(h=>`<text x="${12+h*10}" y="76">${String(h).padStart(2,'0')}</text>`).join('')}</g>
 <path class="dial-needle" stroke="#9b321e" stroke-width="2"/>
 <g class="dial-light"><circle r="10" fill="var(--sheet)" stroke="none"/>
 <circle class="sun" r="8" fill="#c44522" stroke="#922917"/>
 <path class="moon" fill="currentColor" d="M3 -8A8.5 8.5 0 1 0 8 4A8 8 0 0 1 3 -8Z"/></g></svg>`;

export function dial(root,mode,hour,change){
 if(!sky.some(([id])=>id===mode)) mode='rain';
 hour=Number.isFinite(+hour)?Math.min(24,Math.max(0,+hour)):21;
 root.innerHTML=`<style>${css}</style>
 <button type="button" id="dial-toggle" aria-controls="dial-panel" aria-expanded="false" title="天气与时间 · 长按滑选天气"></button>
 <section hidden id="dial-panel" aria-label="天气与时间">
 <div class="dial-wheel" role="group" aria-label="选择天气">${sky.map(([id,label,path],i)=>{
  const a=i*Math.PI/3;
  return `<button type="button" data-mode="${id}" style="left:${50+35*Math.sin(a)}%;top:${50-35*Math.cos(a)}%">${icon(path)}${label}</button>`
 }).join('')}<div class="dial-core"><b>天气</b><span></span></div></div>
 <div class="dial-time">
 <div class="dial-head">异乡小镇 · 气象仪<span>観測</span></div>
 <b class="dial-clock"></b>
 <div class="dial-track">${orbit}<input type="range" aria-label="模拟时间" min="0" max="24" step="0.01"></div>
 <div class="dial-marks">${presets.map(([h,s])=>`<button type="button" data-hour="${h}">${s}<small>${String(h).padStart(2,'0')}:00</small></button>`).join('')}</div></div></section>`;
 const $=s=>root.querySelector(s), toggle=$('#dial-toggle'),panel=$('#dial-panel'),wheel=$('.dial-wheel'),range=$('input');
 const buttons=[...wheel.querySelectorAll('button')],marks=[...root.querySelectorAll('[data-hour]')];
 const label=$('.dial-core span'),clock=$('.dial-clock');
 const arc=$('.dial-orbit'),light=$('.dial-light'),needle=$('.dial-needle');
 let press=null,held=false,aim=-1,timer;
 function preview(i){
  aim=i;
  buttons.forEach((b,n)=>b.classList.toggle('aim',n===i));
  label.textContent=i<0?sky.find(([id])=>id===mode)[1]:sky[i][1];
 }
 function paint(){
  const mins=Math.round(hour*60),time=[Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':');
  const [,name,path]=sky.find(([id])=>id===mode);
  toggle.innerHTML=icon(path)+`<span>${time}</span>`;
  toggle.setAttribute('aria-label',`天气与时间，${name} ${time}`);
  clock.textContent=time;
  const day=hour>=6&&hour<18,x=12+hour*10;
  const y=12+34*((day?hour-12:Math.min(hour,24-hour))/6)**2;
  arc.dataset.light=day?'sun':'moon';
  light.setAttribute('transform',`translate(${x} ${y})`);
  needle.setAttribute('d',`M${x} ${y}V62`);
  range.value=hour;range.setAttribute('aria-valuetext',time);
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  marks.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.hour===hour));
  preview(-1);
 }
 function set(m,h){mode=m;hour=h;paint();change(m,h)}
 function show(open){
  panel.hidden=!open;toggle.setAttribute('aria-expanded',open);
  if(open) panel.scrollTop=0;
  else {clearTimeout(timer);press=null;preview(-1)}
 }
 buttons.forEach(b=>b.onclick=()=>set(b.dataset.mode,hour));
 marks.forEach(b=>b.onclick=()=>set(mode,+b.dataset.hour));
 range.oninput=()=>set(mode,+range.value);
 toggle.onclick=e=>{if(!held||!e.detail)show(panel.hidden);held=false};
 toggle.oncontextmenu=e=>e.preventDefault();
 toggle.addEventListener('pointerdown',e=>{
  if(e.button!==0||press)return;
  press=e;held=false;toggle.setPointerCapture?.(e.pointerId);
  timer=setTimeout(()=>{held=true;show(true)},380);
 });
 function target(e){
  const r=wheel.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);
  return d<r.width*.16||d>r.width*.55?-1:(Math.round(Math.atan2(x,-y)*3/Math.PI)+6)%6;
 }
 toggle.addEventListener('pointermove',e=>{
  if(press&&e.pointerId===press.pointerId&&held)preview(target(e));
 });
 toggle.addEventListener('pointerup',e=>{
  if(!press||e.pointerId!==press.pointerId)return;
  clearTimeout(timer);press=null;
  if(!held)return;
  const i=target(e);preview(-1);
  if(i>=0){show(false);set(sky[i][0],hour)}
 });
 function cancel(e){if(press&&press.pointerId===e.pointerId)show(false)}
 toggle.addEventListener('pointercancel',cancel);
 toggle.addEventListener('lostpointercapture',cancel);
 const outside=e=>{if(!panel.hidden&&!root.contains(e.target))show(false)};
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside);
 root.onkeydown=e=>{
  if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();show(false);toggle.focus()}
  if(e.target===range&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();e.stopPropagation();const dir=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
   set(mode,Math.min(24,Math.max(0,hour+dir*(e.shiftKey?1:.25))));
  }
 };
 paint();
 return ()=>{clearTimeout(timer);document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',outside);root.onkeydown=null;root.replaceChildren()};
}
