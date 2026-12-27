import * as T from './three.js';

// The sky is a distant painted backdrop. Keep the horizon in frame on the high
// diorama orbit, but use a level horizon when looking out through the windows.
function backdrop(scene,u){
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`varying vec3 ray;
      uniform float daylight,rose,cover,clockAir,flash,horizon,whiteout;
      uniform vec3 sunDir;
      float hash21(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float soft(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),
                   mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=d.y+horizon;
        float haze=exp(-4.7*abs(h));
        vec3 high=mix(vec3(.002,.005,.022),vec3(.036,.275,.69),daylight);
        vec3 low=mix(vec3(.038,.10,.205),vec3(.73,.91,1.),daylight);
        high=mix(high,vec3(.124,.093,.299),rose*.84);
        low=mix(low,vec3(1.,.382,.189),rose);
        vec3 col=mix(high,low,haze);
        col+=rose*vec3(.19,.042,.085)*exp(-55.*(h-.15)*(h-.15));
        vec3 sunColor=mix(vec3(1.,.92,.69),vec3(1.,.5,.19),rose);
        float r=length(d-sunDir);
        float light=smoothstep(-.06,.035,sunDir.y+horizon)*(1.-cover*.92);
        // Distant mountain ridges: cylindrical bearing avoids a seam on a full turn.
        vec2 bearing=d.xz/max(.001,length(d.xz));
        col+=sunColor*light*(.51*exp(-r*5.)+.92*exp(-r*21.));
        vec2 p=vec2(d.x*3.-d.z*1.7,h*11.)+vec2(clockAir*.023,d.z*.66);
        float n=.53*soft(p)+.26*soft(2.15*p+8.)+.14*soft(4.34*p-6.)+.07*soft(9.2*p);
        float veil=smoothstep(.46-.31*cover,.77-.22*cover,n)*smoothstep(-.18,.08,h);
        vec3 vapor=mix(vec3(.048,.076,.136),vec3(.91,.94,1.),daylight);
        vapor=mix(vapor,vec3(1.,.44,.29),rose*.86);
        col=mix(col,vapor*(.63+.46*n),veil*.79);
        col=mix(col,vec3(1.,.94,.76)*1.4,(1.-smoothstep(.027,.03,r))*light*(1.-veil*.78));
        float moon=length(d-normalize(vec3(.32,.41-horizon,-.91)));
        col+=vec3(.50,.68,1.)*(.24*exp(-moon*13.)+1.12*(1.-smoothstep(.014,.016,moon)))*(1.-daylight)*(1.-rose)*(1.-veil)*(1.-cover);
        if(h<.22 && horizon<.57){
          for(int i=0;i<2;i++){
            float j=float(i);vec2 q=bearing*(5.+3.*j)+19.*j;
            float edge=.012-.045*j+.105*soft(q)+.039*soft(q*2.7)+.013*soft(q*8.);
            vec3 ridge=mix(vec3(.009,.022,.05),vec3(.165,.32,.43),daylight);
            ridge=mix(ridge,vec3(.22,.129,.185),rose*.62);
            float layer=(1.-smoothstep(edge-.003,edge+.003,h))*(1.-smoothstep(.32,.57,horizon));
            col=mix(col,ridge,layer*(.51+.26*j)*(1.-cover*.51));
          }
        }
        vec3 overcast=mix(vec3(.023,.055,.107),vec3(.31,.426,.55),daylight);
        col=mix(col,overcast*(.23+.75*n+.65*haze),cover*.86);
        col+=whiteout*vec3(.13,.192,.235)*(.48+haze*.52)+flash*vec3(.42,.52,.8)*(.31+n);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-100;sky.name='Orchard sky';scene.add(sky);
}

// Fixed world periods: a dolly only changes which copy of each particle is
// sampled. Overlapping spherical shells hide all six recycling planes.
function field(scene,u,name,span,count,sea){
  const g=new T.BufferGeometry(),seed=new Float32Array(3*count);
  for(let i=0;i<seed.length;i++)seed[i]=Math.random();
  g.setAttribute('position',new T.BufferAttribute(seed,3));
  const m=new T.ShaderMaterial({
    uniforms:{...u,span:{value:span}},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`uniform vec3 eye;
      uniform float horizon,span,fall,drift,clockAir,squall,viewportH,liquid,windSpeed,fallSpeed,flakeScale;
      varying float strength,blur,warm,aspectDrop;
      varying vec2 streak;
      void main(){
        float k=fract(dot(position,vec3(37.3,67.7,21.1)));
        float v=.59+.76*k,phase=position.y*49.+clockAir*(.71+.61*position.x);
        vec3 p=span*position+vec3(drift*v,-fall*v,-.14*drift);
        vec3 delta=(fract((p-eye)/span+.5)-.5)*span;
        float d=length(delta);
        if(d>=.5*span+.7 || distance(eye,cameraPosition)>.025){
          gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
        }
        if(liquid<.5)delta+=vec3(.44*sin(phase),.12*cos(phase),.35*cos(phase*1.37));
        p=eye+delta;
        float edge=length(delta)/span;
        float fade=smoothstep(.085,.21,edge)*(1.-smoothstep(.34,.45,edge));
        fade*=smoothstep(.03,.28+.23*k,p.y);
        // Soft world ceiling, independent of camera altitude. Keep nearby drops in front of the sky.
        fade*=1.-smoothstep(12.,26.,p.y);
        float skyRay=delta.y/max(.01,length(delta))${sea?'':'+horizon'};
        fade*=1.-smoothstep(.015,.24,skyRay)*mix(liquid>.5?.64:.92,1.,smoothstep(3.5,13.,length(delta)));
        vec3 outside=max(abs(p-${sea==='hill'?'vec3(-.5,0.,-2.))-vec3(3.53,3.63,2.1)':sea?'vec3(-1.2,0.,.26))-vec3(1.79,2.76,1.08)':'vec3(0.,0.,-1.955))-vec3(4.7,4.65,3.345)'},vec3(0.));
        fade*=smoothstep(0.,.32,length(outside));
        ${sea && sea!=='hill'?'if(p.y<1.85)fade*=smoothstep(.79,.94,length(p.xz-vec2(-4.077,.627)));':''}
        vec4 mv=viewMatrix*vec4(p,1.);
        float z=-mv.z;
        if(fade<.002 || z<.55){
          gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
        }
        gl_Position=projectionMatrix*mv;
        // Project velocity as well as position: streaks foreshorten on a
        // steep orbit, and converge toward the vanishing point overhead.
        vec3 vel=mat3(viewMatrix)*vec3(windSpeed*v,-fallSpeed*v,-.14*windSpeed);
        vec2 tangent=(vel.xy+mv.xy*(vel.z/z))*vec2(1.,-1.);
        float speed=length(tangent);
        streak=speed>.001?tangent/speed:vec2(0.,1.);
        float px=viewportH*.5*projectionMatrix[1][1]/z;
        float farMix=smoothstep(9.,86.,z);
        float size=(.034+.042*k)*px;
        blur=smoothstep(12.,35.,size);
        strength=fade*(1.-.47*farMix)*(1.-.57*blur);
        if(liquid>.5){
          gl_PointSize=clamp(speed*.021*px+2.,3.,64.);
          aspectDrop=gl_PointSize/clamp(.012*px+1.45,1.65,4.6);
          strength*=.34+.16*k+.14*squall;
        }else{
          // Blend projected diameter with a CSS-pixel core so the soft
          // edge cannot swallow the whole flake on high-DPI horizons.
          float floorPx=flakeScale*(3.15+1.8*k)*(1.-.24*farMix);
          float diameter=length(vec2(size*1.12,floorPx));
          gl_PointSize=min(diameter*(1.+.42*squall),44.);
          aspectDrop=1.+1.28*squall;
          strength=fade*(1.-.22*farMix)*(1.-.57*blur)
                   *(.74+.21*k+.05*sin(phase*2.));
        }
        warm=1.-smoothstep(1.,5.,distance(p,${sea?'vec3(-1.2,2.35,1.3)':'vec3(-3.,3.,2.)'}));
      }`,
    fragmentShader:`varying float strength,blur,warm,aspectDrop;
      varying vec2 streak;
      uniform float liquid,precipOpacity;
      uniform vec3 twilightTint;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float along=dot(q,streak);
        vec2 across=(q-along*streak)*aspectDrop;
        float r=dot(across,across)+along*along;
        if(r>=1.)discard;
        float core=1.-smoothstep(.04+.09*blur,.43+.44*blur,r);
        float halo=1.-smoothstep(.0,1.,r);
        float alpha=mix(.68*core+.32*halo,halo*(.81+.19*along),liquid);
        vec3 cool=mix(vec3(.8,.924,1.),vec3(.51,.73,1.),liquid);
        gl_FragColor=vec4(mix(cool*twilightTint,vec3(1.,.846,.615),warm),strength*alpha*precipOpacity);
        #include <colorspace_fragment>
      }`
  });
  const layer=new T.Points(g,m);layer.name=name;layer.frustumCulled=false;
  layer.visible=false;layer.renderOrder=4;scene.add(layer);
  return density=>{
    layer.visible=density>0;
    g.setDrawRange(0,Math.floor(count*density));
  };
}

// Runoff is attached to the enamel lip, not a fifth precipitation shell.
function runoff(scene){
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xb3e8ff,transparent:true,opacity:.6,depthWrite:false}),26);
  const obj=new T.Object3D();beads.visible=false;beads.name='Eave beads';beads.renderOrder=3;
  beads.instanceMatrix.setUsage(T.DynamicDrawUsage);beads.boundingSphere=new T.Sphere(new T.Vector3(0,1.7,1.1),5);scene.add(beads);
  return (t,rain,storm,strength)=>{
    beads.visible=rain&&strength>.01;if(!beads.visible)return;
    beads.count=storm?26:14;beads.material.opacity=.64*strength;
    for(let i=0;i<beads.count;i++){
      const x=(i%2?1:-1)*(1.32+3*((i*.618034)%1));
      const phase=(t*(.66+.23*Math.sin(i*41))+(i*.3727)%1)%1;
      const f=Math.max(0,(phase-.32)/.68),r=.017*(1-.5*f);
      obj.position.set(x-(storm?.19:.034)*f*f,3.165-2.97*f*f,1.026+.046*f);
      obj.scale.set(r,.008+.021*Math.min(1,phase/.32)+.086*f,r);
      obj.updateMatrix();beads.setMatrixAt(i,obj.matrix);
    }
    beads.instanceMatrix.needsUpdate=true;
  };
}

export function air(scene,cam,sea){
  const drops=sea?null:runoff(scene);
  const hemi=[],keys=[];
  scene.traverse(o=>{if(o.userData.canopyLight)return;if(o.isHemisphereLight)hemi.push(o);if(o.isDirectionalLight)keys.push(o)});
  const u={eye:{value:new T.Vector3()},sunDir:{value:new T.Vector3()}};
  for(const key of ['daylight','rose','cover','clockAir','flash','horizon','whiteout','fall','drift','squall','viewportH','liquid','windSpeed','fallSpeed'])u[key]={value:0};
  u.twilightTint={value:new T.Color()};
  u.flakeScale={value:1};u.precipOpacity={value:0};let current=null;
  let sampleTime=0,samples=0,quality=1;
  if(!sea)backdrop(scene,u);
  const fields=[field(scene,u,'Near weather',16,8200,sea),
                field(scene,u,'Street weather',38,17400,sea),
                field(scene,u,'Distant weather',94,18100,sea),
                field(scene,u,'Horizon weather',246,14100,sea)];
  const scratch=new T.Vector3(),tint=new T.Color();
  const smooth=T.MathUtils.smoothstep;
  const kind=m=>m==='rain'||m==='storm'?1:m==='snow'||m==='blizzard'?2:0;
  let previousDensity,previousMode,previousHour,previousFlash;
  return function update(dt,t,mode,hour,inside){
    if(current===null)current=mode;
    if(kind(current)!==kind(mode)&&u.precipOpacity.value>0){u.precipOpacity.value=Math.max(0,u.precipOpacity.value-dt/1.25);mode=current}
    else{current=mode;u.precipOpacity.value=kind(mode)?Math.min(1,u.precipOpacity.value+dt/1.85):0}
    const angle=(hour-6)*Math.PI/12,alt=Math.sin(angle),day=smooth(alt,-.24,.36);
    const rose=1-smooth(Math.abs(alt),.015,.43),storm=mode==='storm',ice=mode==='blizzard';
    const snow=ice||mode==='snow',cover=storm?1:ice?.88:mode==='fog'?.79:mode==='rain'?.64:snow?.48:.025;
    const phase=t%13.7,flash=storm?.68*Math.exp(-Math.pow((phase-3.7)*5,2))+.32*Math.exp(-Math.pow((phase-4.2)*4,2)):0;
    cam.getWorldPosition(u.eye.value);
    if(!sea){scene.userData.kioskInside=inside;scene.userData.kioskZ=u.eye.value.z}
    const gold=rose*(1-.76*cover);
    u.twilightTint.value.setRGB(.74,.83,1).lerp(tint.setRGB(1,1,1),day)
      .lerp(tint.setHex(hour<12?0xffe1d4:0xffba87),gold);
    const horizon=inside?0:T.MathUtils.clamp(-cam.getWorldDirection(scratch).y-.17,0,.69);
    const az=.55+.23*Math.cos(angle),el=alt*.92+.065-horizon;
    u.sunDir.value.set(-Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
    u.horizon.value=horizon;u.daylight.value=day;u.rose.value=rose;u.cover.value=cover;
    u.flash.value=flash;u.whiteout.value=ice?1:snow?.28:0;u.clockAir.value=t;
    // Cafe lighting is authored by canopy after weather; never overwrite it.
    if((hemi.length||keys.length) && (previousHour!==hour||previousMode!==mode||previousFlash!==flash)){
      previousHour=hour;previousMode=mode;previousFlash=flash;
      for(const light of hemi){
        light.color.setHex(0xaacbff).lerp(tint.setHex(0xe1f2ff),day).lerp(tint.setHex(0xffc5ac),rose*(1-cover)*.6);
        light.groundColor.setHex(0x756990).lerp(tint.setHex(0xc9bbaa),day);
        light.intensity=(sea?1.05:1.22)+day*(1.02-.51*cover)+(snow?.37:0)+flash;
      }
      for(const light of keys){
        light.color.setHex(0xbcd1ff).lerp(tint.setHex(0xfff1d3),day).lerp(tint.setHex(hour<12?0xffb293:0xff8f4a),gold);
        light.intensity=(1.25+day*2.15)*(1-cover*.54)+flash*3.1;
        if(!sea){
          // World-space solar bearing is invariant under orbit and phone rotation.
          const solar=smooth(alt,-.32,0);
          light.position.set(-8*Math.sin(az)-2*Math.cos(angle),5+9*Math.abs(alt),6-13*solar);
          light.intensity*=1-.36*cover;
        }else light.position.set(-6-5*Math.cos(angle),13-7*rose,-5-day*12);
      }
    }
    const rain=storm||mode==='rain';
    drops?.(t,rain,storm,u.precipOpacity.value);
    // The shop uses a narrower projection than the platform. Compensate for
    // angular coverage, not orbit radius (changing periods swims on zoom).
    const focal=cam.projectionMatrix.elements[5];
    const coverage=T.MathUtils.clamp(Math.pow(focal/3.08,1.36),.16,1);
    // Sample complete windows so a single expensive frame won't thin the
    // snow. Reduce the random prefix of every shell; recover more slowly.
    if(!snow){sampleTime=samples=0;quality=1}
    else if(dt>0){
      sampleTime+=Math.min(dt,.07);samples++;
      if(sampleTime>=1.5){
        const fps=samples/sampleTime;
        if(fps<28)quality=Math.max(.58,quality-.105);
        else if(fps>42)quality=Math.min(1,quality+.06);
        sampleTime=samples=0;
      }
    }
    const density=rain||snow?coverage*(storm||ice?1:rain?.72:.56)*quality:0;
    if(previousDensity!==density){previousDensity=density;for(const set of fields)set(density)}
    if(!density)return;
    u.flakeScale.value=Math.min(2,globalThis.devicePixelRatio||1);
    u.viewportH.value=(globalThis.innerHeight||800)*u.flakeScale.value;
    u.squall.value=ice||storm?1:0;
    u.liquid.value=rain?1:0;
    u.fallSpeed.value=storm?14:rain?9:ice?2.58:.74;
    u.windSpeed.value=storm?-3.7:rain?-.62:ice?4.1+1.36*Math.sin(1.53*t):.23+.24*Math.sin(.61*t);
    u.fall.value+=dt*u.fallSpeed.value;
    u.drift.value+=dt*u.windSpeed.value;
  };
}
