import * as T from './three.js';
// Local +X runs from a to b. The same profile drives the treads and eye.
// Bake soft overhead lighting into the shared geometry so the ACES and
// linear scenes agree without flattening all the edges of the woodwork.
function shaded(geometry){
 const n=geometry.attributes.normal,colors=[];
 for(let i=0;i<n.count;i++){
  const v=.72+.22*n.getY(i)+.08*n.getX(i)-.06*n.getZ(i);
  colors.push(v,v,v);
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geometry;
}
export function vestibule(a,b,cafe,direct=false){
 const stairs=cafe&&!direct,rail=!cafe&&!direct;
 const height=x=>(stairs?.9:direct?.31:.19)*T.MathUtils.smoothstep(4-Math.abs(x),0,3.5);
 const root=new T.Group(),parts=[],lit=[],leaves=[];
 const put=(...args)=>parts.push(args),light=(...args)=>lit.push(args);
 const ink=0x353336,oak=0x77472e;
 if(stairs){
  for(const side of [-1,1])put(side*4.5,-.045,0,1,.15,2.3,oak);
  // Replace the old flat, enclosed arcade batches at these two anchors.
  for(const [scene,x,z] of [[a,8,3.25],[b,11,4.8]])for(const m of [...scene.children]){
   if(m.isInstancedMesh&&m.position.equals(new T.Vector3(x,0,z)))scene.remove(m);
  }
 }
 for(let i=0;i<32;i++){
  const x=(i-15.5)*.25,y=height(x)+.03;
  put(x,(y-.12)/2,0,.25,y+.12,rail?2.7:2.3,rail?0x536570:stairs?oak:0x545352);
  put(x,y-.012,0,.244,.028,rail?2.69:2.29,rail?(i%2?0x617783:0x637881):stairs?(i%3?0xaa7049:0x905938):(i%3?0x89847b:0x78776f));
  for(const s of [-1,1]){
   if(rail){put(x,y+.005,s*.83,.246,.006,.048,0xf1c473);continue}
   if(stairs){
    put(x,y+.006,s*.98,.25,.035,.1,ink);
    put(x,y+.92,s*1.04,.256,.091,.102,oak);
    if(i%2===0)put(x,y+.46,s*1.04,.072,.94,.072,ink);
    if(i%6===0)light(x,y+.98,s*1.04,.09,.11,.09,0xffce84);
   }else{
    for(let k=0;k<4;k++)put(x,y+.115+k*.23,s*1.08,.245,.223,.31,[0x606866,0x535756,0x77766c][(i+2*k)%3]);
    put(x,y+.94,s*1.08,.25,.064,.36,0x475e47);
   }
  }
 }
 if(rail){
  for(const x of [-3,-1,1,3]){
   put(x,2.52,0,1.3,.096,.27,ink);
   for(const s of [-1,1]){
    light(x,2.455,s*.075,1.16,.042,.04,x===1?0xcad4bf:0xe4fff6);
    for(let j=-2;j<=2;j++)light(x+j*.085,height(x+j*.085)+.036,s*.26,.074,.002,.012+(j+2)*.008,0x799395);
   }
  }
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=384;
  const c=canvas.getContext('2d');c.fillStyle='#e6d7ac';c.fillRect(0,0,256,384);c.fillStyle='#285b6c';c.fillRect(12,96,232,220);c.fillStyle='#dd7550';c.fillRect(138,126,70,70);c.fillStyle='#ede3c7';
  for(let i=0;i<12;i++)c.fillRect(24+i%3*14,212+i*8,168-i%4*16,3);
  c.fillStyle='#293d46';c.font='bold 49px serif';c.fillText('汐见海岸',27,69);c.font='22px serif';c.fillText('致异乡的捕风人',48,356);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const poster=new T.Mesh(new T.PlaneGeometry(.69,1.03),new T.MeshBasicMaterial({map,toneMapped:false,fog:false}));
  for(const s of [-1,1])for(const x of [-2.5,.5,2.5]){const m=poster.clone();m.position.set(x,1.62,s*1.067);if(s>0)m.rotation.y=Math.PI;root.add(m)}
 }else if(direct){
  for(const s of [-1,1]){
   put(0,1.56,s*1.52,8,3.22,.16,0x624e41);
   put(0,3.12,s*1.3,8.17,.16,.81,0x364346);
   for(const x of [-3,-1,1,3]){
    light(x,1.94,s*1.42,1.24,1.08,.03,x*s>0?0xffbe77:0xffda9d);
    for(let j=-4;j<=4;j++)put(x+j*.155,1.94,s*1.38,.038,1.15,.054,ink);
    for(const y of [1.4,1.9,2.48])put(x,y,s*1.38,1.31,.058,.065,ink);
   }
   for(const x of [-2,0,2]){
    put(x,1.8,s*1.16,.17,3.47,.17,0x493329);
    for(let j=0;j<9;j++)leaves.push([x+Math.sin(j*7)*.72,3.23+.35*Math.sin(j*5),s*(.74+.63*Math.cos(j)),.81,.53,.78,j%2?0x446e50:0x305743]);
   }
  }
 }
 // A short covered landing, not a roof over the whole climb. Leave the
 // downhill views open beyond the screens at either end.
 const span=1.62,top=stairs?3.52:rail?2.56:2.94;
 const frame=rail?0x344951:stairs?0x683f30:0x483831;
 if(!rail){
  put(0,top+.075,0,3.48,.15,3.06,frame);
  for(const x of [-span,0,span])put(x,top-.04,0,.11,.11,2.94,ink);
  if(stairs)for(const side of [-1,1]){
   put(0,2,side*1.24,3.4,3.06,.1,0xab6948);
   for(let i=-3;i<=3;i++){
    put(i*.456,2.52,side*1.175,.422,1.29,.04,i%2?0xffce91:0xf7bb83);
    for(const y of [2.1,2.9])put(i*.456,y,side*1.14,.45,.04,.05,oak);
   }
  }
 }
 for(const list of [parts,lit,leaves]){
  if(!list.length)continue;
  const mat=new T.MeshBasicMaterial({toneMapped:false,fog:false,vertexColors:list!==lit});
  const mesh=new T.InstancedMesh(list===leaves?shaded(new T.IcosahedronGeometry(1)):list===lit?new T.BoxGeometry():shaded(new T.BoxGeometry()),mat,list.length),matrix=new T.Matrix4();
  list.forEach(([x,y,z,w,h,d,color],i)=>{mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(color))});root.add(mesh);
 }
 const other=root.clone();root.position.set(direct?-11:stairs?8:17,0,stairs?3.25:5.3);other.position.set(direct?-11:stairs?11:-16,0,rail?3.25:4.8);
 if(direct)root.rotation.y=Math.PI;if(stairs)other.rotation.y=Math.PI;
 // Twin pocket doors are part of the architecture. In each world the
 // near door is open on approach; both are shut at the same local pose
 // during handoff. Only the onward door opens as the eye walks out.
 function doors(scene,group,near){
  const panels=[],cube=new T.BoxGeometry(),mat=new T.MeshBasicMaterial({toneMapped:false,fog:false});
  for(const end of [-1,1])for(const side of [-1,1]){
   const c=rail?0x688588:stairs?0xa45439:0x855032;
   const glass=rail?0xb5dcd5:stairs?0xffcf99:0xffbb76;
   const mid=top-.97,base=height(span),width=rail?1.09:stairs?1.2:1.46;
   const tiles=[[0,(top+base)/2,0,.072,top-base+.12,width+.005,c],
    [0,mid,0,.085,1.23,width-.14,glass],[0,mid,-side*(width/2-.04),.1,1.39,.08,frame],
    [0,mid-.36,side*(.15-width/2),.133,.32,.044,rail?0xd1b889:ink]];
   for(const y of [mid-.62,mid+.62,base+.13])tiles.push([0,y,0,.1,.058,width,frame]);
   if(rail)tiles.push([0,mid-.22,0,.095,.09,width,0xe6aa54]);
   else for(let i=-2;i<=2;i++)tiles.push([0,mid,i*width/6,.091,1.22,.024,frame]);
   if(stairs)for(const y of [mid-.28,mid+.28])tiles.push([0,y,0,.1,.03,width,frame]);
   const panel=new T.InstancedMesh(cube,mat,tiles.length);
   tiles.forEach(([x,y,z,w,h,d,color],i)=>{panel.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));panel.setColorAt(i,new T.Color(color))});
   panel.position.set(end*span,0,side*width*1.5);group.add(panel);
   panels.push({panel,end,side,width});
  }
  const previous=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,world,cam,target){
   previous.call(this,renderer,world,cam,target);
   if(target)return;
   const p=cam.position,along=(p.x-group.position.x)*(group.rotation.y?-1:1);
   const inLane=Math.abs(p.z-group.position.z)<1.66&&p.y<top+.33;
   for(const {panel,end,side,width} of panels){
    const open=end===near?(inLane?T.MathUtils.smoothstep(end*along,.14,1.36):1):0;
    // Collapse the hidden part into its pocket, not through the exterior wall.
    const slide=open*(rail?.92:.98),z=side*(width+slide)*.5;
    if(z!==panel.position.z){panel.position.z=z;panel.scale.z=1-slide/width;panel.updateMatrixWorld(true)}
   }
  };
 }
 doors(a,root,-1);doors(b,other,1);
 a.add(root);b.add(other);
 return {height};
}
