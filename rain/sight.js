import {Raycaster,Vector3,AdditiveBlending} from './three.js';

// World-space offsets from main's event anchors, not screen-space jitter.
const cross=(w,h)=>[[0,0,0],[-w,0,0],[w,0,0],[0,h,0],[0,-h,0]];
const samples={
 heart:cross(.19,.16),lastTrain:cross(.16,.18),wing:cross(.11,.06),
 pass:[[0,0,0],[0,.4,-.24],[0,.32,.24],[-.48,.2,0],[.48,.2,0]],
 wait:[[-.16,.28,-.04],[.16,.24,.06],[-.16,0,-.04],[.16,0,.06]],
 cups:[[-.09,-.10,-.023],[.09,-.10,.023],[-.09,-.055,-.023],[.09,-.055,.023]],
 scarf:[[.09,.18,-.048],[-.17,.176,-.066],[.24,.106,.002],[-.26,-.017,.18],[.263,-.057,.187]],
 gust:[[0,0,0],[-1.8,.55,.4],[1.8,-.36,-.4],[-.85,.4,-.8],[.85,-.18,.7]],
 flies:[[0,0,0],[-1.4,.4,.55],[1.4,-.35,-.55],[-.8,-.4,-.7],[.8,.45,.7]],
 // Shell centres drift toward x=-1.7 at z=-17. Include the high willow crown.
 fireworks:[[-.7,1.6,0],[-3.25,.1,.5],[1.85,.3,-.5],[-.7,-.3,0],[-5.36,.2,0],[3.96,.2,0],[-.7,3.7,0]],
 // Both soles at five stations along the trail, just above the snow decal.
 steps:[4,2,6,0,8].flatMap(i=>[-1,1].map(s=>[s*.235+.09*Math.sin(i*.6),.003,1.92-i*.48+s*.068]))
};
const solid=m=>m?.visible && m.colorWrite && m.opacity>0 && !m.transmission &&
 m.blending!==AdditiveBlending && !(m.transparent && (m.opacity<.95 || !m.depthWrite));

export function inSight(scene,cam,key,spot){
 const offsets=key==='pages'?cross(.33,.18):samples[({boat:'wait',pause:'pass',pages:'gust'})[key]||key];if(!offsets||!spot)return false;
 const anchor=spot.isVector3?spot:new Vector3(...spot),point=new Vector3(),ndc=new Vector3();
 const ray=new Raycaster(),meshes=[],hits=[];
 cam.updateWorldMatrix(true,false);scene.updateMatrixWorld();
 const train=key==='lastTrain'?scene.getObjectByName('lastWindow')?.parent:null;
 function collect(o){
  if(!o.visible||o.name===key||(train!==scene&&o===train)||
     (key==='pass'&&o.name==='Shared footsteps')||
     (key==='wait'&&o.parent?.name==='tide bench'&&o.isGroup&&o.getObjectByName('Kong seated')))return;
  const m=o.material;
  if(o.isMesh&&cam.layers.test(o.layers)&&(Array.isArray(m)?m.some(solid):solid(m)))meshes.push(o);
  for(const child of o.children)collect(child);
 }
 let clear=0,ready=false;
 for(const [x,y,z] of offsets){
  point.set(x,y,z).add(anchor);ndc.copy(point).project(cam);
  if(Math.abs(ndc.x)>=.98||Math.abs(ndc.y)>=.94||Math.abs(ndc.z)>=1)continue;
  if(!ready){collect(scene);ready=true}
  ray.setFromCamera(ndc,cam);
  ray.near=cam.near/-ray.ray.direction.clone().transformDirection(cam.matrixWorldInverse).z;
  ray.far=point.distanceTo(ray.ray.origin)-.008;
  // Mesh.raycast tests triangles, including individual instances within a batch.
  const blocked=meshes.some(o=>{
   hits.length=0;o.raycast(ray,hits);
   return hits.length>0&&(!Array.isArray(o.material)||hits.some(h=>solid(o.material[h.face.materialIndex])));
  });
  if(!blocked&&++clear>=2)return true;
 }
 return false;
}
