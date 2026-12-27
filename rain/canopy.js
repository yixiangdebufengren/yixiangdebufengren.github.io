import * as T from './three.js';

// A single, seeded crown. Each leaf is a folded blade; branches share a second batch.
function tree(scene,wind){
  let seed=61573;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const V=T.Vector3, tau=Math.PI*2, up=new V(0,1,0), stems=[], blades=[];
  function stem(a,b,r){stems.push([a,b,r]);return b}
  const base=new V(-5,-.16,2), knee=stem(base,new V(-5.09,1.15,2.04),.215);
  const fork=stem(knee,new V(-4.96,2.02,2),.158);
  for(let i=0;i<7;i++){
    const f=tau*i/7, foot=base.clone().add(new V(.46*Math.cos(f),.14,.46*Math.sin(f)));
    stem(new V(-5,.23,2),foot,.115);
  }
  for(let i=0;i<11;i++){
    const a=i*2.4, length=1.62-i*.088, dx=length*Math.cos(a), dz=length*Math.sin(a);
    const elbow=stem(fork,fork.clone().add(new V(dx*.37,.57+i*.14,dz*.4)),.075);
    const end=stem(elbow,new V(-5+dx,3.22+i*.18,2+dz),.048);
    for(let j=0;j<6;j++){
      const b=j*2.4+i, w=.28+rng()*.52;
      const p=stem(end,end.clone().add(new V(w*Math.cos(b),rng()*.58-.14,w*Math.sin(b))),.021);
      for(let k=0;k<4;k++){
        const c=b+k*1.73;
        const bud=stem(p,p.clone().add(new V(.3*Math.cos(c),rng()*.42-.17,.29*Math.sin(c))),.009);
        for(let l=0;l<15;l++){
          const off=new V();
          const lat=rng()*2-1, az=rng()*tau, h=Math.sqrt(1-lat*lat);
          off.set(h*Math.cos(az),lat*.64,h*Math.sin(az)).multiplyScalar(.38*Math.cbrt(rng()));
          const pos=bud.clone().add(off);
          if(pos.z<.16 && pos.x>-4.23 && pos.y<3.9)continue;
          blades.push(pos);
        }
      }
    }
  }
  const bark=new T.InstancedMesh(new T.CylinderGeometry(.68,1,1,8),new T.MeshStandardMaterial({roughness:1}),stems.length);
  const m=new T.Object3D(), col=new T.Color();
  stems.forEach(([a,b,r],i)=>{
    m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
    m.scale.set(r,a.distanceTo(b)+r*.65,r);m.updateMatrix();bark.setMatrixAt(i,m.matrix);
    bark.setColorAt(i,col.setHex(0x634435).multiplyScalar(.72+rng()*.53));
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-.55,0,0,-.18,.085,-.27,.2,.085,-.19,.55,-.07,0,.2,.085,.19,-.18,.085,.27,0,0,0],3));
  g.setIndex([0,6,1,1,6,2,2,6,3,3,6,4,4,6,5,5,6,0]);g.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.breeze=wind;
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec3 seed=instanceMatrix[3].xyz;
      float pulse=sin(breeze+seed.x*2.2+seed.z)*.041+cos(1.86*breeze+seed.y*5.)*.018;
      mvPosition.xyz+=mat3(modelViewMatrix)*vec3(pulse,pulse*(.38+position.x),pulse*.36);
      gl_Position=projectionMatrix*mvPosition;`);
  };
  const leaves=new T.InstancedMesh(g,mat,blades.length);
  blades.forEach((p,i)=>{
    m.position.copy(p);m.rotation.set((rng()-.5)*1.7,rng()*tau,(rng()-.54)*1.23,'YXZ');
    m.scale.setScalar(.145+rng()*.156);m.updateMatrix();leaves.setMatrixAt(i,m.matrix);
    leaves.setColorAt(i,col.setHex(0x275541).lerp(new T.Color(0xb1bf54),Math.min(.93,rng()**2*.74+Math.max(0,p.y-3.2)*.107)));
  });
  bark.castShadow=bark.receiveShadow=leaves.castShadow=true;
  bark.name='Sycamore • limbs';leaves.name='Sycamore • foliage';scene.add(bark,leaves);
  return blades;
}

// The fixed shadow atlas holds the silhouette. A translucent second layer of
// moving penumbrae follows the actual blade positions, without re-rendering it.
function penumbra(scene,blades,wind){
  const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
  const dir={value:new T.Vector2()}, density={value:0};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    uniforms:{dir,density,wind},vertexShader:`uniform float wind;uniform vec2 dir; varying vec2 v;
      void main(){v=uv-.5;vec3 p=instanceMatrix[3].xyz;
        vec2 drift=vec2(sin(wind+p.z+p.x*2.2),cos(wind*.84+p.y*3.))*.094;
        vec2 q=p.xz-p.y*dir+drift+position.xz*vec2(.46,.32);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,.012,q.y,1.);}`,
    fragmentShader:`uniform float density; varying vec2 v;
      void main(){gl_FragColor=vec4(.06,.095,.12,density*(1.-smoothstep(.06,.5,length(v))));}`});
  const patch=new T.InstancedMesh(g,mat,Math.ceil(blades.length/3)), matrix=new T.Matrix4();
  for(let i=0;i<patch.count;i++)patch.setMatrixAt(i,matrix.makeTranslation(...blades[i*3].toArray()));
  patch.frustumCulled=false;patch.raycast=()=>{};scene.add(patch);
  return (d,k)=>{dir.value.set(d.x/d.y,d.z/d.y);density.value=k*.155;patch.visible=k>.02};
}

function dust(scene,wind){
  const g=new T.BufferGeometry(), a=[];
  for(let i=0;i<410;i++)a.push(Math.sin(i*358.9)*3-.5,.2+((i*137)%410)/156,Math.cos(i*4.78)*1.95-.4);
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  const power={value:0}, slope={value:new T.Vector2()};
  const motes=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{wind,power,slope},vertexShader:`uniform float wind,power;uniform vec2 slope; varying float fade;
      void main(){vec3 p=position;float phase=wind*.27+p.x*23.;
        p+=vec3(sin(phase)*.21,cos(phase*.74)*.13,sin(phase*.37)*.17);
        vec2 cut=p.xz-p.y*slope;
        fade=power*(.48+.38*sin(phase*1.7))*(.22+.78*pow(abs(cos(cut.x*1.25+cut.y*.61)),5.));
        vec4 eye=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(26./max(.1,-eye.z),1.,5.);}`,
    fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(1.,.85,.57,fade*(1.-smoothstep(.04,.5,length(gl_PointCoord-.5))));}`}));
  motes.raycast=()=>{};scene.add(motes);
  return(d,k)=>{slope.value.set(d.x/d.y,d.z/d.y);power.value=k;motes.visible=k>.01};
}

export function canopy(scene){
  const prior=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer){
    prior?.apply(this,arguments);
    if(renderer.shadowMap){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap}
  };
  const sky=new T.HemisphereLight(), sun=new T.DirectionalLight();
  sky.userData.canopyLight=sun.userData.canopyLight=true;
  sun.target.position.set(-.55,1.3,0);sun.castShadow=true;
  const shadow=sun.shadow;shadow.mapSize.set(1536,1536);
  Object.assign(shadow,{bias:-.00022,normalBias:.019,autoUpdate:false,needsUpdate:true});
  Object.assign(shadow.camera,{left:-7.65,right:7.65,top:7.65,bottom:-7.65,near:1,far:36});shadow.camera.updateProjectionMatrix();
  scene.add(sky,sun,sun.target);
  const lamps=[[-2.48,2.52,-1.96,0xffbe78],[1.28,2.46,-1.68,0xffda98],[-.82,2.26,.51,0xffb068]].map(([x,y,z,c])=>{
    const bulb=new T.PointLight(c,1,6.4,2);bulb.position.set(x,y,z);scene.add(bulb);return bulb;
  });
  const wind={value:0}, shade=penumbra(scene,tree(scene,wind),wind), specks=dust(scene,wind);
  const tint=new T.Color(), d=new T.Vector3(), smooth=T.MathUtils.smoothstep;
  let last=NaN,previousMode;
  function update(t,mode,hour){
    wind.value=t;
    if(last===hour&&previousMode===mode)return;
    previousMode=mode;
    const a=(hour-6)*Math.PI/12, h=Math.sin(a), day=smooth(h,-.23,.29), gold=1-smooth(Math.abs(h),.03,.58);
    const cloud=({storm:.97,blizzard:.94,fog:.88,rain:.8,snow:.61})[mode]??0;
    const direct=smooth(h,0,.46)*(1-cloud)**2;
    sky.color.setHex(0x89aaf1).lerp(tint.setHex(0xc8e0ff),day).lerp(tint.setHex(0xffc7ac),gold*.43*(1-cloud));
    sky.groundColor.setHex(0x635377).lerp(tint.setHex(0xd0ac8a),day);
    sky.intensity=.62+day*(1.03+.29*cloud)+(mode==='snow'?.26:0);
    sun.color.setHex(0x9abaff).lerp(tint.setHex(0xffedd1),day).lerp(tint.setHex(0xff9650),gold*(1-cloud));
    sun.intensity=(.82+day*.86)*(1-cloud*.82)+direct*2.56;
    d.set(Math.cos(a)*1.1,.21+.77*Math.abs(h),.55+.17*Math.abs(h)).normalize();
    sun.position.copy(sun.target.position).addScaledVector(d,18);
    if(last!==hour){shadow.needsUpdate=true;last=hour}
    const glow=1-day+cloud*day*.55;
    lamps[0].intensity=5.1+glow*9.6;lamps[1].intensity=4.2+glow*9;lamps[2].intensity=.32+glow*7.7;
    shade(d,direct);specks(d,direct*.84+.12*glow);
  }
  update(0,'clear',15);return update;
}
