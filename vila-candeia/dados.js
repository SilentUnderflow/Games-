/* Vila Candeia: tabelas do jogo. Quase todo ajuste de equilíbrio se faz só aqui. */
var VC = globalThis.VC = globalThis.VC || {};

VC.COLS = 14; VC.LINS = 9;
VC.VIDAS = 20;

/* Torres. dano por golpe, cad = golpes por segundo, alc = alcance em casas.
   Cada torre tem 3 níveis e depois uma escolha entre dois ofícios (esp). */
VC.TORRES = {
  estilingue: {
    nome: 'Estilingue', papel: 'Dano rápido', ar: true, terra: true,
    desc: 'Muitas pedrinhas por segundo, em terra e no ar. Sofre contra casca grossa.',
    niveis: [
      { custo: 50, dano: 7, cad: 2.0, alc: 2.4 },
      { custo: 45, dano: 11, cad: 2.4, alc: 2.6 },
      { custo: 85, dano: 16, cad: 2.7, alc: 2.8 }],
    esp: [
      { nome: 'Chuva de Seixos', desc: 'Atira em três alvos ao mesmo tempo.', custo: 170, dano: 21, cad: 3.0, alc: 3.0, multi: 3 },
      { nome: 'Olho Vivo', desc: 'Uma em cada quatro pedras acerta em cheio e vale cinco. Fura casca.', custo: 170, dano: 30, cad: 3.2, alc: 3.5, critico: 4, critMul: 5 }]
  },
  morteiro: {
    nome: 'Morteiro de Abóbora', curto: 'Morteiro', papel: 'Dano em área', ar: false, terra: true,
    desc: 'Abóboras que explodem em grupo. Não alcança quem voa.',
    niveis: [
      { custo: 90, dano: 24, cad: 0.55, alc: 3.0, raio: 0.95 },
      { custo: 80, dano: 42, cad: 0.6, alc: 3.2, raio: 1.0 },
      { custo: 130, dano: 70, cad: 0.65, alc: 3.4, raio: 1.1 }],
    esp: [
      { nome: 'Abóbora em Brasa', desc: 'Deixa o chão queimando por 3 segundos.', custo: 230, dano: 85, cad: 0.7, alc: 3.6, raio: 1.2, fogo: 45, fogoT: 3 },
      { nome: 'Abobrão', desc: 'Explosão enorme que atordoa por um instante.', custo: 230, dano: 210, cad: 0.42, alc: 3.6, raio: 1.6, atordoa: 0.7 }]
  },
  fonte: {
    nome: 'Fonte Gelada', curto: 'Fonte', papel: 'Lentidão', ar: true, terra: true, aura: true,
    desc: 'Tudo que passa perto anda mais devagar, até quem voa. Dano baixo.',
    niveis: [
      { custo: 70, dano: 3, cad: 1, alc: 1.7, lento: 0.30 },
      { custo: 60, dano: 6, cad: 1, alc: 1.85, lento: 0.38 },
      { custo: 100, dano: 11, cad: 1, alc: 2.0, lento: 0.45 }],
    esp: [
      { nome: 'Nevasca', desc: 'Área bem maior, com lentidão forte e dano constante.', custo: 180, dano: 30, cad: 1, alc: 2.7, lento: 0.55 },
      { nome: 'Geada Funda', desc: 'Congela tudo de tempos em tempos. Alvos na área sofrem 30% mais dano.', custo: 180, dano: 14, cad: 1, alc: 2.1, lento: 0.45, congela: 1.1, congelaCada: 4.5, fragil: 0.30 }]
  },
  besta: {
    nome: 'Besta do Mirante', curto: 'Besta', papel: 'Longo alcance', ar: true, terra: true, alvo: 'forte',
    desc: 'Um virote pesado de cada vez, de muito longe. Atravessa casca.',
    niveis: [
      { custo: 110, dano: 46, cad: 0.5, alc: 4.4 },
      { custo: 90, dano: 84, cad: 0.55, alc: 4.8 },
      { custo: 140, dano: 145, cad: 0.6, alc: 5.2 }],
    esp: [
      { nome: 'Arpão', desc: 'O virote atravessa todos na mesma linha.', custo: 240, dano: 200, cad: 0.65, alc: 5.4, perfura: true },
      { nome: 'Caça-Chefe', desc: 'Alcança quase o mapa todo. Dano 60% maior em chefões.', custo: 240, dano: 330, cad: 0.6, alc: 7.5, chefe: 1.6 }]
  },
  colmeia: {
    nome: 'Colmeia', papel: 'Dano contínuo', ar: true, terra: true, alvo: 'livre',
    desc: 'Ferroadas que doem por 4 segundos, ignoram casca e impedem a cura.',
    niveis: [
      { custo: 80, veneno: 9, cad: 0.8, alc: 2.5 },
      { custo: 70, veneno: 19, cad: 1.0, alc: 2.7 },
      { custo: 115, veneno: 35, cad: 1.2, alc: 2.9 }],
    esp: [
      { nome: 'Vespeiro', desc: 'As ferroadas pulam para até 3 vizinhos.', custo: 200, veneno: 50, cad: 1.4, alc: 3.1, espalha: 3 },
      { nome: 'Abelha-Rainha', desc: 'Cada ferroada tira também parte da vida total. Ótima contra gigantes.', custo: 200, veneno: 65, cad: 1.3, alc: 3.2, pct: 0.035 }]
  },
  candeeiro: {
    nome: 'Candeeiro', papel: 'Apoio', aura: true, apoio: true,
    desc: 'Não ataca. As torres vizinhas batem mais forte e mais rápido.',
    niveis: [
      { custo: 100, alc: 1.6, bDano: 0.18, bCad: 0.08 },
      { custo: 80, alc: 1.75, bDano: 0.28, bCad: 0.12 },
      { custo: 130, alc: 1.9, bDano: 0.38, bCad: 0.16 }],
    esp: [
      { nome: 'Farol Alto', desc: 'Luz mais larga e mais forte. Também aumenta o alcance das vizinhas.', custo: 210, alc: 2.6, bDano: 0.55, bCad: 0.22, bAlc: 0.15 },
      { nome: 'Barraca da Feira', desc: 'Rende moedas a cada onda vencida e a cada monstro derrotado por perto.', custo: 180, alc: 2.3, bDano: 0.38, bCad: 0.16, renda: 45, gorjeta: 1 }]
  }
};
VC.ORDEM = ['estilingue', 'morteiro', 'fonte', 'besta', 'colmeia', 'candeeiro'];
VC.VENDA = 0.7;
VC.ALVOS = { primeiro: 'Primeiro da fila', ultimo: 'Último da fila', forte: 'Mais forte', perto: 'Mais perto', livre: 'Sem ferroada' };

/* Monstros. v = casas por segundo, casca = dano descontado de cada golpe. */
VC.MONSTROS = {
  f: { id: 'fuligem', nome: 'Fuligem', hp: 34, v: 0.9, casca: 0, moeda: 5, tam: 0.30, desc: 'Bolota de fumaça. Comum e sem segredo.' },
  p: { id: 'pingo', nome: 'Pingo', hp: 14, v: 1.15, casca: 0, moeda: 2, tam: 0.19, desc: 'Fraco, mas vem em bando. Dano em área resolve.' },
  l: { id: 'lebreu', nome: 'Lebréu', hp: 30, v: 1.9, casca: 0, moeda: 5, tam: 0.27, desc: 'Corre muito. Segure com a Fonte Gelada.' },
  c: { id: 'cascudo', nome: 'Cascudo', hp: 62, v: 0.65, casca: 9, moeda: 9, tam: 0.32, desc: 'Casca grossa: golpes fracos quase não arranham. Besta e Colmeia passam.' },
  t: { id: 'traca', nome: 'Traça', hp: 28, v: 1.15, casca: 0, moeda: 5, tam: 0.26, voa: true, desc: 'Voa em linha reta até a luz. O Morteiro não alcança.' },
  m: { id: 'mofo', nome: 'Mofo', hp: 105, v: 0.75, casca: 0, moeda: 9, tam: 0.33, regen: 0.05, desc: 'Se cura o tempo todo. As ferroadas da Colmeia impedem a cura.' },
  b: { id: 'baba', nome: 'Babão', hp: 130, v: 0.7, casca: 0, moeda: 9, tam: 0.37, divide: ['p', 3], desc: 'Ao ser derrotado, vira três Pingos.' },
  n: { id: 'carpideira', nome: 'Carpideira', hp: 95, v: 0.8, casca: 0, moeda: 12, tam: 0.32, cura: 0.045, curaR: 1.5, desc: 'Cura os monstros em volta. Mire nela primeiro.' },
  z: { id: 'zangalhao', nome: 'Zangalhão', hp: 120, v: 0.8, casca: 6, moeda: 14, tam: 0.36, voa: true, desc: 'Voa e tem casca. Besta e Colmeia dão conta.' },
  g: { id: 'tocao', nome: 'Tocão', hp: 380, v: 0.5, casca: 5, moeda: 24, tam: 0.44, vidas: 3, desc: 'Tronco ambulante, lento e muito resistente. Apaga 3 chamas.' },
  A: { id: 'donafuligem', nome: 'Dona Fuligem', hp: 750, v: 0.5, casca: 0, moeda: 90, tam: 0.62, chefe: true, vidas: 8, ninhada: ['p', 4], desc: 'Solta Pingos sempre que perde um quarto da vida.' },
  B: { id: 'reicascudo', nome: 'Rei Cascudo', hp: 1000, v: 0.42, casca: 14, moeda: 120, tam: 0.62, chefe: true, vidas: 8, quebra: true, desc: 'Casca de ferro. Na metade da vida a casca quebra e ele dispara.' },
  C: { id: 'mariposa', nome: 'Mariposa-Rainha', hp: 1100, v: 0.34, casca: 3, moeda: 130, tam: 0.62, chefe: true, vidas: 8, voa: true, invoca: ['t', 2, 5], desc: 'Voa, então o Morteiro não alcança. Chama Traças pelo caminho.' },
  D: { id: 'apagador', nome: 'Apagador-Mor', hp: 1900, v: 0.42, casca: 6, moeda: 140, tam: 0.64, chefe: true, vidas: 10, apaga: [6, 3.5, 2.6], desc: 'Abafa uma torre próxima por alguns segundos. Espalhe suas defesas.' },
  E: { id: 'tocovelho', nome: 'Toco Velho', hp: 2300, v: 0.36, casca: 8, moeda: 150, tam: 0.68, chefe: true, vidas: 10, regen: 0.012, invoca: ['m', 1, 7], desc: 'Se cura e brota Mofos. Ferroadas cortam a cura.' },
  F: { id: 'breu', nome: 'O Grande Breu', hp: 5200, v: 0.36, casca: 8, moeda: 0, tam: 0.80, chefe: true, vidas: 20, apaga: [5, 3, 3], fases: true, desc: 'A própria escuridão. Fica mais rápido e chama ajuda a cada terço da vida.' }
};

/* Ondas: letra do monstro + quantidade + ":" + intervalo em segundos.
   Grupos separados por espaço saem em sequência; "&" sai junto com o anterior. */
VC.MAPAS = [
  { id: 'girassois', nome: 'Campo dos Girassóis', dica: 'Um caminho só, cheio de curvas. Bom para aprender.',
    moedas: 170, hp: 1, cresce: 0.10, tema: 'campo',
    caminhos: [[[-1, 2], [3, 2], [3, 6], [7, 6], [7, 2], [11, 2], [11, 5], [12, 5]]],
    vila: [[12, 4], [13, 4], [12, 5], [13, 5], [12, 6], [13, 6]],
    bloq: [[0, 0], [1, 0], [5, 0], [13, 0], [13, 1], [0, 8], [5, 8], [9, 8], [10, 8], [0, 5], [9, 5]],
    ondas: ['f6:1.2', 'f9:1', 'p12:.5', 'f6:.9 l4:.9', 't6:1.1', 'c5:1.4 &p10:.6', 'l10:.7', 'f10:.6 &t6:1.2', 'b5:1.5 c4:1.3', 'p10:.4 A1:1 f8:.9'] },
  { id: 'riacho', nome: 'Pomar do Riacho', dica: 'O riacho corta o mapa ao meio. Só uma ponte passa.',
    moedas: 190, hp: 1.1, cresce: 0.115, tema: 'pomar',
    caminhos: [[[-1, 7], [4, 7], [4, 4], [1, 4], [1, 1], [9, 1], [9, 7], [12, 7]]],
    vila: [[12, 6], [13, 6], [12, 7], [13, 7], [12, 8], [13, 8]],
    agua: [[6, 0], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [6, 7], [6, 8]], pontes: [[6, 1]],
    bloq: [[0, 0], [13, 0], [12, 0], [0, 5], [2, 8], [11, 3], [13, 3], [7, 8], [3, 0]],
    ondas: ['f8:1', 'l6:1', 'f8:.8 p10:.4', 't8:1', 'c6:1.3', 'm4:1.8 &f8:.9', 'l12:.6', 'b6:1.4 &t6:1.4', 'c8:1 &p14:.5', 'm7:1.2 l6:.6', 't14:.6', 'c5:1.2 B1:1 &f12:.9'] },
  { id: 'salinas', nome: 'Salinas Rosadas', dica: 'Duas entradas que se encontram no meio.',
    moedas: 220, hp: 1.2, cresce: 0.12, tema: 'sal',
    caminhos: [[[-1, 1], [5, 1], [5, 4], [8, 4], [8, 1], [11, 1], [11, 4], [12, 4]], [[-1, 7], [5, 7], [5, 4], [8, 4], [8, 1], [11, 1], [11, 4], [12, 4]]],
    vila: [[12, 3], [13, 3], [12, 4], [13, 4], [12, 5], [13, 5]],
    agua: [[1, 4], [2, 4], [1, 5], [10, 7], [11, 7], [10, 8], [11, 8]], bloq: [[0, 0], [13, 0], [7, 8], [13, 7], [6, 0], [2, 3], [8, 7]],
    ondas: ['f10:.8', 'p20:.35', 'l10:.7', 't10:.8 &f8:1', 'c8:1', 'n2:3 &f14:.6', 'm8:1', 'l10:.5 &p16:.4', 'z5:1.6 &t8:.9', 'b8:1 &c6:1.3', 'g3:2.5 &l8:.9', 'n3:2 &m8:.9', 't16:.4 &c8:1', 'z4:1.5 C1:1 &f16:.8'] },
  { id: 'serra', nome: 'Serra do Vento', dica: 'Uma espiral longa. O centro enxerga tudo, mas quem voa corta caminho.',
    moedas: 240, hp: 1.35, cresce: 0.125, tema: 'neve',
    caminhos: [[[2, -1], [2, 7], [11, 7], [11, 1], [5, 1], [5, 4], [8, 4]]], voo: [[-1, 8], [8, 4]],
    vila: [[8, 3], [9, 3], [8, 4], [9, 4], [8, 5], [9, 5]],
    bloq: [[0, 0], [0, 1], [13, 0], [13, 4], [13, 8], [0, 6], [7, 0], [6, 8], [3, 3], [12, 8], [8, 8], [0, 3]],
    ondas: ['f12:.7', 'l10:.6', 'c8:1', 't10:.8', 'b7:1 &p14:.5', 'g3:2.5', 'm10:.8 &n2:4', 'z7:1.2', 'l18:.4', 'c12:.7 &n2:3', 'g5:1.8 &p20:.4', 't20:.35', 'm10:.7 &b6:1.2', 'z8:1 &l12:.7', 'g3:2 D1:1 &c10:1.2'] },
  { id: 'mangue', nome: 'Mangue das Lanternas', dica: 'Duas trilhas que só se juntam na vila. Divida bem as moedas.',
    moedas: 350, hp: 1.3, cresce: 0.125, tema: 'mangue',
    caminhos: [[[-1, 1], [4, 1], [4, 3], [8, 3], [8, 1], [12, 1], [12, 4]], [[-1, 7], [3, 7], [3, 5], [7, 5], [7, 7], [12, 7], [12, 4]]],
    vila: [[12, 4], [13, 3], [13, 4], [13, 5]],
    agua: [[0, 4], [1, 4], [10, 4], [10, 5], [5, 8], [4, 8], [6, 0], [6, 1]], bloq: [[0, 0], [13, 0], [13, 8], [0, 8], [2, 3], [9, 8], [10, 0]],
    ondas: ['f14:.7', 'p24:.3', 'c10:.9', 'l14:.6', 't12:.7 &f10:.8', 'b8:1 &n2:3', 'm10:.8', 'g4:2 &p16:.5', 'z8:1.1', 'l20:.4 &c8:1', 'n4:2 &b10:.8', 't24:.3', 'g6:1.5 &m8:1', 'z8:.9 &l14:.6', 'c14:.6 &n4:2', 'g4:1.5 E1:1 &m8:1.2'] },
  { id: 'noite', nome: 'Noite da Grande Candeia', dica: 'O caminho cruza com ele mesmo, e o Breu vem pessoalmente.',
    moedas: 350, hp: 1.4, cresce: 0.13, tema: 'noite',
    caminhos: [[[-1, 4], [9, 4], [9, 1], [4, 1], [4, 7], [12, 7], [12, 4]], [[6, -1], [6, 1], [4, 1], [4, 7], [12, 7], [12, 4]]],
    vila: [[12, 4], [13, 3], [13, 4], [13, 5]],
    bloq: [[0, 0], [1, 0], [13, 0], [12, 0], [0, 8], [1, 8], [6, 8], [2, 6], [11, 5], [7, 0], [13, 8], [2, 2]],
    ondas: ['f16:.6', 'l14:.6', 'c10:.8 &p14:.5', 't16:.5', 'm10:.8 &n2:3', 'g4:2 &f14:.6', 'A1:1 &p24:.3', 'z9:1', 'l24:.35 &b8:1', 'c16:.5 &n3:2.5', 'B1:1 &g3:2.5', 't20:.42 &m8:1', 'g7:1.3', 'z10:.8 &l16:.5', 'C1:1 &c12:.8', 'n5:1.5 &g6:1.6', 'b16:.6 &z8:1', 'g4:1.5 F1:1 &m10:1.2 &l12:1'] }
];

VC.NIVEIS = {
  facil: { nome: 'Tranquilo', hp: 0.72, desc: 'Monstros com menos vida' },
  normal: { nome: 'Normal', hp: 1, desc: 'O equilíbrio pensado para o jogo' },
  dificil: { nome: 'Difícil', hp: 1.3, desc: 'Monstros com 30% mais vida' }
};
