import * as T from './three.js';
export function umbrella(root){
 const hand=new T.Group(),canopy=new T.Group(),wet={value:0};hand.name='shared umbrella';hand.position.set(-.377,.87,.312);root.add(hand);hand.add(canopy);canopy.position.set(.28,.985,-.035);
 function rod(a,b,r,c){const v=new T.Vector3(...a),u=new T.Vector3(...b),m=new T.Mesh(new T.CylinderGeometry(r,r,v.distanceTo(u),12),new T.MeshStandardMaterial({color:c}));m.position.lerpVectors(v,u,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());hand.add(m)}
 rod([0,0,0],[.291,1.024,-.036],.007,0x574038);rod([-.033,-.116,.004],[.023,.081,-.003],.014,0x975334);
 const pos=[],colors=[],lines=[],p=(a,r)=>[.94*r*Math.cos(a),-.302*r*r-.018*r*Math.sin(a*6)**2,.89*r*Math.sin(a)];
 for(let i=0;i<96;i++)for(let j=0;j<12;j++){
 const a=i*Math.PI/48,b=(i+1)*Math.PI/48,r=j/12,q=(j+1)/12,A=p(a,r),B=p(a,q),C=p(b,q),D=p(b,r);
 pos.push(...A,...D,...C,...A,...C,...B);const color=new T.Color(j===10?0xffce86:j===11?0x932f2c:(i>>3)%2?0xcd4c39:0xb83a32);for(let k=0;k<6;k++)colors.push(...color.toArray());if(i%8===0)lines.push(...A,...B);if(j===11)lines.push(...B,...C);
 }
 const geom=v=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3));const g=geom(pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();canopy.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x46170e,roughness:.52})),new T.LineSegments(geom(lines),new T.LineBasicMaterial({color:0x61362b})));
 let last,level=0;hand.visible=false;
 return {wet,update(t,mode,ready){const target=+['rain','storm','snow','blizzard'].includes(mode),dt=last===undefined?1:Math.max(0,Math.min(.1,t-last));last=t;level+=Math.sign(target-level)*Math.min(Math.abs(target-level),dt*1.28);wet.value=T.MathUtils.smoothstep(level,0,.58);hand.visible=ready&&level>.48;if(!hand.visible)return;const size=T.MathUtils.smoothstep(level,.48,1); hand.scale.setScalar(Math.min(1,size*4));canopy.scale.set(size,1,size);hand.rotation.z=.008*Math.sin(t*1.8);hand.position.y=.87+.003*Math.sin(t*1.42)}};
}
