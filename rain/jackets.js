// One immutable-by-convention edition per visit, including the reader.
let edition;
export function catalog(){
 return edition??=(async()=>{
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),12000);
  try{
   const res=await fetch('./posts.json',{cache:'no-cache',signal:ctl.signal,redirect:'error'});if(!res.ok)throw Error();
   return (await res.json()).flatMap((p,i)=>{
    if(!p||p.private||p.hidden||p.hide||p.password||p.encrypt||p.published===false||typeof p.url!=='string'||!/^\/(?![\\/])/.test(p.url)||new URL(p.url,location.href).origin!==location.origin)return [];
    return [{i,url:p.url,title:String(p.title||'无题'),date:String(p.date||''),tags:Array.isArray(p.tags)?[...new Set(p.tags.map(t=>String(t||'').trim()).filter(Boolean))]:[]}];
   });
  }finally{clearTimeout(timeout)}
 })().catch(e=>{edition=null;throw e});
}
const ink=['#113735','#661f16','#112842','#48152c','#492705','#15362f'];
const paper=['#fff4d5','#ffe7cf','#e6f4ff','#ffe9ed','#fff3ce','#ebf8e5'];
function print(c,title,w,h,top,size){
 let lines=[];
 for(;size>=9;size--){
  lines=[''];c.font=`bold ${size}px sans-serif`;
  for(const ch of title){if(c.measureText(lines.at(-1)+ch).width>w)lines.push('');lines[lines.length-1]+=ch}
  if(lines.length*size*1.18<=h)break;
 }
 const step=Math.min(size*1.18,h/lines.length);c.textAlign='center';c.textBaseline='middle';
 lines.forEach((line,i)=>c.fillText(line,w/2,top+h/2+(i-(lines.length-1)/2)*step,w));
}
export async function jackets(hits){
 const covers=hits.filter(m=>m.userData.volume!=null);
 for(const m of covers)m.userData.action='posts';
 const rows=await catalog();
 for(const m of covers){
  const {volume,spine}=m.userData,p=rows[volume+(spine?Math.max(0,rows.length-7):0)];
  if(!p){m.visible=false;continue}
  const i=p.i%6,map=m.material.map,canvas=map.image;
  const w=spine?168:564,h=spine?672:654;
  // Release immutable GPU storage before resizing a previously rendered cover.
  if(canvas.width!==w||canvas.height!==h){map.dispose?.();canvas.width=w;canvas.height=h}
  const c=canvas.getContext('2d');c.fillStyle=paper[i];c.fillRect(0,0,canvas.width,canvas.height);
  c.fillStyle=ink[i];m.material.fog=false;m.material.toneMapped=false;
  if(spine){c.translate(0,672);c.rotate(-Math.PI/2);c.fillRect(0,0,15,168);c.translate(26,0);print(c,p.title,620,148,10,80)}
  else{
   c.fillRect(0,0,23,654);c.fillRect(54,89,478,4);c.font='bold 33px serif';c.fillText(p.date,56,62);c.fillText(String(p.i+1).padStart(2,'0'),480,62);
   c.save();c.translate(48,0);print(c,p.title,489,369,106,94);c.restore();
   c.beginPath();c.arc(410,526,43,0,Math.PI*2);c.fillStyle='#da6733';c.fill();
   for(let n=0;n<3;n++){c.fillStyle=ink[i];c.globalAlpha=.46+.27*n;c.beginPath();c.moveTo(23,654);for(let x=23;x<=568;x+=4)c.lineTo(x,549+n*38+27*Math.sin(x*.014+i+n));c.lineTo(568,654);c.fill()}
  }
  map.needsUpdate=true;m.userData.title=p.title;m.userData.action='book:'+p.i;
  if(m.userData.target)Object.assign(m.userData.target.userData,{bound:true,title:p.title,action:m.userData.action});
 }
}
