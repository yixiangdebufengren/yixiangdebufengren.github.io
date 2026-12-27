import {pairAsset,portrait,portraitInk,contacts,fadeTogether} from './pairLook.js?v=p23a';
import {winter} from './winter.js?v=p23a';
import {umbrella} from './umbrella.js?v=p23a';
import * as T from './three.js';
// Geometry is immutable after the first winter tailoring pass. Keep the
// gesture, wetness, lighting and fade uniforms local to each bench.
const patterns=new Map();
export function seated(scene){
 const gesture={value:new T.Vector3()};
 const root=scene.getObjectByName('tide bench'),day={value:0},mist={value:0};
 const clock={value:0}, arrival={value:0};
 const actors=new T.Group();root.add(actors);actors.visible=false;const seats=[-1,1].map(side=>{const pivot=new T.Group();pivot.position.set(side*.164,.45,side>0?.06:-.04);actors.add(pivot);return pivot});
 const handle=new T.Group();handle.position.set(.155,-.45,0);seats[0].add(handle);const shade=umbrella(handle);let ready=false;const load=async girl=>{
  const path=girl?'./yoi/':'./kong2/';
  const motion={gesture,wet:shade.wet,clock,arrival,girl:{value:+girl}};
  const pose=`attribute vec4 weights4;attribute vec3 blinkDelta,smileDelta,gazeDelta;
  float beat(float t,float a,float b,float c,float d){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
  float blinkAt(float t,float a){return beat(t,a,a+.075,a+.103,a+.225);}attribute vec3 wetP,wetN;uniform float wet;uniform float clock,arrival,girl;uniform vec3 gesture;
  mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  vec3 animateSeat(vec3 p,inout vec3 n){
   p=mix(p,wetP,wet);n=normalize(mix(n,wetN,wet));float t=clock, k=girl, s=2.*k-1.;
   float realTime=t;t*=.46;
   float look=mix(beat(t,2.23,2.55,5.86,6.24),beat(t,1.12,1.38,4.78,5.36),k);
   float turn=mix(beat(t,2.48,3.55,6.02,7.63),beat(t,1.41,2.61,4.95,6.67),k);
   float smile=mix(beat(t,3.67,4.52,7.08,9.57),beat(t,3.08,3.91,6.51,8.74),k);
   float blink=mix(blinkAt(realTime,4.5)+blinkAt(realTime,10.8)+blinkAt(realTime,16.7)+blinkAt(realTime,21.2),blinkAt(realTime,1.9)+blinkAt(realTime,9.85)+.93*beat(realTime,14.2,14.69,17.6,18.3)+blinkAt(realTime,22.1),k);
   if(arrival>=0.){
    blink=mix(blinkAt(realTime,3.25)+blinkAt(realTime,9.7)+blinkAt(realTime,15.8)+blinkAt(realTime,20.4),blinkAt(realTime,1.94)+blinkAt(realTime,8.1)+blinkAt(realTime,12.7)+blinkAt(realTime,18.3),k);
    look=gesture.z;turn=gesture.z;smile=arrival;
   }
   p+=blinkDelta*blink+smileDelta*(.12+.64*smile)+gazeDelta*(.78*look*(1.-blink));
   t=realTime;float breath=sin(t*(1.42+.21*k)+2.*k+.23*sin(t*.73));
   vec3 neck=mix(vec3(0.,.982,.055),vec3(-.064,.915,.029),k);
   float yaw=(-s*turn*.142+.012*breath)*weights4.x;
   float tilt=(-k*.04*turn-(1.-k)*.065*smile+.009*breath)*weights4.x;
   float pitch=(-s*turn*.111+.052*(1.-k)*beat(t,9.1,9.55,9.68,10.3)*(arrival<0.?1.:0.))*weights4.x;
   yaw+=(.178*gesture.x-.024*s*gesture.y)*weights4.x;
   pitch+=(.144*gesture.y-.052*gesture.x)*weights4.x;
   p-=neck;p.yz=rot(pitch)*p.yz;n.yz=rot(pitch)*n.yz;p.xz=rot(-yaw)*p.xz;n.xz=rot(-yaw)*n.xz;
   p.xy=rot(tilt)*p.xy;n.xy=rot(tilt)*n.xy;p+=neck;
   p.x+=s*.012*weights4.x;
   p.y+=.0025*breath*weights4.y;
   p.z+=.004*breath*weights4.y;
   p.x+=weights4.w*.006*sin(2.1*t+4.*p.y+k);
   return p;
  }`;
  const read=name=>pairAsset(path+name);
  const [meta,buf,movement,eyes,rainPose]=await Promise.all([read('seat.json'),read('seat.bin'),read('motion.bin'),read('eyes.bin'),girl?null:read('wet.bin')]);
  const maps={};
  await Promise.all([...new Set(meta.groups.map(a=>a.texture))].map(async f=>{maps[f]=await portrait(path+f)}));
  const shared=patterns.get(girl),g=shared?.body??new T.BufferGeometry();
  if(!shared){
  const n=meta.vertices;let pos=0;
  for(const [key,size] of [['position',3],['normal',3],['uv',2]]){g.setAttribute(key,new T.BufferAttribute(new Float32Array(buf,pos,n*size),size));pos+=4*n*size}
  for(const [i,key] of ['wetP','wetN'].entries())g.setAttribute(key,girl?g.attributes[i?'normal':'position']:new T.BufferAttribute(new Float32Array(rainPose,i*n*12,n*3),3));
  for(const [i,name] of ['blinkDelta','smileDelta','gazeDelta'].entries())g.setAttribute(name,new T.BufferAttribute(new Float32Array(eyes,12*n*i,n*3),3));
  g.setAttribute('weights4',new T.BufferAttribute(new Uint8Array(movement),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,pos),1));g.computeBoundingSphere();
  }
  const mats=[],ids=new Map();
  for(const a of meta.groups){
   const skin=a.texture==='face.webp'||a.name==='肌',key=a.texture+skin;
   if(!ids.has(key)){
    ids.set(key,mats.length);
    mats.push(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...motion,tex:{value:maps[a.texture]},day,mist,skin:{value:+skin},fogColor:{value:scene.fog?.color??new T.Color()}},
    vertexShader:pose+`varying vec2 st;varying vec3 N,V;void main(){st=uv;vec3 n=normal;vec3 p=animateSeat(position,n);N=mat3(modelMatrix)*n;vec4 w=modelMatrix*vec4(p,1.);V=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:portraitInk}));
   }
   if(shared)continue;
   const i=ids.get(key),last=g.groups.at(-1);if(last&&last.materialIndex===i)last.count+=a.count;else g.addGroup(a.start,a.count,i);
  }
  const body=new T.Mesh(g,mats);body.name=girl?'Yoimiya seated':'Kong seated';body.position.y=-.45;const coat=winter(body,girl,shade.wet,shared?.coat);
  if(!shared)patterns.set(girl,{body:g,coat:coat.geometry});
  const outline=new T.Mesh(g,new T.ShaderMaterial({side:T.BackSide,uniforms:motion,vertexShader:pose+`void main(){vec3 n=normal;vec3 p=animateSeat(position,n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p+n*.0021,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.145,.085,.083,1.);}`}));body.add(outline);return body;
 };
 const reveal={value:0};
 const stamp=contacts(actors,reveal,.004);
 [[-.064,.462],[-.276,.527],[.362,.423],[.220,.481]].forEach(([x,z],i)=>stamp(i,x,z));
 Promise.all([load(false),load(true)]).then(pair=>{pair.forEach((body,i)=>seats[i].add(body));fadeTogether(actors,reveal);ready=true;document.body.dataset.seat='ready'}).catch(e=>{document.body.dataset.seat='failed';console.error(e)});
 return (t,mode,hour,key,age)=>{
  const pages=key==='pages',boat=key==='boat',end=pages?22:boat?20:key==='wait'?24:0;
  const show=ready&&age>=0&&age<end;
  if(actors.visible!==show){actors.visible=show;if(!pages)document.body.dataset.waiting=show?'playing':'done'}
  shade.update(t,pages?'clear':mode,show&&!pages);if(pages)shade.wet.value=0;
  if(!show)return;
  const ease=T.MathUtils.smoothstep,beat=(a,b,c,d)=>ease(age,a,b)*(1-ease(age,c,d));
  reveal.value=ease(age,0,1.15)*(1-ease(age,end-1.65,end));clock.value=age;
  gesture.value.set(boat?beat(1.45,3.86,7.5,10):0,pages?.64+.36*beat(1,3.8,15.2,19):0,boat?beat(9.1,11.42,14.13,17.18):0);
  arrival.value=boat?beat(10.8,12.4,15.7,19):pages?.11+.62*beat(6,9.38,13,18):-1;
  mist.value=scene.fog?.density??0;day.value=ease(Math.sin((hour-6)*Math.PI/12),-.3,.25);
 };
}
