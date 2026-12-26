const sky = [
 ['snow','飘雪','M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4'],
 ['rain','落雨','M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 0 1 2 7M9 13l-2 5m7-5-3 8m7-5-2 5'],
 ['clear','晴朗','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'],
 ['fog','薄雾','M5 9a3 3 0 0 1 3-3 5 5 0 0 1 9 1q3 0 3 2M2 12h14m3 0h3M5 16h16M3 20h5m3 0h6'],
 ['storm','雷暴','M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9M13 9l-5 7h4l-1 6 6-9h-5z'],
 ['blizzard','暴雪','M3 7h9a3 3 0 1 0-3-3M2 11h17a2 2 0 1 0-2-2M4 15h4a3 3 0 1 1-3 3M17 14v8m-3.5-6 7 4m-7 0 7-4']
];
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const css = `
#dial{--edge:calc(10px + env(safe-area-inset-right));position:fixed;right:var(--edge);top:50%;transform:translateY(-50%);z-index:12;pointer-events:auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;color:#def3ff;font:12px/1.3 system-ui,sans-serif;font-variant-numeric:tabular-nums}
#dial button{cursor:pointer;background:none;color:inherit;border:0;padding:0;font:inherit;border-radius:50%;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}
#dial svg{display:block;width:22px;height:22px;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;fill:none;pointer-events:none}
#dial #dial-toggle,#dial-panel{border:1px solid #b5e4ff45;background:linear-gradient(145deg,#153453e6,#081729ea);box-shadow:0 6px 24px #03101f4d,inset 0 1px #defaff14;backdrop-filter:blur(14px)}
#dial #dial-toggle{display:grid;place-items:center;align-content:center;gap:4px;width:48px;height:68px;border-radius:30px;touch-action:none;font-size:11px}
#dial-toggle svg{color:#b5efff}#dial #dial-toggle[aria-expanded=true]{border-color:#ffe1a4;color:#ffe1a4}
#dial-panel{position:absolute;top:50%;right:56px;transform:translateY(-50%);width:min(258px,calc(100vw - 66px - var(--edge) - env(safe-area-inset-left)));padding:10px;border-radius:30px;max-height:94vh;max-height:94dvh;overflow:auto;overscroll-behavior:contain;scrollbar-width:none}
#dial-panel[hidden]{display:none}
#dial .dial-wheel{position:relative;aspect-ratio:1;margin:auto;width:min(100%,228px);border-radius:50%;background:radial-gradient(circle,#1a3c56 0%,#132e46 29%,#9bcee73d 30%,transparent 31%,#72c0ff0b 49%,transparent 50%),repeating-conic-gradient(from -30deg,#c6e8ff22 0 .6deg,transparent .6deg 60deg);box-shadow:inset 0 0 0 1px #cfeeff24;touch-action:none}
#dial [data-mode]{position:absolute;transform:translate(-50%,-50%);width:27%;aspect-ratio:1;display:grid;place-content:center;justify-items:center;gap:3px}
#dial [aria-pressed=true]{background:#85dfff21;color:#b5efff;box-shadow:inset 0 0 0 1px #a1ecff69}
#dial button:focus-visible{outline:2px solid #b5efff}
@media(hover:hover){#dial button:hover{background:#ffffff18}}
#dial [data-mode].aim{background:#ffe1a429;color:#ffe1a4;box-shadow:inset 0 0 0 1px #ffe1a4,0 0 20px #ffd39a25}
#dial .dial-core{position:absolute;inset:34%;display:grid;place-content:center;text-align:center;gap:2px;background:#112c43;border-radius:50%;pointer-events:none}
#dial .dial-core b{color:#ffe1a4;font-size:16px;font-weight:500}
#dial .dial-time{padding:7px 4px 0;align-self:center}
#dial input{display:block;appearance:none;-webkit-appearance:none;width:100%;cursor:ew-resize;margin:0;height:40px;touch-action:none;background:repeating-linear-gradient(to right,#def6ff88 0 1px,transparent 1px calc(100% / 24)) center 29px / calc(100% - 18px) 4px no-repeat,linear-gradient(90deg,#364e94,#efad94 25%,#ffeab4 40%,#94dcff 58%,#fa9c74 75%,#44478c 93%) center/100% 6px no-repeat}
#dial input::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;border-radius:50%;background:#ffefcf;box-shadow:0 0 0 3px #172d49aa,0 0 13px #ffe1a4}
#dial input::-moz-range-thumb{width:17px;height:17px;border-radius:50%;background:#ffefcf}
#dial .dial-marks{display:flex;justify-content:space-between}#dial [data-hour]{flex:1;min-height:36px;border-radius:14px}
@media(max-height:390px) and (min-width:520px){#dial-panel:not([hidden]){width:min(442px,calc(100vw - 66px - var(--edge) - env(safe-area-inset-left)));display:grid;grid-template-columns:46% 54%;gap:2px}#dial .dial-core b{font-size:14px}}
@media(max-width:314px){#dial .dial-core b{font-size:13px}#dial [data-mode]{font-size:11px}#dial svg{width:18px;height:18px}}
`;

export function dial(root,mode,hour,change){
 if(!sky.some(([id])=>id===mode)) mode='rain';
 hour=Number.isFinite(+hour)?Math.min(24,Math.max(0,+hour)):21;
 root.innerHTML=`<style>${css}</style>
 <button type="button" id="dial-toggle" aria-controls="dial-panel" aria-expanded="false" title="天气与时间 · 长按滑选天气"></button>
 <section hidden id="dial-panel" aria-label="天气与时间">
 <div class="dial-wheel" role="group" aria-label="选择天气">${sky.map(([id,label,path],i)=>{
  const a=i*Math.PI/3;
  return `<button type="button" data-mode="${id}" style="left:${50+35*Math.sin(a)}%;top:${50-35*Math.cos(a)}%">${icon(path)}${label}</button>`
 }).join('')}<div class="dial-core"><b></b><span></span></div></div>
 <div class="dial-time"><input type="range" aria-label="模拟时间" min="0" max="24" step="0.01">
 <div class="dial-marks">${['午夜','晨曦','正午','黄昏','深夜'].map((s,i)=>`<button type="button" data-hour="${i*6}">${s}</button>`).join('')}</div></div></section>`;
 const $=s=>root.querySelector(s), toggle=$('#dial-toggle'),panel=$('#dial-panel'),wheel=$('.dial-wheel'),range=$('input');
 const buttons=[...wheel.querySelectorAll('button')],marks=[...root.querySelectorAll('[data-hour]')];
 const label=$('.dial-core span'),clock=$('.dial-core b');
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
