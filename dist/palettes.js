export const palettes={
  synth:{name:'Synthwave',description:'Rosa elétrico, ciano e violeta em preto azulado.',bg:'#0c0818',panel:'#171026',raised:'#281c40',line:'#51406e',text:'#f9edff',muted:'#c5b1db',electric:'#ff91e0',magnetic:'#66e7ff',third:'#dfc0ff',stage:'#351a50',ink:'#240c20',light:false},
  acid:{name:'Ácido',description:'Lima e violeta em um fundo quase preto.',bg:'#10120a',panel:'#191e12',raised:'#2a321c',line:'#4c5940',text:'#f4f9e9',muted:'#b4c4a1',electric:'#d3ff63',magnetic:'#d6acff',third:'#7fffe1',stage:'#303e18',ink:'#192406',light:false},
  ember:{name:'Brasa',description:'Coral incandescente, ouro e rosa sobre vinho escuro.',bg:'#190c10',panel:'#291419',raised:'#3d2027',line:'#65424a',text:'#fff1ea',muted:'#d0b1b3',electric:'#ffab8e',magnetic:'#ffdf87',third:'#ffa7d4',stage:'#50232c',ink:'#31120b',light:false},
  mono:{name:'Prata',description:'Gradações de prata e cinza, sem matizes saturados.',bg:'#101113',panel:'#1b1d20',raised:'#303338',line:'#53575e',text:'#f5f6f8',muted:'#b5bac2',electric:'#f0f2f5',magnetic:'#acb4c0',third:'#cdd2db',stage:'#363a42',ink:'#171a20',light:false},
  forest:{name:'Floresta',description:'Menta, pêssego e dourado sobre verde profundo.',bg:'#09140f',panel:'#12271d',raised:'#1e3b2d',line:'#3e6651',text:'#eefbf0',muted:'#acc9b7',electric:'#8bf0b1',magnetic:'#ffc59b',third:'#e5ed9b',stage:'#234f36',ink:'#0d2a19',light:false},
  porcelain:{name:'Porcelana',description:'Fundo rosado claro com ameixa e azul-petróleo.',bg:'#fbf0f5',panel:'#fffafd',raised:'#f0dfe9',line:'#c7a8b9',text:'#322135',muted:'#735269',electric:'#8d286a',magnetic:'#006b7d',third:'#6540a0',stage:'#ead5e8',ink:'#ffffff',light:true},
  botanical:{name:'Jardim',description:'Verde-claro com tinta esmeralda e terracota.',bg:'#edf6ef',panel:'#fafffb',raised:'#dcece1',line:'#a0bca9',text:'#18392a',muted:'#486b57',electric:'#086c48',magnetic:'#a4402c',third:'#5e4f9e',stage:'#cfe4d8',ink:'#ffffff',light:true},
  aurora:{name:'Aurora',description:'Verde-água e âmbar sobre azul profundo.',bg:'#090e14',panel:'#111d29',raised:'#192a38',line:'#344957',text:'#edf4f7',muted:'#a4b6c6',electric:'#70f3dd',magnetic:'#ffad76',third:'#c9a0ff',stage:'#183744',ink:'#08221e',light:false},
  nebula:{name:'Nebulosa',description:'Lilás e rosa em um laboratório violeta.',bg:'#110d1c',panel:'#1c152c',raised:'#2b2040',line:'#514263',text:'#f4efff',muted:'#bcaccf',electric:'#c3a0ff',magnetic:'#ff99cb',third:'#84e9f5',stage:'#342147',ink:'#201035',light:false},
  solar:{name:'Solar',description:'Dourado e azul sobre grafite quente.',bg:'#16120f',panel:'#231c17',raised:'#34291e',line:'#5c4938',text:'#fff4e5',muted:'#c6b5a0',electric:'#ffd073',magnetic:'#85caff',third:'#ff9791',stage:'#3d2c1a',ink:'#302008',light:false},
  ocean:{name:'Abissal',description:'Azul glacial e coral em tons oceânicos.',bg:'#07131a',panel:'#0b222d',raised:'#15323e',line:'#335663',text:'#eaf8fc',muted:'#9dbfcd',electric:'#79ccff',magnetic:'#ffad9c',third:'#8bf4c6',stage:'#124454',ink:'#092331',light:false},
  paper:{name:'Luz',description:'Fundo claro com azul e magenta para leitura.',bg:'#f1f5fa',panel:'#ffffff',raised:'#e4ebf5',line:'#afbed0',text:'#17253b',muted:'#4d6079',electric:'#075eb0',magnetic:'#ac246b',third:'#087a69',stage:'#d6e4f5',ink:'#ffffff',light:true}
};
export function resolvePalette(id){return Object.hasOwn(palettes,id)?id:'aurora';}
let selected='aurora';
try{selected=resolvePalette(localStorage.getItem('euler-palette'));}catch{}
export function getPalette(){return palettes[selected];}
export function componentColor(n,p=getPalette()){
  const stops=[p.electric,p.third,p.magnetic],t=Math.max(0,Math.min(6,n))/3,i=Math.min(1,Math.floor(t)),f=t-i;
  const a=stops[i].slice(1),b=stops[i+1].slice(1);
  return '#'+[0,2,4].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-f)+parseInt(b.slice(k,k+2),16)*f).toString(16).padStart(2,'0')).join('');
}
export function initPalettes(){
  const root=document.querySelector('#palette-options');
  if(!root)return;
  for(const [id,p] of Object.entries(palettes)){const button=document.createElement('button');button.type='button';button.dataset.palette=id;button.setAttribute('aria-label',`${p.name}: ${p.description}`);button.innerHTML=`<span class="palette-swatches" aria-hidden="true"><i style="background:${p.bg}"></i><i style="background:${p.electric}"></i><i style="background:${p.magnetic}"></i></span><span>${p.name}</span>`;button.onclick=()=>apply(id);root.append(button);}
  function apply(id){selected=resolvePalette(id);const p=getPalette();for(const key of ['bg','panel','raised','line','text','muted','electric','magnetic','third','stage','ink'])document.documentElement.style.setProperty('--'+key,p[key]);document.documentElement.style.setProperty('--cyan',p.electric);document.documentElement.style.setProperty('--orange',p.magnetic);document.documentElement.style.colorScheme=p.light?'light':'dark';document.documentElement.dataset.palette=selected;document.querySelector('meta[name="theme-color"]').content=p.bg;for(const b of root.children)b.setAttribute('aria-pressed',String(b.dataset.palette===selected));document.querySelector('#palette-description').textContent=p.description;try{localStorage.setItem('euler-palette',selected);}catch{}window.dispatchEvent(new CustomEvent('palettechange',{detail:p}));}
  apply(selected);
  const filter=document.querySelector('#palette-filter');
  if(filter)filter.onchange=()=>{for(const b of root.children){const p=palettes[b.dataset.palette];b.hidden=filter.value!=='all'&&(filter.value==='light')!==p.light;}};
}
