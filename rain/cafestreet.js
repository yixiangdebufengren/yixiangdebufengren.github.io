import * as T from './three.js';
import {harbour} from './harbour.js?v=ctrl3';

// Project the lit shopfront onto the wet paving without a second scene render.
const weather=`
varying vec3 streetPos;
uniform float rainFilm,iceCover,streetTime,streetDay,drops;
uniform vec3 mistColor;
float grit(vec2 p){vec3 q=fract(p.xyx*vec3(.107,.131,.119));q+=dot(q,q.yzx+19.91);return fract((q.x+q.y)*q.z);}
float patchNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grit(i),grit(i+vec2(1.,0.)),f.x),mix(grit(i+vec2(0.,1.)),grit(i+1.),f.x),f.y);}
`;
const surface=`
vec2 st=streetPos.xz;
float grain=grit(floor(st*83.));
outgoingLight*=.947+.1*grain;
if(rainFilm+iceCover>.001){
 float n=patchNoise(st*vec2(1.3,2.1))*.64+patchNoise(st*4.)*.26+grain*.1;
 float pool=smoothstep(.69-.28*rainFilm,.78-.28*rainFilm,n);
 if(rainFilm>.001){
  vec3 eye=normalize(cameraPosition-streetPos);
  vec2 cell=st*1.48;
  float id=grit(floor(cell));
  float age=fract(streetTime*(.81+id*.7)+id*36.);
  float radius=length(fract(cell)-.33-vec2(id,fract(id*13.))*.34);
  float ring=(1.-smoothstep(.006,.029,abs(radius-age*.32)))*(1.-age)*drops;
  float jitter=(patchNoise(st*vec2(4.,29.)+streetTime*.35)-.5)*.36+ring*.16;
  float ray=(st.y+.09)/max(.01,eye.z);
  vec2 facade=vec2(st.x-ray*eye.x,ray*eye.y)+vec2(jitter,jitter*.73);
  float panes=step(0.,ray)*step(.01,eye.z)*(1.-smoothstep(3.1,3.55,abs(facade.x+.5)))*(1.-smoothstep(1.,1.36,abs(facade.y-1.45)));
  // The timber door and three mullions interrupt the reflected panes.
  panes*=smoothstep(.04,.105,abs(facade.x-.08))*smoothstep(.04,.105,abs(facade.x-1.22));
  vec3 reflection=mistColor*(.45+.43*(1.-eye.y));
  reflection=mix(reflection,vec3(1.,.43,.13)*(.48+.36*(1.-streetDay))*(.29+.7*smoothstep(.02,.13,abs(fract(facade.x*.92)-.5))),panes);
  outgoingLight=mix(outgoingLight,mix(outgoingLight*.71,reflection,.11+.49*pool)+vec3(.32,.42,.48)*ring*(.28+pool),rainFilm);
 }
 float swept=smoothstep(.25,.7,abs(st.y-4.87))*.15;
 float cover=smoothstep(.88,1.12,n+iceCover*.79+swept);
 vec3 snowTint=vec3(.72,.84,.97)*(.13+.82*streetDay)*(.83+.23*n);
 outgoingLight=mix(outgoingLight,snowTint,cover*min(1.,iceCover*4.));
}`;

export function street(scene){
 const sky=harbour(scene);
 const u={mistColor:{value:scene.fog.color}};
 for(const key of ['rainFilm','iceCover','streetTime','streetDay','drops'])u[key]={value:0};
 const paving=new T.MeshLambertMaterial(),matte=new T.MeshLambertMaterial(),windows=new T.MeshBasicMaterial();
 paving.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 streetPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    streetPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader=weather+s.fragmentShader.replace('#include <opaque_fragment>',surface+'\n#include <opaque_fragment>');
 };
 const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1),pole=new T.CylinderGeometry(.83,1,1,10),batches=new Map(),obj=new T.Object3D();
 let seed=727;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function put(x,y,z,w,h,d,c,g=cube,m=matte,rx=0,rz=0){
  const k=g.id+':'+m.id;
  if(!batches.has(k))batches.set(k,{g,m,items:[]});
  obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);obj.scale.set(w,h,d);obj.updateMatrix();
  batches.get(k).items.push([obj.matrix.clone(),new T.Color(c)]);
 }
 const tile=(x,z,w,d,c,y=0)=>put(x,y-.055,z,w,.11,d,c,cube,paving);
 const coal=0x34454c,bone=0xe5e1ce,ash=0x90979a,cedar=0x684638;
 // Both rows share one continuous grade, including the land under the arcade.
 // Only the near joints need geometry. The long runs terminate in coastal haze.
 const span=132,edge=span/2;
 put(0,-1.97,11,span,3.61,40,0x68747c);
 put(0,-.143,11,span,.065,40,0x515962);
 tile(0,-7,span,4,0x969996,-.018);
 for(const side of [-1,1])tile(side*36,-.7,60,8.6,0xa69e91,-.012);
 put(0,-.062,-.7,12,.1,8.6,0x776f68);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++)tile(-5.625+i*.75,-5+(j+.5)*.5375,.742,.53,new T.Color(0xbcb1a0).multiplyScalar(.83+.21*rand()));
 put(0,-.068,4.99,span,.09,2.78,0x62696c);
 for(let i=-edge;i<edge;){
  const step=i< -18||i>=18?6:1;
  for(let j=0;j<4;j++)tile(i+step/2,3.91+j*.62,step-.009,.612,j===2?0xc8a963:0xaaa9a2,-.009);
  tile(i+step/2,6.23,step-.014,.3,0xc2c3b9,-.004);
  if(i>=-18&&i<6)for(let r=0;r<4;r++)put(i+.5,-.006,4.985+r*.11,.91,.008,.034,0xeac469);
  i+=step;
 }
 tile(0,9.28,span,5.8,0x48535e,-.093);tile(0,21.59,span,18.82,0x98a193,-.03);
 for(const z of [6.72,11.84])put(0,-.087,z,span,.01,.09,bone);
 for(let x=-64;x<edge;x+=4)if(x!==-8)put(x,-.085,9.28,1.85,.01,.075,0xefb15c);
 for(let i=0;i<9;i++)put(-8,-.084,7+i*.565,2.45,.011,.31,bone);
 for(const [a,b,z] of [[-44,-10,6.23],[5,36,6.23],[-48,48,-8.72],[-44,-10,12.42],[10,36,12.42]]){
  const count=Math.ceil((b-a)/2);
  for(let j=0;j<=count;j++){
   const x=a+(b-a)*j/count;put(x,.39,z,.067,.86,.067,bone,pole);put(x,.78,z,.15,.083,.11,0xe29437);
  }
  for(const h of [.38,.68])put((a+b)/2,h,z,b-a,.064,.06,bone);
 }
 // Keep foreground poles and the cable span outside the camera's central fan.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const x=side*(12+j*15);
  put(x,3.35,12.96,.15,6.92,.15,ash,pole);put(x,6.22,12.96,.11,.11,1.64,coal);
  put(x,5.38,13.29,.31,.83,.31,0x627079,pole);
  for(let j=0;j<7;j++)put(x,.31+j*.12,12.96,.157,.125,.157,j%2?coal:0xf3b637,pole);
  for(const z of [12.34,12.96,13.58]){
   put(x,6.36,z,.057,.21,.057,bone,pole);
   if(j===2)continue;
   const sag=k=>6.45-.64*Math.sin(k*Math.PI/15);
   for(let k=0;k<15;k++){const dy=sag(k+1)-sag(k);put(x+side*(k+.5),sag(k)+dy/2,z,Math.hypot(1,dy)+.005,.024,.024,coal,cube,matte,0,side*Math.atan(dy))}
  }
 }
 const greens=[0x52784d,0x315e50,0x77965b];
 function hedge(x,z,w){
  put(x,.14,z,w,.35,.51,0x83847d);
  for(let k=.24;k<w;k+=.51)put(x-w/2+k,.46,z,.48,.31+.23*rand(),.4,greens[k*2%3|0],leaf);
 }
 function house(x,z,h,front,roof,side){
  put(x,h/2-.06,z,4.7,h,3.8,front);
  // Recess shadow beneath the fascia, downpipes on the two outer stiles.
  for(const sign of [-1,1]){
   put(x,h-.125,z+sign*1.91,4.69,.22,.042,new T.Color(front).multiplyScalar(.58));
   put(x+sign*2.235,h*.5-.025,z+side*2.16,.045,h,.045,coal,pole);
  }put(x,.19,z,4.79,.5,3.9,ash);
  // Stepped gable tucked under the eaves, with rain gutters and a ridge cap.
  for(let k=0;k<6;k++)put(x,h+k*.16,z,4.69,.18,3.8-k*.64,front);
  for(const s of [-1,1]){
   put(x,h+.48,z+s*1.13,5.25,.16,2.54,roof,cube,matte,s*.45);
   put(x,h-.05,z+s*2.28,5.28,.1,.1,coal);
   put(x+s*2.26,h/2,z,.13,h,3.92,cedar);
   put(x+s*2.37,h-1.13,z,.08,1.07,1.46,coal);put(x+s*2.42,h-1.13,z,.04,.92,1.33,bone,cube,windows);
  }
  put(x,h+1.09,z,5.37,.21,.24,roof);
  const face=z+side*1.94,door=x+(idx%2?1.2:-1.2);
  for(const y of h>4?[1.46,h-1.21]:[1.46]){
   put(x,y+.82,face,4.96,.1,.71,roof,cube,matte,side*.17);
   for(const dx of [-1.2,1.2]){
    if(y===1.46&&x+dx===door)continue;
    put(x+dx,y,face,1.73,1.35,.1,cedar);
    for(let i=-1;i<=1;i++)put(x+dx+i*.53,y,face+side*.07,.48,1.18,.06,bone,cube,windows);
    put(x+dx,y-.18,face+side*.12,1.71,.06,.05,cedar);
   }
  }
  put(door,1.07,face,1.19,2.14,.16,cedar);
  for(const d of [-1,1])put(door+d*.25,1.53,face+side*.09,.41,.9,.05,bone,cube,windows);
  put(door,.06,face+side*.28,1.47,.18,.68,ash);
  put(door+.86,1.03,face,.39,.28,.32,0xb85140);
  const garden=side>0?2.95:14.68;
  tile(door,(face+garden)/2,1.36,Math.abs(garden-face)+.62,0xc2b8a7,-.005);
  hedge(x+(door<x?1:-1),garden,2.64);
  if(h>4&&idx%3!==1){
   const y=h-.58,rail=face+side*.73;
   for(const d of [-1,1])put(x+d*1.82,y-.64,rail,.05,1.34,.05,coal);
   put(x,y,rail,3.78,.043,.043,coal);
   put(x,y-1.32,face+side*.38,3.84,.09,.86,cedar);
   for(let i=0;i<5;i++){
    const xx=x-1.4+i*.69,len=.47+rand()*.32;
    put(xx,y-len/2,rail,.54,len,.04,[bone,0xa8ccd4,0xd98e77,0x55768b,bone][i],cube,matte,.07*(i-2));
    put(xx,y-.025,rail,.061,.11,.074,cedar);
   }
  }
  if(idx%2){put(x,h+.96,z+.62,.05,1.71,.05,coal);put(x,h+1.69,z+.62,1.06,.045,.05,coal)}
 }
 let idx=0;
 // Leave the sea view between the two wings; line up the gates with the walks.
 for(const side of [1,-1])for(let i=-6;i<=6;i++){
  if(side===1&&Math.abs(i)<2)continue;
  const x=i*6.3+(side<0?.6:0),z=side>0?-1.35-rand()*1.32:18.6+rand()*.9;
  house(x,z,idx%3===0?3.1:4.85+rand()*.55,[0xe8d8b8,0xadbdb9,0xd0b1a0,0xe5e1ce][idx%4],[0x385366,0x794a36,0x405157][idx%3],side);idx++;
 }
 for(const [x,z,h] of [[-8,-4,3.7],[-15.7,1,4.9],[-22.05,-5.83,5.3],[9.1,-4,3.2],[12.4,-6.53,4.3],[-14,15.54,5],[7.7,15.86,4.6],[-7.45,15.83,5],[-26,15.57,4]]){
  put(x,h*.34,z,.19,h*.77,.19,cedar,pole);
  for(let j=0;j<12;j++){
   const a=j*2.4,r=h*.27*(1-j/14);
   put(x+Math.cos(a)*r,h*(.57+j*.035),z+Math.sin(a)*r,h*.22,h*.2,h*.2,[0x346756,0x477455,0x6e9056,0x88a962][j>>2],leaf);
  }
 }
 // Weathered seawall and two irregular, overlapping shelves of breakwater stone.
 for(let i=-66;i<66;i+=3){
  put(i+1.5,-1.61,-9,2.97,3.06,.39,0x717e83);
  if(Math.abs(i+1.5)>5&&i%9!==0)hedge(i+1.5,-7.44,2.95);
  for(let j=0;j<5;j++){
   const r=.8+rand()*.82;
   put(i+j*.61,-2.78,-9.45-(j%2)*1.47-rand()*.69,r,r*(j%2?.47:1.12),r*1.33,[0x566d74,0x668289,0x45656c][j%3],leaf,matte,rand(),rand());
  }
 }
 // Continuous bank under the back gardens; irregular headlands wrap the quay.
 put(0,-2.1,36,133,4.1,10.06,0x466554);
 for(const side of [-1,1])for(let i=0;i<11;i++){
  const x=side*(34+i*3.4),z=-13-rand()*3;
  put(x,-3.2,z,7,3.4+rand()*3.3,7,greens[i%3],leaf);
  for(let j=0;j<4;j++){
   const phase=i*4+j;
   put(x+side*(j-2),-2.72,z-4.7+Math.sin(phase),2.31,1.54+.71*Math.cos(phase*.7),2.56,phase%2?0x4c6364:0x566d67,leaf,matte,phase*.46,phase*.31);
  }
 }
 let glazing;
 for(const {g,m,items} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,items.length);mesh.matrixAutoUpdate=false;mesh.name=m===paving?'Shiomi pavement':'Shiomi quarter';
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
  if(m===windows)glazing=mesh;
  mesh.receiveShadow=m!==windows;scene.add(mesh);
 }
 // One window batch, separate household schedules. Upload only on clock changes.
 const blue=new T.Color(0x486779),amber=new T.Color(0xffbc70),dark=new T.Color(0x263d52),tint=new T.Color();
 const rooms=Array.from({length:glazing.count},(_,i)=>{
  const a=glazing.instanceMatrix.array,k=i*16;
  return Math.abs(Math.sin(Math.round(a[k+12]/3.15)*42+Math.floor(a[k+13]/2)*17+Math.round(a[k+14]/6)*31)*891)%1;
 });
 const mistByMode={rain:.64,storm:.95,snow:.48,blizzard:.9,fog:.77};
 let lastHour=-1;
 function update(t,mode,hour,snow=0,wet=0){
  sky(t,mode,hour);
  const day=T.MathUtils.smoothstep(Math.sin((hour-6)*Math.PI/12),-.23,.32);
  u.streetTime.value=t;u.streetDay.value=day;u.iceCover.value=snow;u.rainFilm.value=wet*(1-snow);
  u.drops.value=mode==='storm'?1:mode==='rain'?.8:0;
  const mist=mistByMode[mode]||0;
  scene.fog.near=8-5*mist;
  scene.fog.far=Math.min(scene.fog.far,120-73*mist);
  if(hour!==lastHour){
   const smooth=T.MathUtils.smoothstep;
   rooms.forEach((r,i)=>{
    const late=.12+.32*smooth(r,.8,.98);
    const lit=hour<12?late+(1-late)*smooth(hour,4.3+r,5.1+r):1-(1-late)*smooth(hour,20.5+2.4*r,21.5+2.4*r);
    tint.copy(dark).lerp(amber,lit*(.55+.45*r)).lerp(blue,smooth(day,.12+r*.4,1));
    glazing.setColorAt(i,tint);
   });
   glazing.instanceColor.needsUpdate=true;lastHour=hour;
  }
 }
 update(0,'clear',12);return update;
}
