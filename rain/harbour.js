import {railTime} from './railtime.js?v=p23a';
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
 c+=smoothstep(.958,1.,seed)*(1.-smoothstep(.025,.24,length(fract(st)-.5)))*(1.-day)*(1.-smoothstep(0.,.18,wet))*smoothstep(.01,.2,h)*(.72+.24*sin(seed*400.+tm));
 vec3 light=mix(vec3(.75,.88,1.),vec3(1.,.97,.7),day);light=mix(light,vec3(1.,.47,.12),rose);
 c+=light*(1.-wet)*(.28*exp(-9.*r)+.84*exp(-46.*r)+1.6*(1.-smoothstep(.024,.026,r)));
 if(h>.001&&h<.59){
  vec2 p=vec2(a+.00084*tm+.003*sin(tm*.06),h)*326.;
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
const water=`uniform float trainX;
void main(){
 vec3 v=world-cameraPosition;float dist=length(v);vec3 d=normalize(v);
 vec2 p=world.xz*vec2(.67,4.);
 float w=noise2d(p+vec2(tm*.44,tm*1.1))*.65+.35*noise2d(p*2.3-vec2(tm*.48,tm));
 float streak=exp(-19.*length(d.xz-sun.xz))*smoothstep(-.98,-.32,d.y);
 vec3 c=mix(vec3(.006,.033,.08),mix(vec3(.005,.49,.59),vec3(.018,.21,.55),smoothstep(19.,85.,dist)),day);
 c=mix(c,vec3(.22,.14,.29),rose)*(w*.68+.7);
 c+=mix(vec3(.7,.95,1.),vec3(1.,.54,.19),rose)*(smoothstep(.78,.91,w)*(.14+day)+streak*(.19+2.7*smoothstep(.54,.82,w)))*(1.-wet);
 // Narrow, broken paths from the lantern and the fishing quay. Project each
 // source through its mirror point, so highlights track the orbiting camera.
 vec2 beam=vec2(12.,-30.)-world.xz;
 float along=dot(beam,d.xz), span=abs(beam.x*d.z-beam.y*d.x);
 float light=exp(-span*2.8)*smoothstep(-.6,1.,along)*(1.-smoothstep(3.,18.,along));
 float shore=smoothstep(-53.,-51.,world.z)*(1.-smoothstep(-51.,-41.,world.z));
 float windows=shore*(smoothstep(15.,20.,abs(world.x)-step(0.,world.x)*7.)*(1.-smoothstep(44.,51.,abs(world.x)-step(0.,world.x)*7.)));
 // Broken shadow of the viaduct and glints reflected below the moving cars.
 float track=world.z+39.+.52*(w-.5);
 c*=1.-.32*(1.-smoothstep(1.,3.4,abs(track)));
 float carX=world.x-trainX+track*d.x/max(.25,-d.z);
 float carriage=(1.-smoothstep(7.,7.6,abs(carX)))*smoothstep(1.,2.,track)*(1.-smoothstep(2.,8.,track));
 c+=vec3(1.,.54,.21)*(1.-day)*carriage*smoothstep(.41,.75,w)*(.42+.28*cos(6.28*carX));
 c+=vec3(1.,.47,.13)*(1.-day)*smoothstep(.46,.8,w)*(light*1.9+windows*(.42+.38*sin(world.x*3.)));
 float foam=abs(world.z+9.9+.48*sin(world.x*2.)+w*1.2);
 c+=vec3(.53,.8,.84)*(.1+.9*day)*(1.-smoothstep(.12,.67,foam))*smoothstep(.3,.78,w)*(1.-smoothstep(28.,39.,abs(world.x)));
 c=mix(c,haze,smoothstep(64.-wet*54.,142.-wet*85.,dist));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function harbour(scene){
 let seed=517;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fog=scene.fog=new T.Fog(0xc9eeff,17,135);
 const uniforms={trainX:{value:0},clouds:{value:banks(rand)},sun:{value:new T.Vector3()},haze:{value:fog.color},tm:{value:0},day:{value:1},rose:{value:0},wet:{value:0}};
 function layer(geometry,fragment,skyLayer){
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,side:skyLayer?T.BackSide:T.FrontSide,depthWrite:!skyLayer,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;${skyLayer?'world+=cameraPosition;':''}gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,fragmentShader:common+fragment}));
  scene.add(mesh);return mesh;
 }
 const dome=layer(new T.SphereGeometry(155,40,22),sky,true);dome.frustumCulled=false;dome.renderOrder=990;
 const sea=layer(new T.PlaneGeometry(310,310).rotateX(-Math.PI/2),water,false);sea.position.y=-3;
 // Static scenery shares one vertex-colour batch.
 const box=new T.BoxGeometry(),tower=new T.CylinderGeometry(.47,1,1,8),cone=new T.ConeGeometry(1,1,6);
 const matte=new T.MeshLambertMaterial({vertexColors:true}),glow=new T.MeshBasicMaterial({vertexColors:true});
 const point=new T.Vector3(),normal=new T.Vector3(),color=new T.Color(),obj=new T.Object3D(),nm=new T.Matrix3();
 function batch(){
  const positions=[],normals=[],colors=[];
  function put(x,y,z,w,h,d,c,g=box,angle=0,tilt=0){
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,0,angle);obj.updateMatrix();nm.getNormalMatrix(obj.matrix);color.setHex(c);
   const {position,normal:ns}=g.attributes;
   for(let i=0,n=g.index?g.index.count:position.count;i<n;i++){const k=g.index?g.index.array[i]:i;point.fromBufferAttribute(position,k).applyMatrix4(obj.matrix);normal.fromBufferAttribute(ns,k).applyNormalMatrix(nm);positions.push(point.x,point.y,point.z);normals.push(normal.x,normal.y,normal.z);colors.push(color.r,color.g,color.b)}
  }
  put.finish=(name,parent=scene,m=matte)=>{
   const g=new T.BufferGeometry();for(const [a,data] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(a,new T.Float32BufferAttribute(data,3));
   const mesh=new T.Mesh(g,m);mesh.name=name;parent.add(mesh);return mesh;
  };return put;
 }
 const put=batch(),lamps=batch(),ivory=0xfff9e7,iron=0x344759;
 ridges(scene,rand,uniforms);
 waterfront(put,lamps,{tower,cone,box},rand);
 // Low coast railway: leave the water and the skyline visible above the parapet.
 put(0,-1.65,-39,180,.41,2.55,0x6b7981);
 for(let x=-88;x<=88;x+=8)put(x,-2.6,-39,.7,2,1.9,0x75828a);
 for(let z of [-39.58,-38.42])put(0,-1.4,z,180,.14,.11,iron);
 put(-12,-1.35,-37.1,12,.62,1.8,0xc0ae99);put(-12,1.97,-37.1,10,.23,2.67,0x31716d,box,0,.12);
 for(let x=-16;x<=-8;x+=2)put(x,.42,-37,.11,3.04,.11,ivory);
 for(const x of [-17,-12,-7])put(x,-2.53,-37.1,.66,2.12,1.28,0x75828a);
 put(-12,-.43,-37,4,.15,.56,0xb55732);for(const x of [-13.6,-10.4])put(x,-.76,-37,.11,.61,.45,iron);put(-12,1.49,-36.84,2.4,.72,.1,ivory);put(-12,1.32,-36.77,2.38,.16,.06,0x258887);
 for(let x=-48;x<=48;x+=16){
  const X=x+6;put(X,1.25,-40.6,.115,5.52,.12,iron);put(X,3.78,-40.6,.11,.115,2,iron);
  put(X,-2.35,-40.56,.54,2.21,.87,0x657680);
  for(let i=0;i<12;i++)for(const z of [-41.4,-39.8]){
   if(x===48)continue;
   const sag=k=>3.91-.47*Math.sin(k*Math.PI/12);put(X+(i+.5)*4/3,(sag(i)+sag(i+1))/2,z,1.35,.026,.026,iron,box,Math.atan((sag(i+1)-sag(i))*.75));
  }
 }
 // Stone portals conceal both ends of the loop; clear 2.7 m over rail.
 const spur=new T.IcosahedronGeometry(1);
 for(const side of [-1,1]){
  for(const z of [-41,-37])put(side*58,.12,z,3.4,4.25,1.4,0x53636a);
  put(side*58,2.65,-39,3.4,1.02,5.4,0x717a76);
  put(side*76,2.35,-39,33,1.2,5.4,0x53636a);
  put(side*76,-.64,-37.3,33,5,.92,0x365950);
  for(let i=0;i<5;i++)put(side*(62+i*4),-2,-31,5.6,8+Math.sin(i)*1.5,7.8,0x365950,spur);
 }
 put.finish('coast');lamps.finish('village windows',scene,glow);
 const train=new T.Group();train.name='train';scene.add(train);const car=batch(),glass=batch();
 for(const x of [-3.825,3.825]){
  car(x,0,0,7.46,1.84,1.88,0xe4d7b4);car(x,.97,0,7.43,.17,1.9,iron);car(x,1.13,0,3.6,.22,1.29,0x93aaae);
  car(x,-.43,0,7.48,.09,1.91,0xbc4336);car(x,-.27,0,7.49,.2,1.92,0x326064);
  for(let i=-3;i<=3;i++){
   if(Math.abs(i)===2){
    car(x+i,.03,0,.92,1.66,1.93,0x899d9d);
    for(const s of [-1,1])glass(x+i+s*.21,.34,0,.34,.73,1.95,0xffebd2);
   }else glass(x+i,.34,0,.79,.74,1.94,0xffebd2);
  }
  if(x<0)car(x+3.83,-.25,0,.28,1.26,1.41,iron);
  for(const j of [-1,1]){car(x+j*2.46,-1,0,1.4,.33,1.54,iron);car(x+j*3.74,.34,0,.05,.8,1.68,iron)}
 }
 train.position.set(0,-.165,-39);
 for(const z of [-.63,.63])glass(7.6,-.4,z,.08,.16,.23,0xffefc2);
 car.finish('local' ,train);glass.finish('lit windows',train,glow);
 const birds=new T.BufferGeometry(),flock=new T.Float32BufferAttribute(new Float32Array(7*4*3),3);birds.setAttribute('position',flock);
 const gulls=new T.LineSegments(birds,new T.LineBasicMaterial({color:0x243c52}));gulls.frustumCulled=false;scene.add(gulls);
 const smooth=T.MathUtils.smoothstep,tint=new T.Color();
 function update(t,mode,hour){
  const angle=(hour-6)*Math.PI/12,alt=Math.sin(angle),day=smooth(alt,-.23,.32),rose=1-smooth(Math.abs(alt),.02,.43);
  const wet=({rain:.64,storm:.95,snow:.48,blizzard:.9,fog:.77})[mode]||0;
  uniforms.tm.value=t;uniforms.day.value=day;uniforms.rose.value=rose;uniforms.wet.value=wet;
  uniforms.sun.value.set(1.1*Math.cos(angle),.21+.77*Math.abs(alt),.55+.17*Math.abs(alt)).normalize();
  fog.color.setHex(0x384975).lerp(tint.setHex(0xb6efff),day).lerp(tint.setHex(hour<12?0xffcfac:0xff975b),rose).lerp(tint.setHex(0xb2beca).multiplyScalar(.13+.87*day),wet);
  fog.near=13-7*wet;fog.far=mode==='fog'?56:117-49*wet-(hour<12?34:7)*rose;
  glow.color.setHex(0xffbc67).multiplyScalar(1.48).lerp(tint.setHex(0x31526b),day);
  const run=railTime(t);
  train.visible=run.harbour;
  train.position.x=run.harbourX;
  uniforms.trainX.value=run.harbour?run.harbourX:512;

  for(let i=0;i<7;i++){
   const a=.083*t+i*.054,x=18*Math.sin(a)+.32*i-1,y=7.6+.61*Math.sin(.35*t+i*.53)+Math.abs(i-3)*.32,z=-25+5*Math.cos(a)-Math.abs(i-3)*1.45,
    wing=.16*Math.sin(6*t+i)*smooth(Math.sin(.95*t+i*.8),-.5,.45)+.065;
   flock.setXYZ(i*4,x-.42,y+wing,z);flock.setXYZ(i*4+1,x,y,z);flock.setXYZ(i*4+2,x,y,z);flock.setXYZ(i*4+3,x+.42,y+wing,z);
  }
  gulls.visible=wet<.85&&day>.12;flock.needsUpdate=true;
 }
 update(0,'clear',12);return update;
}

// A scalloped coast, a second range and a high divide, all one indexed draw.
// At either end of the road the foothills turn inland, covering the cut faces
// of the street slab. The open channel stays low along the setting sun.
function ridges(scene,rand,uniforms){
 const pos=[],rgb=[],indices=[],N=384,c=new T.Color();
 const {sin,cos,PI}=Math;
 for(let layer=0;layer<3;layer++){
  const start=pos.length/3;
  for(let i=0;i<=N;i++){
   if(i===N){pos.push(...pos.slice(start*3,start*3+15));rgb.push(...rgb.slice(start*3,start*3+15));for(let k=1;k<5;k++){const b=start+i*5+k;indices.push(b-6,b-1,b,b-6,b,b-5)}break}
   const a=2*PI*i/N, x=sin(a),z=-cos(a),j=layer*2.26;
   const bay=Math.exp(-((x+.13)**2)*13)*Math.max(0,-z);
   const h=1+.23*sin(5*a+j)+.16*sin(11*a-j)+.09*cos(27*a+j)+.06*sin(47*a-j)+.09*rand();
   // Clear the full footprint of the quay, not just its central channel.
   const edge=Math.min(57/Math.max(.001,Math.abs(x)),(z<0?67:32)/Math.max(.001,Math.abs(z)));
   const r=Math.max(edge+[26,17,10][layer],[110,82,57][layer]+4*sin(7*a+j)+2*sin(13*a-j));
   const shoulder=.86+.14*Math.cos(3*a-j)+.027*sin(83*a+j)+.016*cos(114*a-j);
   const height=Math.max(.35,[16.6,11.9,8.55][layer]*h*shoulder-[9.5,9,11][layer]*bay);
   const shade=.94+.08*sin(17*a+j)+.055*cos(32*a)+.05*rand();
   for(let k=0;k<5;k++){
    const u=k/4,rough=(rand()-.5)*u*(1-u),s=r-10+u*13+rough*12;
    const y=-4.3+height*(u+rough*.63);
    pos.push(x*s,y,z*s);
    c.setHex([0x7489bd,0x456e91,0x214d5c][layer]).lerp(new T.Color([0x96b3d1,0x528596,0x508167][layer]),u).multiplyScalar(shade);
    rgb.push(c.r,c.g,c.b);
    if(i&&k){const b=start+i*5+k;indices.push(b-6,b-1,b,b-6,b,b-5)}
   }
  }
 }
 const g=new T.BufferGeometry();g.setIndex(indices);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 // Vertex haze is in world distance, not view Z: the mountains don't pulse
 // when panning. Keep a little blue in the far divide even on a bright day.
 const m=new T.ShaderMaterial({uniforms,
 vertexShader:`attribute vec3 color; uniform vec3 haze; uniform float day,wet,rose; varying vec3 tint;
 void main(){float d=distance(position,cameraPosition);
 float air=smoothstep(16.-wet*14.,155.-wet*101.,d);
 vec3 rock=color*mix(vec3(.053,.084,.16),vec3(1.),day);
 rock=mix(rock,rock*vec3(.89,.59,.86)+vec3(.046,.009,.047),rose);
 tint=mix(rock,haze,min(1.,air*.82+.14*wet+.24*(1.-smoothstep(-2.,8.,position.y))));
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);
 #include <colorspace_fragment>
 }`});
 const land=new T.Mesh(g,m);land.name='Shiomi ridges';scene.add(land);
}

function waterfront(put,lamps,{tower,cone,box},rand){
 const pine=0x245850, stone=0x637780, cream=0xffefd0, rust=0xbb4935, ink=0x273e51;
 const rock=new T.IcosahedronGeometry(1), drum=new T.CylinderGeometry(1,1,1,10);
 // Low terraces reach down through the waterline. Roof pitches, chimneys,
 // windbreaks and occasional dark windows break up the two fishing hamlets.
 for(const side of [-1,1]){
  for(let row=0;row<3;row++){
   const z=-55-row*4.1, y=-1.52+row*2.16;
   const inner=(side<0?14:21)+row*2.2;
   put(side*(inner+17),y/2-1.9,z,34,y+3.8,4.14,stone);
   for(let k=0;k<7;k++){
    const x=side*(inner+2.32+k*4.67),h=1.73+rand()*1.72, w=2.55+rand()*.85;
    const roof=[ink,0x786065,0x356873,0x9e5139][Math.floor(rand()*4)];
    put(x,y+h/2,z,w,h,2.72,[cream,0xe7b690,0xc5d7cd][(row+k)%3]);
    put(x,y+h+.12,z,w,.31,2.18,roof);put(x,y+h+.39,z,w,.31,1.02,roof);
    for(const s of [-1,1])put(x,y+h+.29,z+s*.79,w+.29,.16,1.79,roof,box,0,s*.42);
    for(const dx of [-.74,.74]){
     const pane=rand()>.28?lamps:put;
     pane(x+dx,y+h-.71,z+1.38,.87,.63,.08,pane===put?ink:cream);
    }
    if(k%3===1)put(x+.87,y+h+.44,z-.5,.32,1.27,.36,stone);
    put(x+side*2.28,y+1.23,z+.52,.49,3.15+rand()*2,.57,pine,cone);
   }
  }
  // The bridge disappears into twin spurs. Low ledges continue under the
  // road and close the landward edge even when seen from the high orbit.
  for(let i=0;i<10;i++){
   const x=side*(4+i*7.7);
   put(x,-3.2,35+rand()*3,11,4.8+rand()*3,11,pine,rock);
   for(let j=0;j<5;j++){
    const f=i*5+j,crest=1.3+Math.sin(f*.36)+.6*Math.sin(f*1.4);
    put(side*(1+f*1.54),-.65,32+1.2*Math.sin(f),2.7,crest+1.94,2.9,j%2?0x436651:0x496e5e,rock);
   }
   put(side*(63+rand()*2),-3.7,28-i*7.7,12,6+rand()*4,12,0x385f56,rock);
  }
 }
 // Sheltered basin: a breakwater, lantern gallery and mooring cleats.
 put(27,-2.62,-30,33,2.18,2.13,stone);put(27,-1.48,-30,33.25,.18,2.38,0xb9b5a3);
 for(let i=0;i<23;i++)put(10.7+i*1.5,-2.91,-31.54,1.21,1+rand()*.44,1.42,stone,rock,rand());
 for(let i=15;i<34;i+=3)put(i,-1.24,-29.22,.28,.37,.27,ink,drum);
 put(12,1.53,-30,1.16,5.92,1.16,cream,tower);
 put(12,3.58,-30,.71,1.07,.71,rust,drum);
 put(12,4.46,-30,1.03,.24,1.03,ink,drum);
 lamps(12,5.04,-30,.6,.97,.6,0xfffadc,drum);put(12,5.85,-30,.93,.76,.93,rust,cone);
 put(12,6.34,-30,.08,.73,.08,ink,drum);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;put(12+Math.cos(a)*.94,4.82,-30+Math.sin(a)*.94,.055,.6,.055,ink)}
 // A small wooden landing and two trawlers, plus one boat offshore.
 put(-22.6,-2.13,-19,19.9,.31,1.68,0x8c6550);put(-12,-2.12,-21.35,1.34,.32,6.29,0x946c54);
 for(let x=-32;x<=-12;x+=4)for(const z of [-19.72,-18.28])put(x,-2.61,z,.17,2.25,.17,ink,drum);
 for(const x of [-12.5,-11.5])put(x,-2.68,-24,.16,2.26,.16,ink,drum);
 for(const [x,z,paint] of [[-15.7,-21.35,0x267788],[-21,-16.8,rust],[5,-53,ink]]){
  put(x,-2.93,z,4.31,.82,1.48,paint);put(x,-2.47,z,4.54,.16,1.57,cream);
  put(x+2.33,-2.68,z,.87,.56,1.26,paint,box,.29);
  put(x-.72,-1.97,z,1.61,.97,1.25,cream);put(x-.72,-1.47,z,1.85,.12,1.39,paint);
  lamps(x-.72,-1.84,z,1.28,.37,1.34,0xffefba);
  put(x+.42,-.81,z,.071,3.59,.071,ink);put(x+.42,.36,z,1.61,.06,.064,ink);
  put(x+.78,.84,z,.68,.31,.062,rust);put(x+1.47,-2.16,z,.67,.48,.64,0xc39146);
 }
 for(const [x,z] of [[-6,-26],[-3,-23],[2,-18],[18,-24]]){
  put(x,-2.94,z,.34,.47,.34,rust,drum);put(x,-2.5,z,.072,.47,.072,cream);
 }
}
