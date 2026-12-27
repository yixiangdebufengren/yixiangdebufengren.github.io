// World metres, [xmin,xmax,zmin,zmax]. Limits and solids include shoulder
// clearance, so the camera itself is a point. Corridors end before handoff.
const lanes = {
  shop: {
    eye:[0,1.64,5.3,0], bounds:[-7.4,12,-4.9,9.5],
    blocks:[
      [-4.75,4.75,-6,1.19], // facade and sliding doors
      [-6,-4.41,.5,1.94], [-6.2,-5.46,1.72,2.5], // vending, pole
      [-4.45,-2.87,1,2.06], [-6.2,-4.7,-2.77,-1.23],
      [1.5,3.93,1,2.42], [3.56,4.63,1,2.03], // bicycle, pots
      [4.34,5.55,1.28,2.39], [4.45,5.7,-4.65,-2.6],
      [-8,-5.55,3.95,4.61], [-8,-5.55,5.99,6.65], // returnway posts and rails
      [7.55,13,-6,4.6], [7.55,13,6,10] // cedar walk, z=5.3
    ]
  },
  sea: {
    eye:[0,1.55,3.25,Math.atan2(.48,3.25)], bounds:[-9.65,6.02,-.32,4.68],
    blocks:[
      [-8.68,-5.22,-1,1.32],[-5.4,-4.85,-1,.46],[-4.58,-3.2,-.5,.99],
      [-3,.58,-1,.69], [.25,2.72,-1,.7], // bench, canopy, soda machine
      [-2.7,-1.32,.45,1.32], [-1.36,.02,.39,1.45], // luggage and book crate
      [-10,-7.7,1.59,2.55], [-10,-7.7,3.95,5], // passage rails
      [3.5,9,-1,2.58], [3.5,9,3.92,6] // arcade centred at (8,3.25)
    ]
  },
  cafe: {
    eye:[-.46,1.55,4.8,-Math.atan2(1.06,4.66)], bounds:[-7,9.02,-3.8,5.91],
    blocks:[
      [-4.25,3.25,-5,.36], // shopfront
      [-5.67,-3.91,-.15,3.39], [-4.42,-1.92,2.55,3.61], [-4.2,-1.72,0,.83],
      // Round tops and chair backs follow terrace.js, including the shifted door-side chair.
      ...tables(1.55,1.8,[-2.97,1.12]), ...tables(-2.13,1.68,[-1.15,1.93]),
      [3.13,4.96,-.14,3.64], // bike between planters
      [-8,-5.55,3.45,4.11], [-8,-5.55,5.49,6.15], // returnway
      [6.5,12,-5,4.13], [6.5,12,5.47,7] // arcade, z=4.8
    ]
  },
  shopIn: {
    eye:[0,1.74,-.75,0], bounds:[-4.07,4.07,-4.29,.39],
    blocks:[
      [-5,-.94,-5,-3.49], [.94,5,-5,-3.49], // cold cases flanking books
      [-3.31,-.91,-3.08,-1.74], [.91,3.31,-3.08,-1.74], // snack islands
      [-5,-1.07,-.91,1], [1.04,5,-.85,1] // register and records
    ]
  },
  cafeIn: {
    eye:[.65,1.59,-.85,Math.atan2(1.18,1.28)], bounds:[-3.54,2.52,-3.5,-.39],
    blocks:[
      [-4,.55,-4,-1.3], [-4,.44,-1.55,-1.15], // staff area, calendar
      [-4,-.12,-1.6,-.69], [1.1,3,-3.08,0] // stools and banquette
    ]
  }
};

export function spawn(place){return lanes[place].eye.slice()}

function tables(x,z,angles){
  return [[x,z,.81],...angles.map(a=>[x+.765*Math.sin(a),z+.765*Math.cos(a)+(a< -2?.19:0),.56])];
}
function clear(blocks,x,z){
  for(const b of blocks)if(b.length===3 ? (x-b[0])**2+(z-b[1])**2<b[2]**2 : x>b[0] && x<b[1] && z>b[2] && z<b[3])return false;
  return true;
}

// Resolve axes independently: a blocked normal never consumes the tangent.
// Keep each probe shorter than even the thinnest padded fixture.
export function step(place,pos,dx,dz){
  const {bounds:b,blocks}=lanes[place];
  if(!clear(blocks,pos.x,pos.z) || !(pos.x>=b[0] && pos.x<=b[1] && pos.z>=b[2] && pos.z<=b[3])){
    const [x,y,z]=spawn(place);pos.x=x;pos.y=y;pos.z=z;
  }
  const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.04);
  if(!n || !Number.isFinite(n))return;
  dx/=n;dz/=n;
  for(let i=0;i<n;i++){
    const x=Math.max(b[0],Math.min(b[1],pos.x+dx));
    const z=Math.max(b[2],Math.min(b[3],pos.z+dz));
    if(x===pos.x && z===pos.z)break;
    if(clear(blocks,x,pos.z))pos.x=x;
    if(clear(blocks,pos.x,z))pos.z=z;
  }
}
