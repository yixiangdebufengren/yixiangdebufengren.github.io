import * as T from './three.js';
import {catalog} from './jackets.js?v=p23a';

// 花日和 • a little shop built in metres, with the pavement edge at z=0.
export function cafe(scene,hits=[]){
 const house=new T.Group();house.name='花日和 · 自家焙煎';scene.add(house);
 let seed=1964; const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const PI=Math.PI,Q=PI/2, white=0xffffff, ink=0x39252a, oak=0x935036, walnut=0x5b3028,
 gold=0xe5ac59, cream=0xffe4b0, jade=0x236059, ox=0x973838, iron=0x323236;
 function paint(w,h,draw){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const a=c.getContext('2d');if(!a)return null;
  draw(a,w,h);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m;
 }
 let grainSeed=1949;const fibre=()=>((grainSeed=Math.imul(grainSeed,1664525)+1013904223>>>0)/4294967296);
 const grain=paint(768,384,(a,w,h)=>{
  a.fillStyle='#f5f1eb';a.fillRect(0,0,w,h);
  // Growth lines bend around the knot; broken pale marks run across the polish.
  for(let i=0;i<145;i++){
   const v=h*fibre(),r=19+fibre()*16;
   a.beginPath();a.lineWidth=.6+fibre()*2.9;a.strokeStyle=i%4?'rgba(93,36,17,.145)':'rgba(255,244,214,.65)';
   for(let x=0;x<=w;x+=4){
    const d=(x-321)/86,warp=16*Math.exp(-d*d)*Math.tanh((v-176)/5)*Math.exp(-((v-176)**2)/3500);
    a.lineTo(x,v+warp+3*Math.sin(x/81+v/35)+.5*Math.sin(x/r));
   }a.stroke();
  }
  for(let i=1;i<=4;i++){a.beginPath();a.ellipse(321,174,i*9,i*2.7,.01,0,PI*2);a.strokeStyle='rgba(91,45,23,.23)';a.stroke()}
  for(let i=0;i<64;i++){
   const x=fibre()*w,y=fibre()*h;a.beginPath();a.moveTo(x,y);a.lineTo(x+5+fibre()*38,y-8*fibre());a.strokeStyle='rgba(255,248,228,.55)';a.lineWidth=.8;a.stroke();
  }
  for(let i=0;i<630;i++){
   const x=rand()*900-130,y=rand()*h,d=12+rand()*230;
   a.lineWidth=.4+rand()*2;a.strokeStyle=i%3?'rgba(100,43,30,.10)':'rgba(255,255,220,.45)';
   a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x+d*.3,y+rand()*4,x+d*.7,y-3,x+d,y);a.stroke();
  }
 });
 const lit=(o={})=>new T.MeshLambertMaterial({vertexColors:true,...o});
 const shell=lit(), timber=lit({map:grain}), room=lit(), wood=lit({map:grain});
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0xe9b475,emissive:0x3f2311});
 const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.115,depthWrite:false,shininess:54,specular:0xffffff,side:T.DoubleSide});glass.forceSinglePass=true;
 const bulb=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 // Local amber bounce, including the pigment on each surface. No extra lights or shadow passes.
 const warmth={value:.65},sunPatch={value:new T.Vector2()};
 for(const m of [wood,room])m.onBeforeCompile=s=>{
  s.uniforms.kissaWarmth=warmth;s.uniforms.sunPatch=sunPatch;
  s.vertexShader='varying vec3 kPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkPos=position;');
  s.fragmentShader='uniform float kissaWarmth; uniform vec2 sunPatch; varying vec3 kPos;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec3 delta=kPos-vec3(clamp(kPos.x,-3.,2.),1.85,-2.35);
   float pool=.19+1.08/(1.+dot(delta,delta));
   float lift=smoothstep(.16,1.28,kPos.y);
   diffuseColor.rgb*=mix(vec3(.56,.52,.54),vec3(.96,.93,.92),lift);
   // Front mullions project onto the boards, never onto the wall or the ceiling.
   if(kPos.y<.16){
    vec2 pane=vec2(kPos.x+sunPatch.x*(-kPos.z),kPos.z);
    float light=smoothstep(-2.82,-1.44,pane.y)*(1.-smoothstep(-.6,-.24,pane.y));
    float stripe=abs(fract((pane.x-.08)/1.313)-.5);
    light*=1.-smoothstep(.417,.49,stripe);
    totalEmissiveRadiance+=sunPatch.y*light*diffuseColor.rgb*vec3(1.5,1.08,.7);
   }
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.31)*kissaWarmth*pool*(.78+.22*normal.y);`);
 };
 let batches=new Map();const tmp=new T.Object3D(),v=new T.Vector3(),n=new T.Matrix3(),color=new T.Color();
 const cube=new T.BoxGeometry(),tile=new T.PlaneGeometry(),orb=new T.SphereGeometry(1,12,8),tube=new T.CylinderGeometry(1,1,1,16),hoop=new T.TorusGeometry(1,.09,5,20);
 function put(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(!batches.has(m))batches.set(m,{position:[],normal:[],color:[],uv:[],idx:[]});
  const b=batches.get(m),base=b.position.length/3,a=g.attributes; color.set(c);
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();n.getNormalMatrix(tmp.matrix);
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(tmp.matrix).toArray(b.position,b.position.length);
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n).toArray(b.normal,b.normal.length);
   color.toArray(b.color,b.color.length);const u=a.uv.getX(i),t=a.uv.getY(i);
   if(m===wood||m===timber){
    const tall=h>Math.max(w,d),a0=(.5+.5*Math.sin(base*3.1)),a1=(.5+.5*Math.cos(base*.87));
    const du=Math.min(.98,.29+Math.max(w,d,h)*.47),dv=Math.min(.98,.13+Math.min(Math.max(h,d),Math.max(w,d))*.95);
    b.uv.push(a0*(1-du)+(tall?t:u)*du,a1*(1-dv)+(tall?u:t)*dv);
   }else b.uv.push(u,t);
  }
  if(g.index)for(const i of g.index.array)b.idx.push(base+i);else for(let i=0;i<a.position.count;i++)b.idx.push(base+i);
 }
 const box=(...a)=>put(cube,...a),ball=(m,c,x,y,z,r,h=r,d=r)=>put(orb,m,c,x,y,z,r,h,d),cyl=(m,c,x,y,z,r,h,rx=0,rz=0)=>put(tube,m,c,x,y,z,r,h,r,rx,0,rz),ring=(m,c,x,y,z,r,rx=0)=>put(hoop,m,c,x,y,z,r,r,r,rx);
 const pane=(x,y,z,w,h,ry=0)=>put(tile,glass,0xb5e6ec,x,y,z,w,h,1,0,ry);
 const text=(a,s,x,y,size,c,font='serif',maxW)=>{a.fillStyle=c;a.font=`bold ${size}px ${font}`;a.textAlign='center';a.textBaseline='middle';maxW?a.fillText(s,x,y,maxW):a.fillText(s,x,y)};
 function decal(w,h,draw){const map=paint(w,h,draw);return lit({map,emissiveMap:map,emissive:0xffd596,emissiveIntensity:.56})}
 const sign=decal(1536,256,(a,w,h)=>{
  a.fillStyle='#fff0c9';a.fillRect(0,0,w,h);a.strokeStyle='#ac703a';
  for(const i of [9,16]){a.lineWidth=i===9?5:2;a.strokeRect(i,i,w-2*i,h-2*i)}
  text(a,'花 日 和',768,140,181,'#663125');text(a,'拾 光 喫 茶',273,112,68,'#23564a');text(a,'Y I X I A N G R E N',273,188,28,'#874537');
  text(a,'晚 风 与 旧 信',1268,115,52,'#23564a');text(a,'─  SINCE 2025  ─',1268,184,30,'#874537');
  for(const x of [479,1057]){a.fillStyle='#c76147';for(let i=0;i<5;i++){let t=2*PI*i/5;a.beginPath();a.ellipse(x+27*Math.sin(t),128-27*Math.cos(t),15,24,t,0,2*PI);a.fill()}a.fillStyle='#fbc253';a.beginPath();a.arc(x,128,9,0,2*PI);a.fill()}
 });
 const poster=decal(384,544,(a,w,h)=>{
  a.fillStyle='#f8dfb4';a.fillRect(0,0,w,h);a.fillStyle='#297573';a.fillRect(14,14,w-28,h-28);
  text(a,'海 风 汽 水',192,79,48,'#ffeabd');text(a,'C R E A M   S O D A',192,476,27,'#ffeabd');
  a.fillStyle='#a6d66b';a.beginPath();a.moveTo(108,210);a.lineTo(277,210);a.lineTo(222,398);a.lineTo(160,398);a.fill();
  a.fillStyle='#ffeacd';a.fillRect(179,395,24,24);a.fillRect(126,416,130,8);a.beginPath();a.arc(175,193,66,0,PI*2);a.fill();a.fillStyle='#ec4840';a.beginPath();a.arc(244,169,28,0,PI*2);a.fill();
  for(let i=0;i<18;i++){a.fillStyle='#faffe1';a.beginPath();a.arc(155+rand()*65,217+rand()*141,2+rand()*4,0,PI*2);a.fill()}
 });
 const open=decal(384,160,(a,w,h)=>{a.fillStyle='#762f25';a.fillRect(0,0,w,h);a.strokeStyle='#efca80';a.lineWidth=5;a.strokeRect(8,8,w-16,h-16);text(a,'OPEN',192,91,102,'#ffe7bb')});
 const menu=decal(512,512,(a,w,h)=>{a.fillStyle='#263434';a.fillRect(0,0,w,h);text(a,'─  店 内 指 引  ─',256,72,42,'#ffce86');['台 前 菜 单 · 全 部 文 章','虹 吸 珈 琲 · 今 日 一 篇','甜 点 橱 窗 · 标 签 分 类','木 质 台 历 · 时 光 归 档'].forEach((s,i)=>text(a,s,256,166+81*i,34,'#fff5d7','serif',460))});
 // Foundation, planked floor and back counter wall.
 box(shell,0x645455,-.5,.06,-2,6.94,.12,3.96);
 for(let i=0;i<19;i++)box(wood,i%3?oak:0xab6944,-.5,.136,-.195-i*.2,6.72,.035,.197);
 // A real opening behind the booth: leave the harbour light in the aisle's sightline.
 for(const [x,y,w,h] of [[-1.66,1.61,4.42,2.99],[2.785,1.61,.17,2.99],[1.625,.655,2.15,1.08],[1.625,2.87,2.15,.47]]){
  box(shell,0xd5b88d,x,y,-3.9,w,h,.14);box(room,0xe6b27b,x,y,-3.811,w,h,.035);
 }
 for(const x of [.55,2.7])box(wood,walnut,x,1.92,-3.89,.078,1.52,.235);
 for(const y of [1.195,2.635])box(wood,walnut,1.625,y,-3.89,2.21,.085,.23);
 pane(1.625,1.915,-3.9,2.14,1.44);box(wood,oak,1.625,1.206,-3.769,2.21,.056,.21);
 for(let i=0;i<23;i++)box(room,i%2?0xe5bc88:cream,.59+.094*i,2.55,-3.742,.095,.222,.031,0,i%2?.29:-.29);
 // Gathered unbleached linen, stitched moss-green hem and narrow brass rail.
 cyl(metal,gold,1.62,2.696,-3.67,.014,2.34,0,Q);
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const x=1.62+side*(1.077-i*.036),z=-3.695+.024*(i%2),bottom=1.275+.016*Math.cos(i*1.56+side);
  const fold=(i%2?1:-1)*.59;
  box(room,i%2?0xffedc2:0xd2a976,x,(2.68+bottom)/2,z,.046,2.68-bottom,.013,0,fold*side);
  for(const h of [.041,.061])box(room,jade,x,bottom+h,z+.009,.046,.009,.006,0,fold*side);
  if(i%2)ring(metal,gold,x,2.692,z,.028);
 }
 for(let x of [-3.88,2.88]){
  const side=Math.sign(x);box(shell,0xd4b88f,x,1.59,-3.35,.15,2.98,1.18);
  box(timber,walnut,x,.358,-1.44,.156,.49,2.67);pane(x,1.63,-1.44,2.7,2.1,Q*side);
  for(let z of [-3.88,-2.77,-1.45,-.11])box(timber,walnut,x,1.56,z,.19,3.08,.135);
  for(let y of [.57,2.29,2.7])box(timber,oak,x,y,-1.445,.2,.078,2.69);
  for(let i=0;i<8;i++)box(timber,walnut,x,2.49,-.28-i*.33,.094,.37,.032);
  box(timber,ink,x,2.88,-2,.185,.35,3.9);
  box(timber,walnut,x+side*.082,1.7,-3.319,.049,1.16,.84);
  put(tile,poster,white,x+side*.109,1.7,-3.319,.742,1.056,1,0,Q*side);
 }
 // Rain leaders and louvres on the solid half of the rear wall.
 for(let x of [-3.1,-1.47]){
  box(timber,walnut,x,1.74,-3.977,1.38,1.42,.038);
  for(let i=0;i<13;i++)box(shell,i%4?jade:0x33695b,x,1.14+i*.1,-3.981,1.265,.077,.028,.11);
  box(timber,ink,x,1.74,-3.99,.05,1.41,.02);
 }
 for(let x of [-3.65,2.71]){cyl(shell,iron,x,1.57,-3.936,.06,3.06);for(let y of [.31,1.81,2.84])cyl(metal,gold,x,y,-3.936,.064,.05)}
 // Street glazing, bevelled brass rails, fluted cedar apron and inset door.
 for(const [l,r,count] of [[-3.86,.08,3],[1.22,2.88,1]]){
  const mid=(l+r)/2,W=r-l;pane(mid,1.55,-.094,W,2.27);
  box(timber,ink,mid,.274,-.09,W,.332,.154);
  for(let i=0;i<Math.floor(W/.08);i++)box(timber,i%3?oak:0x78412c,l+.04+i*.08,.28,-.011,.068,.291,.038);
  for(const y of [.455,2.31,2.65])box(timber,walnut,mid,y,-.062,W,.078,.172);
  box(metal,gold,mid,.49,.027,W,.012,.014);
  for(let i=1;i<count;i++)box(timber,walnut,l+W*i/count,1.547,-.061,.061,2.22,.102);
  for(let i=1;i<count*4;i++)box(timber,oak,l+W*i/(count*4),2.48,-.059,.027,.295,.064);
 }
 for(let x of [-3.87,.08,1.22,2.87]){box(timber,walnut,x,1.54,-.081,.141,3.04,.191);box(timber,oak,x,1.54,.018,.082,3.04,.025)}
 box(shell,0xb7977e,.65,.074,.092,1.11,.147,.411);
 // Low woven mat marks the clear approach without adding a step.
 box(shell,0x74382e,.57,.009,.635,.94,.017,.615);
 for(const z of [.395,.43,.84,.875])box(shell,0xe2b175,.57,.019,z,.918,.004,.014);
 const fixed=batches,slider=new T.Group();house.add(slider);slider.name='引戸';batches=new Map();
 box(shell,jade,.65,.329,-.096,1,.36,.094);
 for(let x of [.205,1.095])box(shell,jade,x,1.316,-.092,.106,2.322,.108);
 for(let y of [.52,2.36,2.54])box(shell,jade,.65,y,-.092,.99,.092,.108);
 pane(.65,1.481,-.09,.84,1.96);box(shell,0x357e68,.65,.332,-.043,.76,.223,.036);
 cyl(metal,gold,1.047,1.17,.032,.024,.412);for(let y of [1.01,1.33])cyl(metal,gold,1.047,y,-.009,.023,.084,Q);
 for(let s of [-1,1])box(metal,gold,.65+s*.105,1.99,-.027,.008,.357,.008,0,0,s*.63);
 put(tile,open,white,.65,1.772,-.019,.55,.229,1);
 const sliding=batches;batches=fixed;
 box(metal,gold,1.25,2.636,.088,2.26,.045,.06);
 const invisible=new T.MeshBasicMaterial({visible:false});
 function hotspot(action,x,y,z,w,h,d,angle=0,parent=house){
  const mesh=new T.Mesh(cube,invisible);mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.set(w,h,d);
  mesh.userData.action=action;if(action!=='enter')mesh.userData.indoor=true;
  parent.add(mesh);hits.push(mesh);
 }
 hotspot('enter',.65,1.385,-.09,1.02,2.42,.15,0,slider);
 // Green standing seams catch the rain. The entrance cornice stands proud of the roof.
 box(timber,ink,-.5,3.04,-2,6.95,.142,3.95);
 box(shell,0x315152,-.5,3.185,-2,6.97,.151,3.94,-.035);
 for(let i=0;i<=22;i++)box(shell,i%3?0x446668:0x537271,-3.95+i*6.9/22,3.271,-2,.031,.045,3.936,-.035);
 for(let x of [-3.93,2.93])box(shell,0x254343,x,3.178,-2,.14,.269,3.985,-.035);
 box(timber,walnut,-.5,3.124,-.047,6.94,.854,.209);box(shell,jade,-.5,3.141,.06,6.862,.723,.036);
 for(let y of [2.731,3.54]){box(timber,ink,-.5,y,-.035,7,.115,.298);box(metal,gold,-.5,y,.117,6.918,.021,.013)}
 box(timber,walnut,-.5,3.137,.102,4.01,.702,.081);put(tile,sign,white,-.5,3.136,.145,3.84,.64,1);
 for(let x of [-3.22,2.22])for(let i=-3;i<=3;i++)box(metal,gold,x+i*.117,3.138,.092,.027,.422-Math.abs(i)*.085,.025);
 // Scalloped canvas with double ivory selvage.
 const sw=6.72/21;
 for(let i=0;i<21;i++){
  const x=-3.86+sw*(i+.5),c=i%2?0x277668:0x215f56;
  box(shell,c,x,2.624,.354,sw,.044,.636,.292);
  box(shell,c,x,2.484,.648,sw,.11,.034);ball(shell,c,x,2.431,.648,sw/2,.081,.017);
  for(let dx of [-.146,-.119]){box(shell,cream,x+dx,2.646,.361,.011,.005,.633,.292);box(shell,cream,x+dx,2.484,.667,.011,.109,.004)}
 }
 for(let x of [-3.8,2.8]){box(metal,gold,x,2.31,.336,.034,.033,.705,-.55);cyl(metal,ink,x,2.171,.177,.058,.305);ball(bulb,0xffd886,x,2.057,.177,.117,.164,.117);cyl(metal,gold,x,1.897,.177,.046,.04)}
 // Walnut counter and revolving stools.
 box(wood,walnut,-1.71,.611,-2.03,3.83,.91,.636);
 for(let i=0;i<34;i++)box(wood,i%3?oak:0xb26940,-3.555+i*.112,.608,-1.702,.099,.797,.035);
 box(wood,0x713725,-1.71,1.083,-2.01,4.016,.105,.844);box(wood,0xc17b45,-1.71,1.141,-2.01,4.035,.025,.86);
 cyl(metal,gold,-1.71,.358,-1.55,.022,3.78,0,Q);
 for(const x of [-3.12,-2.28,-1.44]){
  cyl(room,iron,x,.19,-1.174,.202,.067);cyl(metal,gold,x,.463,-1.174,.044,.545);ring(metal,gold,x,.377,-1.174,.153,Q);
  cyl(wood,walnut,x,.732,-1.174,.229,.068);cyl(room,ox,x,.802,-1.174,.227,.102);ring(metal,gold,x,.772,-1.174,.22,Q);
 }
 const cup=(x,y,z,c=cream)=>{cyl(room,c,x,y+.012,z,.115,.021);cyl(room,c,x,y+.075,z,.073,.112);cyl(room,ink,x,y+.132,z,.061,.006);ring(room,c,x+.077,y+.081,z,.038)};
 cup(-2.36,1.154,-1.839);cup(-1.474,1.154,-1.838,0xafdace);
 // Back shelves with coffee tins, hand-thrown cups, a blackboard and records.
 box(wood,walnut,-1.714,.617,-3.487,4.135,.926,.592);
 box(wood,ink,-2.133,1.834,-3.707,3.202,1.485,.122);
 for(let i=0;i<3;i++){
  let y=1.125+.47*i;box(wood,oak,-2.134,y,-3.529,3.253,.064,.453);box(bulb,0xffbb69,-2.134,y-.034,-3.363,3.081,.01,.021);
  for(let j=0;j<9;j++){
   const x=-3.512+j*.344,c=[0x6b9284,cream,ox,0xb66f38,0xeebc75][(i+j)%5];
   if(i===1)cup(x,y+.032,-3.464,c);else{let h=.204+rand()*.156;cyl(room,c,x,y+.032+h/2,-3.479,.117,h);cyl(metal,gold,x,y+.045+h,-3.479,.122,.035);box(room,cream,x,y+.159,-3.363,.118,.081,.012)}
  }
 }
 box(wood,walnut,-.01,1.888,-3.715,.98,.98,.103);put(tile,menu,white,-.01,1.888,-3.66,.91,.91,1);
 // A shallow record ledge above the walking line. The clock hangs on the side return.
 box(wood,walnut,1.925,.627,-3.686,1.749,.926,.173);
 for(let i=0;i<11;i++){let h=.219+.107*rand();box(room,[jade,cream,ox,ink,oak,gold][i%6],2.04+i*.052,1.09+h/2,-3.696,.05,h,.142)}
 cyl(wood,walnut,2.756,2.15,-3.24,.352,.091,0,Q);cyl(room,cream,2.703,2.15,-3.24,.31,.018,0,Q);
 for(let j=0;j<12;j++){let a=j*PI/6;box(room,ink,2.686,2.15+.263*Math.cos(a),-3.24+.263*Math.sin(a),.013,.043,.015,a)}
 for(let a of [-1.01,.822])box(room,ink,2.671,2.15+.093*Math.cos(a),-3.24+.093*Math.sin(a),.012,.208,.019,a);
 // Two siphons with spirit burners and glass bowls.
 for(const x of [-3.317,-2.939]){
  const z=-2.06;cyl(wood,ink,x,1.18,z,.173,.051);cyl(metal,gold,x-.145,1.458,z,.016,.532);
  cyl(metal,gold,x,1.238,z,.066,.074);ball(bulb,0xffb548,x,1.296,z,.025,.052);
  ball(glass,white,x,1.449,z,.135);ball(room,0x55211b,x,1.413,z,.118,.082);ring(metal,gold,x,1.47,z,.134,Q);
  cyl(room,ink,x,1.586,z,.054,.1);cyl(glass,white,x,1.738,z,.11,.23);cyl(room,oak,x,1.663,z,.094,.082);
  ring(metal,gold,x,1.841,z,.117,Q);box(metal,gold,x-.072,1.596,z,.17,.026,.029);
 }
 // Brass-trimmed cake case, custard and strawberry shortcakes.
 for(let y of [1.17,1.419,1.677])box(y===1.419?glass:wood,y===1.419?white:walnut,-.491,y,-1.988,1.257,.034,.598);
 for(let x of [-1.09,.111])for(let z of [-2.262,-1.714])box(metal,gold,x,1.435,z,.027,.522,.027);
 pane(-.487,1.431,-1.719,1.164,.469);box(bulb,0xffcf81,-.49,1.65,-1.771,1.161,.017,.029);
 for(let i=0;i<4;i++){
  const x=-.93+i*.294,z=-1.941;cyl(room,cream,x,1.207,z,.128,.024);cyl(room,0xf4a445,x,1.279,z,.083,.12);cyl(room,0x793225,x,1.342,z,.084,.019);
  for(let j=0;j<4;j++)box(room,j%2?0xfff4df:0xf8b568,x,1.458+j*.032,z,.22,.032,.25);
  ball(room,cream,x,1.574,z,.073,.046);ball(room,0xd83437,x,1.61,z,.044,.05);
 }
 // A chalk menu and copper siphon on the display's walnut top.
 const drawChalk=(a,w,h,lines)=>{
  a.fillStyle='#163734';a.fillRect(0,0,w,h);a.strokeStyle='#e9bd77';a.lineWidth=5;a.strokeRect(16,16,w-32,h-32);
  text(a,'✦   花 日 和   ✦',320,86,52,'#ffc880');text(a,'捕 风 书 单',320,206,108,'#fff7da');
  a.fillStyle='#efbf7c';a.fillRect(67,294,506,4);
  lines.forEach((s,i)=>text(a,s,320,382+94*i,46,'#fdf4d8','serif',520));
  text(a,'—  点 击 翻 阅 全 部  —',320,598,38,'#ffc880');
 };
 const chalk=decal(640,672,(a,w,h)=>drawChalk(a,w,h,['01 · 近期文章','02 · 全部书架']));
 catalog().then(rows=>{
  if(!rows?.length||!chalk.map?.image)return;
  const cut=s=>s.length>11?s.slice(0,10)+'…':s;
  const picks=rows.slice(0,2).map((p,i)=>`0${i+1} · ${cut(p.title)}`);
  const c=chalk.map.image;drawChalk(c.getContext('2d'),c.width,c.height,picks);chalk.map.needsUpdate=true;
 }).catch(()=>{});
 const mx=-.255,mz=-2.09,angle=.63;
 box(wood,walnut,mx,2.028,mz,.63,.666,.052,0,angle);
 box(metal,gold,mx+.016,2.028,mz+.022,.598,.634,.005,0,angle);
 put(tile,chalk,white,mx+.019,2.028,mz+.026,.582,.612,1,0,angle);
 hotspot('posts',mx,2.028,mz,.642,.666,.096,angle);
 hotspot('tags',-.491,1.43,-1.988,1.257,.532,.598);
 const x=-.893,z=-1.984;
 cyl(wood,ink,x,1.72,z,.179,.052);ring(metal,gold,x,1.746,z,.159,Q);
 cyl(metal,gold,x-.132,1.986,z+.073,.015,.509);ball(metal,gold,x-.132,2.245,z+.073,.023);
 cyl(metal,gold,x,1.783,z,.075,.078);ball(bulb,0xffb240,x,1.846,z,.027,.049);
 ball(glass,white,x,1.998,z,.143);ball(room,0x602519,x,1.954,z,.126,.087);
 ring(metal,gold,x,2.015,z,.142,Q);cyl(room,ink,x,2.127,z,.055,.102);
 box(metal,gold,x-.066,2.112,z+.036,.164,.028,.03,0,.5);
 cyl(glass,white,x,2.266,z,.112,.247);cyl(room,oak,x,2.189,z,.103,.087);
 for(const y of [2.17,2.385])ring(metal,gold,x,y,z,.111,Q);
 for(let i=0;i<4;i++)box(room,cream,x+.092,2.25+i*.032,z+.066,i%2?.03:.05,.006,.005,0,.94);
 ball(bulb,cream,x+.064,2.055,z+.108,.012,.029,.009);
 hotspot('daily',x,2.05,z,.39,.708,.353);
 const steam=[],mist=paint(96,96,a=>{
  const g=a.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff8df');g.addColorStop(1,'rgba(255,254,240,0)');a.fillStyle=g;a.fillRect(0,0,96,96);
 });
 if(mist)for(let i=0;i<8;i++){
  const puff=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,opacity:0}));house.add(puff);steam.push(puff);
 }
 // Flip calendar on a tiny writing shelf under the display.
 const date=new Date(),calendar=decal(512,436,(a,w,h)=>{
  a.fillStyle='#fff0cc';a.fillRect(0,0,w,h);a.fillStyle='#a13b32';a.fillRect(0,0,w,105);
  text(a,`${date.getFullYear()}  /  ${date.getMonth()+1} 月`,256,61,58,'#fff3db');
  text(a,String(date.getDate()).padStart(2,'0'),256,233,222,'#3c332b');text(a,'—  时 光 归 档  —',256,382,50,'#a13b32');
 });
 box(wood,oak,-.095,.634,-1.548,.564,.044,.296);
 box(wood,walnut,-.095,.845,-1.526,.414,.38,.115);
 box(room,cream,-.095,.849,-1.458,.388,.331,.029);
 put(tile,calendar,white,-.095,.849,-1.441,.38,.323,1);
 for(let i=-2;i<=2;i++)put(hoop,metal,gold,-.095+i*.072,1.016,-1.48,.047,.04,.047,0,Q);
 hotspot('archives',-.095,.85,-1.48,.466,.44,.158);
 // Burgundy banquette with individual welts and a pair of melon floats.
 for(let z of [-.489,-2.504]){
  const s=z<-1?-1:1;box(wood,walnut,2.062,.347,z,1.375,.375,.526);box(room,ox,2.062,.577,z,1.382,.141,.55);
  box(wood,walnut,2.062,.788,z+s*.262,1.42,.757,.107);
  for(let j=0;j<7;j++)box(room,j%2?ox:0xab413c,1.477+.195*j,.895,z+s*.183,.187,.549,.142,.095*s);
 }
 cyl(metal,iron,2.074,.535,-1.502,.071,.76);cyl(metal,iron,2.074,.179,-1.502,.282,.05);box(wood,oak,2.074,.939,-1.502,1.299,.084,.76);
 for(let x of [1.738,2.363]){
  const z=x<2?-1.368:-1.641;
  cyl(room,cream,x,1.01,z,.111,.044);cyl(room,0x64ca80,x,1.163,z,.092,.27);cyl(glass,white,x,1.163,z,.104,.29);
  ball(room,cream,x,1.325,z,.097);ball(room,0xe4362b,x+.061,1.397,z,.036);cyl(room,0xff8673,x-.081,1.342,z,.009,.31,0,.202);
 }
 // The spine sits lower than the fore-edges. A leaf curls back over a ribbon.
 const bx=2.062,bz=-1.386;
 box(room,0x354948,bx,.988,bz,.337,.012,.234);
 for(const side of [-1,1]){
  box(room,0xd8b98a,bx+side*.082,1.002,bz,.161,.017,.224);
  for(let i=0;i<6;i++){
   const u=(i+.5)/6;
   box(room,i===0?0xd7bd98:0xffedc3,bx+side*.026*u*6,1.013+.009*Math.sin(PI*u),bz,.027,.003,.221,0,0,side*.18*Math.cos(PI*u));
  }
  for(let i=0;i<11;i++){
   const w=i%5===4?.067:.113;
   box(room,0xa89781,bx+side*(.023+w/2),1.024,bz-.081+i*.015,w,.001,.002);
  }
 }
 box(room,ox,bx,1.017,bz+.058,.009,.003,.16);
 for(let i=0;i<9;i++){
  const a=.06+i*.12;
  box(room,i%2?0xffebc5:0xffedcc,bx-.128*Math.sin(a),1.014+.128*(1-Math.cos(a)),bz,.016,.003,.217,0,0,-a);
 }
 // Partial saucer imprints and a worn lip, in the existing opaque batches.
 for(const [x,y,z,r] of [[1.766,.982,-1.67,.074],[-1.946,1.1546,-1.855,.092]]){
  for(let i=0;i<37;i++)if(i!==8&&i!==29){
   const a=.16*i;box(room,i<17?0x784429:0x975534,x+r*Math.sin(a),y,z+r*Math.cos(a),.012,.0009,.003+.0015*Math.cos(4*a),0,a);
  }
 }
 for(const [x,w] of [[-2.32,.22],[-2.08,.04],[-1.56,.18],[-1.44,.019]])box(wood,0xe3a56b,x,1.15,-1.579,w,.005,.003);
 const shade=new T.CylinderGeometry(.086,.232,.162,16);
 const glowMap=paint(128,128,a=>{let grad=a.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,225,136,.85)');grad.addColorStop(.36,'rgba(255,150,53,.27)');grad.addColorStop(1,'rgba(255,127,27,0)');a.fillStyle=grad;a.fillRect(0,0,128,128)});
 const halo=new T.MeshBasicMaterial({map:glowMap,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42});
 for(let [x,y,z] of [[-3,2.106,-1.73],[-1.817,2.009,-1.73],[-.406,2.66,-2.36],[2.29,2.171,-1.501]]){
  cyl(room,iron,x,(3+y)/2,z,.011,3-y);cyl(metal,gold,x,y+.145,z,.059,.125);put(shade,room,jade,x,y+.063,z,1,1,1);
  ball(bulb,0xffe5a1,x,y-.049,z,.156,.121);ring(metal,gold,x,y-.016,z,.228,Q);
  if(glowMap)put(tile,halo,white,x,y-.036,z+.18,1.165,1.165,1);
 }
 if(glowMap){
  put(tile,halo,white,.56,.024,.58,1.72,1.65,1,-Q);
  put(tile,halo,white,2.29,.987,-1.501,1.65,1.24,1,-Q);
  put(tile,halo,white,-2.41,1.157,-1.99,2.5,1.05,1,-Q);
 }
 if(glowMap)for(let x of [-3.8,2.8])put(tile,halo,white,x,2.056,.312,.396,.578,1);
 for(const [parent,parts] of [[house,fixed],[slider,sliding]])for(const [m,b] of parts){
  const g=new T.BufferGeometry();for(const key of ['position','normal','color','uv'])g.setAttribute(key,new T.Float32BufferAttribute(b[key],key==='uv'?2:3));
  g.setIndex(b.idx);g.computeBoundingSphere();let mesh=new T.Mesh(g,m);mesh.matrixAutoUpdate=false;mesh.castShadow=mesh.receiveShadow=!m.transparent;parent.add(mesh);
 }
 fixed.clear();sliding.clear();
 return (t,day,night,opening=0,mode='clear',hour=12)=>{
  const a=(hour-6)*PI/12;
  sunPatch.value.set(1.54*Math.cos(a),mode==='clear'?T.MathUtils.smoothstep(Math.sin(a),.06,.46):0);
  const u=T.MathUtils.clamp(opening,0,1);slider.position.set(1.16*u*u*(3-2*u),0,.224);
  for(let i=0;i<steam.length;i++){
   const puff=steam[i];
   const f=(t*.47+i/steam.length)%1;
   puff.position.set(-.893+.045*Math.sin(f*6+i)*f,2.396+.31*f,-1.984+.038*Math.cos(f*7+i));
   puff.scale.set(.053+.082*f,.084+.13*f,1);puff.material.opacity=.28*Math.sin(PI*f);
  }
  warmth.value=.53+.41*night+.055*day;sign.emissiveIntensity=.3+.89*night;poster.emissiveIntensity=.13+.23*night;
  glass.opacity=.057+.057*day;halo.opacity=.29+.43*night+.012*Math.sin(t*1.8);bulb.color.setRGB(1.3+night,.98+.32*night,.93);
 };
}
