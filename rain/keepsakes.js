import * as T from './three.js';

const {sin,cos,PI}=Math, smooth=T.MathUtils.smoothstep;
function put(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
function mesh(parent,g,m,...p){return put(parent,new T.Mesh(g,m),...p)}
function glaze(color){return new T.MeshStandardMaterial({color,roughness:.32,emissive:color,emissiveIntensity:.17})}
function paint(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}
function decal(parent,map,w,h,x,y,z,order=1){
  const o=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}),x,y,z);
  o.rotation.x=-PI/2;o.renderOrder=order;return o;
}
function mist(c){
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fff');g.addColorStop(.52,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128);
}
function cups(root){
  root.position.set(-1.1,.453,.23);
  const smoke=paint(128,128,mist),puffs=[],cream=glaze(0xffe4b9),gold=glaze(0xffb952);
  const profile=[[0,0],[.049,0],[.05,.006],[.054,.012],[.065,.112],[.064,.115],[.059,.115],[.058,.102],[0,.102]];
  const shell=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48);
  for(const side of [-1,1]){
    const cup=put(root,new T.Group(),side*.09,0,side*.023),enamel=glaze(side<0?0x19646a:0xc64132);
    cup.rotation.y=-side*.21;
    const shade=decal(cup,smoke,.25,.21,0,.001,0);shade.material.color.set(0x25111a);shade.material.opacity=.86;
    mesh(cup,shell,enamel);
    mesh(cup,new T.TorusGeometry(.031,.008,12,40),enamel,side*.069,.063,0).scale.y=1.17;
    for(const [y,r,d,m] of [[.115,.061,.003,cream],[.092,.063,.0015,gold],[.023,.0555,.002,cream],[.03,.056,.001,gold]])
      mesh(cup,new T.TorusGeometry(r,d,10,48),m,0,y,0).rotation.x=PI/2;
    mesh(cup,new T.CylinderGeometry(.059,.058,.004,48),glaze(side<0?0x613223:0xae6e42),0,.106,0);
    const emblem=mesh(cup,new T.CircleGeometry(.015,24),cream,0,.062,.0605);emblem.rotation.x=-.11;
    mesh(cup,new T.CircleGeometry(.012,24),enamel,.005,.066,.0613).rotation.x=-.11;
    for(let j=0;j<3;j++){
      const foam=mesh(cup,new T.SphereGeometry(.012,20,10),cream,(j-1)*.015,.108,.009*sin(j*4));foam.scale.set(.85,.15,1.6-j*.24);foam.rotation.y=.7-j*.5;
    }
    for(let i=0;i<16;i++)puffs.push([put(cup,new T.Sprite(new T.SpriteMaterial({map:smoke,depthWrite:false,color:0xfff2dd}))),i/16,side]);
  }
  return t=>{for(const [p,start,s] of puffs){
    const u=(start+t*.42+s*.14+1)%1;
    p.position.set(.018*s+.017*sin(9*u-t*2+s)+.063*u*u,.11+.31*u,.014*cos(8*u+t+s));
    p.scale.set(.033+.078*u,.083+.1*u,1);p.material.opacity=.27*smooth(u,0,.13)*(1-u);
  }};
}
function scarf(root){
  root.position.set(-1.15,.453,.22);
  const wool=paint(256,1024,c=>{
    c.fillStyle='#cc2236';c.fillRect(0,0,256,1024);
    for(const y of [64,82,118,894,930,948]){c.fillStyle='#ffd39b';c.fillRect(0,y,256,y===82||y===930?13:5)}
    for(let x=0;x<256;x+=8)for(let y=0;y<1024;y+=9){c.strokeStyle='#ffb09855';c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+7);c.lineTo(x+8,y);c.stroke()}
  });
  const fabric=new T.MeshStandardMaterial({map:wool,roughness:1,side:T.DoubleSide,emissive:0x600015,emissiveIntensity:.38});
  const path=new T.CatmullRomCurve3([[-.28,-.27,.255],[-.26,-.06,.24],[-.25,.02,.208],[-.24,.031,-.048],[-.17,.055,-.1],[.12,.043,-.08],[.14,.071,.052],[-.114,.089,.079],[-.17,.133,-.006],[.09,.138,.012],[.24,.063,.062],[.257,.025,.212],[.263,-.1,.247],[.285,-.19,.264]].map(p=>new T.Vector3(...p)));
  // Cross-sections follow the seat, then roll over its front edge.
  const g=new T.PlaneGeometry(1,1,32,200),pos=g.attributes.position,thread=glaze(0xbb2034);
  for(let i=0;i<=200;i++){
    const u=i/200,p=path.getPointAt(u),v=path.getTangentAt(u),a=Math.atan2(v.x,v.z);
    for(let j=0;j<=32;j++){
      const q=j/16-1,w=q*.083,r=.008*sin(10*q+13*u)+.005*cos(5*q-22*u);
      const x=p.x+w*cos(a),y=p.y+r,z=p.z-w*sin(a);
      pos.setXYZ(i*33+j,x,y,z);
      if((!i||i===200)&&j%2===0){
        const len=.047+.012*cos(j*4+i);
        mesh(root,new T.CylinderGeometry(.003,.002,len,6),thread,x,y-len/2,z).rotation.z=.13*sin(j);
      }
    }
  }
  g.computeVertexNormals();mesh(root,g,fabric);
  const shade=decal(root,paint(128,128,mist),1.12,.54,0,.001,0);shade.material.color.set(0x35071a);shade.material.opacity=.83;
}
function steps(root){
  root.position.set(.26,.031,5.35);
  const drift=paint(256,512,c=>{
    c.scale(2,4);mist(c);c.globalAlpha=.8;mist(c);mist(c);
    c.globalCompositeOperation='source-atop';c.fillStyle='#bed5e6';c.fillRect(0,0,128,128);
    for(let i=0;i<6000;i++){c.fillStyle=i%2?'#ffffff44':'#6688a833';c.fillRect((i*37.79)%128,64+63*sin(i*713),.55,.31)}
  });
  const bed=decal(root,drift,4,8,0,0,0),prints=[];
  const sole=paint(96,192,c=>{
    for(const [y,col] of [[4,'#f2fbff'],[0,'#526780']]){
      c.fillStyle=col;c.beginPath();c.ellipse(48,60+y,32,50,-.09,0,2*PI);c.ellipse(48,144+y,26,34,0,0,2*PI);c.fill();
    }
    c.strokeStyle='#96b1cc';c.lineWidth=4;
    for(const y of [30,46,62,78,130,146,162]){c.beginPath();c.moveTo(29,y);c.lineTo(48,y+7);c.lineTo(67,y);c.stroke()}
  });
  for(let i=0;i<9;i++)for(const s of [-1,1]){
    const foot=(i%2?1:-1)*s,k=s<0?1:.87;
    const mark=decal(root,sole,.18*k,.34*k,s*.31+.075*foot+.09*sin(i*.6),.002,1.92-i*.48+s*.068,2);
    mark.rotation.z=-.12*foot+.08*cos(i*.6);mark.scale.x=foot;
    prints.push([mark,1.5+i*.69+(s>0?.26:0)]);
  }
  return t=>{bed.material.opacity=.87*smooth(t,0,1.4)*(1-smooth(t,9.6,11.9));
    for(const [m,start] of prints)m.material.opacity=smooth(t-start,0,.19)*(1-smooth(t,7.4+start*.29,9.1+start*.29));};
}
function heart(root){
  root.position.set(1.945,1.83,.741);
  let ctx,last=-1;
  const map=paint(512,512,c=>{ctx=c});
  const pane=decal(root,map,1.15,1.15,0,0,0,3);pane.rotation.x=0;
  const cloud=paint(512,512,c=>{
    c.save();c.scale(4,4);mist(c);c.restore();c.globalCompositeOperation='source-atop';
    c.fillStyle='#d3e9f7';c.fillRect(0,0,512,512);
    for(let i=0;i<2600;i++){c.fillStyle=i%3?'#ffffff77':'#42677b44';c.fillRect((i*31.25)%512,256+254*sin(31*i),1+i%2,2+i%4)}
  });
  return t=>{
    pane.material.opacity=.89*smooth(t,.3,2)*(1-smooth(t,9.5,11.8));
    const n=Math.floor(180*smooth(t,2,6.2));if(n===last)return;last=n;
    const c=ctx;c.clearRect(0,0,512,512);c.drawImage(cloud.image,0,0);
    if(n){c.save();c.translate(256,226);c.rotate(-.1);c.beginPath();
      for(let i=0;i<=n;i++){
        const a=i/180*PI*2,x=126*sin(a)**3+1.4*sin(15*a),y=-8*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+7*sin(a)+sin(17*a);
        c.lineTo(x,y);
      }
      c.lineJoin=c.lineCap='round';c.lineWidth=22;c.strokeStyle='#ffffffad';c.stroke();
      c.globalCompositeOperation='destination-out';c.lineWidth=16;c.strokeStyle='#fff';c.stroke();
      c.globalCompositeOperation='source-over';c.strokeStyle='#633d3644';c.stroke();c.restore();
    }
    map.needsUpdate=true;
  };
}
export function keepsakes(scene,sea){
  const effects=new Map(Object.entries(sea?{cups,scarf}:{steps,heart}).map(([key,make])=>[key,{make}]));
  let active;
  return (key,age)=>{
    const next=age>=0&&age<12?effects.get(key):undefined;
    if(active!==next&&active)active.root.visible=false;
    active=next;if(!active)return;
    if(!active.root){active.root=put(scene,new T.Group());active.root.name=key;active.tick=active.make(active.root)}
    active.root.visible=true;active.tick?.(age);
  };
}
