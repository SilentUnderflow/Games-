// Tudo que é texto e número do jogo: campainhas, moradores, turma, bairros e desafios.
window.D = {
  turma: [
    {id:'juca', nome:'Juca', pele:'#b9774a', cabelo:'bone', cor:'#3b2018', bone:'#e8362e', camisa:'#ffd21f', listra:'#1f9d55', calca:'#2456c4', pe:'#fff'},
    {id:'bia', nome:'Bia', pele:'#7d4a2c', cabelo:'pompons', cor:'#22130f', camisa:'#ff5d8f', listra:'#fff', calca:'#5a3bbd', pe:'#ffd21f'},
    {id:'tico', nome:'Tico', pele:'#f0bd94', cabelo:'tigela', cor:'#d9772b', camisa:'#23a6a0', listra:'#fff3d6', calca:'#7a4a2b', pe:'#e8362e'},
    {id:'nanda', nome:'Nanda', pele:'#d99a6c', cabelo:'rabo', cor:'#2a1a18', camisa:'#ff8a1f', listra:'#ffe27a', calca:'#1d7a6b', pe:'#fff'}
  ],
  // pontos do primeiro toque; cada toque seguido vale mais
  campainhas: {
    simples:{nome:'Campainha', verbo:'Tocar', pts:10},
    cigarra:{nome:'Cigarra', verbo:'Tocar', pts:20},
    passaro:{nome:'Passarinho', verbo:'Tocar', pts:30},
    sino:{nome:'Sino', verbo:'Puxar', pts:30},
    interfone:{nome:'Interfone', verbo:'Tocar', pts:40},
    musical:{nome:'Musical', verbo:'Tocar', pts:50},
    portao:{nome:'Portão', verbo:'Bater no', pts:15}
  },
  moradores: [
    {id:'osvaldo', nome:'Seu Osvaldo', sobre:'Vive de pijama. O chinelo dele faz curva.', pele:'#eab38a', cabelo:'careca', cor:'#d8d3cf', bigode:1, camisa:'#8fc4ee', listras:'#fff', calca:'#8fc4ee', pe:'#7a4a2b', L:40, T:46, W:46, barriga:9,
      demora:4.6, vel:306, folego:6.5, armas:['chinelo','grito'],
      vem:['Já vai!','Tô indo, calma!'], corre:['Volta aqui, moleque!','Meu chinelo te acha!'], gritos:['PESTINHA!','MOLEQUE!'], cansa:'Ai, minhas costas...'},
    {id:'neide', nome:'Dona Neide', sobre:'Sai de bobes e com o balde cheio.', pele:'#c98a5e', cabelo:'bobes', cor:'#6b2f1c', camisa:'#f06aa8', estampa:'#ffe27a', saia:'#f06aa8', pe:'#6a3bbd', L:36, T:44, W:42, barriga:5,
      demora:3.8, vel:318, folego:5.5, armas:['balde','grito','vassoura'],
      vem:['Quem é, hein?','Já tô chegando!'], corre:['Eu conheço a sua mãe!','Toma um banho!'], gritos:['DANADO!','SEM-VERGONHA!'], cansa:'Ufa... a novela!'},
    {id:'tonhao', nome:'Seu Tonhão', sobre:'Caminhoneiro. Devagar, mas não desiste.', pele:'#a8683f', cabelo:'curto', cor:'#1f1412', barba:1, camisa:'#fff', regata:1, calca:'#3f5f8a', pe:'#3b2a22', L:44, T:54, W:58, barriga:11,
      demora:5.2, vel:292, folego:9, armas:['pneu','grito'],
      vem:['PERAÍ!','Quem tá aí?'], corre:['Vai rodar, hein!','Segura esse pneu!'], gritos:['MOLEQUE!','CABRITO!'], cansa:'Só amanhã agora...'},
    {id:'cleusa', nome:'Dona Cleusa', sobre:'Quem corre é o Caramelo, o cachorro dela.', pele:'#e6aa80', cabelo:'coque', cor:'#a9a2a8', oculos:1, camisa:'#43b581', saia:'#2a7a5a', pe:'#5a2f22', L:36, T:42, W:38, barriga:3,
      demora:4.2, vel:286, folego:6, armas:['cao','grito'],
      vem:['Caramelo, quem é?','Já vou, filho!'], corre:['Pega, Caramelo!','Au nele, Caramelo!'], gritos:['ATREVIDO!','TRAQUINA!'], cansa:'Caramelo, volta!'},
    {id:'alcides', nome:'Professor Alcides', sobre:'Fica de tocaia atrás do portão.', pele:'#8a5636', cabelo:'grisalho', cor:'#cfc9c4', oculos:1, bigode:1, camisa:'#b98a4a', gravata:'#a3262a', calca:'#4a3b55', pe:'#22161f', L:46, T:46, W:34, barriga:0, tocaia:1,
      demora:3, vel:310, folego:6.5, armas:['livro','grito'],
      vem:['Hum... de novo?','Eu ouvi isso!'], corre:['Leia isto, rapazinho!','Zero em comportamento!'], gritos:['INDISCIPLINADO!','GAIATO!'], cansa:'Vou anotar seu nome...'},
    {id:'kleber', nome:'Kléber Maromba', sobre:'Dispara na frente e cansa rapidinho.', pele:'#c57f4f', cabelo:'topete', cor:'#1f1412', camisa:'#ff4b3e', regata:1, calca:'#222034', pe:'#c6ff3d', L:46, T:52, W:56, barriga:-4,
      demora:3.6, vel:336, folego:3.6, armas:['grito','melancia'],
      vem:['Bora, bora!','Fala, parceiro!'], corre:['Hoje é dia de perna!','Tá pago, frangote!'], gritos:['FRANGOTE!','MAGRELO!'], cansa:'Cadê... meu... shake...'},
    {id:'marlene', nome:'Síndica Marlene', sobre:'Grita tão alto que a palavra atropela.', pele:'#f0c09c', cabelo:'chanel', cor:'#7a1f3a', oculos:1, camisa:'#5b4bd6', saia:'#33288c', pe:'#e8362e', L:42, T:44, W:36, barriga:0, megafone:1,
      demora:3.9, vel:304, folego:6.5, armas:['grito','grito','grito'],
      vem:['Identifique-se!','Isso dá multa!'], corre:['Vou levar pra reunião!','Artigo sétimo!'], gritos:['MULTA!','BAGUNCEIRO!','PIRRALHO!','TRAVESSO!'], cansa:'Constará em ata...'},
    {id:'zulmira', nome:'Vó Zulmira', sobre:'Não fica brava nunca. Tem bolo de fubá.', pele:'#9a6040', cabelo:'coque', cor:'#f4efe9', oculos:1, camisa:'#f4d7f0', estampa:'#c65bb0', saia:'#a86bc9', pe:'#6b3a5a', L:28, T:38, W:40, barriga:6, vo:1,
      demora:2.2, vel:0, folego:0, armas:[], vem:['Já vou, meu bem!'], corre:['Oi, meu amor! Toma um bolinho!'], gritos:[], cansa:''}
  ],
  procura:['Ué, cadê?','Não tem ninguém...','Eu ouvi tocar!','Será o carteiro?'],
  volta:['Eu, hein...','Deve ser o vento.','Vou ficar de olho!'],
  pegou:['Vou contar pra sua mãe!','Te peguei! Cadê sua mãe?','Bonito, hein? Sua mãe vai saber!'],
  respostas: [
    {id:'entrega', texto:'É o entregador!', pts:60},
    {id:'piada', texto:'Tem pé de moleque? Então calça ele!', pts:90},
    {id:'camera', texto:'Mostrar a língua pra câmera', pts:130}
  ],
  // pegadinhas nos veículos parados: nada que estrague, só zoeira
  zoeiras: {
    lave:{rot:'Escrever “Lave-me”', pts:40, msg:'Lave-me!', ev:'lave', te:.75, som:'risca', cor:'#fff'},
    cara:{rot:'Desenhar carinha no vidro', pts:45, msg:'Carinha!', ev:'carinha', te:.7, som:'risca', cor:'#9fd3ef'},
    cone:{rot:'Pôr chapéu de cone', pts:50, msg:'Chapéu de cone!', ev:'cone', te:.55, som:'cone', cor:'#ff8a3d'},
    raio:{rot:'Pôr cartinha no raio', pts:45, msg:'Trrrrrr!', ev:'raio', te:.6, som:'risca', fim:'raio', cor:'#fff'},
    buzina:{rot:'Buzinar o carrinho', pts:50, msg:'Fon-fon!', ev:'buzina', te:.4, som:'fonfon', cor:'#ffd21f'}
  },
  picoleiro:['Hã?! Olha o picolé!','Quem buzinou aí?','Eu só tava descansando o olho...'],
  trotes:['Alô, é da padaria? Tem pão dormido? Então acorda ele!','Sua geladeira tá andando? Corre atrás!','É da pizzaria? Quero uma de vento, sem borda!'],
  bairros: [
    {id:'vila', nome:'Vila do Ipê', muros:['#f7b32b','#ef6f6c','#5fc9b8','#f5e6c8','#8d7fd6'], casas:['#ef5d4c','#2aa79b','#ffd35c','#4c86d9','#f28fb1'], camp:['simples','simples','cigarra','portao','portao','passaro'], arvore:'ipe'},
    {id:'velho', nome:'Centro Velho', muros:['#fff'], casas:['#e0574b','#3f8fcf','#f2c14e','#58b08a','#d77fb4','#f0efe6'], camp:['sino','sino','simples','portao','cigarra','musical'], arvore:'mangueira'},
    {id:'chique', nome:'Jardim Bacana', muros:['#f3f0ea','#d8cfc2','#6f6a78','#e9dcc3'], casas:['#ffffff','#cfd6dc','#e6c9a8','#5e6472'], camp:['interfone','interfone','interfone','musical','portao'], arvore:'mangueira'},
    {id:'mar', nome:'Beira-Mar', muros:['#ffffff','#ffd9c2','#c5ecec'], casas:['#36b5c9','#ffb84d','#ff7e6b','#9bd770','#fff1c9'], camp:['passaro','simples','portao','sino','musical'], arvore:'coqueiro'}
  ],
  desafios: [
    {ev:'toque', n:12, txt:'Toque 12 vezes em qualquer casa'},
    {ev:'nemviu', n:2, txt:'Se esconda e engane 2 moradores'},
    {ev:'portao', n:4, txt:'Bata 4 vezes no portão'},
    {ev:'escapou', n:3, txt:'Escape de 3 moradores'},
    {ev:'careta', n:3, txt:'Faça 3 caretas para quem está bravo'},
    {ev:'lave', n:2, txt:'Escreva “Lave-me” em 2 carros sujos'},
    {ev:'carinha', n:2, txt:'Desenhe carinha em 2 vidros empoeirados'},
    {ev:'cone', n:2, txt:'Ponha chapéu de cone em 2 carros'},
    {ev:'raio', n:1, txt:'Ponha uma cartinha no raio de uma bicicleta'},
    {ev:'buzina', n:1, txt:'Buzine o carrinho do picolé'},
    {ev:'manga', n:4, txt:'Pule e apanhe 4 mangas'},
    {ev:'olho', n:2, txt:'Toque 2 vezes sem o vigia da casa ver'},
    {ev:'molhou', n:2, txt:'Acerte 2 bexigas d’água'},
    {ev:'correria', n:3, txt:'Toque 3 campainhas durante a fuga'},
    {ev:'trote', n:1, txt:'Passe um trote no orelhão'}
  ],
  dicas: {
    andar:['Ande até a campainha e toque.','Setas ou A/D para andar, E para tocar. Também dá para clicar.','Use as setas para andar e o botão grande para tocar.'],
    toque:['Toque de novo para valer mais. Os pezinhos mostram se tem gente vindo!'],
    zoeira:['Carro, bicicleta e carrinho parados também têm pegadinha. Chegue perto!'],
    esconde:['Esconda-se atrás do carro, da árvore ou da caçamba antes de abrirem.'],
    fuga:['Corra! Troque de faixa e pule os obstáculos.','Corra! Cima e baixo trocam de faixa, espaço pula.','Corra! As setas trocam de faixa e o tênis pula.'],
    olho:['Tem alguém espiando! Toque só quando os olhos sumirem: vale o dobro.'],
    careta:['Careta de perto vale muito ponto, mas dá mais fôlego para quem corre.']
  }
};
