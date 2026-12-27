import * as T from './three.js';
import {air} from './air.js?v=ctrl3';
import {street} from './cafestreet.js?v=ctrl3';
import {cafe} from './kissaten.js?v=copy1';
import {terrace} from './terrace.js?v=p23a';
import {canopy} from './canopy.js?v=p23a';
export function bloom(cam){
 const scene=new T.Scene(),hits=[],road=street(scene),shop=cafe(scene,hits),flowers=terrace(scene),light=canopy(scene),weather=air(scene,cam,'hill');
 function piece(g,c,x,y,z,parent=scene){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);parent.add(m);return m}
 const letter=piece(new T.BoxGeometry(.32,.009,.19),0xffedca,1.55,.79,2.01);letter.rotation.y=-.21;
 piece(new T.CylinderGeometry(.03,.03,.008,12),0xaf3237,0,.008,0,letter);
 const hit=piece(new T.BoxGeometry(.73,.56,.64),0,1.55,.85,2);hit.material.visible=false;hit.userData.action='ticket';hits.push(hit);
 const butterfly=new T.Group();scene.add(butterfly);
 const wings=[-1,1].map(d=>{const p=new T.Group();butterfly.add(p);for(const i of [0,1]){const m=piece(new T.SphereGeometry(1,12,8),i?0xf59338:0xffda69,d*.087,0,i?.05:-.042,p);m.scale.set(i?.064:.091,.012,i?.053:.084)}return p});
 const petals=new T.InstancedMesh(new T.SphereGeometry(1,7,4),new T.MeshStandardMaterial({color:0xffb8bb}),42),o=new T.Object3D();scene.add(petals);petals.frustumCulled=false;
 const motes=new T.Group();scene.add(motes);for(let i=0;i<9;i++){const m=piece(new T.SphereGeometry(.022,6,4),0xffea82,0,0,0,motes);m.material.emissive.setHex(0xfada53);m.material.emissiveIntensity=3}
 return {scene,hits,tick(dt,t,mode,hour,snow,wet,key,a,opening=0,covered=false){
 const day=T.MathUtils.smoothstep(Math.sin((hour-6)*Math.PI/12),-.23,.29);weather(dt,t,covered?"clear":mode,hour,false);road(t,mode,hour,snow,wet);shop(t,day,1-day,opening,mode,hour);flowers(t,day,1-day);light(t,mode,hour);
 butterfly.visible=key==='wing'&&mode==='clear';if(butterfly.visible){let u=Math.min(1,a/5),v=Math.max(0,(a-9)/3);butterfly.position.set(1.5-5*(1-u)**2+4*v,1.16+1.6*(1-u)+v*2+.16*Math.sin(6*a)*(1-u),1.68+Math.sin(a*2)*.55*(1-u));butterfly.scale.setScalar(Math.min(1,a,12-a));wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.58+.57*Math.sin(a*(u===1&&!v?5:28))))}
 petals.visible=key==='gust';if(petals.visible){for(let i=0;i<42;i++){const u=T.MathUtils.clamp((a-i*.11)/7,0,1);o.position.set(-4.1+9*u+Math.sin(i),.04+(1-u)*(2+Math.sin(i*5)+.42*Math.sin(a*3+i)),1.4+1.6*Math.cos(i*7+u*3));o.rotation.set(i+u*8,i,u*17);o.scale.set(.043,.008,.028).multiplyScalar(Math.sin(Math.PI*u));o.updateMatrix();petals.setMatrixAt(i,o.matrix)}petals.instanceMatrix.needsUpdate=true}
 motes.visible=key==='flies';if(motes.visible)motes.children.forEach((m,i)=>{m.position.set(2+1.9*Math.sin(i*4+a*.22),1+.6*Math.sin(a+i),2+Math.sin(i));m.scale.setScalar(Math.min(1,a,12-a)*(.8+.6*Math.sin(i+a*2)))})
 }}
}
// Identical arcade in both coordinate systems, camera crosses at its centre.
export function arcade(scene,x,z){
 // Build half a street and rotate every detail about the camera handoff.
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8),flat=new T.PlaneGeometry();
 const wood=new T.MeshStandardMaterial({roughness:.56,emissive:0x211315}),lit=new T.MeshBasicMaterial({toneMapped:false});
 const data=new Uint8Array(32*32*4);
 for(let i=0;i<1024;i++){
  const r=Math.hypot(i%32-15.5,(i>>5)-15.5)/16;
  data.set([255,255,255,255*Math.max(0,1-r*r)**3],4*i);
 }
 const tex=new T.DataTexture(data,32,32);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const wash=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.37,toneMapped:false});
 const batches=new Map(),p=new T.Object3D(),half=Math.PI/2;
 let turn=false;const reverse=new T.Matrix4().makeRotationY(Math.PI);
 function put(g,m,a,b,c,w,h,d,color,rx=0,ry=0,rz=0){
  const key=g.uuid+m.uuid;
  if(!batches.has(key))batches.set(key,{g,m,items:[]});
  p.position.set(a,b,c);p.rotation.set(rx,ry,rz);p.scale.set(w,h,d);p.updateMatrix();if(turn)p.matrix.premultiply(reverse);
  batches.get(key).items.push([p.matrix.clone(),new T.Color(color)]);
 }
 const box=(...args)=>put(cube,wood,...args),ink=0x352728,cedar=0x884c35,brass=0xc98d50;
 for(turn of [false,true]){
  box(0,-.118,.6,10,.2,1.2,0x51403a);
  for(let i=0;i<25;i++)box((.1+i*.2),.002,0,.196,.04,2.4,[0x895d48,0x96654c,0x795443,0x90604b][i%4]);
  // Tiled eaves, ridge, exposed rafters and copper gutters.
  box(0,3.08,.7,8.38,.115,1.48,0x37474b,.24);
  box(0,2.91,1.41,8.42,.12,.085,ink);
  box(0,2.95,1.46,8.46,.055,.035,0x977350);
  box(0,2.72,1.05,8.27,.19,.16,cedar);
  for(let j=-16;j<=16;j++)box(j*.255,3.145,.7,.049,.044,1.48,0x536366,.24);
  for(let j=-3;j<=3;j++)box(0,2.885,(.09+(j+3)*.18),8.18,.08,.176,j%2?cedar:0x75432f);
  for(let j=-3;j<=3;j++){
   const a=j*1.29;
   box(a,1.38,1.055,.125,2.72,.135,ink);
   box(a,.17,1.055,.195,.31,.195,0x625e59);
   for(const b of [.33,2.25,2.58])box(a,b,1.055,.156,.045,.16,brass);
   box(a,2.48,.856,.105,.6,.093,cedar,-.79);
   box(a,2.75,.69,.14,.18,1.38,ink);
  }
  // Deep shop recesses: solid behind the handoff, open lattice at either mouth.
  box(0,1.38,1.16,5.16,2.74,.095,0x55372c);
  for(let j=-3;j<3;j++){
   const a=(j+.5)*1.29;
   if(Math.abs(a)<2.58){
    put(cube,lit,a,1.52,1.105,1.18,1.35,.028,j%2?0xd68a51:0xffc680);
    for(let k=-3;k<=3;k++)box(a+k*.16,1.52,1.066,.032,1.45,.05,cedar);
    for(const b of [.81,1.32,1.9,2.23])box(a,b,1.03,1.2,.05,.055,ink);
    for(let k=-4;k<=4;k++)box(a+k*.126,.43,1.08,.117,.74,.07,k%2?cedar:0x76412d);
   }else{
    for(let k=-4;k<=4;k++)box(a+k*.125,1.44,1.08,.042,2.4,.06,cedar,0,.65);
    for(const b of [.23,.92,2.38])box(a,b,1.07,1.24,.085,.12,ink);
   }
  }
  // Tea counter, glazed bottles and a potted seaside shrub.
  box(1.91,.82,.935,1.31,.085,.35,cedar);
  for(let k=0;k<4;k++){
   const a=1.55+.13*k,b=.16+.06*(k%3),c=k%2?0x375d51:0x754229;
   box(a,.865+b/2,.93,.09,b,.09,c);box(a,.9+b,.93,.042,.08,.042,c);
   box(a,.95,.93,.093,.072,.093,0xffdfa0);
  }
  box(3.42,.18,.87,.32,.32,.32,0xa75036);box(3.42,.34,.87,.36,.06,.36,0xc3754e);
  for(let k=-3;k<=3;k++)put(round,wood,3.42+k*.063,.5+.055*(3-Math.abs(k)),(.85+.075*(k%2)),.064,.26,.075,k%2?0x52775a:0x819856,0,0,-k*.31);
  // Split indigo curtains frame the opening without crossing eye height.
  for(const a of [1.29,3.87])for(let i=-3;i<=3;i++){
   const h=.43+.105*Math.abs(i),c=i*.278;
   box(a,2.67-h/2,c,.025,h,.269,a<2?0x274950:0x393f55);
   box(a,2.72-h,c,.03,.021,.268,0xe5c898);
  }
  for(const a of [-3.23,-.645,1.935]){
   const c=.76;
   box(a,2.605,c,.022,.48,.022,ink);
   put(round,lit,a,2.14,c,.167,.26,.167,a<0?0xffb261:0xffde96);
   for(let i=-3;i<=3;i++){
    const r=.169*Math.sqrt(1-(i*.25)**2);
    put(round,wood,a,2.14+i*.065,c,r,.009,r,0x99432a);
   }
   for(const i of [-1,1])box(a,2.14+i*.25,c,.127,.053,.127,ink);
   put(flat,wash,a,2.14,c,1.16,1.16,1,0xff983c,0,-half);
   put(flat,wash,a,.026,.52,2.28,1.32,1,0xffac56,-half);
   put(flat,wash,a,1.89,.995,1.56,2,1,0xff9233,0,Math.PI);
  }
 }
 turn=false;
 box(0,3.29,0,8.48,.13,.17,0x293b41);
 for(const {g,m,items} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,items.length);mesh.position.set(x,0,z);
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
  scene.add(mesh);
 }
}
