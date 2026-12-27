export function quiet(){
 const body=document.body,style=document.createElement('style');
 style.textContent=`
 body.hudQuiet :is(.mast,.dock,#dial,#walk,#hillRoute,#directRoute,#snap,#myFilm){opacity:0!important;transition:opacity 1.1s ease}
 body.hudQuiet :is(.mast,.dock,#dial,#walk,#hillRoute,#directRoute,#snap,#myFilm),body.hudQuiet :is(.mast,.dock,#dial) *{pointer-events:none!important}
 @media(prefers-reduced-motion:reduce){body.hudQuiet :is(.mast,.dock,#dial,#walk,#hillRoute,#directRoute,#snap,#myFilm){transition:none}}
 @media(max-width:360px){.mast .identity h1{letter-spacing:.06em}.mast .identity{padding-left:4px}}
 @media(max-width:320px){.mast .tools button{min-width:31px}.mast .tools #classic{padding:0 5px}}
 `;
 document.head.append(style);
 const down=new Set(),blocked=new Set();
 let asleep=false,last=performance.now(),guard=0;
 function wake(){
  last=performance.now();
  if(asleep){asleep=false;body.classList.remove('hudQuiet')}
 }
 function consume(e){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
 addEventListener('pointerdown',e=>{
  down.add(e.pointerId);guard=0;
  if(asleep||blocked.size){blocked.add(e.pointerId);consume(e)}
  wake();
 },true);
 addEventListener('pointermove',e=>{if(blocked.has(e.pointerId))consume(e);wake()},true);
 function end(e){
  down.delete(e.pointerId);
  if(blocked.delete(e.pointerId)){consume(e);guard=performance.now()+550}
  wake();
 }
 for(const name of ['pointerup','pointercancel'])addEventListener(name,end,true);
 // Some browsers still synthesize a click after a cancelled pointerdown.
 addEventListener('click',e=>{if(e.detail&&guard>performance.now())consume(e);guard=0;wake()},true);
 for(const name of ['keydown','keyup','focusin','wheel','resize','pageshow'])addEventListener(name,wake,true);
 function reset(){down.clear();blocked.clear();guard=0;wake()}
 addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
 return ({roaming,journey,travel})=>{
  if(roaming||journey||travel||down.size||document.hidden||body.dataset.scene!=='ready'){wake();return}
  if(!asleep&&performance.now()-last<12000)return;
  if(document.querySelector('dialog[open],details[open],[aria-expanded="true"],[aria-busy="true"],#dial-panel:not([hidden]),:focus-visible:not(body):not(#world)')){wake();return}
  if(!asleep){body.classList.add('hudQuiet');asleep=true}
 };
}
