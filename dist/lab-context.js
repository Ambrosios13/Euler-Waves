import {sources} from './tour-content.js';
export const modelContexts={
 em:{type:'Modelo físico idealizado',text:'Campos transversais de ondas planas no vácuo. B é ampliado por c; o tempo visual é desacelerado. A cena não mostra trajetórias de partículas nem inclui materiais, cargas ou fontes.',source:'em'},
 complex:{type:'Representação matemática',text:'Re Ψ e Im Ψ definem dois eixos; o terceiro separa o parâmetro u. A curva representa uma soma complexa, sem identificar um objeto natural específico.'},
 interference:{type:'Modelo escalar idealizado',text:'A altura mostra a soma de duas famílias de ondas perpendiculares. A superfície não é o campo eletromagnético completo nem uma simulação hidrodinâmica.',source:'waves'},
 lissajous:{type:'Curva paramétrica',text:'Três oscilações definem as coordenadas. A imagem mostra suas relações de frequência e fase, sem representar um organismo ou um objeto natural específico.'},
 spiral:{type:'Curva paramétrica',text:'O raio varia exponencialmente com o ângulo. O preset aproxima a espiral áurea; não afirmamos que uma concha, flor ou outra estrutura natural siga exatamente esta curva.'},
 fourier:{type:'Síntese matemática de um sinal',text:'A soma finita de harmônicos ímpares aproxima uma onda quadrada. A oscilação próxima dos saltos é o fenômeno de Gibbs. A visualização não é uma FFT.',source:'fourier'},
 torus:{type:'Geometria e topologia',text:'A curva percorre um toro. Pares coprimos p,q maiores que 1 formam nós toroidais. A superfície de apoio é uma referência geométrica, sem interpretação física obrigatória.'},
 harmonicFlower:{type:'Construção matemática autoral',text:'Uma soma de harmônicos define pétalas e ondulações. A aparência floral não é evidência de um processo biológico. Não há validação botânica deste modelo.'},
 labyrinth:{type:'Aproximação geométrica com conexão biológica',text:'A fórmula de nível é usada na literatura para aproximar estruturas giroidais em escamas de algumas borboletas. Aqui não reconstruímos uma amostra real. Escala, cores e animação são escolhas gráficas.',source:'gyroid'},
 multiwave:{type:'Modelo escalar idealizado',text:'A interferência tem base física; a altura representa uma soma de ondas ideais. Os andares são cópias para navegação, não pisos sólidos que ondas formariam na natureza.',source:'waves'}
};
export function isKnownMode(value){return typeof value==='string'&&Object.hasOwn(modelContexts,value);}
export function renderContext(mode){const data=modelContexts[mode];if(!data)return;
 document.getElementById('context-type').textContent=data.type;
 document.getElementById('context-text').textContent=data.text;
 const link=document.getElementById('context-source');link.hidden=!data.source;
 if(data.source){link.href=sources[data.source].url;link.textContent=sources[data.source].label;}
}
