import {tourSteps,sources,tourIndex,eulerProjection} from './tour-content.js';
import {buildLabyrinth} from './sculpture-math.js';
const $=id=>document.getElementById(id);
let step=0;
function show(index,focus=false){
 step=tourIndex(index);const data=tourSteps[step];
 for(const field of ['category','title','body','formula','question','limit'])$('step-'+field).textContent=data[field];
 $('euler-demo').hidden=step!==0;$('tour-destinations').hidden=step!==3;
 const source=data.source?sources[data.source]:null;$('step-source').hidden=!source;
 if(source){$('step-source').href=source.url;$('step-source').textContent=source.label;}
 $('tour-back').disabled=step===0;$('tour-next').textContent=step===3?'Abrir laboratório':'Próxima etapa';
 $('tour-progress').textContent=`Etapa ${step+1} de ${tourSteps.length}`;
 for(const button of document.querySelectorAll('[data-step]')){if(Number(button.dataset.step)===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
 if(focus)$('step-title').focus({preventScroll:true});
}
for(const button of document.querySelectorAll('[data-step]'))button.addEventListener('click',()=>show(button.dataset.step,true));
$('tour-back').addEventListener('click',()=>show(step-1,true));
$('tour-next').addEventListener('click',()=>{if(step===3)location.assign('lab.html');else show(step+1,true);});
function angle(){const degrees=Number($('tour-angle').value),p=eulerProjection(degrees);
 $('tour-angle-value').textContent=degrees+'°';
 for(const [id,attrs] of [['radius',{x2:p.x,y2:p.y}],['projection',{x1:p.x,y1:p.y,x2:p.waveX,y2:p.y}],['circle-point',{cx:p.x,cy:p.y}],['wave-point',{cx:p.waveX,cy:p.y}]])for(const [key,value] of Object.entries(attrs))$(id).setAttribute(key,value);
}
const path=Array.from({length:181},(_,i)=>{const p=eulerProjection(i*2);return `${i?'L':'M'}${p.waveX.toFixed(2)} ${p.y.toFixed(2)}`;}).join(' ');
$('sine-trace').setAttribute('d',path);$('tour-angle').addEventListener('input',angle);angle();show(0);

// A static, directly computed illustration. No WebGL, CDN or autoplay on the landing.
const canvas=$('hero-geometry'),ctx=canvas.getContext('2d');
if(ctx){
 const geometry=buildLabyrinth(.6,0),yaw=.65,pitch=-.43;
 const rotated=geometry.points.map(([x,y,z])=>{const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=-x*Math.sin(yaw)+z*Math.cos(yaw);return [X,y*Math.cos(pitch)-Z*Math.sin(pitch),y*Math.sin(pitch)+Z*Math.cos(pitch)];});
 const faces=geometry.faces.map(ids=>{const [a,b,c]=ids.map(i=>rotated[i]),u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const length=Math.hypot(...n)||1;n=n.map(x=>x/length);if(n[2]<0)n=n.map(x=>-x);return {ids,depth:(a[2]+b[2]+c[2])/3,light:.32+.68*Math.max(0,n[0]*-.3+n[1]*.5+n[2]*.81)};}).sort((a,b)=>a.depth-b.depth);
 let queued=false;
 function draw(){queued=false;const width=canvas.clientWidth||680,height=canvas.clientHeight||560,dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
 const scale=Math.min(width,height)*.105,screen=rotated.map(p=>[width*.5+p[0]*scale,height*.5-p[1]*scale]);
 for(const face of faces){const tone=Math.max(0,Math.min(1,(face.depth+4)/8)),base=[90+70*tone,170+50*tone,159+25*tone];ctx.fillStyle=`rgb(${base.map(c=>Math.round(c*face.light)).join(',')})`;ctx.beginPath();face.ids.forEach((id,i)=>i?ctx.lineTo(...screen[id]):ctx.moveTo(...screen[id]));ctx.closePath();ctx.fill();}
 }
 const redraw=()=>{if(!queued){queued=true;requestAnimationFrame(draw);}};
 new ResizeObserver(redraw).observe(canvas);redraw();
}
