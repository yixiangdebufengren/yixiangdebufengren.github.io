import * as T from './three.js';

const mouth=8, end=12;
// Shared by rail and rolling stock, including the instanced window panes.
// Project back onto world X after instancing, before fog and tone mapping.
export function tunnelShade(material){
  const m=material.clone();
  m.onBeforeCompile=s=>{
    s.vertexShader='varying float railX;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      railX=cameraPosition.x+dot(viewMatrix[0].xyz,mvPosition.xyz);`);
    s.fragmentShader='varying float railX;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(abs(railX)>${end}.0) discard;
      outgoingLight*=1.-smoothstep(7.7,9.7,abs(railX));
      #include <opaque_fragment>`);
  };
  return m;
}

// Both shores in one opaque mesh. Local coordinates: distance along track,
// height, offset from track centre (positive towards the platform).
export function headlands(scene){
  const positions=[],colors=[],tint=new T.Color(),rock=new T.IcosahedronGeometry(1).attributes.position;
  let seed=106,side=1;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function face(color,...points){
    tint.set(color);
    for(const i of points.length===4?[0,1,2,0,2,3]:[0,1,2]){
      const [x,y,z,ao=1]=points[i];
      positions.push(side*x,y,z-2.14);colors.push(tint.r*ao,tint.g*ao,tint.b*ao);
    }
  }
  function lump(x,y,z,w,h,d,c){
    const point=i=>[x+w*rock.getX(i),y+h*rock.getY(i),z+d*rock.getZ(i),.73+.34*rock.getY(i)];
    for(let i=0;i<rock.count;i+=3)face(c,point(i),point(i+1),point(i+2));
  }
  function arch(x,r,ao=1){
    const row=[[x,-.33,-r,ao]];
    for(let i=0;i<=18;i++){
      const a=Math.PI*i/18;
      row.push([x,1.53+r*Math.sin(a),-r*Math.cos(a),ao]);
    }
    row.push([x,-.33,r,ao]);return row;
  }
  function join(a,b,c){for(let i=1;i<a.length;i++)face(c,a[i-1],a[i],b[i],b[i-1])}
  for(side of [-1,1]){
    const inner=arch(mouth,1),rim=arch(mouth,1.26),back=arch(end,1,0);
    join(inner,rim,0x364249);
    let prev=inner;
    for(const [x,shade] of [[8.21,.52],[8.86,.17],[9.8,0],[end,0]]){
      const ring=arch(x,1,shade);join(prev,ring,0x48535a);prev=ring;
    }
    for(let i=1;i<back.length;i++)face(0,[end,1,0],back[i-1],back[i]);
    // Individually projecting arch stones, with recessed mortar joints.
    for(let i=1;i<inner.length;i++){
      const blocks=i===1||i===20?6:1;
      for(let j=0;j<blocks;j++){
        const edge=(row,t)=>row[i-1].map((v,k)=>v+(row[i][k]-v)*t);
        const lo=(j+.035)/blocks,hi=(j+.965)/blocks;
        const base=[edge(inner,lo),edge(inner,hi),edge(rim,hi),edge(rim,lo)];
        const cap=base.map(([,y,z])=>[7.89-.014*(i%2),y,z]);
        face([0xb3ac98,0x918f83,0xa5a596][Math.floor(rand()*3)],...cap);
        join([...base,base[0]],[...cap,cap[0]],0x706f68);
      }
    }
    // Blend the outside of the arch into a cut stone retaining wall.
    const profile=rim.map(([,y,z],i)=>[8.48,i===0||i===20?-.33:i===1||i===19?1.53:3.02,i===2?-1.26:i===18?1.26:z]);
    join(rim,profile,0x667578);
    const heights=side<0?[3.02,3.38,4.41,4.95,4.38,3.56,2.24,-1.4]:[3.02,3.74,3.66,4.13,3.84,3.43,1.67,-1.4];
    let last,first;
    heights.forEach((h,i)=>{
      const x=8.48+i*.93;
      const row=[[x,-1.25,1.26,.4],[x,h<0?h:Math.min(h,2.68),1.26,.72],[x,h,1.26],
        [x,h+(i&&i<7?rand()*.58:0),-.35],[x,h,-1.26],[x,h*.9,-2.22-rand()],
        [x,h*.48,-4.04-rand()],[x,-1.4,-6.2-rand()*1.35,.38]];
      if(last)for(let k=1;k<row.length;k++){
        face(k>=2&&k<=5?0x52765b:0x536069,last[k-1],row[k-1],row[k],last[k]);
      }
      if(!i)first=row;
      last=row;
      if(i<7){
        for(let j=0;j<4;j++){
          const z=.57-j*.88;
          lump(x,h-.13+rand()*.24,z,.65,.36+rand()*.42,.69,j%2?0x345e49:0x709352);
        }
        for(let j=0;j<3;j++)lump(x,.12+rand()*.95,-3.9-rand(),1.08,1+rand()*1.38,1.27,0x48575e);
      }
    });
    // A low apron carries the station slab into the foot of the hill.
    // Leave the covered crossing (world z >= 1.66) completely open.
    let previous;
    for(let i=0;i<=12;i++){
      const x=9.96+i*.45,edge=3.17+.13*Math.sin(2*i+side);
      const row=[[x,-1.18,1.25],[x,-.013,1.25],[x,-.013,edge],[x,-.49,edge+.15,.64],[x,-1.12,edge+.36,.4]];
      if(previous)for(let k=1;k<row.length;k++)face(k===2?0x747774:0x475359,previous[k-1],previous[k],row[k],row[k-1]);
      if(i===12)for(let k=1;k<4;k++)face(0x45545b,row[0],row[k],row[k+1]);
      previous=row;
      lump(x,-.65,edge+.16,.48,.42+.17*Math.cos(i),.29,0x596366);
    }
    // Close the first rock face around (not across) the bore.
    for(let i=5;i<=7;i++)face(0x526066,[8.48,-1.25,-1.26],first[i-1],first[i]);
    for(let j=0;j<18;j++){
      const x=7.89+rand()*1.2,z=-2.25-rand()*3.3;
      lump(x,-.47,z,.56+rand()*.77,.66+rand()*2.33, .82,0x596970);
    }
    for(let j=0;j<26;j++)lump(6.1+rand()*10,-.89,-3-rand()*5.6,.24+rand()*.8,.18+rand()*.7,.3+rand()*.6,0x344954);
    for(let j=0;j<29;j++){
      const x=j*.29;
      face(0x495356,[x,-.33,-1.25],[x+.29,-.33,-1.25],[x+.29,-1,-2,.3],[x,-1,-2,.3]);
      lump(x,-.76,-1.79,.32,.14+rand()*.25,.39,0x55656a);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const cliffs=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86}));
  cliffs.name='headlands';scene.add(cliffs);
}
