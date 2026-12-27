import * as T from './three.js';

// Local paper coordinates: 1 × .62, front facing +Z. Bake all layers into one draw.
export function envelope(scene,sea=false){
  const xyz=[],rgb=[];
  function layer(geometry,color,x=0,y=0,z=0,angle=0){
    geometry.rotateZ(angle).translate(x,y,z);
    const p=geometry.attributes.position, idx=geometry.index,c=new T.Color(color);
    for(let i=0;i<(idx?idx.count:p.count);i++){
      const j=idx?idx.getX(i):i;
      xyz.push(p.getX(j),p.getY(j),p.getZ(j));rgb.push(c.r,c.g,c.b);
    }
    geometry.dispose();
  }
  function patch(points,color,z){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    layer(new T.ShapeGeometry(shape),color,0,0,z);
  }
  layer(new T.BoxGeometry(1,.62,.036),0xd6a578);
  const left=[-.497,-.306],right=[.497,-.306],tl=[-.497,.306],tr=[.497,.306];
  patch([left,right,tr,tl],0xffe5b6,.019);
  patch([left,[0,.078],right],0xb47a52,.020);
  patch([left,[0,.058],right],0xffedce,.022);
  patch([tl,[0,-.117],tr],0xb97b53,.024);
  patch([tl,[0,-.087],tr],0xfff7db,.027);
  // Framed coastal sunset stamp and cancellation bars.
  layer(new T.PlaneGeometry(.158,.179),0xffffff,.377,.184,.03,-.085);
  layer(new T.PlaneGeometry(.13,.15),sea?0x277991:0x368881,.377,.184,.032,-.085);
  layer(new T.CircleGeometry(.041,18),0xffba6a,.377,.19,.034);
  for(let i=0;i<3;i++)layer(new T.PlaneGeometry(.15,.008),0x533e38,.28,.126+i*.022,.036,.08);
  // A raised, bevelled wax heart with a small reflected crescent.
  const heart=new T.Shape();heart.moveTo(0,-.123);
  heart.bezierCurveTo(-.255,.037,-.083,.171,0,.067);
  heart.bezierCurveTo(.083,.171,.255,.037,0,-.123);
  const seal=new T.ExtrudeGeometry(heart,{depth:.015,bevelSize:.009,bevelThickness:.007,bevelSegments:2});
  layer(seal,0xa32132,0,-.057,.035);
  layer(new T.ShapeGeometry(heart).scale(.91,.91,1),0xe13b43,0,-.052,.058);
  patch([[-.102,-.026],[-.087,.009],[-.055,.016],[-.081,-.001]],0xffb399,.06);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const size=sea?.61:.42,lean=sea?.54:.24;
  mesh.scale.setScalar(size);
  mesh.rotation.set(-lean,sea?.12:1.69,0,'YXZ');
  // Bottom front edge rests on the bench / the clear end of the till.
  mesh.position.set(sea?-1.58:-1.397,(sea?.4525:1.262)+size*(.31*Math.cos(lean)+.018*Math.sin(lean)),sea?.17:-.35);
  mesh.userData.action=sea?'reply':'letter';
  // Only inflate the picking volume; return the visible mesh to non-recursive rays.
  const proxy=new T.Mesh(new T.BoxGeometry(1.28,sea?1.12:.9,.135),mesh.material);
  mesh.raycast=function(ray,hits){
    proxy.matrixWorld.copy(this.matrixWorld);
    const start=hits.length;proxy.raycast(ray,hits);
    for(let i=start;i<hits.length;i++)hits[i].object=this;
  };
  scene.add(mesh);mesh.updateMatrixWorld();return mesh;
}
