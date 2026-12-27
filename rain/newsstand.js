import {catalog} from './jackets.js?v=p23a';
// A closed-up wooden stationer's kiosk; the lit display is today's post.
export function newsstand(T,scene,board,hit,box,wood,dark,iron,cream,amber,red){
 const x=-7.05;
 const part=(u,y,z,w,h,d,m,r=0)=>{const o=box(x+u,y,z,w,h,d,m);o.rotation.x=r;return o};
 part(0,.06,.27,2.66,.12,1.34,iron);part(0,1.28,.02,2.34,2.38,.62,wood);
 part(0,1.455,.35,2.23,1.03,.08,amber);
 for(let i=-8;i<=8;i++)part(i*.134,.48,.34,.121,.72,.052,i%3?wood:dark);
 for(const u of [-1.135,-.56,.56,1.135])part(u,1.24,.41,.078,2.32,.13,dark);
 for(const y of [.91,1.98,2.42])part(0,y,.395,2.35,.08,.16,dark);
 for(const u of [-.85,.85])for(let j=0;j<3;j++){
  part(u,1+j*.312,.51,.511,.026,.27,wood);
  for(let i=-1;i<2;i++){
   const z=.49,h=.19+.045*Math.cos(i*4+j);part(u+i*.148,1.014+j*.312+h/2,z,.128,h,.083,[cream,red,iron,wood][(i+1+j+(u>0?2:0))%4],-.13);
   part(u+i*.148,1.073+j*.312,.544,.119,.033,.008,cream);
  }
 }
 part(0,.869,.65,2.54,.081,.66,wood);part(0,.826,.97,2.54,.031,.035,dark);
 part(0,2.54,.18,2.79,.12,1.78,iron,.115);
 for(let i=-10;i<=10;i++)part(i*.134,2.61,.18,.029,.026,1.78,dark,.115);
 part(0,2.41,1.051,2.84,.092,.095,dark);part(0,2.36,.94,2.28,.034,.052,amber);
 for(let i=-4;i<=4;i++)part(i*.277,2.22,1.028,.264,.31+.022*Math.cos(i*3),.028,i%2?iron:cream,-.06);
 const sign=board(x,2.62,1.112,1.78,.391,'#124749',f=>f('汐 见  ·  站 台 书 报 亭',256,56,44,'#fff5d6'));hit(sign,'daily');
 const drawDaily=(f,c,subtitle)=>{
  c.fillStyle='#fff2d1';c.fillRect(0,0,512,c.canvas.height);
  c.fillStyle='#be4927';c.beginPath();c.arc(365,135,70,0,6.29);c.fill();
  for(let j=0;j<3;j++){c.fillStyle=['#9bb4ab','#498182','#154b53'][j];c.beginPath();c.moveTo(0,263);for(let u=0;u<=512;u+=4)c.lineTo(u,145+j*42+27*Math.sin(u*.013+j));c.lineTo(512,263);c.fill()}
  f('今 日 一 篇',256,332,70,'#142c32');f(subtitle,256,416,35,'#7b321f');
 };
 const window=board(x,1.46,.44,1.02,.94,'#fff2d1',(f,c)=>drawDaily(f,c,'点 此 取 阅'));hit(window,'daily');
 catalog().then(rows=>{
  if(!rows?.length||!window.material.map?.image)return;
  const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  const title=rows[day%rows.length].title;
  const short=title.length>12?title.slice(0,11)+'…':title;
  const c=window.material.map.image,ctx=c.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  drawDaily((s,a,b,size,color='#ffecd0')=>{ctx.font=`bold ${size}px sans-serif`;ctx.fillStyle=color;ctx.fillText(s,a,b,476)},ctx,`《${short}》`);
  window.material.map.needsUpdate=true;
 }).catch(()=>{});
 const body=part(0,1.23,.73,2.33,2.28,.04,cream);body.visible=false;hit(body,'daily');
 for(const u of [-.73,-.4]){
  for(let j=0;j<5;j++)part(u,.923+j*.024,.755,.3,.022,.36,j%2?cream:iron).rotation.y=.045*j;
 }
 part(.78,1.05,.755,.29,.31,.28,red);part(.78,1.22,.755,.325,.045,.316,dark);part(.78,1.105,.906,.21,.04,.021,dark);
 // The signal changes ahead of the local, then clears after its tail.
 part(-1.51,1.14,-.18,.073,2.28,.073,iron);part(-1.51,2.08,-.15,.29,.66,.17,dark);
 const lights=[0xff4425,0x52ffd2].map((color,i)=>{
  const m=new T.MeshBasicMaterial({color}),o=new T.Mesh(new T.SphereGeometry(.087,14,10),m);scene.add(o);o.position.set(x-1.51,2.22-i*.26,-.041);part(-1.51,2.33-i*.26,.012,.25,.023,.22,dark);return m;
 });
 let previous;
 return stop=>{
  if(stop===previous)return;
  previous=stop;
  lights[0].color.setHex(0xff4425).multiplyScalar(stop?2:.035);
  lights[1].color.setHex(0x52ffd2).multiplyScalar(stop?.035:2);
 };
}
