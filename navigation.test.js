import test from 'node:test';
import assert from 'node:assert/strict';
import {navigate,worldLayout,instanceOffsets} from './dist/navigation-math.js';
import {buildWaves} from './dist/sculpture-math.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
test('flight is relative to view and diagonal speed is normalized',()=>{
 const bounds=[100,100,100],p=[0,0,0];
 const f=navigate(p,{forward:1},0,0,10,.05,bounds);near(f[2],-.5);near(f[0],0);
 const turned=navigate(p,{forward:1},Math.PI/2,0,10,.05,bounds);near(turned[0],-.5);
 const diagonal=navigate(p,{forward:1,side:1,vertical:1},0,0,10,.05,bounds);near(Math.hypot(...diagonal),.5);
 const up=navigate(p,{vertical:1},0,0,10,.05,bounds);near(up[1],.5);
});
test('flight clamps boundaries and long frame gaps without teleporting',()=>{
 const p=navigate([9.5,0,0],{side:1},0,0,20,10,[10,10,10]);near(p[0],9.6);
 assert.deepEqual(navigate([1,2,3],{},0,0,10,.05,[100,100,100]),[1,2,3]);
 assert.deepEqual(navigate([1,2,3],{forward:1},0,0,10,0,[100,100,100]),[1,2,3]);
});
test('expanded labyrinth tiles preserve the implicit field and fill 27 connected cells',()=>{
 const cells=instanceOffsets('labyrinth',{span:3});assert.equal(cells.length,27);
 const f=(x,y,z)=>Math.sin(x+.6)*Math.cos(y+.3)+Math.sin(y+.3)*Math.cos(z-.18)+Math.sin(z-.18)*Math.cos(x+.6);
 for(const [x,y,z] of cells)near(f(.2+x,.4+y,.7+z),f(.2,.4,.7));
 const w=worldLayout('labyrinth',{span:3});near(w.half[0],12*Math.PI);
 assert.equal(instanceOffsets('labyrinth',{span:5}).length,125);
});
test('wave layers and navigation starts remain inside every supported extent',()=>{
 for(let span=1;span<=5;span++)for(let layers=1;layers<=5;layers++){
  const w=worldLayout('multiwave',{span,layers}),offsets=instanceOffsets('multiwave',{span,layers});assert.equal(offsets.length,layers);
  w.spawn.forEach((v,i)=>assert.ok(Math.abs(v)<w.half[i]));
  for(let i=1;i<offsets.length;i++)near(offsets[i][1]-offsets[i-1][1],7);
 }
});
test('expanded wave domain retains at least 16 intervals per cycle',()=>{
 for(const span of [1,3,5]){const data=buildWaves(.4,7,span),side=Math.sqrt(data.points.length),extent=4.1*span;
  assert.ok(Number.isInteger(side));assert.ok((side-1)/(2*extent*3.2/(2*Math.PI))>=16);
  near(data.points[0][0],-extent);near(data.points.at(-1)[0],extent);
 }
});
