import * as T from './three.js';

const {sin,cos,abs,hypot,PI}=Math, tau=2*PI, smooth=T.MathUtils.smoothstep;
function hill(x,z){
  const a=abs(x), lateral=smooth(a,6,13), north=smooth(-z,6,15);
  return lateral*(1.15+.73*sin(z*.32+x*.28)+.32*cos(x*.82-z*.21))
    +north*(.46*sin(.51*x+.23*z)-.34+.24*cos(.63*z))
    -6*smooth(-z,16+.9*sin(x*.44),25)-7*smooth(a,17+sin(.3*z),24)-6*smooth(z,11,17);
}

// Shared, vertex-coloured templates. Local +Z points out of the seed head.
function shape(){
  const p=[],c=[],ix=[],color=new T.Color();
  function v(x,y,z,rgb){p.push(x,y,z);c.push(...color.set(rgb).toArray());return p.length/3-1}
  function face(a,b,d){ix.push(a,b,d)}
  function finish(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
  return {v,face,finish};
}
function sunflower(level){
  const {v,face,finish}=shape(), close=level===0,far=level===2;
  const n=far?1:close?6:3;
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=far?PI:(i+1)*tau/n;
    const stem=(q,h)=>v(.023*cos(q),h,.023*sin(q),h>0?0x90a635:0x355722);
    const A=stem(a,-.045),B=stem(b,-.045),C=stem(b,1.42),D=stem(a,1.42);
    face(A,D,B);face(B,D,C);
  }
  for(let i=0;i<(close?8:far?4:6);i++){
    const a=2.4*i+.27,h=.31+i*(close?.134:far?.224:.174),s=.44-.015*i;
    const leaf=(r,w,y,col)=>v(s*(r*cos(a)-w*sin(a)),h+y,s*(r*sin(a)+w*cos(a)),col);
    const base=leaf(0,0,0,0x477329),l=leaf(.44,.31,.074,0x64962c),r=leaf(.44,-.31,.063,0x477e29),tip=leaf(1,0,-.07,0x97b93e);
    if(far){face(base,l,r);face(l,tip,r)}else{
      const vein=leaf(.51,0,.14,0x9ac048);
      face(base,l,vein);face(l,tip,vein);face(tip,r,vein);face(r,base,vein);
    }
  }
  const polar=(a,r,z,col)=>v(r*cos(a),1.42+.95*r*sin(a)+.31*z,.95*z-.31*r*sin(a),col);
  const N=close?24:far?12:18;
  const center=polar(0,0,.089,0x39221d);
  for(let i=0;i<N;i++){
    const a=i*tau/N,b=(i+1)*tau/N;
    const L=polar(a,.133,.042,0xaa5916),R=polar(b,.133,.042,0xa85416);
    face(center,L,R);
    if(close){
      const back=polar(0,0,-.05,0x547623);face(back,R,L);
      for(let j=0;j<2;j++){
        const q=a+j*PI/N,d=.317+.021*sin(i*37)-j*.035,k=.016+.032*cos(i*13)-.045*j;
        const root=polar(q,.104,.023-j*.025,0xf18408),u=polar(q-.155,.211,k,0xffbb04),w=polar(q+.155,.211,k,0xffcb0f),tip=polar(q+.05,d,k+.041,0xffef62),ridge=polar(q,.23,k+.03,0xffdd23);
        face(root,u,ridge);face(u,tip,ridge);face(tip,w,ridge);face(w,root,ridge);
      }
    }else{
      const tip=polar((a+b)/2,.312+.016*sin(i*13),.012,0xffed45);
      const left=polar(a-.081,.13,.033,0xffa300),right=polar(b+.081,.13,.033,0xffb000);
      face(left,tip,right);
      if(!far){const joint=polar(b,.248,.022,0xffda0d);face(tip,joint,right);face(joint,polar(b+PI/N,.307,.012,0xffe840),right)}
    }
  }
  if(close)for(let i=0;i<78;i++){
    const a=2.39996*i,r=.123*Math.sqrt((i+.5)/78),z=.098-r*.35,col=i>60?0xffb623:i%3?0x79421d:0xba7327;
    face(polar(a,r-.009,z,col),polar(a+.009/r,r+.005,z,col),polar(a-.009/r,r+.005,z,col));
  }
  return finish();
}

export function meadow(scene){
  let seed=49317;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const u={mTime:{value:0},mWind:{value:0},mSnow:{value:0},mWet:{value:0}};
  const uniforms='uniform float mTime,mWind,mSnow,mWet;\n';
  function batch(name,g,m,items){
    const o=new T.InstancedMesh(g,m,items.length);o.name=name;
    items.forEach(([mat,col],i)=>{o.setMatrixAt(i,mat);if(col)o.setColorAt(i,col)});
    scene.add(o);return o;
  }
  const dirt=new Uint8Array(128*128*4);for(let i=0;i<dirt.length;i++)dirt[i]=rnd()*256;
  const tex=new T.DataTexture(dirt,128,128);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  const gm=new T.MeshLambertMaterial({color:0xffffff});
  gm.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{mNoise:{value:tex}});
    s.vertexShader='varying vec2 hillside;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhillside=position.xz;');
    s.fragmentShader=uniforms+'varying vec2 hillside; uniform sampler2D mNoise;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=hillside;
      vec3 broad=texture2D(mNoise,p*.005).rgb;
      vec3 grain=texture2D(mNoise,p*.13).rgb;
      vec3 clump=texture2D(mNoise,p*.026).rgb;
      float d=abs(p.x)+.21*(clump.r-.5)+.1*(grain.r-.5)+.16*(broad.g-.5);
      float verge=smoothstep(1.11,1.29,d);
      vec3 path=mix(vec3(.39,.205,.091),vec3(.86,.61,.335),.35*broad.b+.34*grain.g+.31*clump.b);
      path*=.86+.14*smoothstep(.07,.36,abs(d-.58));
      vec3 lawn=mix(vec3(.036,.108,.023),vec3(.31,.47,.074),broad.g*.65+grain.b*.15+clump.g*.2);
      vec3 base=mix(path,lawn,verge);
      float pool=smoothstep(.82,.88,.48*broad.r+.24*clump.g+.04*grain.r+.42*mWet)*(1.-verge)*mWet;
      float ice=smoothstep(.72,.98,1.17*mSnow+.34*broad.g+.22*clump.g+.12*grain.g-.14*(1.-verge));
      base=mix(base*(1.-.29*mWet),vec3(.27,.41,.48)+.08*sin(48.*p.y+clump.g*6.+mTime*2.),pool);
      diffuseColor.rgb=mix(base,vec3(.81,.9,1.)*(.87+.13*grain.b),ice);
    `);
  };
  const land=new T.PlaneGeometry(48,42,96,84).rotateX(-PI/2).translate(0,0,-4),p=land.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,hill(p.getX(i),p.getZ(i)));
  land.computeVertexNormals();const ground=new T.Mesh(land,gm);ground.name='hill';ground.receiveShadow=true;scene.add(ground);
  const plants=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  plants.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=uniforms+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec2 root=instanceMatrix[3].xz;
      float wave=sin(.84*root.x+.49*root.y-1.64*mTime)+.36*sin(1.74*root.y-2.7*mTime);
      float bend=(.048+.147*mWind)*(.63+wave)*smoothstep(0.,1.52,position.y);
      transformed+=vec3(instanceMatrix[0].x,0.,instanceMatrix[2].x)*bend;
      transformed.y-=bend*bend*.42;
      vColor.rgb=mix(vColor.rgb*(1.+.085*wave-.14*mWet),vec3(.83,.91,1.),mSnow*(.12+.63*max(0.,normal.y)));
    `);
  };
  const buckets=[[],[],[]],grass=[],dummy=new T.Object3D();
  const blocked=(x,z)=>abs(x)<1.41||hypot(x+2.9,z+2)<2.51||hypot(x-3.3,z+4)<2.1||hypot(x+2,z-1)<1.31;
  for(let a=-18;a<18;a+=.68)for(let b=-18;b<10;b+=.68){
    const x=a+.48*rnd(),z=b+.48*rnd(),y=hill(x,z);
    if(blocked(x,z)||rnd()<.06)continue;
    const d=hypot(x,z-6),level=d<5.7?0:d<12?1:2;
    dummy.position.set(x,y,z);dummy.rotation.set((rnd()-.5)*.24,(rnd()-.5)*1.65-x*.039,(rnd()-.5)*.26,'YXZ');
    const k=.84+.35*rnd();dummy.scale.set(k,k+.085*sin(x+z*.45),k);dummy.updateMatrix();
    buckets[level].push([dummy.matrix.clone(),new T.Color(.86+.14*rnd(),.72+.28*rnd(),.6+.4*rnd())]);
  }
  buckets.forEach((items,i)=>batch('sunflower-'+i,sunflower(i),plants,items));
  const blade=shape();
  for(let j=0;j<5;j++){
    const a=j*2.4,x=.09*cos(a),z=.09*sin(a);
    blade.face(blade.v(x-.021,-.022,z,0x335728),blade.v(x+.021,-.022,z+.012,0x487723),blade.v(x*1.7,.13+.2*rnd(),z*1.7,j%2?0xa3bd38:0xd8cf58));
  }
  for(let i=0;i<3300;i++){
    const x=(rnd()<.5?-1:1)*(1.26+11*rnd()**2),z=9-rnd()*23;
    if(abs(x)>1.6&&!blocked(x,z))continue;
    dummy.position.set(x,hill(x,z),z);dummy.scale.setScalar(.46+1.04*rnd());dummy.rotation.set(0,rnd()*tau,0);dummy.updateMatrix();grass.push([dummy.matrix.clone()]);
  }
  batch('grasses',blade.finish(),plants,grass);
  const wings=shape();
  for(const side of [-1,1])for(const dir of [-1,1]){
    const base=wings.v(0,0,0,0x382632),a=wings.v(side*.083,0,.064*dir,0xfffaf0),b=wings.v(side*.061,0,0,0xffefd3),tip=wings.v(side*.102,0,.048*dir,0x253347);
    wings.face(base,a,b);wings.face(a,tip,b);
  }
  const wingMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  wingMat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=uniforms+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float flap=sin(26.*mTime+instanceMatrix[3].x)*1.08+.28;
    transformed.y=abs(position.x)*sin(flap); transformed.x*=cos(flap);
  `)};
  const bugs=batch('butterflies',wings.finish(),wingMat,Array.from({length:12},(_,i)=>[new T.Matrix4(),new T.Color([0xffad39,0x69deff,0xfff8bf][i%3])]));
  bugs.frustumCulled=false;bugs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const sparks=new T.BufferGeometry(),pos=[];
  for(let i=0;i<136;i++)pos.push((rnd()-.5)*19,.35+rnd()*2.3,6-rnd()*19);
  sparks.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const flies=new T.Points(sparks,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:uniforms+`varying float glow;
    void main(){float a=position.x*6.+position.z;glow=.52+.48*sin(a+2.2*mTime);
      vec4 v=modelViewMatrix*vec4(position+.4*vec3(sin(a+mTime),cos(a+.73*mTime),sin(a-.6*mTime)),1.);
      gl_PointSize=clamp(142./max(1.,-v.z),3.,36.);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying float glow;
    void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q);gl_FragColor=vec4(1.,1.,.21,glow*(exp(-145.*r)+.33*exp(-18.*r)));}`
  }));scene.add(flies);
  return (t,mode,hour,gust=0,snow=0,wet=0)=>{
    u.mTime.value=t;u.mWind.value=gust;u.mSnow.value=snow;u.mWet.value=wet;
    const day=hour>6&&hour<18.6;
    flies.visible=!day&&snow<.18&&wet<.68;bugs.visible=day&&snow<.12&&wet<.51;
    if(bugs.visible){for(let i=0;i<bugs.count;i++){
      const a=i*2.4+t*(.32+i*.017),x=(i%2?1:-1)*(2+i*.32)+1.84*sin(a),z=4-i*1.34+1.7*cos(a);
      dummy.position.set(x,hill(x,z)+1.86+.36*sin(a*3)+.08*cos(t*5+i),z);dummy.rotation.set(.35,a,.34*sin(3*a));dummy.scale.setScalar(1);dummy.updateMatrix();bugs.setMatrixAt(i,dummy.matrix);
    }bugs.instanceMatrix.needsUpdate=true}
  };
}
