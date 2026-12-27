import {draw as drawEgg} from './draw.js?v=even1';
import {soundscape} from './soundscape.js?v=p23a';
import {quiet} from './quiet.js?v=p23a';
import {railTime} from './railtime.js?v=p23a';
import {terracePair} from './terracePair.js?v=p23a';
import {inSight} from './sight.js?v=p23a';
import {jackets} from './jackets.js?v=p23a';
import {returnway,saveScene,recover} from './returnway.js?v=p23a';
import {vestibule} from './vestibule.js?v=copy1';
import {protect} from './clearance.js?v=p23a';
import {stride} from './stride.js?v=p23a';
import {bloom,arcade} from './bloom.js?v=copy1';
import {surface} from './surface.js?v=p23a';
import {film} from './film.js?v=copy1';
let hill=new URLSearchParams(location.search).get('place')?.match(/^(hill|cafe)$/)!=null;
import {envelope} from './envelopes.js?v=p23a';
import {keepsakes} from './keepsakes.js?v=p23a';
import {chooseEgg} from './lovers.js?v=p23a';
import {walkers} from './stroll.js?v=gait1';
import {station} from './station.js?v=copy1';
import {showDrink} from './drinks.js?v=copy1';
import {passage} from "./passage.js?v=flow1";
let sea=new URLSearchParams(location.search).get('place')==='sea';
import {air} from './air.js?v=ctrl3';
import {dial} from './dial.js?v=copy1';
let mode=hill?'clear':'snow',hour=hill?15:20;
try{const a=JSON.parse(localStorage.getItem('yxr.weather2'));if(!new URLSearchParams(location.search).has('sunny')&&a&&['snow','rain','clear','fog','storm','blizzard'].includes(a.mode)&&Number.isFinite(a.hour)){mode=a.mode;hour=a.hour}}catch{}
document.querySelector('#cold').onclick=()=>showDrink(0);
if(sea){document.querySelector('.identity small').textContent='汐见海边站';document.title='汐见海边站 · 异乡人';canvasLabel()}
function canvasLabel(){document.querySelector('#world').setAttribute('aria-label','汐见海边站')}
import * as T from './three.js';
import {OrbitControls} from './OrbitControls.js?v=p23a';
import {Reflector} from './Reflector.js?v=p23a';
import {shop} from './shop.js?v=copy1';
import {street} from './street.js?v=copy1';
import {ui} from './ui.js?v=shelf1';
const canvas=document.querySelector('#world'), V=(...a)=>new T.Vector3(...a);
function classic(){try{localStorage.removeItem('yxr.rain')}catch{}location.assign('../?classic=1')}
const view=ui(flag=>toggle?.(flag),()=>reset(),classic);
let toggle,reset;
try{init()}catch(e){console.error(e);view.fail()}
function init(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
 const town=new T.Scene(),coast=new T.Scene();let scene=town;const cam=new T.PerspectiveCamera(36,1,.045,170),control=new OrbitControls(cam,canvas);
 const target=V(0,1.45,0),home=()=>V(.19,.64,1).normalize().multiplyScalar(Math.max(24,22/cam.aspect)).add(target);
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
 const road=new Reflector(new T.PlaneGeometry(16,16,16,16),{textureWidth:1536,textureHeight:1536,clipBias:.002});road.rotation.x=-Math.PI/2;road.position.y=.005;town.add(road);
 const time={value:0};road.material.uniforms.clockRain=time;road.material.uniforms.wetGround={value:0};
 // Mip-filtered grain anchored to the street, not the camera or reflected UVs.
 const grit=new Uint8Array(128*128);let seed=163;
 for(let i=0;i<grit.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;grit[i]=seed>>>24}
 const grainMap=new T.DataTexture(grit,128,128,T.RedFormat);
 grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping;grainMap.generateMipmaps=true;
 grainMap.minFilter=T.LinearMipmapLinearFilter;grainMap.magFilter=T.LinearFilter;grainMap.needsUpdate=true;
 Object.assign(road.material.uniforms,T.UniformsUtils.clone(T.UniformsLib.fog),{grainMap:{value:grainMap}});
 road.material.fog=true;road.material.vertexColors=true;
 road.material.vertexShader=`
   uniform mat4 textureMatrix;
   varying vec4 vUv;
   varying vec2 groundXZ;
   varying vec3 tone;
   #include <common>
   #include <fog_pars_vertex>
   #include <logdepthbuf_pars_vertex>
   void main(){
     tone=color.rgb;
     groundXZ=(modelMatrix*vec4(position,1.)).xz;
     vUv=textureMatrix*vec4(position,1.);
     vec4 mvPosition=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
     #include <logdepthbuf_vertex>
   }`;
 road.material.fragmentShader=`
   uniform sampler2D grainMap,tDiffuse;
   uniform float clockRain,wetGround;
   uniform vec3 asphaltTint;
   varying vec4 vUv;
   varying vec2 groundXZ;
   varying vec3 tone;
   #include <fog_pars_fragment>
   #include <logdepthbuf_pars_fragment>
   void main(){
     #include <logdepthbuf_fragment>
     vec2 q=groundXZ;
     float grain=texture2D(grainMap,q*.43).r-.5;
     float pool=sin(q.x*3.8+sin(q.y*2.4))*sin(q.y*2.5);
     vec2 p=vUv.xy/vUv.w;
     p.y+=.005*grain+.002*wetGround*sin(q.y*25.+clockRain*3.)*(1.-smoothstep(.04,.22,fwidth(q.y)));
     vec3 reflected=texture2D(tDiffuse,p).rgb;
     vec2 fade=1.-smoothstep(vec2(4.),vec2(8.),abs(q));
     float strength=fade.x*fade.y*(.074+wetGround*(.49+.19*pool));
     gl_FragColor=vec4(asphaltTint*tone+strength*(reflected+grain*.012),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
   }`;
 const random=()=>16*Math.random()-8;
 let wet=false;
 const ripples=new T.InstancedMesh(new T.RingGeometry(.93,1,24),new T.MeshBasicMaterial({color:0xb0dfff,transparent:true,depthWrite:false,opacity:.35}),90);
 const fade=new T.InstancedBufferAttribute(new Float32Array(90),1);ripples.geometry.setAttribute('fade',fade);
 ripples.material.onBeforeCompile=s=>{s.vertexShader='attribute float fade; varying float strength;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrength=fade;');s.fragmentShader='varying float strength;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=strength;\n#include <opaque_fragment>')};
 ripples.frustumCulled=false;town.add(ripples);const ring=new T.Object3D();ring.rotation.x=-Math.PI/2;
 const rings=Array.from({length:90},()=>({position:V()}));
 const starsGeo=new T.BufferGeometry().setFromPoints(Array.from({length:900},()=>V(Math.random()-.5,Math.random()*.65+.04,Math.random()-.5).normalize().multiplyScalar(78)));
 const stars=new T.Points(starsGeo,new T.PointsMaterial({size:.12,transparent:true,opacity:.8,fog:false}));scene.add(stars);
 const pavement=surface(town,false),platform=surface(coast,true);
 arcade(coast,8,3.25);let snow=0,water=0,summer,disposeDial;
 const filmRoll=film(canvas,()=>renderer.render(scene,cam));
 const bridge=vestibule(town,coast,false);let alley,shortcut;returnway(town,5.3);
 function buildCafe(){const w=bloom(cam);w.pages=terracePair(w.scene,coast);arcade(w.scene,11,4.8);alley=vestibule(coast,w.scene,true);returnway(w.scene,4.8);shortcut=vestibule(town,w.scene,true,true);return w}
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
 wet=mode==='rain'||mode==='storm';stars.material.opacity=.83*(1-T.MathUtils.smoothstep(Math.sin((hour-6)*Math.PI/12),-.43,-.05));stars.visible=mode==='clear'&&stars.material.opacity>.002;ripples.visible=wet;
 if(hill)renderer.toneMappingExposure=1.05;renderer.toneMapping=sea?T.NoToneMapping:T.ACESFilmicToneMapping;if(!sea&&!hill){scene.fog=new T.Fog(0x607492,18,95);renderer.toneMappingExposure=mode==='snow'?1.32:1.16}}
 if(hill){summer=buildCafe();scene=summer.scene;scene.add(stars)}enterClimate();
 const veilColor=new T.Color();
 function distanceLight(){
  // Stars are directions, not fixed objects a few streets away.
  stars.position.copy(cam.position);
  if(sea||hill)return;
  const fog=town.fog,dist=cam.position.distanceTo(target);
  const approach=Math.max(0,dist-12);
  // Hold the near field clear at portrait zoom, without clearing the skyline.
  fog.near=approach+(mode==='fog'?4:9);
  fog.far=approach+({fog:32,storm:58,blizzard:42,snow:78,rain:72}[mode]||105);
  const altitude=Math.sin((hour-6)*Math.PI/12),day=T.MathUtils.smoothstep(altitude,-.24,.36);
  const gold=1-T.MathUtils.smoothstep(Math.abs(altitude),.015,.43);
  fog.color.setHex(0x293955).lerp(veilColor.setHex(0xb7daeb),day)
   .lerp(veilColor.setHex(hour<12?0xffc4ae:0xff9a68),gold*.74)
   .lerp(veilColor.setHex(0xb2bfcc).multiplyScalar(.13+.87*day),({rain:.51,snow:.45,fog:.82,storm:.85,blizzard:.92}[mode]||0));
 }
 function weather(dt,t){time.value=wet?t:0;if(!wet)return;
  rings.forEach((m,i)=>{const phase=(t*1.6+i*.237)%1;if(m.p==null||phase<m.p)m.position.set(random()*.96,.025,3.1+Math.random()*4.6);m.p=phase;ring.position.copy(m.position);ring.scale.setScalar(.02+phase*.19);ring.updateMatrix();ripples.setMatrixAt(i,ring.matrix);fade.setX(i,1-phase)});fade.needsUpdate=ripples.instanceMatrix.needsUpdate=true
 }
 let inside=false,travel=null,opening=0,yaw=0,pitch=0,targetYaw=0,targetPitch=0,first=true;
 let roaming=false,hoverFallback=false,lastHover=null;
 const modeButton=document.querySelector('#roam');
 const place=()=>sea?'sea':(hill?'cafe':'shop')+(inside?'In':'');
 const stridePad=stride(cam,place,()=>!!(travel||journey||pendingRoute||document.querySelector('dialog[open]')));
 const reticle=document.createElement('i');reticle.id='reticle';reticle.setAttribute('aria-hidden','true');document.body.append(reticle);
 const isLocked=()=>document.pointerLockElement===canvas;
 function lockLook(){if(!roaming||matchMedia('(pointer:coarse)').matches)return;if(!canvas.requestPointerLock){hoverFallback=true;return}try{const r=canvas.requestPointerLock();if(r?.catch)r.catch(()=>{hoverFallback=true})}catch{hoverFallback=true}}
 function unlockLook(){hoverFallback=false;lastHover=null;if(document.pointerLockElement)try{document.exitPointerLock?.()}catch{}}
 document.addEventListener('pointerlockchange',()=>{const on=isLocked();if(on)hoverFallback=false;document.body.classList.toggle('lookLocked',on)});
 document.addEventListener('pointerlockerror',()=>{if(roaming)hoverFallback=true});
 function snapAim(){targetYaw=yaw;targetPitch=pitch;aim()}
 function onFoot(){control.enabled=false;yaw=stridePad.home();pitch=inside&&hill?-.13:-.06;cam.fov=78;snapAim()}
 function switchView(flag,fromMouse=false){roaming=flag;modeButton.textContent=flag?'俯瞰':'散步';modeButton.setAttribute('aria-pressed',String(flag));stridePad.show(flag);document.body.classList.toggle('roaming',flag);if(!flag)unlockLook();reset();if(flag&&fromMouse){lockLook();hint('移动鼠标转向 · WASD 行走 · ESC 释放鼠标')}}
 modeButton.onclick=e=>{if(!travel&&!journey)switchView(!roaming,e.pointerType!=='touch'&&!matchMedia('(pointer:coarse)').matches)};
 let streetPos;const door=document.getElementById('door');
 const bindBooks=()=>jackets([...interactive,...pierHits]).catch(()=>document.addEventListener('online',bindBooks,{once:true}));bindBooks();
 const eye=V(0,1.74,-.75),gate=V(0,1.85,3.5),look=V(0,1.64,-4.5);
 function aim(){cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0);cam.updateProjectionMatrix()}
 function cafeFov(){return cam.aspect<.85?78:55}
 function stationEye(){return cam.aspect<1.25?V(-2.8,3.55,Math.min(24,3.25+6.4/cam.aspect)):V(-2.8,3.55,12.8)}
 function stationLook(){return V(-2.8,1.4,0)}
 function cafeEye(){return cam.aspect<.85?V(2.6,3.25,Math.max(11.5,5.5/cam.aspect)):V(3.3,2.85,8.8)}
 // Keep the requested orbit separate from collision correction so climbing a roof never changes zoom.
 const requested=V(),rendered=V();let guarded=false;
 function orbit(){
  if(guarded&&hill&&cam.position.equals(rendered))cam.position.copy(requested);
  control.update();guarded=hill;
  if(guarded){requested.copy(cam.position);protect(cam.position);rendered.copy(cam.position);cam.lookAt(control.target)}
 }
 function outside(pos=home()){
  guarded=false;
  control.enabled=true;control.minAzimuthAngle=-Infinity;control.maxAzimuthAngle=Infinity;
  control.minPolarAngle=.15;
  if(hill){cam.fov=cafeFov();cam.position.copy(cafeEye());control.target.set(-.25,1.55,.25);control.maxDistance=30;control.minDistance=7.4;control.maxPolarAngle=1.46;orbit();cam.updateProjectionMatrix();return}if(sea){cam.fov=cam.aspect<1.25?71:51;cam.position.copy(stationEye());control.target.copy(stationLook());control.maxDistance=34;control.minDistance=6.1;control.maxPolarAngle=1.48;control.update();cam.updateProjectionMatrix();return}control.maxDistance=155;control.minDistance=3;control.maxPolarAngle=1.52;cam.fov=36;cam.position.copy(pos);control.target.copy(target);control.enabled=true;control.update();cam.updateProjectionMatrix()}
 if(hill)outside();else if(sea){outside();if(new URLSearchParams(location.search).has('bench')){cam.fov=cam.aspect<1?51:43;cam.position.set(-3.61,1.06,2.76);control.minDistance=1.45;control.target.set(-3.9,.89,.49);control.update();cam.updateProjectionMatrix()}door.querySelector('span').textContent='查看时刻表'}
 const room=V(.65,1.59,-.85),threshold=V(.65,1.6,1.05),streetGate=V(.65,1.8,3.75);
 const counterLook=V(-.53,1.36,-2.13),shopLook=V(-.25,1.55,.25);
 const snap=document.querySelector('#snap'),tips=document.querySelector('#roomTips');snap.onclick=()=>filmRoll.shoot();
 function sit(){cam.position.copy(room);cam.lookAt(counterLook);cam.rotation.order='YXZ';cam.rotation.setFromQuaternion(cam.quaternion,'YXZ');pitch=cam.rotation.x;yaw=cam.rotation.y;cam.fov=78;snapAim()}
 reset=()=>{if(travel||journey)return;if(roaming)onFoot();else if(!inside)outside();else if(hill)sit();else{cam.position.copy(eye);yaw=pitch=0;cam.fov=78;snapAim()}};
 function cafeRoom(now){
  const j=travel,u=reduced?1:Math.min(1,Math.max(0,(now-j.start)/2250)),v=inside?1-u:u;
  const a=smooth(v/.42),b=smooth((v-.42)/.27),c=smooth((v-.69)/.31);
  cam.position.lerpVectors(streetPos,streetGate,a).lerp(threshold,b).lerp(room,c);
  if(v<.42)protect(cam.position,false);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(streetPos,shopLook,cam.up));
  q.slerp(new T.Quaternion(),a);const end=inside?j.rot:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(room,counterLook,cam.up));
  cam.quaternion.copy(q.slerp(end,smooth((v-.82)/.18)));cam.fov=T.MathUtils.lerp(cafeFov(),inside?j.fov:78,smooth(v));cam.updateProjectionMatrix();
  opening=smooth((v-.44)/.23)*(1-smooth((v-.90)/.1));
  if(u===1){travel=null;inside=!inside;door.disabled=false;opening=0;control.enabled=!inside;if(inside)sit();else{control.target.copy(shopLook);control.update()}view.inside(inside);labels();if(inside!==!!history.state?.inside)toggle(true)}
 }
 toggle=(fromHistory=false)=>{if(journey)return;if(sea){if(!fromHistory)view.open("archives");return}if(travel||document.querySelector('#reader').open)return;
 if(roaming){
  if(!inside)streetPos=hill?cafeEye():home();
  const x=hill?.65:0,z=hill?.14:.89;
  if(Math.abs(cam.position.x-x)>(hill?.54:.92)||Math.abs(cam.position.z-z)>2.6){
   if(fromHistory){inside=!!history.state?.inside;onFoot();labels();view.inside(inside)}else hint('靠近店门，朝门走就能穿过');return
  }
  stridePad.stop();door.disabled=true;
  travel={foot:true,start:performance.now(),from:cam.position.clone(),to:V(x,inside?1.61:hill?1.59:1.74,inside?(hill?.76:z+1.2):hill?-.85:-.75),rot:cam.quaternion.clone(),fov:cam.fov};
  if(!fromHistory)history.replaceState({inside:!inside,foot:true},'');
  const pending=travel;setTimeout(()=>{if(travel===pending)frameOnce()},1300);return
 }
 if(!fromHistory){if(inside){if(history.state?.revisit||history.state?.foot)history.replaceState({},'');else{history.back();return}}else history.pushState({inside:true},'')}
 if(hill){endEgg();tips.hidden=true}if(!inside)streetPos=cam.position.clone();door.disabled=true;control.enabled=false;travel={rot:cam.quaternion.clone(),start:performance.now(),from:cam.position.clone(),at:cam.getWorldDirection(V()).multiplyScalar(4).add(cam.position),fov:cam.fov};
 const run=travel;setTimeout(()=>{if(run===travel)frameOnce()},hill?2350:1550)};
 function frameOnce(){cam.userData.shopOrbit=false;move(performance.now());cam.updateMatrixWorld();if(hill)summer.tick(0,performance.now()/1000,mode,hour,snow,water,egg,age,opening);else doors(opening,performance.now()/1000);renderer.render(scene,cam)}
 function move(now){if(travel.foot){
  const j=travel,u=reduced?1:Math.min(1,Math.max(0,(now-j.start)/1150)),v=smooth((u-.22)/.59);
  opening=smooth(u/.32)*(1-smooth((u-.78)/.22));cam.position.lerpVectors(j.from,j.to,v);
  cam.quaternion.copy(j.rot).slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),inside?Math.PI:0),smooth(u/.68));
  if(u===1){inside=!inside;travel=null;opening=0;door.disabled=false;yaw=inside?0:Math.PI;pitch=0;snapAim();view.inside(inside);labels();stridePad.stop();if(inside!==!!history.state?.inside)toggle(true)}return
 }if(hill)return cafeRoom(now);const {start,from,at,fov}=travel,u=Math.min(1,(now-start)/1450),split=inside?.55:.45,a=smooth(Math.min(1,u/split)),b=smooth(Math.max(0,(u-split)/(1-split)));cam.position.lerpVectors(from,gate,a).lerp(inside?streetPos:eye,b);cam.lookAt(at.clone().lerp(look,a).lerp(inside?target:look,b));cam.fov=T.MathUtils.lerp(fov,inside?36:78,smooth(u));cam.updateProjectionMatrix();opening=inside?1-b:a;if(u===1){inside=!inside;travel=null;door.disabled=false;if(inside)reset();else outside(streetPos);view.inside(inside);if(inside!==!!history.state?.inside)toggle(true)}}
 const mail=[envelope(town,false),envelope(coast,true)];
 const ray=new T.Raycaster(),fingers=new Map();let tap=null,dist=0;
 function pick(e){const cx=isLocked()?innerWidth/2:e.clientX,cy=isLocked()?innerHeight/2:e.clientY;ray.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},cam);if(hill){const spots=summer.hits.filter(o=>!!o.userData.indoor===inside);let near=inside?26:15,key;for(const h of spots){const p=h.getWorldPosition(V()).project(cam),d=Math.hypot((1+p.x)*innerWidth/2-cx,(1-p.y)*innerHeight/2-cy);if(Math.abs(p.z)<1&&d<near){near=d;key=h.userData.action}}return key||ray.intersectObjects(spots,false)[0]?.object.userData.action}if(sea||inside){
   const letter=mail[+sea],pt=letter.position.clone().project(cam);
   const firstHit=ray.intersectObjects(sea?pierHits:interactive,false)[0];
   const envelopeHit=ray.intersectObject(letter,false)[0];
   if(Math.abs(pt.z)<1&&((envelopeHit&&(!firstHit||envelopeHit.distance<firstHit.distance))||(!firstHit&&Math.hypot((pt.x+1)*innerWidth/2-cx,(1-pt.y)*innerHeight/2-cy)<18)))return sea?'reply':'letter';
  }return ray.intersectObjects(sea?pierHits:interactive,false).find(h=>sea?true:inside?h.point.z<.8||h.object.userData.action==='enter':h.point.z>.75)?.object.userData.action}
 const slip=document.createElement('output');slip.id='bookSlip';slip.hidden=true;document.body.append(slip);
 function previewBook(e){
  const key=pick(e),title=key?.startsWith('book:')&&(sea?pierHits:interactive).find(o=>o.userData.action===key)?.userData.title;
  slip.hidden=!title;if(title)slip.textContent=title;
 }
 function interact(k){if(!k)return false;unlockLook();if(k==='daily')view.open('daily');else if(k==='ticket')memoryPhoto();else if(k==='letter'||k==='reply')readNote(k);else if(k==='enter')toggle();else if(k?.startsWith("drink:"))showDrink(+k.slice(6));else view.open(k);return true}
 document.addEventListener('mousemove',e=>{
  if(!isLocked()||travel||journey||(!inside&&!roaming))return;
  targetYaw-=e.movementX*.0024;
  targetPitch=T.MathUtils.clamp(targetPitch-e.movementY*.002,-1.12,1.12);
  if(!hill&&(sea||inside))previewBook(e);
 });
 canvas.addEventListener('lostpointercapture',()=>slip.hidden=true);
 canvas.addEventListener('pointerleave',()=>{slip.hidden=true;lastHover=null});
 canvas.addEventListener('pointerdown',e=>{
  if(isLocked()){
   if(e.button===2){unlockLook();return}
   if(e.button===0&&!travel&&!journey)interact(pick(e));
   return;
  }
  if(!journey&&!travel&&!hill&&(sea||inside))previewBook(e);
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType});
  tap=fingers.size===1?{x:e.clientX,y:e.clientY,type:e.pointerType,button:e.button}:null;dist=0;
 });
 canvas.addEventListener('pointermove',e=>{
  if(isLocked())return;
  const last=fingers.get(e.pointerId);
  if(!last){
   if(!hill&&!travel&&!journey&&(sea||inside))previewBook(e);
   canvas.style.cursor=pick(e)?'pointer':'grab';
   if(hoverFallback&&roaming&&!travel&&!journey&&e.pointerType==='mouse'&&!document.querySelector('dialog[open]')){
    if(lastHover){
     targetYaw-=(e.clientX-lastHover.x)*.0032;
     targetPitch=T.MathUtils.clamp(targetPitch-(e.clientY-lastHover.y)*.0025,-1.12,1.12);
    }
    lastHover={x:e.clientX,y:e.clientY};
   }
   return;
  }
  const dx=e.clientX-last.x,dy=e.clientY-last.y;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType});
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7){tap=null;slip.hidden=true;}
  if((!inside&&!roaming)||travel||journey)return;
  if(fingers.size===1){
   // Standard 3D game camera look: swipe right -> look right, swipe up -> look up.
   const sx=e.pointerType==='touch'?.0052:.0045,sy=e.pointerType==='touch'?.0044:.0038;
   targetYaw-=dx*sx;
   targetPitch=T.MathUtils.clamp(targetPitch-dy*sy,-1.12,1.12);
  }else{
   const [a,b]=fingers.values(),d=Math.hypot(a.x-b.x,a.y-b.y);
   if(dist)cam.fov=T.MathUtils.clamp(cam.fov*dist/d,55,105);
   dist=d;aim();
  }
 });
 canvas.addEventListener('pointerup',e=>{
  fingers.delete(e.pointerId);
  if(isLocked()){tap=null;return}
  if(tap&&!travel&&!journey&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<9){
   const k=pick(e);
   if(!interact(k)&&roaming&&tap.type==='mouse'&&tap.button===0)lockLook();
  }
  tap=null;
 });
 canvas.addEventListener('pointercancel',()=>{tap=null;fingers.clear()});
 canvas.addEventListener('contextmenu',e=>{if(roaming)e.preventDefault()});
 canvas.addEventListener('wheel',e=>{if((inside||roaming)&&!travel){e.preventDefault();cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.03,55,105);aim()}},{passive:false});
 addEventListener('resize',()=>{size();if(!roaming&&!journey&&!inside&&!travel&&!document.querySelector("#reader").open)cam.updateProjectionMatrix()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();view.fail()});canvas.addEventListener('webglcontextrestored',()=>location.reload());
 const passer=walkers(town);
 const streetEgg=keepsakes(town,false),pierEgg=keepsakes(coast,true);
 const el=id=>document.getElementById(id),note=el('eggNote');
 let noteId=0,request=null,pressed=false;
 const fold=note.querySelector('button');
 fold.addEventListener('pointerdown',()=>{pressed=true});
 fold.addEventListener('pointercancel',()=>{pressed=false});
 fold.addEventListener('click',e=>{if(e.detail>0&&!pressed)e.preventDefault();pressed=false});
 note.addEventListener('close',()=>{if(note.open)return;pressed=false;noteId++;request?.abort();request=null});
 async function readNote(key){
  if(note.open)return;
  pressed=false;request?.abort();
  const id=++noteId,h=note.querySelector('h3'),body=note.querySelector('p');
  h.textContent=key==='letter'?'写给总在雨夜推门进来的人':'留在汐见站长椅上的回信';body.textContent='正在拆开信封…';note.showModal();note.scrollTop=0;
  const ctl=request=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
  try{
   const res=await fetch(key==='letter'?'./letter.txt':'./reply.txt',{cache:'no-cache',redirect:'error',signal:ctl.signal});
   if(!res.ok||res.headers.get('content-type')?.includes('text/html'))throw Error();
   const lines=(await res.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trimEnd().split('\n');
   if(id!==noteId||!note.open)return;
   if(lines.length>1)h.textContent=lines.shift().trim()||h.textContent;
   body.textContent=lines.join('\n').replace(/^\n+/,'')||'信纸上还没有字。';
  }catch{if(id===noteId&&note.open)body.textContent='信纸被风吹远了一点，请稍后再拆一次。'}finally{clearTimeout(timer)}
 }

 const spots={pause:[0,1,5.65],boat:[-3.9,.84,.35],pages:[-2.13,1.03,1.68],wing:[1.5,1.16,1.68],gust:[0,1,2],flies:[2,1,2],pass:[0,1,5.65],heart:[1.945,1.83,.741],steps:[.26,.03,5.35],wait:[-3.9,.84,.35],cups:[-1.1,.62,.23],scarf:[-1.15,.41,.28],lastTrain:[2.48,1.264,-1.366],fireworks:[-1,4,-17]};
 const dayTime=()=>hour>=6&&hour<18;
 const keys=()=>hill?(dayTime()?(mode==='clear'?['pages','wing','gust']:['gust']):['flies']):sea?[dayTime()?'boat':'wait','cups','scarf','lastTrain','fireworks']:[dayTime()?'pause':'pass','heart','steps'];
 const people=['pause','pass','boat','wait','pages'];
 const seen=new Set();let egg='',age=0,delay=7+Math.random()*6;
 function endEgg(){passer(-1,mode,hour);chooseEgg('off');egg='';age=0;streetEgg('',0);pierEgg('',0);delay=26+Math.random()*32}
 function play(key){if(journey||travel)return;endEgg();seen.add(key);egg=key;chooseEgg(['wait','pass'].includes(key)?'on':'off')}
 function encounter(dt){
  if((hill&&inside)||journey||travel||document.hidden||document.querySelector('dialog[open]'))return 0;
  if(!egg&&(delay-=dt)<=0){
   const possible=keys().filter(k=>{if((['pass','pause'].includes(k)&&document.body.dataset.walkers!=='ready')||(['wait','boat','pages'].includes(k)&&document.body.dataset.seat!=='ready')||seen.has(k)||inside&&k!=='heart'||k==='steps'&&!['snow','blizzard'].includes(mode)||['fireworks','lastTrain'].includes(k)&&hour>=6&&hour<18)return false;
    return inSight(scene,cam,k,spots[k])});
   if(possible.length)play(drawEgg(possible));else delay=3;
  }
  if(egg){age+=people.includes(egg)?eggStep:dt;if(age>=({fireworks:22,pass:10,wait:24,boat:20,pause:16,pages:22}[egg]||12))endEgg();else if(!hill)(sea?pierEgg:streetEgg)(egg,age)}return dt;
 }
 const walk=document.querySelector('#walk'),veil=document.querySelector('#veil');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let journey=null;
 const directSign=el('directRoute'),next=el('hillRoute'),album=el('myFilm');album.onclick=()=>filmRoll.album();
 function memoryPhoto(){if(note.open)return;pressed=false;request?.abort();noteId++;note.scrollTop=0;note.querySelector('h3').textContent='花日和 · 留给风的座位';note.querySelector('p').textContent='信封里的车票背面，有一行被深烘咖啡洇开的小字，墨迹已经很淡了。\n\n「上次在汐见站，我们错过了那班末班车，以为错过就是告别。\n今天我比约定早到了一班，把窗边晒得到太阳的位置占了下来。\n\n桌上的茶凉了又续过一次，风把书页吹翻了好几章，绣球花也开过了一季。\n捕风的人总说风抓不住——可如果此刻你正好路过这条海边小路，\n推开门，我还坐在这里。」';note.showModal()}
 function crossHill(){hill=!hill;sea=!hill;scene=hill?summer.scene:coast;scene.add(stars);sky(mode,hour);labels();delay=9;history.replaceState(history.state,'',hill?'?place=cafe':'?place=sea')}
 function labels(){directSign.hidden=sea||inside;directSign.textContent=hill?'← 便利店':'← 花日和';snap.hidden=!hill;tips.hidden=!hill||!inside;next.hidden=inside||(!sea&&!hill);next.textContent=hill?'← 汐见站':'花日和 →';album.hidden=!hill;const title=hill?'花日和 · 拾光喫茶':sea?'汐见海边站':'雨夜便利店';document.title=title+' · 异乡人';document.querySelector('.identity small').textContent=title;canvas.setAttribute('aria-label',title);if(hill)next.textContent='汐见站 →';walk.textContent=sea?'← 便利店':'汐见站 →';door.querySelector('span').textContent=hill?(inside?'回到露台':'推门进店'):sea?'查看归档时刻':inside?'回到街角':'推门避雨'}labels();
 function swap(next){endEgg();delay=7+Math.random()*6;sea=next;scene=sea?coast:town;scene.add(stars);sky(mode,hour);labels();history.replaceState(history.state,'',sea?'?place=sea':'./')}
 const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
 const hot=new WeakSet(),preparing=new Map();hot.add(scene);
 function prepare(dest){
  if(hot.has(dest))return Promise.resolve();if(preparing.has(dest))return preparing.get(dest);
  const old=renderer.toneMapping;renderer.toneMapping=dest===coast?T.NoToneMapping:T.ACESFilmicToneMapping;
  let task;
  try{task=renderer.compileAsync(dest,cam)}catch(e){task=Promise.reject(e)}finally{renderer.toneMapping=old}
  const done=task.then(()=>hot.add(dest)).catch(e=>console.warn('route warmup',e)).finally(()=>preparing.delete(dest));preparing.set(dest,done);return done;
 }
 function ahead(){const here=scene;setTimeout(()=>{
  if(scene!==here||journey||travel||document.hidden)return;
  if(!sea){prepare(coast);if(!hill&&!summer)setTimeout(()=>{if(scene===here&&!journey&&!travel&&!summer&&!document.hidden){summer=buildCafe();prepare(summer.scene)}},2800);return}
  if(!summer)summer=buildCafe();prepare(summer.scene).then(()=>{if(sea&&!journey)prepare(town)});
 },950)}
 let pendingRoute=false;
 async function depart(cafe,direct=false){
  if(inside||travel||journey||pendingRoute)return;
  stridePad.stop();pendingRoute=true;const button=direct?directSign:cafe?next:walk;button.setAttribute('aria-busy','true');
  try{
   if(cafe&&!summer)summer=buildCafe();
   const dest=direct?(hill?town:summer.scene):sea?(cafe?summer.scene:town):coast;
   await Promise.race([prepare(dest),new Promise(resolve=>setTimeout(resolve,1800))]);
   if(inside||travel||journey||document.querySelector('dialog[open]'))return;
   const foot=roaming;leaveFoot();endEgg();const reverse=cafe?hill:sea,dir=reverse?-1:1;
   const change=()=>direct?shortcutSwap():cafe?crossHill():swap(!sea);
   const centre=direct?0:cafe?8:17,z=direct?5.3:cafe?3.25:5.3;
   const convert=p=>direct?V(p.x+11,p.y,p.z+.5):cafe?V(19-p.x,p.y,8.05-p.z):V(p.x+33,p.y,p.z+2.05);
   const townSpace=p=>V(-11-p.x,p.y,10.6-p.z);const start=reverse?convert(cam.position):direct?townSpace(cam.position):cam.position.clone();
   const finish=dest===town?home():dest===coast?stationEye():cafeEye();
   if(!foot&&dest===summer?.scene)protect(finish);
   const lookAt=dest===town?target:dest===coast?stationLook():shopLook;
   if(foot)finish.copy(direct?V(-5.3,hill?1.64:1.55,hill?5.3:4.8):dest===town?V(6,1.64,5.3):dest===summer?.scene?V(4.7,1.55,4.8):V(cafe?2:-6,1.55,3.25));
   const far=reverse?(direct?townSpace(finish):finish):convert(finish),at=x=>V(centre+dir*x,1.55,z);
   // Work in the corridor frame. Both end curves run from rest to the
   // same horizontal velocity, with zero acceleration at the straight.
   const speed=2.48;
   function approach(point,side){
    const available=side*dir*(point.x-centre);
    const span=foot?T.MathUtils.clamp(available-1.45,2.18,5.25):cafe?5.25:side*dir<0?8.36:6.04;
    const join=at(side*span),distance=point.distanceTo(join);
    const time=foot ? .46+distance*.32:Math.min(3.34,1.95+.039*distance);
    function sample(u){
     const p=point.clone().lerp(join,u*u*u*(10+u*(-15+6*u)));
     p.x+=side*dir*speed*time*u*u*u*(1-u)*(4-3*u);
     return p;
    }
    return {span,time,sample};
   }
   const entry=approach(start,-1),exit=approach(far,1),walkTime=(entry.span+exit.span)/speed;
   const lastQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(finish,lookAt,cam.up));
   // Choose the turn once, not against a moving, bobbing quaternion. A
   // backwards-facing walker can turn before starting down a short ramp.
   const from=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
   const to=new T.Euler().setFromQuaternion(lastQ,'YXZ');
   const forward=(hill?-1:1)*(direct?-1:1)*dir;
   const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
   from.y=angle(from.y+forward*Math.PI/2);
   to.y=angle(to.y+(dest===summer?.scene?-1:1)*(direct?-1:1)*dir*Math.PI/2);
   const turn=Math.max(entry.time,Math.hypot(from.x,from.y)*(reduced?1.09:.98));
   const lead=Math.max(0,turn-entry.time-Math.max(0,entry.span-1)/speed);
   const gate=direct?shortcut:cafe?alley:bridge;
   journey={entry,exit,walkTime,speed,at,gate,cafe,direct,dir,foot,change,dest,elapsed:0,lead,turn,from,to,fov:cam.fov};
   control.enabled=false;document.body.classList.add('walking');
  }finally{pendingRoute=false;button.removeAttribute('aria-busy')}
 }
 function shortcutSwap(){hill=!hill;sea=false;scene=hill?summer.scene:town;scene.add(stars);sky(mode,hour);labels();delay=9;history.replaceState(null,'',hill?'?place=cafe':'./')}
 directSign.onclick=()=>depart(true,true);next.onclick=()=>depart(true);walk.onclick=()=>depart(false);
 function transit(j,dt){
  const {cafe,dir,entry,exit,walkTime,speed}=j;
  const total=entry.time+walkTime+exit.time,t=T.MathUtils.clamp((j.elapsed+=dt)-j.lead,0,total);
  const along=(t-entry.time)*speed-entry.span;
  const p=t<entry.time?entry.sample(t/entry.time):
    along>exit.span?exit.sample(Math.max(0,(total-t)/exit.time)):j.at(along);
  if(along>=0&&scene!==j.dest)j.change();
  const a=smooth(t/entry.time),b=smooth((t-entry.time-walkTime)/exit.time);
  const stride=reduced?0:a*(1-b),phase=along*4.35;
  p.y+=j.gate.height(p.x-(j.direct?0:cafe?8:17))*a*(1-b)+.012*Math.sin(phase)*stride;p.z+=.016*Math.sin(.5*phase)*stride;
  if(j.direct){p.x=-11+(hill?p.x:-p.x);p.z=hill?p.z-.5:10.6-p.z}
  else if(hill){p.x=19-p.x;p.z=8.05-p.z}
  else if(sea&&!cafe){p.x-=33;p.z-=2.05}
  if(hill&&!j.foot&&p.x>-3.32&&p.x<4.13)protect(p,false);
  cam.position.copy(p);
  const direction=dir*(hill?-1:1)*(j.direct?-1:1);
  const inTurn=1-smooth(j.elapsed/j.turn),outTurn=j.foot?0:b;
  const glance=cafe&&!j.direct&&!reduced&&sea?.135*Math.sin(Math.PI*T.MathUtils.clamp(-dir*along/4,0,1))**2:0;
  cam.rotation.set(j.from.x*inTurn+j.to.x*outTurn+(-.015+.002*Math.cos(phase))*stride-glance*.24,
   -direction*(Math.PI/2+glance)+j.from.y*inTurn+j.to.y*outTurn,
   j.from.z*inTurn+j.to.z*outTurn,'YXZ');
  const finalFov=j.dest===town?36:j.dest===coast?(cam.aspect<1.25?71:51):cafeFov();
  const laneFov=reduced?64:cam.aspect<.85?75:68;
  cam.fov=j.foot?j.fov:T.MathUtils.lerp(T.MathUtils.lerp(j.fov,laneFov,a),finalFov,b);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(t===total){
   journey=null;document.body.classList.remove('walking');
   // Consume residual orbit inertia before outside() sets the exact pose.
   if(control.enableDamping){control.enableDamping=false;control.update();control.enableDamping=true}
   outside();labels();
   if(j.foot){switchView(true);cam.position.copy(p);cam.fov=j.fov;yaw=-direction*Math.PI/2;pitch=0;snapAim()}
   cam.updateMatrixWorld();ahead();
  }
 }
 function leaveFoot(){if(!roaming)return;unlockLook();roaming=false;stridePad.show(false);document.body.classList.remove('roaming');modeButton.textContent='散步';modeButton.setAttribute('aria-pressed','false')}
 const anchor=V();
 function pin(button,x,y,z){
  const p=anchor.set(x,y,z).project(cam),u=Math.round((1+p.x)*innerWidth/2),v=Math.round((1-p.y)*innerHeight/2);
  const hide=!Number.isFinite(u+v)||Math.abs(p.z)>1||u<12||u>innerWidth-12||v<38||v>innerHeight-42;
  if(button.hidden!==hide)button.hidden=hide;
  if(!hide&&button._xy!==u+':'+v){button._xy=u+':'+v;button.style.left=u+'px';button.style.top=v+'px'}
 }
 function hint(text){const h=el('walkHint');h.textContent=text;h.hidden=false;clearTimeout(h.timer);h.timer=setTimeout(()=>h.hidden=true,2400)}
 function footStep(dt){
  const p=cam.position,before=p.z,px=p.x;stridePad.tick(dt,yaw);if(hill&&!inside&&before<.96&&p.z>before&&p.x>.12&&p.x<1.34)p.x=Math.max(.12,p.x-(p.z-before)*3.5);
  if(travel||journey||pendingRoute||document.querySelector('dialog[open]'))return;
  if(!sea&&Math.abs(p.x-(hill?.65:0))<(hill?.46:.84)){
   const dz=p.z-before;
   if(inside?dz>0&&p.z>=(hill?-.53:.22):dz<0&&p.z<=(hill?.64:1.46)){toggle();return}
  }
  if(inside)return;
  if(p.x<px){if(!sea&&p.x< -6.32&&Math.abs(p.z-(hill?4.8:5.3))<.76)depart(true,true);else if(sea&&p.x< -8.35&&Math.abs(p.z-3.25)<.76)depart(false)}
  if(p.x>px&&Math.abs(p.z-(hill?4.8:sea?3.25:5.3))<.76&&p.x>(hill?7.2:sea?4.2:8.4))depart(sea||hill);
 }
 function route(dt){
 if(inside||travel||journey){directSign.hidden=true;if(!walk.hidden)walk.hidden=true;if(!next.hidden)next.hidden=true;if(!journey)return}
 else{
  if(sea)directSign.hidden=true;else pin(directSign,-6.06,2.35,hill?4.8:5.3);
  if(hill)walk.hidden=true;else if(sea)pin(walk,-10.05,1.28,3.25);else pin(walk,8.05,1.28,5.3);
  if(hill)pin(next,6.95,2.52,4.8);else if(sea)pin(next,3.95,2.52,3.25);else next.hidden=true;
  return
 }
 transit(journey,dt);
 }
 const basePlace=()=>hill?'cafe':sea?'sea':'shop';
 function rememberHere(){if(!journey&&!travel)saveScene(cam,basePlace(),inside,roaming)}
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&a.origin===location.origin)rememberHere()},true);
 addEventListener('pagehide',rememberHere);
 const resumed=recover(basePlace());
 if(resumed){
  inside=!!resumed.inside&&!sea;streetPos=hill?cafeEye():home();if(resumed.roaming)switchView(true);else if(inside)control.enabled=false;
  cam.position.fromArray(resumed.p);cam.quaternion.fromArray(resumed.q);cam.rotation.order='YXZ';cam.rotation.setFromQuaternion(cam.quaternion,'YXZ');pitch=cam.rotation.x;yaw=cam.rotation.y;targetYaw=yaw;targetPitch=pitch;cam.fov=resumed.fov;cam.updateProjectionMatrix();view.inside(inside);labels()
 }
 const ambience=soundscape(),idle=quiet(),state={cam};
 let eggStep=0,last=performance.now();function frame(now){eggStep=Math.min(.25,Math.max(0,(now-last)/1000));if(isLocked()&&document.querySelector('dialog[open]'))unlockLook();if(!first&&!journey&&!travel&&(note.open||document.querySelector('#reader[open]')&&innerWidth<=560)){last=now;requestAnimationFrame(frame);return}const dt=Math.min(.07,(now-last)/1000),t=now/1000;last=now;if(travel)move(now);else if(roaming)footStep(dt);else if(!inside&&!journey)orbit();if((inside||roaming)&&!travel&&!journey){const k=1-Math.exp(-dt*22);if(Math.abs(targetYaw-yaw)>1e-5||Math.abs(targetPitch-pitch)>1e-5){yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k;aim()}}cam.updateMatrixWorld();route(dt);
 encounter(dt);Object.assign(state,{t,place:basePlace(),mode,hour,inside,roaming,journey,travel,near:railTime(t).near});ambience(state);idle(state);
 if(hill)summer.pages(t,mode,hour,egg,age);const covered=journey&&Math.abs(cam.position.x-(journey.direct?-11:hill?11:sea?(journey.cafe?8:-16):17))<2.26;ground(dt,t);if(hill)summer.tick(dt,t,mode,hour,snow,water,egg,age,opening,covered);else (sea?airSea:airShop)(dt,t,covered?"clear":mode,hour,inside);if(sea)port.tick(dt,t,mode,hour,egg,age);cam.userData.shopOrbit=!sea&&!hill&&!inside&&!roaming&&!journey&&!travel;distanceLight();if(!hill&&!sea){weather(dt,t);doors(opening,t);lamps(t,mode,hour);passer(!journey&&!inside&&(egg==='pause'||egg==='pass')?age:-1,mode,hour,egg)}renderer.render(scene,cam);if(first){first=false;view.ready();ahead();if(!resumed&&history.state?.inside&&!inside)toggle(true);view.restore();try{localStorage.setItem('yxr.rain','1')}catch{}}requestAnimationFrame(frame)}frame(last)
}
