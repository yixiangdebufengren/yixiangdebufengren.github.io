import * as T from './three.js';

export function passage(scene,sea){
  const root=new T.Group(); root.name='Tide walk';
  if(sea) root.position.set(-33,0,-2.05);
  const cube=new T.BoxGeometry(), stone=new T.IcosahedronGeometry(1), paper=new T.SphereGeometry(1,16,10),plane=new T.PlaneGeometry();
  const wood=new T.MeshStandardMaterial({roughness:.39,emissive:0x382126,emissiveIntensity:.46}),lit=new T.MeshBasicMaterial({toneMapped:false});
  // Soft baked pools on cedar, independent of the two scenes' light rigs.
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,(i>>6)-31.5)/32;
    pixels.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**3)],4*i);
  }
  const tex=new T.DataTexture(pixels,64,64);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  const wash=new T.MeshBasicMaterial({map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.38,toneMapped:false});
  const batches=new Map(),p=new T.Object3D();
  function add(g,m,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    const key=g.uuid+m.uuid;
    if(!batches.has(key)) batches.set(key,{g,m,items:[]});
    // Compress only the open seaward span. Keep the lanterns and posts round.
    if(x>21){x=21+(x-21)*.4;if(w>1)w*=.4}
    else if(w>17){x-=1.5;w-=3}
    p.position.set(x,y,5.3+z);p.scale.set(w,h,d);p.rotation.set(rx,ry,rz);p.updateMatrix();
    batches.get(key).items.push([p.matrix.clone(),new T.Color(color)]);
  }
  const box=(...args)=>add(cube,wood,...args), glow=(...args)=>add(cube,lit,...args);
  let seed=731; const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const ink=0x28222a,cedar=0x864f38,bronze=0xc58751,amber=0xffaf55,half=Math.PI/2;
  box(17,-.13,0,18.2,.16,2.7,ink);
  for(let i=0;i<76;i++){
    const x=i<66?8+i*.2:21+(i-65)*.5;
    box(x,-.012,0,.194,.084,2.7,new T.Color(0x925e48).multiplyScalar(.6+rand()*.55));
    for(const s of [-1,1])box(x,.03,s*1.06,.019,.003,.021,ink);
  }
  box(17,2.96,0,8.46,.19,3.18,ink);
  for(let i=-6;i<=6;i++)box(17,2.85,i*.2,8.24,.07,.192,i%2?cedar:0x603727);
  for(let i=13;i<=21;i++)box(i,2.71,0,.13,.23,2.88,0x4d2e2c);
  for(const s of [-1,1]){
    box(17,1.42,s*1.31,8,2.94,.12,ink);
    for(let i=0;i<48;i++){
      const x=13+(i+.5)/6;
      box(x,1.42,s*1.25,.16,2.82,.055,new T.Color(0x985d3b).multiplyScalar(.56+rand()*.52));
    }
    for(let x=13;x<=21;x++){
      box(x,1.32,s*1.214,.124,2.65,.155,0x512f2b);
      box(x,2.43,s*1.05,.105,.63,.1,cedar,-s*.78);
      for(const y of [.19,2.28])box(x,y,s*1.214,.14,.045,.17,bronze);
    }
    for(const y of [.29,2.17]){
      box(17,y,s*1.122,8,.1,.065,ink);
      glow(17,y,s*1.086,8,.024,.01,amber);
    }
    box(17,.94,s*1.122,8,.095,.118,cedar);
    for(let x=13.5;x<21;x++){
      const z=s*.91;
      box(x,2.58,z,.021,.49,.021,ink);
      add(paper,lit,x,2.1,z,.153,.251,.153,(x%2<1)!==(s>0)?0xffb255:0xffdf99);
      for(let i=-3;i<=3;i++){
        const r=.155*Math.sqrt(1-(i*.25)**2);
        add(paper,wood,x,2.1+i*.0625,z,r,.005,r,0x94462c);
      }
      for(const y of [1.86,2.34])box(x,y,z,.155,.044,.155,ink);
      box(x,1.77,z,.029,.15,.029,0xb74426);
      add(plane,wash,x,1.88,s*1.218,1.6,1.87,1,0xff8233,0,s<0?0:Math.PI);
      add(plane,wash,x,.034,s*.62,1.26,1.44,1,0xff963e,-half);
    }
    for(const end of [-1,1]){
      const mid=17+end*6.5;
      for(const y of [.31,.58,.91])box(mid,y,s*1.273,5,y>.9?.09:.047,y>.9?.15:.057,y>.9?cedar:ink);
      for(let i=1;i<=4;i++){
        const x=17+end*(4+i*1.24),z=s*1.273;
        box(x,-.26,z,.13,2.52,.13,0x503530);
        box(x,.99,z,.167,.066,.167,bronze);
        if(i%2===0){
          glow(x,1.14,z,.146,.245,.146,0xffce7d);
          box(x,1.28,z,.216,.055,.216,ink);
          for(const a of [-1,1])for(const b of [-1,1])box(x+a*.073,1.14,z+b*.073,.017,.26,.017,ink);
          add(plane,wash,x,.034,s*.93,1.68,.83,1,amber,-half);
        }
      }
      for(let i=0;i<13;i++){
        const x=mid-1.9+rand()*3.8,z=s*(1.95+rand()*.94);
        add(stone,wood,x,-.56,z,.38+rand()*.36,.53+rand()*.65,.56,rand()<.5?0x465060:0x323942,rand()*.42,rand());
        for(let j=0;j<5;j++)add(stone,wood,x+rand()*.4,.24,z,.046,.23+rand()*.4,.063,rand()<.5?0x486452:0x82905b,rand()-.5,0,rand()*1.7-.85);
      }
    }
  }
  for(const {g,m,items} of batches.values()){
    const mesh=new T.InstancedMesh(g,m,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    root.add(mesh);
  }
  scene.add(root);return root;
}
