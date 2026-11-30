import {Color} from 'three';
// Analytic displacement and derivatives keep a large wave world animated on the GPU.
export function animateWaveMaterial(material){
 const uniforms={waveEnabled:{value:0},wavePhase:{value:0},waveCount:{value:7},waveLow:{value:new Color()},waveMid:{value:new Color()},waveHigh:{value:new Color()}};
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=`uniform float waveEnabled, wavePhase, waveCount;
uniform vec3 waveLow, waveMid, waveHigh;
vec3 waveSample(vec2 p){
 float h=0.0,dx=0.0,dz=0.0;
 for(int j=0;j<11;j++){if(float(j)>=waveCount)break;
 float a=6.283185307179586*float(j)/waveCount;
 vec2 d=vec2(cos(a),sin(a));float theta=3.2*dot(p,d)-wavePhase+0.7*sin(3.0*a);
 h+=cos(theta);dx-=3.2*d.x*sin(theta);dz-=3.2*d.y*sin(theta);}
 return vec3(h,dx,dz)/waveCount;
}
`+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
if(waveEnabled>0.5){vec3 w=waveSample(position.xz);objectNormal=normalize(vec3(-2.5*w.y,1.0,-2.5*w.z));}`);
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
if(waveEnabled>0.5){transformed.y=2.5*waveSample(position.xz).x;}`);
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_COLOR
if(waveEnabled>0.5){float h=waveSample(position.xz).x;vColor.rgb=h<0.0?mix(waveMid,waveLow,-h):mix(waveMid,waveHigh,h);}
#endif`);
 };
 return uniforms;
}
