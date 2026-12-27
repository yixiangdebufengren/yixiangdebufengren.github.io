import {woolInk} from './pairLook.js?v=p23a';
import * as T from './three.js';
// Pattern dimensions in millimetres, relative to the baked hips (not the bench).
export function winter(body,girl,wet,shared){
 function tailor(){
 const old=body.geometry,idx=old.index.array,q=old.attributes.position.array,indices=[];
 // Absolute offsets survive seat.js batching adjacent materials. Do not re-pack vertices:
 // eye animation, outline and the alternate umbrella pose share that address space.
 for(const group of old.groups){
  const begin=indices.length,end=group.start+group.count;
  for(let i=group.start;i<end;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2],avg=j=>(q[3*a+j]+q[3*b+j]+q[3*c+j])/3;
   const y=avg(1),z=avg(2),leg=y<.483&&z>.29;
   const keep=girl? i<19650||i<38829&&leg||i>=44922&&i<48702&&y>.905||i>=51432&&i<62385&&(leg||y>.9||y>.557&&z>.236)||i>=62385&&i<62625
    :i<16788||i<35856&&leg||i>=41400&&i<45744&&avg(0)>.322||i>=45744&&i<46566||i>=46566&&i<48966&&y>.967||i>=48966&&z>.17;
   if(keep)indices.push(a,b,c);
  }
  group.start=begin;group.count=indices.length-begin;
 }
 old.groups=old.groups.filter(g=>g.count);old.setIndex(indices);
 const {cos,sin,PI,sqrt,abs,pow,max,min,exp}=Math,TAU=2*PI,V=(...a)=>new T.Vector3(...a);
 const cloth=girl?0xe4bc8f:0x263952,lapel=girl?0xf1d2aa:0x384e69,edge=girl?0xb48462:0x17283e,scarf=girl?0xb72736:0x536e78,band=girl?0xf2aa73:0xc7bd9e,gold=girl?0x804730:0xe2b674;
 const P=[],W=[],C=[],F=[];
 function patch(nx,ny,col,fn,wrap=false){
  const base=P.length/3,n=wrap?nx:nx+1,tint=new T.Color(col);
  for(let j=0;j<=ny;j++)for(let i=0;i<n;i++){
   const u=i/nx,v=j/ny,[p,s=1,w=p]=fn(u,v,j,i);P.push(p.x*.001,p.y*.001,p.z*.001);W.push(w.x*.001,w.y*.001,w.z*.001);C.push(tint.r*s,tint.g*s,tint.b*s);
   if(j&&i<nx){const a=base+(j-1)*n+i,b=base+(j-1)*n+(i+1)%n;F.push(a,b,a+n,b,b+n,a+n)}
  }
 }
 function sample(rows,t){const k=Math.min(rows.length-2,Math.floor(t)),f=t-k;return rows[k].map((b,i)=>{const a=rows[max(0,k-1)][i],c=rows[k+1][i],d=rows[min(rows.length-1,k+2)][i];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))})}
 // Shoulder seam to seat. The cross-grain rises on the outside of the leaning torso.
 const cut=girl?[[ -46,934,68,49,46,8],[-42,914,63,99,80,16],[-37,880,61,129,101,18],[-29,824,80,130,121,13],[-21,760,76,118,110,8],[-13,696,64,119,99,4],[-7,645,62,141,110,4],[-5,579,49,161,132,0],[0,504,37,166,136,0],[0,445,38,155,126,0]]:
 [[22,994,44,62,49,0],[22,982,40,132,90,-3],[20,950,36,173,108,-6],[16,886,42,168,120,-7],[12,802,43,147,118,-6],[7,733,36,135,109,-3],[4,669,37,145,119,0],[2,609,36,165,136,0],[0,528,26,178,143,0],[0,445,24,173,137,0]];
 function front(t,a,h=0){const [x,y,z,rx,rz,k]=sample(cut,t),fold=(2.2*sin(9*a+1.3*t)+1.4*sin(14*a-t)+3*sin(5*t+3*a)*exp(-((t-5)**2)/3));return V(x+(rx+fold+h)*sin(a),y+k*sin(a),z+(rz+fold+h)*cos(a))}
 patch(48,36,cloth,(u,v)=>[front(v*9,u*TAU),(.94+.06*cos(6*PI*v+2*PI*u))*(.69+.31*sin(PI*v)**.5)],true);
 // Faced notched revers and offset placket, cut on the same curved panels.
 for(const side of [-1,1]){
  const shape=[[.5,.17,.87],[1,.24,1.04],[1.6,.32,1.06],[2,.31,.68],[2.08,.3,1.04],[2.7,.24,.82],[3.4,.18,.63],[4.3,.09,.34],[5,.01,.04]];
  patch(9,shape.length-1,lapel,(u,v,j)=>{const [t,l,r]=shape[j];return [front(t,side*(l+(r-l)*u),5+10*sin(u*PI)+4*u),u===1?.63:.94+.09*sin(PI*u)]});
 }
 patch(3,20,edge,(u,v)=>[front(4.7+v*2.5,.32+u*.047,3)]);
 function button(p,r){patch(12,5,gold,(u,v,j)=>{let d=[1,.99,.86,.72,.56,.01][j]*r;return [p.clone().add(V(d*cos(TAU*u),d*sin(TAU*u),[0,4,5,4,5,6][j])),[.33,.84,1.4,.48,.84,1.22][j]]},true)}
 for(const t of [4.45,5.43,6.37])for(const s of [-1,1])button(front(t,s*.235,t<5?12:4),girl?8:9);
 // Lap: a continuous fall from the waist across both thighs, turning over the knees.
 // Station tuples: centre x,y,z, half-width, side drop, return towards the hip.
 const lap=girl?[[-16,675,124,127,112,94],[-8,634,181,150,141,91],[16,604,245,164,154,63],[44,586,332,164,168,46],[69,575,422,161,173,68],[75,558,480,161,154,87],[78,519,507,159,126,101],[80,447,505,160,86,110],[85,394,504,171,62,124]]:
 [[5,686,119,142,120,107],[2,651,174,168,159,93],[0,617,231,180,173,70],[-3,599,324,187,185,55],[-5,588,421,188,177,77],[-6,565,497,185,167,100],[-7,519,540,183,141,111],[-8,470,553,180,100,116],[-7,419,555,187,65,121]];
 function skirt(u,t){const [x,y,z,r,dy,dz]=sample(lap,t),s=u*2-1,f=abs(s),turn=min(1,max(0,(t-4)/2)),d=sin(s*8+sin(t*.56))**2*7+5*cos(16*s-t*.36)+9*exp(-s*s*27),fall=pow(f,4.8);return V(x+s*r*(1.25-.25*f*f),max(t<3?443:325,y-dy*fall-d*(1-turn)+turn*6*sin(s*9+t)),z-dz*fall-d*turn+15*turn*(-s))}
 patch(48,32,cloth,(u,v)=>[skirt(u,v*8),(.97-.17*abs(2*u-1)**4)*(.78+.22*min(1,v*6))]);
 patch(48,3,edge,(u,v)=>[skirt(u,8-.14*v).add(V(0,0,1.5))]);
 patch(3,28,edge,(u,v)=>[skirt(.58+.009*u+.025*v*v,v*8).add(V(0,2*(1-v),2*v))]);
 // Two-segment sleeve draft, transported frames keep both cuffs tight to their wrists.
 function sleeve(A,B,D,E=B,H=D,hug=false){
  function draft(b,d){const a=V(...A),e=V(...b),w=V(...d),upper=e.clone().sub(a).normalize(),lower=w.clone().sub(e).normalize();
   const ref=hug?V(0,1,0):V(1,0,0),scale=girl?.90:hug?.91:1;
   const rings=[[-.27,3],[-.24,31],[-.16,49],[0,61],[.18,65],[.37,61],[.57,59],[.72,56],[.8,61],[.87,56],[.94,60],[1,58],[1.08,56],[1.15,60],[1.23,55],[1.33,58],[1.45,54],[1.65,53],[1.77,49],[1.78,54],[1.81,56],[1.97,53],[2,49],[2,27],[1.94,20]];
   return (j,u)=>{const [t,r]=rings[j],a0=TAU*u,mid=min(1,max(0,(t-.68)/.65)),dir=upper.clone().lerp(lower,mid).normalize(),x=ref.clone().cross(dir).normalize(),y=dir.clone().cross(x),p=t<1?a.clone().lerp(e,t):e.clone().lerp(w,t-1);
    const crease=(2.3*sin(5*a0+t*4)+1.5*cos(7*a0-t*2)+3*cos(a0*2+t*30)*exp(-((t-1)**2)*11))*(j>=19?.24:1),rad=scale*(r+crease);
    return p.addScaledVector(x,rad*cos(a0)).addScaledVector(y,rad*sin(a0)).addScaledVector(dir,j<19?4*sin(3*a0+5*t):0)}
  }
  const dry=draft(B,D),rain=draft(E,H);
  patch(24,24,cloth,(u,v,j)=>[dry(j,u),j>=23?.32:j===18||j===19?.57:j>=20?1.32:.94+.06*cos(j*1.6),rain(j,u)],true);
 }
 if(girl){sleeve([51,916,70],[168,711,104],[55,730,250]);sleeve([-130,887,48],[-218,679,120],[-93,722,250])}
 else {sleeve([-111,941,34],[-160,742,61],[-106,644,228],[-189,757,85],[-252,870,239]);sleeve([157,947,18],[315,959,-115],[417,977,57],undefined,undefined,true)}
 // Folded knit, two offset turns with a tucked, striped end.
 if(girl){
  // Tapered enamel cup, rolled rim and milky tea. Same batch as coat.
  function cup(color,rows){patch(36,rows.length-1,color,(u,v,j)=>{const [r,y,s=1]=rows[j];return [V(-19+r*sin(TAU*u),y,312+r*cos(TAU*u)),s]},true)}
  cup(0xb63124,[[0,661,.55],[32,661,.55],[35,664],[42,773],[42,784]]);
  cup(0xffdd9b,[[35.8,670],[36,673]]);cup(0xffdd9b,[[42,765],[42.2,768]]);
  cup(0xfff2dc,[[42,781],[44,783],[44,786],[42,788],[39,787],[39,774,.65]]);
  cup(0xc77841,[[39,777],[36,776],[0,776]]);
 }
 for(let k=0;k<2;k++)patch(44,12,scarf,(u,v)=>{const a=u*TAU,b=v*TAU,roll=cos(b)*24+3*sin(6*a+3*b)+3*cos(4*a-b),r=(girl?87:100)+roll-k*8;
  return [V((girl?-43:23)+r*sin(a),(girl?891:968)+k*33+sin(b)*30+(girl?12:0)*sin(a)-18*cos(a)+10*sin(a+k*2),(girl?78:53)+(r+11)*cos(a)),.83+.16*cos(b)+.08*sin(a*7)]},true);
 const tail=girl?[[-54,912,172],[-35,886,197],[-10,849,212],[4,795,218],[-5,744,195],[7,699,183]]:[[28,981,164],[6,949,182],[-23,904,181],[-45,846,178],[-60,787,162],[-70,716,146]];
 function end(u,v){const [x,y,z]=sample(tail,v*5),s=u*2-1;return V(x+s*32,y+s*(girl?12:-10),z+5*cos(9*u+v)+3*sin(16*u-v))}
 patch(14,24,scarf,(u,v)=>[end(u,v),.82+.18*sin(u*PI)]);
 for(const t of [.84,.91])patch(14,2,band,(u,v)=>[end(u,t+.023*v).add(V(0,0,1.2))]);
 for(let j=0;j<11;j++)patch(2,3,scarf,(u,v)=>[end((j+.15+u*.65)/11,1).add(V(v*(girl?6:-5),-v*(15+4*sin(7*j)),3*v))]);
 const g=new T.BufferGeometry(),attr=a=>new T.Float32BufferAttribute(a,3);g.setIndex(F);
 g.setAttribute('position',attr(W));g.computeVertexNormals();g.setAttribute('rainNormal',g.attributes.normal.clone());g.setAttribute('rainPosition',g.attributes.position);
 g.setAttribute('position',attr(P));g.computeVertexNormals();g.setAttribute('dye',attr(C));
 return g;
 }
 const g=shared??tailor();
 const uniforms={day:{value:1},mist:{value:0},fogColor:{value:new T.Color()},...body.material[0]?.uniforms,wet};
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`
 attribute vec3 rainPosition,rainNormal,dye;uniform float wet;
 varying vec3 N,V,K,L;
 void main(){L=mix(position,rainPosition,wet);K=dye;N=mat3(modelMatrix)*mix(normal,rainNormal,wet);vec4 w=modelMatrix*vec4(L,1.);V=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:woolInk});
 const mesh=new T.Mesh(g,m);mesh.name=girl?'Oatmeal • cardinal':'Midnight • fjord';body.add(mesh);return mesh;
}
