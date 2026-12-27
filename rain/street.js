export function street({T,scene,box,rod,sign,glow,hit}) {
  const ink='#192436', steel='#647488', cream='#ebd9ae', red='#d33632', jade='#5ab8a1';
  const vec=(...p)=>new T.Vector3(...p), up=vec(0,1,0), pi=Math.PI;
  // Batch the small, stationary details by shape rather than by paint.
  const cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,8), leaf=new T.IcosahedronGeometry(1,0), batches=new Map();
  function part(g,x,y,z,w,h,d,c,rotation){
    const obj=new T.Object3D(); obj.position.set(x,y,z); obj.scale.set(w,h,d);
    if(rotation?.isQuaternion) obj.quaternion.copy(rotation);
    else if(rotation) obj.rotation.set(...rotation);
    obj.updateMatrix();
    if(!batches.has(g)) batches.set(g,[]);
    batches.get(g).push([obj.matrix,new T.Color(c)]);
  }
  // Preserve the full 18-sided profile and the main scene's shadow flags.
  const posts=new T.CylinderGeometry(1,1,1,18);
  const post=(x,y,z,r,h,c)=>part(posts,x,y,z,r,h,r,c);
  const rect=(...p)=>part(cube,...p);
  function bar(a,b,r,c=ink){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(tube,p.x,p.y,p.z,r,v.length(),r,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  // Both panels use the same metre grid and the same colour at every seam vertex.
  const smooth=T.MathUtils.smoothstep;
  function paintRoad(geometry){
    const pos=geometry.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=-pos.getY(i);
      const tone=.72+.19*Math.cos(z*.94)+.09*Math.sin(x*3+z);
      colors.push(tone,tone,tone,1-smooth(Math.hypot(x,z),17,50));
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  }
  const asphalt=new T.PlaneGeometry(104,104,104,104);
  paintRoad(asphalt);
  let initialized=false;
  function joinRoad(){
    initialized=true;
    const road=scene.children.find(o=>o.isReflector);
    if(!road)return;
    const indices=asphalt.index.array,outer=[];
    for(let row=0,i=0;row<104;row++)for(let col=0;col<104;col++,i+=6){
      if(row>=44 && row<60 && col>=44 && col<60)continue;
      for(let j=0;j<6;j++)outer.push(indices[i+j]);
    }
    asphalt.setIndex(outer);
    paintRoad(road.geometry);
    road.material.uniforms.asphaltTint={value:pavement.color};
    road.material.needsUpdate=true;
  }
  const pavement=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  const streetbed=new T.Mesh(asphalt,pavement);
  streetbed.rotation.x=-pi/2; streetbed.position.y=.005;streetbed.renderOrder=-2;scene.add(streetbed);
  // Let the existing PCF light reach the mirror without touching Reflector.
  const shade=new T.Mesh(new T.PlaneGeometry(52,52),new T.ShadowMaterial({color:0x111932,depthWrite:false}));
  shade.name='Street shadows';shade.rotation.x=-pi/2;shade.position.y=.028;
  shade.receiveShadow=true;shade.renderOrder=0;scene.add(shade);
  // Keep the two boardwalks clear, including the west vestibule at (-11,5.3).
  // Group by lot within two instanced draws so an orbit can cut away whole
  // foreground buildings without leaving lighted windows hanging in mid-air.
  const parcels=[],walls=[],panes=[];
  let seed=331;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const lots=[[-24,-15,7,9,5],[-15,-21,8,12,6],[-7,-23,6,8,6],[1,-21,7,11,5],[10,-24,9,14,7],[19,-21,6,9,5],[-22,-6,7,10,6],[-23,3,7,7,9],[-14,.2,4,4.6,5],[-13,-6,5,6,6],[-9,-13,5,4,4],[-2,-14,7,5,5],[6,-13,6,3.6,4],[15,-14,7,6,6],
    [14,-5,6,5.6,6],[22,-8,7,8,6],[29,1,6,7,8],[18,14,8,6,6],[10,19,5,5,5],[-8,18,7,4.6,5],[-17,14,6,6,7],[-25,17,6,8,6],[-2,26,8,8,6]];
  // Staggered outer ridges of flats, with a lower saddle facing the sea.
  for(let i=0;i<28;i++){
    const a=(i+random()*.22)*pi/14,r=36+random()*6;
    const h=6+random()*6+9*Math.max(0,Math.sin(3*a+.3))**2;
    lots.push([r*Math.cos(a),r*Math.sin(a),4+random()*2,h,4+random()*1.5]);
  }
  for(const [x,z,w,h,d] of lots){
    const radius=Math.hypot(x,z),far=radius>32,near=radius<20;
    const blue=new T.Color(far?'#526989':near?'#344964':'#435878').multiplyScalar(.76+random()*.48);
    const start=[walls.length,panes.length];
    walls.push([x,h/2,z,w,h,d,blue],[x,h,z,w+.24,.13,d+.24,ink]);
    // Plinth and coping track the same cutaway as each building.
    if(!far){
      walls.push([x,.063,z,w+1.52,.126,d+1.52,near?'#566478':'#495770'],
                 [x,.24,z,w+.14,.25,d+.14,ink]);
      for(const k of [-1,1]){
        walls.push([x,.11,z+k*(d*.5+.72),w+1.52,.09,.09,steel],
                   [x+k*(w*.5+.72),.11,z,.09,.09,d+1.37,steel]);
      }
    }
    const roof=.45+random()*.94;
    walls.push([x-w*.14,h+roof/2,z,w*.36,roof,d*.53,blue]);
    if(h>13){
      walls.push([x,h+roof+.82,z,.07,1.7,.07,ink],[x,h+roof+1.31,z,1.14,.045,.046,steel]);
      panes.push([x,h+roof+1.72,z,.14,.14,.14,'#ee6451']);
    }
    // Local horizontal axis follows each inward-facing elevation.
    for(const side of [false,true]){
      const s=Math.sign(side?-x:-z)||1,len=side?d:w;
      const face=(list,u,y,v,b,k,l,c)=>list.push(side?[x+s*(w/2+v),y,z+u,l,k,b,c]:[x+u,y,z+s*(d/2+v),b,k,l,c]);
      const cols=Math.max(2,Math.floor(len/1.6)),rows=Math.max(1,Math.max(1,Math.round(h/2.95)));
      for(let j=0;j<rows;j++){
        const y=h-(j+.48)*h/rows;
        if(near&&j<rows-1)face(walls,0,y-.61,.22,len*.87,.11,.48,steel);
        for(let i=0;i<cols;i++){
          const u=((i+.5)/cols-.5)*len;
          if(near)face(walls,u,y,.025,1.22,1,.075,ink);
          if(random()>(far?.23:.41))continue;
          const color=new T.Color(random()<.28?'#a6c5d9':'#ffcc89').multiplyScalar((far?.24:.42)+random()*.32);
          face(panes,u,y,.072,1.04,.75,.036,color);
          if(near)face(walls,u+.12,y,.104,.052,.8,.04,ink);
        }
      }
      if(near && side===(Math.abs(x)>Math.abs(z))){
        face(walls,0,1.05,.12,1.23,2.1,.09,ink);
        face(walls,0,2.27,.36,2.23,.14,.81,random()<.5?'#704042':'#356463');
        face(panes,0,2.17,.58,1.48,.065,.07,'#fdb976');
        face(walls,len*.42,h*.5,.09,.1,h,.12,steel);
      }
    }
    parcels.push({x,z,hw:w/2+.12,hd:d/2+.12,top:h+roof+(h>13?1.79:0),start,end:[walls.length,panes.length],scale:1});
  }
  const amber=new T.MeshBasicMaterial();
  const city=[walls,panes].map((list,k)=>{
    const mesh=new T.InstancedMesh(cube,k?amber:new T.MeshStandardMaterial({roughness:.85}),list.length);
    const matrix=new T.Matrix4();
    list.forEach(([x,y,z,w,h,d,c],i)=>{
      mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(c));
    });
    mesh.computeBoundingSphere();mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);return mesh;
  });
  // The reflected eye must reuse the main pass, even though it lacks shopOrbit.
  const prior=scene.onBeforeRender;
  let orbit=false,px,py,pz;
  const dirty=[false,false];
  scene.onBeforeRender=function(renderer,world,camera){
    prior?.apply(this,arguments);
    const {x,y,z}=camera.position;
    const active=!!camera.userData.shopOrbit;
    if(y<0 || (orbit===active && (!active || (x===px && y===py && z===pz))))return;
    orbit=active;px=x;py=y;pz=z;
    dirty.fill(false);
    const dist=Math.hypot(x,z),ux=x/(dist||1),uz=z/(dist||1);
    const ax=Math.abs(ux),az=Math.abs(uz);
    for(const lot of parcels){
      // Signed depth is measured from the shop, not from the camera. Fade
      // inside both endpoints so neither half-plane can inherit a partial cut.
      const along=ux*lot.x+uz*lot.z,remaining=dist-along;
      let scale=1;
      if(camera.userData.shopOrbit && along>0 && remaining>0){
        const depth=ax*lot.hw+az*lot.hd,span=az*lot.hw+ax*lot.hd;
        const near=Math.max(0,along-depth),t=near/dist;
        // Project the footprint against the narrowing sightline to the shop.
        const overlap=span+5.5*(1-t)-Math.abs(ux*lot.z-uz*lot.x);
        const rise=lot.top-(1.45+(y-1.45)*t);
        scale-=smooth(along,0,2)*smooth(remaining,0,2)*smooth(overlap,0,1.8)*smooth(rise,0,1.5);
      }
      if(scale===lot.scale)continue;
      lot.scale=scale;
      for(let k=0;k<2;k++){
        const attr=city[k].instanceMatrix,list=k?panes:walls;
        for(let i=lot.start[k];i<lot.end[k];i++){
          attr.array[16*i+5]=list[i][4]*Math.max(scale,.001);
          attr.array[16*i+13]=scale<.002?-200:list[i][1]*scale;
        }
        // Retain pending writes if culled. Reuse each lot's range until uploaded.
        if(lot.start[k]===lot.end[k])continue;
        const range=lot.ranges[k];
        if(!attr.updateRanges.includes(range))attr.updateRanges.push(range);
        dirty[k]=true;
      }
    }
    for(let k=0;k<2;k++)if(dirty[k])city[k].instanceMatrix.needsUpdate=true;
  };
  for(const lot of parcels)lot.ranges=lot.start.map((i,k)=>({start:i*16,count:(lot.end[k]-i)*16}));
  // Paving joints and a narrow rain gutter.
  box(-.3,.069,-1.9,11.8,.138,9,'#333944');
  for(let i=0;i<10;i++) for(let j=0;j<8;j++){
    if(i>1&&i<9&&j>1&&j<6) continue;
    rect(-5.61+i*1.18,.142,-5.8375+j*1.125,1.164,.016,1.11,['#586071','#525c6b','#525866'][(i*7+j*5)%3]);
  }
  for(let i=0;i<14;i++) rect(-6.2+(i+.5)*11.8/14,.081,2.52,.83,.162,.16,'#87909b');
  for(let i=0;i<10;i++) rect(5.52,.081,-5.96+i*.884,.16,.162,.87,'#828995');
  for(const x of [-4.3,2.6]){
    rect(x,.006,2.77,.82,.012,.29,ink);
    for(let i=-5;i<=5;i++) rect(x+i*.07,.015,2.77,.021,.01,.27,steel);
  }
  const paint='#a4b3be';
  for(let i=0;i<6;i++) box(4.31,.006,3.35+i*.79,2.17,.012,.41,paint,.09,.74);
  for(const [x,z,w,d] of [[-2.76,3,10.48,.077],[5.98,-2.48,.077,11.04],[2.56,4.18,.15,2.42],[-6.94,5.55,1.8,.083],[-3.35,5.55,1.8,.083],[.24,5.55,1.8,.083]]) rect(x,.006,z,w,.012,d,paint);
  post(-1.82,.008,3.95,.4,.016,steel); post(-1.82,.018,3.95,.367,.009,ink);
  for(let i=-3;i<=3;i++) rect(-1.82,.025,3.95+i*.086,.52-Math.abs(i)*.05,.006,.023,steel);
  // Utility poles around the two far edges, leaving the shop silhouette clear.
  const poles=[[-5.83,2.11],[-5.83,-5.91],[5.17,-5.91]];
  for(const [x,z] of poles){
    post(x,3.18,z,.089,6.06,'#495560'); post(x,.7,z,.112,1.1,ink);
    for(let i=0;i<3;i++) part(tube,x,.57+i*.25,z,.115,.11,.115,'#ecad48');
    for(const y of [4.02,4.3,5.2,5.84]) part(tube,x,y,z,.112,.073,.112,ink);
    rect(x,5.84,z,1.29,.076,.083,ink);
    for(const dx of [-.52,-.27,.28,.53]) part(tube,x+dx,5.98,z,.053,.205,.053,'#a9bac3');
    rect(x+.16,4.66,z,.29,.61,.36,steel); rect(x+.16,4.96,z,.34,.06,.4,ink);
  }
  for(let i=0;i<2;i++){
    const [x,z]=poles[i],[u,v]=poles[i+1];
    for(const [dx,y,sag,r] of [[-.52,6.04,.49,.016],[.28,6.04,.67,.014],[.53,6.04,.56,.014],[0,5.21,.83,.026]]){
      let prev=[x+dx,y,z];
      for(let n=1;n<=18;n++){
        const f=n/18, next=[x+dx+(u-x)*f,y-4*sag*f*(1-f),z+(v-z)*f];
        bar(prev,next,r,'#0c1220'); prev=next;
      }
    }
  }
  bar([-5.83,4.25,2.11],[-5.83,4.25,3.47],.05);
  bar([-5.83,3.7,2.11],[-5.83,4.25,2.92],.031);
  rect(-5.83,4.21,3.51,.43,.15,.82,ink);
  box(-5.83,4.105,3.51,.36,.075,.74,'#ffe2a0',2.4);
  glow(-5.83,4,3.53,2.25,'#ffbc64',.52);
  // The main lighting rig supplies this bulb after street construction.
  let lamp;
  // Illuminated drink machine, with two rows of cans and a return slot.
  const X=-5.1;
  hit(box(X,1.18,1.18,1.14,2,.78,'#315e7b'),'drink:9');
  rect(X,.2,1.18,1.01,.1,.67,ink);
  hit(box(X,1.64,1.585,1.02,.86,.055,'#b7ebff',1.12),'drink:9');
  for(let j=0;j<2;j++){
    const y=1.35+j*.39;
    rect(X,y,1.64,.99,.067,.1,steel);
    for(let i=0;i<6;i++){
      const x=X-.4+i*.16;
      part(tube,x,y+.147,1.657,.055,.212,.055,[red,jade,'#ffa932','#658bea','#f4d998','#eb6485'][(i+2*j)%6]);
      part(tube,x,y+.17,1.657,.056,.05,.056,cream);
      rect(x,y-.058,1.652,.078,.033,.04,ink);
    }
  }
  hit(sign('潮 汐 · 海 盐 汽 水',X,.94,1.593,.94,.245,'#174165','#b4faff'),'drink:9');
  rect(X,.51,1.588,.72,.226,.06,ink); rect(X,.59,1.624,.66,.038,.03,steel);
  glow(X,1.69,1.79,2.1,'#64e6ff',.27);
  // Postbox on a cast iron foot.
  post(4.93,.54,1.83,.092,.78,ink);post(4.93,.195,1.83,.23,.09,steel);
  hit(box(4.93,1.23,1.83,.64,.82,.49,red,.18),'about');
  rect(4.93,1.65,1.83,.69,.068,.55,'#f44934');
  rect(4.93,1.46,2.084,.49,.085,.035,ink);
  hit(sign('〒',4.93,1.18,2.089,.38,.35,'#cd332b','#fff1df'),'about');
  // Step-through bicycle, facing right.
  const tire=new T.TorusGeometry(.331,.031,6,32), rim=new T.TorusGeometry(.287,.012,5,32);
  const P=(x,y,z=0)=>[2.71+x,.515+y,1.88+z];
  for(const x of [-.57,.57]){
    part(tire,...P(x,0),1,1,1,'#101525');part(rim,...P(x,0),1,1,1,'#adbfc9');
    for(let i=0;i<6;i++){
      const a=pi*i/6,u=.285*Math.cos(a),v=.285*Math.sin(a);
      bar(P(x-u,-v),P(x+u,v),.0055,steel);
    }
  }
  for(const [a,b] of [[[-.57,0],[-.12,-.04]],[[-.57,0],[-.21,.43]],[[-.12,-.04],[-.24,.59]],[[-.12,-.04],[.39,.38]],[[-.18,.2],[.39,.38]],[[.57,0],[.31,.6]]]) bar(P(...a),P(...b),.026,cream);
  bar(P(.31,.6),P(.27,.74),.021,steel);bar(P(.27,.74,-.23),P(.27,.74,.23),.025);
  rect(...P(-.24,.62),.27,.075,.18,'#763d27');rect(...P(.58,.535),.32,.22,.34,steel);
  rect(...P(.58,.645),.34,.035,.36,ink);rect(...P(-.58,.41),.48,.03,.19,steel);
  box(...P(-.825,.405),.053,.07,.13,'#fc412c',.8);
  bar(P(-.12,-.04),P(-.23,-.365,.16),.014);
  // A rear-rack bungee, pedals and a dynamo headlight under the basket.
  for(const side of [-1,1]){
    bar(P(-.57,0,side*.05),P(-.73,.4,side*.08),.011,steel);
    bar(P(-.63,.43,side*.09),P(-.55,.43,-side*.09),.009,red);
    bar(P(-.12,-.04,side*.067),P(-.12+.12*side,-.04-.09*side,side*.067),.015,steel);
    rect(...P(-.12+.12*side,-.04-.09*side,side*.118),.082,.026,.094,ink);
  }
  bar(P(.42,.32),P(.68,.33),.018,steel);
  rect(...P(.69,.33),.076,.079,.088,cream);
  // Glazed pots and low clusters of foliage.
  for(const [x,z,s] of [[-3.89,1.51,.86],[-3.33,1.44,.57],[4.09,1.49,.78],[5.02,-3.96,1.16],[5.02,-3.18,.83],[-5.45,-2,1.4]]){
    part(tube,x,.15+.2*s,z,.267*s,.4*s,.267*s,'#974d3e');
    part(tube,x,.15+.38*s,z,.3*s,.08*s,.3*s,'#cf8263');
    for(let j=0;j<11;j++){
      const a=j*2.4,h=.62+j*.029;
      part(leaf,x+.16*s*Math.cos(a),.15+h*s,z+.16*s*Math.sin(a),.108*s,.32*s,.108*s,['#276454','#53975b','#86ae63','#26736b'][j%4],[0,-a,-1+j*.093]);
    }
  }
  const mat=new T.MeshStandardMaterial({roughness:.58,metalness:.16});
  for(const [geometry,items] of batches){
    const mesh=new T.InstancedMesh(geometry,geometry===posts?new T.MeshStandardMaterial():mat,items.length);
    mesh.receiveShadow=true;
    if(geometry===posts||geometry===cube||geometry===leaf)mesh.castShadow=true;
    mesh.matrixAutoUpdate=false;
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    scene.add(mesh);
  }
  // Soft spill on the wet roadway, without additional dynamic lights.
  const spill=new T.PlaneGeometry(18,8,72,32),rgba=[],beam=[];
  for(let i=0;i<spill.attributes.position.count;i++){
    const x=spill.attributes.position.getX(i),z=4-spill.attributes.position.getY(i);
    const warm=Math.exp(-((x+5.83)**2/3.1+(z-3.51)**2/2.4));
    const door=Math.exp(-(x*x/6+(z-2.35)**2/3.3));
    const cross=Math.max(0,z-1);
    beam.push(Math.max(0,1-Math.abs(x)/(.98+.37*cross))**.6*Math.exp(-cross*.56));
    const cool=Math.exp(-((x-4.8)**2/2+(z-2.9)**2/3));
    rgba.push(warm+.52*door+.12*cool,.49*warm+.32*door+.29*cool,.17*warm+.16*door+.47*cool,1);
  }
  spill.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  const pool=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending});
  // Modulate the existing wash in the vertex stage, without another light.
  const gap={value:0};
  spill.setAttribute('doorBeam',new T.Float32BufferAttribute(beam,1));
  pool.onBeforeCompile=shader=>{
    shader.uniforms.gap=gap;
    shader.vertexShader='attribute float doorBeam; uniform float gap;\n'+shader.vertexShader.replace(
      '#include <color_vertex>','#include <color_vertex>\n vColor.rgb+=vec3(1.4,.68,.19)*doorBeam*gap;');
  };
  const wash=new T.Mesh(spill,pool);wash.rotation.x=-pi/2;wash.position.set(0,.011,4);wash.renderOrder=-1.5;scene.add(wash);
  const dusk=new T.Color('#263955'),day=new T.Color('#708398');
  const tick=(t,mode,hour)=>{
    if(!initialized)joinRoad();
    const sun=smooth(Math.cos(((hour??20)-12)*pi/12),-.25,.33);
    const night=1-sun*(mode==='storm'||mode==='blizzard'?.58:mode==='rain'||mode==='fog'?.77:1);
    shade.material.opacity=.06+.38*(1-night)**2;
    pavement.color.copy(dusk).lerp(day,1-night);
    amber.color.setScalar(.09+.78*night);
    gap.value=scene.userData.doorGap||0;
    pool.opacity=.035+night*(mode==='rain'||mode==='storm'?.31:.22);
    lamp ??= scene.children.find(o=>o.isPointLight && Math.abs(o.position.x+5.8)<.1 && Math.abs(o.position.z-3.5)<.1);
    if(lamp)lamp.intensity=(.08+.92*night)*(22+.075*Math.sin(t*2.6)+.04*Math.sin(t*13.2));
  };
  return tick;
}
