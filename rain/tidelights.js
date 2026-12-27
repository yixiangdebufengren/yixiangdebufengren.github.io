// The island packet runs between the fishing grounds and the far village.
export function tideLights(T,scene){
  const {sin,cos,abs,PI}=Math, level=-.84;
  const uniforms={sunlit:{value:0},tm:{value:0},strength:{value:1},rain:{value:0},
    haze:{value:scene.fog?.color||new T.Color(0x466e95)},density:{value:.022}};
  function add(name,g,m,parent=scene){
    const o=new T.Mesh(g,m);o.name=name;parent.add(o);return o;
  }
  function shader(vertexShader,fragmentShader,transparent=false){
    const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent,
      depthWrite:!transparent,side:T.DoubleSide,blending:transparent?T.AdditiveBlending:T.NormalBlending});
    mat.forceSinglePass=true;return mat;
  }
  const output=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
  const xyz=[],light=[],dark=[],c=new T.Color();
  function face(col,...points){
    const [paint,lit]=Array.isArray(col)?col:[col,null];
    for(const k of points.length===3?[0,1,2]:[0,1,2,0,2,3]){
      xyz.push(...points[k]);c.setHex(paint);light.push(c.r,c.g,c.b);
      if(lit!==null)c.setHex(lit);else c.multiply(new T.Color(.13,.21,.32));
      dark.push(c.r,c.g,c.b);
    }
  }
  // Stations along the keel: longitudinal position, half beam, sheer.
  function deck(sections,y,h,paint,top){
    const edge=(i,s,b)=>{const [x,w,r=0]=sections[i];return [x,s?h+y+r:y,b*w*(s?1:.94)]};
    for(let i=1;i<sections.length;i++){
      for(const b of [-1,1])face(paint,edge(i-1,0,b),edge(i,0,b),edge(i,1,b),edge(i-1,1,b));
      face(top,edge(i-1,1,-1),edge(i,1,-1),edge(i,1,1),edge(i-1,1,1));
    }
    for(const i of [0,sections.length-1])face(paint,edge(i,0,-1),edge(i,0,1),edge(i,1,1),edge(i,1,-1));
  }
  const ivory=0xf1edd8,navy=0x12394a,glass=[0x204958,0x4a5353],red=0xcd4834;
  const box=(x,y,w,h,d,col,roof=col)=>deck([[x-w/2,d/2],[x+w/2,d/2]],y,h,col,roof);
  const hull=[[-2.14,.41],[-1.86,.55],[1.13,.55],[1.69,.4,.025],[2.24,.12,.1],[2.44,.012,.15]];
  deck(hull,-.17,.48,navy,0x477785);
  deck(hull.map(([x,w,r])=>[x,w*1.07,r]),.225,.053,0x39b9ae,ivory);
  deck(hull.map(([x,w,r])=>[x,w*1.09,r]),.288,.076,ivory,0xc2ba99);
  box(-.22,.364,3.31,.383,.94,ivory);
  box(-.23,.74,3.57,.061,1.09,navy,ivory);
  box(.2,.8,2.16,.295,.82,ivory);
  box(.94,.81,.83,.34,.958,ivory);
  box(.94,1.15,1.01,.058,1.074,navy,ivory);
  box(-.89,1.089,1.35,.045,.92,ivory);
  box(-1.17,.804,.036,.297,.06,navy);
  box(-1.38,1.13,.36,.235,.41,red);
  box(-1.38,1.36,.37,.084,.42,navy);
  box(.61,1.2,.042,.517,.04,navy);
  box(.61,1.49,.352,.028,.04,ivory);
  box(.61,1.7,.071,.071,.074,[ivory,0xfff2cc]);
  box(1.36,.942,.016,.141,.839,[0x164253,0x9ceaf3]);
  const pane=(x,y,z,w,h,col)=>face(col,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
  for(const s of [-1,1]){
    pane(-1.83,.443,s*.472,3.22,.239,navy);
    for(let i=0;i<12;i++)pane(-1.8+i*.267,.466,s*.476,.211,.184,
      i===2||i===8?glass:[i%3?0x326479:0x3f7883,[0xffcc76,0xffe6a7,0xe69756,0xffbd58,0xffda84][i%5]]);
    for(let i=0;i<5;i++)pane(-.78+i*.231,.864,s*.415,.175,.159,i===3?glass:[0x306573,0xffdea1]);
    for(let i=0;i<3;i++)pane(.57+i*.259,.941,s*.483,.223,.156,[0x154056,0xabe3dd]);
    for(let i=0;i<6;i++)pane(1.41+i*.128,.368+i*.01,s*(.485-i*.057),.017,.151,ivory);
    face(ivory,[1.41,.51,s*.49],[2.07,.57,s*.2],[2.07,.59,s*.2],[1.41,.53,s*.49]);
    pane(-1.535,1.249,s*.208,.31,.052,ivory);
    pane(1.19,1.135,s*.54,.106,.075,s>0?[0x19b995,0x51ffce]:[red,0xff4939]);
  }
  function geometry(p){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g}
  const body=geometry(xyz);
  body.setAttribute('paint',new T.Float32BufferAttribute(light,3));body.setAttribute('lit',new T.Float32BufferAttribute(dark,3));
  const ferry=add('ferry',body,shader(`attribute vec3 paint,lit;uniform float sunlit,density,strength;uniform vec3 haze;varying vec3 tint;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=length(p.xyz)*density;
      tint=mix(haze,mix(lit,paint,sunlit),strength*exp(-d*d));gl_Position=projectionMatrix*p;}`,
    `varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);`+output));
  // Small camera-facing soft lenses, batched rather than dynamic point lights.
  const lens=[],offset=[],rgb=[];
  for(const [x,y,z,r,col] of [[.61,1.73,0,.35,0xffeac2],[1.23,1.17,.55,.232,0x36ffcf],[1.23,1.17,-.55,.232,0xff4635],[-1.57,.55,.49,.42,0xffaf45],[.98,.55,.49,.45,0xffb755]]){
    c.setHex(col);for(const i of [0,1,2,0,2,3]){lens.push(x,y,z);offset.push(i===0||i===3?-r:r,i<2?-r:r,r);rgb.push(c.r,c.g,c.b)}
  }
  const halos=geometry(lens);halos.setAttribute('corner',new T.Float32BufferAttribute(offset,3));halos.setAttribute('tint',new T.Float32BufferAttribute(rgb,3));
  const glow=add('packet-lanterns',halos,shader(`attribute vec3 corner,tint;varying vec2 st;varying vec3 hue;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=corner.xy;p.z+=.035;st=corner.xy/corner.z;hue=tint;gl_Position=projectionMatrix*p;}`,
    `varying vec2 st;varying vec3 hue;uniform float strength,sunlit,rain;void main(){float a=max(0.,1.-length(st));gl_FragColor=vec4(hue,strength*a*a*a*.67*(1.-sunlit)*(1.-.74*rain));`+output,true),ferry);
  // A local patch, not a second ocean. Project the light streaks towards the eye
  // and break them up on the same advancing crests as the station sea shader.
  const patch=new T.PlaneGeometry(17,16).rotateX(-PI/2).translate(-1,0,4);
  const wash=add('packet-wash',patch,shader(`varying vec2 localP,worldP,eye;
    void main(){vec4 p=modelMatrix*vec4(position,1.);localP=position.xz;worldP=p.xz;eye=cameraPosition.xz-modelMatrix[3].xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    `varying vec2 localP,worldP,eye;uniform float tm,sunlit,strength,rain;
    void main(){vec2 p=worldP;float t=tm*(1.+.36*rain);
      float swell=sin(p.y*9.+t*1.6+sin(p.x*2.+t));
      float a=swell+sin(p.y*19.-t*2.2+p.x*1.3)+sin(p.x*4.+p.y*31.+t*3.)*.63;
      float x=localP.x,z=localP.y,trail=2.32-x;
      float v=abs(z+.053*a),edge=min(.55,.53*trail)+max(0.,trail-3.)*.214;
      float foam=(1.-smoothstep(.015,.184,abs(v-edge)))*smoothstep(0.,.48,trail)*(1.-smoothstep(3.,10.,trail));
      foam+=.58*(1.-smoothstep(.1,.76,v))*smoothstep(4.,4.6,trail)*(1.-smoothstep(4.8,9.,trail));
      vec3 color=mix(vec3(.23,.64,.79),vec3(.72,.95,1.),sunlit)*foam*(.24+.42*smoothstep(-1.,2.,a));
      if(z>0. && eye.y>0.){
        float k=z/max(.01,eye.y),u=(x-eye.x*k)/max(.15,1.-k)+.105*swell+.055*a;
        float gold=(1.-smoothstep(1.34,1.83,abs(u+.22)))*(.37+.63*abs(cos(5.88*u)));
        float mint=1.-smoothstep(.0,.31,abs(u-1.23));
        color+=(vec3(1.,.44,.1)*gold+vec3(.1,.85,.69)*mint)*(.066+.8*smoothstep(.29,2.31,a))*(1.-sunlit)*smoothstep(.22,.61,z)*(1.-smoothstep(.03,.46,k))*(1.-smoothstep(5.,11.,z));
      }
      gl_FragColor=vec4(color,strength*(1.-.82*rain)*(1.-smoothstep(6.,7.44,abs(x+1.))));`+output,true));
  // A pair of low, banking terns skimming the inner bay below the high flock.
  const wings=new T.BufferAttribute(new Float32Array(2*2*9*3),3).setUsage(T.DynamicDrawUsage);
  const birds=add('terns',new T.BufferGeometry().setAttribute('position',wings),new T.MeshBasicMaterial({color:0xfffae5,side:T.DoubleSide}));
  birds.frustumCulled=false;
  return (t,day,wet,hour)=>{
    const x=((t*.55+18)%54+54)%54-27,z=-16.16+.24*sin(t*.065);
    const fade=T.MathUtils.smoothstep(27-abs(x),0,6),chop=.018+.021*wet;
    ferry.position.set(x,level+chop*sin(t*1.43),z);ferry.rotation.set(chop*cos(t*1.37),-.028*cos(t*.065),chop*.56*sin(t*1.24));
    wash.position.set(x,level+.009,z);
    uniforms.tm.value=t;uniforms.sunlit.value=day;uniforms.rain.value=wet;uniforms.strength.value=fade;
    uniforms.density.value=scene.fog?.density??.022;glow.visible=day<.88;
    birds.visible=day>.22&&wet<.63;
    if(!birds.visible)return;
    let j=0;
    for(let i=0;i<2;i++){
      const q=.19*t+i*.17,bx=-3.5+5.4*sin(q),bz=-10.9+1.64*cos(q)+i*.38;
      const by=.41+.59*sin(2*q+i*.41)+.13*cos(5*q),yaw=Math.atan2(-1.64*sin(q),5.4*cos(q)),dx=cos(yaw),dz=sin(yaw);
      const flap=.19+.48*sin(t*9+i*4)*Math.max(0,cos(1.24*t+i*2));
      const point=(a,b,h)=>wings.setXYZ(j++,bx+dx*a-dz*b,by+h,bz+dz*a+dx*b);
      for(const s of [-1,1]){
        const r=flap+s*.42*sin(q),b=.19*s*cos(r),h=.19*sin(r);
        point(.16,0,0);point(-.18,.054*s,.022);point(-.047,0,-.04);
        point(.071,0,0);point(.054,b,h);point(-.089,0,0);
        point(-.089,0,0);point(.054,b,h);point(-.125,b*1.94,h*1.8-.042);
      }
    }
    wings.needsUpdate=true;
  };
}
