import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFlower,buildLabyrinth,buildWaves} from './dist/sculpture-math.js';
test('worker produces transferable geometry and echoes request identity',async()=>{
 let result;
 globalThis.self={postMessage(data,transfer){result=data;assert.equal(transfer.length,3);}};
 try{
  await import('./dist/sculpture-worker.js');
  for(const [mode,s] of [['harmonicFlower',{petals:7}],['labyrinth',{level:0}],['multiwave',{directions:7}]]){
   self.onmessage({data:{mode,s,phase:.6,key:'frame',identity:mode}});
   assert.equal(result.identity,mode);assert.equal(result.key,'frame');assert.ok(!result.error);
   assert.equal(result.positions.length,result.values.length*3);
   assert.ok(result.indices.length>3000);
   assert.ok(result.indices.every(i=>i<result.values.length));
  }
 }finally{delete globalThis.self;}
});
test('flower surface closes its angular seam and responds to phase',()=>{
 const a=buildFlower(.6,11),b=buildFlower(1.6,11);
 for(let row=0;row<=24;row++)for(let c=0;c<3;c++)assert.ok(Math.abs(a.points[row*577][c]-a.points[row*577+576][c])<1e-12);
 assert.notDeepEqual(a.points[1000],b.points[1000]);
 assert.ok(576/(3*11+1)>=16);
});
test('multidirectional height and colors retain fixed signed amplitude bounds',()=>{
 for(const count of [3,7,11]){const {points}=buildWaves(.7,count);for(const [x,y,z,t] of points){assert.ok(Math.abs(y)<=2.5+1e-12);assert.ok(Math.abs(t-(y/2.5+1)/2)<1e-12);assert.ok(Math.abs(x)<=4.1&&Math.abs(z)<=4.1);}}
});
test('implicit mesh follows its trigonometric level within discretization error',()=>{
 for(const level of [-.9,0,.9]){const phase=.6,mesh=buildLabyrinth(phase,level);assert.ok(mesh.faces.length>1000);
 for(const [a,b,c] of mesh.faces)assert.ok(a>=0&&b<mesh.points.length&&c<mesh.points.length);
 for(const [x,y,z,t] of mesh.points){const X=x+phase,Y=y+phase*.5,Z=z-phase*.3;const f=Math.sin(X)*Math.cos(Y)+Math.sin(Y)*Math.cos(Z)+Math.sin(Z)*Math.cos(X);assert.ok(Math.abs(f-level)<.06);assert.ok(t>=0&&t<=1);assert.ok([x,y,z].every(Number.isFinite));}}
});
