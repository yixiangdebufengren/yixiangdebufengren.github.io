import * as T from './three.js';

export function props(scene,hits){
  const pi=Math.PI, V=(...p)=>new T.Vector3(...p), up=V(0,1,0);
  let seed=417;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const cream=0xffefca,ink=0x233340,oak=0xae6033,red=0xf24747,sea=0x1aa598,metal=0xc1d2ce;
  // Bake transformed primitives into one vertex-coloured buffer per moving part.
  const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,10),limb=new T.CylinderGeometry(.57,1,1,8),ball=new T.IcosahedronGeometry(1,1),bud=new T.IcosahedronGeometry(1),leaf=new T.OctahedronGeometry();
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  const pose=new T.Object3D(),v=V(),color=new T.Color(),normal=new T.Matrix3();
  const pos=[],norm=[],rgb=[],idx=[];
  function add(g,p,size,c,rotation){
    pose.position.set(...p); pose.scale.set(...size);
    if(rotation?.isQuaternion)pose.quaternion.copy(rotation);else pose.rotation.set(...(rotation||[0,0,0]));
    pose.updateMatrix();normal.getNormalMatrix(pose.matrix);color.set(c);
    const base=pos.length/3,{position:a,normal:n}=g.attributes;
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(pose.matrix);pos.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
      rgb.push(color.r,color.g,color.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(base+i);
    else for(let i=0;i<a.count;i++)idx.push(base+i);
  }
  function flush(name,at){
    const g=new T.BufferGeometry();
    for(const [key,values] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
    g.setIndex(idx);idx.length=pos.length=norm.length=rgb.length=0;
    const m=new T.Mesh(g,mat);m.position.set(...at);m.name=name;scene.add(m);return m;
  }
  const box=(p,s,c,r)=>add(cube,p,s,c,r);
  function rod(a,b,r,c,g=pipe){
    const d=V(...b).sub(V(...a));
    add(g,V(...a).lerp(V(...b),.5).toArray(),[r,d.length(),r],c,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function target(action,p,s){
    const m=new T.Mesh(new T.BoxGeometry(...s),new T.MeshBasicMaterial({visible:false}));
    m.position.set(...p);m.userData.action=action;scene.add(m);hits.push(m);
  }
  // Crooked trunk and a spreading, wind-pruned crown.
  const bark=0x694536,fork=[-.21,1.94,0],crowns=[];
  rod([0,-.08,0],[.09,.9,.05],.46,bark,limb);rod([.09,.72,.05],fork,.32,bark,limb);
  rod(fork,[.1,4.5,-.15],.21,bark,limb);
  for(let i=0;i<10;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
    rod([0,.35,0],[x*.88,-.06,z*.86],.17,bark,limb);
    const y=2+i*.13,k=[x*.99,y+.45,z*.88],tip=[x*(2.15+rand()),y+1.16,z*2.12];
    rod([-.17,y,0],k,.154,bark,limb);rod(k,tip,.097,bark,limb);
    const twig=[tip[0]-.69*z,y+1.6,tip[2]+.85*x];rod(k,twig,.062,bark,limb);
    crowns.push(tip,twig,[x*1.32,y+1.78,z*1.2]);
  }
  flush('camphor',[-2.9,0,-2]);
  crowns.push([0,5,0],[.75,5.4,.2]);
  const greens=[0x285947,0x337554,0x538e43,0x79a940,0xaaca50,0xd4de72];
  for(const [x,y,z] of crowns){
    const level=Math.min(3,Math.floor(y-3+rand()));
    add(ball,[x,y,z],[1.14,.67,1],greens[level],[0,rand()*5,.32*rand()]);
    for(let i=0;i<14;i++){
      const a=rand()*2*pi,b=rand()*2-1,r=Math.sqrt(1-b*b),X=x+Math.cos(a)*r,Y=y+b*.64,Z=z+Math.sin(a)*r;
      const tone=Math.max(0,level+Math.round(b)+1);
      add(bud,[X,Y,Z],[.38,.25,.35],greens[tone],[rand(),a,0]);
      for(let j=0;j<4;j++)add(leaf,[X+rand()*.7-.35,Y+rand()*.52-.26,Z+rand()*.72-.36],[.14,.032,.069],greens[Math.min(5,tone+(rand()>.37?1:0))],[rand()*2,a,rand()*2-1]);
    }
  }
  const crown=flush('canopy',[-2.9,0,-2]);
  // Slatted park bench, silver rangefinder and its leather wrist strap.
  for(const x of [-.8,.8]){
    for(const z of [-.19,.19])rod([x,0,z],[x,.46,z],.037,ink);
    rod([x,.42,-.22],[x,.99,-.32],.032,ink);box([x,.42,0],[.086,.06,.53],ink);
  }
  for(let i=0;i<4;i++)box([0,.475,i*.135-.2],[2.05,.069,.124],i%2?oak:0xd78b49);
  for(let i=0;i<3;i++){
    box([0,.63+i*.15,-.21-i*.028],[2.05,.134,.065],i%2?oak:0xd78b49,[-.17,0,0]);
    for(const x of [-.8,.8])add(bud,[x,.63+i*.15,-.176-i*.028],[.013,.013,.009],metal);
  }
  box([.57,.64,.05],[.42,.249,.17],ink);box([.57,.74,.05],[.426,.069,.18],metal);
  box([.57,.792,.05],[.16,.05,.13],cream);box([.695,.74,.145],[.066,.042,.014],ink);
  for(const [z,r,c] of [[.15,.123,metal],[.19,.108,ink],[.236,.086,metal],[.25,.071,0x123d53]])rod([.57,.63,z-.03],[.57,.63,z+.012],r,c);
  add(bud,[.546,.656,.264],[.019,.019,.006],0xaaffff);add(pipe,[.4,.789,.05],[.035,.032,.035],red);
  add(new T.TorusGeometry(.11,.009,5,18),[.26,.525,.1],[1, .56,1],oak,[pi/2,0,0]);
  flush('bench',[-2.32,0,-1.09]);target('camera',[-1.75,.68,-.95],[.81,.68,.65]);
  // Step-through city bicycle with cream sidewalls and a woven basket.
  for(const x of [-.53,.53]){
    for(const [r,w,c] of [[.32,.032,ink],[.297,.013,cream],[.272,.009,metal]])add(new T.TorusGeometry(r,w,6,32),[x,.35,0],[1,1,1],c);
    for(let i=0;i<16;i++)rod([x,.35,0],[x+.27*Math.cos(i*pi/8),.35+.27*Math.sin(i*pi/8),0],.003,metal);
  }
  const A=[-.53,.35,0],B=[-.2,.835,0],C=[-.047,.3,0],D=[.36,.83,0];
  for(const [a,b] of [[A,B],[A,C],[B,C],[C,D],[D,[.53,.35,0]],[[-.13,.57,0],D]])rod(a,b,.022,sea);
  rod(C,[-.23,.93,0],.013,metal);add(ball,[-.228,.936,0],[.145,.042,.094],oak);
  rod(D,[.29,1.08,0],.016,metal);rod([.29,1.08,-.24],[.29,1.08,.24],.018,metal);
  for(const z of [-.24,.24])rod([.29,1.08,z],[.155,1.08,z],.024,oak);
  for(let i=0;i<5;i++)add(new T.TorusGeometry(.138+i*.009,.013,5,16),[.53,.81+i*.044,0],[1,1,1],0xd79c54,[pi/2,0,0]);
  rod(C,[-.047,.3,.09],.084,metal);rod([-.047,.3,.09],[.04,.19,.09],.013,ink);box([.04,.19,.1],[.09,.028,.1],oak);
  flush('bicycle',[-2,0,1]).rotation.y=.535;
  // Seafoam counter with striped canvas, scalloped hem and hanging melon badge.
  for(const x of [-1.29,1.29])for(const z of [-.5,.5])box([x,1.22,z],[.078,2.44,.078],oak);
  for(let i=-7;i<=7;i++)box([i*.18,.49,0],[.174,.94,.99],i%2?sea:0x39bca8);
  for(const y of [.11,.93])box([0,y,0],[2.86,.105,1.18],cream);
  for(let i=-6;i<=6;i++){
    const c=i%2?red:cream,x=i*.245;
    box([x,2.55,0],[.246,.059,1.9],c,[.206,0,0]);box([x,2.285,.93],[.246,.154,.05],c);
    add(ball,[x,2.217,.93],[.126,.109,.028],c);
  }
  function slice(x,y,z,s){
    for(const [r,c,d] of [[1,0x136e51,0],[.89,cream,.012],[.81,red,.023]])add(new T.CircleGeometry(r*s,24,pi,pi),[x,y,z+d],[1,1,1],c);
    for(let i=-2;i<=2;i++)add(bud,[x+i*.242*s,y-(.52-.054*i*i)*s,z+.029],[.033*s,.068*s,.009],ink);
  }
  slice(-.62,.751,.505,.545);
  for(let i=0;i<6;i++){
    const x=-1.095+i*.211,z=.35,c=[red,0xffac35,sea][i%3];
    add(pipe,[x,1.142,z],[.085,.318,.085],c);add(pipe,[x,1.155,z],[.087,.116,.087],cream);
    add(pipe,[x,1.304,z],[.086,.024,.086],metal);slice(x,1.185,z+.087,.05);
    rod([x,1.31,z],[x+.052,1.488,z],.01,red);
  }
  for(const [x,y] of [[.32,1.212],[.92,1.212],[.62,1.59]]){
    add(ball,[x,y,0],[.309,.25,.26],0x67b54d);
    for(let i=-2;i<=2;i++){
      const r=Math.sqrt(1-(i*.34)**2);add(new T.TorusGeometry(1,.057,5,20),[x+i*.105,y,0],[.261*r,.25*r,.28],0x156944,[0,pi/2,0]);
    }
  }
  flush('watermelon-soda',[3.3,0,-4]);target('drink:0',[2.7,1.23,-3.6],[1.57,1,.9]);
  // Soft overlapping leaf shadows: stamp once into a small texture, drift in the breeze.
  const N=256,data=new Uint8Array(N*N*4);
  for(let i=0;i<760;i++){
    const a=rand()*2*pi,r=Math.sqrt(rand())*110,x=128+r*Math.cos(a),y=128+r*Math.sin(a),w=3+rand()*10;
    for(let j=Math.floor(y-w);j<=y+w;j++)for(let k=Math.floor(x-w);k<=x+w;k++){
      const q=(j*N+k)*4,d=((k-x)**2+1.8*(j-y)**2)/(w*w);
      if(d>=1)continue;
      data[q]=data[q+1]=data[q+2]=255;data[q+3]=Math.min(224,data[q+3]+110*Math.min(1,(1-d)*2)*(1-r/153));
    }
  }
  const tex=new T.DataTexture(data,N,N);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  const shadow=new T.Mesh(new T.PlaneGeometry(7.9,6.7),new T.MeshBasicMaterial({map:tex,color:0x142940,transparent:true,depthWrite:false,opacity:.45}));
  shadow.rotation.x=-pi/2;shadow.position.set(-2.1,.014,-1.25);shadow.name='dapple';scene.add(shadow);
  return (t,mode,hour=12)=>{
    const wind=Math.sin(t*1.12)+.39*Math.sin(t*2.65);
    crown.rotation.z=.009*wind;crown.rotation.y=.012*Math.sin(.65*t);
    shadow.position.x=-2.1+.071*wind;shadow.position.z=-1.25+.056*Math.cos(.82*t);
    shadow.rotation.z=.025*Math.sin(.75*t);shadow.material.opacity=.12+.39*Math.max(0,Math.sin((hour-6)*pi/12))*(mode==='rain'?.36:1);
  };
}
