import * as T from './three.js';


export function lovers(scene){
  const {sin,cos,PI}=Math, sides=[-1,1], V=(...a)=>new T.Vector3(...a);
  function group(parent,name,x=0,y=0,z=0){
    const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o;
  }
  const bench=group(scene,'tide bench',-3.9,0,.35);
  const wool=new T.MeshStandardMaterial({vertexColors:false,roughness:.86});
  const cube=new T.BoxGeometry();
  // Store poses relative to the rigid part; only the instance matrices change.
  function batch(parent,geometry){
    const parts=[];
    function add(bone,c,x,y,z,w,h,d,rx=0,rz=0,ry=0){
      const local=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(w,h,d));
      parts.push({bone,c,local});
    }
    function bake(){
      const mesh=new T.InstancedMesh(geometry,wool,parts.length),m=new T.Matrix4(),inv=m.clone();
      mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;parent.add(mesh);
      parts.forEach(({c},i)=>mesh.setColorAt(i,new T.Color(c)));
      return ()=>{
        inv.copy(parent.matrixWorld).invert();
        parts.forEach(({bone,local},i)=>mesh.setMatrixAt(i,m.multiplyMatrices(inv,bone.matrixWorld).multiply(local)));
        mesh.instanceMatrix.needsUpdate=true;
      };
    }
    return [add,bake];
  }
  const [slat,finishBench]=batch(bench,cube),iron=0x26434b,brass=0xe3b073;
  for(let i=0;i<8;i++){
    const back=i>=5;
    slat(bench,i%2?0xb87548:0x9c5739,0,back?.59+(i-5)*.119:.413,back?-.23-(i-5)*.018:(i-2)*.101,1.9,back?.103:.056,back?.045:.092,back?-.15:0);
  }
  for(const s of sides){
    slat(bench,iron,s*.77,.365,0,.065,.06,.49);
    slat(bench,iron,s*.77,.613,-.28,.057,.54,.047,-.15);
    for(const k of sides)slat(bench,iron,s*.77,.175,k*.18,.066,.36,.065,-k*.18);
    for(let i=0;i<3;i++)slat(bench,brass,s*.77,.59+i*.119,-.205-i*.018,.021,.021,.01);
  }
  finishBench()();
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++)pixels[4*i+3]=Math.round(170*Math.max(0,1-((i%64-31.5)**2+((i>>6)-31.5)**2)/1024)**2);
  const map=new T.DataTexture(pixels,64,64);map.needsUpdate=true;map.magFilter=T.LinearFilter;
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),plane=new T.PlaneGeometry();
  function shadow(parent,w,d,z){
    const m=new T.Mesh(plane,shade);m.rotation.x=-PI/2;m.position.set(0,.003,z);m.scale.set(w,d,1);parent.add(m);return m;
  }
  shadow(bench,2.55,1.18,0);
  const pair=portrait(scene,true);pair.position.set(-3.9,0,.35);
  const contact=shadow(pair,1.48,.67,.38);
  contact.material=shade.clone();
  let last=0,level=0;
  return (t=0)=>{
    const step=Math.min(.1,Math.max(0,t-last))/.55;last=t;
    level=T.MathUtils.clamp(level+(choice==='on'?step:-step),0,1);
    pair.visible=level>0;
    contact.material.opacity=pair.userData.coverage.value=T.MathUtils.smoothstep(level,0,1);
    if(pair.visible)pair.userData.torsos.forEach((o,i)=>{
      // The hips stay on the seat; feet never inherit the breath.
      o.scale.y=1+.005*Math.sin(t*1.52+i*.65);
      o.position.y=.44*(1-o.scale.y);
    });
  };
}
let choice='off',elapsed=10;
export function chooseEgg(key){choice=key;elapsed=key==='on'?0:10}
export function passOnce(scene){
 const duo=portrait(scene,false);
 return (dt=0)=>{
  elapsed=Math.min(10,elapsed+dt);
  duo.position.set(-3.6+.72*elapsed,.02,5.65);
  duo.visible=choice==='on'&&elapsed<10-1e-8;
  if(!duo.visible)return;
  duo.userData.coverage.value=T.MathUtils.smoothstep(Math.min(elapsed,10-elapsed),0,.58);
  const cycle=elapsed*.8*2*Math.PI;
  duo.userData.torsos.forEach((o,i)=>{
    const a=cycle+i*.38;
    o.position.y=.009*Math.cos(2*a);
    o.rotation.z=.012*Math.sin(a);
  });
  for(const {boot,leg,phase} of duo.userData.feet){
    const a=cycle+phase;
    // A 1.25 s stride: the planted half travels .45 m against the root.
    const z=.225*Math.cos(a),lift=Math.max(0,-Math.sin(a))**2;
    boot.position.set(boot.position.x,.049+.081*lift,z+.034);
    boot.rotation.x=.17*lift*Math.cos(a);
    const dy=.76-boot.position.y;
    leg.position.set(boot.position.x,.76-dy/2,z/2);
    leg.rotation.x=-Math.atan2(z,dy);
    leg.scale.y=Math.hypot(dy,z);
  }
  duo.userData.umbrella.position.y=1.815+.009*Math.cos(2*cycle);
 };
}
function portrait(scene,sit){
 const root=new T.Group();root.name=sit?'waitingPair':'passingPair';scene.add(root);root.visible=false;
 const feet=[],torsos=[],coverage={value:0};root.userData={feet,torsos,coverage};
 function ink(color){
  // Opaque depth-tested cloth, with a little fill even on moonless nights.
  const m=new T.MeshStandardMaterial({color,roughness:.9,emissive:color,emissiveIntensity:.24});
  // Shared screen-space dissolve preserves opaque depth ordering, even for overlapping hair.
  m.onBeforeCompile=s=>{s.uniforms.coverage=coverage;
   s.fragmentShader='uniform float coverage;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(coverage<1. && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=coverage)discard;
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=vec3(.29,.133,.052)*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
    #include <opaque_fragment>`)};
  return m;
 }
 const dark=ink(0x242233),wine=ink(0xa33749),gold=ink(0xbf794c),blue=ink(0x34536a),trim=ink(0xe9ba78),hair=ink(0x493039);
 const skin=ink(0xf2b38e),lip=ink(0xb46758);
 skin.emissiveIntensity=.48;lip.emissiveIntensity=.38;
 function add(parent,g,m,x,y,z){const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
 const sphere=new T.SphereGeometry(1,18,12);
 function oval(parent,m,x,y,z,w,h,d){const o=add(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
 function stroke(parent,m,r,points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return add(parent,new T.TubeGeometry(path,12,r,10,false),m,0,0,0);
 }
 function shape(parent,mat,rings){const a=[],idx=[],n=24;
  const curve=new T.CatmullRomCurve3(rings.map(([y,x,w])=>new T.Vector3(x,y,w)));
  const cs=curve.getPoints(28);
  cs.forEach(({x,y,z:w},i)=>{
   const k=i/28*(rings.length-1),j=Math.floor(k),f=k-j,l=rings[j],h=rings[j+1]||l;
   for(let q=0;q<n;q++){const t=q*2*Math.PI/n,v=i*n+q,next=i*n+(q+1)%n;
    a.push(x+Math.max(.001,w)*Math.cos(t),y,(l[4]||0)*(1-f)+(h[4]||0)*f+(l[3]*(1-f)+h[3]*f)*Math.sin(t));if(i)idx.push(v-n,v,next,next,next-n,v-n)} });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();return add(parent,g,mat,0,0,0)}
 for(const side of [-1,1]){
  const hips=new T.Group(),body=new T.Group();root.add(hips);hips.add(body);torsos.push(body);
  if(!sit)hips.rotation.y=Math.PI/2;
  hips.position.set(sit?side*.22:side*.135,0,sit?0:side*.211);
  const tall=side<0,H=(sit?1.39:1.79)-(tall?0:.105),lean=sit?(tall?.053:-.127):side*.025;
  const coat=tall?blue:gold,wrap=tall?dark:wine,base=sit?.44:(tall?.625:.518);
  shape(body,coat,[[base,0,.01,.01,sit?.16:0],[base+.02,0,.195,sit?.23:.162,sit?.17:0],
   [base+.115,0,.215,sit?.235:.158,sit?.17:0],[H-.57,lean*.21,.173,.138],
   [H-.39,lean*.35,.201,.137],[H-.31,lean*.53,.19,.13],[H-.24,lean*.73,.08,.09],[H-.22,lean,.001,.001]]);
  const head=new T.Group();body.add(head);head.position.set(lean,H-.143,.016);
  head.rotation.set(tall?.14:.105,sit?-side*.32:-side*.11,-lean*1.42);
  const locks=tall?dark:hair;
  oval(head,skin,0,-.009,.019,.114,.131,.119);
  // Hair stays behind the ears and above the brow; the front is a separate skin surface.
  oval(head,locks,0,.017,-.047,.125,.134,.102);
  oval(head,locks,0,.093,.004,.127,.068,.134).rotation.z=side*.12;
  for(const k of [-1,1]){
    oval(head,skin,k*.11,-.019,.017,.017,.028,.019);
    oval(head,locks,k*.106,.04,.036,.018,.054,.038);
    stroke(head,hair,.0038,[[k*.032,-.008,.133],[k*.046,-.012,.127],[k*.06,-.008,.119]]);
  }
  oval(head,skin,0,-.031,.133,.012,.015,.014);
  stroke(head,lip,.003,[[-.021,-.058,.128],[0,-.063,.127],[.021,-.058,.128]]);
  if(!tall){
    oval(head,hair,0,-.103,-.105,.134,.214,.083).rotation.x=.19;
    oval(head,hair,.028,.076,-.124,.079,.08,.071);
    oval(head,wine,.027,.052,-.137,.08,.022,.071);
  }
  const scarf=add(body,new T.TorusGeometry(.126,.043,12,32),wrap,lean*.73,H-.267,.014);
  scarf.rotation.x=1.41;scarf.rotation.y=lean;
  stroke(body,wrap,.038,[[lean*.73,H-.26,.123],[side*.063,H-.36,.135],[side*.077,H-.55,.132]]);
  for(let j=0;j<3;j++)oval(body,trim,0,H-.386-j*.08,.139,.012,.012,.009);
  for(const k of [-1,1]){
   const boot=oval(hips,dark,k*.087,.05,.45,.066,.049,.128);
   if(sit){
    shape(hips,dark,[[.045,k*.087,.059,.068,.4],[.31,k*.091,.074,.077,.351],[.51,k*.085,.087,.083,.33],[.54,k*.085,.001,.001,.32]]);
   }else{
    const leg=add(hips,new T.CylinderGeometry(.084,.055,1,16),dark,0,0,0);
    feet.push({boot,leg,phase:(k===1?Math.PI:0)+(tall?0:.38)});
   }
   const shoulder=[k*.143+lean*.5,H-.355,.018];
   const outer=sit?k===side:k===-side;
   if(!outer&&sit&&tall){
    stroke(body,coat,.064,[shoulder,[.305,.993,-.104],[.515,.961,-.096],[.594,.919,.004]]);
    oval(body,dark,.596,.923,.026,.061,.049,.06);
    continue;
   }
   const elbow=[k*(outer?.214:.148),H-.606,.064];
   const wrist=sit?[k*.073,.655,.254]:(!outer&&tall?[.211,1.291,.105]:[k*.171,H-.781,.138]);
   stroke(body,coat,.068,[shoulder,elbow,wrist]);
   oval(body,coat,...shoulder,.072,.075,.072);
   oval(body,dark,wrist[0],wrist[1]-.012,wrist[2]+.035,.062,.052,.074);
  }
 }
 if(!sit){
  const canopy=new T.Group();root.add(canopy);root.userData.umbrella=canopy;
  const profile=[[.89,0],[.85,.08],[.68,.185],[.34,.27],[0,.31]];
  wine.side=T.DoubleSide;
  add(canopy,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48),wine,0,0,0);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   stroke(canopy,trim,.004,profile.map(([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)]));
  }
  add(canopy,new T.CylinderGeometry(.012,.012,1.03,10),dark,0,-.16,0);
  oval(canopy,trim,0,.331,0,.024,.044,.024);
  stroke(canopy,dark,.017,[[0,-.643,0],[0,-.716,0],[.07,-.735,0],[.091,-.683,0]]);
 }
 return root;
}
