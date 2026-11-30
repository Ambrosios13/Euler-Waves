import {WORLD_SCALE,instanceOffsets} from './navigation-math.js';
import {animateWaveMaterial} from './wave-material.js';
import * as THREE from 'three';
import {getPalette,componentColor} from './palettes.js';

export const sculptureModes={
 harmonicFlower:{title:'Flor harmônica',description:'Harmônicos moldam pétalas e ondulações de uma superfície polar. A fase transforma a forma; arraste para explorar o volume.',formula:'r = v[3 + cos(pu + θ) + 0,3 cos(3pu − θ)]; x = r cos(u + 0,65v); z = r sen(u + 0,65v); y = 1,2(1−v)² + 0,8v² sen(pu + θ) − 0,3',legend:'Cor · parâmetro angular u | superfície paramétrica',defaults:{petals:7,phase:.6},controls:[['petals','Pétalas p',3,11,1],['phase','Fase θ₀ · rad',0,6.28,.01]],note:'u ∈ [0,2π], v ∈ [0,1]; θ = θ₀ + 0,35τ. Uma soma finita de harmônicos define o raio e a altura. A malha tem 576 divisões angulares. Cores indicam u, não energia. Coordenadas ampliadas por 1,7 na cena.'},
 labyrinth:{title:'Labirinto trigonométrico',description:'Uma equação implícita cria passagens e túneis. O nível seleciona a superfície; a fase desloca o padrão dentro do recorte.',formula:'sen(X) cos(Y) + sen(Y) cos(Z) + sen(Z) cos(X) = ℓ',legend:'Cor · altura dentro de cada célula | superfície de nível',defaults:{level:0,phase:.6,span:3},controls:[['span','Extensão · células por eixo',1,5,2],... [['level','Nível ℓ',-.9,.9,.01],['phase','Fase θ₀ · rad',0,6.28,.01]]],note:'X=x+θ, Y=y+θ/2, Z=z−0,3θ; θ = θ₀ + 0,35τ. Cada célula cobre [−π,π]³ e se repete por translações de 2π. A extensão inicial tem 3×3×3 células conectadas. Aproximação triangular por tetraedros em 25 células por eixo: pode haver facetas e bordas abertas no recorte. Esta equação trigonométrica não é uma superfície mínima exata. Cor representa altura local; escala gráfica ×4. Navegação por voo livre, sem colisão.'},
 multiwave:{title:'Interferência multidirecional',description:'Ondas planas de mesma frequência chegam de várias direções. A soma forma cristas, vales e regiões de cancelamento.',formula:'H = (1/M) Σ cos[3,2(x cos αⱼ + z sen αⱼ) − θ + 0,7 sen(3αⱼ)]; αⱼ = 2πj/M',legend:'Cor · H negativo / zero / positivo | altura · 2,5H',defaults:{directions:7,phase:.6,span:3,layers:3},controls:[['span','Extensão do campo',1,5,1],['layers','Camadas espaciais',1,5,1],... [['directions','Direções M',3,11,1],['phase','Fase θ₀ · rad',0,6.28,.01]]],note:'j = 0…M−1; θ = θ₀ + 0,35τ. H fica entre −1 e 1, com escala de cores fixa. Cada componente satisfaz a equação escalar de ondas com velocidade 1/3,2 por unidade de θ. O domínio x,z ∈ [−4,1L;4,1L] cresce com a extensão L, mantendo pelo menos 16 intervalos por ciclo. Camadas espaciais são cópias de H deslocadas em y por 7 unidades, não novas ondas físicas. Altura ×2,5, cena ×4. Animação e normais analíticas na GPU. Não representa intensidade eletromagnética.'}
};

export function createSculptures(scene){
 const group=new THREE.Group();group.visible=false;scene.add(group);
 const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.42,metalness:.12});
 const waveUniforms=animateWaveMaterial(material);
 const mesh=new THREE.InstancedMesh(new THREE.BufferGeometry(),material,125);mesh.count=1;mesh.setMatrixAt(0,new THREE.Matrix4());mesh.frustumCulled=false;mesh.scale.setScalar(1.7);group.add(mesh);
 group.add(new THREE.HemisphereLight(0xffffff,0x26344a,2.1));
 const key=new THREE.DirectionalLight(0xffffff,2.7);key.position.set(-8,12,10);group.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,1.1);fill.position.set(9,3,-7);group.add(fill);
 let signature='',current=null,paletteDirty=true,busy=false,identity='',placement='';
 const worker=new Worker(new URL('./sculpture-worker.js',import.meta.url),{type:'module'});
 const note=document.querySelector('#pattern-note');
 function failure(message){busy=false;signature='';note.textContent='Não foi possível gerar a superfície: '+message;}
 worker.onerror=event=>failure(event.message);
 worker.onmessage=({data})=>{
  busy=false;if(data.identity!==identity)return;
  if(data.error){failure(data.error);return;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(data.positions,3));geo.setIndex(new THREE.BufferAttribute(data.indices,1));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(data.values.length*3),3));geo.computeVertexNormals();
  mesh.geometry.dispose();mesh.geometry=geo;current=data;paletteDirty=true;
 };
 function recolor(){paletteDirty=true;}
 function update(mode,time,s){
  group.visible=Object.hasOwn(sculptureModes,mode);if(!group.visible){identity='';return;}
  // Quantize only the slow shape phase (≤0.02 rad), bounding expensive remeshing.
  const phase=s.phase+Math.floor(time*.35/.02)*.02;waveUniforms.waveEnabled.value=mode==='multiwave'?1:0;waveUniforms.wavePhase.value=s.phase+time*.35;waveUniforms.waveCount.value=s.directions??7;const palette=getPalette();waveUniforms.waveLow.value.set(palette.electric);waveUniforms.waveMid.value.set(palette.raised);waveUniforms.waveHigh.value.set(palette.magnetic);
  const arrangement=mode+':'+JSON.stringify(s);if(placement!==arrangement){const offsets=['labyrinth','multiwave'].includes(mode)?instanceOffsets(mode,s):[[0,0,0]];mesh.count=offsets.length;const matrix=new THREE.Matrix4();offsets.forEach((p,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(...p)));mesh.instanceMatrix.needsUpdate=true;mesh.scale.setScalar(mode==='harmonicFlower'?1.7:WORLD_SCALE);placement=arrangement;}
  material.wireframe=document.querySelector('#surface-style').value==='wire';
  const nextIdentity=mode+':'+JSON.stringify(mode==='multiwave'?{span:s.span,layers:s.layers}:s),next=nextIdentity+':'+(mode==='multiwave'?0:phase);
  if(identity!==nextIdentity){identity=nextIdentity;mesh.visible=false;signature='';}
  if(next!==signature&&!busy){
   busy=true;signature=next;worker.postMessage({mode,phase,s,key:next,identity});
  }
  if(paletteDirty&&current&&current.identity===identity){
   const p=getPalette(),low=new THREE.Color(p.electric),mid=new THREE.Color(p.raised),high=new THREE.Color(p.magnetic),c=new THREE.Color(),colors=mesh.geometry.attributes.color;
   current.values.forEach((value,i)=>{const u=Math.max(0,Math.min(1,value));if(current.cyclic){const v=u*3;const stops=[0,3,6,0],j=Math.min(2,Math.floor(v));c.set(componentColor(stops[j],p)).lerp(new THREE.Color(componentColor(stops[j+1],p)),v-j);}else c.copy(u<.5?low:mid).lerp(u<.5?mid:high,u<.5?u*2:(u-.5)*2);colors.setXYZ(i,c.r,c.g,c.b);});
   colors.needsUpdate=true;paletteDirty=false;mesh.visible=true;
  }
 }
 return {update,recolor};
}
