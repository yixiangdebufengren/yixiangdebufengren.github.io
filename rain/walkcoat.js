import {woolInk,strideVertex} from './pairLook.js?v=p23a';
import * as T from './three.js';

// Keep the original vertices (including hand weights); switch only the index buffer
// and groups to suppress capes, bows and sleeves underneath the wool.
function undercoat(g,boy){
 const trimmed=new T.BufferGeometry(),out=[],p=g.attributes.position,idx=g.index.array;
 for(const [key,a] of Object.entries(g.attributes))trimmed.setAttribute(key,a);
 for(const group of g.groups){
  const start=out.length;
  for(let i=group.start;i<group.start+group.count;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2];
   const x=Math.abs(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
   const skin=g.attributes.skinIndex,weight=g.attributes.skinWeight;
   let keep=y>(boy?1.359:1.306)||x>(boy?.435:.382);
   if(y<.813)for(let n=0;n<4;n++){
    const k=skin.getComponent(a,n);
    if(weight.getComponent(a,n)>.1&&(k>=6&&k<=8||k>=12))keep=true;
   }
   if(keep)out.push(a,b,c);
  }
  if(out.length>start)trimmed.addGroup(start,out.length-start,group.materialIndex);
 }
 trimmed.setIndex(out);return trimmed;
}

export function walkcoat(body,boy,uniforms){
 const original=body.geometry,trimmed=undercoat(original,boy);
 const cloth=boy?0x263952:0xe4bc8f,lapel=boy?0x384e69:0xf1d2aa,edge=boy?0x17283e:0xb48462,gold=boy?0xe2b674:0x804730;
 const pos=[],colors=[],ids=[],weights=[],tri=[],tau=Math.PI*2,{sin,cos}=Math;
 const V=(...a)=>new T.Vector3(...a);
 function strip(n,rows,color,point,closed=true){
  const offset=pos.length/3,w=closed?n:n+1,tint=new T.Color(color);
  for(let j=0;j<rows;j++)for(let i=0;i<w;i++){
   const [v,s=1,k=1,l=0,t=0]=point(j,i/n);
   pos.push(v.x*.001,v.y*.001,v.z*.001);colors.push(tint.r*s,tint.g*s,tint.b*s);
   ids.push(k,l,0,0);weights.push(1-t,t,0,0);
   if(j&&i<n){const a=offset+(j-1)*w+i,b=offset+(j-1)*w+(i+1)%w;tri.push(a,a+w,b,b,a+w,b+w)}
  }
 }
 // Rest-space stations: height, half-width, depth, centre z. Share the stride
 // palette so the outer hem travels with each thigh, not with a separate clock.
 const cut=boy?[[1390,79,68,0],[1366,145,99,-5],[1325,174,117,-9],[1250,164,121,0],[1160,146,113,3],[1070,139,108,1],[978,155,125,-3],[894,180,145,-5],[812,194,168,-6],[729,203,190,-9],[667,210,204,-12],[657,209,203,-12]]:
 [[1330,74,64,-31],[1306,117,88,-32],[1276,140,99,-30],[1210,139,121,-8],[1131,126,107,-6],[1048,123,100,-6],[971,143,115,-5],[884,165,133,-7],[807,177,152,-9],[737,188,172,-12],[682,196,189,-16],[672,195,188,-16]];
 function panel(j,a,h=0,shade=1){
  const [y,r,d,z]=cut[j],x=sin(a),fold=2*sin(7*a+j)+1.5*cos(13*a-j*.4)+Math.max(0,j-6)*sin(9*a);
  const v=V((r+h+fold)*x,y+(j>7?4*cos(a*5):0),z+(d+h+fold)*cos(a));
  return [v,shade,1,x>0?6:12,T.MathUtils.smoothstep(j,6,11)*Math.abs(x)*.81];
 }
 strip(40,cut.length,cloth,(j,u)=>panel(j,tau*u,0,j===11?.43:.94+.055*cos(13*u+j)));
 strip(2,7,edge,(j,u)=>panel(j+5,.31+.042*u,4),false);
 for(const side of [-1,1]){
  const revers=[[0,.28,.96],[1,.32,1.1],[2,.29,.75],[2,.27,1.09],[3,.21,.8],[4,.12,.48],[5,.02,.06]];
  strip(8,revers.length,lapel,(j,u)=>{const [k,a,b]=revers[j];return panel(k,side*(a+(b-a)*u),7+9*sin(Math.PI*u)+j*.3,u===1?.64:1)},false);
  for(const j of [5,6,7])strip(10,3,gold,(k,u)=>{
   const q=panel(j,.23*side,5),r=[9,8,.1][k];q[0].add(V(r*cos(tau*u),r*sin(tau*u),k*3));q[1]=[.5,1.4,.9][k];return q;
  });
  // Exact rest landmarks from stridepair. The cuff follows the forearm all the
  // way to the wrist; the hand itself remains free to clasp or grip the shaft.
  const [A,B,D]=(boy?[[132.1,1324.1,-16.3],[301.9,1206.9,-21.6],[466.9,1092.2,-16.8]]:[[90.1,1281.8,-43.6],[267.7,1132.7,-48.1],[405.7,1015.7,-39.8]]).map(([x,y,z])=>V(side*x,y,z));
  const arm=side>0?3:9,rings=[[-.28,3],[-.23,36],[-.12,57],[0,66],[.24,67],[.52,60],[.74,58],[.83,63],[.91,58],[1,62],[1.1,58],[1.2,63],[1.32,57],[1.58,54],[1.71,50],[1.74,56],[1.93,54],[1.97,51],[1.97,21]];
  strip(20,rings.length,cloth,(j,u)=>{
   const [t,r]=rings[j],a=tau*u,axis=(t<1?B.clone().sub(A):D.clone().sub(B)).normalize();
   const x=V(0,0,1).cross(axis).normalize(),y=axis.clone().cross(x),v=t<1?A.clone().lerp(B,t):B.clone().lerp(D,t-1);
   const radius=(boy?1:.91)*(r+2*sin(5*a+4*t)+cos(8*a-j));
   v.addScaledVector(x,radius*cos(a)).addScaledVector(y,radius*sin(a));
   return [v,j===18?.33:j===14?.55:j>14?1.3:.94+.06*cos(j*1.6),arm,arm+1,T.MathUtils.smoothstep(t,.76,1.24)];
  });
 }
 const g=new T.BufferGeometry();g.setIndex(tri);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 g.setAttribute('dye',new T.Float32BufferAttribute(colors,3));g.setAttribute('skinIndex',new T.Uint8BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const material=new T.ShaderMaterial({defines:{WOOL:1},uniforms,side:T.DoubleSide,vertexShader:strideVertex,fragmentShader:woolInk});
 const coat=new T.SkinnedMesh(g,material);coat.name=boy?'Midnight walk coat':'Oatmeal walk coat';coat.frustumCulled=false;coat.castShadow=true;
 coat.bind(body.skeleton,body.bindMatrix);body.add(coat);
 return cold=>{coat.visible=cold;body.geometry=cold?trimmed:original};
}
