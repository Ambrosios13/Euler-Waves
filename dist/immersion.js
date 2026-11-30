import * as THREE from 'three';
import {navigate} from './navigation-math.js';

export function createImmersion({camera,orbit,scene,canvas,getWorld,onExit}){
 const $=id=>document.getElementById(id),keys=new Set(),held=new Set();
 let active=false,yaw=0,pitch=0,drag=null,oldProjection=null,locked=false;
 const lamp=new THREE.PointLight(0xffffff,12,70,1);camera.add(lamp);scene.add(camera);
 lamp.visible=false;
 const movementKeys=new Set(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
 function clear(){keys.clear();held.clear();drag=null;}
 function recenter(){const world=getWorld();camera.position.fromArray(world.spawn);yaw=0;pitch=-.1;camera.rotation.set(pitch,yaw,0,'YXZ');clear();}
 function exit(){if(!active)return;active=false;clear();if(document.pointerLockElement===canvas)document.exitPointerLock();document.body.classList.remove('immersive-mode');orbit.enabled=true;lamp.visible=false;camera.fov=oldProjection.fov;camera.near=oldProjection.near;camera.updateProjectionMatrix();$('immersive-enter').setAttribute('aria-pressed','false');onExit();$('immersive-enter').focus();}
 function enter(){if(active)return;active=true;oldProjection={fov:camera.fov,near:camera.near};orbit.enabled=false;camera.fov=75;camera.near=.035;camera.far=800;camera.updateProjectionMatrix();lamp.visible=true;document.body.classList.add('immersive-mode');$('immersive-enter').setAttribute('aria-pressed','true');recenter();$('immersive-exit').focus();}
 $('immersive-enter').addEventListener('click',enter);
 $('immersive-exit').addEventListener('click',exit);
 $('immersive-recenter').addEventListener('click',recenter);
 $('immersive-pause').addEventListener('click',()=>$('pause').click());
 $('immersive-lock').addEventListener('click',()=>{if(!canvas.requestPointerLock){$('immersive-help').textContent='Arraste a cena para olhar; use os botões para navegar.';return;}try{const request=canvas.requestPointerLock();request?.catch(()=>{$('immersive-help').textContent='Use o arraste para olhar. A captura do mouse não está disponível.';});}catch{$('immersive-help').textContent='Use o arraste para olhar.';}});
 document.addEventListener('pointerlockerror',()=>{$('immersive-help').textContent='Use o arraste para olhar; a navegação continua disponível.';});
 document.addEventListener('pointerlockchange',()=>{const next=document.pointerLockElement===canvas;if(locked&&!next&&active)exit();locked=next;clear();});
 document.addEventListener('keydown',e=>{
  if(!active)return;if(e.code==='Escape'){exit();return;}
  if(e.target.closest('input,select,textarea'))return;
  if(movementKeys.has(e.code)){e.preventDefault();keys.add(e.code);}
 });
 document.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 function look(dx,dy){yaw-=dx*.003;pitch=Math.max(-1.48,Math.min(1.48,pitch-dy*.003));camera.rotation.set(pitch,yaw,0,'YXZ');}
 document.addEventListener('mousemove',e=>{if(active&&document.pointerLockElement===canvas)look(e.movementX,e.movementY);});
 canvas.addEventListener('pointerdown',e=>{if(!active||document.pointerLockElement===canvas)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!active||!drag||drag.id!==e.pointerId)return;look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
 for(const button of document.querySelectorAll('[data-flight]')){
  button.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();held.add(button.dataset.flight);button.setPointerCapture(e.pointerId);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>held.delete(button.dataset.flight));
  button.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();held.add(button.dataset.flight);}});
  button.addEventListener('keyup',()=>held.delete(button.dataset.flight));button.addEventListener('blur',()=>held.delete(button.dataset.flight));
 }
 function update(dt){if(!active)return;const has=(key,action)=>keys.has(key)||held.has(action);
  const forward=Number(has('KeyW','forward')||keys.has('ArrowUp'))-Number(has('KeyS','back')||keys.has('ArrowDown'));
  const side=Number(has('KeyD','right')||keys.has('ArrowRight'))-Number(has('KeyA','left')||keys.has('ArrowLeft'));
  const vertical=Number(has('KeyE','up'))-Number(has('KeyQ','down'));
  const speed=Number($('flight-speed').value)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?2.5:1);
  camera.position.fromArray(navigate(camera.position.toArray(),{forward,side,vertical},yaw,pitch,speed,dt,getWorld().half));
  $('flight-position').textContent=camera.position.toArray().map(v=>v.toFixed(1)).join(' · ');
  $('immersive-pause').textContent=$('pause').textContent==='Reproduzir'?'Animar formas':'Pausar formas';
 }
 return {get active(){return active;},exit,update,recenter};
}
