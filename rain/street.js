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
  const rect=(...p)=>part(cube,...p);
  function bar(a,b,r,c=ink){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(tube,p.x,p.y,p.z,r,v.length(),r,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  // Feather asphalt over the reflector before its square boundary, then into mist.
  const asphalt=new T.PlaneGeometry(104,104,104,104), colors=[];
  const smooth=T.MathUtils.smoothstep;
  for(let i=0;i<asphalt.attributes.position.count;i++){
    const x=asphalt.attributes.position.getX(i),z=-asphalt.attributes.position.getY(i);
    const r=Math.hypot(x,z),edge=smooth(r+.28*Math.sin(x+z),5.2,7.65);
    const tone=.72+.19*Math.cos(z*.94)+.09*Math.sin(x*3+z);
    colors.push(tone,tone,tone,edge*(1-smooth(r,17,50)));
  }
  asphalt.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  const pavement=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  const streetbed=new T.Mesh(asphalt,pavement);
  streetbed.rotation.x=-pi/2; streetbed.position.y=.007;streetbed.renderOrder=-2;scene.add(streetbed);
  // Receding blocks on the back and left only; the east passage stays open.
  const panes=[];
  for(const [x,z,w,h,d] of [[-24,-15,7,9,5],[-15,-21,8,12,6],[-7,-23,6,8,6],[1,-21,7,11,5],[10,-24,9,14,7],[19,-21,6,9,5],[-22,-6,7,10,6],[-23,3,7,7,9],[-14,1,4,4.6,6],[-13,-6,5,6,6],[-9,-13,5,4,4],[-2,-14,7,5,5],[6,-13,6,3.6,4],[15,-14,7,6,6]]){
    const far=Math.hypot(x,z)>19,blue=far?'#435878':'#263951';
    rect(x,h/2,z,w,h,d,blue);rect(x-w*.14,h+.32,z,w*.36,.65,d*.53,blue);
    for(let i=0;i<(far?4:2);i++){
      const y=h-1-(i%3)*1.18,offset=(i%4-1.5)*.19;
      panes.push([x+w*offset,y,z+d/2+.018,.74,.39,.035]);
      if(i===1&&x<0) panes.push([x+w/2+.018,y,z+d*.22,.035,.4,.68]);
    }
  }
  const amber=new T.MeshBasicMaterial(),windows=new T.InstancedMesh(cube,amber,panes.length);
  panes.forEach(([x,y,z,w,h,d],i)=>{
    windows.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    windows.setColorAt(i,new T.Color(i%5===0?'#a6c5d9':'#ffcc89').multiplyScalar(.42+.17*(i%4)));
  });scene.add(windows);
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
  rod(-1.82,.008,3.95,.4,.016,steel); rod(-1.82,.018,3.95,.367,.009,ink);
  for(let i=-3;i<=3;i++) rect(-1.82,.025,3.95+i*.086,.52-Math.abs(i)*.05,.006,.023,steel);
  // Utility poles around the two far edges, leaving the shop silhouette clear.
  const poles=[[-5.83,2.11],[-5.83,-5.91],[5.17,-5.91]];
  for(const [x,z] of poles){
    rod(x,3.18,z,.089,6.06,'#495560'); rod(x,.7,z,.112,1.1,ink);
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
  const lamp=new T.PointLight('#ffb96c',5,6); lamp.position.set(-5.83,3.79,3.51);scene.add(lamp);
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
  hit(sign('夜 の ソーダ',X,.94,1.593,.94,.245,'#174165','#b4faff'),'drink:9');
  rect(X,.51,1.588,.72,.226,.06,ink); rect(X,.59,1.624,.66,.038,.03,steel);
  glow(X,1.69,1.79,2.1,'#64e6ff',.27);
  // Postbox on a cast iron foot.
  rod(4.93,.54,1.83,.092,.78,ink);rod(4.93,.195,1.83,.23,.09,steel);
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
    const mesh=new T.InstancedMesh(geometry,mat,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    scene.add(mesh);
  }
  // Soft spill on the wet roadway, without additional dynamic lights.
  const spill=new T.PlaneGeometry(18,8,72,32),rgba=[];
  for(let i=0;i<spill.attributes.position.count;i++){
    const x=spill.attributes.position.getX(i),z=4-spill.attributes.position.getY(i);
    const warm=Math.exp(-((x+5.83)**2/3.1+(z-3.51)**2/2.4));
    const door=Math.exp(-(x*x/6+(z-2.35)**2/3.3));
    const cool=Math.exp(-((x-4.8)**2/2+(z-2.9)**2/3));
    rgba.push(warm+.52*door+.12*cool,.49*warm+.32*door+.29*cool,.17*warm+.16*door+.47*cool,1);
  }
  spill.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  const pool=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending});
  const wash=new T.Mesh(spill,pool);wash.rotation.x=-pi/2;wash.position.set(0,.011,4);wash.renderOrder=-1;scene.add(wash);
  const dusk=new T.Color('#263955'),day=new T.Color('#708398');
  return (t,mode,hour)=>{
    const sun=smooth(Math.cos(((hour??20)-12)*pi/12),-.25,.33);
    const night=1-sun*(mode==='storm'||mode==='blizzard'?.58:mode==='rain'||mode==='fog'?.77:1);
    pavement.color.copy(dusk).lerp(day,1-night);
    amber.color.setScalar(.09+.78*night);
    pool.opacity=.035+night*(mode==='rain'||mode==='storm'?.31:.22);
    lamp.intensity=(.12+.88*night)*(5+.075*Math.sin(t*2.6)+.04*Math.sin(t*13.2));
  };
}
