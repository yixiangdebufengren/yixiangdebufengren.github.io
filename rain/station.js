import {fireworks} from './fireworks.js';
import {lovers} from './lovers.js';
import {headlands,tunnelShade} from './headlands.js';
import * as T from './three.js';

// 汐见 · the last train before the tide turns
export function station(scene, interactive) {
  const cube = new T.BoxGeometry(), plane = new T.PlaneGeometry();
  const basic = color => new T.MeshBasicMaterial({color});
  const lit = (color,roughness=.58) => new T.MeshStandardMaterial({color,roughness});
  function put(obj,x,y,z,parent=scene){obj.position.set(x,y,z);parent.add(obj);return obj}
  function mesh(g,m,x,y,z,parent){return put(new T.Mesh(g,m),x,y,z,parent)}
  function box(x,y,z,w,h,d,m,parent){const o=mesh(cube,m,x,y,z,parent);o.scale.set(w,h,d);return o}
  function repeat(n,m,layout,parent=scene){
    const batch=new T.InstancedMesh(cube,m,n),p=new T.Object3D();
    for(let i=0;i<n;i++){
      const [x,y,z,w,h,d,r=0]=layout(i);p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.x=r;
      p.updateMatrix();batch.setMatrixAt(i,p.matrix);
    }
    parent.add(batch);return batch;
  }
  function hit(o,action){o.userData.action=action;interactive.push(o);return o}
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  function board(x,y,z,w,h,bg,draw){
    const map=texture(512,512*h/w|0,c=>{
      c.fillStyle=bg;c.fillRect(0,0,512,c.canvas.height);c.textAlign='center';c.textBaseline='middle';
      draw((s,a,b,size,color='#ffecd0')=>{c.font=`bold ${size}px sans-serif`;c.fillStyle=color;c.fillText(s,a,b,490)},c);
    });
    const o=mesh(plane,new T.MeshBasicMaterial({map}),x,y,z);o.scale.set(w,h,1);return o;
  }
  const haze=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [t,a] of [[0,1],[.14,.55],[.45,.15],[1,0]])g.addColorStop(t,`rgba(255,255,255,${a})`);
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function glow(x,y,z,size,color,opacity,parent){
    const o=put(new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z,parent);
    o.scale.setScalar(size);return o;
  }
  const dark=lit(0x152534),iron=lit(0x326064,.3),wood=lit(0x985434),cream=lit(0xe4d7b4),red=lit(0xbc4336),amber=basic(0xffdb91),ice=basic(0xa6f7ff);
  scene.background=new T.Color(0x112740);scene.fog=new T.FogExp2(0x254561,.029);
  put(new T.PointLight(0xffae52,10,4.9),-.87,1.95,.34);
  put(new T.PointLight(0x79ebff,2.5,3),1.01,1.04,.54);
  const clock={value:0},mist={value:0},flash={value:0};
  const daylight={value:0},twilight={value:0},sun={value:new T.Vector3()},horizon={value:scene.fog.color};
  // The coast has its own light rig; air.js grades these lights with the weather.
  scene.add(new T.HemisphereLight(0xaacbff,0x756990,1.05));
  put(new T.DirectionalLight(0xbcd1ff,1.25),-6,13,-5);
  const moon={value:new T.Vector3(-.158,.059,-1).normalize()},trawler={value:new T.Vector2()};
  const shell={value:0},showShell=fireworks(scene,shell);
  const atmosphere={shell,clock,mist,flash,daylight,twilight,sun,horizon,moon,trawler};
  const nightFog=new T.Color(0x466e95),dayFog=new T.Color(0x99d6ec),
    dawn=new T.Color(0xffb6ac),dusk=new T.Color(0xff986f),cloud=new T.Color();
  const output=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
  const sky=mesh(new T.SphereGeometry(65,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:atmosphere,
    vertexShader:`varying vec3 dir;void main(){dir=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform float mist,daylight,twilight,clock;uniform vec3 horizon,sun,moon;
    void main(){
      vec3 p=normalize(dir);float h=max(p.y,0.);
      vec3 top=mix(vec3(.003,.009,.047),vec3(.053,.32,.69),daylight);
      top=mix(top,vec3(.079,.089,.29),twilight);
      vec3 col=mix(horizon,top,(1.-exp(-h*12.))*(1.-.72*mist));
      float d=length(p-sun),m=length(p-moon);
      float night=(1.-daylight)*(1.-twilight);
      col+=night*vec3(.48,.72,1.)*(.19*exp(-m*10.)+.56*exp(-m*46.)+1.55*(1.-smoothstep(.017,.019,m)))*(1.-mist);
      col+=daylight*vec3(1.,.69,.36)*(exp(-d*10.)+3.*(1.-smoothstep(.021,.024,d)))*(1.-mist);
      float u=p.x*11.+p.z*8.+clock*.042;
      float w=sin(h*89.+sin(u))+sin(h*143.+u)+sin(u*3.+h*45.);
      col=mix(col,horizon,smoothstep(.7,2.8,w)*smoothstep(0.,.05,h)*(.21+.42*mist));
      gl_FragColor=vec4(col,1.);`+output}),0,0,0);
  sky.renderOrder=-5;
  const sea=mesh(new T.PlaneGeometry(144,144),new T.ShaderMaterial({uniforms:atmosphere,
    vertexShader:`varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 wp;uniform float clock,mist,flash,daylight,twilight;uniform vec3 horizon,sun,moon;uniform vec2 trawler;uniform float shell;
      // Project the source onto each wave crest, including oblique views from the pier.
      float ribbon(vec2 p,vec2 lamp,float wobble,float width){
        vec2 axis=lamp-cameraPosition.xz;
        float k=dot(p-lamp,axis)/max(.01,dot(axis,axis));
        float edge=length(p-lamp-axis*k);
        return exp(-abs(edge+wobble)/width)*smoothstep(-.51,-.04,k)*(1.-smoothstep(.0,.045,k));
      }
      void main(){vec2 p=wp.xz;float t=clock*(1.+.36*mist);
      float dist=distance(wp,cameraPosition);
      float swell=sin(p.y*9.+t*1.6+sin(p.x*2.+t));
      float a=swell+sin(p.y*19.-t*2.2+p.x*1.3)+sin(p.x*4.+p.y*31.+t*3.)*.63;
      float glint=smoothstep(.42,2.46,a),wobble=.105*swell+.055*a;
      vec3 col=vec3(.008,.041,.089)+vec3(.016,.068,.10)*glint;
      vec3 ray=normalize(wp-cameraPosition);
      float shine=abs(ray.x+sun.x*ray.z/max(.1,-sun.z)+wobble*.13);
      float path=abs(ray.x+moon.x*ray.z/(-moon.z)+wobble*.18);
      float visible=(1.-mist)*smoothstep(.15,.88,-ray.z)*smoothstep(4.,16.,dist);
      col+=vec3(.006,.17,.25)*daylight*(.68+glint);
      col=mix(col,horizon,.32*twilight*(1.-mist)*(.6+glint));
      col+=vec3(1.,.56,.21)*exp(-shine*17.)*glint*daylight*visible*(.3+twilight);
      col+=vec3(.42,.74,1.)*(.09+glint)*exp(-path*22.)*visible*(1.-daylight)*(1.-twilight);
      float lamps=ribbon(p,vec2(1.1,-8.),wobble,.25)*(.63+flash)+ribbon(p,trawler,wobble,.19)*.86;
      float shore=smoothstep(-21.,-19.,p.y)*(1.-smoothstep(-19.,-13.,p.y));
      float windows=pow(abs(cos((p.x+wobble)*2.596)),8.)*shore*(1.-smoothstep(21.,24.,abs(p.x)));
      col+=vec3(1.,.47,.12)*(.045+glint)*(lamps+.36*windows)*(1.-.82*daylight);
      if(shell>0.){
        float trail=ribbon(p,vec2(-1.45,-17.),wobble*2.9,.56);
        col+=mix(vec3(1.,.15,.14),vec3(1.,.63,.16),glint)*shell*trail*(.04+glint);
      }
      col=mix(col,horizon,smoothstep(8.,49.-mist*31.,dist));
      gl_FragColor=vec4(col,1.);`+output}),0,-.84,0);sea.rotation.x=-Math.PI/2;
  // Two staggered ridges with a low saddle behind the harbor entrance.
  for(const [z,height,tint] of [[-37,7,0x405877],[-27,4.7,0x214552]]){
    const geo=new T.PlaneGeometry(82,1,155,1),v=geo.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),q=x*.23+z;
      const ridge=(.69+.19*Math.sin(q)+.08*Math.sin(3*q)+.04*Math.cos(9*q))*Math.min(1,.22+Math.abs(x+1)/19);
      v.setY(i,v.getY(i)>0?height*ridge-1:-1.4);
    }
    mesh(geo,basic(tint),0,0,z);
  }
  const village=put(new T.Group(),0,0,-21),windows=basic(0xffcd80);
  village.name='village';
  const homes=Array.from({length:39},(_,i)=>{
    const x=(i-19)*1.21, y=.13+.67*Math.abs(Math.sin(i*.39))+.19*Math.sin(i*8);
    return [x,y,.52*Math.cos(i*3),.84+.16*Math.sin(i*7)];
  });
  repeat(homes.length,lit(0x688184),i=>{const [x,y,z,w]=homes[i];return [x,(y-1)/2,z,w,1+y,.88]},village);
  repeat(homes.length*2,dark,i=>{const [x,y,z,w]=homes[i>>1],k=i%2?1:-1;return [x,y+.09,z+k*.26,w+.12,.11,.63,k*.45]},village);
  repeat(homes.length*2,windows,i=>{const [x,y,z]=homes[i>>1];return [x+(i%2?.22:-.2),y-.24,z+.45,.16,.21,.03]},village);
  const boat=put(new T.Group(),5,0,-12);boat.name='trawler';
  mesh(new T.CylinderGeometry(1.24,.91,.42,8),iron,0,.04,0,boat).scale.z=.38;
  box(0,.26,0,2.29,.072,.65,red,boat);box(.24,.53,0,.81,.5,.54,cream,boat);
  box(.24,.61,0,.72,.22,.56,dark,boat);box(.24,.82,0,.95,.08,.67,iron,boat);
  box(-.33,.91,0,.048,1.32,.05,dark,boat);box(-.33,1.54,0,.14,.09,.1,amber,boat);
  const mast=glow(-.33,1.57,.08,1.66,0xffac62,.84,boat);
  repeat(3,amber,i=>[-.01+i*.24,.61,.29,.17,.16,.02],boat);
  const gulls=put(new T.Group(),0,4,-10);gulls.name='gulls';
  const wings=repeat(10,cream,()=>[0,0,0,1,1,1],gulls),wing=new T.Object3D();
  wings.frustumCulled=false;
  // Breakwater, painted beacon and a rotating cone of fine spray.
  const tower=put(new T.Group(),1.1,0,-8);
  function ring(y,r,b,h,m){return mesh(new T.CylinderGeometry(r,b,h,16),m,0,y,0,tower)}
  ring(-.57,.72,1.26,.76,dark);ring(.55,.34,.48,1.55,cream);ring(1.65,.29,.34,.65,red);
  ring(2.35,.24,.29,.75,cream);ring(2.76,.46,.42,.11,dark);ring(3,.25,.25,.42,amber);ring(3.35,.035,.4,.31,red);
  for(const x of [-.2,.2])box(x,3,.16,.032,.44,.04,dark,tower);
  const flare=glow(0,3,.28,2.7,0xffdb8a,.8,tower),pivot=put(new T.Group(),0,3,0,tower);
  const beam=mesh(new T.ConeGeometry(.84,8,24,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float v;void main(){gl_FragColor=vec4(1.,.85,.52,.115*v*v);}`}),4,0,0,pivot);beam.rotation.z=Math.PI/2;
  // Sleepers, railheads, wet paving and tactile edge.
  headlands(scene);
  const ballast=tunnelShade(dark),steel=tunnelShade(lit(0xb5c5cf,.18));
  box(0,-.64,-2.14,24,.63,2.54,ballast);
  repeat(63,tunnelShade(wood),i=>[(i-31)*.38,-.292,-2.14,.19,.081,1.76]);
  for(const z of [-2.69,-1.59]){box(0,-.19,z,24,.13,.08,ballast);box(0,-.116,z,24,.025,.11,steel)}
  box(0,-.51,2.09,20,.98,5.9,dark);
  repeat(150,lit(0x47505a,.21),i=>[(i%25-12)*.8,-.02,-.36+Math.floor(i/25)*.98,.793,.04,.973]);
  box(0,.006,-.57,20,.012,.185,lit(0xffb741));
  repeat(125,cream,i=>[-9.92+i*.16,.015,-.57,.025,.009,.14]);
  // Enamel canopy and slatted waiting bench.
  for(const x of [-2.64,.24]){
    box(x,1.29,-.32,.105,2.58,.105,iron);box(x,.15,-.32,.17,.3,.17,dark);
    box(x,2.47,.3,.08,.1,1.88,iron).rotation.x=.09;
    box(x,2.16,-.012,.07,.81,.075,iron).rotation.x=.87;
  }
  box(-1.2,2.56,.26,3.44,.11,2.03,iron).rotation.x=.09;
  repeat(23,iron,i=>[-2.85+i*.15,2.635,.26,.032,.045,2.04,.09]);
  box(-1.2,2.43,1.279,3.48,.15,.085,dark);
  box(-1.2,2.37,1.33,3.46,.026,.014,amber);
  box(-1.2,2.366,.56,2.29,.046,.09,amber);glow(-1.2,2.34,.6,2.6,0xffb462,.32).scale.y=.59;
  box(-1.22,.48,-.32,2.79,.92,.075,wood);
  repeat(7,wood,i=>[-1.1,i<4?.42:.58+(i-4)*.112,i<4?.04+i*.111:-.03,2.3,i<4?.065:.09,i<4?.101:.05]);
  for(const x of [-2.05,-.15])box(x,.19,.2,.09,.4,.39,iron);
  box(-.84,1.68,-.29,1.48,.64,.09,dark);
  hit(board(-.84,1.68,-.237,1.41,.57,'#ffe5ad',(text,c)=>{
    text('汐  见  站',256,66,74,'#122f38');c.fillStyle='#127273';c.fillRect(0,126,512,81);text('←  海 岬     SHIOMI     灯 岛  →',256,167,28);
  }),'tags');
  box(-2.08,1.42,-.22,.82,1.11,.095,iron);
  hit(board(-2.08,1.42,-.165,.754,1.04,'#162930',text=>{
    text('夜 车 时 刻',256,76,66);text('D E P A R T U R E S',256,154,33,'#80d9d2');
    ['21:35  海岬','22:10  南湾','23:27  灯岛','00:05  终点'].forEach((s,i)=>text(s,256,260+95*i,57,'#ffbe62'));
    text('·  归 档  ·',256,638,45);
  }),'archives');
  const crate=box(-.67,.235,.91,.84,.46,.51,wood);hit(crate,'posts');
  [iron,cream,red,dark,amber,iron,red].forEach((m,i)=>box(-.99+i*.105,.52,.91,.093,.28+.06*Math.sin(i*2),.32,m).rotation.z=-.06);
  hit(board(-.67,.25,1.172,.66,.254,'#f9d8a1',text=>text('漂 流 书 箱',256,100,78,'#563720')),'posts');
  // Lost luggage, a folded newspaper and a little brass wind bell.
  box(-1.94,.226,.87,.58,.45,.32,lit(0xb76234));
  repeat(2,cream,i=>[-2.11+i*.34,.23,.87,.046,.46,.33]);
  box(-1.94,.493,.87,.19,.07,.05,dark);
  box(-1.42,.465,.2,.39,.023,.27,cream).rotation.y=.16;
  const bell=put(new T.Group(),-.035,2.36,1.16);
  box(0,-.11,0,.008,.22,.008,dark,bell);
  mesh(new T.CylinderGeometry(.037,.089,.108,10),amber,0,-.22,0,bell);
  box(0,-.407,0,.074,.25,.009,red,bell);
  // Tub garden tucked against the machine, clear of the promenade.
  box(1.96,.16,.15,.93,.32,.49,wood);box(1.96,.325,.15,.98,.06,.52,cream);
  repeat(15,lit(0x428453),i=>[1.58+i%5*.19,.42,.01+Math.floor(i/5)*.14,.084,.25+.1*Math.cos(i),.08,Math.sin(i)*.53]);
  repeat(9,lit(0xff9b85),i=>[1.58+i*.093,.58+.047*Math.sin(i),.17+.11*Math.sin(5*i),.097,.09,.102]);
  // Soda machine: backlit display, coin slot and collection door.
  hit(box(.946,.9,-.018,.86,1.8,.64,red),'drink:0');
  box(.946,1.269,.312,.773,.91,.035,ice);
  repeat(3,iron,i=>[.946,.87+i*.268,.367,.768,.047,.114]);
  [red,iron,cream,wood,dark].forEach((m,k)=>repeat(3,m,i=>[.669+((k+2*i)%5)*.139,.992+i*.268,.37,.092,.172,.091]));
  repeat(15,ice,i=>[.669+i%5*.139,.87+Math.floor(i/5)*.268,.428,.061,.018,.01]);
  box(1.18,.63,.318,.156,.225,.044,dark);box(1.18,.66,.344,.111,.026,.02,amber);
  box(.946,.26,.32,.59,.163,.051,dark);box(.946,.31,.35,.55,.028,.024,iron);
  board(.797,.64,.314,.42,.202,'#922c27',text=>text('潮 汐 汽 水',256,124,79));glow(.95,1.3,.44,1.74,0x6beeff,.24);
  // Local two-car service; both sides are glazed for reverse orbit views.
  const train=put(new T.Group(),0,0,-2.14);train.visible=false;
  const glazing=[];
  for(const x of [-2.48,2.48]){
    box(x,.19,0,4.65,.33,1.17,dark,train);box(x,1.032,0,4.86,1.54,1.46,cream,train);
    box(x,1.831,0,4.75,.12,1.4,iron,train);box(x,1.96,0,2.22,.16,.93,dark,train);
    box(x,.634,0,4.87,.164,1.48,iron,train);box(x,.51,0,4.87,.044,1.48,red,train);
    for(const z of [-.744,.744]){
      repeat(7,dark,i=>[x+(i-3)*.639,1.264,z,.55,.665,.04],train);
      glazing.push(repeat(7,amber,i=>[x+(i-3)*.639,1.264,z*1.036,.48,.57,.022],train));
      repeat(7,iron,i=>[x+(i-3)*.639,1.44,z*1.057,.485,.024,.012],train);
    }
    for(const dx of [-1.64,1.64])mesh(new T.CylinderGeometry(.228,.228,1.24,16),dark,x+dx,.128,0,train).rotation.x=Math.PI/2;
  }
  box(4.917,1.28,0,.03,.68,1.26,dark,train);
  for(const z of [-.5,.5]){box(4.93,.57,z,.04,.13,.19,amber,train);glow(5,.57,z,1.28,0xffefc2,.93,train)}
  const coachMaterials=new Map();
  for(const o of train.children)if(o.isMesh){
    if(!coachMaterials.has(o.material))coachMaterials.set(o.material,tunnelShade(o.material));
    o.material=coachMaterials.get(o.material);
  }
  const headlights=train.children.filter(o=>o.isSprite);
  const lamp=put(new T.PointLight(0xffdb86,6,4),5.38,.72,.38,train);
  // A single warm pane sits behind the existing horizontal sash.
  const portrait=texture(240,285,c=>{
    const g=c.createLinearGradient(0,0,0,285);
    g.addColorStop(0,'#ffbb60');g.addColorStop(.45,'#fff5bc');g.addColorStop(1,'#ffa045');
    c.fillStyle=g;c.fillRect(0,0,240,285);
    c.fillStyle='#231f31';
    for(const [x,y,w,h,a] of [[68,274,69,95,.19],[175,282,64,87,-.23],
      [84,133,43,51,.24],[157,158,39,48,-.48],[186,194,27,47,-.29]]){
      c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill();
    }
  });
  const lastWindow=mesh(plane,tunnelShade(new T.MeshBasicMaterial({map:portrait})),2.48,1.264,.774,train);
  lastWindow.scale.set(.48,.57,1);lastWindow.name='lastWindow';lastWindow.visible=false;
  const pair=lovers(scene);
  // A pool of light shared by the clock and the waiting bench.
  const benchLamp=put(new T.PointLight(0xffbe78,5,4.8),-4.92,2.28,.77);
  box(-5.12,1.32,.12,.086,2.64,.086,dark);
  box(-5.12,2.62,.47,.11,.09,.86,iron);
  mesh(new T.SphereGeometry(.155,24,14),amber,-5.12,2.43,.81);
  glow(-5.12,2.43,.81,1.8,0xffaf67,.42);
  const benchClock=put(new T.Group(),-5.12,1.91,.23);
  for(const [r,z,m] of [[.294,0,iron],[.256,.043,amber]])mesh(new T.CylinderGeometry(r,r,.06,48),m,0,0,z,benchClock).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){const a=i*Math.PI/6;box(.215*Math.sin(a),.215*Math.cos(a),.08,.012,.035,.008,dark,benchClock).rotation.z=-a}
  const short=put(new T.Group(),0,0,.09,benchClock),long=put(new T.Group(),0,0,.1,benchClock);
  box(0,.058,0,.021,.132,.01,dark,short);box(0,.086,0,.012,.19,.01,dark,long);
  return {eye:[.24,3.6,9.98],target:[-.48,1.45,0],tick(dt,t,mode,hour=21,key='',age=0){
    pair(t,mode,hour);benchLamp.intensity=1+5*T.MathUtils.smoothstep(Math.abs(hour-12),4,7);
    short.rotation.z=-hour*Math.PI/6;long.rotation.z=-hour*Math.PI*2;
    clock.value=t;mist.value=({clear:0,rain:.34,snow:.27,fog:1,storm:.7,blizzard:.89})[mode]??.21;
    const angle=(hour-6)*Math.PI/12,elevation=Math.sin(angle),overcast=mist.value;
    const day=daylight.value=T.MathUtils.smoothstep(elevation,-.35,.22);
    const gold=twilight.value=1-T.MathUtils.smoothstep(Math.abs(elevation),0,.48);
    sun.value.set(-.29*Math.cos(angle),.053+.63*elevation,-1).normalize();
    cloud.setRGB(.078+.37*day,.126+.39*day,.18+.41*day);
    scene.fog.color.copy(nightFog).lerp(dayFog,day).lerp(hour<12?dawn:dusk,gold).lerp(cloud,overcast*.87);
    scene.fog.density=.022+overcast*.044;
    windows.color.setHex(0xffcd80).multiplyScalar(1.36-day*1.17);
    boat.position.set(5.6+2.1*Math.sin(t*.09),-.81+.064*Math.sin(t*1.72),-12+.55*Math.cos(t*.09));
    trawler.value.set(boat.position.x-.33,boat.position.z);
    mast.material.opacity=(.88-.68*day)*(1.+.19*overcast);
    boat.rotation.z=.052*Math.sin(t*1.72+.6);
    bell.rotation.z=(.14+.26*overcast)*Math.sin(t*2.54)*Math.cos(.4*t);
    gulls.position.set(7*Math.sin(t*.16),4.2+.51*Math.sin(t*.54),-10+2*Math.cos(t*.16));
    gulls.visible=overcast<.65;
    for(let i=0;i<10;i++){
      const j=i>>1,k=i%2?1:-1,r=.28+.43*Math.sin(5*t+j*2);
      wing.position.set(j*.72-1.4+k*.17*Math.cos(r),.26*Math.sin(j*4)+.17*Math.sin(r),j*.38);
      wing.scale.set(.36,.036,.109);wing.rotation.z=k*r;wing.updateMatrix();wings.setMatrixAt(i,wing.matrix);
    }
    wings.instanceMatrix.needsUpdate=true;
    pivot.rotation.y=-t*.69;flash.value=Math.pow(Math.max(0,Math.sin(t*.69)),16);
    flare.material.opacity=(.57+.42*flash.value)*(1.-.65*day);flare.scale.setScalar(2.36+flash.value*2+overcast);
    showShell(key==='fireworks'?age:-1);
    const last=key==='lastTrain'&&age>=0&&age<12;
    lastWindow.visible=last;
    for(const pane of glazing)pane.visible=!last;
    const phase=t%33;train.visible=last||(phase>=5.35&&phase<14.65);
    if(train.visible){
      // Brake into the platform, hold for four seconds, then accelerate out.
      train.position.x=last?17*(Math.max(0,age-8)**2-Math.max(0,4-age)**2)/16:(phase-10)*3.72;
      const spill=1-T.MathUtils.smoothstep(Math.abs(train.position.x+5),7.75,9.45);
      lamp.intensity=6*spill;
      for(const sprite of headlights)sprite.material.opacity=.93*spill;
    }
  }};
}
