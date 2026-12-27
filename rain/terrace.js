import * as T from './three.js';

export function terrace(scene){
  const pi=Math.PI,tau=2*pi,{sin,cos}=Math,V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),Z=V(0,0,1);
  let seed=761; const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const batches=new Map(), frame=new T.Matrix4(),o=new T.Object3D();
  const timber=0xa66036,bronze=0x483932,gold=0xdaaa61,cream=0xfff2d3,teal=0x34736b;
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),bud=new T.SphereGeometry(1,8,5),disk=new T.CylinderGeometry(1,1,1,48),pole=new T.CylinderGeometry(1,1,1,10),rim=new T.TorusGeometry(1,.045,8,48),band=new T.TorusGeometry(1,.016,6,64),tyre=new T.TorusGeometry(1,.079,10,64),loop=new T.TorusGeometry(1,.16,8,24);
  // Local coordinates allow furniture, bike and flowers to share one batch per shape.
  function local(x,y,z,a=0){frame.makeRotationY(a).setPosition(x,y,z)}
  function put(g,c,x,y,z,w,h,d,q){
    o.position.set(x,y,z);o.scale.set(w,h,d);
    if(q?.isQuaternion)o.quaternion.copy(q);else o.rotation.set(...(q||[0,0,0]),'YXZ');
    o.updateMatrix();if(!batches.has(g))batches.set(g,[]);
    batches.get(g).push([o.matrix.clone().premultiply(frame),c]);
  }
  const box=(c,...p)=>put(cube,c,...p),orb=(c,...p)=>put(ball,c,...p),dot=(c,...p)=>put(bud,c,...p),cyl=(c,x,y,z,r,h)=>put(disk,c,x,y,z,r,h,r),ring=(c,x,y,z,r,g=rim)=>put(g,c,x,y,z,r,r,r,[pi/2,0,0]);
  function rod(c,r,a,b){const dir=V(...b).sub(V(...a)),len=dir.length();put(pole,c,...V(...a).lerp(V(...b),.5).toArray(),r,len,r,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))}
  function sweep(c,r,n,path){let a=path(0);for(let i=1;i<=n;i++){let b=path(i/n);rod(c,r,a,b);a=b}}
  // Cupped corollas: each petal has a raised tip and a folded centre.
  function corolla(n,width,lift){
    const p=[],idx=[];
    for(let j=0;j<n;j++){
      const a=j*tau/n,k=p.length/3;
      for(const [u,v,w] of [[0,0,0],[.43,-width,.1],[.91,-width*.67,lift],[1,0,lift],[.91,width*.67,lift],[.43,width,.1],[.57,0,.025]])p.push(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),w);
      for(let i=0;i<6;i++)idx.push(k+6,k+i,k+(i+1)%6);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const leaf=corolla(1,.35,.32),floret=corolla(4,.43,.23),daisy=corolla(11,.159,.16),rose=corolla(6,.45,.54);
  const greens=[0x296252,0x578448,0x789a54,0x3a754f,0x91ad63],pick=a=>a[Math.floor(rand()*a.length)];
  const face=(n,a)=>new T.Quaternion().setFromUnitVectors(Z,n).multiply(new T.Quaternion().setFromAxisAngle(Z,a));
  function leaves(x,y,z,r,count){for(let j=0;j<count;j++){
    const a=j*2.4,s=r*(.55+.52*rand());put(leaf,pick(greens),x,y,z,s,s,s,[-1.18+rand()*.92,a,rand()*1.4-.7]);
  }}
  function flower(x,y,z,r,c,kind=daisy){
    const n=V(rand()-.5,.4+rand(),.45+rand()).normalize(),q=face(n,rand()*pi);
    put(kind,c,x,y,z,r,r,r,q);
    if(kind===rose){for(let i=1;i<=2;i++){const s=r*(1-i*.26);put(rose,i===1?0xff91a0:0xd7506a,...V(x,y,z).addScaledVector(n,i*r*.17).toArray(),s,s,r,face(n,i*.47))}}
    dot(0xffbe49,...V(x,y,z).addScaledVector(n,r*(kind===rose?.49:.1)).toArray(),.23*r,.23*r,.23*r);
  }
  function bouquet(x,y,z,h,r,count){for(let i=0;i<count;i++){
    const a=i*2.399,s=Math.sqrt(i/count),dx=h*.68*s*cos(a),dz=h*.54*s*sin(a),dy=h*(1-.33*s+rand()*.22);
    rod(0x597740,.003,[x,y,z],[x+dx,y+dy,z+dz]);leaves(x+dx*.47,y+dy*.47,z+dz*.47,r*2,3);
    flower(x+dx,y+dy,z+dz,r*(.74+.4*rand()),i%4===1?0xffc0aa:0xfffdf0,i%4===1?rose:daisy);
  }}
  function hydrangea(x,y,z,r){
    const base=new T.Color(pick([0x758be2,0x699fdf,0xaf92e0,0x8e84dc,0x96bbff]));
    orb(base.clone().multiplyScalar(.53),x,y,z,.89*r,.86*r,.89*r);
    for(let i=0;i<44;i++){
      const a=2.4*i,v=1-i/28,u=Math.sqrt(1-v*v),n=V(u*cos(a),v,u*sin(a)),s=r*(.265+rand()*.115),c=base.clone().lerp(new T.Color(0xf8eaff),rand()*.36).multiplyScalar(.67+.32*v+.22*rand());
      put(floret,c,...V(x,y,z).addScaledVector(n,r*(.88+rand()*.12)).toArray(),s,s,s,face(n,a));
    }
  }
  function planter(x,z,w,a){
    local(x,0,z,a);box(0x55352c,0,.18,0,w,.27,.41);
    for(const end of [-1,1])for(const side of [-1,1])box(bronze,end*(w*.5-.11),.023,side*.17,.105,.046,.108);
    for(const side of [-1,1]){
      for(let j=0;j<3;j++)box([0x925336,0xb8784d,0xa66844][j],0,.09+j*.095,.216*side,w,.089,.03);
      box(timber,side*w*.5,.18,0,.034,.294,.46);box(0xce9057,0,.335,.214*side,w+.055,.035,.056);
      for(const end of [-1,1]){box(bronze,end*(w*.5-.11),.18,.238*side,.047,.32,.018);for(const y of [.092,.284])dot(gold,end*(w*.5-.11),y,.25*side,.012,.012,.01)}
    }
    const N=Math.ceil(w/.31);
    for(let i=0;i<N;i++){
      const dx=w*((i+.5)/N-.5),h=.58+rand()*.22;
      rod(0x426b39,.012,[dx,.31,0],[dx,h,0]);
      for(let j=0;j<4;j++)leaves(dx+rand()*.22-.11,.35+j*.054,rand()*.25-.125,.275,8);
      hydrangea(dx,h,rand()*.13-.065,.145+.073*rand());
      bouquet(dx,.36,.18,.22,.042,4);
    }
  }
  planter(-4.43,1.6,2.78,pi/2);planter(-3.16,3.08,1.86,0);planter(3.91,3.12,1.55,0);planter(4.22,.39,.94,0);planter(-2.9,.32,1.74,0);
  for(const side of [-1,1]){
    local(side===1?2.93:-3.94,0,.126);
    const stem=u=>[side*(.104*sin(u*16)-Math.max(0,u-.78)*3.8),u*2.73,.061*cos(u*16)+.04];
    sweep(0x4e6737,.018,42,stem);
    for(let i=0;i<42;i++){
      const a=stem(i/42),b=[a[0]+rand()*.42-.21,a[1]+.084,a[2]+rand()*.135];rod(0x527644,.006,a,b);leaves(...a,.139,5);leaves(...b,.105,3);
      if(i%3===0||rand()<.18)flower(b[0],b[1],b[2]+.04,.052+rand()*.052,0xffcdcb,rose);
    }
  }
  // Steam-bent oak chairs with padded piped seats and a curved fan back.
  function chair(x,z,a){
    local(x,0,z,a);cyl(timber,0,.418,0,.247,.06);orb(teal,0,.457,0,.235,.047,.235);ring(0xe0bb80,0,.461,0,.232,band);
    for(const u of [-1,1])for(const v of [-1,1]){
      rod(timber,.023,[u*.196,.018,v*.197],[u*.145,.415,v*.145]);rod(bronze,.024,[u*.196,.001,v*.197],[u*.19,.052,v*.19]);
    }
    ring(timber,0,.213,0,.235);
    const back=(f,h)=>[.24*sin(f),.435+.474*h,.235*cos(f)+h*.054];
    for(let i=-3;i<=3;i++)rod(timber,Math.abs(i)===3?.024:.012,back(i*.36,0),back(i*.36,1));
    for(const h of [.88,1])sweep(timber,.029,22,u=>back((u-.5)*2.16,h));
  }
  function cafe(x,z,alt){
    local(x,0,z);cyl(bronze,0,.027,0,.292,.054);orb(bronze,0,.064,0,.188,.08,.188);cyl(bronze,0,.38,0,.057,.67);
    for(const y of [.146,.598,.65])ring(gold,0,y,0,.062,tyre);
    cyl(bronze,0,.686,0,.32,.053);cyl(0x85482b,0,.737,0,.56,.066);ring(gold,0,.747,0,.555,band);cyl(0xe0ac72,0,.772,0,.556,.016);
    ring(0x99603c,0,.779,0,.531,band);
    const X=-.28,D=-.075;
    cyl(cream,X,.792,D,.145,.017);ring(gold,X,.801,D,.134,band);
    orb(cream,X,.88,D,.099,.083,.099);cyl(cream,X,.905,D,.099,.059);ring(cream,X,.935,D,.097);put(loop,cream,X-.104,.884,D,.046,.041,.046);
    cyl(0x72391e,X,.935,D,.091,.004);cyl(0xce8648,X,.938,D,.083,.003);
    for(let i=0;i<4;i++)for(const s of [-1,1])orb(cream,X+s*.019,.94,D+i*.019-.034,.028-i*.003,.002,.009,[0,s*.48,0]);
    // Brass spoon on the saucer; leave the sealed letter and the cup handle clear.
    rod(gold,.006,[X+.107,.809,D-.061],[X+.141,.81,D+.094]);
    orb(gold,X+.107,.81,D-.061,.015,.004,.024,[0,.21,0]);
    const P=.311; cyl(alt?cream:teal,P,.794,0,.161,.023);ring(gold,P,.805,0,.149,band);
    for(let i=0;i<5;i++)cyl(i%2?cream:alt?0x8fa751:0xf0be6d,P,.818+i*.023,0,.093,.024);
    orb(cream,P,.929,0,.094,.026,.094);
    for(let i=0;i<3;i++)orb(alt?0x704170:0xe24248,P+.042*cos(i*2.1),.968,.042*sin(i*2.1),.031,.036,.031);
    leaves(P,.991,0,.047,3);
    if(alt){orb(teal,0,.882,-.325,.084,.103,.084);cyl(teal,0,.978,-.325,.038,.083);ring(gold,0,1.02,-.325,.039,tyre);bouquet(0,1.013,-.325,.184,.035,7)}else{
      // A folded linen napkin; keep the letter and the doorway visible.
      box(cream,.026,.791,-.285,.207,.012,.26,[0,.14,0]);
      for(const x of [-.05,-.022])box(teal,x,.799,-.285,.009,.003,.238,[0,.14,0]);
    }
    for(const angle of alt?[-1.15,1.93]:[-2.97,1.12])chair(x+.765*sin(angle),z+.765*cos(angle)+(angle< -2?.19:0),angle);
  }
  cafe(1.55,1.8,false);cafe(-2.13,1.68,true);
  // Enamel step-through bicycle, cream sidewalls, wicker basket.
  local(3.982,0,1.688,.84);
  const enamel=0x66bcb0,steel=0xb5b5a3,leather=0x8c4629;
  for(const x of [-.56,.56]){
    for(const [g,c,r] of [[tyre,0x383334,.342],[rim,cream,.325],[band,steel,.308]])put(g,c,x,.37,0,r,r,r);
    for(let i=0;i<24;i++){const a=tau*i/24;rod(steel,.003,[x,.37,i%2?.039:-.039],[x+.309*cos(a),.37+.309*sin(a),0])}
    rod(bronze,.03,[x,.37,-.082],[x,.37,.082]);sweep(enamel,.018,28,u=>[x+.392*cos(u*2.58+.29),.37+.392*sin(u*2.58+.29),0]);
  }
  for(const s of [-1,1]){
    const rear=[-.56,.37,.06*s];rod(enamel,.016,rear,[-.21,.83,0]);rod(enamel,.016,rear,[-.083,.332,0]);rod(enamel,.019,[.56,.37,.06*s],[.386,.83,0]);
    rod(steel,.011,[.346,1.113,0],[.276,1.171,.22*s]);rod(leather,.023,[.276,1.171,.22*s],[.145,1.156,.24*s]);
    rod(steel,.013,[-.083,.332,.083*s],[-.083+.13*s,.332,.083*s]);box(bronze,-.083+.13*s,.332,.12*s,.072,.023,.09);
  }
  rod(enamel,.024,[-.083,.332,0],[-.24,.937,0]);orb(leather,-.242,.951,0,.146,.044,.091);
  rod(steel,.019,[.414,.727,0],[.346,1.113,0]);rod(enamel,.031,[.414,.73,0],[.366,.975,0]);
  sweep(enamel,.026,18,u=>[-.125+.515*u,.48+.394*u*u,0]);rod(enamel,.021,[-.083,.332,0],[.41,.731,0]);
  put(rim,gold,-.083,.332,.073,.105,.105,.105);rod(bronze,.012,[-.21,.34,.05],[-.33,.01,.236]);
  for(let i=0;i<10;i++)ring(i%2?0xad6533:0xd29250,.612,.82+.024*i,0,.144+i*.007,tyre);
  for(let i=0;i<18;i++){const a=tau*i/18;rod(0xa56a39,.009,[.612+.14*cos(a),.818,.14*sin(a)],[.612+.206*cos(a),1.041,.206*sin(a)])}
  leaves(.612,1.02,0,.218,26);bouquet(.612,.966,0,.294,.059,16);
  const group=new T.Group();group.name='紫陽花のテラス';scene.add(group);
  const breeze={value:0};
  for(const [geo,items] of batches){
    const petals=[leaf,floret,daisy,rose].includes(geo);
    const material=new T.MeshStandardMaterial({roughness:petals?.78:.47,side:petals?T.DoubleSide:T.FrontSide});
    // Only flex blade tips; the stem and static shadow atlas stay anchored.
    if(geo===leaf)material.onBeforeCompile=s=>{
      s.uniforms.breeze=breeze;
      s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       transformed.z+=.061*position.x*position.x*sin(breeze+dot(instanceMatrix[3].xyz,vec3(1.5,3.,.87)));`);
    };
    const mesh=new T.InstancedMesh(geo,material,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  }
  return (t,day,night)=>{breeze.value=t*1.55+.47*sin(.89*t)};
}
