import {drinks} from './drinks.js?v=p23a';
// Midnight kiosk — dimensions in metres, north wall at -Z.
export function shop({T,scene,box,rod,sign,glow,hit}) {
  const ink='#172937', steel='#47606a', teal='#12726d', mint='#74ffe1', cream='#fff2cd', coral='#ff6642', oak='#cb8955', silver='#bccaca';
  const first=scene.children.length, bins=new Map(), doors=[], half=Math.PI/2;
  // Batch static trim, fixtures and merchandise by profile.
  function part(x,y,z,w,h,d,c,e=0,round=false,angle=0){
    if(!bins.has(round)) bins.set(round,[]);
    bins.get(round).push([x,y,z,w,h,d,c,angle,e]);
  }
  const can=(x,y,z,d,h,c,e=.28)=>part(x,y,z,d,h,d,c,e,true);
  function pane(...args){const m=box(...args);m.material.depthWrite=false;return m}
  function label(key,...args){const m=sign(...args);if(key&&m)hit(m,key);return m}
  // A cheap solid shadow caster, excluding shelves, glass and labels.
  const shell=new T.Mesh(new T.BoxGeometry(8.96,3.8,5.86),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
  shell.position.set(0,2.1,-2.04);shell.castShadow=true;shell.name='Shop shell';scene.add(shell);
  // Terrazzo floor, threshold and recessed doormat.
  part(0,.09,-2,9,.18,6,steel);
  for(let i=0;i<15;i++)for(let j=0;j<10;j++)part((i-7)*.6,.19,.7-j*.6,.594,.02,.594,(i+j)%2?'#d3cbbc':'#e0d9cb',.14);
  part(0,.21,.17,2.18,.02,1.27,teal);
  for(let j=0;j<16;j++)part(0,.222,-.36+j*.07,2,.005,.025,ink);
  part(0,1.69,-4.92,9,3.08,.16,'#b9b7ab',.15);
  part(0,3.22,-2,9,.16,6,cream,.24);
  for(let i=-3;i<=3;i++)part(i*1.2,3.132,-2,.022,.018,5.8,silver);
  for(const z of [-3.6,-1.92,-.23])for(const x of [-2.8,0,2.8]){
    part(x,3.09,z,2.08,.08,.32,steel);
    for(const dz of [-.075,.075])part(x,3.04,z+dz,1.98,.04,.072,'#fff9de',1.3);
  }
  for(const s of [-1,1]){
    part(s*4.41,1.68,-3.94,.18,3,2.12,'#59727b');
    part(s*4.39,.42,-1,.2,.44,3.95,teal,.16);
    for(let j=0;j<4;j++){
      const z=.72-j*1.2;
      part(s*4.37,1.78,z,.15,2.8,.09,ink);
      if(j<3)pane(s*4.37,1.88,z-.6,.024,2.5,1.17,'#92ebff',.3,.11);
    }
    for(const [y,h,c] of [[.65,.075,steel],[1.08,.07,mint],[1.16,.03,coral],[2.66,.06,ink]])part(s*4.39,y,-1.08,.06,h,3.6,c,.27);
    for(let j=0;j<9;j++)part(s*4.495,.38+j*.29,-3.94,.01,.014,2.08,steel);
    part(s*2.77,.39,.71,3.3,.38,.21,teal);
    for(const x of [1.14,2.75,4.36])part(x*s,1.7,.72,.094,2.9,.135,ink);
    for(const x of [1.945,3.555])pane(s*x,1.83,.72,1.55,2.48,.025,'#96d4ff',.22,.105);
    for(const [y,h,c] of [[.59,.08,steel],[1.08,.07,mint],[1.16,.03,coral],[2.66,.065,ink]])part(s*2.75,y,.75,3.22,h,.04,c,.32);
    // Sliding panels run outside the fixed glazing.
    const x=s*.561;
    const slide=m=>{doors.push([m,m.position.x,s]);return m};
    hit(slide(pane(x,1.42,.886,1.118,2.43,.032,'#a6edf5',.36,.15)),'enter');
    // The opaque frame translates rigidly; leave the glass pick target independent.
    const frame=(x,y,z,w,h,d,c,e)=>part(x,y,z,w,h,d,c,e,s);
    for(const dx of [-.53,.53])frame(x+dx,1.42,.89,.056,2.43,.073,steel,.2);
    for(const [y,h,c] of [[.285,.14,steel],[1.08,.07,mint],[1.16,.03,coral],[2.59,.09,steel]])frame(x,y,.89,1.1,h,.066,c,.42);
    frame(s*.12,1.41,.95,.036,.38,.04,cream,.4);
    frame(s*.12,1.41,.955,.04,.21,.043,coral,.6);
  }
  part(0,2.71,.84,2.43,.16,.24,ink);
  part(0,2.72,.968,.14,.04,.02,mint,1.15);
  pane(0,2.96,.73,2.18,.34,.03,'#6acfe2',.2,.2);
  label('enter','←  推 门 避 雨  →',0,2.93,.992,1.03,.186,teal,cream);
  // Three-sided enamel fascia with continuous luminous edging.
  part(0,3.607,-2.04,8.86,.71,5.92,ink,.09);
  for(const [y,h,c,e] of [[3.205,.055,mint,1.1],[3.305,.09,coral,.85],[3.613,.49,teal,.48],[3.897,.052,cream,1.1]]){
    part(0,y,.963,8.99,h,.074,c,e);
    for(const s of [-1,1])part(s*4.47,y,-2.03,.06,h,5.93,c,e);
  }
  label('enter','异 乡 人  ·  便 利 店',0,3.61,1.009,4.25,.55,'#fff3cf','#104947');
  sign('24 H',3.25,3.6,1.008,1.15,.368,teal,cream);
  sign('深 夜 不 打 烊',-3.25,3.6,1.008,1.56,.297,teal,cream);
  sign('YIXIANGREN   /   24H   NIGHT MART',4.51,3.607,-1.88,3.95,.42,teal,cream,half);
  for(const x of [-3.8,-1.92,0,1.92,3.8])glow(x,3.19,1.03,1.7,'#81ffec',.17);
  // Tar roof, flashing and twin top-discharge condensers.
  part(0,3.97,-2,9,.08,6,'#2d414e');
  for(const s of [-1,1]){
    part(0,4.04,-2+s*2.935,9,.105,.13,steel);
    part(s*4.435,4.04,-2,.13,.105,5.75,steel);
  }
  for(let i=-8;i<=8;i++)part(i*.49,4.017,-2,.02,.014,5.77,ink);
  for(const x of [-3.17,-1.7]){
    for(const dx of [-.42,.42])part(x+dx,4.07,-3.45,.12,.115,1.28,ink);
    part(x,4.31,-3.45,1.22,.39,1.14,'#8da1a6');
    for(let j=0;j<7;j++)part(x,4.18+j*.042,-2.873,1.07,.023,.017,ink);
    can(x,4.515,-3.45,.94,.035,steel,0);can(x,4.54,-3.45,.84,.025,ink,0);
    for(let j=0;j<10;j++)part(x,4.56,-3.45,.84,.012,.016,steel,0,false,j*Math.PI/10);
    can(x,4.57,-3.45,.19,.04,silver,0);
  }
  for(const z of [-3.6,-3.37])part(1.5,4.077,z,5.3,.095,.092,steel);
  // Package families: juice, canned coffee, paperback, snack pouch.
  const colors=['#ea5e42','#ffc853','#90b85e','#3db4bb','#ffeece','#9b6b9c','#f58a40','#457ca9','#d44e68'];
  function goods(x,y,z,i,k){
    const c=colors[i%colors.length], band=i%3?cream:ink;
    if(k<2){
      const bottle=k===0, h=bottle?.197:.165;
      can(x,y+h/2,z,.105,h,c);can(x,y+h*.52,z,.107,h*.43,band);
      can(x,y+h,z,bottle?.084:.106,.019,bottle?c:silver);
      if(bottle)can(x,y+h+.027,z,.052,.04,cream);
      part(x,y+h*.55,z+.054,.042,.026,.004,c,.28);
    }else{
      const h=k===2?.237:.184;
      part(x,y+h/2,z,.127,h,.095,c,.31);
      part(x,y+h*.66,z+.048,.1,.039,.004,band,.28);
      part(x,y+h*.41,z+.048,.065,.009,.004,band,.24);
      part(x,y+h-.01,z,.13,.017,.098,k===2?cream:c,.21);
    }
  }
  function cold(x,y,z,id){
    const [,,,base,accent]=drinks[id];
    can(x,y+.108,z,.113,.202,base);can(x,y+.066,z,.115,.04,accent);
    can(x,y+.21,z,.103,.009,silver);can(x,y+.007,z,.103,.009,silver);
    part(x,y+.143,z+.056,.048,.025,.005,cream,.45);
    part(x,y+.115,z+.056,.033,.007,.005,accent,.45);
  }
  // One ray plane per flavour; no draw calls or occlusion from the glazing.
  function pickCan(x,y,z,w,h,id){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide}));
    m.position.set(x,y,z);m.updateMatrixWorld();hit(m,'drink:'+id);
  }
  function stock(x,z,y,n,seed,k){
    const width=n*.15+.045;
    part(x,y-.025,z,width,.05,.389,silver,.18);
    part(x,y-.027,z+.199,width,.042,.012,teal,.19);
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*.15;
      if(k===1){
        const id=seed+Math.floor(i/3);
        cold(u,y,z+.09,id);
        if(i%3===1)part(u,y-.026,z+.209,.31,.026,.009,drinks[id][4],.45);
        continue;
      }
      if((i+seed)%13!==0)goods(u,y,z+.09,seed+Math.floor(i/2),k);
      goods(u,y,z-.075,seed+Math.floor(i/2),k);
      if(i%2===0)part(u+.045,y-.025,z+.209,.118,.036,.009,cream,.45);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(1.96+j*1.565);
      part(x,1.43,-4.57,1.55,2.46,.65,ink);
      part(x,1.41,-4.235,1.44,2.01,.036,'#417385',.36);
      const first=(s<0?0:6)+3*j;
      for(let i=0;i<6;i++)stock(x,-4.045,.53+i*.311,9,first,1);
      for(let k=0;k<3;k++){
        const u=x+(k-1)*.45;
        pickCan(x+(k-1)*.52,1.43,-3.76,.52,2.46,first+k);
        label('drink:'+(first+k),drinks[first+k][0],u,2.339,-3.81,.39,.12,drinks[first+k][3],cream);
      }
      for(const dx of [-.715,0,.715])part(x+dx,1.427,-3.819,.037,2.05,.05,steel);
      for(const dx of [-.67,.67])part(x+dx,1.42,-3.863,.024,1.98,.024,'#cefffe',1.25);
      for(const dx of [-.082,.082])part(x+dx,1.36,-3.77,.026,.48,.045,silver,.32);
      pane(x,1.425,-3.825,1.4,1.99,.013,'#7ad9ff',.26,.089);
      for(const y of [.33,2.54])part(x,y,-4,1.55,.24,.46,steel);
      for(let i=0;i<5;i++)part(x,.261+i*.035,-3.765,1.29,.014,.02,ink);
      label('drink:'+first,(s<0?['冰茶 · 雾岭 / 初晴 / 桂月','果汁 · 夕照 / 岛屿 / 绯云']:['珈琲 · 夜航 / 暖站 / 暮雪','汽水 · 潮汐 / 星轨 / 夏夜'])[j],x,2.54,-3.754,1.49,.225,'#d7fff5',ink);
    }
    const x=s*2.106;
    part(x,.305,-2.41,1.89,.21,.84,steel);
    part(x,1.011,-2.59,1.89,1.24,.054,oak,.28);
    for(let i=0;i<4;i++)stock(x,-2.366,.46+i*.313,12,3*i+(s+1)*3,2+i%2);
    for(const dx of [-.927,.927])part(x+dx,.971,-2.397,.044,1.246,.512,cream,.22);
    part(x,1.63,-2.39,1.91,.085,.55,oak,.32);
    label(s<0?'tags':'archives',s<0?'标 签 索 引  ·  TAGS':'时 光 归 档  ·  ARCHIVE',x,1.618,-2.097,1.62,.197,s<0?teal:'#af472b',cream);
    for(let k=0;k<6;k++){
      const u=x+(k-2.5)*.168;
      if(s<0)goods(u,1.68,-2.375,k+3,2);
      else {cold(u,1.68,-2.375,k+6);pickCan(u,1.79,-2.375,.168,.25,k+6)}
    }
  }
  // Back-wall reading nook: clip rail, print cards and an illuminated header.
  part(0,1.565,-4.78,2.28,2.49,.12,oak,.23);
  part(0,1.56,-4.703,2.15,2.35,.04,'#203e47',.25);
  label('posts','捕 风 人 书 架  ·  近 期 刊 录',0,2.45,-4.657,1.99,.366,cream,teal);
  for(let j=0;j<2;j++){
    const y=1.858-.758*j;
    for(let i=0;i<3;i++){
      const x=(i-1)*.644;
      part(x,y,-4.63,.568,.656,.024,cream,.45);
      part(x,y+.117,-4.614,.495,.334,.012,colors[3*j+i],.28);
      for(let k=0;k<3;k++)part(x-(k===2?.08:0),y-.12-k*.05,-4.61,k===2?.3:.46,.019,.015,steel);
      const slot=3*j+i;
      const cover=label('book:'+slot,'书架',x,y,-4.55,.565,.655,['#21655f','#8d473c','#35527b','#79536c','#806135','#21655f'][slot],'#ffedc5');
      cover.userData.volume=slot;
      part(x,y+.313,-4.595,.084,.063,.04,ink);
    }
  }
  hit(box(0,1.56,-4.575,2.17,2.285,.01,cream,0,0),'posts');
  label('posts','翻 阅 全 部 文 章   →',0,.575,-4.58,1.62,.22,teal,cream);
  // Tile flecks and hand-cut oak inlay.
  for(let j=0;j<380;j++)part((j*71%401)*.0215-4.3,.2006,.88-(j*j%397)*.014,.012+(j%7)*.003,.001,.009,j%2?'#ada697':'#f6eedb',.14,false,j*.73);
  for(let j=0;j<28;j++)part(-2.73,1.2625,-.62+j*.029,2.74,.001,.003+j%4*.001,j%3?'#e4cdab':'#f3dfbb',.2);
  // Register with a customer display, thermal printer, paper slip and coffee brewer.
  part(-2.73,.703,-.234,2.68,.998,.731,oak,.2);
  for(let i=0;i<29;i++)part(-4.006+i*.091,.704,.141,.026,.877,.025,'#965630',.14);
  part(-2.73,1.215,-.234,2.8,.094,.847,cream,.3);
  part(-2.12,1.29,-.29,.58,.062,.4,steel);part(-2.12,1.416,-.29,.139,.22,.121,ink);
  part(-2.12,1.598,-.29,.672,.385,.086,ink);
  label('about','异 乡 的 捕 风 人  ·  关 于',-2.12,1.6,-.24,.614,.296,teal,cream);
  part(-1.615,1.374,-.27,.253,.222,.277,steel);
  part(-1.615,1.499,-.27,.184,.089,.011,cream,.4);
  part(-3.58,1.633,-.26,.632,.74,.493,ink);
  part(-3.58,1.82,.024,.62,.32,.135,silver);
  for(const x of [-3.72,-3.44]){can(x,1.62,.066,.069,.105,steel);can(x,1.382,.05,.123,.19,cream);can(x,1.48,.05,.13,.027,oak)}
  sign('深 夜 热 可 可',-3.58,1.834,.1,.47,.157,ink,cream);
  // Window-side record rack and listening station.
  part(2.755,.551,-.221,2.83,.695,.672,teal,.27);
  part(2.755,.94,-.221,2.93,.085,.749,cream,.32);
  for(let i=0;i<12;i++){
    const x=1.561+i*.131;
    part(x,1.159,-.15,.109,.356,.333,colors[i%9],.31);
    part(x,1.247,.02,.079,.122,.008,cream,.32);
  }
  part(3.613,1.19,-.18,.798,.42,.36,oak,.28);
  for(const x of [3.38,3.84])for(let j=0;j<9;j++)part(x,1.067+j*.031,.009,.216,.018,.015,ink);
  label('music','♫   深 夜 电 台  ·  听 歌',2.71,.705,.127,1.53,.296,ink,mint);
  const led=box(3.61,1.26,.014,.16,.046,.02,mint,.85);
  const unit=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(.5,.5,1,10), tmp=new T.Object3D();
  for(const [profile,items] of bins){
    const round=profile===true, frame=typeof profile==='number';
    const mat=new T.MeshStandardMaterial({roughness:frame?1:round?.3:.56,metalness:frame?0:round?.26:.06});
    // Keep self-lighting per instance rather than compiling a shader per intensity.
    const geometry=frame?new T.BoxGeometry():round?cylinder:unit;
    const lights=new T.InstancedBufferAttribute(new Float32Array(items.length),1);
    geometry.setAttribute('kioskLight',lights);
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float kioskLight; varying float vKioskLight;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n vKioskLight = kioskLight;');
      shader.fragmentShader='varying float vKioskLight;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vKioskLight;');
    };
    mat.customProgramCacheKey=()=>'kiosk:instance';
    const mesh=new T.InstancedMesh(geometry,mat,items.length);
    if(frame){mesh.castShadow=mesh.receiveShadow=true;doors.push([mesh,0,profile])}
    else mesh.matrixAutoUpdate=false;
    items.forEach(([x,y,z,w,h,d,c,a,e],i)=>{
      lights.setX(i,e);
      tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.y=a;tmp.updateMatrix();
      mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(c));
    });
    scene.add(mesh);
  }
  for(let i=first;i<scene.children.length;i++){
    const m=scene.children[i];
    if(m!==led && m.matrixAutoUpdate){m.updateMatrix();m.matrixAutoUpdate=false}
  }
  // Legacy orbit entry holds opening=1 even after arrival. Release the
  // sensor once inside, and re-arm as the return journey begins.
  let lamp,arrival=null,lastOpen;
  return (open,t)=>{
    if(scene.userData.kioskInside && open>=.999){
      arrival??=t;
      const leaving=T.MathUtils.smoothstep(scene.userData.kioskZ,-.74,.61);
      open=Math.max(leaving,1-T.MathUtils.smoothstep(t-arrival,.23,.92));
    }else arrival=null;
    lamp??=scene.children.find(o=>o.isPointLight&&o.position.x===0&&o.position.z===1.5);
    if(lamp)lamp.intensity=10+10*open;
    scene.userData.doorGap=open;
    if(lastOpen!==open){
      lastOpen=open;
      for(const [m,x,s] of doors){m.position.x=x+s*open*1.157;m.updateMatrix()}
    }
    led.scale.x=.71+.17*Math.sin(t*9)+.1*Math.cos(t*17);
  };
}
