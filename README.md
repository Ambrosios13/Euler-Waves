# EULER — Observatório matemático

Laboratório interativo em Three.js com superposição de ondas complexas pela fórmula de Euler, campos elétrico e magnético, polarização linear/circular/elíptica e recursão finita de frequências e amplitudes.

## Interface

A identidade visual usa uma cena ampla à esquerda e uma mesa de controle à direita, com seções recolhíveis para osciladores, visualização e paletas. Em telas menores, o painel fica abaixo da visualização. **Modo foco** amplia a cena e oculta os painéis; o mesmo botão ou a tecla Esc restaura a interface. **Cor & atmosfera** reúne as 12 paletas. A apresentação está centralizada em `dist/studio.css` e as interações da interface em `dist/studio.js`; os modelos matemáticos continuam nos módulos existentes.

O projeto permanece local. Nenhum envio a um novo repositório Git foi realizado.

## Executar

Com Node.js instalado, abra um terminal nesta pasta e execute:

```powershell
npm start
```

Acesse http://localhost:4173. O aplicativo requer WebGL2 e conexão à internet para carregar Three.js 0.180.0 pelo jsDelivr. As fontes externas têm alternativas locais.

## Usar

Arraste a cena para orbitar, role para aproximar. Escolha um preset, ajuste os controles, alterne os campos ou pause a animação. Salvar imagem exporta a cena 3D como PNG.

A frequência usa escala logarítmica. Por padrão, a janela física é fixa e a frequência varia de metade ao dobro da referência: aumentar f₀ encurta λ₀ e aumenta diretamente o número de ciclos desenhados. Desmarque **Fixar janela física** para explorar de 1 Hz a 1 PHz em uma janela que acompanha quatro comprimentos de onda. A velocidade visual é independente do tempo físico, permitindo observar ondas rápidas, e é limitada automaticamente para resolver as componentes de maior frequência. Amplitude em unidades relativas. O campo B é ampliado por c para ser comparável a E.

O modelo soma A rⁿ exp[i(qⁿ(kx − ωt) + φ + nδ)], com δ ajustável (inicialmente 0,35 rad). A recursão finita possui até sete camadas. Não é um solver numérico de Maxwell nem um fractal infinito. As componentes propagam-se no vácuo em +x, com E transversal e B = k̂ × E / c.

## Modos de exploração

- **Campos E / B**: representação eletromagnética original com polarização ajustável.
- **Trajetória complexa**: Re Ψ e Im Ψ formam uma curva; o terceiro eixo separa o parâmetro u entre 0 e 4π. O preset Roseta complexa explora a composição de rotações.
- **Interferência**: uma superfície escalar combina ondas perpendiculares, H = [Re Ψ(x,t) + Re Ψ(z,t; φ+δ)] / 2. As cores codificam a amplitude com sinal. O preset Mar de interferência abre esse modo. O número de camadas desenhadas é limitado pela amostragem da malha e informado na interface.

O painel de fasores mostra as componentes somadas ponta a ponta em x = 0, incluindo módulo e argumento da resultante. A fase é indefinida quando o módulo é zero. As barras representam as amplitudes relativas das componentes do modelo, não uma FFT; componentes com a mesma frequência ainda aparecem separadas. A superfície e a trajetória são explorações matemáticas, não campos eletromagnéticos adicionais.

## Paletas visuais

O seletor **Paleta visual** oferece Aurora (verde-água/âmbar), Nebulosa (lilás/rosa), Solar (dourado/azul), Abissal (azul/coral) e Luz (fundo claro, azul/magenta). A escolha é salva localmente no navegador quando o armazenamento está disponível. Interface, campos E/B, fasores, componentes, trajetória e superfície usam a mesma paleta. A troca preserva os parâmetros e o estado da animação. O PNG inclui o fundo da paleta.

A coleção agora tem **12 paletas**: às cinco originais somam-se Synthwave, Ácido, Brasa, Prata, Floresta, Porcelana e Jardim. O filtro separa nove paletas escuras e três claras. Textos principais, secundários e cores E/B foram verificados com contraste mínimo de 4,5:1 contra o painel de cada paleta; isso não equivale a uma auditoria completa de acessibilidade.

Na superfície, amplitudes negativas usam a cor do campo E e positivas a do campo B; o zero fica em um tom neutro. Essas cores identificam o sinal da superfície escalar, não campos eletromagnéticos adicionais. Os rótulos de E e B permanecem visíveis para que a interpretação não dependa apenas da cor.

## Novas famílias matemáticas

Os modos adicionais usam controles próprios acima da cena. Os painéis eletromagnéticos ficam ocultos nesses modos. Velocidade, pausa, câmera, grade e exportação continuam disponíveis; a cor da curva indica o parâmetro percorrido, não frequência física. A esfera destaca um ponto móvel ao longo da curva.

- **Lissajous 3D:** x = 5 sen(pu + φ + t/3), y = 5 sen(qu), z = 5h sen(ru). Frequências inteiras de 1 a 9 e u entre 0 e 2π; a animação modifica a fase x. A altura pode ser zerada para comparar com a curva plana.
- **Espiral exponencial:** w = 8 exp[b(u−U)] exp[i(u+t)], com U = 2π × voltas; z = h(u/U−1/2). O crescimento controla a expansão radial e o raio externo é normalizado. O preset usa b ≈ 0,30635, próximo de ln(φ)/(π/2), e altura zero. A altura permite uma extensão espacial da espiral plana.
- **Fourier:** soma de até 40 harmônicos ímpares, y = (12/π) Σ sen[(2n+1)(u−t)]/(2n+1). Aproxima uma onda quadrada de amplitude 3 e mostra Gibbs. Não é uma FFT nem uma simulação eletromagnética.
- **Toroide:** w = [5 + a cos(qu+t)] exp(ipu), z = a sen(qu+t). O par 2:3 cria o nó de trevo; pares com divisor comum retrilham a mesma curva. A animação muda a fase da seção.

Referências matemáticas: [Lissajous](https://mathworld.wolfram.com/LissajousCurve.html), [espiral logarítmica](https://mathworld.wolfram.com/LogarithmicSpiral.html).

## Executar verificações

```powershell
npm test
```

Os testes verificam Euler, a soma recursiva, ortogonalidade dos campos e propagação. Documentação do controle orbital: https://threejs.org/docs/pages/OrbitControls.html

## Auditoria matemática

Foram confrontadas as fórmulas, suas coordenadas de renderização e os rótulos. O núcleo matemático é válido, com estas interpretações e correções:

- A soma complexa é uma representação clássica de oscilações, não uma função de onda quântica. Seus componentes têm fₙ = qⁿf₀, kₙ = qⁿk₀ e ωₙ = ckₙ. Com q não inteiro, f₀ não é necessariamente a fundamental da soma: a interface usa **frequência de referência** e **componentes**. O preset anteriormente chamado Pulso harmônico foi renomeado Superposição multiescala; não havia envelope localizado que justificasse chamá-lo de pulso.
- Em coordenadas normalizadas ξ = k₀x e τ = ω₀t, E = (0, Re Ψ, ε Im Ψ), com ε = 0, 1 ou 0,45. O retorno magnético do código é cB = (0, −ε Im Ψ, Re Ψ), portanto B físico é esse vetor dividido por c. Essa construção satisfaz Maxwell no vácuo, sem cargas/correntes, pois depende de ξ−τ e é transversal. Testes independentes por diferenças finitas verificam as duas equações de rotacional; as divergências são zero analiticamente porque Ex = Bx = 0 e não há dependência transversal.
- Circular/elíptica qualifica **cada componente**. Uma soma de frequências diferentes geralmente não descreve uma elipse única. O painel de fasores representa Ψ em ξ = 0; ele não representa diretamente o vetor E em todos os modos de polarização.
- A superfície H satisfaz a equação escalar de ondas em duas dimensões. Ela não é o campo E/B completo. As componentes cortadas pela resolução da malha são informadas, enquanto fasores e barras continuam mostrando a onda base completa.
- Escalas gráficas explícitas: amplitudes E/cB × 1,6; trajetória (3 Re Ψ, 3 Im Ψ, 10[u/(4π)−1/2]); superfície H × 1,7, com coordenadas de fase 0,65x e 0,65z; Fourier x = 1,7u. São transformações de apresentação, não constantes físicas.
- A resolução de E/B se adapta até 32768 segmentos e a trajetória complexa usa 8192. Curvas e malha têm pelo menos 16 segmentos por ciclo na faixa suportada; a superfície corta as componentes que excedem essa resolução. O tempo visual limita a fase máxima por passo, reduzindo aliasing temporal. Isso não garante resolução de detalhes abaixo de um pixel: zoom, tela e GPU continuam limitando a imagem.
- Lissajous, espiral exponencial, Fourier e toroide usam equações paramétricas explícitas. A espiral áurea é aproximada pelo coeficiente 0,30635. A soma de Fourier é finita; a sobre-elevação de Gibbs é esperada. Uma única parametrização toroidal com p/q não coprimos retrilha uma curva, sem gerar automaticamente todos os componentes de um enlace.
- As paletas são escolhas gráficas. Nenhuma cor indica comprimento de onda visível, energia ou intensidade radiométrica. A esfera móvel é um marcador de parâmetro, não uma partícula.

Foram executados 18 testes, incluindo Maxwell, a equação de ondas 2D, o efeito da frequência na janela fixa e os limites de amostragem. Verificações de código e HTTP não substituem inspeção visual WebGL; esta ainda não foi realizada neste ambiente.

Fontes: [ondas planas e Maxwell — OpenStax](https://openstax.org/books/university-physics-volume-2/pages/16-2-plane-electromagnetic-waves), [série da onda quadrada — MathWorld](https://mathworld.wolfram.com/FourierSeriesSquareWave.html), [nós toroidais — MathWorld](https://mathworld.wolfram.com/TorusKnot.html), [espiral logarítmica — MathWorld](https://mathworld.wolfram.com/LogarithmicSpiral.html).
