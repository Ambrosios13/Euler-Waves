import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {DynamicDrawUsage} from 'three';
const strokes=[];
export function createStroke(capacity,{color=0xffffff,vertexColors=false}={}){
 const geometry=new LineSegmentsGeometry();geometry.setPositions(new Float32Array(capacity*6));
 const material=new LineMaterial({color,vertexColors,linewidth:2.4});
 if(vertexColors)geometry.setColors(new Float32Array(capacity*6));
 geometry.attributes.instanceStart.data.setUsage(DynamicDrawUsage);
 geometry.instanceCount=0;
 const line=new LineSegments2(geometry,material);line.frustumCulled=false;strokes.push(line);
 function update(points,segments=points.length/3-1){
  const data=geometry.attributes.instanceStart.data;
  for(let i=0;i<segments;i++)for(let j=0;j<6;j++)data.array[i*6+j]=points[i*3+j];
  data.needsUpdate=true;geometry.instanceCount=segments;
 }
 function colors(values){const data=geometry.attributes.instanceColorStart.data;for(let i=0;i<capacity;i++)for(let j=0;j<6;j++)data.array[i*6+j]=values[i*3+j];data.needsUpdate=true;}
 return {line,update,colors};
}
export function strokeWidth(width){for(const line of strokes)line.material.linewidth=width;}
