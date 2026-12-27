import * as T from './three.js';

// Mipmapped world noise: the melt line never follows the camera or the clock.
let grain;
function noiseMap(){
  if(grain)return grain;
  const data=new Uint8Array(128*128*4);
  let seed=87463;
  for(let i=0;i<data.length;i++)data[i]=(seed=seed*16807%2147483647)>>>23;
  grain=new T.DataTexture(data,128,128);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  return grain;
}

export function surface(scene,sea){
  const positions=[],profile=[],indices=[];
  const smooth=T.MathUtils.smoothstep,abs=Math.abs;
  // Split the mesh at elevation changes and at the footprints of the roofs.
  function patch(left,right,back,front,y,step,type){
    const nx=Math.ceil((right-left)/step),nz=Math.ceil((front-back)/step);
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=left+(right-left)*i/nx,z=back+(front-back)*j/nz;
      let bank=0,wear=0,mask=1;
      if(type===4){
        const edge=Math.min(x-left,right-x,z-back,front-z);
        mask=smooth(edge,0,.105);
        bank=.17+.59*(1-smooth(edge,.13,.51));
        if(sea)bank*=.61;
      }else if(type===3){
        const edge=abs(z-(sea?3.25:5.3));
        bank=smooth(edge,.65,1.16)*(1-smooth(edge,1.19,1.34));
        wear=1-smooth(edge,.22,.9);
        mask=smooth(sea?x-left:right-x,0,.31);
      }else if(sea){
        mask=smooth(Math.max(abs(x+1.2)-1.74,abs(z-.28)-1.06),0,.27);
        bank=Math.max(1-smooth(z,-.76,-.25),smooth(z,4.29,4.89),smooth(abs(x),9.4,9.95));
        if(x< -9.35) bank*=smooth(abs(z-3.25),1.05,1.49);
        wear=1-smooth(abs(z-2.35),.28,1.3);
        mask*=.23+.77*smooth(abs(z+.57),.11,.21);
      }else{
        const curb=Math.max(abs(x+.3)-5.9,abs(z+1.9)-4.5);
        if(type===1){
          mask=smooth(Math.max(abs(x)-4.5,abs(z+2)-3),0,.24);
          bank=smooth(curb,-.59,-.1)*smooth(abs(x),.85,1.6);
          wear=1-smooth(abs(x),.5,1.4);
        }else{
          mask=1-smooth(Math.hypot(x,z),8.1,12.2);
          if(x>7)mask*=1-smooth(x,7.2,7.92);
          bank=(1-smooth(curb,.09,.67))*(.3+.7*smooth(abs(x),.75,1.5));
          wear=Math.max(1-smooth(abs(abs(z-4.24)-.73),.07,.32),1-smooth(abs(x),.28,1.12));
        }
      }
      const k=positions.length/3;
      positions.push(x,type===4&&sea?y-(z-.26)*.09:y,z);profile.push(bank,wear,mask,type);
      if(i&&j)indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
    }
  }
  if(sea){
    patch(-2.92,.52,-.74,1.26,2.626,.085,4);
    patch(-9.99,9.99,-.84,5.02,.008,.1,2);
    patch(-11.77,-10,1.91,4.59,.038,.09,3);
  }else{
    patch(-4.37,4.37,-4.87,.87,4.026,.16,4);
    patch(-5.66,-4.54,.8,1.56,2.186,.07,4);
    patch(4.59,5.27,1.56,2.1,1.689,.06,4);
    patch(-12,8,2.6,12,.018,.16,0);
    patch(-12,8,-12,-6.4,.018,.3,0);
    patch(-12,-6.2,-6.4,2.6,.018,.21,0);
    patch(5.6,8,-6.4,2.6,.018,.16,0);
    patch(-6.2,5.6,1,2.6,.169,.1,1);
    patch(-6.2,5.6,-6.4,-5,.169,.13,1);
    patch(-6.2,-4.5,-5,1,.169,.1,1);
    patch(4.5,5.6,-5,1,.169,.1,1);
    patch(7.91,12.77,3.96,6.64,.038,.09,3);
  }
  const geo=new T.BufferGeometry();geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('profile',new T.Float32BufferAttribute(profile,4));
  const uniforms={afterglow:{value:0},field:{value:noiseMap()},snow:{value:0},wet:{value:0},clock:{value:0},rain:{value:0},day:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,defines:{COAST:+sea},
    vertexShader:`
      attribute vec4 profile;
      varying vec4 vShape;
      varying vec3 vPoint;
      uniform float snow;
      uniform sampler2D field;
      void main(){
        vShape=profile;
        vPoint=position;
        float drift=texture2D(field,position.xz*.022).r;
        vPoint.y+=snow*snow*profile.z*(.005+.11*profile.x*(.36+.64*drift));
        gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
      }`,
    fragmentShader:`
      varying vec4 vShape;
      varying vec3 vPoint;
      uniform sampler2D field;
      uniform float snow,wet,clock,rain,day,afterglow;
      // Intersect the reflected sightline with the height of a nearby light.
      float gleam(vec3 ray,vec3 lamp,vec2 wobble){
        vec2 d=vPoint.xz+ray.xz*(lamp.y/max(.08,ray.y))-lamp.xz+wobble;
        return 1./(1.+dot(d,d)*2.6);
      }
      void main(){
        vec2 p=vPoint.xz;
        vec4 a=texture2D(field,p*.008),b=texture2D(field,p*.034);
        vec4 c=texture2D(field,p*.126),fine=texture2D(field,p*.48);
        vec2 n=.46*a.rg+.31*b.rg+.16*c.rg+.07*fine.rg;
        float bank=vShape.x,traffic=vShape.y;
        float frost=snow+.87*(n.r-.5)+.42*bank-.36*traffic;
        float cover=smoothstep(.12,.58,frost)*smoothstep(0.,.17,snow);
        float basin=n.g+.13*bank+.41*wet;
        float pool=smoothstep(.828,.90,basin);
        float rim=1.-smoothstep(.008,.04,abs(basin-.866));
        vec3 eye=normalize(cameraPosition-vPoint);
        vec3 ray=vec3(-eye.x,eye.y,-eye.z);
        vec2 wobble=(b.ba+c.ba-1.)*.54;
        float spec;
        if(vShape.w>3.5)spec=0.;
        else if(vShape.w>2.5){
          #if COAST
            vec2 post=vec2(-11.008,3.25);
          #else
            vec2 post=vec2(p.x<9.3?8.04:10.52,5.3);
          #endif
          spec=gleam(ray,vec3(post.x,1.14,post.y+1.27),wobble)+gleam(ray,vec3(post.x,1.14,post.y-1.27),wobble);
        }else{
          #if COAST
            spec=gleam(ray,vec3(-1.2,2.38,1.3),wobble)+gleam(ray,vec3(-5.12,2.43,.81),wobble);
          #else
            spec=gleam(ray,vec3(-5.83,4.2,3.5),wobble)+.5*gleam(ray,vec3(0.,2.8,1.5),wobble);
          #endif
        }
        vec3 ice=mix(vec3(.28,.40,.59),vec3(.76,.86,.95),day);
        ice=mix(ice,vec3(.87,.53,.41),afterglow*.54);
        ice*=.74+.43*n.r+.18*(fine.b-.5)+.13*bank;
        ice+=vec3(.26,.105,.022)*spec;
        float ripple=0.;
        if(rain>0. && wet>0.){
          vec2 cell=p*1.64;
          vec4 seed=texture2D(field,(floor(cell)+.5)/128.);
          float age=fract(clock*(.72+.54*seed.a)+seed.b);
          float r=length(fract(cell)-.32-.36*seed.rg);
          float wave=r-.29*age;
          float aa=clamp(fwidth(r),.009,.065);
          ripple=(1.-smoothstep(.004,.009+aa,min(abs(wave),abs(wave+.07))))*(1.-age)*smoothstep(0.,.14,age)*rain;
        }
        float fresnel=1.-clamp(eye.y,0.,1.);
        vec3 water=mix(vec3(.012,.025,.052),vec3(.34,.54,.77),pool*(.13+.47*fresnel*fresnel+.25*day));
        water=mix(water,vec3(.86,.26,.12),afterglow*pool*(.12+.36*fresnel));
        water+=vec3(1.,.51,.16)*spec*(.25+pool)+vec3(.55,.79,1.)*(.11*rim+.94*ripple);
        float solid=cover*(.92-.30*traffic);
        float liquid=wet*(.23+.29*pool+.18*ripple)*(1.-solid);
        float alpha=solid+liquid;
        gl_FragColor=vec4((ice*solid+water*liquid)/max(.0001,alpha),alpha*vShape.z);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const mesh=new T.Mesh(geo,mat);mesh.renderOrder=-1;mesh.visible=false;
  mesh.name='Weather skin';scene.add(mesh);
  let lastMode,lastHour;
  return (t,mode,hour,snow,wet)=>{
    mesh.visible=snow>.001||wet>.001;
    if(!mesh.visible)return;
    uniforms.snow.value=snow;uniforms.wet.value=wet;
    uniforms.clock.value=t*1.46;
    if(lastMode===mode&&lastHour===hour)return;
    lastMode=mode;lastHour=hour;
    const altitude=Math.cos((hour-12)*Math.PI/12);
    uniforms.day.value=smooth(altitude,-.24,.36);
    uniforms.afterglow.value=(1-smooth(abs(altitude),.015,.43))*(hour<12?.53:1)*(mode==='clear'?1:mode==='storm'?.12:.46);
    uniforms.rain.value=mode==='storm'?1:mode==='rain'?.68:0;
  };
}
