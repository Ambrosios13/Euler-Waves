import {highestFrequency,surfaceSettings} from './sampling.js';
export function amplitudeBound(s){let sum=0;for(let n=0;n<s.depth;n++)sum+=s.amplitude*s.decay**n;return sum;}
export function surfaceBound(s){return Math.max(.01,amplitudeBound(surfaceSettings(s)));}
// At least 16 intervals per fastest cycle; hide when the diagram would be overcrowded.
export function ribCount(s,cycles=4){const needed=16*cycles*highestFrequency(s);if(needed>512)return 0;return 2**Math.ceil(Math.log2(Math.max(64,needed)))+1;}
export function phasorBound(s,automatic){return automatic?Math.max(.5,amplitudeBound(s)):amplitudeBound({...s,amplitude:2.5,depth:7,decay:.8});}
export function squareReference(time){
 const start=-2*Math.PI,end=2*Math.PI,points=[];let u=start;
 while(u<end-1e-10){const k=Math.floor((u-time)/Math.PI+1e-10),next=Math.min(end,time+(k+1)*Math.PI),y=3*(k%2===0?1:-1);points.push(u*1.7,y,0,next*1.7,y,0);u=next;}
 return points;
}
