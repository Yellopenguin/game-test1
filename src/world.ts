import * as T from 'three'
export const height=(s:number)=>s<14?0:s<20?(s-14)/3:s<42?2:s<54?2-(s-42)/2:s<84?-4:s<98?-4+(s-84)*.5:3
export const width=(s:number)=>s<14?5.8:s<42?7.6:s<71?5.8:s<85?7:5.5
export type Block={x:number,s:number,w:number,d:number,top:number,active:boolean}
export function ship(scene:T.Scene){
 const blocks:Block[]=[], spins:T.Object3D[]=[]
 const mats=new Map<string,T.MeshStandardMaterial>()
 function mesh(g:T.BufferGeometry,c:string,x:number,y:number,s:number,glow=false){
 const key=c+glow;let m=mats.get(key);if(!m){m=new T.MeshStandardMaterial({color:c,roughness:.73,metalness:.15,emissive:glow?c:0,emissiveIntensity:.8});mats.set(key,m)}
 const o=new T.Mesh(g,m);o.position.set(x,y,-s);scene.add(o);return o}
 const box=(x:number,y:number,s:number,w:number,h:number,d:number,c:string,glow=false)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,s,glow)
 const gold='#d6a65c',blue='#203653',wood='#865542',red='#983f38',cyan='#63ffec'
 function ring(x:number,y:number,s:number,r:number,c:string){return mesh(new T.TorusGeometry(r,.075,6,48),c,x,y,s,true)}
 function obstacle(x:number,s:number,w:number,h:number,d:number,c:string){
 const y=height(s);const o=box(x,y+h/2,s,w,h,d,c);const b={x,s,w,d,top:y+h,active:true};blocks.push(b);return {o,b}}
 function roof(s:number,y:number,w:number,d:number){
 for(const side of [-1,1])for(let i=0;i<6;i++){
 const r=i/5;const h=y+(1-r)**2*1.8+r**5*.38
 box(side*(i+.5)*w/12,h,s,w/12+.08,.26,d+r*.9,blue)
 box(side*(i+.5)*w/12,h-.12,s-d/2-r*.45,w/12+.1,.13,.15,gold)}
 box(0,y+1.99,s,.27,.24,d+.8,gold)}
 function lamp(x:number,y:number,s:number){
 box(x,y+1.6,s,.15,3.2,.15,red);box(x,y+3.15,s,.85,.13,.14,gold)
 const a=x-Math.sign(x)*.34;mesh(new T.CylinderGeometry(.22,.22,.6,8),'#ffad60',a,y+2.72,s,true);box(a,y+2.38,s,.38,.1,.38,gold)}
 for(let s=0;s<=106;s+=1){
 const y=height(s+.5),w=width(s+.5);const o=box(0,y-.16,s+.5,w*2,.32,1.014,['#875e50','#936b57','#896454','#916954'][s%4]);o.rotation.x=Math.atan(height(s+1)-height(s))
 box(0,y-1.5,s+.5,w*1.98,2.55,1.03,blue)
 if(s%2===0)for(const k of [-1,1]){const x=k*(w-.12);box(x,y+.53,s,.18,1.06,.18,red);box(x,y+1.05,s+.95,.15,.12,2.05,gold);box(x,y+.52,s+.95,.11,.09,2.05,wood);if(s%8===0)lamp(x,y,s)}
 }
 for(const s of [-1,108]){const tip=mesh(new T.ConeGeometry(5.8,9,4),blue,0,height(s)-2,s);tip.rotation.x=s<0?Math.PI/2:-Math.PI/2}
 for(const s of [8,36,77,100])for(const k of [-1,1]){
 const x=k*(width(s)+.2);const r=ring(x,height(s)-2,s,2.2,cyan);r.rotation.y=Math.PI/2;box(x,height(s)-2,s,.55,1.4,5,blue)}
 for(const s of [3,22,39,72,83,101]){
 const w=width(s);for(const k of [-1,1]){obstacle(k*(w-1.1),s,.42,5.3,.48,red);box(k*(w-1.1),height(s)+4.8,s,1.55,.25,.72,gold)}
 roof(s,height(s)+5.2,w*2+.8,s===101?6:2.8)}
 for(const s of [55,59,63,67,70]){for(const k of [-1,1])box(k*5.92,-1.4,s,.25,5.4,4.1,blue);box(0,1.55,s,12,.32,4.1,wood)}
 for(const [x,s] of [[-4,4],[4,6],[-5,24],[5,36],[-4,56],[4,60],[-4,63],[4,68]]){
 obstacle(x,s,2,1.55,1.8,wood);for(const dx of [-.8,.8])box(x+dx,height(s)+.8,s,.12,1.62,1.85,gold)}
 const beam=obstacle(0,10,12,.78,.58,red)
 for(const s of [25,31,34,38]){const a=box(Math.sin(s)*4,2.015,s,.14,.025,3,'#322e36');a.rotation.y=s}
 for(const s of [7,31,81])for(const k of [-1,1]){const x=k*(width(s)-.4);box(x,height(s)+2.6,s,.12,5.2,.12,gold);box(x,height(s)+4.1,s+.6,.08,1.55,1.15,'#278387')}
 const gates=[14,42,63,70,84].map((s,i)=>obstacle(0,s,width(s)*2, i===3?2.8:2,.36,i===3?'#477245':'#387c84'))
 // Staggered shelves screen the optional port-side reward recess.
 for(const s of [65,69.7]){obstacle(-4.45,s,2.45,2.55,.45,wood);for(const y of [-3.6,-2.6,-1.6])box(-4.45,y,s,2.65,.12,.8,gold)}
 const vines:T.Object3D[]=[]
 for(let i=0;i<13;i++){const x=i*.85-5.1;const v=box(x,-2.65,69.73,.13,2.85,.14,'#92b575');v.rotation.z=Math.sin(i*4)*.52;vines.push(v);vines.push(mesh(new T.OctahedronGeometry(.17),'#bbffb9',x,-2.5+Math.sin(i),69.58,true))}
 const target=ring(0,-1.9,62.5,.65,cyan),core=mesh(new T.OctahedronGeometry(1.25),cyan,-2,-.7,79,true)
 for(let i=0;i<3;i++){const r=ring(-2,-.7,79,1.75+i*.24,i===1?cyan:gold);r.rotation.y=i;spins.push(r)}
 for(const k of [-1,1])box(k*3.8,-3.97,77,.12,.08,12,cyan,true)
 const chest=obstacle(-4,68,1.4,.85,1,cyan)
 for(const [x,s] of [[0,81],[0,102]]){obstacle(x,s,1.8,1.12,1.2,blue);box(x,height(s)+1.15,s,1.4,.09,.8,cyan,true)}
 return {blocks,gates,vines,beam,target,core,spins,chest,mesh}
}

