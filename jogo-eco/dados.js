// Textos das fases, na mesma ordem de rust/src/fases.rs, onde ficam as medidas, as metas e as soluções.
// O id guarda o progresso: pode mudar o nome e a ordem, mas nunca o id.
// As dicas vão do empurrãozinho à quase resposta e só aparecem quando a pessoa pede.
window.DADOS = {
  setores: ['Manhã', 'Tarde', 'Noite'],
  fases: [
    { id: 'primeiro-eco', nome: 'Primeiro eco', intro: 'Pise na placa e grave um eco. Ele fica lá, e você passa.',
      dicas: ['O portão só abre com alguém em cima da placa.', 'Esse alguém pode ser a sua gravação.', 'Vá até a placa, grave o eco ali e depois siga para a saída.'] },
    { id: 'dois-lugares', nome: 'Dois lugares', intro: 'Dois portões, duas placas. Cada gravação já conta com as anteriores.',
      dicas: ['A segunda placa fica depois do primeiro portão.', 'O segundo eco pode usar o portão que o primeiro abriu.', 'Um eco na primeira placa, outro passa e fica na segunda. Depois é só atravessar.'] },
    { id: 'degrau', nome: 'Degrau', intro: 'Alto demais para pular. Mas dá para pisar na cabeça de um eco.',
      dicas: ['Você alcança um degrau de 1. O muro tem 2.', 'Um eco encostado no muro vira degrau.', 'Grave parado junto ao muro, pule na cabeça do eco e de lá para cima.'] },
    { id: 'escudo', nome: 'Escudo', intro: 'Encostar no laser encerra a gravação, e o eco fica ali fazendo sombra.',
      dicas: ['A luz sai de um poste e corre até o outro.', 'Depois do eco a luz não chega.', 'Encoste no laser perto do poste de onde a luz sai e passe do outro lado do eco.'] },
    { id: 'agenda', nome: 'Agenda', intro: 'Duas placas e um eco só.',
      dicas: ['Os dois portões não precisam abrir ao mesmo tempo.', 'O eco pode ficar em uma placa e depois ir para a outra.', 'Conte uns dois segundos na placa do círculo e vá para a do triângulo. Espere entre os portões.'] },
    { id: 'troca-de-guarda', nome: 'Troca de guarda', intro: 'O segundo portão funciona ao contrário: fecha quando alguém pisa na placa.',
      dicas: ['Com o eco parado na placa, um portão abre e o outro fecha.', 'Você só precisa do primeiro portão por um instante.', 'O eco segura a placa uns segundos e sai. Espere entre os dois portões.'] },

    { id: 'degrau-e-peso', nome: 'Degrau e peso', intro: 'O muro pede ajuda. O portão lá em cima também.',
      dicas: ['O que você precisa primeiro, o degrau ou o portão?', 'Depois que você subiu, o eco está livre.', 'O eco espera encostado no muro até você subir e então caminha até a placa.'] },
    { id: 'ultima-luz', nome: 'Última luz', intro: 'Enquanto a luz chega ao outro lado, a ponte existe. E o portão fica fechado.',
      dicas: ['A ponte quer luz, o portão quer sombra.', 'Você não precisa das duas coisas ao mesmo tempo.', 'O eco espera você atravessar a ponte e só então encosta no laser.'] },
    { id: 'tres-favores', nome: 'Três favores', intro: 'Dois portões, um laser e um eco só.',
      dicas: ['O mesmo laser cruza as duas faixas.', 'O eco ainda vale como peso depois de encostar na luz.', 'Ele segura a primeira placa até você passar e depois encosta no laser em cima da segunda.'] },
    { id: 'boa-companhia', nome: 'Boa companhia', intro: 'O botão chama o elevador por três segundos. Lá em cima ainda falta um pouco.',
      dicas: ['Do alto do elevador, o muro continua alto demais. Como em Degrau.', 'O eco pode fazer a viagem também.', 'Grave um eco que aperta o botão, entra no elevador e sobe. Depois suba e use a cabeça dele.'] },
    { id: 'ponte-de-uma-vez', nome: 'Ponte de uma vez só', intro: 'A luz segura a ponte. A luz atravessa a ponte.',
      dicas: ['Quem encosta no laser apaga a ponte. Repare onde o eco ficou.', 'O eco não cai: ele repete o lugar, não o chão.', 'Deixe o eco parar no laser e use a cabeça dele como pedra para cruzar o vão.'] },
    { id: 'ordem-de-chamada', nome: 'Ordem de chamada', intro: 'Tudo aberto, e só um laser no caminho.',
      dicas: ['O que mais se fecha quando a luz apaga?', 'A placa faz o mesmo que a luz, mas a porta dela também vive da luz.', 'Primeiro grave quem vai até a placa. Só depois grave quem faz a sombra.'] },

    { id: 'elevador-teimoso', nome: 'Elevador teimoso', intro: 'Com alguém na placa o elevador desce. Sem ninguém, sobe.',
      dicas: ['Escreva o que a placa precisa estar fazendo em cada trecho do seu caminho.', 'Para chamar, pisada. Para subir, livre. E o portão lá em cima?', 'O eco pisa, sai enquanto você sobe e volta para a placa.'] },
    { id: 'torre-viva', nome: 'Torre viva', intro: 'A placa larga só funciona com dois corpos. E o muro tem três de altura.',
      dicas: ['Dois ecos bastam para o muro. E bastam para a placa.', 'Nenhum dos dois precisa morar na torre.', 'Um embaixo, outro na cabeça dele, até você subir. Depois os dois descem e vão para a placa.'] },
    { id: 'chao-emprestado', nome: 'Chão emprestado', intro: 'Quando há ponte, não há porta.',
      dicas: ['Você precisa estar em cima do vão quando a ponte sumir.', 'O eco que parou na ponte não depende dela.', 'Um eco segura a placa e depois sai. Outro para no fim da ponte. Espere na cabeça dele até o portão abrir.'] },
    { id: 'antes-da-sombra', nome: 'Antes da sombra', intro: 'Lá em cima, um portão quer a luz acesa. A placa do outro está atrás da luz.',
      dicas: ['Passe pelo portão da luz enquanto ela existe.', 'Encostar no laser é a última coisa que um eco faz. O que ele pode fazer antes?', 'Um eco serve de degrau, espera você passar pelo portão da luz e só então faz a sombra. O outro espera a sombra e corre para a placa.'] },
    { id: 'contrapeso', nome: 'Contrapeso', intro: 'Dois corpos chamam o elevador. Ninguém sobe enquanto eles ficam.',
      dicas: ['O elevador só sobe quando a dupla se desfaz.', 'Quem sai da dupla pode servir em outro lugar. E quem faz sombra lá em cima?', 'Dois ecos na placa larga; um deles sai para a outra placa quando o elevador já tem gente. Um terceiro sobe e encosta no laser.'] },
    { id: 'ponte-ou-porta', nome: 'Ponte ou porta', intro: 'A luz, as pontes e a porta dependem umas das outras.',
      dicas: ['O primeiro vão pede sombra. Quem devolve as pontes depois?', 'A última porta só abre quando as pontes somem. Lembre de Chão emprestado.', 'Um eco para no laser, outro segura a placa e depois sai, e o terceiro fica no fim da segunda ponte para você subir nele.'] }
  ]
};
