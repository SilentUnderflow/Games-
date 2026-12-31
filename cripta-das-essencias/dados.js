// Conteúdo do jogo. Os elementos e as receitas seguem o Fusão de Elementos; aqui cada um vira um poder.
// tipo: usado nas fraquezas. custo: mana. espera: quadros até poder usar de novo (60 = 1 segundo).
window.PODERES = {
  fogo:{nome:'Fogo', base:1, tipo:'fogo', custo:8, espera:18, desc:'Bola de fogo que deixa o monstro queimando.'},
  agua:{nome:'Água', base:1, tipo:'agua', custo:7, espera:18, desc:'Jato que atravessa e empurra.'},
  terra:{nome:'Terra', base:1, tipo:'terra', custo:10, espera:28, desc:'Pedregulho lento e forte, de curto alcance.'},
  ar:{nome:'Ar', base:1, tipo:'ar', custo:7, espera:18, desc:'Três rajadas que empurram para longe.'},
  vapor:{nome:'Vapor', tipo:'agua', custo:14, espera:30, desc:'Nuvem quente que avança e queima quem está dentro.'},
  lava:{nome:'Lava', tipo:'fogo', custo:16, espera:35, desc:'Rastro de poças que ferve o chão.'},
  energia:{nome:'Energia', tipo:'fogo', custo:15, espera:28, desc:'Esfera que explode ao bater.'},
  lama:{nome:'Lama', tipo:'terra', custo:12, espera:40, desc:'Poça grande que prende os monstros.'},
  chuva:{nome:'Chuva', tipo:'agua', custo:16, espera:45, desc:'Gotas caem em cima dos monstros da sala.'},
  poeira:{nome:'Poeira', tipo:'ar', custo:12, espera:40, desc:'Sopro que deixa os monstros tontos.'},
  cinzas:{nome:'Cinzas', tipo:'fogo', custo:22, espera:45, desc:'Explosão enorme em volta de você.'},
  argila:{nome:'Argila', tipo:'terra', custo:25, espera:60, desc:'Armadura que aguenta dois golpes.'},
  pedra:{nome:'Pedra', tipo:'terra', custo:16, espera:35, desc:'Rocha que rola, atravessa e quica nas paredes.'},
  eletrico:{nome:'Choque', tipo:'raio', custo:18, espera:32, desc:'Raio que pula de monstro em monstro.'},
  tijolo:{nome:'Tijolo', tipo:'terra', custo:20, espera:60, desc:'Quatro tijolos giram em volta de você.'},
  planta:{nome:'Planta', tipo:'planta', custo:20, espera:60, desc:'Brota do chão e atira sementes sozinha.'},
  oceano:{nome:'Oceano', tipo:'agua', custo:20, espera:42, desc:'Onda larga que varre a sala.'},
  tempestade:{nome:'Tempestade', tipo:'ar', custo:22, espera:55, desc:'Tornado que persegue e puxa os monstros.'},
  minerio:{nome:'Minério', tipo:'terra', custo:14, espera:26, desc:'Três lascas que atravessam tudo.'},
  cristal:{nome:'Cristal', tipo:'luz', custo:20, espera:38, desc:'Dez cristais voam para todos os lados.'},
  metal:{nome:'Metal', tipo:'raio', custo:16, espera:34, desc:'Lâmina que vai e volta para a sua mão.'},
  vida:{nome:'Árvore da Vida', tipo:'planta', custo:45, espera:60, desc:'Recupera um coração inteiro.'},
  luz:{nome:'Luz', tipo:'luz', custo:22, espera:36, desc:'Feixe que corta a sala de ponta a ponta.'},
  anjo:{nome:'Anjo', tipo:'luz', custo:45, espera:90, desc:'Nada machuca você por cinco segundos.'},
  espada_luz:{nome:'Espada de Luz', tipo:'luz', custo:18, espera:24, desc:'Corte gigante que derrete chefões.'}
};
window.RECEITAS = {
  'agua+fogo':'vapor','fogo+terra':'lava','ar+fogo':'energia','agua+terra':'lama','agua+ar':'chuva','ar+terra':'poeira',
  'fogo+fogo':'cinzas','energia+fogo':'cinzas','terra+vapor':'argila','agua+lava':'pedra','agua+energia':'eletrico',
  'energia+tempestade':'eletrico','fogo+lama':'tijolo','chuva+terra':'planta','agua+planta':'vida','agua+chuva':'oceano',
  'ar+chuva':'tempestade','pedra+terra':'minerio','energia+pedra':'cristal','fogo+minerio':'metal','cristal+energia':'luz',
  'ar+luz':'anjo','luz+metal':'espada_luz'
};
// Quem leva o dobro de dano de quê. Nunca repita aqui um tipo que esteja em "imune" de um bicho do mesmo tipo.
window.FRAQUEZA = {fogo:['agua'], agua:['raio','planta'], terra:['ar','agua'], ar:['terra','raio'], planta:['fogo'], sombra:['luz','fogo'], raio:['terra','planta']};
window.TIPOS = {fogo:'fogo', agua:'água', terra:'terra', ar:'ar', raio:'choque', luz:'luz', planta:'planta'};

// vida é a da primeira masmorra: o jogo multiplica conforme a fase. imune: tipos de poder que não fazem nada.
// longe: ataca de longe (as hordas limitam quantos desses ficam vivos juntos).
window.MONSTROS = {
  gosma:{desenho:'gosma', vida:9, vel:.8, ia:'pulo', tipo:'planta', imune:['planta','agua'], nome:'Gosma', texto:'Bebe água no café, no almoço e no jantar.'},
  morcego:{desenho:'morcego', vida:6, vel:.85, ia:'voo', tipo:'ar', imune:['ar','luz'], voa:1, nome:'Morcego', texto:'Não enxerga nada, então luz forte nem incomoda.'},
  aranha:{desenho:'aranha', vida:8, vel:2.3, ia:'bote', tipo:'terra', imune:['terra','planta'], nome:'Aranha', texto:'Encolhe as patas um instante antes de saltar.'},
  esqueleto:{desenho:'esqueleto', vida:11, vel:.5, ia:'atira', longe:1, tipo:'sombra', imune:['raio'], nome:'Esqueleto', texto:'Joga os próprios ossos. Osso seco não conduz choque.'},
  toco:{desenho:'toco', vida:20, vel:.38, ia:'toco', tipo:'terra', imune:['terra','raio'], nome:'Toco', texto:'Lento e teimoso. Faz raízes brotarem na sua direção.'},
  cogumelo:{desenho:'cogumelo', vida:10, vel:.45, ia:'esporo', tipo:'planta', imune:['planta','terra'], nome:'Cogumelo', texto:'Incha e solta uma nuvem de esporos. Dê distância.'},
  flor:{desenho:'flor', vida:11, vel:0, ia:'flor', longe:1, preso:1, tipo:'planta', imune:['planta','agua','terra'], nome:'Flor carnívora', texto:'Não sai do lugar, mas cospe sementes longe.'},
  vespa:{desenho:'vespa', vida:7, vel:1.25, ia:'vespa', tipo:'ar', imune:['ar','planta'], voa:1, nome:'Vespa', texto:'Rodeia, para no ar e dispara com o ferrão.'},
  gosma_agua:{desenho:'gosma', troca:{e:'b',E:'B'}, vida:10, vel:.9, ia:'pulo', tipo:'agua', imune:['agua','fogo'], nome:'Gosma d’água', texto:'Apaga qualquer fogo só de encostar.'},
  caranguejo:{desenho:'caranguejo', vida:11, vel:2.6, ia:'investida', tipo:'agua', imune:['agua','terra'], nome:'Caranguejo', texto:'Corre em linha reta. A casca aguenta pedrada.'},
  fantasma:{desenho:'fantasma', vida:9, vel:.5, ia:'persegue', tipo:'sombra', imune:['terra','ar'], voa:1, nome:'Fantasma', texto:'Atravessa paredes. Pedra e vento passam direto por ele.'},
  olho:{desenho:'olho', vida:12, vel:0, ia:'torre', longe:1, preso:1, tipo:'agua', imune:['agua','ar'], nome:'Olho', texto:'Vigia a cisterna sem piscar e atira de três em três.'},
  gosma_sombra:{desenho:'gosma', troca:{e:'p',E:'P'}, vida:11, vel:.95, ia:'pulo', tipo:'sombra', imune:['planta','agua'], nome:'Gosma sombria', texto:'Comeu escuridão demais e ficou roxa.'},
  gosma_fogo:{desenho:'gosma', troca:{e:'o',E:'R'}, vida:11, vel:1, ia:'pulo', tipo:'fogo', imune:['fogo','planta'], nome:'Gosma de lava', texto:'Queima toda planta que chega perto.'},
  morcego_fogo:{desenho:'morcego', troca:{p:'r',P:'R'}, vida:8, vel:1.1, ia:'voo', tipo:'fogo', imune:['fogo','ar'], voa:1, nome:'Morcego de brasa', texto:'Vento só aviva as brasas das asas.'},
  salamandra:{desenho:'salamandra', vida:11, vel:1.05, ia:'salamandra', longe:1, tipo:'fogo', imune:['fogo','luz'], nome:'Salamandra', texto:'Adora sol. Para, enche o peito e sopra chamas curtas.'},
  fogo_fatuo:{desenho:'fantasma', troca:{w:'y',l:'o',r:'R'}, vida:9, vel:.6, ia:'persegue', tipo:'fogo', imune:['fogo','terra'], voa:1, nome:'Fogo-fátuo', texto:'Uma chama perdida que atravessa paredes atrás de você.'},
  mago:{desenho:'mago', vida:11, vel:0, ia:'mago', longe:1, tipo:'sombra', imune:['ar','raio'], nome:'Mago', texto:'Some e reaparece perto. Ataque enquanto ele carrega.'},
  cavaleiro:{desenho:'esqueleto', troca:{w:'o',l:'R'}, vida:12, vel:.65, ia:'atira', longe:1, tipo:'fogo', imune:['fogo','raio'], nome:'Esqueleto em brasa', texto:'Foi soldado do Rei. Ainda obedece, mesmo em chamas.'},
  nuvem:{desenho:'nuvem', vida:9, vel:.7, ia:'nuvem', longe:1, tipo:'raio', imune:['raio','agua'], voa:1, nome:'Nuvem zangada', texto:'Marca o chão e chama um raio. Saia do círculo.'},
  coruja:{desenho:'coruja', vida:9, vel:1.1, ia:'mergulho', tipo:'ar', imune:['ar','agua'], voa:1, nome:'Coruja', texto:'Mergulha do alto e fica zonza no chão depois.'},
  armadura:{desenho:'armadura', vida:15, vel:.5, ia:'armadura', tipo:'raio', imune:['raio','ar'], nome:'Armadura viva', texto:'Pesada demais para o vento. Se bater na parede, solta faíscas e trava.'},
  gargula:{desenho:'gargula', vida:14, vel:1.5, ia:'gargula', tipo:'terra', imune:['terra','fogo'], voa:1, nome:'Gárgula', texto:'Finge ser estátua até você chegar perto.'},
  aranha_raio:{desenho:'aranha', troca:{n:'b',N:'B',r:'y'}, vida:9, vel:2.4, ia:'bote', faisca:1, tipo:'raio', imune:['raio','ar'], nome:'Aranha elétrica', texto:'Solta faíscas toda vez que cai de um salto.'},
  mimico:{desenho:'mimico', vida:30, vel:2, ia:'mimico', tipo:'sombra', imune:['agua','planta'], nome:'Mímico', texto:'Parece um baú. Guarda um prêmio bom na barriga.'}
};
// Cada masmorra usa um destes lugares. Paleta e bichos são do lugar; vida, dano e quantidade são da fase.
window.ANDARES = [
  {nome:'Gruta das Raízes', musica:'gruta', bichos:['gosma','gosma','morcego','aranha','esqueleto','toco','cogumelo'], mato:.93,
    chao:['#5b4a5e','#524257','#66546a'], parede:['#3c2c46','#2d2036','#775f7c','#96809a'], poco:['#1c1426','#251b31'], fundo:1, luz:'#120a1c', chefe:'golem'},
  {nome:'Cisterna Afundada', musica:'cisterna', bichos:['gosma_agua','gosma_agua','caranguejo','caranguejo','fantasma','olho','gosma_sombra'],
    chao:['#3a6a72','#345f69','#437881'], parede:['#234553','#1a3341','#4f8b91','#7cb8b5'], poco:['#2a62b0','#3f86e0'], luz:'#061522', chefe:'polvo'},
  {nome:'Forja do Rei', musica:'forja', bichos:['gosma_fogo','morcego_fogo','mago','cavaleiro','salamandra','fogo_fatuo','armadura','gargula'],
    chao:['#6e4144','#643a3f','#7b4a4a'], parede:['#4a2430','#361a26','#96544c','#c4775a'], poco:['#d8432f','#ffb545'], luz:'#1c0610', chefe:'rei'},
  {nome:'Jardim Esquecido', musica:'jardim', bichos:['flor','cogumelo','cogumelo','vespa','vespa','toco','gosma'], mato:.7,
    chao:['#4f6b45','#48623f','#5b794f'], parede:['#2e4434','#21332a','#5f7f52','#9cb56a'], poco:['#2f7f8f','#5fc3c9'], luz:'#0a1a10', chefe:'rainha'},
  {nome:'Torre dos Ventos', musica:'torre', bichos:['nuvem','coruja','coruja','armadura','gargula','vespa','aranha_raio'],
    chao:['#5c6691','#545d86','#6a75a3'], parede:['#343b66','#262b4e','#8189bd','#c3c9ea'], poco:['#161a38','#343a6e'], fundo:1, luz:'#0a0c22', chefe:'tufao'}
];
window.CHEFES = {
  golem:{nome:'Golem de Argila', vida:150, tipo:'terra', imune:['terra','planta'], vel:.45, texto:'Pula, esmaga e joga pedras. Investe quando perde a paciência.'},
  polvo:{nome:'Mãe das Marés', vida:155, tipo:'agua', imune:['agua','fogo'], vel:.55, voa:1, texto:'Faz a maré subir e deixa só um caminho seco.'},
  rei:{nome:'Rei das Cinzas', vida:275, tipo:'fogo', imune:['fogo','planta'], vel:.6, voa:1, texto:'Roubou as essências do mundo e queimou o resto.'},
  rainha:{nome:'Rainha dos Espinhos', vida:150, tipo:'planta', imune:['planta','agua'], vel:.4, texto:'Suas raízes correm por baixo do chão do jardim inteiro.'},
  tufao:{nome:'Senhor dos Ventos', vida:145, tipo:'ar', imune:['ar','agua'], vel:.8, voa:1, texto:'Sopra você para um lado e ataca pelo outro.'}
};
// Regras de cada uma das sete fases (posição 0 a 6). vida e chefe multiplicam a vida; qtd: bichos por sala.
// Dificuldade escolhida no começo da partida. Multiplica a tabela FASES, e muda a vida inicial da heroína.
// danoExtra soma nos golpes a partir da fase 4; pontos multiplica o resultado final.
window.NIVEIS = {
  facil:{nome:'Fácil', desc:'Sete corações e monstros mais fracos. Vale 25% menos pontos.', vida:.75, coracoes:7, danoMax:1, danoExtra:0, horda:.8, vivos:.75, mana:1.35, folga:85, coracao:1.5, pontos:.75},
  normal:{nome:'Normal', desc:'Cinco corações. O desafio pensado para o jogo.', vida:1, coracoes:5, danoMax:9, danoExtra:0, horda:1, vivos:1, mana:1, folga:60, coracao:1, pontos:1},
  dificil:{nome:'Difícil', desc:'Quatro corações e golpes mais fortes da fase 4 em diante. Vale 50% mais pontos.', vida:1.05, coracoes:4, danoMax:9, danoExtra:1, horda:1.2, vivos:1.15, mana:1, folga:55, coracao:.8, pontos:1.5}
};
window.FASES = [
  {vida:.75, dano:1, seg:40, meta:14, vivos:8, tiros:0, ritmo:70},
  {vida:1, dano:1, chefe:1, salas:[7,8], qtd:[2,4]},
  {vida:1.25, dano:1, chefe:1.4, salas:[7,9], qtd:[3,5]},
  {vida:1.1, dano:1, seg:60, meta:26, vivos:12, tiros:3, ritmo:55},
  {vida:1.85, dano:1, chefe:2.3, salas:[8,9], qtd:[4,6]},
  {vida:1.7, dano:1, seg:75, meta:36, vivos:14, tiros:4, ritmo:48},
  {vida:1.9, dano:2, chefe:1.15, salas:[9,10], qtd:[4,6]}
];
// Quem pode vir em cada horda. A primeira só tem bicho que ataca de perto.
window.HORDAS = {
  0:['gosma','gosma_agua','gosma_fogo','morcego','aranha','vespa','cogumelo'],
  3:['gosma','gosma_sombra','morcego','morcego_fogo','aranha','aranha_raio','vespa','cogumelo','coruja','caranguejo','toco','fantasma','esqueleto','flor','salamandra'],
  5:['gosma_fogo','gosma_agua','gosma_sombra','morcego_fogo','aranha_raio','vespa','coruja','caranguejo','toco','fogo_fatuo','fantasma','armadura','gargula','cavaleiro','nuvem','salamandra','mago']
};
window.RELIQUIAS = {
  diamante:{nome:'Diamante', desc:'Seus poderes causam mais dano.'},
  prata:{nome:'Prata', desc:'Sua espada corta mais fundo.'},
  foguete:{nome:'Foguete', desc:'Você anda mais rápido.'},
  bateria:{nome:'Bateria', desc:'Você guarda mais mana.'},
  anel_magico:{nome:'Anel Mágico', desc:'A mana volta mais rápido.'},
  ferro:{nome:'Ferro', desc:'Às vezes o golpe não machuca.'},
  ouro:{nome:'Ouro', desc:'Monstros soltam mais essências.'},
  trevo:{nome:'Trevo', desc:'Baús melhores, e nenhum morde.'},
  coroa:{nome:'Coroa', desc:'Com a vida cheia, você bate mais forte.'},
  espelho:{nome:'Espelho', desc:'Às vezes devolve o tiro para quem atirou.'},
  vampiro:{nome:'Presa', desc:'Às vezes derrotar um monstro cura você.'}
};
// Moedas: chance de cada monstro soltar uma, e quanto valem os montes maiores.
window.MOEDAS = {monstro:.34, horda:.26, limiteHorda:12, pote:.2, bau:3, chefe:9, vitoriaHorda:6};
// O que o Sapo vende entre as fases. peso: chance relativa; sobe: quanto o preço aumenta por fase.
window.LOJA = {
  cura:{nome:'Chá de ervas', desc:'Enche toda a vida.', preco:6, sobe:.5, peso:20},
  coracao:{nome:'Coração extra', desc:'Mais um coração na vida máxima.', preco:17, sobe:1, peso:14},
  bolha:{nome:'Bolha', desc:'Segura o próximo golpe.', preco:4, sobe:.3, peso:12},
  essencia:{desc:'Duas essências para fundir.', preco:6, sobe:.3, peso:24},
  reliquia:{preco:19, sobe:1, peso:26},
  poder:{preco:15, sobe:1, peso:20}
};
window.LOJA_RENOVA = 3;
// Coisas que caem de monstros e potes, além de essências e meio coração. peso: chance relativa.
window.ITENS = {
  pocao:{nome:'Mana cheia', peso:13}, bolha:{nome:'Bolha', peso:6}, bomba:{nome:'Bomba', peso:8}, pena:{nome:'Pena veloz', peso:7}, ima:{nome:'Ímã', peso:4}
};
// Interior das salas, 15x9. o: rocha, P: pote, ~: poço, ^: espinhos. A coluna e a linha do meio ficam livres perto das portas.
window.PLANTAS = [
`P.............P
...............
...o.......o...
...............
...............
...............
...o.......o...
...............
P.............P`,
`...............
...............
....~~~~~~~....
....~~~~~~~....
....~~~~~~~....
....~~~~~~~....
....~~~~~~~....
...............
P.............P`,
`oo...........oo
o....~...~....o
.....~...~.....
.....~...~.....
...............
.....~...~.....
.....~...~.....
o....~...~....o
oP...........Po`,
`...............
.P.o.......o.P.
.......^.......
...o..^^^..o...
.....^^^^^.....
...o..^^^..o...
.......^.......
.P.o.......o.P.
...............`,
`...............
..ooo.....ooo..
..o.........o..
...............
......P.P......
...............
..o.........o..
..ooo.....ooo..
...............`,
`P....o.........
.....o.........
.....o...~~~~..
.........~~~~..
...............
..~~~~.........
..~~~~...o.....
.........o.....
.........o....P`,
`~~...........~~
~....^...^....~
....o.....o....
...............
.......P.......
...............
....o.....o....
~....^...^....~
~~...........~~`,
`...............
..o..o...o..o..
...............
..^..P...P..^..
...............
..^..P...P..^..
...............
..o..o...o..o..
...............`,
`..o.........P..
..o...ooo......
..o............
......~~~..o...
......~~~..o...
......~~~..o...
...............
.....ooo....o..
..P.........o..`,
`P.............P
...o.......o...
...o.......o...
...............
.......P.......
...............
...o.......o...
...o.......o...
P.............P`,
`...............
..^.........^..
....^.....^....
......^^^......
......^^^......
......^^^......
....^.....^....
..^.........^..
...............`
];
