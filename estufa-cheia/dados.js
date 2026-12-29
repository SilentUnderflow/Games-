// Conteúdo do jogo: receitas, clientes, dias e loja. Mexa aqui para mudar o equilíbrio.
const RECEITAS = {
  pastelC:  { nome: 'Pastel de carne',   preco: 8,  est: 'frit',  tempo: 6,   jan: 5.5, dia: 1, dica: 'Frite e tire do óleo quando ficar dourado.' },
  laranja:  { nome: 'Suco de laranja',   preco: 7,  est: 'beb',   tempo: 3,   dia: 1, dica: 'Bate sozinho e não passa do ponto.' },
  coxinha:  { nome: 'Coxinha',           preco: 7,  est: 'frit',  tempo: 7.5, jan: 5.5, dia: 2, dica: 'Vai no óleo também, mas demora um pouco mais.' },
  pdq:      { nome: 'Pão de queijo',     preco: 6,  est: 'forno', tempo: 9,   jan: 8,   dia: 3, dica: 'O forno é lento e perdoa mais. Adiante alguns.' },
  pastelQ:  { nome: 'Pastel de queijo',  preco: 8,  est: 'frit',  tempo: 5,   jan: 4.5, dia: 4, dica: 'É o retangular. Frita mais rápido que o de carne.' },
  misto:    { nome: 'Misto',             preco: 11, ing: ['presunto', 'queijo'], dia: 5, dica: 'Pão, presunto e queijo na tábua.' },
  cafe:     { nome: 'Cafezinho',         preco: 5,  est: 'beb',   tempo: 2.2, dia: 7, dica: 'Sai rapidinho da máquina.' },
  xburg:    { nome: 'X-burguer',         preco: 15, ing: ['burger', 'queijo'], dia: 8, dica: 'Grelhe a carne na chapa e monte com queijo.' },
  bauru:    { nome: 'Bauru',             preco: 13, ing: ['presunto', 'queijo', 'tomate'], dia: 9, dica: 'É um misto com tomate.' },
  maracuja: { nome: 'Suco de maracujá',  preco: 9,  est: 'beb',   tempo: 3.4, dia: 10, dica: 'Acalma: quem bebe devolve paciência para a fila.' },
  xsalada:  { nome: 'X-salada',          preco: 18, ing: ['burger', 'queijo', 'tomate', 'alface'], dia: 11, dica: 'Leva tudo. Repare quando pedirem sem algum item.' },
  churros:  { nome: 'Churros',           preco: 10, est: 'frit',  tempo: 4.5, jan: 4, dia: 13, dica: 'Frita num piscar de olhos. Não tire o olho dele.' },
  acai:     { nome: 'Açaí na tigela',    preco: 15, est: 'beb',   tempo: 4.5, dia: 15, dica: 'Demora mais para bater e vale mais.' },
};
const INGREDIENTES = {
  pao:      { nome: 'Pão', dia: 5 },
  presunto: { nome: 'Presunto', dia: 5 },
  queijo:   { nome: 'Queijo', dia: 5 },
  tomate:   { nome: 'Tomate', dia: 9 },
  alface:   { nome: 'Alface', dia: 11 },
};
const CARNE = { nome: 'Carne da chapa', est: 'chapa', tempo: 6, jan: 6, dia: 8 };
const PASSA = 4; // segundos entre passar do ponto e queimar

const ESTACOES = {
  frit:  { nome: 'Fritadeira', dia: 1 },
  tabua: { nome: 'Tábua', dia: 5 },
  forno: { nome: 'Forno', dia: 3 },
  chapa: { nome: 'Chapa', dia: 8 },
  beb:   { nome: 'Bebidas', dia: 1 },
};

const CLIENTES = {
  estudante: { nome: 'Estudante',  dia: 1,  peso: 5, pac: 1,    gorj: 1,   itens: [1, 2], fala: 'Pede de tudo e tem paciência normal.' },
  vovo:      { nome: 'Vovó',       dia: 2,  peso: 3, pac: 1.45, gorj: 1.1, itens: [1, 2], fala: 'Espera sem reclamar.' },
  crianca:   { nome: 'Criança',    dia: 3,  peso: 2, pac: 1.1,  gorj: .6,  itens: [1, 1], fala: 'Pedido pequeno, bom para manter a sequência.' },
  apressado: { nome: 'Apressado',  dia: 4,  peso: 3, pac: .68,  gorj: 2,   itens: [1, 2], fala: 'Espera pouco e dá o dobro de gorjeta.' },
  caramelo:  { nome: 'Caramelo',   dia: 6,  peso: .8, pac: .9,  gorj: 0,   itens: [1, 1], fala: 'Não paga, mas alegra a fila inteira.' },
  motoboy:   { nome: 'Motoboy',    dia: 8,  peso: 2, pac: 1,    gorj: 1.2, itens: [3, 3], fala: 'Leva três itens de uma vez.' },
  indecisa:  { nome: 'Indecisa',   dia: 10, peso: 2, pac: 1.2,  gorj: 1.3, itens: [2, 2], fala: 'Muda de ideia no meio do pedido.' },
  torcedor:  { nome: 'Torcedor',   dia: 12, peso: 2, pac: .9,   gorj: 1.2, itens: [1, 2], fala: 'Chega em bando.' },
  critica:   { nome: 'Crítica',    dia: 14, peso: 1.5, pac: 1.05, gorj: 3, itens: [2, 2], fala: 'Só aceita comida no ponto. Paga muito bem.' },
  turista:   { nome: 'Turista',    dia: 17, peso: 2, pac: 1.3,  gorj: 1.6, itens: [2, 3], fala: 'Quer provar de tudo.' },
};

// gap: segundos entre clientes · pac: paciência base · dur: duração do expediente
const DIAS = [
  { nome: 'Portas abertas',    dur: 75,  gap: 11,  pac: 36, meta: 70 },
  { nome: 'Cheirinho de coxinha', dur: 85, gap: 10.5, pac: 35, meta: 95 },
  { nome: 'Forno ligado',      dur: 90,  gap: 10,  pac: 34, meta: 105 },
  { nome: 'Hora do almoço',    dur: 95,  gap: 9.5, pac: 33, meta: 125 },
  { nome: 'Tábua nova',        dur: 100, gap: 9.5, pac: 33, meta: 150 },
  { nome: 'Dia de feira',      dur: 110, gap: 7.5, pac: 34, meta: 185, evento: 'feira', aviso: 'A feira encheu a rua: quase todo mundo quer pastel.' },
  { nome: 'Café coado',        dur: 105, gap: 9,   pac: 32, meta: 175 },
  { nome: 'Chapa quente',      dur: 110, gap: 9,   pac: 32, meta: 205 },
  { nome: 'Receita de bauru',  dur: 110, gap: 8.7, pac: 31, meta: 225 },
  { nome: 'Calma, gente',      dur: 115, gap: 8.4, pac: 30, meta: 250 },
  { nome: 'Salada completa',   dur: 115, gap: 8.2, pac: 30, meta: 270 },
  { nome: 'Dia de clássico',   dur: 125, gap: 7,   pac: 31, meta: 320, evento: 'jogo', aviso: 'Hoje tem jogo: a torcida chega em bando.' },
  { nome: 'Doce no óleo',      dur: 120, gap: 8,   pac: 29, meta: 320 },
  { nome: 'Visita ilustre',    dur: 120, gap: 7.8, pac: 29, meta: 340 },
  { nome: 'Açaí gelado',       dur: 125, gap: 7.6, pac: 28, meta: 370 },
  { nome: 'Chuva forte',       dur: 125, gap: 7.4, pac: 32, meta: 380, evento: 'chuva', aviso: 'Choveu: todo mundo quer café e pão de queijo.' },
  { nome: 'Ônibus de excursão', dur: 130, gap: 7.2, pac: 28, meta: 410, evento: 'excursao', aviso: 'Uma excursão parou na esquina. Pedidos grandes.' },
  { nome: 'Festival da rua',   dur: 150, gap: 6.4, pac: 28, meta: 500, evento: 'festival', aviso: 'A rua inteira veio. É o dia mais cheio de todos.' },
];
const LIVRE = { nome: 'Turno livre', dur: 200, gap: 6.6, pac: 28, meta: 0, livre: true, aviso: 'Sem meta: faça o maior caixa que conseguir.' };
const SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// valores[n] é o efeito no nível n; precos[n] é quanto custa ir para o nível n+1
const LOJA = {
  frit:   { nome: 'Fritadeira maior',   dia: 1, valores: [2, 3, 4], precos: [70, 220], txt: v => `${v} cestos no óleo` },
  estufa: { nome: 'Estufa maior',       dia: 1, valores: [4, 6, 8], precos: [50, 160], txt: v => `${v} lugares para itens prontos` },
  beb:    { nome: 'Copos extras',       dia: 1, valores: [1, 2, 3], precos: [60, 180], txt: v => v > 1 ? `${v} bebidas por vez` : '1 bebida por vez' },
  termo:  { nome: 'Termostato',         dia: 2, valores: [0, 25, 50], precos: [90, 240], txt: v => v ? `Ponto dura ${v}% a mais` : 'Ponto normal' },
  banco:  { nome: 'Banquinhos macios',  dia: 2, valores: [0, 12, 25], precos: [80, 230], txt: v => v ? `Paciência ${v}% maior` : 'Paciência normal' },
  forno:  { nome: 'Forno maior',        dia: 3, valores: [2, 3, 4], precos: [80, 200], txt: v => `${v} assadeiras` },
  pote:   { nome: 'Pote de gorjeta',    dia: 4, valores: [0, 20, 40], precos: [110, 280], txt: v => v ? `Gorjetas ${v}% maiores` : 'Gorjeta normal' },
  chapa:  { nome: 'Chapa maior',        dia: 8, valores: [1, 2, 3], precos: [110, 260], txt: v => v > 1 ? `${v} carnes por vez` : '1 carne por vez' },
};
// cada compra de decoração soma 3% de gorjeta, esteja em uso ou não
const DECOR = {
  toldo: { nome: 'Toldo', itens: [
    { id: 't0', nome: 'Tomate', cor: ['#ef4a32', '#fff6e2'], preco: 0 },
    { id: 't1', nome: 'Maracujá', cor: ['#ffc42e', '#fff6e2'], preco: 60 },
    { id: 't2', nome: 'Jabuticaba', cor: ['#5b2a86', '#ffd9ec'], preco: 90 },
    { id: 't3', nome: 'Carnaval', cor: ['#e8368f', '#ffc42e'], preco: 140 } ] },
  azulejo: { nome: 'Azulejo', itens: [
    { id: 'a0', nome: 'Liso', preco: 0 },
    { id: 'a1', nome: 'Flor azul', preco: 60 },
    { id: 'a2', nome: 'Losango', preco: 90 },
    { id: 'a3', nome: 'Calçadão', preco: 140 } ] },
  enfeite: { nome: 'Enfeites', varios: true, itens: [
    { id: 'bandeiras', nome: 'Bandeirinhas', preco: 50 },
    { id: 'planta', nome: 'Espada-de-são-jorge', preco: 40 },
    { id: 'pinguim', nome: 'Pinguim de louça', preco: 70 },
    { id: 'radio', nome: 'Radinho', preco: 80 },
    { id: 'luzes', nome: 'Varal de luzes', preco: 110 },
    { id: 'filtro', nome: 'Filtro de barro', preco: 90 },
    { id: 'gato', nome: 'Gato dorminhoco', preco: 150 } ] },
};
