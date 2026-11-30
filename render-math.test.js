import test from 'node:test';
import assert from 'node:assert/strict';
import {ribCount,surfaceBound,phasorBound,squareReference} from './dist/render-math.js';
import {highestFrequency,waveSegments} from './dist/sampling.js';
const base={amplitude:1,depth:4,decay:.8,ratio:2.5};
test('ribs never undersample the fastest component at the actual selected vertices',()=>{
 for(let r=20;r<=50;r++)for(let depth=1;depth<=7;depth++)for(const scale of [.5,1,2]){
  const s={...base,ratio:r/20,depth},cycles=4*scale,n=ribCount(s,cycles),segments=waveSegments(s,cycles);
  if(!n)continue;
  for(let i=1;i<n;i++){const gap=Math.round(i*segments/(n-1))-Math.round((i-1)*segments/(n-1));assert.ok(gap/segments*cycles*highestFrequency(s)<=1/16+1e-12);}
 }
 assert.equal(ribCount(base,8),0); // Former 125-cycle / 100-interval alias.
});
test('hidden surface layers cannot change the color normalization',()=>{
 assert.equal(surfaceBound({...base,depth:2}),surfaceBound({...base,depth:7}));
 assert.equal(surfaceBound({...base,amplitude:0}),.01);
});
test('fixed phasor scale preserves amplitude changes and fits the full control range',()=>{
 const a=phasorBound(base,false),b=phasorBound({...base,amplitude:2},false);
 assert.equal(a,b);assert.ok(a>=2.5*(1-.8**7)/(1-.8)-1e-12);
 assert.equal(phasorBound({...base,amplitude:2},true),2*phasorBound(base,true));
});
test('Fourier reference contains only plateaus, with gaps at discontinuities',()=>{
 for(const time of [0,.3,Math.PI,100]){
  const p=squareReference(time);assert.ok(p.length>0&&p.length<=36);
  for(let i=0;i<p.length;i+=6){const [x1,y1,z1,x2,y2,z2]=p.slice(i,i+6);assert.ok(x2>x1);assert.equal(y1,y2);assert.equal(z1,0);assert.equal(z2,0);assert.equal(y1,3*Math.sign(Math.sin((x1+x2)/3.4-time)));}
 }
});
