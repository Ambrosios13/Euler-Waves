import {buildFlower,buildLabyrinth,buildWaves} from './sculpture-math.js';
self.onmessage=({data:{mode,phase,s,key,identity}})=>{
 try{
  const data=mode==='harmonicFlower'?buildFlower(phase,s.petals):mode==='labyrinth'?buildLabyrinth(phase,s.level):buildWaves(phase,s.directions,s.span??3);
  const positions=new Float32Array(data.points.length*3),values=new Float32Array(data.points.length);
  data.points.forEach((p,i)=>{positions.set(p.slice(0,3),i*3);values[i]=p[3];});
  const indices=new Uint32Array(data.faces.flat());
  self.postMessage({key,identity,positions,values,indices,cyclic:data.cyclic},[positions.buffer,values.buffer,indices.buffer]);
 }catch(error){self.postMessage({key,identity,error:error.message});}
};
