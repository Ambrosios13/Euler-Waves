# Contribuir para o EULER

O objetivo é tornar equações exploráveis com contexto científico rastreável. Uma contribuição deve ajudar o visitante a compreender uma grandeza, uma relação ou um limite do modelo.

## Novas formas e afirmações

1. Escreva a equação, domínio, parâmetros e unidades ou normalizações.
2. Declare o significado de posição, altura, cor e animação.
3. Classifique a relação com o mundo: modelo físico idealizado, aproximação geométrica, curva paramétrica ou construção autoral.
4. Para alegar uma ocorrência natural, cite uma fonte que sustente a afirmação específica. Prefira estudos originais e identifique a seção, equação ou figura relevante.
5. Diferencie a evidência da literatura do que o código efetivamente implementa. Semelhança de aparência não basta para uma alegação biológica ou física.
6. Documente simplificações, transformações gráficas, discretização e casos degenerados.

Atualize [docs/SCIENCE.md](docs/SCIENCE.md), o contexto do modo em `dist/lab-context.js` e o README quando necessário. Mantenha coerentes os textos da landing page e do laboratório.

## Validação

Execute `npm test`. Em ambientes que impedem a criação de subprocessos, use Node.js 24 e `node --test --test-isolation=none`.

Inclua testes de propriedades relevantes: periodicidade, fechamento, limites, invariantes físicos, erro de discretização ou mudança de estado. Evite usar a mesma expressão como implementação e única referência do teste.

Na revisão visual, percorra landing → microtour → experimento → retorno ao microtour. Verifique desktop e celular, teclado, paletas, pausa, exportação e modo imersivo quando aplicável. Declare explicitamente quando WebGL não tiver sido inspecionado.

## Descrição de uma alteração

Informe o comportamento alterado, a justificativa matemática, a referência quando necessária, os testes executados e as limitações remanescentes. Não apresente uma funcionalidade como publicada sem uma confirmação de publicação.
