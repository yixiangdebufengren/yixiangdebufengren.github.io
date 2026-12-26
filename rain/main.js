import {bloom,arcade} from './bloom.js?room=2';
import {surface} from './surface.js';
import {film} from './film.js';
let hill=new URLSearchParams(location.search).get('place')?.match(/^(hill|cafe)$/)!=null;
import {envelope} from './envelopes.js';
import {keepsakes} from './keepsakes.js';
import {passOnce,chooseEgg} from './lovers.js';
import {station} from './station.js';
import {showDrink} from './drinks.js';
import {passage} from "./passage.js";
let sea=new URLSearchParams(location.search).get('place')==='sea';
import {air} from './air.js';
import {dial} from './dial.js';
let mode=hill?'clear':'snow',hour=hill?15:20;
try{const a=JSON.parse(localStorage.getItem('yxr.weather2'));if(!new URLSearchParams(location.search).has('sunny')&&a&&['snow','rain','clear','fog','storm','blizzard'].includes(a.mode)&&Number.isFinite(a.hour)){mode=a.mode;hour=a.hour}}catch{}
document.querySelector('#cold').onclick=()=>showDrink(0);
if(sea){document.querySelector('.identity small').textContent='汐见海边站';document.title='汐见海边站 · 异乡人';canvasLabel()}
function canvasLabel(){document.querySelector('#world').setAttribute('aria-label','汐见海边站')}
import * as T from './three.js';
import {OrbitControls} from './OrbitControls.js';
import {Reflector} from './Reflector.js';
import {shop} from './shop.js';
import {street} from './street.js';
import {ui} from './ui.js?room=2';
const canvas=document.querySelector('#world'), V=(...a)=>new T.Vector3(...a);
function classic(){try{localStorage.removeItem('yxr.rain')}catch{}location.assign('../?classic=1')}
const view=ui(flag=>toggle?.(flag),()=>reset(),classic);
let toggle,reset;
try{init()}catch(e){console.error(e);view.fail()}
function init(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
 const town=new T.Scene(),coast=new T.Scene();let scene=town;const cam=new T.PerspectiveCamera(36,1,.045,170),control=new OrbitControls(cam,canvas);
 const target=V(0,1.45,0),home=()=>V(.62,.56,1).normalize().multiplyScalar(Math.max(22,21/cam.aspect)).add(target);
 function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false)}size();
 Object.assign(control,{enableDamping:true,dampingFactor:.12,maxPolarAngle:1.52,minDistance:3,maxDistance:155,enablePan:false});
 control.target.copy(target);cam.position.copy(home());control.update();
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,18),interactive=[];
 function make(g,x,y,z,w,h,d,color,emit=0,opacity=1){const m=new T.Mesh(g,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:emit,transparent:opacity<1,opacity,depthWrite:opacity===1}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=opacity===1;m.receiveShadow=true;scene.add(m);return m}
 const box=(...a)=>make(cube,...a),rod=(x,y,z,r,h,...a)=>make(cylinder,x,y,z,r,h,r,...a);
 function paint(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex}
 function sign(text,x,y,z,w,h,bg,fg,angleY=0){const map=paint(Math.round(150*w/h),150,(c,a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 103px serif';c.fillText(text,a/2,79,a*.94)});const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=angleY;scene.add(m);return m}
 const halo=paint(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.34,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 function glow(x,y,z,s,color,opacity){const m=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,y,z);m.scale.set(s,s,1);scene.add(m);return m}
 function hit(m,key){m.userData.action=key;interactive.push(m);return m}
 const api={T,scene,box,rod,sign,glow,hit},pierHits=[],port=station(coast,pierHits),doors=shop(api),lamps=street(api); passage(town,false);passage(coast,true);
 {
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.21;
 scene.traverse(o=>{if(o.material?.isMeshBasicMaterial)o.material.toneMapped=false});
 scene.add(new T.HemisphereLight(0xb0d1ff,0x787097,1.25));
 const moon=new T.DirectionalLight(0xc1cbff,1.3);moon.position.set(-6,13,6);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-12,right:12,top:12,bottom:-12});moon.shadow.normalBias=.025;scene.add(moon);
 for(const [x,y,z,color,p] of [[-2,2.65,-2,0xffde99,11],[2,2.65,-2,0xffedc7,12],[0,2.8,1.5,0xffca76,13],[-5.8,3.8,3.5,0xffa446,17],[5,2,2,0x74ccff,6]]){let light=new T.PointLight(color,p,8);light.position.set(x,y,z);scene.add(light)}
 }
 const road=new Reflector(new T.PlaneGeometry(16,16),{textureWidth:1536,textureHeight:1536,clipBias:.002});road.rotation.x=-Math.PI/2;road.position.y=.005;town.add(road);
 const time={value:0};road.material.uniforms.clockRain=time;road.material.uniforms.wetGround={value:0};
 road.material.fragmentShader='uniform float clockRain,wetGround;\n'+road.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec2 p=vUv.xy/vUv.w;float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.54);float pool=sin(p.x*61.+sin(p.y*38.))*sin(p.y*40.);p.y+=.002*sin(p.y*820.+clockRain*3.)+.005*(grain-.5);vec4 base=texture2D(tDiffuse,p);`).replace('blendOverlay( base.rgb, color )','vec3(.013,.026,.054)+grain*.012+base.rgb*(.074+wetGround*(.49+.19*pool))');
 const random=()=>16*Math.random()-8;
 let wet=false;
 const rings=Array.from({length:90},()=>{const m=new T.Mesh(new T.RingGeometry(.93,1,24),new T.MeshBasicMaterial({color:0xb0dfff,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);return m});
 const starsGeo=new T.BufferGeometry().setFromPoints(Array.from({length:900},()=>V(Math.random()-.5,Math.random()*.65+.04,Math.random()-.5).normalize().multiplyScalar(78)));
 const stars=new T.Points(starsGeo,new T.PointsMaterial({size:.12,transparent:true,opacity:.8,fog:false}));scene.add(stars);
 const pavement=surface(town,false),platform=surface(coast,true);
 arcade(coast,8,3.25);let snow=0,water=0,summer,disposeDial;
 const filmRoll=film(canvas,()=>renderer.render(scene,cam));
 function buildCafe(){const w=bloom(cam);arcade(w.scene,11,4.8);return w}
 function enterClimate(){disposeDial?.();sky(mode,hour);disposeDial=dial(document.querySelector('#dial'),mode,hour,sky)}
 function ground(dt,t){
  const falling=mode==='blizzard'||mode==='snow',melt=Math.min(snow,dt/(wet?14:36));
  snow=falling?Math.min(1,snow+dt/(mode==='blizzard'?13:27)):snow-melt;
  water=T.MathUtils.clamp(water+(wet?dt/(mode==='storm'?5:10):melt*.88-dt/(falling?13:snow>0?90:26)),0,1);
  if(!hill)(sea?platform:pavement)(t,mode,hour,snow,water);
  road.material.uniforms.wetGround.value=water;
 }
 const airShop=air(town,cam,false),airSea=air(coast,cam,true);scene=sea?coast:town;scene.add(stars);
 function sky(m,h){mode=m;hour=h;try{localStorage.setItem('yxr.weather2',JSON.stringify({mode,hour}))}catch{}
 wet=mode==='rain'||mode==='storm';stars.visible=mode==='clear'&&(hour<5.5||hour>19);rings.forEach(m=>m.visible=!sea&&wet);
 if(hill)renderer.toneMappingExposure=1.05;renderer.toneMapping=sea?T.NoToneMapping:T.ACESFilmicToneMapping;if(!sea&&!hill){scene.fog=new T.Fog(0x607492,18,95);renderer.toneMappingExposure=mode==='snow'?1.32:1.16}}
 if(hill){summer=buildCafe();scene=summer.scene}enterClimate();
 function weather(dt,t){time.value=wet?t:0;if(!wet||sea)return;rings.forEach((m,i)=>{const phase=(t*1.6+i*.237)%1;if(!m.userData.p||phase<m.userData.p)m.position.set(random()*.96,.025,3.1+Math.random()*4.6);m.userData.p=phase;m.scale.setScalar(.02+phase*.19);m.material.opacity=.35*(1-phase)})}
 let inside=false,travel=null,opening=0,yaw=0,pitch=0,first=true;
 let streetPos;const door=document.getElementById('door');
 fetch('./posts.json').then(r=>r.json()).then(rows=>{for(const m of interactive){const i=m.userData.volume;if(i==null)continue;const p=rows[i];if(!p){m.visible=false;m.userData.action='posts';continue}const map=m.material.map,c=map.image,ctx=c.getContext('2d');ctx.fillStyle=['#21655f','#8d473c','#35527b','#79536c','#806135','#21655f'][i];ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff1cf';ctx.fillRect(6,0,2,150);ctx.font='bold 15px serif';ctx.fillText('VOL. 0'+(i+1),66,20);ctx.font='bold 20px serif';const title=Array.from(p.title);for(let j=0;j<4;j++)ctx.fillText(title.slice(j*5,j*5+5).join('')+(j===3&&title.length>20?'…':''),67,48+j*23,107);map.needsUpdate=true}}).catch(()=>{});
 const eye=V(0,1.74,-.75),gate=V(0,1.85,3.5),look=V(0,1.64,-4.5);
 function aim(){cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0);cam.updateProjectionMatrix()}
 function cafeFov(){return cam.aspect<.85?66:43}
 function cafeEye(){return cam.aspect<.85?V(4.6,4.9,13.3):V(4,4.3,10)}
 function outside(pos=home()){
  control.enabled=true;control.minAzimuthAngle=hill?-.69:sea?-.99:-Infinity;control.maxAzimuthAngle=hill?.78:sea?1.03:Infinity;
  control.minPolarAngle=hill?.87:sea?.69:0;
  if(hill){cam.fov=cafeFov();cam.position.copy(cafeEye());control.target.set(-.35,1.38,.45);control.maxDistance=14.6;control.minDistance=5.45;control.maxPolarAngle=1.46;control.update();cam.updateProjectionMatrix();return}if(sea){cam.fov=cam.aspect<.85?67:46;cam.position.fromArray(port.eye);control.target.fromArray(port.target);control.maxDistance=16;control.minDistance=5.2;control.maxPolarAngle=1.48;control.update();cam.updateProjectionMatrix();return}control.maxDistance=155;control.minDistance=3;control.maxPolarAngle=1.52;cam.fov=36;cam.position.copy(pos);control.target.copy(target);control.enabled=true;control.update();cam.updateProjectionMatrix()}
 if(hill)outside();else if(sea){outside();door.querySelector('span').textContent='查看时刻表'}
 const room=V(.65,1.59,-.85),threshold=V(.65,1.6,1.05),streetGate=V(.65,1.8,3.75);
 const counterLook=V(-.53,1.36,-2.13),shopLook=V(-.35,1.38,.45);
 const snap=document.querySelector('#snap'),tips=document.querySelector('#roomTips');snap.onclick=()=>filmRoll.shoot();
 function sit(){cam.position.copy(room);cam.lookAt(counterLook);cam.rotation.order='YXZ';cam.rotation.setFromQuaternion(cam.quaternion,'YXZ');pitch=cam.rotation.x;yaw=cam.rotation.y;cam.fov=78;aim()}
 reset=()=>{if(travel||journey)return;if(!inside)outside();else if(hill)sit();else{yaw=pitch=0;cam.fov=78;aim()}};
 function cafeRoom(now){
  const j=travel,u=reduced?1:Math.min(1,Math.max(0,(now-j.start)/2250)),v=inside?1-u:u;
  const a=smooth(v/.42),b=smooth((v-.42)/.27),c=smooth((v-.69)/.31);
  cam.position.lerpVectors(streetPos,streetGate,a).lerp(threshold,b).lerp(room,c);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(streetPos,shopLook,cam.up));
  q.slerp(new T.Quaternion(),a);const end=inside?j.rot:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(room,counterLook,cam.up));
  cam.quaternion.copy(q.slerp(end,smooth((v-.82)/.18)));cam.fov=T.MathUtils.lerp(cafeFov(),inside?j.fov:78,smooth(v));cam.updateProjectionMatrix();
  opening=smooth((v-.44)/.23)*(1-smooth((v-.90)/.1));
  if(u===1){travel=null;inside=!inside;door.disabled=false;opening=0;control.enabled=!inside;if(inside)sit();else{control.target.copy(shopLook);control.update()}view.inside(inside);labels();if(inside!==!!history.state?.inside)toggle(true)}
 }
 toggle=(fromHistory=false)=>{if(journey)return;if(sea){if(!fromHistory)view.open("archives");return}if(travel||document.querySelector('#reader').open)return;
 if(!fromHistory){if(inside){history.back();return}history.pushState({inside:true},'')}
 if(hill){endEgg();tips.hidden=true}if(!inside)streetPos=cam.position.clone();door.disabled=true;control.enabled=false;travel={rot:cam.quaternion.clone(),start:performance.now(),from:cam.position.clone(),at:cam.getWorldDirection(V()).multiplyScalar(4).add(cam.position),fov:cam.fov}};
 function move(now){if(hill)return cafeRoom(now);const {start,from,at,fov}=travel,u=Math.min(1,(now-start)/1450),split=inside?.55:.45,smooth=x=>x*x*(3-2*x),a=smooth(Math.min(1,u/split)),b=smooth(Math.max(0,(u-split)/(1-split)));cam.position.lerpVectors(from,gate,a).lerp(inside?streetPos:eye,b);cam.lookAt(at.clone().lerp(look,a).lerp(inside?target:look,b));cam.fov=T.MathUtils.lerp(fov,inside?36:78,smooth(u));cam.updateProjectionMatrix();opening=inside?1-b:a;if(u===1){inside=!inside;travel=null;door.disabled=false;if(inside)reset();else outside(streetPos);view.inside(inside);if(inside!==!!history.state?.inside)toggle(true)}}
 const mail=[envelope(town,false),envelope(coast,true)];
 const ray=new T.Raycaster(),fingers=new Map();let tap=null,dist=0;
 function pick(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);if(hill){const spots=summer.hits.filter(o=>!!o.userData.indoor===inside);let near=inside?26:15,key;for(const h of spots){const p=h.getWorldPosition(V()).project(cam),d=Math.hypot((1+p.x)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY);if(Math.abs(p.z)<1&&d<near){near=d;key=h.userData.action}}return key||ray.intersectObjects(spots,false)[0]?.object.userData.action}if(sea||inside){const letter=mail[+sea],pt=letter.position.clone().project(cam);if(Math.abs(pt.z)<1&&(ray.intersectObject(letter,false).length||Math.hypot((pt.x+1)*innerWidth/2-e.clientX,(1-pt.y)*innerHeight/2-e.clientY)<18))return sea?'reply':'letter'}return ray.intersectObjects(sea?pierHits:interactive,false).find(h=>sea?true:inside?h.point.z<.8||h.object.userData.action==='enter':h.point.z>.75)?.object.userData.action}
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);tap=fingers.size===1?e:null;dist=0});
 canvas.addEventListener('pointermove',e=>{const last=fingers.get(e.pointerId);if(!last){canvas.style.cursor=pick(e)?'pointer':'grab';return}fingers.set(e.pointerId,e);if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>7)tap=null;if(!inside||travel)return;if(fingers.size===1){yaw-=(e.clientX-last.clientX)*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-last.clientY)*.004,-1,1)}else{const [a,b]=fingers.values(),d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)cam.fov=T.MathUtils.clamp(cam.fov*dist/d,55,105);dist=d}aim()});
 canvas.addEventListener('pointerup',e=>{fingers.delete(e.pointerId);if(tap&&!travel&&!journey&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<9){const k=pick(e);if(k==='daily')view.open('daily');else if(k==='ticket')memoryPhoto();else if(k==='letter'||k==='reply')readNote(k);else if(k==='enter')toggle();else if(k?.startsWith("drink:"))showDrink(+k.slice(6));else if(k)view.open(k)}tap=null});canvas.addEventListener('pointercancel',()=>{tap=null;fingers.clear()});
 canvas.addEventListener('wheel',e=>{if(inside&&!travel){e.preventDefault();cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.03,55,105);aim()}},{passive:false});
 addEventListener('resize',()=>{size();if(!journey&&!inside&&!travel&&!document.querySelector("#reader").open)outside()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();view.fail()});canvas.addEventListener('webglcontextrestored',()=>location.reload());
 const passer=passOnce(town);
 const streetEgg=keepsakes(town,false),pierEgg=keepsakes(coast,true);
 const el=id=>document.getElementById(id),note=el('eggNote');
 function readNote(key){note.querySelector('h3').textContent=key==='letter'?'未寄出的信':'藏在车票里的回信';note.querySelector('p').textContent=key==='letter'?'给总是买两杯热可可的你：\n\n那天店里明明还有伞，我却说卖完了。只为了和你挤在同一把伞下，多走两个路口。\n\n我喜欢你。明天还一起去等车吗？':'给把伞偷偷往我这边偏的人：\n\n我知道。那把伞就挂在你身后。\n\n还有一件事你不知道——那天我口袋里，装的是上一班车的票。\n\n明天见。第二杯还是你的。';note.showModal()}
 const spots={wing:[1.5,1.16,1.68],gust:[0,1,2],flies:[2,1,2],pass:[0,1,5.65],heart:[1.945,1.83,.741],steps:[.26,.03,5.35],wait:[-3.9,.84,.35],cups:[-1.1,.62,.23],scarf:[-1.15,.41,.28],lastTrain:[2.48,1.264,-1.366],fireworks:[-1,4,-17]};
 const keys=()=>hill?(hour>=6&&hour<18?(mode==='clear'?['wing','gust']:['gust']):['flies']):sea?['wait','cups','scarf','lastTrain','fireworks']:['pass','heart','steps'];
 const seen=new Set();let egg='',age=0,delay=7+Math.random()*6;
 function endEgg(){chooseEgg('off');egg='';age=0;streetEgg('',0);pierEgg('',0);delay=26+Math.random()*32}
 function play(key){if(journey||travel)return;endEgg();seen.add(key);egg=key;chooseEgg(['wait','pass'].includes(key)?'on':'off')}
 function encounter(dt){
  if((hill&&inside)||journey||travel||document.hidden||document.querySelector('dialog[open]'))return 0;
  if(!egg&&(delay-=dt)<=0){
   const possible=keys().filter(k=>{if(seen.has(k)||inside&&k!=='heart'||k==='steps'&&!['snow','blizzard'].includes(mode)||['fireworks','lastTrain'].includes(k)&&hour>5&&hour<18)return false;
    const p=V(...spots[k]).project(cam);return Math.abs(p.x)<.98&&Math.abs(p.y)<.94&&Math.abs(p.z)<1});
   if(possible.length)play(possible[Math.floor(Math.random()*possible.length)]);else delay=3;
  }
  if(egg){age+=dt;if(age>=({fireworks:22,pass:10,wait:24}[egg]||12))endEgg();else if(!hill)(sea?pierEgg:streetEgg)(egg,age)}return dt;
 }
 const walk=document.querySelector('#walk'),veil=document.querySelector('#veil');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let journey=null;
 const next=el('hillRoute'),album=el('myFilm');album.onclick=()=>filmRoll.album();
 function memoryPhoto(){note.querySelector('h3').textContent='花日和 · 两人份';note.querySelector('p').textContent='车票背面，有一行被咖啡洇开的字。\n\n「上次在汐见站，你说错过一班车就能多坐一会儿。今天我提前了一班。\n\n窗边的位置，给你留着。」';note.showModal()}
 function crossHill(){hill=!hill;sea=!hill;scene=hill?summer.scene:coast;scene.add(stars);sky(mode,hour);labels();delay=9;history.replaceState(history.state,'',hill?'?place=cafe':'?place=sea')}
 next.onclick=()=>{if(travel||journey||inside)return;endEgg();if(!summer)summer=buildCafe();if(reduced){crossHill();outside();return}
 const r=hill,offset=V(19,0,8.05),start=cam.position.clone(),end=r?V(...port.eye):cafeEye();
 const map=p=>offset.clone().sub(V(p.x,-p.y,p.z));
 const path=new T.CatmullRomCurve3([r?map(start):start,r?V(15,2.15,3.25):V(2,2.1,3.25),V(r?11:5,1.55,3.25),V(8,1.55,3.25),V(r?5:11,1.55,3.25),V(r?2:15,1.98,3.25),r?end:map(end)]);
 journey={cafe:true,path,since:performance.now(),elapsed:0,r,map,rot:cam.quaternion.clone(),last:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end,r?V(...port.target):V(-.35,1.38,.45),cam.up)),fov:cam.fov};control.enabled=false;document.body.classList.add('walking');
 const active=journey;setTimeout(()=>{if(journey===active){stroll(active,5.5);renderer.render(scene,cam)}},5900)};
 function stroll(j,dt){snap.hidden=walk.hidden=next.hidden=album.hidden=true;j.elapsed=Math.max(j.elapsed+dt,(performance.now()-j.since)/1000);const u=Math.min(1,j.elapsed/5.5),v=smooth(u);if(v>=.5&&hill===j.r){crossHill();snap.hidden=next.hidden=album.hidden=true;}const p=j.path.getPoint(v);cam.position.copy(hill?j.map(p):p);cam.lookAt(cam.position.clone().add(V((hill?-1:1)*(j.r?-1:1),0,0)));if(v<.32)cam.quaternion.slerp(j.rot,1-smooth(v/.32));if(v>.68)cam.quaternion.slerp(j.last,smooth((v-.68)/.32));cam.fov=T.MathUtils.lerp(j.fov,j.r?(cam.aspect<.85?67:46):cafeFov(),v);cam.updateProjectionMatrix();veil.style.opacity=String(.6*smooth(1-Math.abs(v-.5)*10));if(u===1){journey=null;control.enabled=true;document.body.classList.remove('walking');outside();labels()}}
 function labels(){snap.hidden=!hill;tips.hidden=!hill||!inside;next.hidden=inside||(!sea&&!hill);next.textContent=hill?'← 汐见站':'花日和 →';album.hidden=!hill;const title=hill?'花日和 · 昭和喫茶':sea?'汐见海边站':'雨夜便利店';document.title=title+' · 异乡人';document.querySelector('.identity small').textContent=title;canvas.setAttribute('aria-label',title);walk.textContent=sea?'← 便利店':'汐见站 →';door.querySelector('span').textContent=hill?(inside?'回到露台':'走进喫茶店'):sea?'查看时刻表':'走进店里'}labels();
 function swap(next){endEgg();delay=7+Math.random()*6;sea=next;scene=sea?coast:town;scene.add(stars);sky(mode,hour);labels();history.replaceState(history.state,'',sea?'?place=sea':'./')}
 const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
 walk.onclick=()=>{if(inside||travel||journey)return;endEgg();if(reduced){swap(!sea);outside();return}
 const offset=V(33,0,2.05),start=cam.position.clone(),end=sea?home():V(...port.eye).add(offset);
 if(sea)start.add(offset);
 const firstX=sea?29:3,lastX=sea?3:29;
 const path=new T.CatmullRomCurve3([start,V(firstX,1.78,5.5),V(sea?23:8,1.54,5.3),V(17,1.54,5.3),V(sea?8:23,1.54,5.3),V(lastX,1.8,5.6),end]);
 journey={path,elapsed:0,reverse:sea,rot:cam.quaternion.clone(),endRot:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end,sea?target:V(...port.target).add(offset),cam.up)),fov:cam.fov};control.enabled=false;document.body.classList.add('walking');
 };
 function route(dt){if(journey?.cafe)return stroll(journey,dt);next.hidden=inside||!!travel||!!journey||(!sea&&!hill);if(hill){walk.hidden=true;return}if(!journey){const pos=(sea?V(-3,.8,3.25):V(6,.8,5.3)).project(cam);walk.hidden=inside||!!travel||pos.z>1||pos.z< -1||Math.abs(pos.x)>1.1||Math.abs(pos.y)>1;walk.style.left=Math.max(60,Math.min(innerWidth-60,(pos.x+1)*innerWidth/2))+'px';walk.style.top=Math.min(innerHeight-166,(1-pos.y)*innerHeight/2-16)+'px';return}
 const j=journey,u=Math.min(1,(j.elapsed+=dt)/5.2),v=smooth(u),p=j.path.getPoint(v),dir=j.reverse?-1:1;
 // Only the middle control point is inside the tunnel; orbit views can start beyond it.
 if(j.reverse===sea&&v>=.5)swap(!sea);
 const a=smooth(u/.32),b=smooth((u-.66)/.34),rush=Math.sin(Math.PI*u)**4;
 if(sea)p.sub(V(33,0,2.05));cam.position.copy(p);
 cam.quaternion.copy(j.rot).slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),-dir*Math.PI/2),a).slerp(j.endRot,b);
 cam.fov=T.MathUtils.lerp(T.MathUtils.lerp(j.fov,64,a),j.reverse?36:cam.aspect<.85?67:46,b)+17*rush;cam.updateProjectionMatrix();
 veil.style.opacity=String(.62*rush);if(u===1){journey=null;veil.style.opacity='0';document.body.classList.remove('walking');control.enabled=true;outside()}}
  let last=performance.now();function frame(now){const dt=Math.min(.07,(now-last)/1000),t=now/1000;last=now;if(travel)move(now);else if(!inside&&!journey)control.update();route(dt);const live=encounter(dt);const covered=journey&&!journey.cafe&&Math.abs(journey.elapsed-2.6)<.65&&Math.abs(cam.position.x+(sea?33:0)-17)<4;ground(dt,t);if(hill)summer.tick(dt,t,mode,hour,snow,water,egg,age,opening);else (sea?airSea:airShop)(dt,t,covered?"clear":mode,hour,inside);if(sea)port.tick(dt,t,mode,hour,egg,age);if(!hill&&!sea&&mode==="fog"){scene.fog.near=inside?6:Math.max(3,cam.position.distanceTo(target)-9);scene.fog.far=scene.fog.near+27}if(!hill){weather(dt,t);doors(opening,t);lamps(t,mode,hour);if(!sea&&!journey)passer(live)}renderer.render(scene,cam);if(first){first=false;view.ready();if(history.state?.inside)toggle(true);view.restore();try{localStorage.setItem('yxr.rain','1')}catch{}}requestAnimationFrame(frame)}frame(last)
}
