import {spawn,step} from './lanes.js?v=p23a';
export function stride(cam,place,busy){
 const pad=document.createElement('div'),nub=document.createElement('i'),keys=new Set();
 pad.id='stride';pad.title='拖动行走 · WASD';pad.append(nub);document.body.append(pad);
 let ptr=null,x=0,z=0,cx,cy;
 function stop(){x=z=0;keys.clear();ptr=null;nub.style.transform='';}
 function drag(e){if(e.pointerId!==ptr)return;const u=e.clientX-cx,v=e.clientY-cy,d=Math.max(28,Math.hypot(u,v));x=u/d;z=v/d;nub.style.transform=`translate(${28*x}px,${28*z}px)`}
 pad.onpointerdown=e=>{if(ptr!==null)return;const b=pad.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2;ptr=e.pointerId;pad.setPointerCapture(ptr);drag(e)};
 pad.onpointermove=drag;pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(ptr===e.pointerId)stop()};
 addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
 addEventListener('keydown',e=>{if(pad.hidden||busy()||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){e.preventDefault();keys.add(e.code)}});
 addEventListener('keyup',e=>keys.delete(e.code));
 const down=(k,a)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a));pad.hidden=true;
 return {stop,show(active){stop();pad.hidden=!active},home(){const [a,b,c,r]=spawn(place());cam.position.set(a,b,c);return r},tick(dt,yaw){
 if(busy()){if(ptr!==null||keys.size)stop();return}
 const u=x+down('D','Right')-down('A','Left'),v=z+down('S','Down')-down('W','Up');if(!u&&!v)return;
 const d=dt*(place().endsWith('In')?1.05:2.55)/Math.max(1,Math.hypot(u,v)),c=Math.cos(yaw),s=Math.sin(yaw);
 step(place(),cam.position,d*(c*u+s*v),d*(c*v-s*u));
 }}
}
