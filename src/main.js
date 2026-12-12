import * as THREE from 'three';
import './style.css';

const root=document.querySelector('#game-root');
const scene=new THREE.Scene();
scene.background=new THREE.Color('#9ed9f5');
scene.fog=new THREE.Fog('#9ed9f5',32,78);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,150);
camera.position.set(0,8,12);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x65718e,2));
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(-8,15,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat('#72c58c'));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
function box(x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function cylinder(x,y,z,r,h,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,20),mat(color));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function textSprite(label,color='#ffffff'){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#141a36dd';ctx.beginPath();ctx.roundRect(8,8,496,112,24);ctx.fill();ctx.fillStyle=color;ctx.font='bold 46px Arial';ctx.textAlign='center';ctx.fillText(label,256,78);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(3.4,.85,1);return s}
for(let i=-2;i<=2;i++){box(i*5,.08,-9,4.4,.16,4.4,'#d7d7e8');box(i*5,.2,-9,3.7,.2,3.7,'#b9a5f4');}
box(0,.15,-17,30,.3,2,'#e6d8b9');
for(let i=0;i<8;i++){const x=(i%4)*2.8-4.2,z=-5-Math.floor(i/4)*2.5;box(x,.1,z,1.2,.2,1.2,'#f4d9ed')}
const player=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.75,1.05,.5),mat('#7568ed'));body.position.y=.85;body.castShadow=true;player.add(body);const head=new THREE.Mesh(new THREE.BoxGeometry(.68,.62,.62),mat('#ffd6ad'));head.position.y=1.68;head.castShadow=true;player.add(head);const eyeMat=new THREE.MeshBasicMaterial({color:'#25213a'});for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,10,10),eyeMat);eye.position.set(x,1.73,.32);player.add(eye)}player.position.set(0,0,5);scene.add(player);
const base=box(0,.35,0,5.5,.7,5.5,'#a78bfa');const baseTop=box(0,.74,0,5.1,.12,5.1,'#e9d9ff');const baseLabel=textSprite('YOUR BASE','#c8b8ff');baseLabel.position.set(0,3.4,0);scene.add(baseLabel);
const characterData=[['Bloopi','🫧','#ff85bb',5],['Mango Momo','🥭','#ffbd58',8],['Froggy Pop','🐸','#8ee47b',12],['Cloudini','☁️','#8bd7ff',16],['Puff Panda','🐼','#d4d4e8',20],['Cosmo Bean','🌟','#b38bff',25],['Jelly Jester','🪼','#ff80db',30],['Taco Tornado','🌮','#f5a34e',40]];
const creatures=[];
function makeCreature(data,i){const [name,emoji,color,value]=data;const g=new THREE.Group();const orb=new THREE.Mesh(new THREE.SphereGeometry(.55,20,16),mat(color,.45));orb.position.y=.65;orb.castShadow=true;g.add(orb);const cap=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),mat('#fff0c9'));cap.position.set(0,1.18,0);g.add(cap);const label=textSprite(name,'#fff');label.position.y=2;g.add(label);g.position.set((i%4)*3.4-5.1,0,-4-Math.floor(i/4)*3.3);g.userData={name,emoji,value,collected:false,phase:i};scene.add(g);creatures.push(g)}
characterData.forEach(makeCreature);
const trees=[];for(let i=0;i<18;i++){const x=(Math.random()-.5)*48,z=(Math.random()-.5)*48;if(Math.abs(x)<9&&Math.abs(z)<11)continue;cylinder(x,.7,z,.28,1.4,'#91613f');const crown=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,10),mat(i%2?'#39a66c':'#4dbb7c'));crown.position.set(x,1.9,z);crown.castShadow=true;scene.add(crown)}
const cashEl=document.querySelector('#cash'),countEl=document.querySelector('#count'),inv=document.querySelector('#inventory'),toastEl=document.querySelector('#toast'),missionTitle=document.querySelector('#mission-title'),missionText=document.querySelector('#mission-text');
let cash=0,collection=[],toastTimer;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2200)}
function renderInventory(){inv.innerHTML='';for(let i=0;i<8;i++){const s=document.createElement('div');s.className='slot'+(collection[i]?' filled':'');s.textContent=collection[i]?.emoji||'+';s.title=collection[i]?.name||'Empty slot';inv.appendChild(s)}countEl.textContent=collection.length+' / 8';cashEl.textContent='$'+cash}
renderInventory();
function collectNearby(){for(const c of creatures){if(c.userData.collected)continue;if(player.position.distanceTo(c.position)<1.55){if(collection.length>=8){toast('Your collection is full!');return}c.userData.collected=true;collection.push(c.userData);cash+=c.userData.value;scene.remove(c);renderInventory();missionTitle.textContent='Nice collection!';missionText.textContent='Explore and find another creature.';toast(c.userData.name+' collected · +$'+c.userData.value);return}}}
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const directions={up:['w','arrowup',0,-1],down:['s','arrowdown',0,1],left:['a','arrowleft',-1,0],right:['d','arrowright',1,0]};
for(const [id,[a,b]] of Object.entries(directions)){const btn=document.querySelector('#'+id);btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[a]=keys[b]=true});for(const ev of ['pointerup','pointercancel','pointerleave'])btn.addEventListener(ev,()=>{keys[a]=keys[b]=false})}
const clock=new THREE.Clock();const camTarget=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);const move=new THREE.Vector3((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),0,(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0));if(move.lengthSq()){move.normalize();player.position.addScaledVector(move,dt*6);player.rotation.y=Math.atan2(move.x,move.z)}player.position.x=THREE.MathUtils.clamp(player.position.x,-24,24);player.position.z=THREE.MathUtils.clamp(player.position.z,-24,15);collectNearby();for(const c of creatures)if(!c.userData.collected)c.position.y=Math.sin(clock.elapsedTime*2+c.userData.phase)*.12;camTarget.set(player.position.x*.35,4.5,player.position.z+8);camera.position.lerp(new THREE.Vector3(player.position.x,8,player.position.z+11),dt*2.5);camera.lookAt(player.position.x,0,player.position.z-1);renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
setTimeout(()=>document.querySelector('#loading').classList.add('hidden'),650);
