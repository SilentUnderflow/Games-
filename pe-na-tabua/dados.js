// Tudo que é texto, preço e número do jogo.
window.D = {
  cores:[['Vermelho','#e23427'],['Laranja','#ff7a1a'],['Amarelo','#ffc71f'],['Verde-limão','#a6d92b'],['Verde','#0f9d58'],['Turquesa','#16b3b0'],['Azul-céu','#4cb4f0'],['Azul','#1f55d6'],['Roxo','#7b3fd1'],['Rosa','#ff5fa2'],['Vinho','#8c1c3c'],['Marrom','#7a4a2b'],['Madeira','#d9a066'],['Branco','#fff8ea'],['Cinza','#8d93a3'],['Preto','#2c2740']],
  // v velocidade, a agilidade, f firmeza, b freio (somados à base)
  pecas:{
    rodas:{nome:'Rodas',ops:[
      {id:'4',nome:'4 rodas',sobre:'Estável. Escorrega na curva, mas não tomba.',v:0,a:0,f:2,b:0},
      {id:'3',nome:'3 rodas',sobre:'Muito ágil. Se abusar da curva, levanta a roda e tomba.',v:.4,a:3,f:0,b:0}]},
    freio:{nome:'Freio',ops:[
      {id:'sem',nome:'Sem freio',sobre:'Mais leve e mais rápido. Para frear, só gastando o chinelo.',v:1.2,a:0,f:0,b:0},
      {id:'alavanca',nome:'Alavanca de pau',sobre:'Borracha de pneu na ponta. Freia bem.',v:0,a:0,f:0,b:5},
      {id:'pedal',nome:'Pedal de pneu',sobre:'Freia na hora, mas pesa.',v:-.5,a:0,f:.5,b:8}]},
    banco:{nome:'Banco',ops:[
      {id:'sem',nome:'Sem banco',sobre:'Sentado na tábua, baixinho e veloz. Qualquer tranco derruba.',v:1,a:.4,f:0,b:0},
      {id:'caixote',nome:'Caixote de feira',sobre:'Segura bem as costas.',v:0,a:0,f:2,b:0},
      {id:'praia',nome:'Cadeira de praia',sobre:'Leve e confortável.',v:.3,a:0,f:1.4,b:0},
      {id:'pneu',nome:'Pneu velho',sobre:'Amortece os buracos.',v:-.3,a:-.3,f:3,b:0},
      {id:'sofa',nome:'Sofá da vó',sobre:'Ninguém cai dele. Pesado que só.',v:-.8,a:-.6,f:4,b:0,preco:120}]},
    tabua:{nome:'Tábua',ops:[
      {id:'obra',nome:'Tábua de obra',sobre:'A clássica.',v:0,a:0,f:0,b:0},
      {id:'bico',nome:'Bico de foguete',sobre:'Corta o vento.',v:.8,a:-.3,f:0,b:0},
      {id:'prancha',nome:'Prancha',sobre:'Fininha, vira fácil.',v:.2,a:.8,f:-.4,b:0,preco:60},
      {id:'porta',nome:'Porta velha',sobre:'Larga e firme. Tem até maçaneta.',v:-.3,a:-.3,f:1.4,b:0,preco:60}]},
    rolamento:{nome:'Rolamentos',ops:[
      {id:'aco',nome:'Aço grande',sobre:'Saído direto da oficina.',v:0,a:0,f:0,b:0},
      {id:'graxa',nome:'Engraxado',sobre:'Preto de graxa, gira solto.',v:.6,a:0,f:0,b:0,preco:80},
      {id:'caminhao',nome:'De caminhão',sobre:'Gigante. Passa por cima de buraco.',v:.3,a:-.6,f:1.6,b:0,preco:140},
      {id:'colorido',nome:'Bolinha de gude',sobre:'Esferas coloridas, curva macia.',v:.3,a:.6,f:0,b:0,preco:160},
      {id:'ouro',nome:'Dourado',sobre:'O mais rápido da rua. Todo mundo olha.',v:1.4,a:0,f:.3,b:0,preco:400}]},
    desenho:{nome:'Desenho na tábua',ops:[
      {id:'liso',nome:'Liso'},{id:'listras',nome:'Listras'},{id:'raio',nome:'Raio'},{id:'chama',nome:'Fogo'},{id:'xadrez',nome:'Xadrez'},{id:'calcadao',nome:'Calçadão'},{id:'estrelas',nome:'Estrelas'},{id:'bolinhas',nome:'Bolinhas'},{id:'onca',nome:'Onça'},{id:'azulejo',nome:'Azulejo'},{id:'chita',nome:'Chita'},{id:'tubarao',nome:'Tubarão'}]},
    frente:{nome:'Na frente',ops:[
      {id:'nada',nome:'Nada'},{id:'buzina',nome:'Buzina fom-fom'},{id:'farol',nome:'Farol de lata'},{id:'catavento',nome:'Cata-vento'},{id:'boi',nome:'Boi-bumbá',preco:90},{id:'carranca',nome:'Carranca',preco:110}]},
    tras:{nome:'Atrás',ops:[
      {id:'nada',nome:'Nada'},{id:'bandeira',nome:'Bandeirinha'},{id:'latinhas',nome:'Latinhas'},{id:'rabiola',nome:'Rabiola'},{id:'radio',nome:'Radinho',preco:70},{id:'garrafas',nome:'Turbo de garrafa',preco:100}]},
    capacete:{nome:'Na cabeça',ops:[
      {id:'nada',nome:'Só o cabelo'},{id:'coquinho',nome:'Capacete'},{id:'bone',nome:'Boné virado'},{id:'panela',nome:'Panela'},{id:'escorredor',nome:'Escorredor',preco:50},{id:'couro',nome:'Chapéu de couro',preco:90}]}
  },
  abas:[
    {id:'montar',nome:'Montar',pecas:['rodas','freio','banco','tabua','rolamento']},
    {id:'pintar',nome:'Pintar',cores:[['cor1','Cor da tábua'],['cor2','Cor do desenho'],['cor3','Cor das peças']],pecas:['desenho'],nome_carro:1},
    {id:'enfeitar',nome:'Enfeitar',pecas:['frente','tras']},
    {id:'piloto',nome:'Piloto',turma:1,pecas:['capacete']}],
  turma:[
    {id:'juca',nome:'Juca',pele:'#b9774a',cabelo:'curto',cor:'#3b2018',camisa:'#ffd21f',manga:'#1f9d55',calca:'#2456c4',pe:'#e23427',n:'10'},
    {id:'bia',nome:'Bia',pele:'#7d4a2c',cabelo:'pompons',cor:'#22130f',camisa:'#ff5d8f',manga:'#ffffff',calca:'#5a3bbd',pe:'#ffd21f',n:'7'},
    {id:'tico',nome:'Tico',pele:'#f0bd94',cabelo:'tigela',cor:'#d9772b',camisa:'#23a6a0',manga:'#fff3d6',calca:'#7a4a2b',pe:'#1f55d6',n:'8'},
    {id:'nanda',nome:'Nanda',pele:'#d99a6c',cabelo:'rabo',cor:'#2a1a18',camisa:'#ff8a1f',manga:'#ffe27a',calca:'#1d7a6b',pe:'#ffffff',n:'11'}],
  rivais:[
    {id:'zeca',nome:'Zeca Rabiola',pele:'#8a5636',cabelo:'curto',cor:'#1f1412',camisa:'#4cb4f0',manga:'#fff8ea',calca:'#e23427',pe:'#ffc71f',n:'22',hab:.97,
      cfg:{rodas:'3',freio:'sem',banco:'sem',tabua:'obra',rolamento:'aco',desenho:'listras',cor1:'#4cb4f0',cor2:'#fff8ea',cor3:'#e23427',frente:'catavento',tras:'rabiola',capacete:'bone',nome:'EMPINA'},falas:['Voei, fui!','Dá linha!']},
    {id:'marreta',nome:'Marretinha',pele:'#eab38a',cabelo:'tigela',cor:'#4a2a18',camisa:'#8d93a3',manga:'#2c2740',calca:'#7a4a2b',pe:'#2c2740',n:'99',hab:.94,
      cfg:{rodas:'4',freio:'pedal',banco:'sofa',tabua:'porta',rolamento:'caminhao',desenho:'onca',cor1:'#ff7a1a',cor2:'#7a4a2b',cor3:'#7a4a2b',frente:'carranca',tras:'radio',capacete:'panela',nome:'SAI DA FRENTE'},falas:['Sai da frente!','Licença, ô!']},
    {id:'lili',nome:'Lili Faísca',pele:'#f3c7a4',cabelo:'rabo',cor:'#c2341f',camisa:'#2c2740',manga:'#ff5fa2',calca:'#ff5fa2',pe:'#ffffff',n:'13',hab:1,
      cfg:{rodas:'3',freio:'alavanca',banco:'caixote',tabua:'bico',rolamento:'graxa',desenho:'raio',cor1:'#7b3fd1',cor2:'#ffc71f',cor3:'#ff5fa2',frente:'farol',tras:'garrafas',capacete:'coquinho',nome:'FAÍSCA'},falas:['Comeu poeira!','Olha a faísca!']},
    {id:'bolacha',nome:'Duda Bolacha',pele:'#c98a5e',cabelo:'pompons',cor:'#3a1d12',camisa:'#ffc71f',manga:'#0f9d58',calca:'#0f9d58',pe:'#ff7a1a',n:'4',hab:.92,
      cfg:{rodas:'4',freio:'alavanca',banco:'praia',tabua:'prancha',rolamento:'aco',desenho:'calcadao',cor1:'#fff8ea',cor2:'#2c2740',cor3:'#0f9d58',frente:'buzina',tras:'bandeira',capacete:'nada',nome:'BEIRA-MAR'},falas:['Fom-fom!','Deixa eu passar!']},
    {id:'couro',nome:'Chico Sela',pele:'#a8683f',cabelo:'curto',cor:'#1f1412',camisa:'#e23427',manga:'#fff8ea',calca:'#1f55d6',pe:'#7a4a2b',n:'5',hab:.98,
      cfg:{rodas:'4',freio:'sem',banco:'pneu',tabua:'obra',rolamento:'colorido',desenho:'chita',cor1:'#e23427',cor2:'#ffc71f',cor3:'#0f9d58',frente:'boi',tras:'bandeira',capacete:'couro',nome:'OXENTE'},falas:['Eita, lasqueira!','Segura, peão!']}],
  novo:{rodas:'4',freio:'alavanca',banco:'caixote',tabua:'obra',rolamento:'aco',desenho:'raio',cor1:'#e23427',cor2:'#ffc71f',cor3:'#1f55d6',frente:'buzina',tras:'bandeira',capacete:'coquinho',piloto:'juca',nome:'PÉ NA TÁBUA'},
  // t: [metros, curva (graus no trecho, + direita), descida (metros por metro)]
  pistas:[
    {id:'vila',nome:'Ladeira do Ipê',sobre:'Rua de bairro, larga e boa para aprender.',W:5.4,semente:7,piso:0,tema:'vila',forca:.9,
      t:[[60,0,.1],[70,0,.13],[70,40,.12],[60,0,.13],[80,-62,.12],[70,0,.15],[60,30,.12],[60,-40,.12],[90,0,.15],[80,60,.11],[70,-34,.13],[90,0,.15],[70,-38,.12],[60,40,.13],[110,0,.14]],
      mix:{buraco:3,lombada:3,cones:3,carro:3,galinha:2,rampa:2,caixote:1,poca:1}},
    {id:'centro',nome:'Beco do Sino',sobre:'Paralelepípedo que treme até o dente.',W:4.8,semente:21,piso:1,tema:'centro',forca:.96,
      t:[[50,0,.11],[70,-48,.13],[50,20,.13],[60,60,.12],[80,0,.16],[60,-70,.12],[50,0,.14],[60,66,.12],[60,-50,.13],[90,0,.17],[60,44,.12],[60,-62,.12],[80,0,.15],[70,58,.12],[60,-30,.13],[100,0,.14]],
      mix:{buraco:3,caixote:4,carro:2,caramelo:3,rampa:2,poca:2,lombada:1,galinha:1}},
    {id:'morro',nome:'Morro do Mirante',sobre:'Estreito, íngreme e cheio de curva.',W:4.3,semente:33,piso:2,tema:'morro',forca:1,
      t:[[50,0,.13],[56,62,.14],[40,0,.17],[56,-78,.13],[56,60,.14],[70,0,.19],[56,-70,.13],[40,0,.16],[56,84,.13],[60,-58,.14],[70,0,.19],[56,70,.13],[56,-80,.13],[50,30,.16],[60,-40,.14],[60,46,.15],[100,0,.14]],
      mix:{buraco:4,lombada:2,caramelo:3,cones:2,cacamba:2,rampa:3,galinha:2,caixote:2}},
    {id:'praia',nome:'Serra da Maresia',sobre:'Descida longa até o mar. Dá para voar.',W:5.6,semente:52,piso:0,tema:'praia',forca:1.03,
      t:[[60,0,.13],[90,-54,.14],[80,58,.14],[100,0,.18],[80,-66,.14],[70,30,.15],[80,64,.14],[110,0,.19],[90,-70,.13],[80,68,.14],[60,-20,.16],[110,0,.18],[80,52,.14],[80,-60,.13],[120,0,.14]],
      mix:{areia:4,buraco:3,cones:2,cacamba:2,rampa:4,carro:3,poca:2,galinha:1}},
    {id:'junina',nome:'Noite de São João',sobre:'Arraial aceso, bandeirinha e muita barraca.',W:4.9,semente:64,piso:1,tema:'junina',forca:1.06,
      t:[[50,0,.13],[64,58,.14],[60,-66,.14],[80,0,.18],[60,-54,.14],[60,72,.13],[50,0,.17],[60,-70,.13],[60,64,.14],[90,0,.19],[60,-60,.13],[56,76,.13],[60,-70,.14],[50,0,.17],[60,50,.14],[60,-40,.14],[110,0,.15]],
      mix:{caixote:4,buraco:3,caramelo:2,galinha:3,poca:2,rampa:3,lombada:2,cones:2}}],
  premio:[60,40,25,15,10,8],
  falasBatida:['Ô, barbeiro!','Ei, olha a frente!','Vai com calma!','Chega pra lá!'],
  falasTombo:['Ralei o joelho!','Ai, meu cotovelo!','Cadê o Merthiolate?','Nem doeu!','Mãe vai ver...'],
  ordinal:n=>n+'º'
};
