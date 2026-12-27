import * as T from './three.js';
// The shared stone lane starts four metres from its centre.
export function returnway(scene,z){
 const slab=new T.Mesh(new T.BoxGeometry(1.8,.14,2.3),new T.MeshStandardMaterial({color:0x797b71}));
 slab.position.set(-6.1,-.04,z);scene.add(slab);
}
export function saveScene(cam,place,inside,roaming){
 try{sessionStorage.setItem('yxr.return1',JSON.stringify({at:Date.now(),place,inside,roaming,p:cam.position.toArray(),q:cam.quaternion.toArray(),fov:cam.fov}))}catch{}
}
export function recover(place){
 try{
  const u=new URL(location.href);if(!u.searchParams.has('resume')&&!history.state?.revisit)return;
  const data=JSON.parse(sessionStorage.getItem('yxr.return1'));
  if(data?.place!==place||!Number.isFinite(data.at)||Math.abs(Date.now()-data.at)>43200000||data.p?.length!==3||data.q?.length!==4||!data.p.every(x=>Number.isFinite(x)&&Math.abs(x)<160)||!data.q.every(Number.isFinite)||Math.abs(Math.hypot(...data.q)-1)>.001||!(data.fov>=30&&data.fov<=105))return;
  u.searchParams.delete('resume');history.replaceState({revisit:true,inside:!!data.inside&&place!=='sea'},'',u);return data;
 }catch{}
}
