# Prompt do jogo Eco

Pedido do Pablo: um jogo único, inovador e futurista para a lista do site, com modelos 3D numa linguagem nunca usada no projeto. Ele escolheu a ideia "Eco: parceiro de você mesmo": cada tentativa de 15 segundos vira um holograma que repete seus passos, e as cópias ajudam a abrir o caminho.

## Qualidade

- Português do Brasil; arquivos estáticos que abrem até com dois cliques, sem servidor.
- Modelos 3D, fases e regras em Rust, sem bibliotecas, compilados para WebAssembly. O JavaScript só desenha (WebGL 2), toca o som e cuida das telas.
- Teclado ou mouse no PC, toque no celular (em pé, a fase gira para caber).

## Escolhas feitas ao criar

- Nome: Eco (provisório). Progresso em `eco:v1`.
- Futuro inspirado no modernismo brasileiro: concreto curvo, espelho d'água, azulejos. Manhã, Tarde e Noite, quatro fases cada.
- O compasso da música dura os mesmos 15 segundos, e cada eco acrescenta um instrumento.
- Três rolos por fase: chegar, usar poucos ecos, ser rápido. "Ver uma solução" fica na pausa.
- Fontes Unbounded e Outfit (licença livre OFL).

## Arquivos

- `rust/src`: contas.rs (matemática), malha.rs (construtor de formas), modelos.rs (todos os modelos 3D), fases.rs (mapas, metas e soluções), mundo.rs (regras), jogo.rs (gravar, rebobinar, vencer), cena.rs (câmera e quadro), lib.rs (ligação com a página).
- `rust/tests/fases.rs`: `cargo test --release` prova que cada fase tem solução e que nenhuma passa sem eco.
- `rust/compilar.sh`: gera `eco.wasm.js`.
- `dados.js` (nomes e dicas), `desenho.js` (WebGL), `som.js`, `jogo.js`, `estilo.css`, `index.html`.
