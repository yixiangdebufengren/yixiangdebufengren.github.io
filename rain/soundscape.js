import {railTime} from './railtime.js?v=p23a';

// One unpitched noise bed, read at unrelated offsets and rates. No samples or timers.
function shore(ctx){
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 function layer(type,hz,q,rate){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),vol=ctx.createGain(),pan=ctx.createStereoPanner?.();
  src.buffer=noise;src.loop=true;src.playbackRate.value=rate;
  filter.type=type;filter.frequency.value=hz;filter.Q.value=q;vol.gain.value=0;
  src.connect(filter).connect(vol);if(pan)vol.connect(pan).connect(master);else vol.connect(master);
  src.start(0,Math.random()*4);
  return (level,bearing,cutoff=hz)=>{
   const now=ctx.currentTime;
   vol.gain.setTargetAtTime(level,now,.21);
   if(pan)pan.pan.setTargetAtTime(bearing,now,.095);
   filter.frequency.setTargetAtTime(cutoff,now,.24);
  };
 }
 const air=layer('lowpass',340,.55,.82),surf=layer('lowpass',700,.68,.93),foam=layer('bandpass',1450,.9,1.07),
  rain=layer('lowpass',4200,.45,1),roof=layer('bandpass',2800,.9,.89),
  wheels=layer('lowpass',250,.85,.72),brake=layer('bandpass',940,1.3,1.15),
  room=layer('bandpass',420,1.6,.77),steam=layer('bandpass',3100,1.1,1.04);
 function mix({cam,t=0,place,mode,hour=12,inside,near=0,travel}){
  const p=cam.position,q=cam.quaternion;
  // Camera local +X in world space, including roll when orbiting.
  const rx=1-2*(q.y*q.y+q.z*q.z),rz=2*(q.x*q.z-q.w*q.y);
  const pan=(x,z)=>.82*((x-p.x)*rx+(z-p.z)*rz)/Math.hypot(x-p.x,z-p.z,1);
  const dist=(x,z,r)=>r/(r+Math.hypot(x-p.x,z-p.z));
  const cafe=place==='cafe',coast=place==='sea';
  const closed=travel?Math.min(1,Math.max(0,((cafe?1:1.6)-p.z)/1.65)):Number(!!inside);
  const out=1-.81*closed,wet=mode==='storm'?1.65:mode==='rain'?1:0;
  const breeze=mode==='storm'||mode==='blizzard'?1.85:mode==='fog'?.55:1;
  const sin=Math.sin,gust=.69+.2*sin(.78*t)+.11*sin(1.91*t);
  air(.27*out*breeze*gust,pan(-17,6)*.56,145+300*gust*breeze);
  const wave=.5+.5*sin(.94*t+.8*sin(.53*t)),sea=coast?dist(0,-10,21):0;
  surf(sea*(.22+.24*wave),pan(-7,-11),360+510*wave);
  foam(sea*(.035+.098*wave*wave),pan(8,-10),950+960*wave);
  rain(.115*wet*(1-.5*closed),pan(-6,4)*.65,4600-3500*closed);
  roof(.075*wet*(1-.25*closed),pan(6,3),2800-1450*closed);
  const run=railTime(t),x=run.stationX,rail=coast?near*dist(x,-2.14,12):0;
  const rolling=Math.min(1,Math.sqrt(Math.abs(x)/8.5)),bearing=pan(x,-2.14);
  wheels(rail*(.13+.72*rolling)*(.89+.11*sin(x*5)),bearing,145+210*rolling);
  brake(rail*rolling*(run.departing?.09:.18),bearing,610+950*(1-rolling));
  const counter=cafe?dist(-.53,-2.13,5)*(.16+.84*closed):0;
  const bustle=hour<7||hour>21?.68:1;
  room(counter*bustle*(.19+.06*sin(t*2.1)),pan(-.53,-2.13),410+120*sin(1.3*t));
  const puff=Math.max(0,sin(.49*t+.57*sin(t*1.2)));
  steam(counter*(.009+.087*puff**5),pan(-1.1,-2.1));
 }
 return {mix,power(on){const now=ctx.currentTime;master.gain.cancelScheduledValues(now);
  if(on)master.gain.setTargetAtTime(.29,now,.32);else master.gain.value=0;
  return on?ctx.resume():ctx.suspend();
 }};
}

export function soundscape(){
 const tools=document.querySelector('.tools'),Audio=window.AudioContext||window.webkitAudioContext;
 if(!tools||!Audio)return ()=>{};
 const button=document.createElement('button');button.type='button';button.id='ambience';
 button.setAttribute('aria-label','环境音');tools.insertBefore(button,document.querySelector('#help'));
 let enabled=false,active=false,bus,state,next=0,away=false;
 function draw(){
  button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'关闭环境音':'开启环境音';
  button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z ${enabled?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 10l5 5m0-5-5 5'}"/></svg>`;
 }
 function fail(){enabled=active=false;draw();button.title='环境音不可用'}
 function sync(){
  const on=enabled&&!away&&!document.hidden&&!document.querySelector('dialog[open]')&&
   !Array.from(document.querySelectorAll('audio,video')).some(a=>!a.paused&&!a.ended);
  if(active===on)return;
  active=on;next=0;
  if(on&&state)bus.mix(state);
  bus.power(on).catch(()=>{if(active===on)fail()});
 }
 button.onclick=()=>{
  try{bus??=shore(new Audio());enabled=!enabled;draw();sync()}catch{fail()}
 };
 draw();
 // The main renderer can stop ticking entirely while a reader is open.
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 for(const event of ['visibilitychange','play','pause','ended','emptied'])document.addEventListener(event,sync,true);
 addEventListener('pagehide',()=>{away=true;sync()});addEventListener('pageshow',()=>{away=false;sync()});
 return frame=>{state=frame;if(active&&performance.now()>=next){next=performance.now()+80;bus.mix(frame)}};
}
