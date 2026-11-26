import test from 'node:test';
import assert from 'node:assert/strict';
import {fields,sample,interference,C} from './dist/waves.js';
import {highestFrequency,waveSegments,surfaceSettings,visualRate,spatialScale} from './dist/sampling.js';
const base={amplitude:1.3,depth:4,ratio:1.7,decay:.6,phase:.4,twist:.8,polarization:'linear'};
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);
test('Faraday and Ampere-Maxwell hold for every polarization and multiscale sum',()=>{
 for(const polarization of ['linear','circular','elliptic'])for(const ratio of [1,1.7,2.5])for(const depth of [1,7]){
  const s={...base,polarization,ratio,depth},h=1e-5/highestFrequency(s);
  for(const [x,t] of [[.2,.7],[1.3,.4],[-.8,1.1]]){
   const xp=fields(x+h,t,s),xm=fields(x-h,t,s),tp=fields(x,t+h,s),tm=fields(x,t-h,s);
   const dx=k=>(xp[k]-xm[k])/(2*h),dt=k=>(tp[k]-tm[k])/(2*h);
   // B returned by fields is cB, with ξ=k₀x and τ=ω₀t.
   close(dt('ey'),-dx('bz'));close(dt('ez'),dx('by'));
   close(dt('by'),dx('ez'));close(dt('bz'),-dx('ey'));
  }
 }
});
test('scalar interference satisfies the two-dimensional wave equation',()=>{
 const h=1e-4,x=.3,z=.8,t=.4,s=base,f=(x,z,t)=>interference(x,z,t,s),v=f(x,z,t);
 const dtt=(f(x,z,t+h)-2*v+f(x,z,t-h))/h**2;
 const lap=(f(x+h,z,t)+f(x-h,z,t)+f(x,z+h,t)+f(x,z-h,t)-4*v)/h**2;
 close(dtt,lap,2e-5);
});
test('fixed physical viewport maps doubled frequency to half the wavelength',()=>{
 const s={...base,depth:1,phase:0},a=spatialScale(6,6,true),b=spatialScale(6+Math.log10(2),6,true);
 close(b,2*a);close(C/2e6,(C/1e6)/2);
 close(sample(Math.PI*b,0,s)[0],s.amplitude);
 close(sample(Math.PI*a,0,s)[0],-s.amplitude);
 close(spatialScale(9,6,false),1);
});
test('spatial and temporal sampling budgets cover all supported extremes',()=>{
 for(const ratio of [1,1.05,1.7,2.5])for(const depth of [1,4,7]){
  const s={...base,ratio,depth},q=highestFrequency(s);
  assert.ok(waveSegments(s,8)/(8*q)>=16);
  assert.ok(8192/(2*q)>=16); // complex curve: two base cycles
  const clipped=surfaceSettings(s),qSurface=highestFrequency(clipped);
  assert.ok(2*Math.PI/(qSurface*(24/128)*.65)>=16);
  assert.ok(visualRate(2,q)*q*.05<=Math.PI/8+1e-12);
 }
});
test('individual circular components do not imply a circular total',()=>{
 const s={...base,polarization:'circular',depth:2,ratio:2};
 const radii=Array.from({length:100},(_,i)=>Math.hypot(...sample(0,i/10,s)));
 assert.ok(Math.max(...radii)-Math.min(...radii)>.5);
});
