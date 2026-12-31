// Cripta das Essências: motor do jogo. Tela de 272x208: 32 de painel e 17x11 blocos de 16.
{
const L = 272, A = 208, HUD = 32, T = 16, CX = 17, CY = 11;
const $ = id => document.getElementById(id);
const tela = $('tela'), g = tela.getContext('2d');
tela.width = L; tela.height = A; g.imageSmoothingEnabled = false;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const int = (a, b) => Math.floor(rnd(a, b + 1));
const sorteia = v => v[Math.floor(Math.random() * v.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const par = (a, b) => [a, b].sort().join('+');
const BASES = ['fogo', 'agua', 'terra', 'ar'];
const COR = {fogo:'#f68b36', agua:'#5fc3f2', terra:'#a5714a', ar:'#dff5f7', raio:'#ffe45c', luz:'#fff6c9', planta:'#8fdc62', sombra:'#ad63d1'};

// ---------- guardar no navegador ----------
const guarda = {
  le(k, padrao) { try { return JSON.parse(localStorage.getItem('cripta_' + k)) ?? padrao; } catch { return padrao; } },
  poe(k, v) { try { localStorage.setItem('cripta_' + k, JSON.stringify(v)); } catch {} },
  tira(k) { try { localStorage.removeItem('cripta_' + k); } catch {} }
};
const conhecidas = new Set(guarda.le('receitas', []).filter(r => RECEITAS[r]));
const opcoes = {musica:.6, efeitos:.8, ...guarda.le('opcoes', {})};
let recorde = guarda.le('recorde', 0);

// ---------- desenhos ----------
const novaTela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pinta(linhas, troca) {
  const c = novaTela(linhas[0].length, linhas.length), x = c.getContext('2d');
  linhas.forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') { x.fillStyle = CORES[troca?.[ch] ?? ch]; x.fillRect(i, j, 1, 1); } }));
  return c;
}
function silhueta(c, cor) { const s = novaTela(c.width, c.height), x = s.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return s; }
function vira(c) { const s = novaTela(c.width, c.height), x = s.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return s; }
const linhasDe = n => ESPELHADOS[n] ? ESPELHADOS[n].trim().split('\n').map(l => l + [...l].reverse().join('')) : INTEIROS[n].trim().split('\n');
const D = {};
for (const n of [...Object.keys(ESPELHADOS), ...Object.keys(INTEIROS)]) D[n] = pinta(linhasDe(n));
D.heroi_esq = vira(D.heroi_lado);
const temDesenho = n => n in ESPELHADOS || n in INTEIROS;
const doisQuadros = new Set(Object.values(MONSTROS).map(m => m.desenho).filter(d => temDesenho(d + '_a') && temDesenho(d + '_b')));
for (const [id, m] of Object.entries(MONSTROS)) for (const f of doisQuadros.has(m.desenho) ? ['_a', '_b'] : ['']) D['m_' + id + f] = pinta(linhasDe(temDesenho(m.desenho + f) ? m.desenho + f : 'gosma'), m.troca);
for (const id in CHEFES) D[id] ??= D.golem;
D.vazio = pinta(linhasDe('coracao'), {r:'d', R:'d', w:'d'});
const BRANCO = {}, claro = n => BRANCO[n] ??= silhueta(D[n], '#ffffff');
const ICONE = {}, ICONE_URL = {};
function cortaIcones(folha) {
  ICONES_ORDEM.forEach((id, n) => { const c = novaTela(16, 16); c.getContext('2d').drawImage(folha, -(n % 8) * 16, -(n >> 3) * 16); ICONE[id] = c; });
  ICONE.ar = D.ic_ar; ICONE.eletrico = D.ic_eletrico; ICONE.espada_luz = D.ic_espada_luz; ICONE.argila = D.pote; ICONE.coracao = D.coracao;
  for (const id of [...Object.keys(ITENS), 'trevo', 'coroa', 'espelho', 'vampiro', 'livro', 'sapo', 'moeda']) ICONE[id] = D[id] ?? D.pote;
  for (const id in ICONE) ICONE_URL[id] = ICONE[id].toDataURL();
}

// ---------- estado ----------
let R = null;          // partida: só dados simples, vai inteira para o navegador
let S = null;          // sala atual: monstros, tiros, efeitos
let modo = 'titulo';   // titulo | jogo | pausa | fusao | fim
let quadro = 0, treme = 0, clarao = 0, passagem = null, aviso = null, congela = 0;
const tecla = {}; const mouse = {x:0, y:0, quando:-999, esq:false, dir:false}; const dedo = {x:0, y:0, ativo:false, espada:false, magia:false};

const heroiNovo = () => ({moedas:0, x:136, y:120, vida:10, max:10, mana:100, manaMax:100, dir:'s', ang:Math.PI / 2, inv:0, corte:0, espera:0, escudo:0, anjo:0, anda:0,
  ess:{fogo:0, agua:0, terra:0, ar:0}, poderes:[], uso:0, reliquias:[]});

const FASES_N = FASES.length;
const nivel = () => NIVEIS[R?.nivel] ?? NIVEIS.normal;
const regra = () => { const f = FASES[R.fase], v = nivel(), m = (n, k) => n === undefined ? n : Math.round(n * k);
  return {...f, vida:f.vida * v.vida, chefe:(f.chefe ?? 1) * v.vida, dano:Math.min(v.danoMax, f.dano + (R.fase >= 3 && R.fase < FASES.length - 1 ? v.danoExtra : 0)), seg:m(f.seg, v.horda), meta:m(f.meta, v.horda), vivos:m(f.vivos, v.vivos)}; };          // vida, dano e quantidade dependem da posição da fase, não do lugar
const danoFase = () => regra().dano;
function embaralha(v) { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = int(0, i); [v[i], v[j]] = [v[j], v[i]]; } return v; }
function pesado(tab) { let t = 0; for (const k in tab) t += tab[k]; t *= Math.random(); for (const k in tab) if ((t -= tab[k]) < 0) return k; return Object.keys(tab)[0]; }
function criaFases(lugares) { // três masmorras de lugares diferentes, três hordas com pelo menos uma de cada modo, e a Forja no fim
  const [a, b, c, d] = lugares ?? embaralha([0, 1, 3, 4]), modos = embaralha(['tempo', 'matar', sorteia(['tempo', 'matar'])]);
  return [{t:'horda', modo:modos[0], andar:d}, {t:'masmorra', andar:a}, {t:'masmorra', andar:b}, {t:'horda', modo:modos[1], andar:sorteia([a, c, d])},
    {t:'masmorra', andar:c}, {t:'horda', modo:modos[2], andar:sorteia([a, b, d])}, {t:'masmorra', andar:2}].map(f => ({...f, bichos:null}));
}

// ---------- salas sorteadas ----------
// Interior 15x9, mesmos sinais de PLANTAS. Só sai daqui uma sala em que as quatro portas se ligam a pé, sem pisar em espinho.
const PORTA_CELULA = [[7, 0], [7, 8], [0, 4], [14, 4]];
const RESERVA = new Set(['7,0', '6,0', '8,0', '7,1', '7,8', '6,8', '8,8', '7,7', '0,4', '0,3', '0,5', '1,4', '14,4', '14,3', '14,5', '13,4']);
const RESERVA_ARENA = new Set([...RESERVA]); for (let j = 3; j < 7; j++) for (let i = 4; i < 11; i++) RESERVA_ARENA.add(i + ',' + j);
function tentaSala(arena) {
  const m = Array.from({length:9}, () => Array(15).fill('.')), res = arena ? RESERVA_ARENA : RESERVA;
  const eixo = sorteia(['x', 'y', 'xy', 'giro', 'nada']);
  const espelhos = (i, j) => eixo === 'x' ? [[i, j], [14 - i, j]] : eixo === 'y' ? [[i, j], [i, 8 - j]] : eixo === 'xy' ? [[i, j], [14 - i, j], [i, 8 - j], [14 - i, 8 - j]] : eixo === 'giro' ? [[i, j], [14 - i, 8 - j]] : [[i, j]];
  const poe = (i, j, c) => { for (const [a, b] of espelhos(i, j)) if (m[b]?.[a] === '.' && !res.has(a + ',' + b)) m[b][a] = c; };
  const vezes = Math.ceil((arena ? rnd(4, 9) : rnd(9, 20)) / espelhos(0, 0).length), pesos = arena ? {pedra:6, muro:2, poco:1} : {pedra:5, muro:4, poco:3, espinho:3};
  for (let k = 0; k < vezes; k++) {
    const i = int(0, 14), j = int(0, 8), f = pesado(pesos);
    if (f === 'pedra') poe(i, j, 'o');
    else if (f === 'muro') { const dx = Math.random() < .5 ? 1 : 0, n = int(2, 3); for (let q = 0; q < n; q++) poe(i + dx * q, j + (1 - dx) * q, 'o'); if (n === 3 && Math.random() < .4) poe(i + (1 - dx), j + dx, 'o'); }
    else { const w = int(2, arena ? 2 : 4), h = int(1, arena ? 1 : 3), c = f === 'poco' ? '~' : '^'; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) poe(i + a, j + b, c); }
  }
  for (let k = int(0, arena ? 2 : 4); k-- > 0;) poe(int(0, 14), int(0, 8), 'P');
  return m;
}
function ligacao(m, passa) { // células alcançadas a partir da porta de cima
  const vis = new Set(['7,0']), fila = [[7, 0]];
  while (fila.length) { const [i, j] = fila.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (m[b]?.[a] && passa.includes(m[b][a]) && !vis.has(a + ',' + b)) { vis.add(a + ',' + b); fila.push([a, b]); } }
  return vis;
}
function salaBoa(m, arena) {
  const seco = ligacao(m, '.'); if (!PORTA_CELULA.every(([i, j]) => seco.has(i + ',' + j))) return false;
  const chao = ligacao(m, '.^'); if (chao.size < (arena ? 100 : 74)) return false;
  for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) if ('.^P'.includes(m[j][i]) && !chao.has(i + ',' + j)) { // canto fechado vira rocha; pote precisa ter por onde chegar
    if (m[j][i] === 'P' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => chao.has((i + a) + ',' + (j + b)))) continue; m[j][i] = 'o'; }
  return m.flat().filter(c => c !== '.').length >= (arena ? 3 : 8);
}
function geraSala(arena) { for (let k = 0; k < 60; k++) { const m = tentaSala(arena); if (salaBoa(m, arena)) return m.map(l => l.join('')).join('\n'); } return arena ? Array(9).fill('.'.repeat(15)).join('\n') : PLANTAS[0]; }
const semPortas = () => ({n:false, s:false, o:false, l:false});
function criaArena() { return {x:0, y:0, prof:0, tipo:'horda', portas:semPortas(), semente:int(1, 1e9), itens:[], quebrados:[], limpa:false, vista:false, grade:geraSala(true), planta:0, vira:0, soltou:0}; }

function criaAndar(n) { // n: posição da fase
  const def = {salas:int(...FASES[n].salas)}, mapa = {'0,0':{x:0, y:0, prof:0}}, lista = [mapa['0,0']];
  while (lista.length < def.salas) {
    const s = sorteia(lista), [dx, dy] = sorteia([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = s.x + dx, y = s.y + dy;
    if (mapa[x + ',' + y] || Math.abs(x) > 3 || Math.abs(y) > 3) continue;
    const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => mapa[(x + a) + ',' + (y + b)]).length;
    if (viz > 1 && Math.random() < .8) continue;
    const nova = {x, y, prof:s.prof + 1}; mapa[x + ',' + y] = nova; lista.push(nova);
  }
  const vizinhos = s => ({n:!!mapa[s.x + ',' + (s.y - 1)], s:!!mapa[s.x + ',' + (s.y + 1)], o:!!mapa[(s.x - 1) + ',' + s.y], l:!!mapa[(s.x + 1) + ',' + s.y]});
  // distância de verdade, contando os atalhos
  lista.forEach(s => s.prof = 99); lista[0].prof = 0;
  for (const fila = [lista[0]]; fila.length;) { const s = fila.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = mapa[(s.x + dx) + ',' + (s.y + dy)]; if (v && v.prof === 99) { v.prof = s.prof + 1; fila.push(v); } } }
  const grau = s => Object.values(vizinhos(s)).filter(Boolean).length;
  const ordem = lista.slice(1).sort((a, b) => (grau(a) === 1 ? 0 : 1) - (grau(b) === 1 ? 0 : 1) || b.prof - a.prof);
  const chefe = ordem.slice().sort((a, b) => b.prof - a.prof || grau(a) - grau(b))[0];
  const resto = ordem.filter(s => s !== chefe);
  chefe.tipo = 'chefe'; resto[0].tipo = 'bau';
  // as outras especiais são sorteadas: fonte, depósito de potes, segundo baú ou cilada (sala cheia que esconde um baú)
  const extra = {fonte:7, potes:2, bau:2, cilada:3}, a = pesado(extra); delete extra[a]; if (a === 'bau') delete extra.cilada; if (a === 'cilada') delete extra.bau;
  resto[1].tipo = a; if (Math.random() < .75) resto.at(-1).tipo ??= pesado(extra);
  lista.forEach((s, i) => { s.tipo ??= i ? 'luta' : 'inicio'; s.portas = vizinhos(s); s.semente = int(1, 1e9); s.itens = []; s.quebrados = []; s.limpa = !['luta', 'chefe', 'cilada'].includes(s.tipo); s.vista = false;
    s.planta = int(0, PLANTAS.length - 1); s.vira = int(0, 3); if (['luta', 'cilada'].includes(s.tipo) && Math.random() < .6) s.grade = geraSala(); });
  return lista;
}
const salaEm = (x, y) => R.salas.find(s => s.x === x && s.y === y);

function novaPartida(n = opcoes.nivel) {
  R = {nivel:NIVEIS[n] ? n : 'normal', fases:criaFases(), fase:0, andar:0, salas:[], em:0, h:heroiNovo(), tempo:0, mortes:0, fusoes:0, golpes:0, pontos:0};
  R.h.vida = R.h.max = nivel().coracoes * 2;
  modo = 'jogo'; vaiFase(0);
}
const nomeFase = () => (R.fases[R.fase].t === 'horda' ? 'Horda: ' : '') + ANDARES[R.andar].nome;
const musicaFase = () => R.fases[R.fase].t === 'horda' ? (R.fase >= 5 ? 'horda_final' : 'horda') : ANDARES[R.andar].musica;
function vaiFase(n) {
  const f = R.fases[n]; R.fase = n; R.andar = f.andar;
  if (f.t === 'horda') { R.salas = [criaArena()]; f.bichos ??= embaralha(HORDAS[n] ?? HORDAS[3]).slice(0, 4 + (n > 0) + (n > 4) * 2); }
  else { R.salas = criaAndar(n); f.bichos ??= [...ANDARES[f.andar].bichos, sorteia(sorteia(ANDARES.filter((_, i) => i !== f.andar && i !== 2)).bichos)]; }
  if (n === 0) R.salas[0].itens = [{t:'fogo', x:112, y:88}, {t:'ar', x:160, y:88}];
  entra(R.salas[0], null); Som.musica(musicaFase());
  const fase = 'Fase ' + (n + 1) + ' de ' + FASES_N;
  if (n && S.horda) avisa(objetivo(S.horda), fase + ': ' + ANDARES[R.andar].nome); else avisa(nomeFase(), fase + (n ? '' : '. Pegue as duas essências'));
}
// Partidas da versão de três andares viram uma sequência de sete fases, mantendo as salas em que a pessoa estava.
function atualizaPartida(p) {
  if (!p?.h || !Array.isArray(p.salas) || !p.salas.length) return null;
  p.h = {...heroiNovo(), ...p.h, ess:{fogo:0, agua:0, terra:0, ar:0, ...p.h.ess}};
  p.h.moedas = Math.max(0, p.h.moedas | 0);
  p.h.poderes = p.h.poderes.filter(x => PODERES[x]); p.h.reliquias = p.h.reliquias.filter(x => RELIQUIAS[x]); p.h.uso = limita(p.h.uso | 0, 0, Math.max(0, p.h.poderes.length - 1));
  if (!Array.isArray(p.fases)) {
    if (![0, 1, 2].includes(p.andar)) return null;
    const c = sorteia([3, 4]); p.fases = criaFases([0, 1, c, 7 - c]); p.fase = [1, 2, 6][p.andar];
    p.fases.forEach(f => { if (f.t === 'masmorra') f.bichos = [...ANDARES[f.andar].bichos]; });
  }
  if (p.fases.length !== FASES_N || !p.fases[p.fase] || p.fases.some(f => !ANDARES[f.andar])) return null;
  p.andar = p.fases[p.fase].andar; const f = p.fases[p.fase];
  f.bichos = (f.bichos ?? []).filter(b => MONSTROS[b]); if (!f.bichos.length) f.bichos = f.t === 'horda' ? HORDAS[p.fase].slice() : ANDARES[f.andar].bichos.slice();
  if (p.loja) { p.loja.ofertas = (Array.isArray(p.loja.ofertas) ? p.loja.ofertas : []).filter(ofertaValida); if (p.fase >= FASES_N - 1) p.loja = null; }
  return p;
}
function salva() { if (R) guarda.poe('partida', R); }

// ---------- sala ----------
function montaBlocos(s) {
  const b = Array.from({length:CY}, (_, j) => Array.from({length:CX}, (_, i) => i === 0 || j === 0 || i === CX - 1 || j === CY - 1 ? '#' : '.'));
  if (s.portas.n) b[0][8] = 'D'; if (s.portas.s) b[CY - 1][8] = 'D'; if (s.portas.o) b[5][0] = 'D'; if (s.portas.l) b[5][CX - 1] = 'D';
  if (s.grade) { const p = s.grade.split('\n'); for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) b[j + 1][i + 1] = p[j][i]; }
  else if (s.tipo === 'luta' || s.tipo === 'cilada') {
    const p = PLANTAS[s.planta].split('\n');
    for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) b[j + 1][i + 1] = p[s.vira & 1 ? 8 - j : j][s.vira & 2 ? 14 - i : i];
  } else if (s.tipo === 'chefe') { for (const [i, j] of [[3, 2], [13, 2], [3, 8], [13, 8]]) b[j][i] = 'o'; }
  else if (s.tipo === 'bau') { b[4][8] = 'B'; for (const [i, j] of [[2, 2], [14, 2], [2, 8], [14, 8]]) b[j][i] = 'P'; for (const [i, j] of [[5, 3], [11, 3], [5, 7], [11, 7]]) b[j][i] = 'o'; }
  else if (s.tipo === 'fonte') { b[4][8] = 'F'; for (const [i, j] of [[4, 3], [12, 3], [4, 7], [12, 7]]) b[j][i] = '~'; b[2][2] = b[2][14] = b[8][2] = b[8][14] = 'P'; }
  else if (s.tipo === 'potes') { for (let j = 2; j < 9; j += 2) for (let i = 2; i < 15; i += 2) if (i !== 8 && (i * 5 + j * 3 + s.semente) % 7 < 4) b[j][i] = 'P'; }
  else { b[2][2] = b[2][14] = 'P'; b[8][2] = b[8][14] = 'P'; }
  for (const [i, j] of s.quebrados) b[j][i] = '.';
  return b;
}
function entra(s, lado) {
  R.em = R.salas.indexOf(s); s.vista = true;
  const h = R.h;
  if (lado === 'n') { h.x = 136; h.y = 157; } else if (lado === 's') { h.x = 136; h.y = 29; } else if (lado === 'o') { h.x = 247; h.y = 93; } else if (lado === 'l') { h.x = 25; h.y = 93; } else { h.x = 136; h.y = 120; }
  S = {s, b:montaBlocos(s), bichos:[], tiros:[], zonas:[], part:[], textos:[], raios:[], amigos:[], tranca:0, t:0};
  S.fundo = desenhaSala(s, S.b);
  garanteLugar(h);
  if (s.mimico) nasceMimico(s);
  if (s.tipo === 'horda') { if (!s.vencida) comecaHorda(s); }
  else if (!s.limpa && !s.mimico) {
    if (s.tipo === 'chefe') {
      const id = ANDARES[R.andar].chefe, c = CHEFES[id], vida = Math.round(c.vida * (regra().chefe ?? 1));
      const y = lado === 's' ? 130 : 60, x = lado === 'l' ? 190 : lado === 'o' ? 82 : 136;
      S.chefe = {id, chefe:1, ...c, vida, x, y, r:13, hp:vida, max:vida, t:-70, fase:0, acao:'espera', flash:0, tonto:0, lento:0, fogo:0, kx:0, ky:0, bate:0};
      S.bichos.push(S.chefe); noLivro('encontrou', id); Som.musica('chefe'); Som.fx('chefe'); avisa(c.nome, 'Fraco contra ' + FRAQUEZA[c.tipo].map(t => TIPOS[t]).join(' e '));
    } else {
      const livres = pisaveis(), bichos = R.fases[R.fase].bichos;
      let n = int(...regra().qtd) + (s.prof > 3 ? 1 : 0) + (s.tipo === 'cilada' ? 2 : 0); if (R.fase === 1 && s.prof === 1) n = 2;
      while (n-- > 0) {
        const op = livres.filter(p => Math.hypot(p.x - h.x, p.y - h.y) > 84 && S.bichos.every(b => dist(b, p) > 20)); if (!op.length) break;
        let id = sorteia(bichos); if (MONSTROS[id].longe && S.bichos.filter(b => b.longe).length >= 3) id = sorteia(bichos.filter(b => !MONSTROS[b].longe)) ?? id;
        poeBicho(id, sorteia(op));
      }
      if (!S.bichos.length) s.limpa = true;
      else if (s.tipo === 'cilada') avisa('Cilada!', 'Vença todos para achar o baú escondido');
    }
  }
  salva();
}
function garanteLugar(h) { // nunca deixar a heroína dentro de pedra, poço ou porta
  if (!heroiBloq(h.x, h.y)) return; let m = null, md = 1e9;
  for (let j = 1; j < CY - 1; j++) for (let i = 1; i < CX - 1; i++) if (S.b[j][i] === '.') { const x = i * T + 8, y = j * T + 12, d = Math.hypot(x - h.x, y - h.y); if (d < md) { md = d; m = [x, y]; } }
  if (m) [h.x, h.y] = m;
}
function pisaveis() { // blocos que a heroína alcança a pé
  const i0 = limita(Math.floor(R.h.x / T), 1, CX - 2), j0 = limita(Math.floor((R.h.y - 2) / T), 1, CY - 2), vis = new Set([i0 + ',' + j0]), fila = [[i0, j0]], r = [];
  while (fila.length) { const [i, j] = fila.pop(); if (S.b[j][i] === '.') r.push({x:i * T + 8, y:j * T + 13});
    for (const [a, c] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a > 0 && c > 0 && a < CX - 1 && c < CY - 1 && '.^'.includes(S.b[c][a]) && !vis.has(a + ',' + c)) { vis.add(a + ',' + c); fila.push([a, c]); } }
  return r;
}
function poeBicho(id, p, op = {}) {
  const m = MONSTROS[id], vida = Math.max(1, Math.round((op.vida ?? m.vida) * (op.vida ? 1 : regra().vida))); noLivro('encontrou', id);
  S.bichos.push({id, ...m, vida, x:p.x, y:p.y, r:6, hp:vida, max:vida, t:int(0, 60), nasce:op.nasce ?? 30, cria:op.cria, flash:0, tonto:0, lento:0, fogo:0, kx:0, ky:0, bate:0, a:rnd(6.28)});
}
// O livro grava no navegador: uma chamada por novidade basta, menos para as mortes, que são contadas.
const jaNoLivro = new Set();
function noLivro(f, id, tipo = '') { if (f !== 'matou') { const k = f + id + tipo; if (jaNoLivro.has(k)) return; jaNoLivro.add(k); } window.Livro?.[f]?.(id, tipo); }

// ---------- hordas ----------
// Um só jeito de vencer por horda: 'tempo' (aguentar até o relógio zerar) ou 'matar' (derrotar a meta). Nunca os dois.
function comecaHorda(s) {
  const f = R.fases[R.fase], q = regra();
  S.horda = {modo:f.modo, espera:180, comecou:false, total:f.modo === 'tempo' ? q.seg * 60 : q.meta, resta:f.modo === 'tempo' ? q.seg * 60 : 0, mortos:0, criados:0, prox:0};
}
const objetivo = H => H.modo === 'tempo' ? `Sobreviva ${H.total / 60} segundos` : `Derrote ${H.total} monstros`;
function chegaHorda() {
  const H = S.horda, h = R.h, longe = d => pisaveis().filter(p => Math.hypot(p.x - h.x, p.y - h.y) > d && S.bichos.every(b => dist(b, p) > 16));
  let op = longe(84); if (!op.length) op = longe(60); if (!op.length) return false;
  const todos = R.fases[R.fase].bichos, cheio = S.bichos.filter(b => b.longe).length >= regra().tiros, perto = todos.filter(b => !MONSTROS[b].longe);
  poeBicho(sorteia(cheio ? (perto.length ? perto : ['gosma']) : todos), sorteia(op), {nasce:48}); H.criados++; return true;
}
function atualizaHorda() {
  const H = S.horda, q = regra(), h = R.h; if (!H || H.fim) return;
  if (!H.comecou) {
    if (R.fase === 0 && !(h.poderes.includes('fogo') && h.poderes.includes('ar'))) return;
    if (--H.espera > 0) return;
    H.comecou = true; H.prox = 1; Som.fx('chefe'); if (R.fase === 0) { H.prox = 60; avisa(objetivo(H), H.modo === 'tempo' ? 'Eles não param de chegar' : 'Eles chegam em ondas'); } // nas outras o objetivo já apareceu na entrada
  }
  if (H.modo === 'tempo') {
    if (--H.resta <= 0) { venceHorda(); return; }
    const f = 1 - H.resta / H.total, limite = Math.round(q.vivos * (.5 + .5 * Math.min(1, f * 2)));
    if (--H.prox <= 0) { if (S.bichos.length < limite) chegaHorda(); H.prox = S.bichos.length < limite / 2 ? q.ritmo * .5 : q.ritmo; }
  } else {
    if (H.mortos >= H.total) { venceHorda(); return; }
    if (H.onda > 0) { if (--H.prox <= 0 && chegaHorda()) { H.onda--; H.prox = 14; } }
    else if (H.criados < H.total && S.bichos.length <= q.vivos * .25) { H.onda = Math.min(H.total - H.criados, Math.round(q.vivos * (.7 + .3 * H.criados / H.total)) - S.bichos.length); H.prox = Math.max(H.prox, 30); }
  }
}
function venceHorda() {
  const s = S.s, h = R.h; S.horda.fim = true; s.vencida = s.limpa = s.escada = true;
  for (const e of S.bichos) { e.morto = true; faisca(e.x, e.y - 6, '#cbbfb4', 8); } S.tiros = S.tiros.filter(t => t.meu); S.zonas = S.zonas.filter(z => z.meu); S.vento = null;
  soltaMoedas(MOEDAS.vitoriaHorda, 136, 128); h.vida = Math.min(h.max, h.vida + 4); faisca(h.x, h.y - 6, '#8fdc62', 18); R.pontos += 300 * (R.fase + 1);
  for (const x of [104, 168]) solta(essenciaQueFalta(), x, 112);
  const p = pisaveis().filter(p => dist(p, h) > 34 && Math.hypot(p.x - 136, p.y - 90) > 24).sort((a, b) => Math.hypot(a.x - 136, a.y - 58) - Math.hypot(b.x - 136, b.y - 58))[0] ?? {x:136, y:61};
  s.bau = {x:p.x, y:p.y}; Som.fx('abre'); Som.fx('vida'); Som.musica(ANDARES[R.andar].musica);
  avisa(S.horda.modo === 'tempo' ? 'Você resistiu!' : 'Horda derrotada!', 'Abra o baú. A escada está no centro'); S.fundo = desenhaSala(s, S.b); salva();
}
const blocoEm = (x, y) => S.b[Math.floor(y / T)]?.[Math.floor(x / T)] ?? '#';
const barra = (c, voa, tiro) => c === '#' || c === 'B' || c === 'F' || (c === 'o' || c === 'P') && !(voa && !tiro) || c === '~' && !voa && !tiro;
function bloqueia(x, y, voa) {
  for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 1], [5, 1]]) { const c = blocoEm(x + dx, y + dy); if (c === 'D' ? true : barra(c, voa)) return true; }
  return false;
}
function heroiBloq(x, y) {
  for (const [dx, dy] of [[-4, -5], [4, -5], [-4, 1], [4, 1]]) { const c = blocoEm(x + dx, y + dy); if (c === 'D' ? !S.s.limpa : barra(c)) return true; }
  return false;
}
function anda(e, dx, dy, bloq) {
  let ok = true;
  if (dx) { if (!bloq(e.x + dx, e.y)) e.x += dx; else ok = false; }
  if (dy) { if (!bloq(e.x, e.y + dy)) e.y += dy; else ok = false; }
  return ok;
}

// ---------- efeitos ----------
function faisca(x, y, cor, n = 6, f = 1.6) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(.3, f); S.part.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - .4, t:int(12, 26), cor, r:sorteia([1, 2, 2])}); } }
const texto = (x, y, s, cor = '#f6eedb') => S.textos.push({x, y, s:String(s), cor, t:38});
const avisa = (t, sub = '', icone) => { aviso = {t, sub, icone, q:140}; };
const sacode = n => { if (!calmo) treme = Math.max(treme, n); };

// ---------- dano ----------
function fere(e, dano, tipo, kx = 0, ky = 0, op = {}) { // devolve se o golpe pegou
  if (e.morto || e.nasce > 0 || e.some) return false;
  const h = R.h; let forte = false;
  if (tipo && e.imune?.includes(tipo)) {
    noLivro('imune', e.id, tipo);
    if (!(e.avisou > S.t)) { e.avisou = S.t + 50; texto(e.x, e.y - 14 - (e.chefe ? 14 : 0), 'Imune!', '#b9a8cc'); faisca(e.x, e.y - 6, '#8d8299', 3); Som.fx('pote'); }
    return false;
  }
  if (tipo) {
    if (h.reliquias.includes('diamante')) dano *= 1.3;
    if (FRAQUEZA[e.tipo]?.includes(tipo)) { dano *= 2; forte = true; noLivro('fraco', e.id, tipo); }
  }
  if (h.vida >= h.max && h.reliquias.includes('coroa')) dano *= 1.4;
  dano = Math.max(1, Math.round(dano)); e.hp -= dano; e.flash = 6; e.acorda = 1;
  const peso = e.chefe ? .12 : e.preso ? 0 : 1; e.kx += kx * peso; e.ky += ky * peso;
  if (op.fogo && !e.chefe) e.fogo = 100;
  if (op.tonto) e.tonto = Math.max(e.tonto, e.chefe ? op.tonto * .25 : op.tonto);
  if (op.lento) e.lento = op.lento;
  texto(e.x + rnd(-4, 4), e.y - 14 - (e.chefe ? 14 : 0), forte ? dano + '!' : dano, forte ? '#ffd964' : '#f6eedb');
  if (!op.mudo) { Som.fx('acerto'); if (!tipo) congela = 2; }
  if (e.hp <= 0) mata(e);
  return true;
}
function mata(e) {
  if (e.morto) return; e.morto = true; R.mortes++; R.pontos += e.chefe ? 500 * (R.fase + 1) : 10 * (R.fase + 1); noLivro('matou', e.id);
  Som.fx('morte'); faisca(e.x, e.y - 6, COR[e.tipo], e.chefe ? 60 : 14, e.chefe ? 4 : 2.2); faisca(e.x, e.y - 6, '#f6eedb', 5);
  const h = R.h, H = S.horda; h.mana = Math.min(h.manaMax, h.mana + (H ? 5 : 7)); if (H) H.mortos++;
  if (h.reliquias.includes('vampiro') && h.vida < h.max && Math.random() < .07) { h.vida++; texto(h.x, h.y - 18, 'Cura!', '#8fdc62'); Som.fx('vida'); }
  if (e.chefe) { S.bichos.forEach(b => b.morto = true); S.tiros = S.tiros.filter(t => t.meu); S.zonas = S.zonas.filter(z => z.meu); S.vento = null; Som.fx('boom'); sacode(16); clarao = calmo ? 0 : 10; }
  else if (e.id === 'mimico') { S.s.mimico = null; premio(pesado({reliquia:6, coracao:3, poder:3}), e.x, e.y); solta(essenciaQueFalta(), e.x - 14, e.y); solta('meio', e.x + 14, e.y); salva(); }
  else if (!e.cria) sorteiaQueda(e);
}
function sorteiaQueda(e) { // o que um monstro deixa cair
  const h = R.h, H = S.horda;
  if (Math.random() < (H ? MOEDAS.horda : MOEDAS.monstro) && (!H || (S.s.moedas ?? 0) < MOEDAS.limiteHorda)) { S.s.moedas = (S.s.moedas ?? 0) + 1; soltaMoedas(1, e.x, e.y); }
  const ouro = h.reliquias.includes('ouro') ? .13 : 0, falta = h.vida < h.max / 2;
  if (Math.random() < (H ? .03 : .045) + ouro && (S.s.soltou ?? 0) < (H ? 2 : 3)) { S.s.soltou = (S.s.soltou ?? 0) + 1; solta(BASES.includes(e.tipo) && Math.random() < .6 ? e.tipo : sorteia(BASES), e.x, e.y); return; }
  if (Math.random() < (falta ? .17 : .08) * nivel().coracao) { solta('meio', e.x, e.y); return; }
  if (Math.random() < (H ? .13 : .11)) solta(itemSorteado(), e.x, e.y);
}
function soltaMoedas(v, x, y) { for (; v > 0; v -= 3) { solta('moeda', x + rnd(-10, 10), y + rnd(-6, 6)); S.s.itens.at(-1).v = Math.min(3, v); } }
function itemSorteado() { const p = {}; for (const k in ITENS) p[k] = ITENS[k].peso; if (S.s.itens.length < 2) delete p.ima; if (S.bichos.length < 2) p.bomba = 2; return pesado(p); }
function solta(t, x, y) { // cai no chão a pé mais perto, nunca em cima de poço ou dentro de pedra
  x = limita(x, 24, L - 24); y = limita(y, 28, 156);
  if (!'.^'.includes(blocoEm(x, y - 1))) { const p = pisaveis().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (p) { x = p.x; y = p.y; } }
  S.s.itens.push({t, x, y});
}
function essenciaQueFalta() { const m = Math.min(...BASES.map(b => R.h.ess[b])); return sorteia(BASES.filter(b => R.h.ess[b] <= m + 1)); }
function machuca(n, x, y) {
  const h = R.h; if (h.inv > 0 || h.anjo > 0 || modo !== 'jogo') return;
  const a = Math.atan2(h.y - y, h.x - x); h.kx = Math.cos(a) * 3; h.ky = Math.sin(a) * 3; h.inv = nivel().folga;
  if (h.bolha > 0) { h.bolha = 0; h.inv = 40; faisca(h.x, h.y - 6, '#86e6f2', 16, 2.2); Som.fx('agua'); return; }
  if (h.escudo > 0) { h.escudo--; faisca(h.x, h.y - 6, '#c17a5d', 12); Som.fx('pote'); return; }
  if (h.reliquias.includes('ferro') && Math.random() < .25) { texto(h.x, h.y - 18, 'Ferro!', '#cbbfb4'); Som.fx('pote'); return; }
  h.vida -= n; R.golpes++; Som.fx('dano'); sacode(5); faisca(h.x, h.y - 6, '#e0403f', 8);
  if (h.vida <= 0) { h.vida = 0; acaba(false); }
}

// ---------- mira ----------
function mira() {
  const h = R.h;
  if (mouse.esq || mouse.dir) return Math.atan2(mouse.y - (h.y - 6), mouse.x - h.x);
  let melhor = null, nota = 1e9; // teclado e toque: ajuda a mirar em quem está mais ou menos na frente
  for (const e of S.bichos) if (!e.morto && !e.some) { let d = Math.abs(Math.atan2(e.y - h.y, e.x - h.x) - h.ang) % 6.283; if (d > Math.PI) d = 6.283 - d; const n = dist(e, h) * (1 + d); if (d < .75 && n < nota) { nota = n; melhor = e; } }
  return melhor ? Math.atan2(melhor.y - (melhor.chefe ? 10 : 0) - h.y, melhor.x - h.x) : h.ang;
}
function encara(a) { const h = R.h; h.ang = a; const c = Math.cos(a), s = Math.sin(a); h.dir = Math.abs(c) > Math.abs(s) * .9 ? (c > 0 ? 'l' : 'o') : s > 0 ? 's' : 'n'; }

function espada() {
  const h = R.h; if (h.corte > 0) return;
  if (mouse.esq) encara(mira());
  h.corte = 18; h.angCorte = h.ang; Som.fx('espada');
  const cx = h.x + Math.cos(h.ang) * 13, cy = h.y - 4 + Math.sin(h.ang) * 13, d = h.reliquias.includes('prata') ? 5 : 3;
  for (const e of S.bichos) if (Math.hypot(e.x - cx, e.y - (e.chefe ? 10 : 4) - cy) < 13 + e.r) { fere(e, d, null, Math.cos(h.ang) * 3.2, Math.sin(h.ang) * 3.2); h.mana = Math.min(h.manaMax, h.mana + 3); }
  for (const t of S.tiros) if (!t.meu && Math.hypot(t.x - cx, t.y - cy) < 14) { t.t = 0; faisca(t.x, t.y, '#f6eedb', 4); }
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) quebra(Math.floor((cx + i * 8) / T), Math.floor((cy + j * 8) / T));
}
function quebra(i, j) {
  if (S.b[j]?.[i] !== 'P') return; S.b[j][i] = '.'; S.s.quebrados.push([i, j]); S.fundo = desenhaSala(S.s, S.b);
  const x = i * T + 8, y = j * T + 10; faisca(x, y, '#c17a5d', 10); faisca(x, y, '#3f86e0', 3); Som.fx('pote'); if (Math.random() < MOEDAS.pote) soltaMoedas(1, x, y);
  const s = Math.random(); if (s < .06) solta(sorteia(BASES), x, y); else if (s < .24) solta('meio', x, y); else if (s < .38) solta(itemSorteado(), x, y); else R.h.mana = Math.min(R.h.manaMax, R.h.mana + 5);
}

// ---------- poderes ----------
const sente = (e, tipo) => !e.imune?.includes(tipo);
function atira(o) { S.tiros.push({meu:1, r:4, t:70, vx:0, vy:0, dano:1, feitos:[], ...o}); }
function reto(a, v, o) { const h = R.h; atira({x:h.x + Math.cos(a) * 8, y:h.y - 5 + Math.sin(a) * 8, vx:Math.cos(a) * v, vy:Math.sin(a) * v, a, ...o}); }
function explode(x, y, r, dano, tipo, cor = '#f68b36') {
  S.raios.push({k:'boom', x, y, r, t:16, cor}); faisca(x, y, cor, 16, 3); faisca(x, y, '#ffd964', 8, 2.5); Som.fx('boom'); sacode(6);
  for (const e of S.bichos) { const d = Math.hypot(e.x - x, e.y - 5 - y); if (d < r + e.r) fere(e, dano, tipo, (e.x - x) / (d || 1) * 3, (e.y - y) / (d || 1) * 3, {mudo:1}); }
  for (let j = 1; j < CY - 1; j++) for (let i = 1; i < CX - 1; i++) if (Math.hypot(i * T + 8 - x, j * T + 8 - y) < r + 4) quebra(i, j);
}
const LANCA = {
  fogo(a) { reto(a, 2.7, {ic:'fogo', dano:4, tipo:'fogo', fogo:1}); Som.fx('fogo'); },
  agua(a) { reto(a, 3, {k:'gota', dano:3, tipo:'agua', fura:1, kb:2.5, t:55}); Som.fx('agua'); },
  terra(a) { reto(a, 1.9, {ic:'pedra', r:7, dano:7, tipo:'terra', kb:2, t:38}); Som.fx('magia'); },
  ar(a) { for (const d of [-.3, 0, .3]) reto(a + d, 3.2, {k:'vento', dano:2, tipo:'ar', kb:5, t:30}); Som.fx('espada'); },
  vapor(a) { const h = R.h; S.zonas.push({meu:1, k:'nuvem', x:h.x + Math.cos(a) * 20, y:h.y + Math.sin(a) * 20, vx:Math.cos(a) * .55, vy:Math.sin(a) * .55, r:21, t:130, dano:2, cada:18, tipo:'agua'}); Som.fx('agua'); },
  lava(a) { const h = R.h; for (let i = 1; i < 6; i++) { const x = h.x + Math.cos(a) * i * 17, y = h.y + Math.sin(a) * i * 17; if (blocoEm(x, y) === '#') break; S.zonas.push({meu:1, k:'lava', x, y, r:11, t:200, atraso:i * 4, dano:2.5, cada:20, tipo:'fogo'}); } Som.fx('fogo'); },
  energia(a) { reto(a, 2.6, {k:'orbe', r:5, dano:2, tipo:'fogo', boom:[32, 8], cor:'#ffd964'}); Som.fx('magia'); },
  lama(a) { const h = R.h; S.zonas.push({meu:1, k:'lama', x:h.x + Math.cos(a) * 42, y:h.y + Math.sin(a) * 42, r:34, t:280, dano:1.5, cada:30, tipo:'terra', lento:1}); Som.fx('agua'); },
  chuva() { const v = S.bichos.filter(e => !e.morto); for (let i = 0; i < 14; i++) { const e = v.length ? v[i % v.length] : {x:rnd(30, 240), y:rnd(30, 150)}; S.zonas.push({meu:1, k:'gota', alvo:v.length ? e : null, x:e.x + rnd(-10, 10), y:e.y + rnd(-6, 6), r:9, atraso:i * 5, t:16, dano:3, cada:99, tipo:'agua', fim:1}); } Som.fx('agua'); },
  poeira(a) { for (let i = 0; i < 7; i++) reto(a + (i - 3) * .16, rnd(1.8, 2.6), {k:'po', r:6, dano:2, tipo:'ar', tonto:130, fura:1, t:30}); Som.fx('espada'); },
  cinzas() { explode(R.h.x, R.h.y - 4, 54, 13, 'fogo', '#8d8299'); clarao = calmo ? 0 : 5; },
  argila() { R.h.escudo = 2; faisca(R.h.x, R.h.y - 6, '#c17a5d', 14); Som.fx('abre'); },
  pedra(a) { reto(a, 2.3, {ic:'pedra', gira:1, r:7, dano:6, tipo:'terra', fura:1, quica:3, kb:2, t:190}); Som.fx('porta'); },
  eletrico(a) { const h = R.h; let de = {x:h.x, y:h.y - 5}, pts = [de]; const vis = [];
    let prox = S.bichos.filter(e => !e.morto && dist(e, h) < 130).sort((p, q) => dist(p, h) + 60 * !!p.imune?.includes('raio') - dist(q, h) - 60 * !!q.imune?.includes('raio'))[0];
    if (!prox) pts.push({x:h.x + Math.cos(a) * 60, y:h.y - 5 + Math.sin(a) * 60});
    while (prox && vis.length < 6) { vis.push(prox); de = {x:prox.x, y:prox.y - 5}; pts.push(de); fere(prox, 7, 'raio', 0, 0, {tonto:24, mudo:1}); prox = S.bichos.filter(e => !e.morto && !vis.includes(e) && dist(e, de) < 90).sort((p, q) => dist(p, de) - dist(q, de))[0]; }
    S.raios.push({k:'raio', pts, t:14}); Som.fx('raio'); },
  tijolo() { S.amigos = S.amigos.filter(x => x.k !== 'tijolo'); for (let i = 0; i < 4; i++) S.amigos.push({k:'tijolo', a:i * 1.571, t:420, x:R.h.x, y:R.h.y}); Som.fx('abre'); },
  planta(a) { const h = R.h; const x = h.x + Math.cos(a) * 18, y = h.y + Math.sin(a) * 18, livre = !barra(blocoEm(x, y)); S.amigos.push({k:'planta', x:livre ? x : h.x, y:livre ? y : h.y, t:480}); if (S.amigos.filter(p => p.k === 'planta').length > 3) S.amigos.splice(S.amigos.findIndex(p => p.k === 'planta'), 1); Som.fx('abre'); },
  oceano(a) { for (let i = -3; i < 4; i++) { const h = R.h; atira({k:'onda', x:h.x - Math.sin(a) * i * 9, y:h.y - 4 + Math.cos(a) * i * 9, vx:Math.cos(a) * 2.6, vy:Math.sin(a) * 2.6, a, r:6, dano:4, tipo:'agua', fura:1, kb:3.5, t:75, grupo:quadro}); } Som.fx('agua'); Som.fx('fogo'); },
  tempestade(a) { const h = R.h; S.zonas.push({meu:1, k:'tornado', x:h.x + Math.cos(a) * 18, y:h.y + Math.sin(a) * 18, r:20, t:300, dano:2, cada:15, tipo:'ar', segue:1}); Som.fx('fogo'); },
  minerio(a) { for (const d of [-.2, 0, .2]) reto(a + d, 3.4, {k:'lasca', cor:'#cbbfb4', dano:5, tipo:'terra', fura:1, t:60}); Som.fx('magia'); },
  cristal() { for (let i = 0; i < 10; i++) reto(i * .6283, 2.7, {k:'lasca', cor:'#d9a8f2', dano:6, tipo:'luz', fura:1, t:70}); Som.fx('luz'); },
  metal(a) { reto(a, 3.6, {k:'lamina', r:8, dano:7, tipo:'raio', fura:1, volta:1, t:110}); Som.fx('espada'); },
  vida() { const h = R.h; h.vida = Math.min(h.max, h.vida + 2); faisca(h.x, h.y - 6, '#8fdc62', 18); Som.fx('vida'); },
  luz(a) { const h = R.h; let x = h.x, y = h.y - 5, n = 0; while (n++ < 90 && !barra(blocoEm(x, y), 1, 1) && blocoEm(x, y) !== 'D') { x += Math.cos(a) * 4; y += Math.sin(a) * 4; }
    S.raios.push({k:'feixe', x:h.x + Math.cos(a) * 8, y:h.y - 5 + Math.sin(a) * 8, x2:x, y2:y, t:18}); const c = Math.cos(a), s = Math.sin(a);
    for (const e of S.bichos) { const dx = e.x - h.x, dy = e.y - (e.chefe ? 10 : 4) - (h.y - 5), f = dx * c + dy * s; if (f > 0 && f < Math.hypot(x - h.x, y - h.y) + 8 && Math.abs(-dx * s + dy * c) < e.r + 7) fere(e, 12, 'luz', c * 2, s * 2, {mudo:1}); } Som.fx('luz'); Som.fx('raio'); sacode(3); },
  anjo() { R.h.anjo = 300; faisca(R.h.x, R.h.y - 6, '#fff6c9', 24, 2.4); Som.fx('luz'); Som.fx('vida'); },
  espada_luz(a) { const h = R.h; h.corteLuz = 14; h.angCorte = a; for (const e of S.bichos) { const d = dist(e, h); let q = Math.abs(Math.atan2(e.y - h.y, e.x - h.x) - a) % 6.283; if (q > Math.PI) q = 6.283 - q; if (d < 50 + e.r && q < 1.35) fere(e, 18, 'luz', Math.cos(a) * 4, Math.sin(a) * 4, {mudo:1}); } S.tiros = S.tiros.filter(t => t.meu || dist(t, h) > 52); Som.fx('espada'); Som.fx('luz'); sacode(4); }
};
function magia() {
  const h = R.h, id = h.poderes[h.uso]; if (h.espera > 0) return;
  if (!id) { h.espera = 30; texto(h.x, h.y - 18, 'Sem poder'); return; }
  const p = PODERES[id];
  if (h.mana < p.custo) { h.espera = 25; texto(h.x, h.y - 18, 'Sem mana', '#86e6f2'); Som.fx('erro'); return; }
  const a = mira(); encara(a); h.mana -= p.custo; h.espera = p.espera; h.pose = 10; LANCA[id](a);
}
function ganhaPoder(id, usar) { const h = R.h; if (!h.poderes.includes(id)) h.poderes.push(id); if (usar) h.uso = h.poderes.indexOf(id); }
function trocaPoder(d = 1) { const h = R.h, n = h.poderes.length; if (n > 1) { h.uso = (h.uso + d + n) % n; Som.fx('menu'); texto(h.x, h.y - 18, PODERES[h.poderes[h.uso]].nome); } }

// ---------- monstros ----------
function tiroMau(e, a, v, o = {}) { S.tiros.push({x:e.x, y:e.y - 5, vx:Math.cos(a) * v, vy:Math.sin(a) * v, r:3, t:170, k:'bola', cor:COR[e.tipo], dano:danoFase(), ...o}); }
const paraHeroi = e => Math.atan2(R.h.y - e.y, R.h.x - e.x);
const IA = {
  pulo(e) { const c = e.t % 62; if (c === 30) e.a = paraHeroi(e) + rnd(-.4, .4); if (c > 30) anda(e, Math.cos(e.a) * e.v, Math.sin(e.a) * e.v, e.bloq); e.alto = c > 30 ? Math.sin((c - 30) / 32 * Math.PI) * 7 : 0; e.achata = c > 22 && c < 30 ? 2 : 0; },
  voo(e) { const a = paraHeroi(e) + Math.sin(e.t / 16) * 1.15; anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); e.alto = 5 + Math.sin(e.t / 7) * 2; },
  bote(e) { const c = e.t % 100; if (c === 60) e.a = paraHeroi(e); if (c >= 48 && c < 68) e.achata = 1; else e.achata = 0; if (c >= 68 && c < 90) { anda(e, Math.cos(e.a) * e.v, Math.sin(e.a) * e.v, e.bloq); e.alto = Math.sin((c - 68) / 22 * Math.PI) * 8; if (c === 89 && e.faisca) { for (let i = 0; i < 4; i++) tiroMau(e, i * 1.571 + .785, 1.5, {t:26}); Som.fx('raio'); } } else e.alto = 0; },
  atira(e) { const d = dist(e, R.h), c = e.t % 130; if (c < 95) { const a = paraHeroi(e) + (d < 60 ? Math.PI : d > 110 ? 0 : 1.5); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } e.carrega = c > 95 && c < 120; if (c === 120) { tiroMau(e, paraHeroi(e), 1.7, {k:'osso', r:4}); Som.fx('espada'); } },
  investida(e) { const h = R.h; if (e.corre > 0) { e.corre--; if (!anda(e, Math.cos(e.a) * e.v, Math.sin(e.a) * e.v, e.bloq) || !e.corre) { e.corre = 0; e.t = 0; } return; }
    if (e.t < 50) { anda(e, Math.cos(e.t / 18) * .4, 0, e.bloq); return; } if (e.mirando) { if (--e.mirando === 0) e.corre = 46; e.achata = e.t % 4 < 2 ? 1 : 0; return; }
    if (Math.abs(h.y - e.y) < 11 || Math.abs(h.x - e.x) < 11) { e.a = Math.abs(h.y - e.y) < 11 ? (h.x > e.x ? 0 : Math.PI) : (h.y > e.y ? 1.571 : -1.571); e.mirando = 24; } else anda(e, Math.sign(h.x - e.x) * .5, 0, e.bloq); },
  persegue(e) { const a = paraHeroi(e); e.x += Math.cos(a) * e.v; e.y += Math.sin(a) * e.v; e.alto = 3 + Math.sin(e.t / 14) * 3; },
  torre(e) { const c = e.t % 150; e.carrega = c > 95 && c < 120; if (c === 120 || c === 132) { for (const d of [-.28, 0, .28]) tiroMau(e, paraHeroi(e) + d, 1.4); Som.fx('agua'); } },
  mago(e) { const c = e.t % 170; if (c === 0) { faisca(e.x, e.y - 6, '#ad63d1', 10); const p = pisaveis().filter(q => { const d = dist(q, R.h); return d > 55 && d < 130; }); if (p.length) Object.assign(e, sorteia(p)); faisca(e.x, e.y - 6, '#ad63d1', 10); } e.some = c < 12; e.carrega = c > 60 && c < 90; if (c === 90) { for (let i = 0; i < 8; i++) tiroMau(e, i * .785 + e.t, 1.25, {cor:'#ad63d1'}); Som.fx('fogo'); } },
  // parada: três sementes seguidas, com um leve leque
  flor(e) { const c = e.t % 175; e.carrega = c > 92 && c < 118; e.achata = c > 110 && c < 118 ? 2 : 0; if (c === 118 || c === 130 || c === 142) { tiroMau(e, paraHeroi(e) + (c - 130) / 60, 1.55, {cor:'#8fdc62'}); Som.fx('magia'); } },
  // anda devagar e larga uma nuvem que fica no chão
  esporo(e) { const c = e.t % 190; if (c < 120) { const a = paraHeroi(e) + Math.sin(e.t / 30) * .8; anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } e.carrega = c > 120 && c < 156; e.achata = c > 146 && c < 156 ? 3 : 0; if (c === 156) { S.zonas.push({k:'esporo', x:e.x, y:e.y - 2, r:19, aviso:16, espera0:16, t:120, dano:danoFase(), cada:99, som:'espada'}); } },
  // rodeia, para no ar e ferroa em linha reta
  vespa(e) { const c = e.t % 130, h = R.h; e.alto = 6 + Math.sin(e.t / 3); if (c < 74) { const d = dist(e, h), a = paraHeroi(e) + (d > 74 ? .5 : d < 50 ? 2.6 : 1.5) * (e.a > 3.14 ? 1 : -1); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } else if (c < 98) { e.carrega = 1; if (c === 90) e.mirou = paraHeroi(e); } else { e.carrega = 0; e.alto = 3; if (c < 120) anda(e, Math.cos(e.mirou) * 2.9, Math.sin(e.mirou) * 2.9, e.bloq); } },
  // pisa e faz raízes brotarem em fila na direção da heroína
  toco(e) { const c = e.t % 180; e.carrega = c > 110 && c < 140; if (c < 110) { const a = paraHeroi(e); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } else if (c === 124) e.mirou = paraHeroi(e); if (c === 140) { for (let i = 1; i < 5; i++) { const x = e.x + Math.cos(e.mirou) * i * 21, y = e.y + Math.sin(e.mirou) * i * 21; if (blocoEm(x, y) === '#') break; perigo(x, y, 9, 20 + i * 9, {raiz:1, som:'pote', t:26}); } Som.fx('porta'); } },
  // fica por cima, marca o chão e chama o raio
  nuvem(e) { const c = e.t % 150, h = R.h; e.alto = 10 + Math.sin(e.t / 15) * 2; if (c < 100) { const d = dist(e, h), a = paraHeroi(e) + (d < 46 ? 2.4 : .3); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } e.carrega = c > 88 && c < 112; if (c === 104) perigo(h.x, h.y - 2, 13, 46, {raio:1, som:'raio', t:12}); },
  // plana alto, trava no alvo, mergulha e fica zonza no chão
  mergulho(e) { const c = e.t % 200, h = R.h; if (c < 96) { e.alto = Math.min(15, (e.alto || 0) + .6); const d = dist(e, h), a = paraHeroi(e) + (d > 80 ? .4 : d < 55 ? 2.6 : 1.6); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } else if (c < 122) { e.alto = 15; e.carrega = 1; if (c === 112) e.mirou = paraHeroi(e); } else if (c < 152) { e.carrega = 0; e.alto = Math.max(0, 15 - (c - 122) * .9); anda(e, Math.cos(e.mirou) * 3, Math.sin(e.mirou) * 3, e.bloq); } else e.alto = 0; },
  // mira parada e investe em qualquer direção; na parede solta faíscas e trava
  armadura(e) { const c = e.t; if (c < 80) { const a = paraHeroi(e); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } else if (c < 112) { e.carrega = 1; if (c === 104) e.mirou = paraHeroi(e); } else if (c < 160) { e.carrega = 0; if (!anda(e, Math.cos(e.mirou) * 2.5, Math.sin(e.mirou) * 2.5, e.bloq)) { for (let i = 0; i < 4; i++) tiroMau(e, i * 1.571, 1.6, {t:34}); Som.fx('porta'); sacode(3); e.t = 0; e.tonto = 45; } } else e.t = 0; },
  // estátua até alguém chegar perto; então voa em rasantes e volta a dormir
  gargula(e) { if (!e.voo) { e.alto = 0; e.dorme = 1; e.sono = (e.sono ?? int(120, 240)) - 1; if (e.acorda || e.sono <= 0 || dist(e, R.h) < 62) { e.dorme = 0; e.voo = 200; e.t = 0; Som.fx('porta'); faisca(e.x, e.y - 6, '#8d8299', 8); } return; }
    e.voo--; e.alto = 7; const c = e.t % 66; if (c < 24) { e.carrega = c > 6; if (c === 18) e.mirou = paraHeroi(e); } else { e.carrega = 0; if (c < 56) anda(e, Math.cos(e.mirou) * e.v * 1.5, Math.sin(e.mirou) * e.v * 1.5, e.bloq); } if (!e.voo) { e.acorda = e.carrega = 0; e.sono = 90; } },
  // saltos grandes; a cada três, cospe moedas
  mimico(e) { const c = e.t % 70, n = Math.floor(e.t / 70) % 3; e.achata = c > 22 && c < 34 ? 3 : 0; if (n < 2) { e.carrega = 0; if (c === 32) e.a = paraHeroi(e); if (c > 34) { anda(e, Math.cos(e.a) * e.v, Math.sin(e.a) * e.v, e.bloq); e.alto = Math.sin((c - 34) / 36 * Math.PI) * 13; } else e.alto = 0; } else { e.alto = 0; e.carrega = c < 36; if (c === 36 || c === 50) { for (const d of [-.45, -.15, .15, .45]) tiroMau(e, paraHeroi(e) + d, 1.6, {cor:'#ffd964', r:3}); Som.fx('pote'); } } },
  // corre em zigue-zague, para e sopra chamas curtas
  salamandra(e) { const c = e.t % 165; if (c < 95) { const d = dist(e, R.h), a = paraHeroi(e) + (Math.floor(e.t / 22) % 2 ? .9 : -.9) + (d < 34 ? Math.PI : 0); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); } else { e.carrega = c < 122; if (c === 116) e.mirou = paraHeroi(e); if (c > 122 && c < 158 && c % 5 === 0) { tiroMau(e, e.mirou + rnd(-.22, .22), rnd(1.6, 2.1), {t:34, r:4, cor:c % 2 ? '#f68b36' : '#ffd964', chama:1}); if (c % 10 === 0) Som.fx('fogo'); } } }
};
function perigo(x, y, r, espera, o = {}) { S.zonas.push({k:'mira', x:limita(x, 24, 248), y:limita(y, 26, 158), r, aviso:espera, espera0:espera, t:18, dano:danoFase(), cada:99, ...o}); }
function anel(e, n, v, giro = 0) { for (let i = 0; i < n; i++) tiroMau({x:e.x, y:e.y - 6, tipo:e.tipo}, i * 6.283 / n + giro, v, {r:4}); }
const LUTA = {
  golem(e, bravo) {
    const h = R.h;
    if (e.acao === 'espera') { const a = paraHeroi(e); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); if (e.t > (bravo ? 45 : 75)) { e.acao = sorteia(['pisao', 'pedras', 'investe']); e.t = 0; } }
    else if (e.acao === 'pisao') { e.alto = e.t < 40 ? Math.sin(e.t / 40 * Math.PI) * 22 : 0; if (e.t < 40) { const a = paraHeroi(e); anda(e, Math.cos(a) * 1.1, Math.sin(a) * 1.1, e.bloq); } if (e.t === 40) { sacode(10); Som.fx('boom'); anel(e, bravo ? 14 : 10, 1.3, rnd(1)); } if (e.t > 70) { e.acao = 'espera'; e.t = 0; } }
    else if (e.acao === 'pedras') { e.carrega = e.t < 30; if (e.t % 22 === 0 && e.t < 90) perigo(h.x, h.y - 2, 17, 45, {som:'boom', queda:1}); if (e.t > 120) { e.acao = 'espera'; e.t = 0; } }
    else { e.carrega = e.t < 40; if (e.t === 40) e.a = paraHeroi(e); if (e.t > 40 && !anda(e, Math.cos(e.a) * 2.5, Math.sin(e.a) * 2.5, e.bloq) || e.t > 95) { if (e.t < 95) { sacode(8); Som.fx('porta'); if (bravo) anel(e, 8, 1.2); } e.acao = 'espera'; e.t = -30; } }
  },
  polvo(e, bravo) {
    e.alto = 4 + Math.sin(S.t / 18) * 3;
    if (e.acao === 'espera') { const a = S.t / 70, tx = 136 + Math.cos(a) * 70, ty = 90 + Math.sin(a * 1.7) * 38, q = Math.atan2(ty - e.y, tx - e.x); e.x += Math.cos(q) * e.v * 1.5; e.y += Math.sin(q) * e.v * 1.5; if (e.t > (bravo ? 50 : 80)) { e.acao = sorteia(S.bichos.length < 3 ? ['espiral', 'leque', 'mares', 'filhos'] : ['espiral', 'leque', 'mares']); e.t = 0; } }
    else if (e.acao === 'espiral') { if (e.t > 20 && e.t % 7 === 0) for (let i = 0; i < (bravo ? 3 : 2); i++) tiroMau(e, e.t * .075 + i * 6.283 / (bravo ? 3 : 2), 1.35, {r:4}); if (e.t > 150) { e.acao = 'espera'; e.t = 0; } }
    else if (e.acao === 'leque') { e.carrega = e.t < 26; if (e.t > 26 && e.t % 26 === 0) { for (let i = -2; i < 3; i++) tiroMau(e, paraHeroi(e) + i * .24, 1.75, {r:4}); Som.fx('agua'); } if (e.t > 110) { e.acao = 'espera'; e.t = 0; } }
    else if (e.acao === 'mares') { if (e.t === 10) { const furo = int(1, 5); for (let i = 0; i < 7; i++) if (i !== furo && i !== furo + 1) for (let k = 0; k < 2; k++) perigo(44 + i * 31, 55 + k * 72, 19, 66, {t:26, som:'agua', cor:'#3f86e0'}); } if (e.t > 120) { e.acao = 'espera'; e.t = 0; } }
    else { if (e.t === 30) for (let i = 0; i < (bravo ? 3 : 2); i++) { const p = sorteia(pisaveis().filter(p => dist(p, R.h) > 50)); if (p) { poeBicho('gosma_agua', p, {vida:8, cria:Math.random() < .5}); } } if (e.t > 50) { e.acao = 'espera'; e.t = 0; } }
  },
  rei(e, bravo) {
    const h = R.h; e.alto = 3 + Math.sin(S.t / 16) * 2;
    if (e.acao === 'espera') { const a = paraHeroi(e) + (dist(e, h) < 55 ? Math.PI : 0); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, (x, y) => x < 32 || x > 240 || y < 42 || y > 152); if (e.t > (bravo ? 32 : 58)) { e.acao = sorteia(['some', 'chamas', 'leque', 'cruz']); e.t = 0; } }
    else if (e.acao === 'some') { e.some = e.t > 8 && e.t < 42; if (e.t === 8) faisca(e.x, e.y - 10, '#8d8299', 30, 2.5); if (e.t === 20) { const a = rnd(6.28); e.x = limita(h.x + Math.cos(a) * 65, 40, 232); e.y = limita(h.y + Math.sin(a) * 55, 50, 145); perigo(e.x, e.y - 6, 26, 24, {som:'fogo'}); } if (e.t === 44) anel(e, bravo ? 16 : 11, 1.5, rnd(1)); if (e.t > 62) { e.acao = 'espera'; e.t = 0; } }
    else if (e.acao === 'chamas') { if (e.t % (bravo ? 11 : 15) === 0 && e.t < 120) perigo(e.t % 2 ? h.x + rnd(-45, 45) : h.x + rnd(-8, 8), e.t % 2 ? h.y + rnd(-40, 40) : h.y, 15, 42, {t:40, som:'fogo'}); if (e.t > 150) { e.acao = 'espera'; e.t = 0; } }
    else if (e.acao === 'leque') { e.carrega = e.t < 24; if (e.t > 24 && e.t % 18 === 0) { const n = bravo ? 3 : 2; for (let i = -n; i <= n; i++) tiroMau(e, paraHeroi(e) + i * .22, 2, {r:4}); Som.fx('fogo'); } if (e.t > 92) { e.acao = 'espera'; e.t = 0; } }
    else { e.carrega = e.t < 30; if (e.t > 30 && e.t % 8 === 0) for (let i = 0; i < 4; i++) tiroMau(e, i * 1.571 + e.t * .011 * (e.fase ? -1 : 1), 1.9, {r:4}); if (e.t > 170) { e.acao = 'espera'; e.t = 0; } }
  },
  rainha(e, bravo) {
    const h = R.h, fim = q => { if (e.t > q) { e.acao = 'espera'; e.t = 0; } };
    if (e.acao === 'espera') { const a = paraHeroi(e) + Math.sin(S.t / 40); anda(e, Math.cos(a) * e.v, Math.sin(a) * e.v, e.bloq); if (e.t > (bravo ? 42 : 70)) { const op = ['raizes', 'petalas', 'cerca']; if (S.bichos.filter(b => b.id === 'flor').length < 2) op.push('sementes'); e.acao = sorteia(op); e.t = 0; } }
    else if (e.acao === 'raizes') { // filas de raízes saem dela
      e.carrega = e.t < 30; if (e.t === 30 || bravo && e.t === 78) { const m = paraHeroi(e), n = bravo ? 2 : 1; for (let d = -n; d <= n; d++) for (let i = 1; i < 9; i++) { const x = e.x + Math.cos(m + d * .5) * i * 20, y = e.y - 4 + Math.sin(m + d * .5) * i * 20; if (blocoEm(x, y) === '#') break; perigo(x, y, 10, 26 + i * 6, {raiz:1, som:'pote', t:22}); } Som.fx('porta'); } fim(bravo ? 150 : 110); }
    else if (e.acao === 'petalas') { e.carrega = e.t < 28; if (e.t > 28 && e.t % 20 === 0 && e.t < 130) { const n = bravo ? 9 : 7; for (let i = 0; i < n; i++) tiroMau(e, i * 6.283 / n + e.t * .013, 1.3, {r:4, cor:i % 2 ? '#e0403f' : '#ff9bb0'}); Som.fx('magia'); } fim(150); }
    else if (e.acao === 'cerca') { // espinhos fecham um círculo com uma só saída
      if (e.t === 6 || bravo && e.t === 86) { const furo = rnd(6.28), x = h.x, y = h.y - 2; for (let i = 0; i < 10; i++) { const a = furo + .75 + i * (6.283 - 1.5) / 9, X = x + Math.cos(a) * 34, Y = y + Math.sin(a) * 34; if (blocoEm(X, Y) !== '#') perigo(X, Y, 11, 44, {raiz:1, som:'pote', t:70}); } perigo(x, y, 14, 84, {raiz:1, som:'boom', t:26}); } fim(bravo ? 200 : 130); }
    else { e.carrega = e.t < 34; if (e.t === 34) { for (let i = 0; i < (bravo ? 2 : 1); i++) { const p = sorteia(pisaveis().filter(p => dist(p, h) > 56 && dist(p, e) > 30)); if (p) poeBicho('flor', p, {vida:9, cria:Math.random() < .5, nasce:50}); } Som.fx('abre'); } fim(60); }
  },
  tufao(e, bravo) {
    const h = R.h, fim = q => { if (e.t > q) { e.acao = 'espera'; e.t = 0; e.carrega = 0; } }; e.alto = 4 + Math.sin(S.t / 14) * 3;
    const vai = (x, y, v) => { const d = Math.hypot(x - e.x, y - e.y); if (d > v) { e.x += (x - e.x) / d * v; e.y += (y - e.y) / d * v; } };
    if (e.acao === 'espera') { const a = S.t / 60; vai(136 + Math.sin(a) * 78, 88 + Math.sin(a * 2) * 34, e.v * 1.7); if (e.t > (bravo ? 45 : 74)) { const op = ['rajada', 'mergulho', 'raios']; if (!S.zonas.some(z => z.k === 'tornado' && !z.meu)) op.push('tornados'); e.acao = sorteia(op); e.t = 0; } }
    else if (e.acao === 'rajada') { // o vento empurra enquanto as lâminas de ar vêm da parede oposta, com uma brecha
      if (e.t < 40) { e.carrega = 1; vai(136, 48, 2.2); if (e.t === 1) e.lado = Math.random() < .5 ? 1 : -1; if (e.t % 3 === 0) S.part.push({x:e.lado > 0 ? 20 : 252, y:rnd(24, 160), vx:e.lado * 3, vy:0, t:40, cor:'#dff5f7', r:2}); }
      else { e.carrega = 0; if (e.t === 40) { S.vento = {x:e.lado * .5, t:150}; Som.fx('fogo'); } if ((e.t - 44) % (bravo ? 36 : 48) === 0 && e.t < 170) { const furo = int(1, 6); for (let i = 0; i < 9; i++) if (Math.abs(i - furo) > 1) S.tiros.push({x:e.lado > 0 ? 22 : 250, y:27 + i * 16, vx:e.lado * 1.55, vy:0, r:4, t:170, k:'bola', cor:'#dff5f7', dano:danoFase()}); Som.fx('espada'); } } fim(200); }
    else if (e.acao === 'tornados') { e.carrega = e.t < 34; if (e.t === 34) { const n = bravo ? 3 : 2; for (let i = 0; i < n; i++) { const a = paraHeroi(e) + (i - (n - 1) / 2) * 1.1; S.zonas.push({k:'tornado', x:e.x, y:e.y, r:9, vx:Math.cos(a) * 1.05, vy:Math.sin(a) * 1.05, ricoc:1, aviso:26, espera0:26, t:270, dano:danoFase(), cada:99}); } Som.fx('fogo'); } fim(80); }
    else if (e.acao === 'mergulho') { const c = e.t % 62; if (c === 1) { e.mirou = paraHeroi(e); for (let i = 1; i < 9; i++) S.part.push({x:e.x + Math.cos(e.mirou) * i * 22, y:e.y + Math.sin(e.mirou) * i * 22, vx:0, vy:-.7, t:28, cor:'#ffe45c', r:3}); } e.carrega = c < 30; if (c >= 30 && c < 58) { e.alto = 1; anda(e, Math.cos(e.mirou) * 3.3, Math.sin(e.mirou) * 3.3, (x, y) => x < 30 || x > 242 || y < 40 || y > 156); if (c === 30) Som.fx('espada'); if (bravo && c === 57) anel(e, 6, 1.3, rnd(1)); } fim(bravo ? 184 : 122); }
    else { vai(136, 56, 1.6); e.carrega = e.t < 24; if (e.t > 24 && e.t % (bravo ? 20 : 27) === 0 && e.t < 150) { perigo(h.x, h.y - 2, 14, 44, {raio:1, som:'raio', t:12}); perigo(rnd(30, 242), rnd(34, 154), 14, 44, {raio:1, som:'raio', t:12}); } fim(180); }
  }
};
function atualizaBicho(e) {
  const h = R.h;
  if (e.nasce > 0) { e.nasce--; return; }
  if (e.flash) e.flash--;
  if (Math.abs(e.kx) + Math.abs(e.ky) > .1) { anda(e, limita(e.kx, -6, 6), limita(e.ky, -6, 6), e.bloq ?? bloqueia); e.kx *= .78; e.ky *= .78; }
  if (e.fogo > 0) { e.fogo--; if (e.fogo % 30 === 0) fere(e, 1, 'fogo', 0, 0, {mudo:1}); if (e.fogo % 6 === 0) S.part.push({x:e.x + rnd(-5, 5), y:e.y - 6, vx:0, vy:-.6, t:16, cor:'#f68b36', r:2}); }
  e.bloq ??= (x, y) => bloqueia(x, y, e.voa); e.v = e.vel * (e.lento > 0 ? .35 : 1); if (e.lento > 0) e.lento--;
  if (e.tonto > 0) e.tonto--;
  else { e.t++; if (e.chefe) { const bravo = e.hp < e.max / 2; if (bravo && !e.fase) { e.fase = 1; Som.fx('chefe'); sacode(10); avisa('Agora é sério!', e.nome + ' está em fúria'); } if (e.t > -1) LUTA[e.id](e, bravo); } else IA[e.ia](e); }
  if (!e.chefe && !e.preso && S.bichos.length > 1 && !(e.id === 'gargula' && e.dorme)) for (const o of S.bichos) if (o !== e && !o.morto && !o.chefe && !(o.nasce > 0)) { // não empilhar
    const dx = e.x - o.x, dy = e.y - o.y; if (Math.abs(dx) < 11 && Math.abs(dy) < 9) { const d = Math.hypot(dx, dy) || 1; anda(e, dx / d * .35 || rnd(-.3, .3), dy / d * .35, e.bloq); } }
  e.x = limita(e.x, 18, L - 18); e.y = limita(e.y, 24, 160);
  if (!e.some && !e.dorme && !(e.alto > 12) && e.tonto <= 0 && Math.hypot(e.x - h.x, (e.y - (e.chefe ? 7 : 0)) - h.y) < e.r + 4) machuca(danoFase(), e.x, e.y);
}

// ---------- um quadro de jogo (60 por segundo) ----------
function passo() {
  quadro++;
  if (aviso && --aviso.q <= 0) aviso = null;
  if (treme > 0) treme--; if (clarao > 0) clarao--;
  if (modo !== 'jogo') return;
  if (passagem) { if (++passagem.t >= 22) passagem = null; return; }
  if (congela > 0) { congela--; return; }
  const h = R.h; R.tempo++; S.t++;
  // mover
  let mx = (tecla.dir ? 1 : 0) - (tecla.esq ? 1 : 0), my = (tecla.baixo ? 1 : 0) - (tecla.cima ? 1 : 0);
  if (dedo.ativo) { mx = dedo.x; my = dedo.y; }
  const n = Math.hypot(mx, my), vel = (h.reliquias.includes('foguete') ? 1.75 : 1.4) * (h.pressa > 0 ? 1.35 : 1) * (h.corte > 10 ? .5 : 1);
  if (n > .2) { const q = Math.max(1, n); mx /= q; my /= q; if (h.corte <= 0 && !mouse.esq && !mouse.dir) encara(Math.atan2(my, mx)); anda(h, mx * vel, my * vel, heroiBloq); h.anda++;
    // deslizar nas quinas das portas
    if (S.s.limpa) { if (Math.abs(my) > .5 && Math.abs(mx) < .3 && Math.abs(h.x - 136) < 11 && (h.y < 26 || h.y > 154)) h.x += Math.sign(136 - h.x) * Math.min(1, Math.abs(136 - h.x)); if (Math.abs(mx) > .5 && Math.abs(my) < .3 && Math.abs(h.y - 91) < 11 && (h.x < 26 || h.x > 246)) h.y += Math.sign(91 - h.y) * Math.min(1, Math.abs(91 - h.y)); } }
  else h.anda = 0;
  if (S.vento) { anda(h, S.vento.x, 0, heroiBloq); if (S.t % 2) S.part.push({x:S.vento.x > 0 ? 18 : 254, y:rnd(22, 162), vx:S.vento.x * 9, vy:0, t:30, cor:'#dff5f7', r:1}); if (--S.vento.t <= 0) S.vento = null; }
  if (h.pressa > 0 && h.anda && quadro % 5 === 0) S.part.push({x:h.x, y:h.y, vx:0, vy:-.2, t:14, cor:'#dff5f7', r:2});
  if (h.kx || h.ky) { anda(h, h.kx, h.ky, heroiBloq); h.kx *= .8; h.ky *= .8; if (Math.abs(h.kx) + Math.abs(h.ky) < .1) h.kx = h.ky = 0; }
  for (const k of ['inv', 'corte', 'corteLuz', 'espera', 'pose', 'anjo', 'pressa']) if (h[k] > 0) h[k]--;
  h.mana = Math.min(h.manaMax, h.mana + (h.reliquias.includes('anel_magico') ? .11 : .06) * nivel().mana);
  if (tecla.espada || mouse.esq || dedo.espada) espada();
  if (tecla.magia || mouse.dir || dedo.magia) magia();
  // espinhos
  if (S.t % 170 > 130 && blocoEm(h.x, h.y - 1) === '^') machuca(1, h.x, h.y + 4);
  // baú, fonte e saída
  if (S.s.tipo === 'bau' && !S.s.usado && Math.hypot(h.x - 136, h.y - 74) < 21) abreBau(136, 74);
  if (S.s.bau && !S.s.bau.usado && dist(S.s.bau, h) < 15) abreBau(S.s.bau.x, S.s.bau.y);
  if (S.s.tipo === 'fonte' && !S.s.usado && h.vida < h.max && Math.hypot(h.x - 136, h.y - 74) < 21) { S.s.usado = true; h.vida = Math.min(h.max, h.vida + 6); h.mana = h.manaMax; Som.fx('vida'); faisca(136, 66, '#86e6f2', 26); avisa('Fonte', 'Você se sente melhor'); salva(); }
  if (S.s.escada && !S.bichos.length) { const d = Math.hypot(h.x - 136, h.y - 90); if (d > 18) S.saida = true; else if (d < 9 && S.saida) { desce(); return; } } // só depois de sair de cima, para não perder o prêmio
  // itens
  for (const it of S.s.itens) { const d = dist(it, h); if (it.puxa && d > 6 && !(it.t === 'meio' && h.vida >= h.max)) { it.x += (h.x - it.x) / d * 4; it.y += (h.y - 3 - it.y) / d * 4; } else if (d < 34 && it.t !== 'coracao' && !(it.t === 'meio' && h.vida >= h.max)) { it.x += (h.x - it.x) / d * 1.9; it.y += (h.y - 3 - it.y) / d * 1.9; } if (d < 10) pega(it); }
  S.s.itens = S.s.itens.filter(i => !i.foi);
  S.bichos.forEach(e => { if (!e.morto && modo === 'jogo') atualizaBicho(e); });
  S.bichos = S.bichos.filter(e => !e.morto); if (S.horda && modo === 'jogo') atualizaHorda();
  atualizaTiros(); atualizaZonas(); atualizaAmigos();
  for (const p of S.part) { p.x += p.vx; p.y += p.vy; p.vy += .05; p.t--; } S.part = S.part.filter(p => p.t > 0);
  for (const p of S.textos) { p.y -= .35; p.t--; } S.textos = S.textos.filter(p => p.t > 0);
  for (const p of S.raios) p.t--; S.raios = S.raios.filter(p => p.t > 0);
  if (modo !== 'jogo') return;
  if (!S.s.limpa && !S.bichos.length && !(S.horda && !S.horda.fim)) salaLimpa();
  // portas
  if (S.s.limpa) { const s = S.s; if (h.y < 8) muda(s, 0, -1, 'n'); else if (h.y > 173) muda(s, 0, 1, 's'); else if (h.x < 6) muda(s, -1, 0, 'o'); else if (h.x > L - 6) muda(s, 1, 0, 'l'); }
}
function muda(s, dx, dy, lado) { const nova = salaEm(s.x + dx, s.y + dy); if (!nova) return;  const velho = S.fundo; entra(nova, lado); passagem = {t:0, velho, dx, dy}; Som.fx('porta'); }
function salaLimpa() {
  const s = S.s; s.limpa = true; S.fundo = desenhaSala(s, S.b); Som.fx('abre'); R.pontos += 25;
  if (s.tipo === 'chefe') { s.escada = true; const h = R.h; if (R.fase < FASES_N - 1) soltaMoedas(MOEDAS.chefe, 100, 122); s.itens.push({t:'coracao', x:104, y:92}); [0, 1].forEach(i => s.itens.push({t:essenciaQueFalta(), x:160 + i * 18, y:112})); Som.musica(ANDARES[R.andar].musica); avisa('Vitória!', R.fase < FASES_N - 1 ? 'A escada apareceu no centro' : 'O tesouro espera no centro'); S.fundo = desenhaSala(s, S.b); }
  else if (s.tipo === 'luta' || s.tipo === 'cilada') { const p = pisaveis().sort((a, b) => Math.hypot(a.x - 136, a.y - 90) - Math.hypot(b.x - 136, b.y - 90))[0] ?? R.h;
    if (s.tipo === 'cilada') { s.bau = {x:p.x, y:p.y}; avisa('Baú escondido!', 'Você limpou a cilada'); }
    else if (Math.random() < .32) solta(essenciaQueFalta(), p.x, p.y); else if (Math.random() < .5) solta(itemSorteado(), p.x, p.y); }
  salva();
}
// O conteúdo do baú é sorteado na hora de abrir.
function conteudoBau() {
  const h = R.h, trevo = h.reliquias.includes('trevo'), p = {reliquia:38, essencias:22, coracao:trevo ? 18 : 12, poder:trevo ? 20 : 14, mimico:14};
  if (!Object.keys(RELIQUIAS).some(r => !h.reliquias.includes(r))) delete p.reliquia; if (!receitasNovas().length) delete p.poder;
  if (trevo) delete p.mimico, p.essencias = 10; if (R.fase === 0 || S.s.mimico === null) delete p.mimico;
  return pesado(p);
}
const FORTES = ['anjo', 'luz', 'espada_luz', 'vida']; // só aparecem prontos na segunda metade
const receitasNovas = () => Object.entries(RECEITAS).filter(([, r]) => !R.h.poderes.includes(r) && (R.fase > 3 || !FORTES.includes(r)));
function abreBau(x, y, tipo = conteudoBau()) {
  const s = S.s; if (s.bau) s.bau.usado = true; else s.usado = true;
  if (tipo === 'mimico') { s.mimico = {x, y:y + (s.bau ? 0 : 6)}; if (!s.bau) s.quebrados.push([8, 4]); else s.bau = null; S.b = montaBlocos(s); if (s.tipo !== 'horda') s.limpa = false; S.fundo = desenhaSala(s, S.b); nasceMimico(s); Som.fx('chefe'); sacode(6); avisa('É um Mímico!', 'Esse baú tem dentes'); salva(); return; }
  Som.fx('bau'); faisca(x, y - 8, '#ffd964', 24, 2.4); premio(tipo, x, y); soltaMoedas(MOEDAS.bau, x, y + 26); R.pontos += 50; S.fundo = desenhaSala(s, S.b); salva();
}
function nasceMimico(s) { poeBicho('mimico', s.mimico, {nasce:24}); S.bichos.at(-1).r = 7; }
function premio(tipo, x, y) {
  const h = R.h; y += 24;
  if (tipo === 'reliquia') { const id = sorteia(Object.keys(RELIQUIAS).filter(r => !h.reliquias.includes(r))); if (!id) tipo = 'coracao'; else { h.reliquias.push(id); if (id === 'bateria') { h.manaMax = 150; h.mana = 150; } avisa(RELIQUIAS[id].nome, RELIQUIAS[id].desc, id); Som.fx('bau'); } }
  if (tipo === 'poder') { const r = sorteia(receitasNovas()); if (!r) tipo = 'essencias'; else { const [k, id] = r; conhecidas.add(k); guarda.poe('receitas', [...conhecidas]); ganhaPoder(id, true); Som.fx('fusao'); avisa(PODERES[id].nome, 'Poder pronto: ' + k.split('+').map(q => PODERES[q].nome).join(' + '), id); } }
  if (tipo === 'coracao') { solta('coracao', x, y); avisa('Coração extra', 'Pegue antes de sair', 'coracao'); }
  if (tipo === 'essencias') { for (let i = -1; i < 2; i++) solta(i ? essenciaQueFalta() : sorteia(BASES), x + i * 18, y); avisa('Essências', 'Três de uma vez'); }
}
function pega(it) {
  const h = R.h;
  if (it.t === 'meio') { if (h.vida >= h.max) return; h.vida = Math.min(h.max, h.vida + 1); Som.fx('vida'); }
  else if (it.t === 'moeda') { h.moedas += it.v || 1; Som.fx('moeda'); texto(h.x, h.y - 18, '+' + (it.v || 1), '#ffd964'); }
  else if (it.t === 'coracao') { h.max = Math.min(18, h.max + 2); h.vida = Math.min(h.max, h.vida + 6); Som.fx('vida'); avisa('Coração extra', 'Sua vida máxima aumentou', 'coracao'); }
  else if (ITENS[it.t]) {
    texto(h.x, h.y - 18, ITENS[it.t].nome, '#ffd964'); Som.fx('item');
    if (it.t === 'pocao') h.mana = h.manaMax; else if (it.t === 'bolha') h.bolha = 1; else if (it.t === 'pena') h.pressa = 600;
    else if (it.t === 'ima') S.s.itens.forEach(i => i.puxa = 1);
    else { it.foi = true; explode(h.x, h.y - 4, 60, Math.round(9 * regra().vida), null, '#f68b36'); clarao = calmo ? 0 : 4; }
  }
  else { h.ess[it.t]++; h.mana = Math.min(h.manaMax, h.mana + 12); const nova = !h.poderes.includes(it.t); ganhaPoder(it.t, !h.poderes.length); Som.fx('item'); texto(h.x, h.y - 18, PODERES[it.t].nome, COR[it.t]);
    if (R.fase === 0 && h.ess.fogo && h.ess.ar && !R.fusoes) avisa('Hora de fundir!', toque() ? 'Toque no botão Fusão' : 'Aperte E ou clique em Fusão'); else if (nova && h.poderes.length > 1 && R.fase < 2) avisa('Essência: ' + PODERES[it.t].nome, 'Já dá para lançar ou fundir', it.t); }
  it.foi = true;
}
function desce() {
  R.pontos += 500; if (R.fase >= FASES_N - 1) { acaba(true); return; }
  R.loja = {ofertas:sorteiaLoja()}; Som.fx('porta'); abreLoja(); salva();
}

// ---------- loja entre as fases ----------
const precoDe = k => Math.round(LOJA[k].preco + LOJA[k].sobe * R.fase);
const ofertaValida = o => LOJA[o?.k] && o.preco > 0 && (o.k !== 'reliquia' || RELIQUIAS[o.id]) && (o.k !== 'essencia' || BASES.includes(o.id)) && (o.k !== 'poder' || RECEITAS[o.receita] === o.id);
function sorteiaLoja() { // quatro ofertas diferentes; a primeira é sempre uma das baratas
  const h = R.h, lista = [];
  const poe = k => { const o = {k, preco:precoDe(k)}, tem = id => lista.some(x => x.id === id);
    if (k === 'essencia') o.id = sorteia(BASES.filter(b => !tem(b)));
    if (k === 'reliquia') o.id = sorteia(Object.keys(RELIQUIAS).filter(r => !h.reliquias.includes(r) && !tem(r)));
    if (k === 'poder') { const r = sorteia(receitasNovas().filter(([, r]) => !tem(r))); if (r) [o.receita, o.id] = r; }
    if (['essencia', 'reliquia', 'poder'].includes(k) ? !o.id : lista.some(x => x.k === k)) return; lista.push(o); };
  poe(h.vida < h.max ? 'cura' : sorteia(['bolha', 'essencia']));
  const pesos = Object.fromEntries(Object.entries(LOJA).map(([k, v]) => [k, v.peso])); if (h.max >= 18) delete pesos.coracao;
  for (let i = 0; i < 80 && lista.length < 4; i++) poe(pesado(pesos));
  return lista;
}
const figuraOferta = o => ({cura:'pocao', coracao:'coracao', bolha:'bolha'})[o.k] ?? o.id;
const nomeOferta = o => o.k === 'reliquia' ? RELIQUIAS[o.id].nome : o.k === 'poder' ? 'Poder: ' + PODERES[o.id].nome : o.k === 'essencia' ? 'Essência: ' + PODERES[o.id].nome : LOJA[o.k].nome;
const textoOferta = o => o.k === 'reliquia' ? RELIQUIAS[o.id].desc : o.k === 'poder' ? PODERES[o.id].desc : LOJA[o.k].desc;
function semUso(o) { const h = R.h; return o.vendido ? 'Vendido' : o.k === 'cura' && h.vida >= h.max ? 'Vida cheia' : o.k === 'bolha' && h.bolha ? 'Já tem' : o.k === 'coracao' && h.max >= 18 ? 'No máximo' : o.k === 'reliquia' && h.reliquias.includes(o.id) || o.k === 'poder' && h.poderes.includes(o.id) ? 'Já tem' : ''; }
function abreLoja() { modo = 'loja'; soltaTudo(); aviso = null; Som.musica('loja'); $('loja-msg').textContent = 'Boas compras! Tudo fresquinho, direto da lagoa.'; desenhaLoja(); mostra('p-loja'); }
function desenhaLoja() {
  const h = R.h, foco = document.activeElement?.id, f = R.fases[R.fase + 1], meio = n => String(n / 2).replace('.', ',');
  $('loja-sapo').innerHTML = img('sapo', 64); $('loja-moedas').innerHTML = img('moeda', 32) + `<span>${h.moedas}</span>`; $('loja-moedas').title = h.moedas + ' moedas';
  $('loja-lista').innerHTML = R.loja.ofertas.map((o, i) => { const x = semUso(o); return `<button type="button" id="oferta-${i}" data-oferta="${i}" ${x || h.moedas < o.preco ? 'disabled' : ''}>${img(figuraOferta(o), 48)}<span><b>${nomeOferta(o)}</b>${textoOferta(o)}</span><i>${x || img('moeda', 24) + (o.preco | 0)}</i></button>`; }).join('');
  $('loja-renova').textContent = `Trocar ofertas (${LOJA_RENOVA})`; $('loja-renova').disabled = h.moedas < LOJA_RENOVA;
  $('loja-seguinte').textContent = `A seguir, fase ${R.fase + 2} de ${FASES_N}: ${(f.t === 'horda' ? 'Horda, ' : '') + ANDARES[f.andar].nome}. Vida: ${meio(h.vida)} de ${meio(h.max)} corações.`;
  if (/^(oferta|loja)-/.test(foco ?? '')) { const b = $(foco); (b && !b.disabled ? b : $('loja-titulo')).focus({preventScroll:true}); }
}
function compra(i) {
  const h = R.h, o = R.loja?.ofertas[i]; if (modo !== 'loja' || !o || semUso(o) || h.moedas < o.preco) return false;
  h.moedas -= o.preco; o.vendido = 1;
  if (o.k === 'cura') h.vida = h.max; else if (o.k === 'bolha') h.bolha = 1; else if (o.k === 'coracao') { h.max += 2; h.vida = Math.min(h.max, h.vida + 2); }
  else if (o.k === 'essencia') { h.ess[o.id] += 2; ganhaPoder(o.id, !h.poderes.length); }
  else if (o.k === 'reliquia') { h.reliquias.push(o.id); if (o.id === 'bateria') h.manaMax = h.mana = 150; }
  else { conhecidas.add(o.receita); guarda.poe('receitas', [...conhecidas]); ganhaPoder(o.id, true); }
  Som.fx(o.k === 'cura' || o.k === 'coracao' ? 'vida' : o.k === 'poder' ? 'fusao' : 'bau'); $('loja-msg').textContent = 'Comprado: ' + nomeOferta(o) + '. Bom proveito!'; desenhaLoja(); salva(); return true;
}
function renovaLoja() { if (modo !== 'loja' || R.h.moedas < LOJA_RENOVA) return; R.h.moedas -= LOJA_RENOVA; R.loja.ofertas = sorteiaLoja(); Som.fx('abre'); $('loja-msg').textContent = 'Olha só o que achei no fundo da mochila.'; desenhaLoja(); salva(); }
function saiLoja() { if (modo !== 'loja') return; R.loja = null; modo = 'jogo'; soltaTudo(); vaiFase(R.fase + 1); passagem = {t:0, preto:1}; Som.fx('porta'); mostra(null); }
function atualizaTiros() {
  const h = R.h;
  for (const t of S.tiros) {
    if (t.volta && t.t < 80) { const a = Math.atan2(h.y - 5 - t.y, h.x - t.x); t.vx += Math.cos(a) * .3; t.vy += Math.sin(a) * .3; const v = Math.hypot(t.vx, t.vy); if (v > 3.8) { t.vx *= 3.8 / v; t.vy *= 3.8 / v; } if (t.t === 79) t.feitos = []; if (Math.hypot(h.x - t.x, h.y - 5 - t.y) < 9) t.t = 0; }
    t.x += t.vx; t.y += t.vy; t.t--;
    const c = blocoEm(t.x, t.y + 3);
    if ((barra(c, 1, 1) || c === 'D') && !t.volta) {
      if (t.meu && c === 'P') quebra(Math.floor(t.x / T), Math.floor((t.y + 3) / T));
      if (t.quica > 0) { const bx = barra(blocoEm(t.x, t.y + 3 - t.vy), 1, 1) || blocoEm(t.x, t.y + 3 - t.vy) === 'D'; t.quica--; t.feitos = []; t.x -= t.vx; t.y -= t.vy; if (bx) t.vx *= -1; else t.vy *= -1; Som.fx('acerto'); }
      else { t.t = 0; if (!t.boom) faisca(t.x, t.y, t.cor ?? COR[t.tipo] ?? '#fff', 4); }
    }
    if (t.meu) { for (const e of S.bichos) if (t.t > 0 && !t.feitos.includes(e) && !e.morto && !e.some && !(e.nasce > 0) && Math.hypot(t.x - e.x, t.y - (e.y - (e.chefe ? 11 : 5))) < t.r + e.r) {
      if (t.grupo && S.tiros.some(o => o !== t && o.grupo === t.grupo && o.feitos.includes(e))) continue; // a onda acerta cada monstro uma vez só
      t.feitos.push(e); fere(e, t.dano, t.tipo, t.vx * (t.kb ?? 1) * .4, t.vy * (t.kb ?? 1) * .4, {fogo:t.fogo, tonto:t.tonto}); if (!t.fura) t.t = 0; } }
    else if (t.t > 0 && Math.hypot(t.x - h.x, t.y - (h.y - 5)) < t.r + 4 && h.inv <= 0) {
      if (h.reliquias.includes('espelho') && Math.random() < .3) { t.meu = 1; t.feitos = []; t.vx *= -1.6; t.vy *= -1.6; t.t = 90; t.dano = 5 + R.fase; t.tipo = null; t.cor = '#ffffff'; h.inv = 12; texto(h.x, h.y - 18, 'Devolvido!', '#dff5f7'); Som.fx('luz'); }
      else { machuca(t.dano, t.x, t.y); t.t = 0; } }
    if (t.boom && t.t <= 0) explode(t.x, t.y, t.boom[0], t.boom[1], t.tipo);
  }
  S.tiros = S.tiros.filter(t => t.t > 0);
}
function atualizaZonas() {
  const h = R.h;
  for (const z of S.zonas) {
    if (z.atraso > 0) { z.atraso--; if (z.alvo && !z.alvo.morto) { z.x = z.alvo.x; z.y = z.alvo.y; } continue; }
    if (z.aviso > 0) { if (--z.aviso === 0) { Som.fx(z.som ?? 'fogo'); if (z.queda) { sacode(5); faisca(z.x, z.y, '#8a5534', 10); } } continue; }
    z.t--; z.q = (z.q ?? 0) + 1;
    if (z.vx || z.vy) { z.x += z.vx; z.y += z.vy; if (z.ricoc) { if (z.x < 26 || z.x > L - 26) z.vx *= -1; if (z.y < 28 || z.y > 156) z.vy *= -1; z.x = limita(z.x, 26, L - 26); z.y = limita(z.y, 28, 156); } else if (blocoEm(z.x, z.y) === '#') z.vx = z.vy = 0; }
    if (z.segue) { const v = S.bichos.filter(e => !e.some), e = (v.some(e => sente(e, z.tipo)) ? v.filter(e => sente(e, z.tipo)) : v).sort((a, b) => dist(a, z) - dist(b, z))[0]; if (e) { const a = Math.atan2(e.y - z.y, e.x - z.x); z.x += Math.cos(a) * .9; z.y += Math.sin(a) * .9; } }
    if (z.meu) { if (z.fim ? z.t === 4 : z.q % z.cada === 1) for (const e of S.bichos) if (Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r * .6) { if (fere(e, z.dano, z.tipo, 0, 0, {mudo:!z.fim, fogo:z.k === 'lava'}) && z.lento) e.lento = 40; }
      if (z.segue) for (const e of S.bichos) if (!e.chefe && !e.preso && !(e.nasce > 0) && sente(e, z.tipo)) { const d = dist(e, z); if (d < 48 && d > 4) anda(e, (z.x - e.x) / d * .7, (z.y - e.y) / d * .7, e.bloq ?? bloqueia); } }
    else if (Math.hypot(h.x - z.x, h.y - 2 - z.y) < z.r + 1) machuca(z.dano, z.x, z.y);
  }
  S.zonas = S.zonas.filter(z => z.t > 0);
}
function atualizaAmigos() {
  const h = R.h;
  for (const f of S.amigos) { f.t--;
    if (f.k === 'tijolo') { f.a += .07; f.x = h.x + Math.cos(f.a) * 23; f.y = h.y - 4 + Math.sin(f.a) * 19; for (const e of S.bichos) if (Math.hypot(f.x - e.x, f.y - (e.y - (e.chefe ? 10 : 5))) < 6 + e.r && !(e.tij > S.t)) { e.tij = S.t + 22; fere(e, 4, 'terra', Math.cos(f.a) * 3, Math.sin(f.a) * 3); } for (const t of S.tiros) if (!t.meu && dist(t, f) < 9) { t.t = 0; faisca(t.x, t.y, '#f68b36', 4); } }
    else if (f.t % 34 === 0) { const e = S.bichos.filter(e => !e.some && !(e.nasce > 0) && dist(e, f) < 130).sort((a, b) => dist(a, f) + 200 * !sente(a, 'planta') - dist(b, f) - 200 * !sente(b, 'planta'))[0]; if (e) { const a = Math.atan2(e.y - 5 - (f.y - 8), e.x - f.x); atira({x:f.x, y:f.y - 8, vx:Math.cos(a) * 2.8, vy:Math.sin(a) * 2.8, k:'semente', r:3, dano:3, tipo:'planta', cor:'#8fdc62'}); Som.fx('magia'); } } }
  S.amigos = S.amigos.filter(f => f.t > 0);
}

// ---------- desenhar a sala ----------
const PORTAS = [['n', 136, 8], ['s', 136, 168], ['o', 8, 88], ['l', 264, 88]];
const TOCHAS = [[64, 9], [208, 9]];
function desenhaSala(s, b) {
  const c = novaTela(L, CY * T), x = c.getContext('2d'), d = ANDARES[R.andar]; let q = s.semente; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
  const ret = (cor, a, e, w, h) => { x.fillStyle = cor; x.fillRect(a, e, w, h); };
  const portas = [];
  for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) {
    const X = i * T, Y = j * T, k = b[j][i], z = r(), z2 = r(), z3 = r();
    // piso de lajes
    ret(d.chao[z < .16 ? 1 : 0], X, Y, T, T); ret(d.chao[2], X, Y, T, 1); ret(d.chao[2], X, Y, 1, T); ret(d.parede[0], X + 15, Y, 1, T); ret(d.parede[0], X, Y + 15, T, 1);
    if (z2 < .1) { const a = X + 4 + z3 * 6 | 0; ret(d.parede[0], a, Y + 4, 1, 3); ret(d.parede[0], a + 1, Y + 7, 2, 1); ret(d.parede[0], a + 3, Y + 8, 1, 3); } else if (z2 < .16) { ret(d.chao[2], X + 4, Y + 9, 3, 2); ret(d.parede[0], X + 4, Y + 11, 3, 1); ret(d.chao[2], X + 10, Y + 5, 2, 1); }
    if (d.mato && z2 > d.mato) { ret('#2f7a4a', X + 5, Y + 8, 1, 4); ret('#6cc04c', X + 7, Y + 6, 1, 6); ret('#2f7a4a', X + 9, Y + 9, 1, 3); }
    if (k === '~') {
      ret(d.poco[0], X, Y, T, T); if (b[j - 1]?.[i] !== '~') { ret(d.parede[1], X, Y, T, 5); ret(d.parede[2], X, Y, T, 1); }
      if (!d.fundo) { ret(d.poco[1], X + 2 + z * 6 | 0, Y + 8, 5, 1); ret(d.poco[1], X + 6 + z2 * 5 | 0, Y + 12, 4, 1); } else if (z < .3) ret(d.poco[1], X + 5, Y + 9, 3, 2);
      if (b[j][i - 1] !== '~') ret(d.parede[2], X, Y, 1, T); if (b[j][i + 1] !== '~') ret(d.parede[2], X + 15, Y, 1, T); if (b[j + 1]?.[i] !== '~') ret(d.parede[2], X, Y + 15, T, 1);
    } else if (k === '#') {
      const topo = j === 0;
      ret(d.parede[topo ? 0 : 1], X, Y, T, T); ret(d.parede[1], X, Y + 7, T, 1); ret(d.parede[1], X, Y + 15, T, 1); ret(d.parede[1], X + 4, Y, 1, 7); ret(d.parede[1], X + 12, Y + 8, 1, 7);
      if (!topo) { ret(d.parede[0], X + 1, Y + 1, 14, 6); ret(d.parede[0], X + 1, Y + 9, 14, 6); ret(d.parede[1], X + 7, Y, 1, 8); ret(d.parede[1], X + 11, Y + 8, 1, 8); }
      if (topo) { ret(d.parede[3], X, Y, T, 1); ret(d.parede[2], X, Y + 1, T, 1); if (z < .3) ret(d.parede[2], X + 6, Y + 3, 5, 1); if (z2 < .3) ret(d.parede[2], X + 2, Y + 10, 6, 1); }
      if (i === 0) ret(d.parede[2], X + 14, Y, 2, T); if (i === CX - 1) ret(d.parede[2], X, Y, 2, T); if (j === CY - 1) ret(d.parede[2], X, Y, T, 2);
    } else if (k === 'o') {
      ret(d.parede[1], X, Y + 13, T, 3); ret(d.parede[1], X + 1, Y + 1, 14, 13); ret(d.parede[0], X + 1, Y + 7, 14, 6); ret(d.parede[2], X + 2, Y + 1, 12, 6); ret(d.parede[3], X + 3, Y + 1, 9, 1); ret(d.parede[3], X + 2, Y + 2, 1, 3); ret(d.parede[2], X + 4, Y + 9, 4, 1); ret(d.parede[1], X + 9, Y + 4, 3, 1);
    } else if (k === 'P') { ret(d.parede[1], X + 2, Y + 14, 13, 2); x.drawImage(D.pote, X, Y); }
    else if (k === 'B') { ret(d.parede[1], X - 1, Y + 14, 18, 2); x.drawImage(s.usado ? D.bau_aberto : D.bau, X, Y); }
    else if (k === 'F') { ret(d.parede[1], X - 1, Y + 14, 18, 2); x.drawImage(D.fonte, X, Y); }
    else if (k === '^') { ret(d.parede[1], X + 2, Y + 2, 12, 12); }
    else if (k === 'D') portas.push(() => {
      const v = salaEm(s.x + (i === 0 ? -1 : i === CX - 1 ? 1 : 0), s.y + (j === 0 ? -1 : j === CY - 1 ? 1 : 0)), cor = v?.tipo === 'chefe' ? '#e0403f' : v?.tipo === 'bau' ? '#ffd964' : v?.tipo === 'fonte' ? '#86e6f2' : d.parede[3];
      if (j === 0 || j === CY - 1) { ret('#1b1226', X - 4, Y, 24, T); ret(cor, X - 3, Y, 3, T); ret(cor, X + T, Y, 3, T); } else { ret('#1b1226', X, Y - 4, T, 24); ret(cor, X, Y - 3, T, 3); ret(cor, X, Y + T, T, 3); } if (s.limpa) { ret(d.chao[0], X, Y, T, T); ret(d.chao[2], X + 3, Y + 3, 10, 10); }
      if (!s.limpa) { ret('#1b1226', X, Y, T, T); for (let n = 1; n < 16; n += 4) j === 0 || j === CY - 1 ? ret('#8d8299', X + n, Y, 2, T) : ret('#8d8299', X, Y + n, T, 2); j === 0 || j === CY - 1 ? ret('#54496b', X, Y + 7, T, 2) : ret('#54496b', X + 7, Y, 2, T); }
    });
  }
  portas.forEach(f => f());
  // sombra que a parede de cima joga no chão
  x.globalAlpha = .3; for (let i = 1; i < CX - 1; i++) if (b[1][i] !== '~') ret('#1b1226', i * T, T, T, 4); ret('#1b1226', T, T, 3, 9 * T); x.globalAlpha = 1;
  for (const [a, e] of TOCHAS) { ret('#53301f', a - 1, e, 3, 6); ret('#8a5534', a - 2, e - 1, 5, 2); }
  if (s.escada) { if (R.fase < FASES_N - 1) { ret('#1b1226', 126, 82, 20, 16); ['#96809a', '#775f7c', '#54496b', '#3a2f4a'].forEach((k, n) => ret(k, 128 + n * 4, 84 + n * 2, 16 - n * 4, 3 + n)); } else { ret(d.parede[1], 126, 98, 20, 2); x.drawImage(D.bau, 128, 84); } }
  if (s.bau) { const X = Math.round(s.bau.x) - 8, Y = Math.round(s.bau.y) - 12; ret(d.parede[1], X - 1, Y + 14, 18, 2); x.drawImage(s.bau.usado ? D.bau_aberto : D.bau, X, Y); }
  return c;
}

// luz: três anéis em degraus, para parecer jogo antigo
const luzes = {};
function molde(r) { return luzes[r] ??= (() => { const c = novaTela(r * 2, r * 2), x = c.getContext('2d'); for (const [f, a] of [[1, .3], [.78, .45], [.55, 1]]) { x.globalAlpha = a; x.beginPath(); x.arc(r, r, r * f, 0, 6.3); x.fill(); } return c; })(); }
const sombra = novaTela(L, CY * T), sx = sombra.getContext('2d');
function escurece(cor, pontos, forca) {
  sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, L, 176); sx.globalAlpha = forca; sx.fillStyle = cor; sx.fillRect(0, 0, L, 176); sx.globalAlpha = 1; sx.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of pontos) sx.drawImage(molde(r), Math.round(x - r), Math.round(y - r)); g.drawImage(sombra, 0, 0);
}
function chama(x, y, q, m = 1) { const f = Math.floor(q / 7) % 3; g.fillStyle = '#e0403f'; g.fillRect(x - 2 * m, y - 4 * m, 5 * m, 4 * m); g.fillStyle = '#f68b36'; g.fillRect(x - m, y - (6 + f % 2) * m, 3 * m, (5 + f % 2) * m); g.fillStyle = '#ffd964'; g.fillRect(x + (f - 1) * (m > 1 ? 1 : 0), y - 3 * m, m, 3 * m); }
function escreve(s, x, y, cor = '#f6eedb', al = 'left', borda = '#1b1226') {
  g.font = '8px Silkscreen, monospace'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (al === 'center') x -= g.measureText(s).width / 2; x = Math.round(x); y = Math.round(y);
  if (borda) { g.fillStyle = borda; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(s, x + a, y + b); } g.fillStyle = cor; g.fillText(s, x, y);
}
function circulo(x, y, r, cor, cheio) { g.fillStyle = cor; x = Math.round(x); y = Math.round(y); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); if (cheio) g.fillRect(x - w, y + j, w * 2, 1); else { const w2 = Math.abs(j) < r - 1 ? Math.round(Math.sqrt((r - 1.5) ** 2 - Math.min((r - 1.5) ** 2, j * j))) : 0; g.fillRect(x - w, y + j, w - w2, 1); g.fillRect(x + w2, y + j, w - w2, 1); } } }
function linha(x, y, x2, y2, cor, w) { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / 2)); g.fillStyle = cor; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x + (x2 - x) * i / n - w / 2), Math.round(y + (y2 - y) * i / n - w / 2), w, w); }

function desenhaHeroi() {
  const h = R.h; if (h.inv > 0 && h.inv % 8 < 4 && modo === 'jogo') return;
  const p = Math.floor(h.anda / 7) % 2, x = Math.round(h.x) - 8, y = Math.round(h.y) - 13 - (h.anda && p ? 1 : 0);
  g.fillStyle = 'rgba(20,10,30,.45)'; g.fillRect(x + 3, Math.round(h.y) + 1, 10, 2);
  const im = {s:D.heroi_frente, n:D.heroi_costas, l:D.heroi_lado, o:D.heroi_esq}[h.dir];
  if (h.dir === 'n') desenhaEspada(h); g.drawImage(im, x, y);
  if (h.anda && (h.dir === 's' || h.dir === 'n')) { g.fillStyle = '#1b1226'; g.fillRect(x + (p ? 5 : 8), y + 15, 3, 1); }
  if (h.dir !== 'n') desenhaEspada(h);
  if (h.bolha > 0) { circulo(h.x, h.y - 5, 14 + (quadro >> 4) % 2, '#5fc3f2'); g.fillStyle = '#f6eedb'; g.fillRect(x + 1, y + 1, 2, 2); }
  if (h.escudo > 0) circulo(h.x, h.y - 5, 12, h.escudo > 1 ? '#c17a5d' : '#8a5534'); if (h.anjo > 0 && (h.anjo > 60 || h.anjo % 10 < 5)) { circulo(h.x, h.y - 5, 13, '#fff6c9'); g.fillStyle = '#ffd964'; g.fillRect(x + 4, y - 4, 8, 1); g.fillRect(x + 3, y - 3, 1, 1); g.fillRect(x + 12, y - 3, 1, 1); g.fillRect(x + 4, y - 2, 8, 1); }
}
function desenhaEspada(h) {
  if (h.corte > 6) { const f = 1 - (h.corte - 6) / 12, a = h.angCorte - 1.3 + f * 2.6, x = h.x, y = h.y - 4; for (let i = 0; i < 6; i++) { const b = a - i * .2; if (b < h.angCorte - 1.3) break; g.fillStyle = i < 2 ? '#f6eedb' : '#86e6f2'; const r = 18; g.fillRect(Math.round(x + Math.cos(b) * r) - 1, Math.round(y + Math.sin(b) * r) - 1, i < 3 ? 3 : 2, i < 3 ? 3 : 2); }
    linha(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a) * 18, y + Math.sin(a) * 18, '#1b1226', 4); linha(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a) * 18, y + Math.sin(a) * 18, '#f6eedb', 2); linha(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a) * 8, y + Math.sin(a) * 8, '#ffd964', 3); }
  if (h.corteLuz > 0) { const f = 1 - h.corteLuz / 14, a = h.angCorte - 1.4 + f * 2.8; for (let i = 0; i < 12; i++) { const b = a - i * .11; if (b < h.angCorte - 1.4) break; linha(h.x + Math.cos(b) * 12, h.y - 4 + Math.sin(b) * 12, h.x + Math.cos(b) * (48 - i), h.y - 4 + Math.sin(b) * (48 - i), i < 2 ? '#ffffff' : i < 6 ? '#ffd964' : '#ad63d1', i < 3 ? 3 : 1); } }
}
function desenhaBicho(e) {
  if (e.nasce > 0) { const r = Math.ceil(e.nasce / 3); circulo(e.x, e.y - 4, r + 2, COR[e.tipo]); return; }
  if (e.some) return;
  const n = e.chefe ? e.id : 'm_' + e.id + (doisQuadros.has(e.desenho) ? (Math.floor(e.t / 7) % 2 ? '_a' : '_b') : ''), im = e.flash > 2 ? claro(n) : D[n], w = im.width, alto = Math.round(e.alto || 0), ach = e.achata || (!e.voa && !e.chefe && !e.dorme && Math.floor(e.t / 12) % 2 ? 1 : e.chefe && Math.floor(S.t / 20) % 2 ? 1 : 0);
  g.fillStyle = 'rgba(20,10,30,.45)'; const sw = Math.max(6, w * .7 - alto / 2); g.fillRect(Math.round(e.x - sw / 2), Math.round(e.y) + (e.chefe ? 4 : 1), sw, e.chefe ? 4 : 2);
  let x = Math.round(e.x) - w / 2; if (e.carrega && quadro % 4 < 2) x++; const y = Math.round(e.y) + (e.chefe ? 6 : 3) - w - alto;
  if (e.desenho === 'fantasma') g.globalAlpha = .8; g.drawImage(im, x, y + ach, w, w - ach); g.globalAlpha = 1;
  if (e.id === 'olho') { const a = paraHeroi(e); g.fillStyle = '#1b1226'; g.fillRect(x + 7 + Math.round(Math.cos(a) * 2), y + 6 + Math.round(Math.sin(a) * 2), 2, 3); }
  if (e.carrega && quadro % 8 < 5) { g.fillStyle = '#e0403f'; g.fillRect(Math.round(e.x) - 1, y - 8, 2, 4); g.fillRect(Math.round(e.x) - 1, y - 3, 2, 2); }
  if (e.tonto > 0) for (let i = 0; i < 3; i++) { const a = quadro / 9 + i * 2.1; g.fillStyle = '#ffd964'; g.fillRect(Math.round(e.x + Math.cos(a) * w * .4), Math.round(y - 1 + Math.sin(a) * 2), 2, 2); }
  if (!e.chefe && e.hp < e.max) { g.fillStyle = '#1b1226'; g.fillRect(Math.round(e.x) - 7, y - 4, 14, 3); g.fillStyle = '#e0403f'; g.fillRect(Math.round(e.x) - 6, y - 3, Math.ceil(12 * e.hp / e.max), 1); }
}
function desenhaTiro(t) {
  const x = Math.round(t.x), y = Math.round(t.y);
  if (t.ic) { g.drawImage(ICONE[t.ic], x - 8, y - 8 + (t.gira ? Math.floor(t.t / 5) % 2 : 0)); if (t.fogo && t.t % 3 === 0) S.part.push({x, y, vx:0, vy:-.3, t:10, cor:'#f68b36', r:2}); return; }
  if (t.k === 'osso') { g.save(); g.translate(x, y); g.rotate(Math.floor(t.t / 5) * 1.571); g.drawImage(D.osso, -4, -4); g.restore(); return; }
  if (t.k === 'vento' || t.k === 'onda') { const cor = t.k === 'onda' ? ['#3f86e0', '#86e6f2', '#f6eedb'] : ['#cbbfb4', '#dff5f7', '#ffffff']; const nx = -Math.sin(t.a), ny = Math.cos(t.a), w = t.k === 'onda' ? 5 : 4; for (let i = -w; i <= w; i++) { const b = -Math.abs(i) * .5 * (t.k === 'onda' ? 0 : 1); for (let k = 0; k < 3; k++) { g.fillStyle = cor[k]; g.fillRect(Math.round(x + nx * i + Math.cos(t.a) * (b + k * 2 - 3)), Math.round(y + ny * i + Math.sin(t.a) * (b + k * 2 - 3)), 2, 2); } } return; }
  if (t.k === 'lasca') { linha(x - t.vx * 2.4, y - t.vy * 2.4, x + t.vx, y + t.vy, '#1b1226', 5); linha(x - t.vx * 2, y - t.vy * 2, x + t.vx, y + t.vy, t.cor, 3); g.fillStyle = '#fff'; g.fillRect(x, y, 2, 2); return; }
  if (t.k === 'lamina') { const a = t.t * .5; for (let i = 0; i < 4; i++) { const b = a + i * 1.571; linha(x, y, x + Math.cos(b) * 9, y + Math.sin(b) * 9, i % 2 ? '#cbbfb4' : '#f6eedb', 3); } circulo(x, y, 3, '#54496b', 1); return; }
  if (t.k === 'po') { circulo(x, y, 3 + Math.floor((30 - t.t) / 7), t.t % 4 < 2 ? '#cbbfb4' : '#8d8299', 1); return; }
  const r = t.k === 'orbe' ? 5 + (t.t >> 2) % 2 : t.k === 'gota' ? 4 : t.r; circulo(x, y, r + 1, '#1b1226', 1); circulo(x, y, r, t.cor ?? COR[t.tipo], 1); circulo(x - 1, y - 1, Math.max(1, r - 2), t.meu ? '#ffffff' : '#ffd9c9', 1);
}
function desenhaZona(z) {
  if (z.atraso > 0) return; const x = Math.round(z.x), y = Math.round(z.y);
  if (z.k === 'mira') {
    if (z.aviso > 0) { circulo(x, y, z.r, quadro % 8 < 4 ? '#e0403f' : '#ffd964'); circulo(x, y, Math.max(2, Math.round(z.r * (1 - z.aviso / z.espera0))), '#8f2140'); if (z.queda) g.drawImage(ICONE.pedra, x - 8, y - 12 - z.aviso * 3); }
    else if (z.raiz) for (let i = 0; i < 3; i++) { const X = x + (i - 1) * Math.round(z.r * .6), alt = Math.min(13, (z.q ?? 0) * 3, z.t * 2) - (i === 1 ? 0 : 3); for (let k = 0; k < alt; k++) { g.fillStyle = k > alt - 3 ? '#f6eedb' : (k >> 1) % 2 ? '#6cc04c' : '#8a5534'; const w = Math.max(2, 5 - (k >> 2)); g.fillRect(X - (w >> 1), y + 5 - k, w, 1); } }
    else if (z.raio) { let X = x, Y = y; for (let k = 0; k < 8; k++) { const A = x + int(-6, 6), B = Y - 18; linha(X, Y, A, B, '#ffe45c', 4); linha(X, Y, A, B, '#ffffff', 2); X = A; Y = B; } circulo(x, y, z.r, z.t % 4 < 2 ? '#ffe45c' : '#ffffff'); }
    else if (z.cor) { circulo(x, y, z.r, z.cor, 1); circulo(x, y, z.r - 4, '#86e6f2', 1); circulo(x, y, Math.max(1, z.r - 9), '#f6eedb', 1); } else if (z.queda) { g.drawImage(ICONE.pedra, x - 8, y - 12); circulo(x, y, z.r + 2 - Math.floor(z.t / 4), '#cbbfb4'); }
    else for (let i = 0; i < 6; i++) chama(Math.round(x + Math.cos(i * 1.05 + 1) * z.r * .6 * (i ? 1 : 0)), Math.round(y + 5 + Math.sin(i * 1.05 + 1) * z.r * .5 * (i ? 1 : 0)), quadro + i * 5, 2);
  } else if (z.k === 'lava' || z.k === 'lama') { const some = z.t < 30 ? Math.floor((30 - z.t) / 3) : 0, r = Math.max(1, Math.min(z.r, 3 + (z.q ?? 0)) - some), c = z.k === 'lava' ? ['#8f2140', '#e0403f', '#ffb545'] : ['#3d2318', '#6b432a', '#8a5a38']; circulo(x, y, r, c[0], 1); circulo(x, y, Math.max(1, r - 2), c[1], 1); for (let i = 0; i < 4; i++) { const a = i * 2.4 + Math.floor(quadro / 24) * .7; g.fillStyle = c[2]; g.fillRect(Math.round(x + Math.cos(a) * r * .5), Math.round(y + Math.sin(a) * r * .5), 3, 2); } }
  else if (z.aviso > 0) circulo(x, y, z.r, quadro % 8 < 4 ? '#e0403f' : '#ffd964');
  else if (z.k === 'esporo') { g.globalAlpha = Math.min(.75, z.t / 30); for (let i = 0; i < 8; i++) { const a = i * .785 + quadro / 60, r = i % 2 ? 13 : 6; circulo(x + Math.cos(a) * r, y - 2 + Math.sin(a) * r * .8, 5 + (i + (quadro >> 3)) % 3, i % 2 ? '#8fdc62' : '#ad63d1', 1); } g.globalAlpha = 1; }
  else if (z.k === 'nuvem') { g.globalAlpha = Math.min(.8, z.t / 30); for (let i = 0; i < 7; i++) { const a = i * .9 + quadro / 40; circulo(x + Math.cos(a) * 11, y - 4 + Math.sin(a) * 8, 7 + (i + (quadro >> 3)) % 3, i % 2 ? '#f6eedb' : '#cbbfb4', 1); } g.globalAlpha = 1; }
  else if (z.k === 'tornado') for (let i = 0; i < 9; i++) { const w = 4 + i * 2, o = Math.round(Math.sin(quadro / 4 + i) * 3); g.fillStyle = i % 2 ? '#cbbfb4' : '#dff5f7'; g.fillRect(x - w + o, y - i * 3, w * 2, 2); g.fillStyle = '#8d8299'; g.fillRect(x - w + o, y - i * 3 + 2, w * 2, 1); }
  else if (z.k === 'gota') { const c = z.t - 4; if (c > 0) { g.fillStyle = '#5fc3f2'; g.fillRect(x - 1, y - c * 8 - 6, 3, 9); g.fillStyle = '#fff'; g.fillRect(x, y - c * 8 - 2, 1, 4); } else circulo(x, y, 9 + c, '#86e6f2'); }
}
function desenhaRaio(r) {
  if (r.k === 'raio') { for (let i = 1; i < r.pts.length; i++) { const p = r.pts[i - 1], q = r.pts[i]; let x = p.x, y = p.y; const n = Math.max(2, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 10)); for (let k = 1; k <= n; k++) { const f = k / n, a = k < n ? rnd(-5, 5) : 0, X = p.x + (q.x - p.x) * f + a, Y = p.y + (q.y - p.y) * f + (k < n ? rnd(-5, 5) : 0); linha(x, y, X, Y, r.t % 4 < 2 ? '#ffe45c' : '#86e6f2', 3); linha(x, y, X, Y, '#ffffff', 1); x = X; y = Y; } } }
  else if (r.k === 'feixe') { const w = r.t > 12 ? 7 : Math.ceil(r.t / 2); linha(r.x, r.y, r.x2, r.y2, '#ffd964', w + 4); linha(r.x, r.y, r.x2, r.y2, '#ffffff', w); }
  else { const f = 1 - r.t / 16; circulo(r.x, r.y, Math.max(2, Math.round(r.r * Math.sqrt(f))), r.t > 11 ? '#ffffff' : r.cor, r.t > 8); if (r.t <= 12) circulo(r.x, r.y, Math.max(2, Math.round(r.r * Math.sqrt(f) * .8)), '#ffd964'); }
}
function desenhaItem(it) {
  const y = Math.round(it.y - 11 + Math.sin(quadro / 14 + it.x) * 2), x = Math.round(it.x);
  g.fillStyle = 'rgba(20,10,30,.4)'; g.fillRect(x - 4, Math.round(it.y) + 2, 8, 2);
  if (it.t === 'meio') { g.drawImage(D.coracao, 0, 0, 16, 16, x - 5, y, 10, 10); return; }
  if (it.t === 'moeda') { const w = [8, 6, 2, 6][calmo ? 0 : Math.floor(quadro / 9) % 4]; if (it.v > 1) g.drawImage(D.moeda, x - 7, y + 4); g.drawImage(D.moeda, x - w / 2, y + 2, w, 8); return; }
  g.drawImage(it.t === 'coracao' ? D.coracao : ICONE[it.t], x - 8, y - 4); if (quadro % 40 < 6) { g.fillStyle = '#fff'; g.fillRect(x + 4, y - 3, 1, 3); g.fillRect(x + 3, y - 2, 3, 1); }
}

function desenha() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1b1226'; g.fillRect(0, 0, L, A);
  if (modo === 'titulo') { desenhaCapa(); return; }
  if (!S) return;
  const d = ANDARES[R.andar], h = R.h;
  g.save(); g.beginPath(); g.rect(0, HUD, L, 176); g.clip(); g.translate(0, HUD);
  if (treme > 0 && modo === 'jogo') g.translate(int(-1, 1) * Math.min(2, treme / 3), int(-1, 1) * Math.min(2, treme / 3));
  let ox = 0, oy = 0;
  if (passagem && !passagem.preto) { const f = 1 - passagem.t / 22; ox = Math.round(passagem.dx * L * f); oy = Math.round(passagem.dy * 176 * f); g.drawImage(passagem.velho, ox - passagem.dx * L, oy - passagem.dy * 176); }
  g.translate(ox, oy); g.drawImage(S.fundo, 0, 0);
  // espinhos animados
  const c = S.t % 170; for (let j = 1; j < CY - 1; j++) for (let i = 1; i < CX - 1; i++) if (S.b[j][i] === '^') for (const [a, b] of [[4, 6], [10, 6], [4, 12], [10, 12]]) { const alt = c > 130 ? 5 : c > 100 ? 2 : 0; g.fillStyle = '#1b1226'; g.fillRect(i * T + a - 1, j * T + b - 1, 3, 2); if (alt) { g.fillStyle = '#cbbfb4'; g.fillRect(i * T + a - 1, j * T + b - alt + 1, 2, alt); g.fillStyle = '#f6eedb'; g.fillRect(i * T + a - 1, j * T + b - alt, 1, alt); } }
  for (const [a, b] of TOCHAS) chama(a, b, quadro + a);
  if (S.s.tipo === 'fonte' && !S.s.usado && quadro % 9 === 0) S.part.push({x:136 + rnd(-4, 4), y:68, vx:rnd(-.4, .4), vy:-1, t:22, cor:'#86e6f2', r:1});
  S.zonas.filter(z => z.k === 'lava' || z.k === 'lama').forEach(desenhaZona);
  S.zonas.filter(z => z.k === 'mira').forEach(desenhaZona);
  S.s.itens.forEach(desenhaItem);
  const fila = [...S.bichos.map(e => [e.y, () => desenhaBicho(e)]), [h.y, desenhaHeroi], ...S.amigos.map(f => [f.y, () => { if (f.t < 60 && f.t % 8 < 4) return; g.drawImage(ICONE[f.k], Math.round(f.x) - 8, Math.round(f.y) - (f.k === 'planta' ? 13 : 8)); }])];
  fila.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
  S.tiros.forEach(desenhaTiro); S.zonas.filter(z => !['lava', 'lama', 'mira'].includes(z.k)).forEach(desenhaZona); S.raios.forEach(desenhaRaio);
  for (const p of S.part) { g.fillStyle = p.cor; g.fillRect(Math.round(p.x), Math.round(p.y), p.r, p.r); }
  const pisca = calmo ? 0 : (quadro >> 3) % 2;
  escurece(d.luz, [[h.x, h.y - 5, 74 + pisca], ...TOCHAS.map(([a, b]) => [a, b + 4, 44 + pisca * 2]), ...S.tiros.slice(0, 40).map(t => [t.x, t.y, 15]), ...S.zonas.filter(z => !(z.atraso > 0)).map(z => [z.x, z.y, z.r + 8]), ...S.raios.filter(r => r.k === 'boom').map(r => [r.x, r.y, r.r + 20]), ...S.s.itens.map(i => [i.x, i.y - 5, 18]), ...S.bichos.map(e => [e.x, e.y - 5 - (e.alto || 0), 17]), ...PORTAS.filter(p => S.s.portas[p[0]]).map(p => [p[1], p[2], 26]), ...(S.chefe && !S.chefe.morto ? [[S.chefe.x, S.chefe.y - 8, 50]] : [])], S.s.tipo === 'chefe' ? .32 : .42);
  S.textos.forEach(p => escreve(p.s, p.x, p.y, p.cor, 'center'));
  g.restore();
  if (clarao > 0) { g.globalAlpha = clarao / 20; g.fillStyle = '#fff'; g.fillRect(0, HUD, L, 176); g.globalAlpha = 1; }
  if (passagem?.preto) { g.globalAlpha = 1 - passagem.t / 22; g.fillStyle = '#1b1226'; g.fillRect(0, HUD, L, 176); g.globalAlpha = 1; }
  if (S.chefe && !S.chefe.morto) { const e = S.chefe; g.fillStyle = '#1b1226'; g.fillRect(20, 192, 232, 16); g.fillStyle = '#8f2140'; g.fillRect(22, 202, 228, 4); g.fillStyle = '#e0403f'; g.fillRect(22, 202, Math.ceil(228 * Math.max(0, e.hp) / e.max), 4); g.fillStyle = '#ff9b8c'; g.fillRect(22, 202, Math.ceil(228 * Math.max(0, e.hp) / e.max), 1); escreve(e.nome, 136, 200, '#f6eedb', 'center'); }
  if (S.horda && !S.horda.fim) desenhaHorda(S.horda);
  desenhaPainel(); if (aviso) desenhaAviso();
}
function desenhaHorda(H) { // relógio com barra ou contador, um de cada vez
  g.fillStyle = '#1b1226'; g.fillRect(20, 192, 232, 16);
  if (!H.comecou && R.fase === 0 && H.espera === 180) { escreve('Pegue as duas essências', 136, 203, '#c5b6cf', 'center'); return; }
  if (H.modo === 'tempo') { const seg = Math.ceil(H.resta / 60), fim = seg <= 10 && H.comecou; escreve('Sobreviva ' + Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'), 136, 200, fim && quadro % 30 < 15 ? '#ffd964' : '#f6eedb', 'center'); g.fillStyle = '#2a4a9c'; g.fillRect(22, 202, 228, 4); g.fillStyle = '#86e6f2'; g.fillRect(22, 202, Math.ceil(228 * H.resta / H.total), 4); }
  else escreve('Derrotados ' + Math.min(H.mortos, H.total) + ' de ' + H.total, 136, 203, '#ffd964', 'center');
}
function desenhaAviso() {
  const y = 50, ent = Math.min(1, (140 - aviso.q) / 8, aviso.q / 8), alt = Math.round(30 * ent); g.fillStyle = '#1b1226'; g.fillRect(0, y + 15 - alt / 2, L, alt); g.fillStyle = '#ffd964'; g.fillRect(0, y + 15 - alt / 2, L, 1); g.fillRect(0, y + 14 + alt / 2, L, 1);
  if (ent < 1) return; const ic = aviso.icone && ICONE[aviso.icone]; if (ic) g.drawImage(ic, 14, y + 7); escreve(aviso.t, 136, y + 12, '#ffd964', 'center'); escreve(aviso.sub, 136, y + 23, '#f6eedb', 'center');
}
function desenhaPainel() {
  const h = R.h; g.fillStyle = '#2a1c3a'; g.fillRect(0, 0, L, HUD); g.fillStyle = '#54496b'; g.fillRect(0, HUD - 2, L, 1); g.fillStyle = '#1b1226'; g.fillRect(0, HUD - 1, L, 1);
  for (let i = 0; i < h.max / 2; i++) { const x = 4 + i * 10, v = h.vida - i * 2; g.drawImage(D.vazio, 0, 0, 16, 16, x, 2, 11, 11); if (v >= 2) g.drawImage(D.coracao, 0, 0, 16, 16, x, 2, 11, 11); else if (v === 1) g.drawImage(D.coracao, 0, 0, 8, 16, x, 2, 5.5, 11); }
  const w = h.manaMax > 100 ? 88 : 68; g.fillStyle = '#1b1226'; g.fillRect(4, 17, w + 2, 9); g.fillStyle = '#2a4a9c'; g.fillRect(5, 18, w, 7); g.fillStyle = '#3f86e0'; g.fillRect(5, 18, Math.round(w * h.mana / h.manaMax), 7); g.fillStyle = '#86e6f2'; g.fillRect(5, 18, Math.round(w * h.mana / h.manaMax), 2);
  const id = h.poderes[h.uso]; g.fillStyle = '#1b1226'; g.fillRect(98, 5, 22, 22); g.fillStyle = id ? '#ffd964' : '#54496b'; g.fillRect(98, 5, 22, 1); g.fillRect(98, 26, 22, 1); g.fillRect(98, 5, 1, 22); g.fillRect(119, 5, 1, 22);
  if (id) { if (h.mana < PODERES[id].custo) g.globalAlpha = .35; g.drawImage(ICONE[id], 101, 8); g.globalAlpha = 1; if (h.espera > 0) { g.fillStyle = 'rgba(27,18,38,.7)'; g.fillRect(99, 6, 20, Math.round(20 * Math.min(1, h.espera / PODERES[id].espera))); } }
  BASES.forEach((b, i) => { const x = 126 + i * 26; g.globalAlpha = h.ess[b] ? 1 : .35; g.drawImage(ICONE[b], x, 7); g.globalAlpha = 1; escreve(h.ess[b], x + 17, 22, h.ess[b] ? '#f6eedb' : '#8d8299'); });
  g.drawImage(D.moeda, 3, HUD + 4); escreve(h.moedas, 14, HUD + 11, '#ffd964');
  // mapa: nas hordas não há salas, então mostra a fase
  if (R.fases[R.fase].t === 'horda') { escreve((R.fase + 1) + '/' + FASES_N, 250, 18, '#c5b6cf', 'center'); return; }
  const xs = R.salas.map(s => s.x), ys = R.salas.map(s => s.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, at = R.salas[R.em];
  for (const s of R.salas) { const perto = s.vista || R.salas.some(v => v.vista && Math.abs(v.x - s.x) + Math.abs(v.y - s.y) === 1); if (!perto) continue; const X = Math.round(250 + (s.x - cx) * 6 - 2.5), Y = Math.round(15 + (s.y - cy) * 4 - 1.5); g.fillStyle = s === at ? '#f6eedb' : s.tipo === 'chefe' ? '#e0403f' : s.tipo === 'bau' ? '#ffd964' : s.tipo === 'fonte' ? '#86e6f2' : s.vista ? '#8d8299' : '#54496b'; g.fillRect(X, Y, 5, 3); }
}

// ---------- capa ----------
let capa;
function desenhaCapa() {
  if (!capa) { capa = novaTela(L, A); const x = capa.getContext('2d'), ret = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; let q = 77; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
    ret('#241732', 0, 0, L, A); for (let j = 0; j < 13; j++) for (let i = -1; i < 12; i++) { const X = i * 26 + (j % 2) * 13, Y = j * 13, z = r(); ret(z < .3 ? '#3c2c46' : z < .6 ? '#453350' : '#4d3a58', X + 1, Y + 1, 24, 11); ret('#5f4969', X + 1, Y + 1, 24, 1); if (z > .9) ret('#2f7a4a', X + 4, Y + 1, 9, 3), ret('#6cc04c', X + 5, Y + 1, 5, 1); }
    // arco
    x.fillStyle = '#96809a'; x.beginPath(); x.arc(136, 88, 66, Math.PI, 0); x.rect(70, 88, 132, 82); x.fill(); x.fillStyle = '#775f7c'; x.beginPath(); x.arc(136, 88, 61, Math.PI, 0); x.rect(75, 88, 122, 82); x.fill(); x.fillStyle = '#0f0818'; x.beginPath(); x.arc(136, 90, 52, Math.PI, 0); x.rect(84, 90, 104, 80); x.fill();
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; x.strokeStyle = '#3c2c46'; x.lineWidth = 1; x.beginPath(); x.moveTo(136 + Math.cos(a) * 53, 88 + Math.sin(a) * 53); x.lineTo(136 + Math.cos(a) * 66, 88 + Math.sin(a) * 66); x.stroke(); }
    for (let j = 0; j < 5; j++) { ret('#3c2c46', 70, 100 + j * 15, 13, 1); ret('#3c2c46', 189, 100 + j * 15, 13, 1); }
    // escadaria
    for (let j = 0; j < 5; j++) { ret(['#54496b', '#66546a', '#775f7c', '#86708a', '#96809a'][j], 76 - j * 9, 164 + j * 9, 120 + j * 18, 9); ret('#cbbfb4', 76 - j * 9, 164 + j * 9, 120 + j * 18, 1); ret('#3c2c46', 76 - j * 9, 171 + j * 9, 120 + j * 18, 2); }
    for (const [a, b] of [[46, 100], [226, 100]]) { ret('#53301f', a - 2, b, 6, 26); ret('#8a5534', a - 5, b - 3, 12, 5); ret('#1b1226', a - 5, b + 2, 12, 1); } }
  g.drawImage(capa, 0, 0);
  const q = calmo ? 40 : quadro, b = q % 260; // o rei observa do escuro
  g.save(); g.globalAlpha = .55; g.drawImage(silhueta2(), 104, 82 + Math.round(Math.sin(q / 40) * 2), 64, 64); g.globalAlpha = 1; if (b > 8) { const y = Math.round(Math.sin(q / 40) * 2); g.fillStyle = '#f68b36'; g.fillRect(116, 102 + y, 8, 4); g.fillRect(148, 102 + y, 8, 4); g.fillStyle = '#ffd964'; g.fillRect(120, 104 + y, 4, 2); g.fillRect(148, 104 + y, 4, 2); } g.restore();
  chama(46, 98, q, 3); chama(226, 98, q + 9, 3);
  g.fillStyle = 'rgba(20,10,30,.5)'; g.fillRect(122, 185, 28, 4); g.drawImage(D.heroi_costas, 120, 155, 32, 32);
  BASES.forEach((id, i) => { const a = q / 50 + i * 1.571, x = 136 + Math.cos(a) * 38, y = 160 + Math.sin(a) * 11; g.drawImage(ICONE[id], Math.round(x) - 8, Math.round(y) - 8); });
}
const silhueta2 = () => BRANCO.rei_escuro ??= silhueta(D.rei, '#4a2a55');

// ---------- telas em HTML ----------
const img = (id, t = 32) => `<img src="${ICONE_URL[id]}" width="${t}" height="${t}" alt="">`;
const toque = () => document.body.classList.contains('toque');
function mostra(id) { for (const p of ['p-titulo', 'p-fusao', 'p-pausa', 'p-fim', 'p-ajuda', 'p-livro', 'p-nivel', 'p-loja']) if ($(p)) $(p).hidden = p !== id; document.body.dataset.modo = modo; if (id) $(id).querySelector('[data-foco]:not([hidden])')?.focus({preventScroll:true}); else tela.focus({preventScroll:true}); }
function vaiTitulo() { modo = 'titulo'; const p = guarda.le('partida', null); $('continuar').hidden = !p?.h?.vida; $('recorde').textContent = recorde ? 'Recorde: ' + recorde + ' pontos' : ''; Som.musica('titulo'); mostra('p-titulo'); }
function continua() {
  const p = atualizaPartida(guarda.le('partida', null)), s = p?.salas[p.em]; if (!s) { guarda.tira('partida'); return vaiTitulo(); } R = p;
  if (R.loja) { S = null; abreLoja(); return; }
  const h = R.h, {x, y} = h, guardado = s.itens, porta = ['n', 's', 'o', 'l'].find(l => s.portas[{n:'s', s:'n', o:'l', l:'o'}[l]]) ?? null, naPorta = !s.limpa || s.tipo === 'luta' || s.tipo === 'cilada' || s.tipo === 'potes';
  modo = 'jogo'; entra(s, naPorta ? porta : null); s.itens = guardado;
  if (s.limpa) { if (x > 20 && x < L - 20 && y > 24 && y < 160 && !heroiBloq(x, y)) { h.x = x; h.y = y; } else if (!naPorta && ['bau', 'fonte', 'chefe'].includes(s.tipo)) { h.y = 130; garanteLugar(h); } }
  h.inv = 60; if (S.chefe) Som.musica('chefe'); else Som.musica(s.vencida ? ANDARES[R.andar].musica : musicaFase()); mostra(null);
}
// livro de monstros: abre da tela inicial, da pausa ou direto do jogo com a tecla B
const figuras = {};
function imagemDe(id) { const c = CHEFES[id] ? D[id] : D['m_' + id] ?? D['m_' + id + '_a']; return c ? figuras[id] ??= c.toDataURL() : ''; }
let livroVolta = null;
function abreLivro() {
  if (!$('p-livro') || !window.Livro || !$('p-livro').hidden) return;
  if (modo === 'jogo') { modo = 'pausa'; soltaTudo(); livroVolta = null; } else livroVolta = document.querySelector('.painel:not([hidden])')?.id ?? 'p-titulo';
  Som.fx('menu'); Livro.desenha(imagemDe); mostra('p-livro');
}
function fechaLivro() { Som.fx('menu'); if (livroVolta) mostra(livroVolta); else volta(); }
const noLivroAberto = () => $('p-livro') && !$('p-livro').hidden;
function pausa() { if (modo !== 'jogo') return; modo = 'pausa'; soltaTudo(); desenhaPausa(); mostra('p-pausa'); }
function volta() { if (modo !== 'pausa' && modo !== 'fusao') return; modo = 'jogo'; soltaTudo(); mostra(null); }
function desenhaPausa() { $('pausa-nivel').textContent = 'Dificuldade: ' + nivel().nome; const h = R.h; $('reliquias').innerHTML = h.reliquias.length ? h.reliquias.map(r => `<li>${img(r)}<span><b>${RELIQUIAS[r].nome}</b>${RELIQUIAS[r].desc}</span></li>`).join('') : '<li>Você ainda não achou relíquias. Elas saem dos baús, com sorte.</li>'; }
function acaba(venceu) {
  modo = 'fim'; soltaTudo(); guarda.tira('partida'); const seg = Math.floor(R.tempo / 60), pontos = Math.round((R.pontos + R.fusoes * 40 + (venceu ? Math.max(0, 2400 - seg) * 2 : 0)) * nivel().pontos), novo = pontos > recorde; if (novo) { recorde = pontos; guarda.poe('recorde', recorde); }
  if (venceu) Som.musica('vitoria'); else Som.fx('fim');
  $('fim-t').textContent = venceu ? 'O Rei caiu!' : 'A cripta venceu'; $('fim-s').textContent = venceu ? 'As essências voltaram para o mundo lá em cima.' : `Você chegou à fase ${R.fase + 1} de ${FASES_N} (${nomeFase()}). Tudo muda na próxima, mas o grimório e o livro continuam com você.`;
  $('fim-n').innerHTML = [['Pontos', pontos + (novo ? ' (recorde)' : '')], ['Tempo', Math.floor(seg / 60) + ' min ' + String(seg % 60).padStart(2, '0') + ' s'], ['Dificuldade', nivel().nome], ['Fase', `${R.fase + 1} de ${FASES_N}`], ['Monstros', R.mortes], ['Fusões', R.fusoes]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  setTimeout(() => { if (modo === 'fim') mostra('p-fim'); }, venceu ? 300 : 900);
}

// fusão
let sel = [];
function abreFusao() { if (modo !== 'jogo') return; modo = 'fusao'; soltaTudo(); sel = []; $('fus-msg').textContent = 'Escolha dois para fundir. O mesmo elemento pode ser usado duas vezes.'; desenhaFusao(); Som.fx('menu'); mostra('p-fusao'); }
const temPar = (a, b) => { const h = R.h, q = {}; for (const x of [a, b]) if (PODERES[x].base) q[x] = (q[x] || 0) + 1; return Object.entries(q).every(([k, n]) => h.ess[k] >= n); };
const alcance = () => Object.entries(RECEITAS).filter(([k, r]) => { const [a, b] = k.split('+'); const tem = x => PODERES[x].base ? R.h.ess[x] > 0 : R.h.poderes.includes(x); return !R.h.poderes.includes(r) && tem(a) && tem(b) && temPar(a, b); });
function desenhaFusao() {
  const h = R.h, foco = document.activeElement?.id, item = id => { const p = PODERES[id], n = p.base ? h.ess[id] : null, uso = h.poderes[h.uso] === id, marcado = sel.filter(s => s === id).length; return `<button id="i-${id}" data-item="${id}" aria-pressed="${!!marcado}" ${p.base && !n && !h.poderes.includes(id) ? 'disabled' : ''} class="${uso ? 'uso' : ''}">${img(id, 40)}<span>${p.nome}</span>${p.base ? `<b>${n}</b>` : ''}${uso ? '<i>em uso</i>' : ''}</button>`; };
  $('fus-lista').innerHTML = BASES.map(item).join('') + h.poderes.filter(p => !PODERES[p].base).map(item).join('');
  const [a, b] = sel, r = a && b ? RECEITAS[par(a, b)] : null, sabe = r && conhecidas.has(par(a, b));
  $('vaga-a').innerHTML = a ? img(a, 48) : ''; $('vaga-b').innerHTML = b ? img(b, 48) : ''; $('vaga-r').innerHTML = sabe ? img(r, 48) : '?'; $('vaga-r').classList.toggle('sabe', !!sabe);
  $('fundir').disabled = !(a && b); $('usar').disabled = !(a && !b && h.poderes.includes(a)); $('usar').textContent = a && !b ? 'Usar ' + PODERES[a].nome : 'Usar poder';
  const n = new Set(alcance().map(([, r]) => r)).size; $('fus-dica').textContent = n ? (n === 1 ? 'Há 1 poder novo' : `Há ${n} poderes novos`) + ' ao seu alcance agora.' : 'Junte mais essências para criar outro poder.';
  const porR = {}; for (const k in RECEITAS) (porR[RECEITAS[k]] ??= []).push(k); const achou = Object.keys(porR).filter(r => porR[r].some(k => conhecidas.has(k)));
  $('grim-n').textContent = `${achou.length} de ${Object.keys(porR).length}`;
  $('grimorio').innerHTML = Object.keys(porR).map(r => { const ks = porR[r].filter(k => conhecidas.has(k)); return ks.length ? `<li>${img(r)}<span><b>${PODERES[r].nome}</b><em>${ks.map(k => k.split('+').map(x => PODERES[x].nome).join(' + ')).join(' ou ')}</em>${PODERES[r].desc}</span></li>` : '<li class="nao"><u>?</u><span>Ainda não descoberto</span></li>'; }).join('');
  if (foco && $(foco) && !$(foco).disabled) $(foco).focus({preventScroll:true});
}
function escolhe(id) {
  const h = R.h; Som.fx('menu');
  if (sel.length === 2) sel = [];
  if (sel.length === 1 && sel[0] === id && !(PODERES[id].base && h.ess[id] >= 2)) sel = []; else sel.push(id);
  $('fus-msg').textContent = sel.length === 1 ? PODERES[id].desc : sel.length === 2 ? (temPar(...sel) ? 'Pronto para fundir.' : 'Falta essência para essa mistura.') : 'Escolha dois para fundir.';
  desenhaFusao();
}
function funde() {
  const h = R.h, [a, b] = sel; if (!a || !b) return; const k = par(a, b), r = RECEITAS[k];
  if (!temPar(a, b)) { Som.fx('erro'); $('fus-msg').textContent = 'Falta essência para essa mistura.'; return; }
  if (!r) { Som.fx('erro'); $('fus-msg').textContent = `${PODERES[a].nome} e ${PODERES[b].nome} não combinam. Nada foi gasto.`; sel = []; desenhaFusao(); return; }
  if (h.poderes.includes(r)) { Som.fx('erro'); $('fus-msg').textContent = `Você já tem ${PODERES[r].nome} nesta partida. Nada foi gasto.`; conhecidas.add(k); guarda.poe('receitas', [...conhecidas]); sel = []; desenhaFusao(); return; }
  for (const x of [a, b]) if (PODERES[x].base) h.ess[x]--;
  const nova = !conhecidas.has(k); conhecidas.add(k); guarda.poe('receitas', [...conhecidas]); R.fusoes++; R.pontos += nova ? 60 : 0; ganhaPoder(r, true); Som.fx('fusao'); sel = [];
  $('fus-msg').innerHTML = `<b>${PODERES[r].nome}!</b> ${PODERES[r].desc}`; desenhaFusao(); const v = $('vaga-r'); v.innerHTML = img(r, 48); v.classList.remove('brilha'); void v.offsetWidth; v.classList.add('brilha', 'sabe');
  salva();
}

// ---------- controles ----------
const MAPA = {ArrowUp:'cima', KeyW:'cima', ArrowDown:'baixo', KeyS:'baixo', ArrowLeft:'esq', KeyA:'esq', ArrowRight:'dir', KeyD:'dir', Space:'espada', KeyJ:'espada', KeyZ:'espada', KeyK:'magia', KeyX:'magia'};
function soltaTudo() { for (const k in tecla) tecla[k] = false; mouse.esq = mouse.dir = false; dedo.ativo = dedo.espada = dedo.magia = false; dedo.x = dedo.y = 0; $('bolinha').style.transform = ''; }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; Som.iniciar();
  if (noLivroAberto() && ['KeyB', 'Escape', 'KeyP'].includes(e.code)) { e.preventDefault(); if (!e.repeat) fechaLivro(); return; }
  if (e.code === 'KeyB' && !e.repeat && ['jogo', 'pausa', 'titulo'].includes(modo) && $('p-ajuda').hidden) { e.preventDefault(); abreLivro(); return; }
  if (modo === 'jogo') {
    if (MAPA[e.code]) { tecla[MAPA[e.code]] = true; e.preventDefault(); return; } if (e.repeat) return;
    if (e.code === 'KeyE') { e.preventDefault(); abreFusao(); } else if (e.code === 'KeyQ' || e.code === 'Tab') { e.preventDefault(); trocaPoder(e.shiftKey ? -1 : 1); } else if (e.code === 'KeyP' || e.code === 'Escape') pausa();
    else if (/^Digit[1-9]$/.test(e.code)) { const n = +e.code[5] - 1; if (R.h.poderes[n]) { R.h.uso = n; Som.fx('menu'); texto(R.h.x, R.h.y - 18, PODERES[R.h.poderes[n]].nome); } }
  } else if (modo === 'fusao' && (e.code === 'KeyE' || e.code === 'Escape') && !e.repeat) { e.preventDefault(); volta(); }
  else if (modo === 'pausa' && (e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) volta();
  if (/^Arrow/.test(e.code) && modo !== 'jogo' && e.target.type !== 'range') { const bs = [...document.querySelectorAll('.painel:not([hidden]) button:not([disabled]):not([hidden])')], i = bs.indexOf(document.activeElement); if (bs.length) { bs[(i + (/Down|Right/.test(e.code) ? 1 : -1) + bs.length) % bs.length].focus(); e.preventDefault(); } }
});
addEventListener('keyup', e => { if (MAPA[e.code]) tecla[MAPA[e.code]] = false; });
addEventListener('blur', () => { soltaTudo(); pausa(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); Som.suspender(); } else Som.iniciar(); });
function ponto(e) { const r = tela.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * L / r.width; mouse.y = (e.clientY - r.top) * A / r.height - HUD; }
tela.addEventListener('pointerdown', e => { Som.iniciar(); if (e.pointerType !== 'mouse') return; ponto(e); if (mouse.y < 0) { if (modo === 'jogo') { if (mouse.x > 96 && mouse.x < 122) trocaPoder(); else if (mouse.x > 122 && mouse.x < 230) abreFusao(); } return; } if (e.button === 0) mouse.esq = true; if (e.button === 2) mouse.dir = true; });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ponto(e); });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { if (e.button === 0) mouse.esq = false; if (e.button === 2) mouse.dir = false; } });
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('wheel', e => { if (modo === 'jogo') { e.preventDefault(); if (Math.abs(e.deltaY) > 3 && quadro - (mouse.roda ?? 0) > 8) { mouse.roda = quadro; trocaPoder(e.deltaY > 0 ? 1 : -1); } } }, {passive:false});
// toque
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { if (!toque()) { document.body.classList.add('toque'); ajusta(); } Som.iniciar(); } }, true);
{ const area = $('alavanca'); let id = null, x0 = 0, y0 = 0;
  const mexe = e => { let x = (e.clientX - x0) / 38, y = (e.clientY - y0) / 38; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } dedo.x = x; dedo.y = y; dedo.ativo = n > .2; $('bolinha').style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  area.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; area.setPointerCapture(id); const r = $('base').getBoundingClientRect(); x0 = r.left + r.width / 2; y0 = r.top + r.height / 2; mexe(e); });
  area.addEventListener('pointermove', e => { if (e.pointerId === id) mexe(e); });
  for (const t of ['pointerup', 'pointercancel']) area.addEventListener(t, e => { if (e.pointerId === id) { id = null; dedo.ativo = false; dedo.x = dedo.y = 0; $('bolinha').style.transform = ''; } }); }
for (const [b, k] of [['t-espada', 'espada'], ['t-magia', 'magia']]) { $(b).addEventListener('pointerdown', e => { e.preventDefault(); $(b).setPointerCapture(e.pointerId); dedo[k] = true; }); for (const t of ['pointerup', 'pointercancel']) $(b).addEventListener(t, () => dedo[k] = false); }
document.addEventListener('contextmenu', e => { if (e.target.closest('#controles')) e.preventDefault(); });
$('t-troca').addEventListener('click', () => modo === 'jogo' && trocaPoder());
for (const id of ['t-fusao', 'b-fusao']) $(id).addEventListener('click', () => modo === 'fusao' ? volta() : abreFusao());
$('b-pausa').addEventListener('click', () => modo === 'pausa' ? volta() : pausa());
// menus
// escolha de dificuldade: a última usada vem marcada
let nivelDe = 'p-titulo';
$('niveis').innerHTML = Object.entries(NIVEIS).map(([id, n]) => `<button type="button" id="n-${id}" data-nivel="${id}"><b>${n.nome}</b><span>${n.desc}</span></button>`).join('');
function escolheNivel(de) { nivelDe = de; for (const b of $('niveis').children) { const u = b.dataset.nivel === (NIVEIS[opcoes.nivel] ? opcoes.nivel : 'normal'); b.toggleAttribute('data-foco', u); b.classList.toggle('uso', u); } $('nivel-aviso').hidden = de !== 'p-titulo' || $('continuar').hidden; Som.fx('menu'); mostra('p-nivel'); }
$('niveis').addEventListener('click', e => { const b = e.target.closest('[data-nivel]'); if (!b) return; opcoes.nivel = b.dataset.nivel; guarda.poe('opcoes', opcoes); novaPartida(); mostra(null); });
$('loja-lista').addEventListener('click', e => { const b = e.target.closest('[data-oferta]'); if (b) compra(+b.dataset.oferta); });
$('loja-renova').addEventListener('click', renovaLoja); $('loja-segue').addEventListener('click', saiLoja); $('loja-sair').addEventListener('click', () => { salva(); vaiTitulo(); });
$('nivel-volta').addEventListener('click', () => mostra(nivelDe));
$('novo').addEventListener('click', () => { Som.iniciar(); escolheNivel('p-titulo'); });
$('continuar').addEventListener('click', () => { Som.iniciar(); continua(); });
let veioDe = 'p-titulo';
for (const b of document.querySelectorAll('[data-ajuda]')) b.addEventListener('click', () => { Som.iniciar(); Som.fx('menu'); veioDe = b.closest('.painel').id; mostra('p-ajuda'); });
for (const b of document.querySelectorAll('[data-livro]')) b.addEventListener('click', () => { Som.iniciar(); abreLivro(); });
$('livro-volta')?.addEventListener('click', fechaLivro);
$('ajuda-volta').addEventListener('click', () => mostra(veioDe));
for (const id of ['voltar', 'fus-fecha']) $(id).addEventListener('click', volta);
$('sair').addEventListener('click', () => { salva(); vaiTitulo(); });
$('denovo').addEventListener('click', () => escolheNivel('p-fim'));
$('fim-titulo').addEventListener('click', vaiTitulo);
$('fus-lista').addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) escolhe(b.dataset.item); });
$('fundir').addEventListener('click', funde);
$('usar').addEventListener('click', () => { const h = R.h; h.uso = h.poderes.indexOf(sel[0]); volta(); });
for (const k of ['musica', 'efeitos']) { const i = $('v-' + k); i.value = opcoes[k] * 10; i.addEventListener('input', () => { opcoes[k] = i.value / 10; Som.volume(opcoes); guarda.poe('opcoes', opcoes); if (k === 'efeitos') Som.fx('item'); }); }
Som.volume(opcoes);

// ---------- tamanho e laço ----------
function ajusta() {
  const c = $('palco'), e = devicePixelRatio || 1, m = Math.min(c.clientWidth / L, c.clientHeight / A); let s = Math.floor(m * e) / e; if (s < m * .86) s = m; tela.style.width = L * s + 'px'; tela.style.height = A * s + 'px';
}
const olhaTamanho = new ResizeObserver(ajusta); olhaTamanho.observe($('palco'));
let antes = 0, resto = 0;
function laco(t) { resto = Math.min(resto + (t - antes), 100); antes = t; while (resto >= 16.6) { passo(); resto -= 16.667; } desenha(); requestAnimationFrame(laco); }
function fundoDaPagina() { const c = novaTela(64, 64), x = c.getContext('2d'); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { const z = (i * 7 + j * 13 + 20) % 5; x.fillStyle = ['#2c1e3b', '#312242', '#2a1c38', '#34254a', '#2e2040'][z]; x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); x.fillStyle = '#3d2d50'; x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 1); if (i === 2 || i === -1) continue; } document.body.style.backgroundImage = `url(${c.toDataURL()})`; }

const folha = new Image();
folha.onload = () => {
  cortaIcones(folha); fundoDaPagina(); if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
  document.fonts?.load('8px Silkscreen').catch(() => {}); ajusta(); vaiTitulo(); requestAnimationFrame(t => { antes = t; laco(t); });
};
folha.src = ICONES_PNG;
// usado nos testes automáticos
window.__cripta = {compra, renovaLoja, saiLoja, sorteiaLoja, abreLoja, get R() { return R; }, get S() { return S; }, get modo() { return modo; }, passo, desenha, tecla, mouse, funde, escolhe, abreFusao, volta, novaPartida, entra, desce, solta, ganhaPoder, magia, espada, alcance, poeBicho, pisaveis, LANCA, muda, acaba, salaEm, criaAndar,
  vaiFase, criaFases, geraSala, ligacao, montaBlocos, heroiBloq, fere, mata, machuca, pega, abreBau, conteudoBau, premio, venceHorda, continua, salva, vaiTitulo, abreLivro, fechaLivro, imagemDe, itemSorteado, atualizaPartida, IA, LUTA, D, ICONE};
}
