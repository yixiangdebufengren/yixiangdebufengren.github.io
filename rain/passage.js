import * as T from './three.js';

// Both platforms are measured from the centre of the old underpass.
export function passage(scene,sea){
 const pier=new T.Group();pier.name='Railway approach';pier.position.set(sea?-16:17,0,sea?3.25:5.3);
 const parts=[],lights=[],tmp=new T.Object3D();
 function put(x,y,z,w,h,d,c,lit=false){(lit?lights:parts).push([x,y,z,w,h,d,c])}
 const steel=0x344951,brass=0x9f7950;
 for(const s of [-1,1]){
  const length=s<0?5:2,mid=s*(4+length/2);
  put(mid,-.13,0,length,.24,2.7,steel);
  for(let i=0;i<length*2;i++)put(s*(4.25+i*.5),.009,0,.494,.042,2.69,i%2?0x748084:0x667779);
  for(const side of [-1,1]){
   const z=side*1.26;
   for(const y of [.29,.56,.92])put(mid,y,z,length,.068,.08,y>.9?brass:steel);
   put(mid,.032,z*.76,length,.003,.044,0xe8b959);
   for(let i=0;i<=length;i++){
    const x=s*(4+i);
    put(x,-.18,z,.116,2.3,.116,steel);
    put(x,.97,z,.165,.04,.165,brass);
    if(i===length||i===2){
     put(x,1.11,z,.135,.235,.135,0xffda92,true);put(x,1.25,z,.22,.052,.22,steel);
     for(const a of [-1,1])for(const b of [-1,1])put(x+a*.067,1.11,z+b*.067,.016,.24,.016,steel);
    }
   }
  }
 }
 let seed=731;const rand=()=> (seed=seed*16807%2147483647)/2147483647,amber=0xb2d5c8;
  put(0,2.96,0,8.46,.19,3.18,steel);
  for(let i=-6;i<=6;i++)put(0,2.85,i*.2,8.24,.07,.192,i%2?0x577177:0x456168);
  for(let i=13;i<=21;i++)put(i-17,2.71,0,.13,.23,2.88,steel);
  for(const s of [-1,1]){
    put(0,1.42,s*1.31,8,2.94,.12,steel);
    for(let i=0;i<48;i++){
      const x=13+(i+.5)/6;
      put(x-17,1.42,s*1.25,.16,2.82,.055,new T.Color(0x9faea9).multiplyScalar(.56+rand()*.52));
    }
    for(let x=13;x<=21;x++){
      put(x-17,1.32,s*1.214,.124,2.65,.155,0x354b52);
      put(x-17,2.43,s*1.05,.105,.63,.1,0x577177);
      for(const y of [.19,2.28])put(x-17,y,s*1.214,.14,.045,.17,brass);
    }
    for(const y of [.29,2.17]){
      put(0,y,s*1.122,8,.1,.065,steel);
      put(0,y,s*1.086,8,.024,.01,amber,true);
    }
    put(0,.94,s*1.122,8,.095,.118,0x577177);
 }
 const cube=new T.BoxGeometry();
 for(const list of [parts,lights]){
  const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({toneMapped:false,fog:false}),list.length);
  list.forEach(([x,y,z,w,h,d,c],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(c))});pier.add(mesh);
 }
 scene.add(pier);return pier;
}
