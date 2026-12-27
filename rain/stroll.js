import {pairAsset as load,portrait,portraitInk,strideVertex,fadeTogether,contacts} from './pairLook.js?v=p23a';
import {walkcoat} from './walkcoat.js?v=p23a';
import * as T from './three.js';

async function walker(folder,uniforms,stamp){
 const [meta,data]=await Promise.all([load(folder+'/seat.json'),load(folder+'-walk.bin?v=gait1')]);
 const n=meta.vertices, g=new T.BufferGeometry();let at=0;
 function take(Type,count){const a=new Type(data,at,count);at+=a.byteLength;return a}
 for(const [key,size] of [['position',3],['normal',3],['uv',2]])g.setAttribute(key,new T.BufferAttribute(take(Float32Array,n*size),size));
 g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,n*4),4,true));
 const boy=folder==='kong2', frames=take(Float32Array,(boy?1876:938)*180),indices=take(Uint16Array,(data.byteLength-at)/2);
 const files=[...new Set(meta.groups.map(v=>v.texture))];
 const mats=await Promise.all(files.map(async file=>{
  const map=await portrait(folder+'/'+file);
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,tex:{value:map},skin:{value:+(file==='face.webp'||file==='skin.webp')}},vertexShader:strideVertex,fragmentShader:portraitInk});
 }));
 // Merge PMX material groups sharing a texture, preserving each triangle's original UVs.
 const merged=new Uint16Array(indices.length);let j=0;
 files.forEach((file,id)=>{const first=j;for(const a of meta.groups)if(a.texture===file){merged.set(indices.subarray(a.start,a.start+a.count),j);j+=a.count}g.addGroup(first,j-first,id)});
 if(j!==indices.length)throw Error('walk asset mismatch: '+folder);
 g.setIndex(new T.BufferAttribute(merged,1));
 const mesh=new T.SkinnedMesh(g,mats);mesh.name=folder+' / evening walk';mesh.frustumCulled=false;mesh.normalizeSkinWeights();
 const bones=Array.from({length:15},()=>{const b=new T.Bone();b.matrixAutoUpdate=false;mesh.add(b);return b});
 mesh.bind(new T.Skeleton(bones));mesh.castShadow=true;
 const dress=walkcoat(mesh,boy,uniforms);
 const feet=[8,14].map(k=>{
  const center=new T.Vector3(),v=new T.Vector3();let count=0;
  for(let i=0;i<n;i++)if(g.attributes.skinIndex.getX(i)===k&&g.attributes.position.getY(i)<.038){center.add(v.fromBufferAttribute(g.attributes.position,i));count++}
  center.divideScalar(count);center.y=0;return {center,v,k};
 });
 // Apply only the extra glance in posed space, around the baked neck.
 const neck=new T.Vector3(0,boy?1.37:1.287,0),pivot=new T.Vector3(),turn=new T.Matrix4(),back=new T.Matrix4(),angle=new T.Euler();
 function pose(phase,wet,age){
  dress(true);
  const i=Math.floor(phase),t=phase-i,base=(boy&&wet?938:0)+(age>=0?361:0);
  let a=(base+i)*180,b=(base+Math.min(i+1,age>=0?576:360))*180;
  for(const bone of bones){const e=bone.matrix.elements;for(let row=0;row<3;row++)for(let col=0;col<4;col++)e[col*4+row]=frames[a++]*(1-t)+frames[b++]*t;bone.matrixWorldNeedsUpdate=true}
  if(age>=0){
   const t=age-(boy?.48:0),ease=T.MathUtils.smoothstep;
   const pane=ease(t,3.42,5.35)*(1-ease(t,7.1,8.7)),reply=ease(t,7.92,9.12)*(1-ease(t,10,11.64));
   const head=bones[2].matrix;pivot.copy(neck).applyMatrix4(head);
   angle.set(-.047*pane+(boy?.06:-.043)*reply+.009*Math.sin(t*1.9),
    (boy?.093:.376)*pane+(boy?.083:-.075)*reply,.025*pane-.029*reply,'YXZ');
   turn.makeRotationFromEuler(angle).setPosition(pivot);
   head.premultiply(turn.multiply(back.makeTranslation(-pivot.x,-pivot.y,-pivot.z)));
  }
  for(const {center,v,k} of feet){v.copy(center).applyMatrix4(bones[k].matrix);stamp((boy?0:2)+(k===8?0:1),v.x,v.z,v.y)}
 }
 return {mesh,pose};
}
function distance(t,pause){
 if(!pause)return .72*t+.046*Math.sin(1.64*t)+.033*Math.sin(2.38*t);
 if(t>8)return 7.2-distance(16-t,true);
 return t>=5.35?3.6:t>4.25?3.6-.75*(5.35-t)**2/2.2:.75*t;
}
export function walkers(scene){
 const root=new T.Group(),reveal={value:0},uniforms={day:{value:1},wet:{value:0},mist:{value:0},fogColor:{value:new T.Color()}};root.name='Shared footsteps';root.rotation.y=Math.PI/2;scene.add(root);root.visible=false;
 const group=p=>{const o=new T.Group();p.add(o);return o};
 const part=(p,g,color,x,y,z)=>{const m=new T.MeshLambertMaterial({color,side:T.DoubleSide});const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 const parasol=group(root),winter=group(root),pi=Math.PI;
 // The shaft leans inwards from the outside hand, keeping the faces unobscured.
 part(parasol,new T.CylinderGeometry(.007,.008,1.125,8),0x392d38,0,.446,0);
 part(parasol,new T.CylinderGeometry(.016,.013,.18,10),0xbf8552,0,-.03,0);
 const dome=group(parasol);dome.position.y=.943;dome.rotation.z=.22;
 const hood=part(dome,new T.SphereGeometry(.765,12,6,0,pi*2,0,pi/2),0x963646,0,-.257,0);hood.scale.y=.35;hood.castShadow=true;
 const rim=part(dome,new T.TorusGeometry(.765,.008,5,12),0xe8b078,0,-.257,0);rim.rotation.x=pi/2;
 part(dome,new T.CylinderGeometry(.011,.02,.065,8),0xd8a567,0,.025,0);
 const scarves=[],handleOffset=new T.Vector3(-.04,.135,.275);
 for(const s of [-1,1]){
  const scarf=group(winter);scarves.push(scarf);scarf.position.set(.245*s,s<0?1.366:1.284,s<0?.019:-.014);
  const color=s<0?0x536e78:0xb72736;
  for(let j=0;j<2;j++){
   const roll=part(scarf,new T.TorusGeometry(.095-j*.011,.034,9,24),color,0,j*.039,0);roll.rotation.set(pi/2,.15*s,j*.12);roll.scale.z=1.28;
  }
  const tail=part(scarf,new T.CapsuleGeometry(.039,.183,4,8),color,.060*s,-.091,.133);tail.scale.z=.48;tail.rotation.z=.22*s;tail.rotation.x=-.23;
 }
 const stamp=contacts(root,reveal,.002);
 let actors;
 document.body.dataset.walkers='loading';
 Promise.all(['kong2','yoi'].map(f=>walker(f,uniforms,stamp))).then(list=>{actors=list;for(const a of actors)root.add(a.mesh);fadeTogether(root,reveal);document.body.dataset.walkers='ready'}).catch(err=>{document.body.dataset.walkers='error';console.error('Shared footsteps',err)});
 return function tick(age,mode,hour=15,key='pass'){
  const pause=key==='pause',end=pause?16:10;
  root.visible=!!actors&&age>=0&&(pause?age<end:key==='pass'&&age<=end);if(!root.visible)return;
  const stride=distance(age,pause);
  root.position.set(-3.6+stride,.006,5.65);
  const cold=mode==='snow'||mode==='blizzard',wet=cold||mode==='rain'||mode==='storm';winter.visible=true;parasol.visible=wet;
  actors.forEach((a,j)=>{
   a.pose(age*36,wet,pause?age:-1);
   const bones=a.mesh.skeleton.bones,scarf=scarves[j];
   scarf.position.set(0,j?1.284:1.366,j?-.014:.019).applyMatrix4(bones[1].matrix);
   scarf.rotation.y=.046*Math.sin(age*4.8-j);
   if(!j){parasol.position.set(0,1.024,.018).applyMatrix4(bones[1].matrix).add(handleOffset);parasol.rotation.z=-.286+.009*Math.sin(age*3.1)}
  });
  uniforms.day.value=T.MathUtils.smoothstep(Math.sin((hour-6)*pi/12),-.3,.25);
  uniforms.wet.value=+wet;
  if(scene.fog){uniforms.fogColor.value=scene.fog.color;uniforms.mist.value=scene.fog.density??.55/scene.fog.far}

  reveal.value=T.MathUtils.smoothstep(Math.min(age,end-age),0,.76);
 };
}
