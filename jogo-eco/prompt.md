# Prompt do jogo Eco

Pedido do Pablo: um jogo único, inovador e futurista para a lista do site, com modelos 3D numa linguagem nunca usada no projeto. Ele escolheu a ideia "Eco: parceiro de você mesmo": cada tentativa de 15 segundos vira um holograma que repete seus passos, e as cópias ajudam a abrir o caminho.

Na versão 2 ele pediu fases difíceis de resolver e simples de jogar, gráfico futurista muito bom, polido e leve. A pesquisa e a divisão do trabalho estão em `prompt-v2.md`. Por enquanto o foco é só o jogo, não o site.

## Qualidade

- Português do Brasil; arquivos estáticos que abrem até com dois cliques, sem servidor.
- Modelos 3D, fases e regras em Rust, sem bibliotecas, compilados para WebAssembly. O JavaScript só desenha (WebGL 2), toca o som e cuida das telas.
- Teclado ou mouse no PC, toque no celular (em pé, a fase gira para caber).

## Escolhas feitas ao criar

- Nome: Eco (provisório). Progresso em `eco:v1`, guardado pelo `id` de cada fase: nunca mudar um `id` já publicado.
- Futuro inspirado no modernismo brasileiro: concreto curvo, espelho d'água, azulejos. Manhã, Tarde e Noite, seis fases cada.
- Voltar (Q) rebobina a gravação sem perder tudo e reabre o último eco; Acelerar (F) adianta a espera; Dica (H) tem três passos.
- Peças da versão 2: placa para dois corpos, sensor de luz e portão que abre ao contrário.
- Qualidade alta, média ou leve, escolhida sozinha pelo desempenho e ajustável na pausa.
- O compasso da música dura os mesmos 15 segundos, e cada eco acrescenta um instrumento.
- Três rolos por fase: chegar, usar poucos ecos, ser rápido. "Ver uma solução" vem depois da última dica.
- Fontes Unbounded e Outfit (licença livre OFL).

## Arquivos

- `rust/src`: contas.rs (matemática), malha.rs (construtor de formas), modelos.rs (todos os modelos 3D), fases.rs (mapas, metas e soluções), mundo.rs (regras), jogo.rs (gravar, rebobinar, vencer), cena.rs (câmera e quadro), lib.rs (ligação com a página).
- `rust/tests/fases.rs`: `cargo test --release` prova que cada fase tem solução e que nenhuma passa sem eco.
- `rust/tests/atalhos.rs`: procura soluções com menos ecos do que o previsto (as buscas longas ficam ignoradas; o arquivo explica como rodar).
- `rust/compilar.sh`: gera `eco.wasm.js`.
- `dados.js` (nomes e dicas), `desenho.js` (WebGL), `som.js`, `jogo.js`, `estilo.css`, `index.html`.
