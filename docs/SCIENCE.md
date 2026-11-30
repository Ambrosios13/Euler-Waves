# Fundamentos, evidências e interpretação

O EULER é um laboratório educacional de visualização matemática. A presença de uma equação no código torna a construção verificável; não demonstra, por si só, que um objeto natural tenha aquela forma. O projeto não foi validado como instrumento de medição ou reconstrução biológica.

## Como classificamos os modos

| Modo | Construção | Relação com o mundo | Limite principal |
| --- | --- | --- | --- |
| E/B | Superposição de ondas planas transversais | Modelo físico idealizado de eletromagnetismo no vácuo [R2] | Sem fontes, cargas ou materiais; B aparece multiplicado por c |
| Trajetória complexa | Gráfico de Re Ψ, Im Ψ e parâmetro u | Representação matemática do sinal | Não identifica uma trajetória material |
| Interferência | Soma escalar em duas direções | Demonstra superposição [R3] | Não resolve a dinâmica completa de um fluido |
| Ondas multidirecionais | Soma de ondas planas em M direções | Demonstra interferência [R3] | Camadas verticais são cópias para navegação |
| Labirinto | Superfície de nível trigonométrica | Aproximação geométrica com conexão biológica [R1] | Não é o giroide mínimo exato nem uma amostra biológica reconstruída |
| Flor harmônica | Superfície polar com harmônicos | Construção autoral | Sem validação botânica |
| Lissajous | Oscilações em três coordenadas | Curva paramétrica | Nenhuma ocorrência natural específica é alegada |
| Espiral | Raio exponencial e rotação | Curva paramétrica | Não valida proporções de conchas ou flores reais |
| Fourier | Soma finita de harmônicos ímpares | Síntese matemática de um sinal [R4] | Não é FFT; truncamento e Gibbs permanecem |
| Toroide | Curva sobre um toro | Geometria e topologia | O toro de apoio é uma referência gráfica |

Essas categorias descrevem relações diferentes, não uma escala numérica de “certeza”.

## O que a literatura sustenta

**[R1]** Michielsen e Stavenga (2008) comparam microscopia de escamas de algumas borboletas com modelos giroidais. A equação 2.4 fornece a aproximação trigonométrica usada aqui. Isso sustenta a conexão geométrica, sem validar nossa escala, animação, cores ou navegação.

**[R2–R3]** As referências didáticas explicam ondas eletromagnéticas ideais e superposição. A aplicação dessas equações exige suas hipóteses; nosso campo escalar não reproduz todos os fenômenos de água, som ou luz.

**[R4]** A referência apresenta a série da onda quadrada. O código implementa apenas uma soma truncada de termos ímpares.

## Equações e transformações

### Ondas complexas e campos E/B

Com ξ = k₀x, τ = ω₀t e ω₀ = ck₀:

```text
Ψ(ξ,τ) = Σ[n=0…N−1] A rⁿ exp{i[qⁿ(ξ−τ) + φ + nδ]}
E  = (0, Re Ψ, ε Im Ψ)
cB = (0, −ε Im Ψ, Re Ψ)
ε  = 0, 0,45 ou 1
```

Cada termo depende de ξ−τ. A transversalidade e a relação cB = x̂ × E preservam as equações de Maxwell no vácuo para essa família de soluções. Amplitude em unidades relativas e tempo desacelerado são convenções de apresentação. Circular/elíptica qualifica as componentes; uma soma de frequências distintas não precisa percorrer uma única elipse. Fonte: [waves.js](../dist/waves.js).

### Labirinto

```text
F(X,Y,Z) = sen X cos Y + sen Y cos Z + sen Z cos X = ℓ
X = x + θ; Y = y + θ/2; Z = z − 0,3θ
```

O nível ℓ seleciona uma superfície. A fase θ desloca o padrão dentro do recorte; não é uma simulação da deformação de um material. A malha aproxima a superfície por tetraedros. As células vizinhas são transladadas por múltiplos de 2π, preservando F. Sua representação tem escala ×4. Altura local controla a cor, que se repete entre células. Fonte: [sculpture-math.js](../dist/sculpture-math.js), [navigation-math.js](../dist/navigation-math.js).

### Ondas multidirecionais

```text
H(x,z,θ) = (1/M) Σ[j=0…M−1] cos[k(x cos αⱼ + z sen αⱼ) − θ + δⱼ]
αⱼ = 2πj/M; δⱼ = 0,7 sen(3αⱼ); k = 3,2
```

Cada termo satisfaz Hθθ = (Hxx + Hzz)/k². A normalização garante |H| ≤ 1. A altura desenhada é 2,5H; a escala de cena é ×4. Camadas adicionais são translações verticais da mesma superfície. Não são componentes extras da soma. A GPU calcula altura, derivadas e cores; isso não constitui uma simulação óptica. Fontes: [sculpture-math.js](../dist/sculpture-math.js), [wave-material.js](../dist/wave-material.js).

### Flor harmônica

```text
r = v[3 + cos(pu + θ) + 0,3 cos(3pu − θ)]
x = r cos(u + 0,65v); z = r sen(u + 0,65v)
y = 1,2(1−v)² + 0,8v² sen(pu + θ) − 0,3
u ∈ [0,2π]; v ∈ [0,1]
```

As pétalas resultam dessa construção paramétrica autoral. O nome descreve sua aparência. Cores representam u e a escala gráfica é ×1,7. Nenhum mecanismo de desenvolvimento vegetal é implementado.

As equações de Lissajous, espiral, Fourier e toroide estão em [patterns.js](../dist/patterns.js), junto de domínios e limites dos controles.

## O que a imagem não estabelece

- Cores de paleta não são comprimentos de onda da radiação, energia ou medições ópticas.
- Iluminação, câmera, espessura e escala modificam a leitura da geometria, não a evidência científica.
- A navegação imersiva é voo livre e permite atravessar superfícies; não inclui colisões, gravidade ou material sólido.
- Uma malha finita pode ter facetas, bordas de recorte e detalhes abaixo da resolução da tela.
- Testes numéricos verificam propriedades da implementação. Não substituem experimentos, análise de erro completa ou inspeção WebGL.

## Referências

- **R1 — Pesquisa:** Michielsen, K.; Stavenga, D. G. (2008). *Gyroid cuticular structures in butterfly wing scales: biological photonic crystals*. Journal of the Royal Society Interface, 5(18), 85–94. [DOI 10.1098/rsif.2007.1065](https://doi.org/10.1098/rsif.2007.1065). [PDF da versão publicada](https://pure.rug.nl/ws/portalfiles/portal/6711766/2008JRSocInterfaceMichielsen.pdf). Ver equação 2.4, p. 86.
- **R2 — Livro didático:** OpenStax. *University Physics, Volume 2*, §16.2: [Plane Electromagnetic Waves](https://openstax.org/books/university-physics-volume-2/pages/16-2-plane-electromagnetic-waves).
- **R3 — Livro didático:** OpenStax. *Physics*, §13.3: [Wave Interaction: Superposition and Interference](https://openstax.org/books/physics/pages/13-3-wave-interaction-superposition-and-interference).
- **R4 — Referência matemática:** Weisstein, E. W. MathWorld: [Fourier Series—Square Wave](https://mathworld.wolfram.com/FourierSeriesSquareWave.html).

Consultadas em 30/11/2026. Nenhuma afiliação, aprovação ou endosso dos autores e instituições é alegado.
