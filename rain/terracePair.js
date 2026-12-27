import * as T from './three.js';
import {fadeTogether} from './pairLook.js?v=p23a';

// coast is the existing station scene, not a second seated() loader.
export function terracePair(scene,coast=scene){
 const root=new T.Group(),clock={value:0},reveal={value:0};
 const gesture={value:new T.Vector3()};root.name='terrace readers';root.visible=false;scene.add(root);
 const bench=coast.getObjectByName('tide bench')||coast;
 const smooth=T.MathUtils.smoothstep;
 let leaf;
 function prepare(){
  const originals=['Kong seated','Yoimiya seated'].map(name=>bench.getObjectByName(name));
  if(!originals.every(Boolean))return false;
  // Share all buffers and maps, but not station time, weather, fog or fade callbacks.
  const local={clock,gesture,wet:{value:0},arrival:{value:1},day:{value:1},mist:{value:0},fogColor:{value:scene.fog?.color||new T.Color()}};
  function material(m){return new T.ShaderMaterial({side:m.side,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,uniforms:{...m.uniforms,...local}})}
  originals.forEach((original,i)=>{
   const body=original.clone();body.traverse(o=>{if(o.material)o.material=Array.isArray(o.material)?o.material.map(material):material(o.material)});
   const a=[-1.15,1.93][i]; // padded chairs at the hydrangea table in terrace.js
   body.position.set(-2.13+.765*Math.sin(a),.012,1.68+.765*Math.cos(a));
   body.scale.setScalar(1.055);body.rotation.y=a+Math.PI;root.add(body);
  });
  // Pocket atlas on the free edge between the saucer and the berry cake.
  const book=new T.Group();book.position.set(-2.13,.783,1.89);book.rotation.y=-1.37;root.add(book);
  const box=new T.BoxGeometry();
  function piece(parent,color,x,y,z,w,h,d){const mesh=new T.Mesh(box,new T.MeshStandardMaterial({color}));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh}
  piece(book,0x20746a,0,.004,0,.314,.008,.218);
  for(const side of [-1,1])piece(book,0xffedc8,.075*side,.014,0,.147,.012,.206);
  piece(book,0xc44038,-.011,.021,.075,.011,.001,.121);
  leaf=new T.Group();leaf.name='turning page';leaf.position.y=.023;book.add(leaf);
  piece(leaf,0xfffae3,.074,0,0,.148,.001,.201);
  piece(leaf,0x84babb,.072,.001,-.04,.11,.001,.078);
  for(let i=0;i<4;i++)piece(leaf,0x89644e,.071,.001,.018+.016*i,i===3?.069:.109,.001,.004);
  fadeTogether(root,reveal);return true;
 }
 return (t,mode,hour,key,age)=>{
  root.visible=key==='pages'&&hour>=6&&hour<18&&age>=0&&age<22&&!!(leaf||prepare());
  if(!root.visible)return;
  clock.value=age;gesture.value.y=.64+.36*(smooth(age,3.8,5)-smooth(age,14,17));reveal.value=smooth(age,0,1.1)*(1-smooth(age,20.6,22));
  leaf.rotation.z=.014+3.11*(smooth(age,4.8,6.4)-smooth(age,15.3,17.1))+.009*Math.sin(age*3);
 };
}
