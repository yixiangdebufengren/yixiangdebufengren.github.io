import * as T from './three.js';

// Bake rounded cloud lobes into one wrapping panorama. R is shadow/light,
// G is optical coverage. No canvas, image requests or volume ray marching.
function banks(rand){
 const W=2048,H=192, pixels=new Uint8Array(W*H*4);
 function puff(x,y,w,h,light){
  for(let j=Math.max(0,Math.floor(y-h));j<Math.min(H,y+h);j++){
   const b=(j-y)/h,span=w*Math.sqrt(Math.max(0,1-b*b));
   for(let i=Math.ceil(x-span);i<x+span;i++){
    const a=(i-x)/w,k=4*(j*W+((i+W)%W)),z=Math.sqrt(Math.max(0,1-a*a-b*b));
    const value=light+65*b-24*a+32*z;
    pixels[k]=Math.max(pixels[k],Math.min(255,value));pixels[k+1]=Math.max(pixels[k+1],Math.min(255,z*850));
   }
  }
 }
 for(const [x,y,w,h] of [[1000,23,64,13],[1115,23,81,104],[898,37,66,44],[780,20,89,86],[1260,54,84,32],[1400,30,90,91],[1520,22,65,25],[1800,36,119,90],[8,30,80,63],[280,22,155,85],[530,36,99,90],[675,23,65,32]]){
  puff(x,y,w,Math.min(10,h*.38),65);
  for(let n=0;n<50;n++){
   const f=rand()*2-1,r=(.12+.32*rand())*Math.min(h,w*.91),cy=y+(h-r)*Math.pow(1-Math.abs(f),1.3)*rand();
   const cx=x+f*w;
   puff(cx,cy,r,Math.min(r,cy-y+8),95+85*(cy-y)/h+rand()*35);
   for(let m=0;m<8;m++){
    const q=rand()*3.14;
    puff(cx+r*Math.cos(q),cy+r*.8*Math.sin(q),r*.27,r*.24,128+70*(cy-y)/h+rand()*26);
   }
  }
 }
 const tex=new T.DataTexture(pixels,W,H);tex.wrapS=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
const common=`
varying vec3 world;
uniform float tm,day,rose,wet;
uniform vec3 sun,haze;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise2d(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`;
const sky=`uniform sampler2D clouds;
void main(){
 vec3 d=normalize(world-cameraPosition);
 float h=max(0.,d.y),a=atan(d.x,-d.z),r=length(d-sun);
 vec3 zen=mix(vec3(.004,.009,.043),vec3(.016,.295,.85),day);
 zen=mix(zen,vec3(.29,.18,.46),rose*.85);
 zen=mix(zen,vec3(.029,.045,.086)+day*vec3(.26,.28,.30),wet);
 vec3 c=mix(haze,zen,1.-exp(-h*6.5))*(1.-.48*h);
 vec2 st=vec2(a,asin(clamp(d.y,-1.,1.)))*150.;float seed=hash(floor(st));
 c+=smoothstep(.958,1.,seed)*(1.-smoothstep(.025,.24,length(fract(st)-.5)))*(1.-day)*(1.-wet)*smoothstep(.01,.2,h)*(.72+.24*sin(seed*400.+tm));
 vec3 light=mix(vec3(.75,.88,1.),vec3(1.,.97,.7),day);light=mix(light,vec3(1.,.47,.12),rose);
 c+=light*(1.-wet)*(.28*exp(-9.*r)+.84*exp(-46.*r)+1.6*(1.-smoothstep(.024,.026,r)));
 if(h>.001&&h<.59){
  vec2 p=vec2(a+.0018*sin(tm*.06)*10.,h)*326.;
  float n=noise2d(p*.24)*.6+noise2d(p*.63)*.28+noise2d(p*1.6)*.12;
  vec2 cloud=texture2D(clouds,vec2(.5+p.x/2048.,h*1.698)+vec2((n-.5)*.002,(n-.5)*.023)).rg;
  vec3 shade=mix(vec3(.028,.05,.11),vec3(.38,.65,.9),day);
  vec3 bright=mix(vec3(.105,.16,.28),vec3(1.12,1.13,1.15),day);
  shade=mix(shade,vec3(.47,.23,.35),rose);bright=mix(bright,vec3(1.24,.71,.41),rose);
  vec3 puff=mix(shade,bright,smoothstep(.32,.94,cloud.r+.18*(n-.5)));
  puff=mix(puff,zen*(.7+.6*n),wet);
  c=mix(c,puff,cloud.g*smoothstep(.004,.049,h));
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const water=`void main(){
 vec3 v=world-cameraPosition;float dist=length(v);vec3 d=normalize(v);
 vec2 p=world.xz*vec2(.67,4.);
 float w=noise2d(p+vec2(tm*.44,tm*1.1))*.65+.35*noise2d(p*2.3-vec2(tm*.48,tm));
 float streak=exp(-17.*abs(d.x-sun.x))*smoothstep(-1.,-.45,-abs(d.z-sun.z));
 vec3 c=mix(vec3(.006,.033,.08),mix(vec3(.005,.49,.59),vec3(.018,.21,.55),smoothstep(19.,85.,dist)),day);
 c=mix(c,vec3(.22,.14,.29),rose)*(w*.68+.7);
 c+=mix(vec3(.7,.95,1.),vec3(1.,.54,.19),rose)*(smoothstep(.78,.91,w)*(.14+day)+streak*(.19+2.7*smoothstep(.54,.82,w)))*(1.-wet);
 c=mix(c,haze,smoothstep(64.-wet*54.,142.-wet*85.,dist));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function horizon(scene){
 let seed=517;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fog=scene.fog=new T.Fog(0xc9eeff,17,135),key=new T.DirectionalLight(0xfff1d3,3.4),fill=new T.HemisphereLight(0xdff3ff,0xc4b9b1,2);
 key.position.set(-6,13,-17);scene.add(key,fill);
 const uniforms={clouds:{value:banks(rand)},sun:{value:new T.Vector3()},haze:{value:fog.color},tm:{value:0},day:{value:1},rose:{value:0},wet:{value:0}};
 function layer(geometry,fragment,skyLayer){
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:skyLayer?T.BackSide:T.FrontSide,depthWrite:!skyLayer,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;${skyLayer?'world+=cameraPosition;':''}gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,fragmentShader:common+fragment}));
  scene.add(mesh);return mesh;
 }
 const dome=layer(new T.SphereGeometry(155,40,22),sky,true);dome.frustumCulled=false;dome.renderOrder=990;
 const sea=layer(new T.PlaneGeometry(310,310).rotateX(-Math.PI/2),water,false);sea.position.y=-3;
 // Static scenery shares one vertex-colour batch; only rotors and the train move.
 const box=new T.BoxGeometry(),hill=new T.SphereGeometry(1,18,10),tower=new T.CylinderGeometry(.47,1,1,8),cone=new T.ConeGeometry(1,1,6);
 const matte=new T.MeshLambertMaterial({vertexColors:true}),glow=new T.MeshBasicMaterial({vertexColors:true});
 const point=new T.Vector3(),normal=new T.Vector3(),color=new T.Color(),obj=new T.Object3D(),nm=new T.Matrix3();
 function batch(){
  const positions=[],normals=[],colors=[];
  function put(x,y,z,w,h,d,c,g=box,angle=0,tilt=0){
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,0,angle);obj.updateMatrix();nm.getNormalMatrix(obj.matrix);color.setHex(c);
   const {position,normal:ns}=g.attributes;
   for(const k of g.index.array){point.fromBufferAttribute(position,k).applyMatrix4(obj.matrix);normal.fromBufferAttribute(ns,k).applyNormalMatrix(nm);positions.push(point.x,point.y,point.z);normals.push(normal.x,normal.y,normal.z);colors.push(color.r,color.g,color.b)}
  }
  put.finish=(name,parent=scene,m=matte)=>{
   const g=new T.BufferGeometry();for(const [a,data] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(a,new T.Float32BufferAttribute(data,3));
   const mesh=new T.Mesh(g,m);mesh.name=name;parent.add(mesh);return mesh;
  };return put;
 }
 const put=batch(),lamps=batch(),rotors=[],ivory=0xfff9e7,iron=0x344759;
 for(const side of [-1,1])for(let i=0;i<6;i++)put(side*(40+i*13),-4,-99+rand()*18,27,7+rand()*7,20,0x448685,hill);
 put(34,-3,-69,30,7,18,0x6aa45c,hill);put(-40,-3,-76,28,8,18,0x549574,hill);
 for(const [x,y,z,s] of [[14,1.4,-68,1],[29,3.2,-73,.84],[-21,2,-77,.79],[-39,4,-75,1.2]]){
  put(x,y+5*s-1,z,.41*s,10*s+2,.41*s,ivory,tower);put(x,y+10*s,z,.76*s,.7*s,2*s,ivory);
  const blades=batch();blades(0,0,0,.45,.45,.43,ivory,hill);
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3;blades(-Math.sin(a)*2.95,Math.cos(a)*2.95,0,.29,5.75,.099,ivory,tower,a)}
  const rotor=blades.finish('rotor');rotor.position.set(x,y+10*s,z+s);rotor.scale.setScalar(s);rotors.push(rotor);
 }
 for(let i=0;i<36;i++){
  const x=8+i%12*3.3+rand(),z=-60-Math.floor(i/12)*4.5,y=7*Math.sqrt(Math.max(0,1-((x-34)/30)**2-((z+69)/18)**2))-3;
  if(y<-.5)continue;
  put(x,y-.55,z,2.55,3.8,2.35,ivory);put(x,y+1.31,z,2.13,1.94,1.97,[0xcb593b,0x38738a,0xbc684d][i%3],cone);
  for(const j of [-.6,.6])lamps(x+j,y+.76,z+1.18,.48,.56,.04,0xffda86);
  put(x+1.39,y+.55,z+1,.55,2.9,.74,0x226a50,cone);
 }
 // Low coast railway: leave the water and the skyline visible above the parapet.
 put(0,-1.65,-39,180,.41,2.55,0x6b7981);
 for(let x=-88;x<=88;x+=8)put(x,-2.6,-39,.7,2,1.9,0x75828a);
 for(let z of [-39.58,-38.42])put(0,-1.4,z,180,.14,.11,iron);
 put(-12,-1.35,-37.1,12,.62,1.8,0xc0ae99);put(-12,1.97,-37.1,10,.23,2.67,0x31716d,box,0,.12);
 for(let x=-16;x<=-8;x+=2)put(x,.42,-37,.11,3,.11,ivory);
 put(-12,-.43,-37,4,.15,.56,0xb55732);put(-12,1.28,-36.84,2.4,.72,.1,ivory);put(-12,1.11,-36.77,2.38,.16,.06,0x258887);
 for(let x=-64;x<=64;x+=16){
  const X=x+6;put(X,1.25,-40.6,.115,5.52,.12,iron);put(X,3.78,-40.6,.11,.115,2,iron);
  for(let i=0;i<12;i++)for(const z of [-41.4,-39.8]){
   const sag=k=>3.91-.47*Math.sin(k*Math.PI/12);put(X+(i+.5)*4/3,(sag(i)+sag(i+1))/2,z,1.35,.026,.026,iron,box,Math.atan((sag(i+1)-sag(i))*.75));
  }
 }
 put.finish('coast');lamps.finish('village windows',scene,glow);
 const train=new T.Group();train.name='train';scene.add(train);const car=batch(),glass=batch();
 for(const x of [-7.65,0,7.65]){
  car(x,0,0,7.46,1.84,1.88,ivory);car(x,.97,0,7.43,.17,1.9,iron);car(x,1.13,0,3.6,.22,1.29,0x93aaae);
  car(x,-.61,0,7.48,.42,1.91,0xe4472a);car(x,-.23,0,7.49,.1,1.92,0xe4472a);
  for(let i=-3;i<=3;i++)glass(x+i,.34,0,.79,.74,1.94,0xffeaaa);
  for(const j of [-1,1]){car(x+j*2.46,-1,0,1.4,.33,1.54,iron);car(x+j*3.74,.34,0,.05,.8,1.68,iron)}
 }
 car.finish('local',train);glass.finish('lit windows',train,glow);
 const birds=new T.BufferGeometry(),flock=new T.Float32BufferAttribute(new Float32Array(7*4*3),3);birds.setAttribute('position',flock);
 const gulls=new T.LineSegments(birds,new T.LineBasicMaterial({color:0x243c52}));gulls.frustumCulled=false;scene.add(gulls);
 const smooth=T.MathUtils.smoothstep,tint=new T.Color();
 function update(t,mode,hour){
  const angle=(hour-6)*Math.PI/12,alt=Math.sin(angle),day=smooth(alt,-.23,.32),rose=1-smooth(Math.abs(alt),.02,.43);
  const wet=({rain:.64,storm:.95,snow:.48,blizzard:.9,fog:.77})[mode]||0;
  uniforms.tm.value=t;uniforms.day.value=day;uniforms.rose.value=rose;uniforms.wet.value=wet;
  uniforms.sun.value.set(-.115-.088*Math.cos(angle),.048+.235*Math.abs(alt),-1).normalize();
  fog.color.setHex(0x384975).lerp(tint.setHex(0xb6efff),day).lerp(tint.setHex(hour<12?0xffcfac:0xff975b),rose).lerp(tint.setHex(0xb2beca).multiplyScalar(.13+.87*day),wet);
  fog.near=16-10*wet;fog.far=mode==='fog'?56:151-74*wet-(hour<12?34:7)*rose;
  glow.color.setHex(0xffbe72).lerp(tint.setHex(0x31526b),day);
  train.position.set((t*3.7+62)%144-72,-.18,-39);
  rotors.forEach((m,i)=>m.rotation.z=i*1.67-t*(.23+i*.026));
  for(let i=0;i<7;i++){
   const x=18*Math.sin(.092*t)+i*.95-3,y=7.6+.84*Math.sin(.42*t+i*.53)+Math.abs(i-3)*.32,z=-22-i*1.4,wing=.17*Math.sin(4*t+i)+.07;
   flock.setXYZ(i*4,x-.42,y+wing,z);flock.setXYZ(i*4+1,x,y,z);flock.setXYZ(i*4+2,x,y,z);flock.setXYZ(i*4+3,x+.42,y+wing,z);
  }
  flock.needsUpdate=true;
 }
 update(0,'clear',12);return update;
}
