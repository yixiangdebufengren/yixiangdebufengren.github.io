// One shuffled round for each eligible set. Keep rotation across reloads.
const memory=new Map();
export function draw(pool){
 const key='yxr.eggs1:'+pool.slice().sort().join(',');
 let state=memory.get(key);
 if(!state)try{state=JSON.parse(localStorage.getItem(key))}catch{}
 let left=state?.left;
 if(!Array.isArray(left)||!left.length||new Set(left).size!==left.length||!left.every(k=>pool.includes(k)))left=pool.slice();
 const options=left.length>1?left.filter(k=>k!==state?.last):left;
 const last=options[Math.floor(Math.random()*options.length)];
 state={last,left:left.filter(k=>k!==last)};memory.set(key,state);
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
 return last;
}
