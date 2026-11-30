export const WORLD_SCALE=4;
export function worldLayout(mode,s={}){
 const span=Math.max(1,Math.min(5,Math.round(s.span??3)));
 if(mode==='labyrinth')return {span,layers:span,half:[Math.PI*span*4,Math.PI*span*4,Math.PI*span*4],spawn:[3,3,3]};
 const layers=Math.max(1,Math.min(5,Math.round(s.layers??3)));
 return {span,layers,half:[4.1*span*4,((layers-1)*3.5+4)*4,4.1*span*4],spawn:[0,layers===1?12:layers%2?14:0,0]};
}
export function instanceOffsets(mode,s={}){
 const layout=worldLayout(mode,s),out=[];
 if(mode==='labyrinth'){
  for(let x=0;x<layout.span;x++)for(let y=0;y<layout.span;y++)for(let z=0;z<layout.span;z++)out.push([x,y,z].map(v=>(v-(layout.span-1)/2)*2*Math.PI));
 }else for(let i=0;i<layout.layers;i++)out.push([0,(i-(layout.layers-1)/2)*7,0]);
 return out;
}
export function navigate(position,input,yaw,pitch,speed,dt,half){
 const {forward=0,side=0,vertical=0}=input;
 const d=[-Math.sin(yaw)*Math.cos(pitch)*forward+Math.cos(yaw)*side,Math.sin(pitch)*forward+vertical,-Math.cos(yaw)*Math.cos(pitch)*forward-Math.sin(yaw)*side];
 const length=Math.hypot(...d),step=Math.max(0,speed)*Math.max(0,Math.min(.05,dt));
 return position.map((p,i)=>Math.max(-half[i]+.4,Math.min(half[i]-.4,p+(length?d[i]/length*step:0))));
}
