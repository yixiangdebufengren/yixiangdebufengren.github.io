// 汐見坂 — local u runs uphill away from the central sightline, v inland.
// Bake planar details into the same opaque buffers as the hillside.
export function tideVillage(T,scene){
  const body=[],lamps=[],tint=new T.Color(),stone=new T.IcosahedronGeometry(1).attributes.position;
  const ink=0x302b30,beam=0x643f32,slate=0x374f60,cap=0x6a8186,rail=0x39494a;
  let seed=5707,side,origin,shore;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function face(c,a,b,d,e,lit=false){
    const out=lit?lamps:body;tint.set(c);
    for(const [x,y,z,k=1] of e?[a,b,d,a,d,e]:[a,b,d])
      out.push(side*(origin?origin+z:x),y+(origin?1.34:0),origin?shore-x:shore+z,tint.r*k,tint.g*k,tint.b*k);
  }
  function box(x,y,z,w,h,l,c,lit=false){
    const p=[];
    for(let i=0;i<8;i++)p.push([x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2,i&2?1:.77]);
    for(const [a,b,d,e] of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])face(c,p[a],p[b],p[d],p[e],lit);
  }
  function lump(x,y,z,w,h,l,c){
    const point=i=>[x+w*stone.getX(i),y+h*stone.getY(i),z+l*stone.getZ(i),.73+.37*stone.getY(i)];
    for(let i=0;i<stone.count;i+=3)face(c,point(i),point(i+1),point(i+2));
  }
  function tree(x,y,z,h){
    box(x,y+h*.37,z,.09,h*.76,.09,beam);
    for(let i=0;i<6;i++){
      const r=i===5?0:h*.16,a=i*2.4;
      lump(x+Math.cos(a)*r,y+h*(.51+i*.073),z+Math.sin(a)*r,h*.2,h*.23,h*.21,[0x284f45,0x356553,0x587e4d][i>>1]);
    }
  }
  // Gable ends face the water. Window frames are drawn in facade space.
  function house(x,y,z,w,d,n,id,small=false){
    const floor=small?1.42:1.82,H=y+n*floor,r=w/2+.21,L=d/2+.21,rise=r*(id%3===0?.57:.4);
    const plaster=[0xdac9a4,0x98aa9d,0xc79969,0xb7c2be,0xad7761][id%5];
    const tile=id%4===2?0x815044:id%4===1?0x35565b:slate;
    box(x,(y+H)/2,z,w,H-y,d,plaster);
    for(const s of [-1,1]){
      const end=z+s*d/2;
      face(plaster,[x-w/2,H,end],[x+w/2,H,end],[x,H+rise,end,.42]);
      const e=x+s*r;
      face(tile,[x,H+rise,z-L],[e,H,z-L],[e,H,z+L],[x,H+rise,z+L]);
      box(e,H-.025,z,.065,.096,2*L,ink);
      // Alternating fluted tile highlights, with a deep bargeboard at each end.
      const count=Math.ceil(2*L/.19);
      for(let i=0;i<=count;i++){
        const v=z-L+i*2*L/count,edge=!i||i===count;
        const a=[x,H+rise+.024,v],b=[e,H+.024,v];
        face(edge?ink:cap,a,b,[e,H+.004,v+.035],[x,H+rise+.004,v+.035]);
        if(edge)face(beam,a,b,[e,H-.083,v],[x,H+rise-.083,v]);
      }
      for(const k of [-1,1])box(x+s*w/2,(y+H)/2,z+k*d/2,.075,H-y,.075,beam);
    }
    box(x,H+rise+.025,z,.122,.117,2*L+.15,tile);
    for(let f=0;f<n;f++)for(let wall=0;wall<4;wall++){
      const sign=wall<2?-1:1,along=wall%2,span=along?d:w,base=y+f*floor;
      const panel=(u,h,v)=>[x+(along?sign*(w/2+v):u),base+h,z+(along?u:sign*(d/2+v))];
      function rect(c,a,b,h,j,v,lit=false){face(c,panel(a,h,v),panel(b,h,v),panel(b,j,v),panel(a,j,v),lit)}
      rect(beam,-span/2,span/2,0,.14,.009);
      rect(ink,-span/2,span/2,floor-.15,floor,.009);
      const count=span>2.35?2:1;
      for(let i=0;i<count;i++){
        const u=((i+.5)/count-.5)*span,m=span/count*.336,door=!f&&wall===1&&!i;
        const low=door?.03:floor*.28,top=floor*.81;
        rect(ink,u-m-.052,u+m+.052,low-.025,top+.055,.018);
        const on=door||rand()>.34,glass=on?[0xffca73,0xffe1aa,0xe79451,0xa5cbd1][(id+i+wall+f)%4]:0x355261;
        for(let j=0;j<3;j++){
          const a=u-m+2*m*j/3;
          rect(glass,a+.016,a+2*m/3-.016,door?.72:low+.025,top,.031,on);
        }
        rect(beam,u-m,u+m,top-.19,top-.16,.04);
        if(door){ // split, indigo shop curtain and a paper lantern
          for(const k of [-1,1])rect(id%2?0x335264:0x923e32,u+k*.014,u+k*m,top-.37,top+.07,.13);
          box(x-w/2-.12,base+1.18,z+u+m+.12,.16,.34,.16,0xff8742,true);
        }
      }
      if(wall===1&&!small){
        const a=span*.52;
        face(tile,panel(-a,floor-.08,0),panel(a,floor-.08,0),panel(a,floor-.22,.33),panel(-a,floor-.22,.33));
        box(x-w/2-.33,base+floor-.245,z,.047,.065,2*a,beam);
        if(f){
          box(x-w/2-.18,base+.04,z,.39,.09,d,rail);
          box(x-w/2-.36,base+.61,z,.046,.045,d,beam);
          for(let j=-5;j<=5;j++)box(x-w/2-.36,base+.32,z+d*j/10,.022,.57,.022,rail);
          for(let j=0;j<3;j++)rect([0xf3e8d6,0x698c97,0xc98466][j],-.69+j*.47,-.3+j*.47,.25+.08*j,.63,.39);
        }
      }
    }
    if(id%3===1){
      box(x,H+rise+.47,z+.37,.026,.94,.026,rail);
      for(let i=0;i<3;i++)box(x,H+rise+.9-i*.13,z+.37,.72-i*.12,.019,.019,rail);
    }
  }
  for(side of [-1,1]){
    // Set the watch houses into the existing rocky crowns, above both bores.
    origin=0;shore=-2.18;
    const left=side<0,crest=left?5.16:4.38,cx=left?11.32:11.03;
    box(cx,(crest+2.92)/2,0,3,crest-2.92,2.5,0x536263);
    box(cx,crest,0,3.1,.1,2.56,0x8a8979);
    house(cx,crest+.05,0,2.14,1.88,1,left?4:1,true);
    tree(cx+1.73,crest-.84,-.13,left?2.22:2.73);
    // No geometry in the x-directed handoff at z=3.25 or in front of the station eye.
    // Turn the lanes 90 degrees. Front doors face the platform, uphill runs along the rails.
    for(let j=0;j<9;j++){
      const v=2.53-j*1.28;
      lump(14.85,.08,v-(j<2?1.43:0),2.05,j<2?1.19:2.54+.32*Math.sin(j),j<2?1.09:1.73,0x526c56);
      lump(15.56,-.54,v-.46,2.4,1.44,1.56,0x505e62);
    }
    origin=left?14.6:14.95;shore=left?.55:.87;
    // Skirt the natural rock with ten cut steps up from the station apron.
    for(let i=0;i<10;i++){
      const h=.135*(i+1),z=-2.3+.24*i;
      box(.68,h/2-1.35,z,1.19,h,.24,0x646c69);
      box(.68,h-1.34,z-.09,1.2,.028,.053,0xa29f88);
    }
    const step=left?.139:.112;
    let prev;
    for(let tier=0;tier<3;tier++){
      const h=step*12*tier,v=tier*4.32;
      const width=left?11:13;
      box(width/2,(h-2.56)/2,v+2.16,width,h+2.56,4.32,0x545f60);
      box(width/2,h-.055,v+2.16,width,.11,4.33,0x888478);
      const n=left?2:3;
      for(let j=0;j<n;j++){
        const x=3.52+j*3.54+rand()*.23,z=v+2.19+(rand()-.5)*.56;
        house(x,h,z,2.25+rand()*.52,2.29+rand()*.44,1+Number((tier+j+Number(left))%3===0),tier*n+j+(left?1:3));
        tree(x+1.7,h,z+.36,1.5+rand()*1.82);
        for(let i=0;i<5;i++)lump(x-.84+i*.44,h+.17,v+.3,.36,.22+rand()*.25,.29,i%2?0x486d43:0x638552);
      }
      if(tier<2){
        for(let i=0;i<12;i++){
          const y=h+(i+1)*step,z=v+.87+i*.3;
          box(.91,(h+y)/2,z,1.28,y-h,.3,0x73777a);
          box(.91,y,z-.125,1.29,.024,.052,0xbcb29e);
          if(i%3===0||i===11)box(.33,y+.39,z,.046,.79,.046,rail);
        }
        for(const x of [.31,.35])face(rail,[x,h+.83,v+.73],[x,h+.87,v+.73],[x,h+12*step+.87,v+4.33],[x,h+12*step+.83,v+4.33]);
      }
      const x=1.89,z=v+.46,y=h+4.73;
      box(x,(h+y)/2,z,.092,y-h,.092,rail);
      box(x,y-.09,z,.91,.06,.068,rail);
      box(x-.14,h+2.26,z,.34,.055,.16,ink);
      box(x-.22,h+2.18,z,.19,.096,.12,0xffdc98,true);
      for(const s of [-.34,0,.34]){
        box(x+s,y,z,.07,.18,.07,cap);
        if(prev){
          const point=(u,k)=>[x+s,prev.y+u*(y-prev.y)-1.44*u*(1-u)+k,prev.z+u*(z-prev.z)];
          for(let i=0;i<10;i++)face(rail,point(i/10,0),point(i/10,.019),point((i+1)/10,.019),point((i+1)/10,0));
        }
      }
      prev={y,z};
    }
    // Hide the straight terrace cuts in a wind-shaped, receding tree line.
    for(let i=0;i<14;i++){
      const x=2+i*.78,h=3.8+rand()*2.3+1.65*Math.sin(i*.32);
      lump(x,-1,14+rand(),2.24,h+1,3.16,0x396355);
      tree(x,h-1.6,14.35,1.8+rand()*2.4);
    }
    for(let i=0;i<10;i++)lump(left?10.25:12.15,-1,i*1.36+1.65,2.15,2.34+i*.48,1.74,0x47634e);
  }
  function bake(name,data,mat){
    const geo=new T.BufferGeometry(),count=data.length/6,p=new Float32Array(count*3),c=new Float32Array(count*3);
    for(let i=0;i<count;i++)for(let k=0;k<3;k++){p[3*i+k]=data[6*i+k];c[3*i+k]=data[6*i+k+3]}
    geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(c,3));
    if(!mat.isMeshBasicMaterial)geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.matrixAutoUpdate=false;scene.add(mesh);
  }
  const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83});
  const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  bake('Shiomi hillside',body,surface);bake('Shiomi lanterns',lamps,paper);
  return (t,day,wet)=>{
    paper.color.setScalar(.12+(1-day)*(1.04+.016*Math.sin(t*1.24))+.09*wet);
    surface.roughness=.83-.32*wet;
  };
}
