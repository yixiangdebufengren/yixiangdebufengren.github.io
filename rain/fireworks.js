import * as T from './three.js';

// Absolute score: skipping a frame or seeking never queues another launch.
export function fireworks(scene,light){
  const end=22,score=[],age={value:0};
  const gold=[1,.55,.16],pearl=[1,.91,.69],rose=[1,.14,.32],jade=[.19,1,.81],iris=[.54,.39,1];
  function shell(beat,x,y,r,color,life=2.4,willow=false){
    const rise=.58+y*.17;
    score.push({beat,x,y,r,color,life,willow,rise,start:beat-rise});
  }
  function fan(time,width,color){
    for(let i=-3;i<=3;i++){
      const d=Math.abs(i);
      shell(time+.13*d,width*i,3.7-.38*d,1.08-.09*d,d%2?color:gold,1.65);
    }
  }
  fan(1.20,1.56,rose);
  shell(2.94,-2.55,4.1,2.1,jade);
  shell(3.39,2.55,4.3,2.2,rose);
  shell(4.48,0,5.45,3.05,pearl,3.1);
  for(let i=-2;i<=2;i++)shell(6.18+.38*i+ .76,i*2.24,3.98-.32*Math.abs(i),1.56,[iris,jade,rose,iris,jade][i+2]);
  shell(8.51,0,5.6,3.65,gold,4.25,true);
  shell(9.92,-3.65,4.8,2.4,rose,3.5,true);
  shell(10.24,3.65,4.8,2.4,iris,3.5,true);
  shell(11.78,0,4.6,2.68,jade,2.7);
  fan(13.32,1.94,iris);
  for(const side of [-1,1]){
    shell(14.46,side*2.78,5,2.28,side<0?rose:jade);
    shell(16.31,side*4.66,4.2,2.48,gold,3.55,true);
    shell(17.13,side*2.7,5.32,2.87,pearl,4,true);
  }
  shell(15.4,0,4.6,2.55,rose);
  shell(17.94,0,5.68,3.96,gold,4.06,true);
  shell(18.39,0,5.57,2.4,pearl,3.43,true);
  fan(19.22,1.78,pearl);

  const positions=[],origins=[],params=[],colors=[];
  let seed=2231;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const cue of score.sort((a,b)=>a.start-b.start)){
    const {beat,x,y,r,color,life,willow,rise}=cue;
    const z=-16-rand()*2,cx=.24+.072*(z-9.98)+x;
    cue.first=positions.length/3;
    function point(dx,dy,dz,tail,phase,duration,col){
      positions.push(dx,dy,dz); origins.push(cx,y,z,beat);
      params.push(tail,phase,duration,rise);colors.push(...col);
    }
    // Negative tail codes reserve a single comet and sparse water glints.
    for(let j=0;j<28;j++)point(x*(r<1.2?.88:.21),0,0,-1-j/28,rand(),life,gold);
    const count=Math.floor(34+31*r),samples=willow?15:r>1.5?10:6;
    for(let i=0;i<count;i++){
      const phase=rand(),a=i*2.399963+beat,h=1-2*(i+.5)/count;
      const ring=Math.sqrt(1-h*h),radius=r*(.87+rand()*.17)*(i%6===0?.58:1);
      const dx=radius*ring*Math.cos(a),dy=radius*h,dz=radius*ring*Math.sin(a);
      const col=i%6===0?pearl:i%7===0?gold:color;
      const duration=life*(.82+.18*rand());
      for(let j=0;j<samples;j++)point(dx,dy,dz,j/samples,phase,duration,col);
      if(i%2===0)point(dx,dy,dz,-3,phase,duration,col);
    }
    cue.last=positions.length/3;
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data,size] of [['position',positions,3],['origin',origins,4],['params',params,4],['hue',colors,3]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
  const sparks=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{age},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float age;
      attribute vec4 origin,params;
      attribute vec3 hue;
      varying vec4 tint;
      void main(){
        float t=age-origin.w,phase=params.y,life=params.z;
        gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;tint=vec4(0.);
        if(t>=life)return;
        vec3 p=origin.xyz,c=hue;
        float strength,size;
        if(params.x<0. && params.x>-2.){
          float tail=-1.-params.x,f=1.+(t-tail*.38)/params.w;
          if(f<0. || f>1.)return;
          p.x+=position.x*(f-1.)+.08*sin(6.28*f)+tail*.065*(phase-.5);
          p.y=mix(-.8,p.y,f*(1.57-.57*f));
          strength=(1.-tail)*(.69+phase*.31);size=9.-tail*5.;
          c=mix(vec3(1.),c,smoothstep(0.,.23,tail));
        }else{
          if(t<0.)return;
          bool reflection=params.x<0.;
          float tail=max(params.x,0.),willow=step(2.8,life);
          float u=t-tail*mix(.34,.93,willow)*min(1.,.34+t);
          if(u<0.)return;
          p+=position*(1.-exp(-u*mix(2.45,1.65,willow)));
          p.y-=u*u*(.265+.07*phase);
          if(p.y<-.8)return;
          p.x+=u*u*.038+tail*.044*sin(phase*78.+u*16.);
          float blink=.76+.24*cos(t*13.+phase*82.);
          strength=(1.-smoothstep(life*.56,life,t))*blink*(.23+.77*smoothstep(0.,.16,u));
          strength*=tail==0.?1.:.56*(1.-tail);
          size=(tail==0.?9.:6.-tail*2.5)*(.79+.39*phase);
          c=mix(c,vec3(1.,.44,.09),smoothstep(.22,.95,tail)*.82);
          c=mix(c,vec3(1.,.96,.83),.74*(1.-smoothstep(0.,.24,u)));
          if(reflection){
            // Intersect the reflected viewing ray with station's sea plane.
            float eye=max(.01,cameraPosition.y+.84);
            p=mix(cameraPosition,p,eye/(eye+p.y+.84));
            p.y=-.805;
            p.z+=1.1*sin(phase*67.+age*3.);
            p.x+=.17*cos(phase*119.+age*6.);
            strength*=.48;size=12.;
          }
        }
        vec4 mv=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(size*27./max(1.,-mv.z),1.5,15.);
        tint=vec4(c,strength*(1.-smoothstep(21.55,22.,age)));
      }`,
    fragmentShader:`varying vec4 tint;void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float a=max(0.,1.-dot(q,q));a*=a;
      gl_FragColor=vec4(tint.rgb,tint.a*(.18*a+.82*a*a*a*a));
    }`
  }));
  sparks.name='fireworks';sparks.frustumCulled=false;sparks.visible=false;scene.add(sparks);
  return seconds=>{
    age.value=seconds;
    let first=Infinity,last=0,glow=0;
    if(seconds>=0&&seconds<end)for(const cue of score){
      if(seconds<cue.start)break;
      const t=seconds-cue.beat;
      if(t>=cue.life)continue;
      first=Math.min(first,cue.first);last=cue.last;
      glow+=t<0?.11*(1+t/cue.rise):cue.r*(.4+1.08*Math.exp(-5*t))*(1-T.MathUtils.smoothstep(t,cue.life*.35,cue.life));
    }
    sparks.visible=last>0;
    geometry.setDrawRange(last?first:0,last?last-first:0);
    light.value=Math.min(3.6,glow);
  };
}
