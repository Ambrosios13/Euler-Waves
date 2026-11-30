import {worldLayout} from './navigation-math.js';
import {createStroke} from './strokes.js';
import {squareReference} from './render-math.js';
import * as THREE from 'three';
import {patternModes as curveModes,patternPoint} from './patterns.js';
import {sculptureModes,createSculptures} from './sculptures.js';
const patternModes={...curveModes,...sculptureModes};
import {getPalette,componentColor} from './palettes.js';
export {patternModes};
export function createPatternGallery(scene,onChange){
 const sculptures=createSculptures(scene);
 const settings=Object.fromEntries(Object.entries(patternModes).map(([id,m])=>[id,{...m.defaults}]));
 const count=4096,pos=new Float32Array((count+1)*3),colors=new Float32Array((count+1)*3);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const stroke=createStroke(count,{vertexColors:true}),curve=stroke.line;curve.frustumCulled=false;curve.visible=false;scene.add(curve);
 const marker=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial());marker.visible=false;scene.add(marker);
 const reference=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({transparent:true,opacity:.4}));reference.frustumCulled=false;scene.add(reference);let referenceKey='';
 let mode='',signature='';
 function recolor(){sculptures.recolor();reference.material.color.set(getPalette().muted);const c=new THREE.Color();for(let i=0;i<=count;i++){c.set(componentColor(i/count*6));c.toArray(colors,i*3);}geo.attributes.color.needsUpdate=true;stroke.colors(colors);marker.material.color.set(componentColor(3));}
 recolor();
 function select(next){mode=next;const m=patternModes[mode],root=document.querySelector('#pattern-controls');root.replaceChildren();document.querySelector('#pattern-info').hidden=!m;if(!m)return;
 document.querySelector('#pattern-formula').textContent=m.formula;document.querySelector('#pattern-note').textContent=m.note;
 for(const [key,label,min,max,step] of m.controls){const wrap=document.createElement('div');wrap.className='control';const id='pattern-'+key;wrap.innerHTML=`<label for="${id}">${label}<output for="${id}"></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}">`;const input=wrap.querySelector('input'),out=wrap.querySelector('output');input.value=settings[mode][key];out.textContent=settings[mode][key].toFixed(step===1?0:Math.ceil(-Math.log10(step)));input.oninput=()=>{settings[mode][key]=Number(input.value);out.textContent=Number(input.value).toFixed(step===1?0:Math.ceil(-Math.log10(step)));onChange(key);};root.append(wrap);}
 }
 function update(next,time){sculptures.update(next,time,settings[next]);const active=Object.hasOwn(curveModes,next);curve.visible=marker.visible=active;reference.visible=active&&['fourier','torus'].includes(next)&&document.querySelector('#show-reference').checked;if(!active)return;const s=settings[next],key=next+time+JSON.stringify(s);if(key!==signature){for(let i=0;i<=count;i++)pos.set(patternPoint(next,i/count,time,s),i*3);geo.attributes.position.needsUpdate=true;stroke.update(pos);signature=key;}if(reference.visible){const rk=next==='torus'?'torus'+s.tube:'fourier'+time;if(rk!==referenceKey){reference.geometry.dispose();if(next==='torus'){const torus=new THREE.TorusGeometry(5,s.tube,12,64);reference.geometry=new THREE.WireframeGeometry(torus);torus.dispose();}else{reference.geometry=new THREE.BufferGeometry();reference.geometry.setAttribute('position',new THREE.Float32BufferAttribute(squareReference(time),3));}referenceKey=rk;}}marker.position.fromArray(patternPoint(next,(time*.08)%1,time,s));}
 function reset(){for(const [id,m] of Object.entries(patternModes))Object.assign(settings[id],m.defaults);select(mode);}
 return {select,update,recolor,reset,getWorld:next=>worldLayout(next,settings[next]),maxTemporalFrequency:next=>next==='fourier'?2*settings.fourier.terms-1:1};
}
