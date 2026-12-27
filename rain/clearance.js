// Clearance field in world metres. Include overhangs and a near-plane margin.
// Sample the sightline too: a camera beyond a row of houses still needs to see over it.
const obstacles=[[-14,-5.59,3.34,6.25,3.26],[-4.4,3.4,-4.45,.28,4.12],[-4.4,3.4,.28,1.65,3.22],[-44,44,15.45,22.4,7.75],[-44,-9.42,-5.8,1.7,7.75],[9.42,44,-5.8,1.7,7.75],[6.4,15.6,3.05,6.55,3.9],[-9.6,-6.4,-5.6,-2.4,4.6],[7,10.4,-5.8,-2.2,4.2]];
// Utility poles, crossarms and the cable span on the road side.
for(const side of [-1,1]){
 for(const offset of [12,27]){
  const x=side*offset;
  obstacles.push([x-.43,x+.43,11.94,13.98,7.13]);
 }
 obstacles.push([side<0?-30:12,side<0?-12:30,12.08,13.86,6.75]);
}
function weight(d){const t=Math.max(0,1-d/2.25);return t*t*(3-2*t)}
export function protect(p,sight=true){
 let floor=0;
 for(let i=sight?6:12;i<=12;i++){
  const t=i/12,x=.65+(p.x-.65)*t,z=.45+(p.z-.45)*t;
  for(const [l,r,n,f,h] of obstacles){
   if(i<12&&l===-4.4)continue;
   const d=Math.max(0,l-x,x-r,n-z,z-f);
   if(d<2.25)floor=Math.max(floor,(1.38+(h-1.38)/t)*weight(d));
  }
 }
 p.y=Math.max(p.y,floor);return p;
}
