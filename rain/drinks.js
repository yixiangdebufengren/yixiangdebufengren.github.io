import * as T from './three.js';

// Each case holds three editions, left to right.
export const drinks=[
 ['雾岭','白桃乌龙','MIST RIDGE','#257765','#ffb899','山腰起雾的时候，甜意还停在还没说出口的话里。'],
 ['初晴','茉莉绿茶','SUNBREAK','#638642','#ffeb85','暴雨停歇后的第一阵晚风，顺手捎来一小朵茉莉。'],
 ['桂月','桂花红茶','AMBER MOON','#b74a2d','#ffd453','路灯把整条巷子染成蜜色，你走过去，满身都是秋天的味道。'],
 ['夕照','血橙果汁','AFTERGLOW','#ce402c','#ffba34','把没来得及一起看完的那片晚霞，偷偷封进这一罐里。'],
 ['岛屿','青柚果汁','ISLET','#448d75','#d8f16c','柚皮带着一点恰到好处的微苦，像海风吹过汐见站的黄昏。'],
 ['绯云','荔枝果汁','ROSE CLOUD','#b33761','#ffccd4','云边透出一点绯红时，咬开一颗冰凉清甜的盛夏。'],
 ['夜航','深烘黑咖','NIGHT FLIGHT','#253148','#ec9959','末班飞机的尾灯在窗上闪过两次，今晚还不想那么早睡。'],
 ['暖站','榛果拿铁','LAST STOP','#955732','#ffdb91','站台空了，末班车也走了，幸好这盏灯和杯子都还是温的。'],
 ['暮雪','海盐奶咖','FIRST SNOW','#48567a','#a6e9f6','海盐在奶泡里慢慢化开，落得比今年第一场雪还要轻。'],
 ['潮汐','海盐汽水','HIGH TIDE','#156299','#7ffff2','拉环弹开的瞬间，整片汐见海的浪声都涌到了耳边。'],
 ['星轨','葡萄汽水','STARDUST','#6a3b94','#ffa4de','细碎的气泡沿着杯壁往上逃，像我们没说完就被风吹散的秘密。'],
 ['夏夜','青柠汽水','MIDSUMMER','#08746d','#c4ff67','酸涩又明亮的一口气泡，把那年蝉鸣里的晚风又吹了回来。']
];
const no=i=>String(i+1).padStart(2,'0');
function artwork(i,scale=1){
 const [name,taste,en,base,accent]=drinks[i],paper='#fff5da',ink='#132434';
 const c=document.createElement('canvas');c.width=1536*scale;c.height=864*scale;
 const g=c.getContext('2d');g.scale(scale,scale);g.textAlign='center';g.fillStyle=base;g.fillRect(0,0,1536,864);
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()};
 function text(s,y,size,color=paper,x=768,font='sans-serif'){g.fillStyle=color;g.font=`bold ${size}px ${font}`;g.fillText(s,x,y)}
 for(let k=0;k<80;k++)dot((k*173)%1536,70+k*k%407,k%4+1,'#ffffff66');
 dot(768,412,148,accent);
 if(i<3){for(let k=0;k<3;k++){
  g.fillStyle=[paper,base,ink][k];g.beginPath();g.moveTo(480,590);g.lineTo(668+k*92,354+k*43);g.lineTo(1040,590);g.fill();
 }}else if(i<6){for(let k=0;k<10;k++){g.beginPath();g.moveTo(768,412);g.arc(768,412,130,k*.628,k*.628+.59);g.closePath();g.strokeStyle=paper;g.lineWidth=5;g.stroke()}}
 else if(i<9){for(let k=0;k<22;k++){const x=494+k*25,y=345+k*k%124;rect(x,y,24,580-y,ink);for(let j=y+8;j<550;j+=15)rect(x+6,j,6,5,(k+j)%3?base:paper)}}
 else for(let k=0;k<14;k++)dot(675+k*43%192,302+k*k%178,k%8+5,paper);
 for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,864);for(let x=0;x<=1536;x+=4)g.lineTo(x,532+j*31+Math.sin(x*Math.PI/128+j+i)*21);g.lineTo(1536,864);g.fillStyle=[accent,paper,ink][j];g.fill()}
 text('N I G H T    M A R T    /    '+no(i),83,25);text(name,229,130,paper,768,'serif');text(en,670,46,accent);text(taste+'   ·   330 mL',751,31);
 for(const y of [20,32,822,834])rect(0,y,1536,4,accent);
 rect(54,215,315,474,paper);text('异 乡 人 便利店',285,31,ink,212);text(taste,352,38,ink,212);text('雨夜微凉 · 慢饮',414,27,ink,212);text('捕风人特调',467,24,ink,212);
 for(let k=0;k<54;k++)rect(78+5*k,516,1+k*k%5,92,ink);text('24  0326   00'+no(i),653,26,ink,212);
 text('夜 限 定',377,48,paper,1250);text('氷  04 °C',451,31,accent,1250);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function model(i){
 const group=new T.Group(),metal=new T.MeshPhongMaterial({color:0xb1c3cb,specular:0xffffff,shininess:44}),paint=new T.MeshPhongMaterial({map:artwork(i),specular:0x494949,shininess:40});
 function mesh(geo,y,mat=metal){const m=new T.Mesh(geo,mat);m.position.y=y;group.add(m);return m}
 function ring(r,t,y){const m=mesh(new T.TorusGeometry(r,t,12,76),y);m.rotation.x=Math.PI/2;return m}
 mesh(new T.CylinderGeometry(.69,.69,2.44,96,1,true,Math.PI),0,paint);
 for(const s of [-1,1]){
  mesh(new T.CylinderGeometry(s>0?.58:.69,s>0?.69:.58,.14,96),s*1.29);
  ring(.574,.025,s*1.36);ring(.505,.011,s*1.363);
 }
 const tab=ring(.113,.033,1.39);tab.position.z=-.14;tab.scale.y=1.45;
 mesh(new T.CylinderGeometry(.05,.05,.058,24),1.39);
 const seam=ring(.161,.009,1.363);seam.position.z=.252;seam.scale.y=.78;
 const bead=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshPhongMaterial({transparent:true,opacity:.42,shininess:58,specular:0xffffff,depthWrite:false}),144);
 const m=new T.Object3D();for(let k=0;k<144;k++){
  const a=k*2.4,r=.005+k*k%17*.0012;m.position.set(.689*Math.sin(a),1.2-2.4*(k*73%149)/149,.689*Math.cos(a));m.scale.set(r,r*1.28,r);m.updateMatrix();bead.setMatrixAt(k,m.matrix);
 }group.add(bead);return group;
}

let active=null;
const saved=new Set();
try{for(const n of JSON.parse(localStorage.getItem('yxr.cold')||'[]'))if(Number.isInteger(n)&&drinks[n])saved.add(n)}catch{}
export function showDrink(index=0){
 const start=Number.isInteger(+index)&&drinks[+index]?+index:0;
 if(active)return active(start);
 const d=document.createElement('dialog');d.id='coldShelf';d.setAttribute('aria-label','夜间冰柜');
 d.innerHTML=`<style>
 #coldShelf{margin:auto;padding:0;width:min(440px,94vw);max-height:93vh;max-height:93dvh;overflow:auto;border:1px solid #ffffff38;border-radius:24px;color:#fff6dc;background:#0c1b2a;text-align:center;overscroll-behavior:contain;box-shadow:0 30px 90px #0009}
 #coldShelf::backdrop{background:#040e1bca}
 #coldShelf [hidden]{display:none!important}
 #coldShelf{--tint:#96ffed;padding:8px 12px 12px;background:linear-gradient(115deg,#274553,#091927 42%,#193340);touch-action:pan-y}
 #coldShelf button{cursor:pointer;color:inherit;background:#ffffff14;border:1px solid #ffffff30;font:600 14px sans-serif;min-height:44px;min-width:44px;border-radius:24px;padding:0 13px;touch-action:manipulation}
 #coldShelf button:focus-visible{outline:2px solid white;outline-offset:-3px}
 #coldShelf header,#coldShelf footer{display:flex;justify-content:space-between;align-items:center;gap:6px;font:600 13px sans-serif}
 #coldShelf header{margin-bottom:7px;color:#cffdf8}#coldShelf header b{font:700 14px monospace;color:#8affed;text-shadow:0 0 12px #4afff5}
 #coldShelf footer{margin-top:10px}#coldShelf footer button:last-child{background:var(--tint);color:#102132}#coldShelf footer button:disabled{opacity:.48;cursor:default}
 #coldShelf .rack{border:4px solid #071823;border-radius:10px;overflow:hidden;background:#163443;box-shadow:0 1px 1px #ffffff55}
 #coldShelf .tier{display:grid;grid-template-columns:26px repeat(3,1fr);align-items:center;padding:0 7px;background:linear-gradient(90deg,#fff,#64dfef88 1%,transparent 6% 94%,#64dfef88 99%,white),linear-gradient(#deffff 1%,#67ccd566 6%,#183646 60%,#326072 calc(100% - 28px),#acc4c9 calc(100% - 27px),#2e5261 calc(100% - 25px),#0b1e2c);border-bottom:3px solid #768e97}
 #coldShelf .tier>strong{writing-mode:vertical-rl;letter-spacing:.27em;font-size:12px;color:#caf7ff;margin:auto}
 #coldShelf .tier button{position:relative;border:0;background:none;padding:10px 0 0;border-radius:5px;color:#ebf8ff;font-size:12px;line-height:26px}
 #coldShelf .tin{display:block;position:relative;margin:auto;height:84px;height:clamp(58px,calc(23dvh - 73px),126px);aspect-ratio:1/2;border-radius:15% / 7%;background:linear-gradient(90deg,#405963,#fff 23%,#a3b6bc 57%,#f2ffff 77%,#30404f);box-shadow:0 3px 5px #001421ac;transition:transform .2s}
 #coldShelf .tin canvas,#coldShelf .tin:after{position:absolute;inset:5% 0;width:100%;height:90%;border-radius:7% / 4%}
 #coldShelf .tin:after{content:'';background:linear-gradient(90deg,#0008,#fff4 17%,transparent 33% 63%,#0004 84%,#fff3 96%,#0006)}
 #coldShelf .tin:before{content:'';position:absolute;inset:-1% 6% auto;height:4%;border-radius:50%;background:#85969d;border:1px solid #edffff}
 #coldShelf button[data-saved=true]:after{content:'★';position:absolute;top:5px;right:8%;color:#ffe391;text-shadow:0 1px 4px #081629}
 #coldShelf .tier button[aria-pressed=true]{background:linear-gradient(transparent,#ffffff23);box-shadow:inset 0 -3px var(--tint);color:var(--tint)}
 #coldShelf [aria-pressed=true] .tin{transform:translateY(-3px) scale(1.06);box-shadow:0 0 15px var(--tint)}
 #coldShelf #inHand{padding:4px;background:radial-gradient(ellipse 70% 55% at 50% 36%,var(--can),transparent)}
 #coldShelf #inspectCan{display:block;width:100%;height:clamp(160px,46dvh,400px);touch-action:none;cursor:grab;filter:drop-shadow(0 14px 10px #0005)}
 #coldShelf h2{color:var(--tint);margin:10px 0 5px;font:700 22px serif}#coldShelf p{margin:6px 0 18px;font:14px/1.6 sans-serif}#coldShelf small{font:12px sans-serif;color:#d6e4ea}
 @media(max-height:560px){#coldShelf header,#coldShelf footer{position:sticky;z-index:2;background:#112635}#coldShelf header{top:0}#coldShelf footer{bottom:0}}
 </style><header><span>夜间冰柜</span><b>04°C</b><button id="leaveCold">返回场景</button></header>
 <section id="cabinet"><div class="rack">${['冰茶','果汁','咖啡','汽水'].map((kind,row)=>`<div class="tier"><strong>${kind}</strong>${drinks.slice(row*3,row*3+3).map(([name,taste],col)=>`<button data-drink="${row*3+col}" aria-label="${name} · ${taste}" aria-pressed="false"><i class="tin"><canvas aria-hidden="true" width="120" height="216"></canvas></i>${taste}</button>`).join('')}</div>`).join('')}</div>
 <footer><span id="choice" aria-live="polite"></span><button id="takeCan" disabled>拿起</button></footer></section>
 <section id="inHand" hidden><canvas id="inspectCan" tabindex="0" aria-label="拖动或用方向键旋转饮料罐"></canvas><small>拖动旋转 · 轻触回正</small><h2 aria-live="polite"></h2><p></p><footer><button id="returnCan">放回原位</button><button id="saveCan"></button></footer></section>`;
 const q=s=>d.querySelector(s),c=q('#inspectCan'),close=q('#leaveCold'),fav=q('#saveCan'),take=q('#takeCan'),rack=q('#cabinet'),hand=q('#inHand');
 const slots=[...d.querySelectorAll('[data-drink]')];
 slots.forEach((slot,n)=>{
  const label=artwork(n,.25);
  slot.querySelector('canvas').getContext('2d').drawImage(label.image,132,0,120,216,0,0,120,216);
  label.dispose();slot.onclick=()=>choose(n);
 });
 document.body.append(d);d.showModal();
 let i,can,renderer,drag;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,30);
 scene.add(new T.HemisphereLight(0xfff5eb,0xb6d6ff,1.66));
 for(const [x,y,z,color,p] of [[-4,5,3,0xfff7de,1.9],[3,1,-2,0xbbe6ff,3],[2,-2,4,0xffffff,.55]]){
  const light=new T.DirectionalLight(color,p);light.position.set(x,y,z);scene.add(light);
 }
 function initRenderer(){if(renderer!==undefined)return;try{renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2))}catch{renderer=null;q('small').textContent='平面罐标 · 设备暂不支持 3D';c.style.objectFit='contain'}}
 function render(){if(can)renderer.render(scene,camera)}
 function resize(){if(!renderer||!c.clientHeight)return;camera.aspect=c.clientWidth/c.clientHeight;camera.position.z=5.5/Math.min(1,camera.aspect);camera.updateProjectionMatrix();renderer.setSize(c.clientWidth,c.clientHeight,false);render()}
 function drop(){if(!can)return;scene.remove(can);const mats=new Set();for(const m of can.children){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();mats.add(m.material)}for(const m of mats){m.map?.dispose();m.dispose()}can=null}
 function favorite(){fav.setAttribute('aria-pressed',String(saved.has(i)));fav.textContent=(saved.has(i)?'★ 已收藏':'☆ 收藏')+`  ${saved.size}/12`}
 function reset(){if(can){can.rotation.set(.14,0,-.07,'ZXY');render()}}
 function choose(n){
  i=n;take.disabled=i==null;
  slots.forEach((slot,k)=>{slot.setAttribute('aria-pressed',String(k===i));slot.dataset.saved=String(saved.has(k))});
  d.style.setProperty('--tint',drinks[i]?.[4]||'#96ffed');
  q('#choice').textContent=i==null?'轻点一罐，挑走今夜的味道':drinks[i].slice(0,2).join(' · ');
 }
 function browse(n){
  drag=null;drop();hand.hidden=true;rack.hidden=false;choose(null);
  q('header span').textContent='夜间冰柜';
  slots[n].scrollIntoView({block:'nearest'});
 }
 q('#returnCan').onclick=()=>{const n=i;browse(n);slots[n].focus({preventScroll:true})};
 take.onclick=()=>{
  if(i==null||!hand.hidden)return;
  rack.hidden=true;hand.hidden=false;d.scrollTop=0;initRenderer();resize();
  const [name,taste,en,base,tint,desc]=drinks[i];c.focus({preventScroll:true});
  d.style.setProperty('--can',base);d.style.setProperty('--tint',tint);q('header span').textContent=`${no(i)} · ${en}`;q('h2').textContent=name+' · '+taste;q('p').textContent=desc;favorite();
  if(renderer){can=model(i);scene.add(can);reset()}else{const map=artwork(i);c.width=720;c.height=864;c.getContext('2d')?.drawImage(map.image,-408,0);map.dispose()}
 }
 fav.onclick=()=>{if(saved.has(i))saved.delete(i);else saved.add(i);try{localStorage.setItem('yxr.cold',JSON.stringify([...saved]))}catch{}favorite()};

 c.onpointerdown=e=>{if(!can||!e.isPrimary)return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:can.rotation.x,b:can.rotation.y}};
 c.onpointermove=e=>{if(drag?.id!==e.pointerId)return;can.rotation.x=T.MathUtils.clamp(drag.a+(e.clientY-drag.y)*.012,-1.57,1.57);can.rotation.y=drag.b+(e.clientX-drag.x)*.018;render()};
 c.onpointerup=e=>{if(drag?.id!==e.pointerId)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)reset();drag=null};c.onpointercancel=()=>drag=null;
 c.onkeydown=e=>{if(!can||!e.key.startsWith('Arrow'))return;e.preventDefault();can.rotation.y+=e.key==='ArrowLeft'?-.25:e.key==='ArrowRight'?.25:0;can.rotation.x+=e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0;render()};
 const destroy=()=>{if(!d.isConnected)return;active=null;removeEventListener('popstate',destroy);removeEventListener('resize',resize);if(d.open)d.close();drop();renderer?.dispose();renderer?.forceContextLoss();d.remove()};
 let pushed=false;try{history.pushState({...history.state,coldShelf:true},'');pushed=true}catch{}
 const leave=()=>{if(!d.isConnected)return;destroy();if(pushed&&history.state?.coldShelf)history.back()};
 close.onclick=leave;d.oncancel=e=>{e.preventDefault();leave()};d.onclose=leave;d.onclick=e=>{if(e.target===d)leave()};
 addEventListener('popstate',destroy);addEventListener('resize',resize);active=browse;browse(start);
}
