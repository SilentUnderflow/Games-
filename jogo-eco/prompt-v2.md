# Eco, versão 2: prompt e divisão entre agentes

Pedido do Pablo (2027-01-01): "fases mais difíceis, complexas na resolução e pouco na jogabilidade"; "algo futurista, com o gráfico muito bom, mas extremamente polido e pragmático para ser rodável".

Em uma frase: **pensar muito, apertar pouco.** Quem entendeu a solução precisa conseguir executá-la de primeira.

## O que a pesquisa mostrou

| O que as fontes dizem | O que muda no Eco |
|---|---|
| Jogos de gravar clones cansam porque um erro no fim obriga a refazer tudo, e porque é preciso esperar "por garantia" ([Electron Dance](https://www.electrondance.com/i-hate-playing-with-myself/)). | Segurar **Voltar** rebobina a própria gravação alguns segundos e ela segue dali. Segurar **Acelerar** passa a espera depressa. |
| Poder voltar livremente na linha do tempo resolveria pequenos erros e esperas; o autor diz não conhecer um jogo de clones que faça isso ([knexator](https://knexator.github.io/time-genres/record-clones)). | É o diferencial da versão 2. |
| A solução deve levar mais tempo para descobrir do que para executar ([knexator](https://knexator.github.io/time-genres/record-clones)). | Nada de reflexo: folga de pelo menos 1 segundo em toda janela de tempo e solução de cada gravação em até 11 dos 15 segundos. |
| Uma ideia por fase, quase sem pistas falsas inúteis, fase pequena o bastante para ver tudo de uma vez; a tentativa óbvia falha e mostra por quê ([sobre Jonathan Blow, Game Maker's Toolkit](https://amara.org/subtitles/LaGKzzSXnuQl/en-gb/1/download/How%20Jonathan%20Blow%20Designs%20a%20Puzzle%20%20Game%20Makers%20Toolkit.en-gb.txt)). | Cada fase nasce de uma descoberta escrita em uma frase. |
| Quanto mais complexa a ideia, mais simples o controle; dificuldade em degraus; erro com resposta clara ([Cocoon, Remap](https://remapradio.com/articles/a-house-of-cards-built-on-trust-puzzle-design-in-cocoon-2/)). | Andar, pular e gravar continuam sendo tudo. Peças novas funcionam só de pisar ou ficar na frente. |
| Limite de tempo em jogo de pensar irrita ([Andrew Plotkin sobre Talos](https://blog.zarfhome.com/2014/12/the-talos-principle-design-ruminations)). | O relógio só anda com a pessoa; parar para pensar não custa nada. |
| No WebGL: compilar shaders em paralelo, desenhar em tela menor quando preciso, descartar o que não será lido ([MDN](https://developer.mozilla.org/en-US/docs/WebGL/WebGL_best_practices)). | Três níveis de qualidade automáticos. |

## Regras para todos

- Rust sem bibliotecas para modelos, regras e fases; WebGL 2 no navegador; arquivos estáticos que abrem com dois cliques. Português do Brasil.
- Manter a identidade: concreto curvo, azulejo, espelho d'água, Manhã, Tarde e Noite, fita de gravação.
- Cada agente só altera os arquivos que são dele. Quem precisar de algo em arquivo de outro descreve no relatório.
- Nada é publicado pelos agentes. Relatar com honestidade o que não foi testado.

## Agente 1: Fases

**Arquivos:** `rust/src/fases.rs`, `rust/src/mundo.rs`, `rust/tests/`, `dados.js`.

**Entrega:** 18 fases, 6 por período. As 5 ou 6 primeiras ensinam uma peça cada, rápido. As outras são o pedido do Pablo: difíceis de resolver e fáceis de executar.

- Peças: placa, botão, portão, ponte, elevador, laser e as novas placa dupla (pede dois corpos), laser com receptor (o eco na frente apaga o canal) e canal invertido.
- Caminhos para complexidade: um eco com duas tarefas, ordem de gravação que importa, ajudar um eco que ainda não existe, o mesmo eco servindo de peso e depois de degrau, sombra que protege mas desliga algo necessário.
- Para cada fase: a descoberta em uma frase, a tentativa óbvia que falha e por quê, e a solução do robô.
- Prova por teste: toda fase tem solução; nenhuma passa sem eco; as difíceis não passam com ecos parados a menos que a meta; a solução aguenta atrasos de 0,5 segundo.

## Agente 2: Gráficos

**Arquivos:** `desenho.js`, `rust/src/modelos.rs`, `rust/src/malha.rs`, `rust/src/cena.rs`.

**Entrega:** imagem nitidamente mais futurista e bonita, com custo controlado.

- Brilho de luz (bloom) em meia resolução, correção de tom, frisos de luz no concreto, cidade viva ao longe, hologramas e personagem mais detalhados, modelos próprios para as peças novas, invertido reconhecível sem depender da cor.
- Três qualidades (alta, média, leve), troca automática pela velocidade medida, sem engasgo ao trocar.
- Orçamento: até 120 chamadas de desenho por quadro e 250 mil triângulos. A qualidade leve custa menos que a versão 1.
- Leitura acima de enfeite: peças, ecos e saída continuam óbvios em 390 px de largura.

## Agente 3: Acabamento

**Arquivos:** `rust/src/jogo.rs`, `rust/src/lib.rs`, `jogo.js`, `som.js`, `index.html`, `estilo.css`.

**Entrega:** os confortos da pesquisa e o polimento das telas.

- Voltar (Q ou botão): segura e a gravação atual anda para trás; solta e continua gravando dali. Acelerar (F ou botão): o tempo corre 3 vezes mais rápido.
- Dicas em três passos, pedidas pela pessoa, antes de "Ver uma solução".
- Progresso da versão 1 preservado, guardado por nome de fase. 18 fases na lista. Qualidade gráfica nas opções.
- Som que acompanha o voltar e o acelerar. Movimento reduzido respeitado.

## Agente 4: Revisão

**Arquivos:** nenhum; só relata. Entra depois da junção. Joga com teclado, toque e telas de celular e PC, procura atalhos que furam as fases, texto confuso, erro no console e quadro lento, e devolve uma lista em ordem de gravidade.

## Juntar e decidir

O coordenador do trabalho junta as partes, corrige o que a revisão achar, roda os testes e entrega o link. Pronto quer dizer: testes passam, nenhum erro no console, progresso antigo preservado e as três qualidades funcionando.
