import * as T from 'three'
import {height,width,type Block} from './world'
export class Pilot{
 model=new T.Group(); legs:T.Mesh[]=[];blade:T.Mesh; x=0;s=2;y=0;vy=0;yaw=0;pitch=.33;face=0;dash=0;dashWait=0;swing=0;ground=true
 constructor(scene:T.Scene){
 const part=(g:T.BufferGeometry,c:string,x:number,y:number,z:number)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);this.model.add(m);return m}
 part(new T.ConeGeometry(.55,1.15,8),'#174358',0,.96,0);part(new T.CylinderGeometry(.34,.28,.55,8),'#317078',0,1.34,0)
 part(new T.SphereGeometry(.25,12,10),'#e3ae84',0,1.85,0);part(new T.SphereGeometry(.27,12,10),'#212c3c',0,1.98,.04);part(new T.SphereGeometry(.14,8,6),'#2d2e38',0,2.23,.05)
 part(new T.BoxGeometry(.15,.9,.13),'#dfb16c',-.17,1.32,.31).rotation.z=-.42
 for(const k of [-1,1]){this.legs.push(part(new T.BoxGeometry(.19,.61,.22),'#243447',k*.16,.32,0));part(new T.CylinderGeometry(.13,.16,.6,8),'#275660',k*.37,1.26,0).rotation.z=k*.18}
 this.blade=part(new T.BoxGeometry(.095,.085,1.15),'#c8faff',.44,1,-.48);scene.add(this.model)}
 move(dt:number,keys:Set<string>,blocks:Block[]){
 const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 const moving=!!(r||f);if(moving)this.face=this.yaw+Math.atan2(r,f)
 const speed=this.dash>0?15:moving?(keys.has('ShiftLeft')||keys.has('ShiftRight')?8:4.8):0
 const allowed=(x:number,s:number)=>Math.abs(x)<width(s)-.47&&s>.5&&s<105&&!blocks.some(b=>b.active&&this.y<b.top-.04&&Math.abs(x-b.x)<b.w/2+.28&&Math.abs(s-b.s)<b.d/2+.28)
 const nx=this.x+Math.sin(this.face)*speed*dt,ns=this.s+Math.cos(this.face)*speed*dt
 if(allowed(nx,this.s))this.x=nx;if(allowed(this.x,ns))this.s=ns
 let floor=height(this.s);for(const b of blocks)if(b.active&&this.y>=b.top-.05&&Math.abs(this.x-b.x)<b.w/2+.28&&Math.abs(this.s-b.s)<b.d/2+.28)floor=Math.max(floor,b.top)
 this.vy-=19*dt;this.y+=this.vy*dt;this.ground=this.y<=floor;if(this.ground){this.y=floor;this.vy=0}
 this.dash-=dt;this.dashWait-=dt;this.swing-=dt;this.blade.rotation.y=this.swing>0?Math.sin(this.swing*13)*1.7:0
 this.model.position.set(this.x,this.y,-this.s);this.model.rotation.y=-this.face
 this.legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(performance.now()*.014+i*Math.PI)*.48:0)
 }
}
