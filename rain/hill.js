import * as T from './three.js';
import {props} from './hillprops.js?v=p23a';
import {horizon} from './horizon.js?v=p23a';
import {meadow} from './meadow.js?v=p23a';
import {air} from './air.js?v=p23a';
export function hillWorld(cam){
 const scene=new T.Scene(),hits=[],sky=horizon(scene),field=meadow(scene),update=props(scene,hits),weather=air(scene,cam,'hill');
 const hat=new T.Mesh(new T.LatheGeometry([[0,.01],[.44,0],[.45,.02],[.23,.05],[.2,.21],[.14,.25],[0,.25]].map(a=>new T.Vector2(...a)),48),new T.MeshStandardMaterial({color:0xffedc9,side:T.DoubleSide}));
 const band=new T.Mesh(new T.CylinderGeometry(.222,.235,.062,48),new T.MeshStandardMaterial({color:0x96403a}));band.position.y=.085;hat.add(band);hat.userData.action='hat';hits.push(hat);scene.add(hat);hat.visible=false;
 return {scene,hits,tick(dt,t,mode,hour,snow,wet,key,age){weather(dt,t,mode,hour,false);sky(t,mode,hour);update(t,mode,hour);hat.visible=key==='hat';const u=Math.min(age/5,1),gust=hat.visible?Math.sin(u*Math.PI):0;field(t,mode,hour,gust,snow,wet);if(hat.visible){hat.position.set(-5*(1-u)**2+.25,.035+(1-u)*1.9+gust*1.14,2.9-4*(1-u));hat.rotation.set(gust*.38,age*.72*(1-u),gust*Math.sin(age*3)*.45)}}};
}
