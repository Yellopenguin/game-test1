import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {ship,height} from './world'
import {Pilot} from './pilot'
import {names,tasks,tips} from './mission'
import './style.css'
const el=(id:string)=>document.getElementById(id)!
const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.09,650)
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));el('view').append(renderer.domElement)
scene.fog=new T.FogExp2('#d5b6ab',.006)
const sky=new T.Mesh(new T.SphereGeometry(440,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 pos;void main(){vec3 d=normalize(pos);vec3 c=mix(vec3(.91,.68,.55),vec3(.24,.47,.62),smoothstep(-.06,.56,d.y)); float sun=distance(d,normalize(vec3(.37,.21,-.91)));c+=vec3(.4,.34,.20)*(1.-smoothstep(.074,.076,sun));gl_FragColor=vec4(c,1.);}' }));scene.add(sky)
scene.add(new T.HemisphereLight(0xffefe1,0x8a9bb3,2))
const sun=new T.DirectionalLight(0xffdbaf,2.3);sun.position.set(-30,45,12);scene.add(sun)
const w=ship(scene),pilot=new Pilot(scene)
let seed=1234;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<115;i++){const x=(25+rand()*195)*(i%2?1:-1),s=rand()*320-85,h=18+rand()*56
 const m=w.mesh(new T.ConeGeometry(8+rand()*18,h,5,2),'#697e89',x,-37+h*.11,s);m.rotation.z=(rand()-.5)*.32}
for(let i=0;i<130;i++){const m=w.mesh(new T.IcosahedronGeometry(1,1),'#f0cfba',(rand()-.5)*390,-18-rand()*11,rand()*310-80);m.scale.set(9+rand()*22,2+rand()*4,8+rand()*11)}
// Batch static ship fittings and landscape by material.
const dynamic=new Set<T.Object3D>([...w.vines,...w.gates.map(g=>g.o),w.target,w.core,...w.spins,w.chest.o,sky])
const batches=new Map<T.Material,T.BufferGeometry[]>()
for(const a of [...scene.children])if(a instanceof T.Mesh&&!dynamic.has(a)){
 a.updateMatrix();const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();g.applyMatrix4(a.matrix);const list=batches.get(a.material)||[];list.push(g);batches.set(a.material,list);scene.remove(a)}
for(const [mat,gs] of batches){const g=mergeGeometries(gs);if(g)scene.add(new T.Mesh(g,mat));gs.forEach(v=>v.dispose())}
const enemies=[[-2,29],[3,35],[1,77]].map(([x,s])=>{const g=new T.Group(); const body=new T.Mesh(new T.OctahedronGeometry(.72),new T.MeshStandardMaterial({color:'#633e49',metalness:.65,roughness:.34}));g.add(body)
 const eye=new T.Mesh(new T.TorusGeometry(.54,.07,6,24),new T.MeshBasicMaterial({color:0xff8059}));g.add(eye);scene.add(g);return {g,eye,x,s,hp:3,attack:1,warn:0}})
let running=false,stage=0,hp=100,chest=false,last=performance.now(),notice='',noticeTime=0,shotWait=0
const keys=new Set<string>(),main=document.querySelector('main')!,btn=document.querySelector('button')!
function say(s:string){notice=s;noticeTime=2}
function openGate(i:number){w.gates[i].b.active=false;w.gates[i].o.visible=false}
function advance(n:number){stage=n;noticeTime=0}
function near(x:number,s:number,r:number){return Math.hypot(pilot.x-x,pilot.s-s)<r}
function hit(e:typeof enemies[number]){if(--e.hp<=0)e.g.visible=false;else e.eye.scale.setScalar(1.5)}
const bolts:{m:T.Mesh,v:T.Vector3,life:number}[]=[]
function fire(){if(shotWait>0)return;shotWait=.32
 const origin=pilot.model.position.clone().add(new T.Vector3(0,1.3,0)),v=new T.Vector3(Math.sin(pilot.yaw),0,-Math.cos(pilot.yaw))
 const targets=[...(stage===2?[w.target]:stage===5?[w.core]:[]),...enemies.filter(e=>e.hp>0).map(e=>e.g)]
 let best=20
 for(const t of targets){const diff=t.position.clone().sub(origin),dist=diff.length();if(dist<best&&new T.Vector3(diff.x,0,diff.z).normalize().dot(v)>.83){best=dist;v.copy(diff.normalize())}}
 const m=new T.Mesh(new T.OctahedronGeometry(.18),new T.MeshBasicMaterial({color:0x90fff1}));m.position.copy(origin);scene.add(m);bolts.push({m,v:v.multiplyScalar(23),life:.9})}
function reset(){location.reload()}
btn.onclick=()=>{if(stage===8){reset();return}running=true;main.hidden=true;el('hud').hidden=false;el('hint').textContent=tips[stage];renderer.domElement.requestPointerLock?.()?.catch(()=>{});say('WASD 移动 · 移动鼠标环视 · Space 跳跃')}
function pause(){if(!running)return;running=false;keys.clear();main.hidden=false;document.querySelector('h1')!.textContent='暂停';btn.textContent='继续航行　 ›';el('hint').textContent='';document.exitPointerLock?.()}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause()})
window.addEventListener('blur',pause)
document.addEventListener('mousemove',e=>{if(running&&(document.pointerLockElement||e.buttons===1)){pilot.yaw+=e.movementX*.003;pilot.pitch=T.MathUtils.clamp(pilot.pitch+e.movementY*.002,.07,.82)}})
document.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('keydown',e=>{if(!running)return;if(e.code==='Space')e.preventDefault();keys.add(e.code);if(e.repeat)return
 switch(e.code){case 'Escape':pause();break
 case 'Space':if(pilot.ground){pilot.vy=7;pilot.ground=false}break
 case 'KeyK':if(pilot.dashWait<=0){pilot.dash=.28;pilot.dashWait=.9}break
 case 'KeyJ':if(pilot.swing<=0){pilot.swing=.35;enemies.filter(e=>e.hp>0&&near(e.x,e.s,2.7)).forEach(hit)}break
 case 'KeyL':fire();break
 case 'KeyF':if(stage===3&&near(0,70,6.2)){openGate(3);w.vines.forEach(v=>v.visible=false);advance(4);say('符藤已焚除')}break
 case 'KeyE':if(!chest&&near(-4,68,2.7)){chest=true;hp=100;w.chest.o.visible=false;w.chest.b.active=false;say('获得灵露 · 生命已恢复')}
 else if(stage===6&&near(0,81,3)){openGate(4);advance(7)}
 else if(stage===7&&near(0,102,3)){advance(8);running=false;document.exitPointerLock?.();main.hidden=false;document.querySelector('h1')!.style.fontSize='clamp(40px,5vw,80px)';document.querySelector('h1')!.textContent='灵舟重新启动';el('desc').textContent='任务完成：成功抵达外城航线';btn.textContent='重新开始';el('hint').textContent=''}break}})
function update(dt:number,t:number){
 pilot.move(dt,keys,w.blocks);shotWait-=dt;noticeTime-=dt
 if(stage===0&&pilot.s>11){openGate(0);advance(1)}
 if(stage===1&&enemies.slice(0,2).every(e=>e.hp<=0)){openGate(1);advance(2)}
 if(stage===4&&enemies[2].hp<=0)advance(5)
 for(const [i,e] of enemies.entries()){if(e.hp<=0)continue
 const d=Math.hypot(e.x-pilot.x,e.s-pilot.s)
 if((i===2?stage===4&&pilot.s>70:stage===1&&pilot.s>20)&&d<15){
 if(d>1.45){e.x+=(pilot.x-e.x)/d*1.65*dt;e.s+=(pilot.s-e.s)/d*1.65*dt}
 e.attack-=dt;if(e.attack<=0&&d<2.2){e.warn=.48;e.attack=1.75}
 if(e.warn>0){e.warn-=dt;if(e.warn<=0&&d<2.3&&pilot.dash<=0){hp-=15;say('受到冲击 · 按 K 闪避')}}}
 e.g.position.set(e.x,height(e.s)+1.2+Math.sin(t*3+i)*.13,-e.s);e.g.rotation.y=t*1.5;e.eye.scale.setScalar(e.warn>0?1.65:1)}
 for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.life-=dt;b.m.position.addScaledVector(b.v,dt)
 const touches=(o:T.Object3D,r:number)=>b.m.position.distanceTo(o.position)<r
 if(stage===2&&pilot.s>51&&touches(w.target,.95)){openGate(2);w.target.visible=false;advance(3);b.life=0}
 else if(stage===5&&touches(w.core,1.4)){advance(6);b.life=0}
 else{const e=enemies.find(e=>e.hp>0&&touches(e.g,.95));if(e){hit(e);b.life=0}}
 if(b.life<=0){scene.remove(b.m);b.m.geometry.dispose();(b.m.material as T.Material).dispose();bolts.splice(i,1)}}
 if(hp<=0||pilot.y< -13){pilot.s=[2,21,54,64,72,72,72,88][stage];pilot.x=0;pilot.y=height(pilot.s);pilot.vy=0;hp=100;say('已返回区域检查点')}
 const zone=pilot.s<20?0:pilot.s<48?1:pilot.s<71?2:pilot.s<96?3:4
 el('zone').textContent='ABCDD'[zone]+' 区　／　'+names[zone];el('task').textContent=tasks[stage];el('hp').textContent='生命　'+hp+' / 100'
 el('hint').textContent=noticeTime>0?notice:!chest&&near(-4,68,2.7)?'E　开启灵物箱':tips[stage]
 const cargo=pilot.s>52&&pilot.s<75,dist=cargo?2.7:5
 const aim=new T.Vector3(pilot.x,pilot.y+1.35,-pilot.s)
 cam.position.copy(aim).add(new T.Vector3(-Math.sin(pilot.yaw)*dist,cargo?.58:1+pilot.pitch*dist,Math.cos(pilot.yaw)*dist));cam.position.y=Math.max(cam.position.y,height(-cam.position.z)+.5);if(cargo)cam.position.x=T.MathUtils.clamp(cam.position.x,-5.5,5.5);cam.lookAt(aim)}
function frame(now:number){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.033),t=now/1000;last=now
 if(running)update(dt,t);else if(stage===0&&btn.textContent?.startsWith('登')){cam.position.set(24+Math.sin(t*.1)*1.5,13,21);cam.lookAt(-7,1,-23);pilot.model.position.set(0,0,-2);enemies.forEach(e=>e.g.position.set(e.x,height(e.s)+1.2,-e.s))}
 w.core.rotation.y+=dt;w.spins.forEach((r,i)=>r.rotation.z+=dt*(i+1)*.25);renderer.render(scene,cam)}
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}resize();onresize=resize;requestAnimationFrame(frame)


