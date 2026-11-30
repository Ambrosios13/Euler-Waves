import {createStroke} from './strokes.js';
import {surfaceBound,phasorBound} from './render-math.js';
import * as THREE from 'three';
import {sample,components,interference} from './waves.js';
import {surfaceSettings} from './sampling.js';
import {getPalette,componentColor} from './palettes.js';

// The complex trajectory and surface are mathematical views, not additional EM fields.
export function createExplorer(scene,state){
  const group=new THREE.Group();scene.add(group);
  const count=8192,positions=new Float32Array((count+1)*3),colors=new Float32Array((count+1)*3);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const color=new THREE.Color(),low=new THREE.Color(),middle=new THREE.Color(),high=new THREE.Color();
  const stroke=createStroke(count,{vertexColors:true}),curve=stroke.line;curve.frustumCulled=false;group.add(curve);
  const res=128,meshGeo=new THREE.PlaneGeometry(24,24,res,res);meshGeo.rotateX(-Math.PI/2);const meshColors=new Float32Array(meshGeo.attributes.position.count*3);meshGeo.setAttribute('color',new THREE.BufferAttribute(meshColors,3));
  const surface=new THREE.Mesh(meshGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.08,side:THREE.DoubleSide}));surface.frustumCulled=false;group.add(surface);
  const canvas=document.querySelector('#phasor'),ctx=canvas.getContext('2d');
  let lastDraw=0,lastGeometry='';
  function recolor(){const p=getPalette();for(let i=0;i<=count;i++){color.set(componentColor(i/count*6,p));color.toArray(colors,i*3);}geo.attributes.color.needsUpdate=true;stroke.colors(colors);low.set(p.electric);middle.set(p.raised);high.set(p.magnetic);lastDraw=-Infinity;lastGeometry='';}
  recolor();
  function panel(time,now){if(now-lastDraw<50)return;lastDraw=now;const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);const w=Math.max(1,rect.width),h=240;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==h*dpr){canvas.width=Math.round(w*dpr);canvas.height=h*dpr;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const parts=components(0,time,state),bound=phasorBound(state,document.querySelector('#phasor-auto').checked),scale=Math.min(w*.38,85)/bound,cx=w/2,cy=h/2;
    const palette=getPalette();ctx.strokeStyle=palette.line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(18,cy);ctx.lineTo(w-18,cy);ctx.moveTo(cx,16);ctx.lineTo(cx,h-16);ctx.stroke();ctx.fillStyle=palette.muted;ctx.font='12px monospace';ctx.fillText('Re',w-30,cy-8);ctx.fillText('Im',cx+8,22);document.querySelector('#phasor-scale').textContent=(document.querySelector('#phasor-auto').checked?'Escala automática':'Escala fixa')+' · raio de referência: '+bound.toFixed(2)+' u.r.';ctx.beginPath();ctx.arc(cx,cy,bound*scale,0,2*Math.PI);ctx.stroke();
    let re=0,im=0;for(let n=0;n<parts.length;n++){const p=parts[n],x=cx+re*scale,y=cy-im*scale;ctx.strokeStyle=componentColor(n,palette)+'40';ctx.beginPath();ctx.arc(x,y,p.amplitude*scale,0,Math.PI*2);ctx.stroke();re+=p.re;im+=p.im;ctx.strokeStyle=componentColor(n,palette);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx+re*scale,cy-im*scale);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(cx+re*scale,cy-im*scale,3,0,Math.PI*2);ctx.fill();}
    ctx.setLineDash([4,4]);ctx.strokeStyle=palette.magnetic;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+re*scale,cy-im*scale);ctx.stroke();ctx.setLineDash([]);
    document.querySelector('#complex-value').textContent=`${re.toFixed(2)} ${im<0?'−':'+'} ${Math.abs(im).toFixed(2)}i`;
    document.querySelector('#magnitude').textContent=Math.hypot(re,im).toFixed(2);
    document.querySelector('#argument').textContent=Math.hypot(re,im)<1e-10?'indefinido':(Math.atan2(im,re)*180/Math.PI).toFixed(1)+'°';
  }
  function update(mode,time,now){if(!['em','complex','interference'].includes(mode)){group.visible=false;return;}group.visible=mode!=='em';curve.visible=mode==='complex';surface.visible=mode==='interference';
    const depth=Number(document.querySelector('#complex-depth').value),key=mode+time+JSON.stringify(state)+depth,changed=key!==lastGeometry;lastGeometry=key;surface.material.wireframe=document.querySelector('#surface-style').value==='wire';
    if(curve.visible&&changed){for(let i=0;i<=count;i++){const u=i/count*Math.PI*4,[re,im]=sample(u,time,state);positions[i*3]=re*3;positions[i*3+1]=im*3;positions[i*3+2]=(i/count-.5)*depth;}geo.attributes.position.needsUpdate=true;stroke.update(positions);}
    if(surface.visible&&changed){const p=meshGeo.attributes.position;const max=surfaceBound(state);
      // Bound the highest spatial frequency to the mesh sampling rate.
      const surfaceState=surfaceSettings(state);
      for(let i=0;i<p.count;i++){const value=interference(p.getX(i)*.65,p.getZ(i)*.65,time,surfaceState);p.setY(i,value*1.7);color.copy(middle).lerp(value<0?low:high,Math.min(1,Math.abs(value/max)));color.toArray(meshColors,i*3);}p.needsUpdate=true;meshGeo.attributes.color.needsUpdate=true;surface.material.wireframe=document.querySelector('#surface-style').value==='wire';meshGeo.computeVertexNormals();
      document.querySelector('#surface-note').textContent=`Superfície: ${surfaceState.depth} camadas exibidas de ${state.depth} camadas · escala de cor: ±${max.toFixed(2)} u.r.; fasores e barras mostram a onda base completa, antes desse corte`;
    }panel(time,now);
  }
  return {update,recolor};
}
