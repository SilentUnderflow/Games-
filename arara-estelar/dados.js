// Números do jogo: naves, inimigos, setores e chefões. Mexa aqui para ajustar a dificuldade.
const LARG = 216, ALT = 320;
const NAVES = [
  {id:'arara', nome:'Arara', vel:2.15, cad:7, dano:1, raio:2.4, vidas:3, bombas:2, tiro:'t-pena', frase:'Equilibrada, boa para aprender'},
  {id:'beijaflor', nome:'Beija-flor', vel:2.8, cad:5, dano:.72, raio:1.6, vidas:3, bombas:1, tiro:'t-verde', setor:1, frase:'Rápido e difícil de acertar, tiro fraco'},
  {id:'tucano', nome:'Tucano', vel:1.75, cad:9, dano:1.75, raio:2.8, vidas:4, bombas:3, tiro:'t-bico', setor:3, frase:'Lento, bico pesado, uma vida a mais'}
];
// vida em pontos de dano, pontos, raio de acerto e quantas sementes solta
const INIMIGOS = {
  sauva:{vida:2, pts:100, raio:7, sem:1}, vespa:{vida:3, pts:180, raio:7, sem:1}, libelula:{vida:2.5, pts:160, raio:8, sem:1},
  besouro:{vida:26, pts:700, raio:12, sem:5}, cigarra:{vida:15, pts:450, raio:10, sem:3}, aranha:{vida:9, pts:320, raio:9, sem:2},
  tatu:{vida:7, pts:260, raio:8, sem:2}, lagarta:{vida:3.5, pts:120, raio:6, sem:1}, lagartaCab:{vida:9, pts:400, raio:8, sem:3},
  vagalume:{vida:4, pts:200, raio:9, sem:0}
};
// cada onda é uma lista de esquadrões que entram um depois do outro (os movimentos estão em jogo.js)
const SETORES = [
  {nome:'Mata de Cobre', musica:'mata', chefe:'tanajura', ondas:[
    ['v','v','vagalume','arco','arcoDuplo'],
    ['arco','grade','vagalume','vespas','v'],
    ['libelulas','vespas','vagalume','grade','arcoDuplo','cigarra']]},
  {nome:'Mar de Ferrugem', musica:'mar', chefe:'louvadeus', ondas:[
    ['libelulas','aranhas','vagalume','arcoDuplo','besouro'],
    ['lagarta','vespas','vagalume','grade','aranhas'],
    ['besouro','libelulas','vagalume','lagarta','cigarra','vespas']]},
  {nome:'Cinturão de Gelo', musica:'gelo', chefe:'mariposa', ondas:[
    ['tatus','libelulas','vagalume','cigarras','arcoDuplo'],
    ['lagartas','tatus','vagalume','aranhas','vespas'],
    ['besouros','libelulas','vagalume','tatus','cigarras','grade']]},
  {nome:'Coração do Formigueiro', musica:'ninho', chefe:'colmeia', ondas:[
    ['grade','vespas','vagalume','besouros','aranhas'],
    ['lagartas','cigarras','vagalume','tatus','arcoDuplo','libelulas'],
    ['aranhas','besouros','vagalume','vespas','lagartas','cigarras','grade']]}
];
// ataques: o primeiro grupo vale até metade da vida, o segundo depois
const CHEFES = {
  tanajura:{nome:'Rainha Tanajura', vida:420, pts:8000, y:62, raio:22, mov:44, ataques:[['leque','crias','anel'],['leque','anel','investida','crias']], cria:'sauva', pausa:62},
  louvadeus:{nome:'Louva-a-Deus de Aço', vida:640, pts:12000, y:60, raio:20, mov:52, ataques:[['colunas','leque','investida'],['cruz','colunas','leque','investida']], cria:'vespa', pausa:54},
  mariposa:{nome:'Mariposa Polar', vida:860, pts:16000, y:58, raio:22, mov:40, ataques:[['cortina','anel','chuva'],['espiral','cortina','chuva','colunas']], cria:'libelula', pausa:48},
  colmeia:{nome:'Colmeia-Mãe', vida:1250, pts:25000, y:64, raio:32, mov:22, ataques:[['anel','cruz','cortina','crias'],['espiral','colunas','cruz','chuva','leque','crias']], cria:'vespa', pausa:42}
};
