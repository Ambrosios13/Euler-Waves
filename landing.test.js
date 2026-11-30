import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {tourSteps,sources,tourIndex,eulerProjection} from './dist/tour-content.js';
import {modelContexts,isKnownMode} from './dist/lab-context.js';
const read=name=>readFileSync(new URL('./dist/'+name,import.meta.url),'utf8');
test('landing and laboratory are separate and every local asset/link exists',()=>{
 const landing=read('index.html'),lab=read('lab.html');
 assert.match(landing,/id="tour"/);assert.doesNotMatch(landing,/src="app.js"|three@/);assert.match(lab,/id="stage"/);assert.match(lab,/\.\/#tour/);
 for(const html of [landing,lab])for(const [,target] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(target.startsWith('https:')||target.startsWith('#'))continue;
  const file=target.split(/[?#]/)[0];if(file==='./')continue;
  assert.ok(existsSync(new URL('./dist/'+file,import.meta.url)),target);
 }
 for(const [,mode] of landing.matchAll(/lab\.html\?mode=([\w]+)/g))assert.ok(isKnownMode(mode),mode);
});
test('contexts cover all ten modes and invalid deep links cannot select inherited properties',()=>{
 assert.equal(Object.keys(modelContexts).length,10);
 for(const value of ['constructor','__proto__','<script>',null,''])assert.equal(isKnownMode(value),false);
 for(const value of ['labyrinth','multiwave','harmonicFlower','em'])assert.equal(isKnownMode(value),true);
 for(const entry of [...tourSteps,...Object.values(modelContexts)])if(entry.source)assert.ok(sources[entry.source]);
 assert.equal(tourIndex(-1),0);assert.equal(tourIndex(9),3);assert.equal(tourIndex('invalid'),0);
});
test('Euler illustration preserves the unit-circle projection at cardinal phases',()=>{
 for(const [deg,x,y] of [[0,154,90],[90,90,26],[180,26,90],[270,90,154],[360,154,90]]){const p=eulerProjection(deg);assert.ok(Math.abs(p.x-x)<1e-10);assert.ok(Math.abs(p.y-y)<1e-10);assert.ok(Math.abs(Math.hypot(p.x-90,p.y-90)-64)<1e-10);}
});
test('microtour advances, returns, updates evidence, and opens the laboratory',()=>{
 const html=read('index.html'),elements=new Map();
 function element(id){return {id,hidden:false,disabled:false,value:id==='tour-angle'?'45':'',textContent:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},addEventListener(k,f){this.events[k]=f;},focus(){},getContext(){return null;}};}
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements.set(id,element(id));
 const buttons=Array.from({length:4},(_,i)=>({...element('step'+i),dataset:{step:String(i)}}));
 const doc={getElementById:id=>{assert.ok(elements.has(id),id);return elements.get(id);},querySelectorAll:()=>buttons};
 let destination;
 const code=read('landing.js').replace(/^import .*;\r?\n/gm,'');
 new Function('document','location','tourSteps','sources','tourIndex','eulerProjection','buildLabyrinth',code)(doc,{assign:value=>{destination=value;}},tourSteps,sources,tourIndex,eulerProjection,()=>{});
 const get=id=>elements.get(id),click=id=>get(id).events.click();
 assert.equal(get('tour-back').disabled,true);
 click('tour-next');assert.equal(get('step-source').href,sources.gyroid.url);assert.equal(get('euler-demo').hidden,true);
 click('tour-next');assert.equal(get('step-source').href,sources.waves.url);
 click('tour-next');assert.equal(get('tour-destinations').hidden,false);assert.equal(get('step-source').hidden,true);
 click('tour-next');assert.equal(destination,'lab.html');
 click('tour-back');assert.equal(get('tour-destinations').hidden,true);
 buttons[0].events.click();assert.equal(get('tour-progress').textContent,'Etapa 1 de 4');assert.equal(get('euler-demo').hidden,false);
});
