import * as T from './three.js';
// Cache pending loads too: both encounters can initialise in the same frame.
const textures=new Map(),loader=new T.TextureLoader();
const assets=new Map();
export function pairAsset(file){
 const url=new URL(file,import.meta.url).href;
 if(!assets.has(url))assets.set(url,fetch(url).then(r=>{
  if(!r.ok)throw Error(`${file}: ${r.status}`);
  return file.endsWith('json')?r.json():r.arrayBuffer();
 }).catch(error=>{assets.delete(url);throw error}));
 return assets.get(url);
}
export function portrait(file){
 const url=new URL(file,import.meta.url).href;
 if(!textures.has(url))textures.set(url,loader.loadAsync(url).then(map=>{
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
 }).catch(error=>{textures.delete(url);throw error}));
 return textures.get(url);
}
export const portraitInk=`uniform sampler2D tex;uniform float day,skin,mist;uniform vec3 fogColor;varying vec2 st;varying vec3 N,V;
    void main(){vec4 base=texture2D(tex,st);if(base.a<.35)discard;
     vec3 n=normalize(N),v=normalize(V);float light=dot(n,normalize(vec3(-.65,.77,.62)));
     float band=.61+.28*smoothstep(-.12,-.06,light)+.14*smoothstep(.51,.56,light);
     vec3 tint=mix(vec3(.91,.73,.68),vec3(1.06,1.03,1.),day);
     float rim=pow(1.-min(1.,abs(dot(n,v))),3.)*smoothstep(-.1,.48,n.y-n.x*.6);
     vec3 c=base.rgb*mix(band,.94,skin*.83)*tint+vec3(1.,.71,.35)*rim*.19;
     c=mix(c,fogColor,1.-exp(-pow(length(V)*mist,2.)));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`;
export const woolInk=`uniform float day,mist,wet;uniform vec3 fogColor;varying vec3 N,V,K,L;
 void main(){vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(V);float d=dot(n,normalize(vec3(-.65,.77,.62)));
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.)*smoothstep(-.1,.48,n.y-n.x*.6);
 float weave=sin(1430.*(L.x+L.z)+610.*L.y)*sin(1250.*L.y-570.*L.x);
 vec3 c=K*(.72+.17*d+.11*smoothstep(-.1,.12,d)+.09*smoothstep(.44,.59,d)+.029*weave-.07*wet)*mix(vec3(.91,.73,.68),vec3(1.06,1.03,1.),day)+vec3(1.,.71,.35)*rim*.13;
 gl_FragColor=vec4(mix(c,fogColor,1.-exp(-pow(length(V)*mist,2.))),1.);
 #include <colorspace_fragment>
 }`;
export const strideVertex=`
#include <skinning_pars_vertex>
varying vec2 st;varying vec3 N,V,K,L;
#ifdef WOOL
attribute vec3 dye;
#endif
void main(){
 #include <skinbase_vertex>
 #include <beginnormal_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 #ifdef WOOL
 K=dye;L=position;
 #else
 st=uv;
 #endif
 N=mat3(modelMatrix)*objectNormal;
 vec4 w=modelMatrix*vec4(transformed,1.);V=cameraPosition-w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
 export function fadeTogether(actors,reveal){
  const seen=new Set();actors.traverse(o=>{if(!o.material||o.name==='sole contact')return;for(const mat of [].concat(o.material)){
   if(seen.has(mat))continue;seen.add(mat);
   mat.onBeforeCompile=shader=>{
    shader.uniforms.pairReveal=reveal;
    shader.fragmentShader='uniform float pairReveal;\n'+shader.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,`void main(){
      if(pairReveal<1. && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=pairReveal)discard;
    `);
   };mat.needsUpdate=true;
  }});
 }
// Four ellipses, one draw; lifted soles cast a softer footprint.
export function contacts(parent,reveal,y){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{reveal},
 vertexShader:`varying vec2 disc;void main(){disc=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float reveal;varying vec2 disc;void main(){float a=max(0.,1.-dot(disc,disc));gl_FragColor=vec4(.054,.033,.07,.54*a*a*reveal);}`});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,4),stamp=new T.Object3D();
 mesh.name='sole contact';mesh.frustumCulled=false;parent.add(mesh);stamp.rotation.x=-Math.PI/2;
 return (i,x,z,h=0)=>{stamp.position.set(x,y,z);const k=1-.62*T.MathUtils.smoothstep(h,.008,.095);stamp.scale.set(.245*k,.416*k,1);stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix);mesh.instanceMatrix.needsUpdate=true};
}
