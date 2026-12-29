// Arara Estelar: regras, inimigos, chefões e tela. A simulação anda sempre a 60 passos por segundo.
const $ = id => document.getElementById(id);
const tela = $('tela'), cx = tela.getContext('2d');
cx.imageSmoothingEnabled = false;
const {sin, cos, atan2, hypot, PI, min, max, abs, random, floor} = Math;
const sorte = (a, b) => a + random() * (b - a), um = l => l[floor(random() * l.length)], lim = (v, a, b) => max(a, min(b, v));
const embaralha = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const milhar = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');

// ---- progresso salvo
const CHAVE = 'arara-estelar:progresso';
const salvo = {tabela:[], chefes:0, nave:'arara', combo:0, musica:.6, efeitos:.8, mudo:false, auto:matchMedia('(pointer:coarse)').matches, tremor:!matchMedia('(prefers-reduced-motion:reduce)').matches, viu:false};
try { Object.assign(salvo, JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch {}
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch {} };
const recorde = () => salvo.tabela[0]?.pts || 0;

// ---- estado da partida
let modo = 'titulo'; // titulo, jogo, pausa, fim, vitoria
let j = null, ini = [], tj = [], ti = [], raios = [], itens = [], sem = [], part = [], saltos = [], ondasCh = [], chefe = null, fila = [];
let q = 0, rolagem = 0, tremor = 0, clarao = 0, congela = 0, setorIni = 0, cen = [];
const cenarioDe = n => cen[n] ||= cenario(n);
const forca = () => j.setor + j.volta * 4;           // sobe a cada setor e a cada volta
const velTiro = () => 1.15 + min(forca(), 9) * .11;

function limpar() { ini = []; tj = []; ti = []; raios = []; itens = []; sem = []; part = []; saltos = []; ondasCh = []; chefe = null; fila = []; }
function comecar(setor = 0) {
  const n = NAVES.find(n => n.id === salvo.nave) || NAVES[0];
  limpar(); setorIni = setor; q = 0;
  j = {n, x:LARG / 2, y:ALT + 20, vidas:n.vidas, bombas:n.bombas, escudo:0, arma:'duplo', nivel:min(3, setor), pts:0, mult:1, combo:0, maxCombo:0, tcombo:0, inv:150, rec:0, inc:0,
    setor, volta:0, onda:-1, fase:'entrada', tf:0, abates:0, limpa:true, extra:60000, morto:0, raspoes:0, novo:false, sirva:0};
  modo = 'jogo'; mostrar(null); Som.iniciar(); Som.musica(SETORES[setor].musica);
  anunciar(`Setor ${setor + 1}`, SETORES[setor].nome, 150); 
  if (!salvo.viu) setTimeout(() => modo === 'jogo' && dica(matchMedia('(pointer:coarse)').matches ? 'Arraste o dedo em qualquer lugar para voar' : 'Setas ou mouse para voar, espaço ou clique para atirar, X solta a bomba', 360), 2600);
  salvo.viu = true; guardar(); hud();
}

// ---- esquadrões: cada um põe inimigos na fila com o seu jeito de voar
const agenda = (t, fn) => fila.push({t:q + t, fn});
function nasce(tipo, x, y, mov, extra = {}) {
  const d = INIMIGOS[tipo], f = forca(), e = {tipo, x, y, x0:x, y0:y, t:0, mov, raio:d.raio, vida:d.vida * (1 + f * .13), pts:d.pts, luz:0, rec:floor(sorte(40, 130)), ...extra};
  ini.push(e); return e;
}
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[i] + 3 * u * u * t * p[i + 2] + 3 * u * t * t * p[i + 4] + t * t * t * p[i + 6]); };
const alvo = (x, y) => atan2(j.y - y, j.x - x);
function bala(x, y, a, v, spr = 't-rosa', r = 2.4) { ti.push({x, y, vx:cos(a) * v, vy:sin(a) * v, r, spr}); }
function leque(x, y, n, abre, v, spr, a = alvo(x, y)) { for (let i = 0; i < n; i++) bala(x, y, a + (i - (n - 1) / 2) * abre, v, spr); }
function anel(x, y, n, v, giro = 0, spr) { for (let i = 0; i < n; i++) bala(x, y, giro + i * PI * 2 / n, v, spr); }

const MOV = {
  desce(e) { e.y += e.vy; e.x = e.x0 + sin(e.t * .04 + (e.fa || 0)) * (e.amp || 0); if (e.y > ALT + 20) e.fora = true; },
  curva(e) { const t = e.t / e.dur; [e.x, e.y] = bez(e.p, t); if (t >= 1) e.fora = true; },
  grade(e) { // marcha de um lado para o outro e mergulha um por um
    if (e.t < 60) { e.y = e.y0 + (e.gy - e.y0) * (1 - (1 - e.t / 60) ** 3); e.x = e.x0; return; }
    const m = e.t - 60;
    if (m < e.sai) { e.x = e.x0 + sin(m * .025) * 26; e.y = e.gy + floor(m / 60) * 3; if (m > e.sai - 24) e.x += (m & 2) - 1; e.vx = 0; }
    else { if (m === e.sai || !e.vy) e.vy = 1; e.vy = min(2.6 + forca() * .1, e.vy + .05); e.vx += lim((j.x - e.x) * .002, -.06, .06); e.x += e.vx = lim(e.vx, -1.4, 1.4); e.y += e.vy; if (e.y > ALT + 20) e.fora = true; }
  },
  vespa(e) { // para, treme e mergulha na direção do jogador
    if (e.t < 50) { const k = 1 - (1 - e.t / 50) ** 3; e.x = e.x0 + (e.tx - e.x0) * k; e.y = e.y0 + (e.ty - e.y0) * k; }
    else if (e.t < e.pica) { e.x += sin(e.t * .11) * .5; if (e.t > e.pica - 30) e.x += (e.t & 2) - 1; }
    else { if (e.a == null) e.a = alvo(e.x, e.y); e.x += cos(e.a) * (3 + forca() * .12); e.y += sin(e.a) * (3 + forca() * .12); if (e.y > ALT + 20 || e.y < -40 || e.x < -20 || e.x > LARG + 20) e.fora = true; }
  },
  libelula(e) { e.x += e.vx; e.y = e.y0 + sin(e.t * .07 + e.fa) * 22 + e.t * .14; if (e.t > 20 && (e.x < -24 || e.x > LARG + 24)) e.fora = true; },
  paira(e) { if (e.t < 70) e.y = e.y0 + (e.ty - e.y0) * (1 - (1 - e.t / 70) ** 2); else if (e.t < e.fica) { e.x = e.x0 + sin((e.t - 70) * .018) * e.amp; e.y = e.ty + sin(e.t * .05) * 4; } else { e.y -= 1.2; if (e.y < -30) e.fora = true; } },
  aranha(e) { if (e.t < 45) e.y = e.y0 + (e.ty - e.y0) * (1 - (1 - e.t / 45) ** 2); else if (e.t < e.fica) e.y = e.ty + sin(e.t * .06) * 5; else { e.y -= 2; if (e.y < -30) e.fora = true; } },
  tatu(e) { e.x += e.vx; e.y += e.vy; if (e.x < 10 || e.x > LARG - 10) { e.vx *= -1; e.x = lim(e.x, 10, LARG - 10); } if (e.y > ALT + 20) e.fora = true; },
  lagarta(e) { const t = e.t; e.x = LARG / 2 + e.lado * cos(t * .022) * 92; e.y = -20 + t * .62 + sin(t * .05) * 8; if (e.y > ALT + 24) e.fora = true; }
};
// tiros dos inimigos comuns; "rec" conta os quadros até o próximo
const ATIRA = {
  sauva(e) { bala(e.x, e.y + 6, alvo(e.x, e.y), velTiro()); return sorte(170, 330) - min(forca(), 8) * 12; },
  vespa() { return 999; },
  libelula(e) { bala(e.x, e.y + 6, PI / 2, velTiro() * 1.1, 't-fogo'); return 75 - min(forca(), 8) * 4; },
  besouro(e) { leque(e.x, e.y + 12, 3 + min(4, forca() >> 1), .24, velTiro(), 't-fogo'); return 100; },
  cigarra(e) { anel(e.x, e.y, 8 + min(8, forca()), velTiro() * .85, e.t * .1); return 105; },
  aranha(e) { if (e.t < 45) return 10; leque(e.x, e.y + 8, 3, .2, velTiro() * 1.15); return 62; },
  tatu() { return 999; }, lagarta() { return 999; }, vagalume() { return 999; },
  lagartaCab(e) { bala(e.x, e.y + 6, alvo(e.x, e.y), velTiro() * 1.1, 't-fogo'); return 70; }
};
const vespasEm = (n) => { const l = random() < .5; for (let i = 0; i < n; i++) agenda(i * 16, () => nasce('vespa', (i % 2 ? l : !l) ? -16 : LARG + 16, 30, 'vespa', {tx:24 + (i + .5) * (LARG - 48) / n, ty:44 + (i % 2) * 22, pica:100 + i * 26})); return 200 + n * 24; };
const ESQ = {
  v() { const x = sorte(66, LARG - 66); for (let i = -2; i < 3; i++) agenda(abs(i) * 12, () => nasce('sauva', x + i * 22, -14, 'desce', {vy:1.15 + forca() * .06, amp:10, fa:q * .01})); return 105; },
  arco(lado = random() < .5) { const m = x => lado ? LARG - x : x, p = [m(-16), 40, m(120), 20, m(260), 190, m(-20), 210]; for (let i = 0; i < 6; i++) agenda(i * 13, () => nasce('sauva', -20, -20, 'curva', {p, dur:230})); return 165; },
  arcoDuplo() { ESQ.arco(true); ESQ.arco(false); return 205; },
  grade() { const c = 6, l = 2 + (forca() > 1) + (forca() > 5), ordem = embaralha([...Array(c * l).keys()]); for (let k = 0; k < c * l; k++) agenda(0, () => nasce(k < c && forca() > 2 ? 'vespa' : 'sauva', LARG / 2 + (k % c - (c - 1) / 2) * 25, -70 + (k / c | 0) * 20, 'grade', {gy:36 + (k / c | 0) * 20, sai:130 + ordem[k] * 20})); return 260 + c * l * 11; },
  vespas() { return vespasEm(4 + min(4, forca() >> 1)); },
  libelulas() { const v = 1.5 + forca() * .08; for (let i = 0; i < 7; i++) agenda(i * 20, () => { const e = i % 2; nasce('libelula', e ? LARG + 16 : -16, 46 + e * 36, 'libelula', {vx:e ? -v : v, fa:i * .6}); }); return 200; },
  besouro(x = LARG / 2) { agenda(0, () => nasce('besouro', x, -20, 'paira', {ty:64, fica:620, amp:x === LARG / 2 ? 50 : 24})); return 170; },
  besouros() { ESQ.besouro(58); ESQ.besouro(LARG - 58); return 250; },
  cigarra(x = LARG / 2) { agenda(0, () => nasce('cigarra', x, -20, 'paira', {ty:78, fica:560, amp:30})); return 130; },
  cigarras() { ESQ.cigarra(50); ESQ.cigarra(LARG - 50); return 230; },
  aranhas() { const xs = embaralha([32, 82, 134, 184]).slice(0, forca() > 3 ? 4 : 3); xs.forEach((x, i) => agenda(i * 34, () => nasce('aranha', x, -20, 'aranha', {ty:sorte(60, 124), fica:330}))); return 220; },
  tatus() { for (let i = 0; i < 5; i++) agenda(i * 26, () => nasce('tatu', sorte(20, LARG - 20), -14, 'tatu', {vx:(i % 2 ? 1 : -1) * sorte(1.3, 2.1), vy:sorte(1, 1.5)})); return 190; },
  lagarta(lado = random() < .5 ? 1 : -1) { for (let i = 0; i < 9; i++) agenda(i * 11, () => nasce(i ? 'lagarta' : 'lagartaCab', -30, -30, 'lagarta', {lado})); return 250; },
  lagartas() { ESQ.lagarta(1); ESQ.lagarta(-1); return 320; },
  vagalume() { const e = random() < .5; agenda(0, () => nasce('vagalume', e ? LARG + 14 : -14, 70, 'libelula', {vx:e ? -.8 : .8, fa:0, traz:true})); return 70; }
};

// ---- chefões
function raio(x, y, a, larg, aviso, dur) { raios.push({x, y, a, larg, aviso, dur, t:0}); }
const ATQ = {
  leque:{nome:'Rajada!', aviso:45, dur:120, passo(c, t) { if (t % (c.fase ? 24 : 34) === 0) leque(c.x, c.y + 24, 5 + (c.fase ? 2 : 0), .2, velTiro() * 1.25, 't-fogo'); }},
  anel:{nome:'Anéis de ferrão!', aviso:50, dur:140, passo(c, t) { if (t % (c.fase ? 30 : 42) === 0) anel(c.x, c.y, 14 + min(8, forca()), velTiro(), t * .07); }},
  espiral:{nome:'Espiral!', aviso:55, dur:190, passo(c, t) { if (t % 7 === 0) for (let k = 0; k < 3; k++) bala(c.x, c.y, t * .045 + k * PI * 2 / 3, velTiro(), k ? 't-rosa' : 't-fogo'); }},
  crias:{nome:'Chamando o enxame!', aviso:35, dur:60, passo(c, t) { if (t % 14 === 0 && t < 56) { const i = t / 14, l = i % 2; c.d.cria === 'sauva' ? nasce('sauva', 36 + i * 48, -14, 'desce', {vy:1.3, amp:14, fa:i}) : nasce(c.d.cria, l ? LARG + 16 : -16, 60, c.d.cria, {tx:36 + i * 48, ty:120, pica:90 + i * 22, vx:l ? -1.6 : 1.6, fa:i}); } }},
  colunas:{nome:'Raios em coluna!', aviso:20, dur:250, passo(c, t) { if (t % 80 === 0 && t < 200) { const v = floor(lim(j.x / 27, 0, 7)), livre = lim(v + um([-2, -1, 1, 2]), 0, 7); for (let i = 0; i < 8; i++) if (i !== livre && abs(i - livre) !== (c.fase ? 9 : 1)) raio(13.5 + i * 27, -5, PI / 2, 20, 58, 20); } }},
  cruz:{nome:'Foice cruzada!', aviso:20, dur:230, passo(c, t) { if (t % 72 === 0 && t < 150) { const a = alvo(c.x, c.y); for (const k of [-.62, 0, .62]) raio(c.x, c.y, a + k, 16, 52, 18); } }},
  cortina:{nome:'Cortina de neve! Ache a brecha', aviso:55, dur:230,
    prep(c) { c.brecha = lim(j.x + sorte(-40, 40), 32, LARG - 32); },
    passo(c, t) { if (t % 46 === 0) { const l = c.fase ? 19 : 23; for (let x = 6; x < LARG; x += 13) if (abs(x - c.brecha) > l) ti.push({x, y:-6, vx:0, vy:velTiro() * .95, r:2.4, spr:'t-rosa'}); c.brecha = lim(c.brecha + um([-1, 1]) * sorte(22, 46), 32, LARG - 32); } }},
  chuva:{nome:'Chuva de granizo!', aviso:30, dur:220, passo(c, t) { if (t % 11 === 0) ondasCh.push({x:t % 44 === 0 ? j.x : sorte(10, LARG - 10), t:0}); }},
  investida:{nome:'Investida! Saia da faixa', aviso:62, dur:95,
    prep(c) { c.faixa = c.x; }, aviso_(c, t) { if (t < 34) { c.x += lim(j.x - c.x, -2.4, 2.4); c.faixa = c.x; } },
    passo(c, t) { if (t < 26) c.y = c.y0 - 8 * sin(t / 26 * PI) + (t / 26) ** 2 * (ALT - 80 - c.y0); else { if (t === 26) { treme(6); Som.fx('boom'); leque(c.x, c.y, 9, .34, velTiro() * 1.1, 't-fogo', -PI / 2); } if (t > 40) c.y += (c.y0 - c.y) * .07; } }}
};
function chamarChefe() {
  const id = SETORES[j.setor].chefe, d = CHEFES[id], v = d.vida * (1 + j.volta * .55);
  chefe = {id, d, x:LARG / 2, y:-50, y0:d.y, vida:v, total:v, t:0, est:'entra', te:0, fase:0, luz:0, ordem:[], atq:null, inicio:q};
  Som.musica(id === 'colmeia' ? 'final' : 'chefe');
}
function passoChefe() {
  const c = chefe; c.t++; c.te++; if (c.luz) c.luz--;
  if (c.est === 'entra') { c.y += (c.y0 - c.y) * .035; if (c.te > 110) { c.est = 'pausa'; c.te = 0; c.y = c.y0; } return; }
  if (c.est === 'morre') {
    if (c.te % 7 === 0) { explode(c.x + sorte(-38, 38), c.y + sorte(-26, 26), 14); Som.fx('morte'); treme(4); }
    c.y += .12; if (c.te > 110) fimChefe(); return;
  }
  if (!c.fase && c.vida < c.total / 2) { c.fase = 1; c.ordem = []; c.est = 'pausa'; c.te = -30; c.y = c.y0; c.atq = null; treme(8); clarao = 6; limparTiros(true); Som.fx('boom'); avisar('Ela ficou furiosa!'.replace('Ela', c.id === 'louvadeus' ? 'Ele' : 'Ela')); }
  if (c.est === 'pausa') {
    c.y += (c.y0 + sin(c.t * .05) * 4 - c.y) * .1;
    c.x += lim(LARG / 2 + sin(c.t * .017) * c.d.mov - c.x, -1.2, 1.2);
    if (c.te > c.d.pausa * (c.fase ? .75 : 1)) { if (!c.ordem.length) c.ordem = embaralha(c.d.ataques[c.fase]); let n = c.ordem.pop(); if (n === c.ult && c.ordem.length) { c.ordem.push(n); n = c.ordem.shift(); }
      c.ult = n; c.atq = ATQ[n]; c.est = 'aviso'; c.te = 0; c.atq.prep?.(c); avisar(c.atq.nome); Som.fx('aviso'); }
  } else if (c.est === 'aviso') { c.atq.aviso_?.(c, c.te); if (c.te >= c.atq.aviso) { c.est = 'ataque'; c.te = -1; } }
  else { c.atq.passo(c, c.te); if (c.te >= c.atq.dur) { c.est = 'pausa'; c.te = 0; c.atq = null; } }
}
function fimChefe() {
  const c = chefe, s = (q - c.inicio) / 60, bonus = max(0, Math.round((75 - s) * 100));
  explode(c.x, c.y, 60); treme(12); clarao = 14; Som.fx('boom'); Som.fx('bomba');
  ganhar(c.d.pts, c.x, c.y); for (let i = 0; i < 26; i++) semente(c.x + sorte(-30, 30), c.y + sorte(-20, 20));
  larga(c.x - 22, c.y, 'arma'); larga(c.x + 22, c.y, j.vidas < j.n.vidas ? 'i-vida' : 'i-escudo');
  chefe = null; ini = ini.filter(e => (explode(e.x, e.y, 10), false));
  const antes = salvo.chefes; if (!j.volta) salvo.chefes = max(salvo.chefes, j.setor + 1); guardar();
  const nova = NAVES.find(n => n.setor && n.setor > antes && n.setor <= salvo.chefes);
  j.fase = 'depois'; j.tf = 0; j.pts += bonus;
  anunciar('Setor livre', nova ? `Nave nova liberada: ${nova.nome}` : bonus ? `Bônus de tempo: ${milhar(bonus)}` : '', 200);
}

// ---- partida: ondas, transições, combo
function passoFase() {
  j.tf++;
  if (j.fase === 'entrada') { j.y += (ALT - 54 - j.y) * .06; if (j.tf > 130) proximaOnda(); }
  else if (j.fase === 'onda' && !fila.length && (!ini.length || j.tf > 2600)) {
    if (j.limpa) { const b = 1000 * (j.setor + 1); j.pts += b; anunciar('Onda perfeita', `Bônus: ${milhar(b)}`, 100); Som.fx('onda'); }
    j.fase = 'respiro'; j.tf = 0;
  }
  else if (j.fase === 'respiro' && j.tf > (j.onda === 2 ? 130 : 100)) proximaOnda();
  else if (j.fase === 'alerta' && j.tf > 150) { j.fase = 'chefe'; chamarChefe(); }
  else if (j.fase === 'depois' && j.tf > 260) {
    if (j.setor === 3) return vencer();
    j.setor++; irSetor();
  }
}
function irSetor() { j.onda = -1; j.fase = 'troca'; j.tf = 0; clarao = 0; Som.musica(SETORES[j.setor].musica); anunciar(`Setor ${j.setor + 1}`, SETORES[j.setor].nome, 150); j.fase = 'respiro'; ti = []; raios = []; }
function proximaOnda() {
  j.onda++; j.tf = 0;
  if (j.onda > 2) { const d = CHEFES[SETORES[j.setor].chefe]; j.fase = 'alerta'; Som.fx('sirene'); anunciar('Perigo', d.nome, 140, true); return; }
  j.fase = 'onda'; j.limpa = true; anunciar(`Onda ${j.onda + 1}`, '', 70); Som.fx('onda');
  let t = 40; for (const e of SETORES[j.setor].ondas[j.onda]) agenda(t, ESQ[e]), t += duracao(e);
}
// os esquadrões entram um pouco sobrepostos, e mais juntos conforme o jogo avança
const TEMPO = {v:110, arco:170, arcoDuplo:210, grade:330, vespas:250, libelulas:200, besouro:200, besouros:280, cigarra:140, cigarras:240, aranhas:230, tatus:190, lagarta:260, lagartas:330, vagalume:60};
const duracao = e => TEMPO[e] * max(.6, 1 - forca() * .05);
function ganhar(p, x, y) { p *= j.mult; j.pts += p; if (x != null) saltos.push({x, y, t:0, n:p, c:j.mult > 4 ? COR.p : j.mult > 1 ? COR.y : COR.w});
  if (j.pts >= j.extra) { j.extra += j.extra < 200000 ? 140000 : 300000; j.vidas++; Som.fx('vida'); avisar('Vida extra!'); }
  if (!j.novo && recorde() && j.pts > recorde()) { j.novo = true; avisar('Novo recorde!'); Som.fx('vida'); } }
function comboMais() { j.combo++; j.maxCombo = max(j.maxCombo, j.combo); j.tcombo = 130; const m = min(8, 1 + floor(j.combo / 7)); if (m > j.mult) Som.fx('combo'); j.mult = m; }

// ---- jogador
const tecla = {}; let mira = null, dedo = null, clicando = false, querBomba = false;
function passoJogador() {
  const n = j.n;
  if (j.morto) { if (--j.morto === 0) { if (j.vidas <= 0) return acabar(); j.x = LARG / 2; j.y = ALT - 40; j.inv = 160; } return; }
  let dx = (tecla.dir ? 1 : 0) - (tecla.esq ? 1 : 0), dy = (tecla.baixo ? 1 : 0) - (tecla.cima ? 1 : 0), v = n.vel * (tecla.lento ? .5 : 1), px = j.x;
  if (dx || dy) { const h = hypot(dx, dy); j.x += dx / h * v; j.y += dy / h * v; mira = null; }
  else if (mira) { const ax = mira.x - j.x, ay = mira.y - j.y, h = hypot(ax, ay), vm = v * 1.7; if (h > .3) { const k = min(1, vm / h); j.x += ax * k; j.y += ay * k; } }
  if (j.fase !== 'entrada' || mira || dx || dy) { j.x = lim(j.x, 9, LARG - 9); j.y = lim(j.y, 14, ALT - 12); }
  j.inc += (lim(j.x - px, -1, 1) - j.inc) * .2;
  if (j.inv) j.inv--; if (j.rec) j.rec--;
  if (!j.rec && (tecla.fogo || clicando || dedo || salvo.auto)) atirar();
  if (querBomba) { querBomba = false; bombar(); }
}
function atirar() {
  const n = j.n, k = j.nivel, y = j.y - 9, t = (dx, a, d, v = 6.4) => tj.push({x:j.x + dx, y, vx:sin(a) * v, vy:-cos(a) * v, d:d * n.dano, a});
  j.rec = n.cad;
  if (k === 0) t(0, 0, 1.35);
  else if (j.arma === 'duplo') { if (k === 1) { t(-4, 0, 1); t(4, 0, 1); } else if (k === 2) { t(-4, 0, 1.4); t(4, 0, 1.4); } else { t(-7, 0, 1.1); t(0, 0, 1.5); t(7, 0, 1.1); } }
  else { const m = k > 1 ? 2 : 1; for (let i = -m; i <= m; i++) t(i * 2, i * (k > 1 ? .14 : .19), k > 2 ? 1.05 : .85); }
  Som.fx('tiro');
}
function limparTiros(vira) { for (const b of ti) { vira && random() < .5 ? semente(b.x, b.y) : faisca(b.x, b.y, COR.p); } ti = []; raios = []; ondasCh = []; }
function bombar() {
  if (j.bombas <= 0 || j.morto || j.onda2 > 0) return; j.bombas--; j.onda2 = 45; j.bx = j.x; j.by = j.y; j.inv = max(j.inv, 100); limparTiros(true); treme(10); clarao = 8; Som.fx('bomba');
  for (const e of [...ini]) ferir(e, 45); if (chefe && chefe.est !== 'entra') ferirChefe(65);
}
function atingido() {
  if (j.inv || j.morto) return;
  if (j.escudo) { j.escudo--; j.inv = 70; treme(5); Som.fx('escudo'); for (let i = 0; i < 18; i++) faisca(j.x, j.y, COR.c); ti = ti.filter(b => hypot(b.x - j.x, b.y - j.y) > 40); j.limpa = false; return; }
  j.vidas--; j.nivel = max(0, j.nivel - 1); j.combo = 0; j.mult = 1; j.tcombo = 0; j.limpa = false; j.bombas = max(j.bombas, 1);
  explode(j.x, j.y, 40); treme(12); clarao = 8; congela = 10; Som.fx('dano'); limparTiros(); j.morto = j.vidas > 0 ? 55 : 95; navigator.vibrate?.(80);
}
function ferir(e, d) {
  e.vida -= d; e.luz = 3; if (e.vida > 0) return Som.fx('acerto');
  e.fora = true; const i = INIMIGOS[e.tipo]; j.abates++; comboMais(); ganhar(e.pts, e.x, e.y); explode(e.x, e.y, 8 + e.raio); Som.fx(e.raio > 9 ? 'boom' : 'morte'); if (e.raio > 9) treme(4);
  for (let k = 0; k < i.sem; k++) semente(e.x, e.y);
  if (e.traz) larga(e.x, e.y, ['arma', 'i-escudo', 'arma', 'i-bomba'][j.sirva++ % 4]); else if (random() < .022 || e.tipo === 'besouro' && random() < .5) larga(e.x, e.y, um(['arma', 'arma', 'i-escudo', 'i-bomba']));
}
function ferirChefe(d) {
  const c = chefe; if (c.est === 'morre') return; c.vida -= d; c.luz = 2; Som.fx('acerto'); j.tcombo = max(j.tcombo, 60);
  if (c.vida <= 0) { c.vida = 0; c.est = 'morre'; c.te = 0; c.atq = null; limparTiros(true); congela = 18; treme(10); Som.musica(null); avisar(''); j.inv = max(j.inv, 200); }
}
const larga = (x, y, tipo) => itens.push({x:lim(x, 14, LARG - 14), y, tipo, t:0});
const semente = (x, y) => sem.push({x, y, vx:sorte(-1, 1), vy:sorte(-1.6, .2), t:0});
function pegar(i) {
  Som.fx('item'); ganhar(250, i.x, i.y); let t = i.tipo; if (t === 'arma') t = armaDe(i);
  if (t === 'i-duplo' || t === 'i-espalhado') { const a = t.slice(2), cheio = j.nivel >= 3 && j.arma === a; if (cheio) { j.pts += 2000; } else j.nivel = min(3, j.nivel + 1); j.arma = a; avisar(cheio ? 'Arma no máximo: 2.000 pontos' : `Tiro ${a}, nível ${j.nivel}`); }
  if (t === 'i-escudo') { if (j.escudo < 2) j.escudo++; else j.pts += 2000; avisar('Escudo'); }
  if (t === 'i-bomba') { j.bombas = min(5, j.bombas + 1); avisar('Mais uma bomba'); }
  if (t === 'i-vida') { j.vidas++; Som.fx('vida'); avisar('Vida extra!'); }
}
const armaDe = i => floor(i.t / 80) % 2 ? 'i-espalhado' : 'i-duplo'; // a cápsula de arma troca sozinha; dá para escolher

// ---- efeitos
const treme = n => { if (salvo.tremor) tremor = max(tremor, n); };
const faisca = (x, y, c) => part.push({x, y, vx:sorte(-1.6, 1.6), vy:sorte(-1.6, 1.6), t:0, d:sorte(10, 24), c, r:1});
function explode(x, y, n) {
  part.push({x, y, vx:0, vy:0, t:0, d:16, r:n, anel:true});
  for (let i = 0; i < n; i++) { const a = random() * PI * 2, v = sorte(.3, 1) * (1 + n * .05); part.push({x, y, vx:cos(a) * v, vy:sin(a) * v, t:0, d:sorte(14, 34), c:um([COR.w, COR.y, COR.o, COR.r]), r:um([1, 2, 2, 3])}); }
}

// ---- um passo da simulação
function passo() {
  if (congela) { congela--; return; }
  q++; rolagem += .7 + (chefe ? .5 : 0); if (tremor > 0) tremor *= .88; if (clarao) clarao--;
  for (let i = fila.length - 1; i >= 0; i--) if (fila[i].t <= q) fila.splice(i, 1)[0].fn();
  passoFase(); if (modo !== 'jogo') return;
  passoJogador(); if (modo !== 'jogo') return;
  if (j.onda2 > 0) j.onda2--;
  if (j.combo && (ini.length || chefe) && --j.tcombo <= 0) { j.combo = 0; if (j.mult > 1) Som.fx('perdeu'); j.mult = 1; }
  if (chefe) passoChefe(); if (modo !== 'jogo') return;
  const vivo = !j.morto;
  for (const e of ini) {
    e.t++; if (e.luz) e.luz--; MOV[e.mov](e);
    if (vivo && --e.rec <= 0 && e.y > 0 && e.y < ALT * .62 && e.x > 0 && e.x < LARG) e.rec = ATIRA[e.tipo](e);
    if (vivo && !e.fora && hypot(e.x - j.x, e.y - j.y) < e.raio * .75 + j.n.raio) { atingido(); if (e.raio < 10) ferir(e, 99); }
  }
  for (const b of tj) {
    b.x += b.vx; b.y += b.vy; if (b.y < -10 || b.x < -8 || b.x > LARG + 8) { b.fora = true; continue; }
    for (const e of ini) if (!e.fora && e.y > -6 && hypot(e.x - b.x, e.y - b.y) < e.raio + 3) { ferir(e, b.d); b.fora = true; faisca(b.x, b.y, COR.y); break; }
    if (!b.fora && chefe && chefe.est !== 'entra' && chefe.est !== 'morre' && (abs(b.x - chefe.x) / (SPR[chefe.id].w * .4)) ** 2 + ((b.y - chefe.y) / (SPR[chefe.id].h * .42)) ** 2 < 1) { b.fora = true; ferirChefe(b.d); faisca(b.x, b.y, COR.w); }
  }
  for (const b of ti) {
    b.x += b.vx; b.y += b.vy; if (b.x < -10 || b.x > LARG + 10 || b.y < -12 || b.y > ALT + 10) { b.fora = true; continue; }
    if (!vivo) continue; const d = hypot(b.x - j.x, b.y - j.y);
    if (d < b.r + j.n.raio) { b.fora = true; atingido(); }
    else if (d < 11 && !b.rasp && !j.inv) { b.rasp = true; j.raspoes++; j.tcombo = min(130, j.tcombo + 14); j.pts += 20 * j.mult; faisca((b.x + j.x) / 2, (b.y + j.y) / 2, COR.w); Som.fx('raspao'); }
  }
  for (const r of raios) {
    r.t++; if (r.t === r.aviso) { Som.fx('raio'); treme(3); }
    if (r.t > r.aviso + r.dur) r.fora = true;
    else if (vivo && r.t >= r.aviso) { const dx = j.x - r.x, dy = j.y - r.y, l = dx * cos(r.a) + dy * sin(r.a), p = abs(-dx * sin(r.a) + dy * cos(r.a)); if (l > 0 && p < r.larg / 2 - 1 + j.n.raio * .5) atingido(); }
  }
  for (const g of ondasCh) if (++g.t === 38) { g.fora = true; ti.push({x:g.x, y:-6, vx:0, vy:velTiro() * 1.9, r:4, spr:'t-grande'}); }
  if (vivo && chefe && chefe.est !== 'entra' && chefe.est !== 'morre' && hypot(chefe.x - j.x, chefe.y - j.y) < chefe.d.raio + j.n.raio) atingido();
  for (const i of itens) { i.t++; i.y += .75; i.x += sin(i.t * .05) * .4; if (i.y > ALT + 12) i.fora = true; if (vivo && hypot(i.x - j.x, i.y - j.y) < 17) { i.fora = true; pegar(i); } }
  for (const s of sem) { s.t++; const d = hypot(s.x - j.x, s.y - j.y), ima = j.fase === 'depois' ? 400 : 44;
    if (vivo && s.t > 14 && d < ima) { const v = 3.4; s.vx += ((j.x - s.x) / d * v - s.vx) * .2; s.vy += ((j.y - s.y) / d * v - s.vy) * .2; } else { s.vx *= .96; s.vy = min(1.1, s.vy + .05); }
    s.x += s.vx; s.y += s.vy; if (s.y > ALT + 6) s.fora = true; if (vivo && d < 8) { s.fora = true; j.pts += 30 * j.mult; Som.fx('semente'); } }
  for (const p of part) { p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy *= .95; if (++p.t > p.d) p.fora = true; }
  for (const s of saltos) { s.y -= .5; if (++s.t > 38) s.fora = true; }
  const vivos = l => l.filter(e => !e.fora);
  ini = vivos(ini); tj = vivos(tj); ti = vivos(ti); raios = vivos(raios); ondasCh = vivos(ondasCh); itens = vivos(itens); sem = vivos(sem); part = vivos(part); saltos = vivos(saltos);
}

// ---- desenho na tela
const poe = (nome, x, y, f = 0, luz) => { const s = SPR[nome], im = (luz ? s.luz : s.q)[f % s.q.length]; cx.drawImage(im, Math.round(x - s.w / 2), Math.round(y - s.h / 2)); };
function cenarioTela(n) {
  const c = cenarioDe(n), a = floor(rolagem) % FUNDO_H, b = floor(rolagem * 2.3) % FUNDO_H;
  for (const k of [0, -FUNDO_H]) cx.drawImage(c.base, 0, a + k);
  cx.globalAlpha = c.alfa; for (const k of [0, -FUNDO_H]) cx.drawImage(c.alto, 0, b + k); cx.globalAlpha = 1;
}
function faixaRaio(r) {
  const pis = r.t < r.aviso; cx.save(); cx.translate(Math.round(r.x), Math.round(r.y)); cx.rotate(r.a);
  if (pis) { const k = r.t / r.aviso; cx.globalAlpha = .16 + .18 * k; cx.fillStyle = COR.r; cx.fillRect(0, -r.larg / 2, 440, r.larg); cx.globalAlpha = floor(r.t / 5) % 2 ? 1 : .45; cx.fillStyle = COR.y; for (let i = (r.t * 2) % 14; i < 440; i += 14) { cx.fillRect(i, -r.larg / 2, 7, 1); cx.fillRect(i, r.larg / 2 - 1, 7, 1); } }
  else { const f = 1 - max(0, (r.t - r.aviso - r.dur + 6) / 6), l = r.larg * max(.1, f); for (const [e, c] of [[1, COR.r], [.72, COR.o], [.4, COR.w]]) { cx.fillStyle = c; cx.fillRect(0, -l * e / 2, 440, l * e); } }
  cx.restore();
}
function pintar() {
  cx.setTransform(1, 0, 0, 1, 0, 0); if (tremor > .5) cx.translate(Math.round(sorte(-tremor, tremor) / 2), Math.round(sorte(-tremor, tremor) / 2));
  if (modo === 'titulo') return pintarTitulo();
  cenarioTela(j.setor);
  const c = chefe;
  if (c && c.est === 'aviso' && c.atq === ATQ.investida) { cx.globalAlpha = floor(c.te / 5) % 2 ? .42 : .22; cx.fillStyle = COR.r; cx.fillRect(Math.round(c.faixa) - 26, 0, 52, ALT); cx.globalAlpha = 1; cx.fillStyle = COR.y; for (let y = (c.te * 3) % 24 - 24; y < ALT; y += 24) for (let k = 0; k < 6; k++) { cx.fillRect(Math.round(c.faixa) - 6 + k, y + k, 1, 2); cx.fillRect(Math.round(c.faixa) + 5 - k, y + k, 1, 2); } }
  if (c && c.atq === ATQ.cortina && c.est !== 'pausa') { cx.globalAlpha = floor(c.te / 6) % 2 ? 1 : .6; cx.fillStyle = COR.g; cx.fillRect(Math.round(c.brecha) - 16, 0, 32, 6); cx.globalAlpha = 1; }
  raios.filter(r => r.t < r.aviso).forEach(faixaRaio);
  for (const g of ondasCh) { cx.fillStyle = floor(g.t / 4) % 2 ? COR.y : COR.r; for (let k = 0; k < 5; k++) cx.fillRect(Math.round(g.x) - 4 + k, 3 + k, 9 - k * 2, 1); }
  for (const s of sem) poe('semente', s.x, s.y);
  for (const e of ini) { if (e.mov === 'aranha') { cx.fillStyle = '#e8dcf0'; cx.fillRect(Math.round(e.x), 0, 1, max(0, e.y - 8)); } poe(e.tipo, e.x, e.y, floor(e.t / (e.tipo === 'vespa' || e.tipo === 'libelula' || e.tipo === 'vagalume' ? 3 : 8)), e.luz || (e.mov === 'vespa' && e.t > e.pica - 30 && e.t < e.pica && e.t & 4)); }
  if (c) {
    const f = floor(c.t / (c.id === 'mariposa' ? 14 : 9)); poe(c.id, c.x, c.y, f); if (c.luz) { cx.globalAlpha = .22; poe(c.id, c.x, c.y, f, true); cx.globalAlpha = 1; }
    if (c.est === 'aviso') { const r = 46 * (1 - c.te / c.atq.aviso) + 6; cx.fillStyle = COR.y; for (let i = 0; i < 16; i++) { const a = i * PI / 8 + c.te * .04; cx.fillRect(Math.round(c.x + cos(a) * r), Math.round(c.y + sin(a) * r), 2, 2); } }
  }
  for (const i of itens) { if (i.y > ALT - 60 && floor(i.t / 4) % 2) cx.globalAlpha = .6; poe(i.tipo === 'arma' ? armaDe(i) : i.tipo, i.x, i.y); cx.globalAlpha = 1; }
  for (const b of tj) { if (abs(b.a) > .01) { cx.save(); cx.translate(Math.round(b.x), Math.round(b.y)); cx.rotate(b.a); poe(j.n.tiro, 0, 0); cx.restore(); } else poe(j.n.tiro, b.x, b.y); }
  if (!j.morto) nave(j.x, j.y);
  raios.filter(r => r.t >= r.aviso).forEach(faixaRaio);
  for (const p of part) { if (p.anel) { cx.strokeStyle = p.t < 5 ? COR.w : COR.o; cx.lineWidth = 2; cx.beginPath(); cx.arc(p.x, p.y, p.r * .5 + p.t * (1 + p.r * .03), 0, PI * 2); cx.globalAlpha = 1 - p.t / p.d; cx.stroke(); cx.globalAlpha = 1; } else { const r = p.t > p.d * .7 ? 1 : p.r; cx.fillStyle = p.c; cx.fillRect(Math.round(p.x), Math.round(p.y), r, r); } }
  if (j.onda2 > 0) { const r = (45 - j.onda2) * 8; for (const [k, cor] of [[0, COR.r], [7, COR.y], [14, COR.b]]) if (r > k) { cx.strokeStyle = cor; cx.lineWidth = 6; cx.globalAlpha = j.onda2 / 45; cx.beginPath(); cx.arc(j.bx, j.by, r - k, 0, PI * 2); cx.stroke(); } cx.globalAlpha = 1; }
  for (const b of ti) poe(b.spr, b.x, b.y);
  for (const s of saltos) { const n = numero(s.n, s.c); cx.drawImage(n, Math.round(lim(s.x - n.width / 2, 0, LARG - n.width)), Math.round(s.y - 8)); }
  if (c && c.est !== 'entra') { cx.fillStyle = COR.k; cx.fillRect(12, 8, LARG - 24, 7); cx.fillStyle = COR.R; cx.fillRect(13, 9, LARG - 26, 5); cx.fillStyle = c.fase ? COR.o : COR.g; const l = Math.round((LARG - 26) * c.vida / c.total); cx.fillRect(13, 9, l, 5); cx.fillStyle = '#ffffff70'; cx.fillRect(13, 9, l, 1); cx.fillStyle = COR.k; cx.fillRect(LARG / 2, 9, 1, 5); }
  if (clarao) { cx.globalAlpha = min(.7, clarao / 14) * (salvo.tremor ? 1 : .3); cx.fillStyle = COR.w; cx.fillRect(-20, -20, LARG + 40, ALT + 40); cx.globalAlpha = 1; }
}
function nave(x, y) {
  const s = SPR[j.n.id], w = Math.round(s.w * (1 - abs(j.inc) * .28)), f = q % 6 < 3;
  cx.fillStyle = f ? COR.y : COR.o; cx.fillRect(Math.round(x) - 2, Math.round(y) + 10, 4, f ? 5 : 3); cx.fillStyle = COR.w; cx.fillRect(Math.round(x) - 1, Math.round(y) + 10, 2, 2);
  if (!(j.inv && floor(j.inv / 4) % 2)) cx.drawImage(s.q[0], Math.round(x - w / 2), Math.round(y - s.h / 2), w, s.h);
  if (j.escudo) { cx.strokeStyle = q % 8 < 4 ? COR.c : COR.w; cx.lineWidth = 1; for (let k = 0; k < j.escudo; k++) { cx.beginPath(); cx.arc(Math.round(x) + .5, Math.round(y) + .5, 15 + k * 3, 0, PI * 2); cx.stroke(); } }
  const r = max(2, Math.round(j.n.raio)); cx.fillStyle = COR.k; cx.fillRect(Math.round(x) - r, Math.round(y) - r + 1, r * 2, r * 2); cx.fillStyle = q % 10 < 5 ? COR.w : COR.p; cx.fillRect(Math.round(x) - r + 1, Math.round(y) - r + 2, r * 2 - 2, r * 2 - 2);
}
// tela inicial: a nave escolhida voando na frente do enxame
function pintarTitulo() {
  cenarioTela(0); const t = q, m = LARG / 2;
  for (let i = 0; i < 3; i++) for (let k = 0; k <= i * 2; k++) poe(i === 2 ? 'sauva' : 'vespa', m + (k - i) * 30 + sin(t * .03) * 10, 128 - i * 20 + sin(t * .05 + k) * 3, floor(t / 6) + k);
  const id = salvo.nave, x = m + sin(t * .021) * 26, y = 178 + sin(t * .04) * 3;
  for (let k = 0; k < 4; k++) poe(NAVES.find(n => n.id === id).tiro, x + (k % 2 ? 4 : -4), y - 14 - ((t * 3 + k * 9) % 30));
  cx.fillStyle = t % 6 < 3 ? COR.y : COR.o; cx.fillRect(Math.round(x) - 2, Math.round(y) + 10, 4, t % 6 < 3 ? 5 : 3); poe(id, x, y);
}

// ---- textos por cima da tela
let tAnun, tAviso;
const vazio = e => { e.className = ''; };
function anunciar(a, b, dur, perigo) { const e = $('anuncio'); e.querySelector('b').textContent = a; e.querySelector('span').textContent = b; e.className = 'on' + (perigo ? ' perigo' : ''); tAnun = dur; }
function avisar(t) { const e = $('aviso'); e.textContent = t; e.className = t ? 'on' : ''; tAviso = 90; }
function dica(t, d) { avisar(t); tAviso = d; }
const img = (n, f = 0) => SPR[n].url ||= SPR[n].q[f].toDataURL();
const mudou = {}; const poeTxt = (id, v) => { if (mudou[id] !== v) { mudou[id] = v; $(id).textContent = v; } };
function hud() {
  if (!j) return;
  poeTxt('pontos', milhar(j.pts)); poeTxt('recorde', milhar(max(recorde(), j.pts))); poeTxt('mult', `x${j.mult}`);
  $('barra').style.transform = `scaleX(${j.combo ? max(0, j.tcombo / 130) : 0})`;
  const k = [j.vidas, j.bombas, j.n.id].join(); if (mudou.k !== k) { mudou.k = k; const l = (n, im) => n > 4 ? `<img src="${im}" alt=""><span>${n}</span>` : `<img src="${im}" alt="">`.repeat(max(0, n)); $('vidas').innerHTML = l(j.vidas, img(j.n.id)); $('vidas').setAttribute('aria-label', `${j.vidas} vidas`); $('nbombas').textContent = j.bombas; $('bomba').disabled = !j.bombas; }
}

// ---- telas e menus
const ORDEM = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto'];
const PAINEIS = ['titulo', 'pausa', 'fim', 'ajuda', 'recordes'];
let aberto = null, voltar = null;
function mostrar(p, foco) {
  aberto = p; for (const n of PAINEIS) $('p-' + n).hidden = n !== p; document.body.dataset.modo = modo;
  if (p) { const b = foco || $('p-' + p).querySelector('.forte'); b?.focus({preventScroll:true}); } else document.activeElement?.blur?.();
}
function irTitulo() { modo = 'titulo'; j = null; limpar(); avisar(''); vazio($('anuncio')); montarTitulo(); mostrar('titulo'); Som.musica('titulo'); }
function montarTitulo() {
  $('naves').innerHTML = NAVES.map(n => { const ok = !n.setor || salvo.chefes >= n.setor; return `<button data-nave="${n.id}" aria-pressed="${salvo.nave === n.id}" ${ok ? '' : 'disabled'}><img src="${img(n.id)}" alt="">${n.nome}${ok ? '' : `<small>Vença o chefão ${n.setor}</small>`}</button>`; }).join('');
  const n = NAVES.find(n => n.id === salvo.nave);
  $('frase').textContent = n.frase;
  const ate = min(4, salvo.chefes + 1); setorIni = min(setorIni, ate - 1); $('setores').hidden = ate < 2;
  $('setores').innerHTML = '<span>Setor inicial</span>' + SETORES.slice(0, ate).map((s, i) => `<button data-setor="${i}" aria-pressed="${setorIni === i}" aria-label="Setor ${i + 1}: ${s.nome}">${i + 1}</button>`).join('');
  poeTxt('recorde', milhar(recorde()));
}
function pausar() { if (modo !== 'jogo') return; modo = 'pausa'; soltar(); $('c-auto').checked = salvo.auto; $('c-tremor').checked = salvo.tremor; $('v-musica').value = salvo.musica; $('v-efeitos').value = salvo.efeitos; mostrar('pausa'); Som.suspender(); }
function continuar() { modo = 'jogo'; mostrar(null); Som.iniciar(); }
function soltar() { for (const k in tecla) tecla[k] = false; clicando = false; dedo = null; mira = null; querBomba = false; }
function registrar() {
  const r = {pts:Math.round(j.pts), setor:j.setor + 1, volta:j.volta, nave:j.n.id, combo:j.maxCombo}, antes = recorde();
  if (r.pts) { salvo.tabela.push(r); salvo.tabela.sort((a, b) => b.pts - a.pts); salvo.tabela.length = min(5, salvo.tabela.length); } salvo.combo = max(salvo.combo, j.maxCombo); guardar(); return {r, antes, lugar:salvo.tabela.indexOf(r) + 1};
}
function telaFim(venceu) {
  soltar(); const {r, antes, lugar} = registrar(), novo = r.pts > antes;
  $('f-tit').textContent = venceu ? 'Enxame derrotado!' : 'Fim de voo'; $('f-pts').textContent = milhar(r.pts);
  const falta = antes - r.pts, pr = NAVES.find(n => n.setor && salvo.chefes < n.setor);
  $('f-msg').textContent = novo ? (antes ? `Novo recorde! ${milhar(r.pts - antes)} pontos acima do anterior.` : 'Primeiro recorde marcado!') : `Faltaram ${milhar(falta)} pontos para o recorde${lugar ? `. É o seu ${ORDEM[lugar]} melhor voo` : ''}.`;
  $('f-meta').textContent = venceu ? 'O enxame volta mais forte na próxima volta. Você continua com pontos, vidas e armas.' : j.setor || j.volta || !pr || salvo.chefes ? (pr ? `Vença o ${ORDEM[pr.setor]} chefão para liberar o ${pr.nome}.` : '') : `Vença o chefão da ${SETORES[0].nome} para liberar o Beija-flor.`;
  $('f-dados').innerHTML = [['Setor', `${r.setor}${j.volta ? `, volta ${j.volta + 1}` : ''}`], ['Inimigos', j.abates], ['Maior combo', j.maxCombo], ['Tiros raspados', j.raspoes]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('b-volta').hidden = !venceu; $('b-volta').classList.toggle('forte', venceu); $('b-denovo').classList.toggle('forte', !venceu);
  $('b-setor').hidden = venceu || !j.setor; $('b-setor').textContent = `Recomeçar no setor ${j.setor + 1}`;
  // os botões esperam um instante para o dedo no gatilho não pular a tela
  const bs = [...$('p-fim').querySelectorAll('button')]; bs.forEach(b => b.disabled = true); mostrar('fim'); setTimeout(() => { bs.forEach(b => b.disabled = false); if (aberto === 'fim') $('p-fim').querySelector('.forte').focus({preventScroll:true}); }, 700);
}
function acabar() { modo = 'fim'; Som.musica('fim'); hud(); telaFim(false); }
function vencer() { modo = 'vitoria'; Som.musica('vitoria'); hud(); telaFim(true); }
function proximaVolta() { // tira o registro parcial: a partida continua
  const i = salvo.tabela.findIndex(r => r.pts === Math.round(j.pts)); if (i >= 0) salvo.tabela.splice(i, 1); guardar(); j.volta++; j.setor = 0; j.inv = 120; modo = 'jogo'; mostrar(null); Som.iniciar(); irSetor(); anunciar(`Volta ${j.volta + 1}`, 'O enxame voltou mais forte', 160);
}
function montarRecordes() { $('lista').innerHTML = salvo.tabela.length ? salvo.tabela.map((r, i) => `<li><b>${i + 1}</b><img src="${img(NAVES.some(n => n.id === r.nave) ? r.nave : 'arara')}" alt=""><strong>${milhar(+r.pts || 0)}</strong><span>setor ${+r.setor || 1}${r.volta ? `, volta ${+r.volta + 1}` : ''}</span></li>`).join('') : '<li>Nenhuma partida ainda. A primeira já vale recorde.</li>'; $('l-combo').textContent = salvo.combo ? `Maior combo: ${salvo.combo} inimigos seguidos` : ''; }
function abrir(p) { voltar = aberto; if (p === 'recordes') montarRecordes(); mostrar(p); }
function fechar() { mostrar(voltar || (modo === 'titulo' ? 'titulo' : 'pausa')); }
function aplicarSom() { Som.volume(salvo.mudo ? {musica:0, efeitos:0} : {musica:salvo.musica, efeitos:salvo.efeitos}); $('b-som').setAttribute('aria-pressed', !salvo.mudo); $('b-som').setAttribute('aria-label', salvo.mudo ? 'Ligar som' : 'Desligar som'); $('b-som').classList.toggle('mudo', salvo.mudo); }
function mudo() { salvo.mudo = !salvo.mudo; aplicarSom(); guardar(); Som.iniciar(); }

const clique = (id, fn) => $(id).addEventListener('click', () => { Som.iniciar(); Som.fx('menu'); fn(); });
clique('b-jogar', () => comecar(setorIni)); clique('b-ajuda', () => abrir('ajuda')); clique('b-recordes', () => abrir('recordes'));
clique('b-continuar', continuar); clique('b-reiniciar', () => comecar(setorIni)); clique('b-sair', irTitulo); clique('b-ajuda2', () => abrir('ajuda'));
clique('b-denovo', () => comecar(setorIni)); clique('b-setor', () => comecar(j.setor)); clique('b-volta', proximaVolta); clique('b-menu', irTitulo);
$('b-pausa').addEventListener('click', () => modo === 'pausa' ? continuar() : pausar()); $('b-som').addEventListener('click', e => { mudo(); if (modo === 'jogo') e.currentTarget.blur(); });
document.querySelectorAll('.fecha').forEach(b => b.addEventListener('click', () => { Som.fx('menu'); fechar(); }));
$('naves').addEventListener('click', e => { const b = e.target.closest('[data-nave]'); if (!b) return; salvo.nave = b.dataset.nave; guardar(); Som.iniciar(); Som.fx('item'); montarTitulo(); $('naves').querySelector('[aria-pressed=true]').focus(); });
$('setores').addEventListener('click', e => { const b = e.target.closest('[data-setor]'); if (!b) return; setorIni = +b.dataset.setor; Som.iniciar(); Som.fx('menu'); montarTitulo(); $('setores').querySelector('[aria-pressed=true]').focus(); });
for (const [id, k] of [['v-musica', 'musica'], ['v-efeitos', 'efeitos']]) $(id).addEventListener('input', e => { salvo[k] = +e.target.value; salvo.mudo = false; aplicarSom(); guardar(); Som.iniciar(); if (k === 'efeitos') Som.fx('item'); });
for (const [id, k] of [['c-auto', 'auto'], ['c-tremor', 'tremor']]) $(id).addEventListener('change', e => { salvo[k] = e.target.checked; guardar(); });

// ---- teclado, mouse e toque
const MAPA = {ArrowLeft:'esq', KeyA:'esq', ArrowRight:'dir', KeyD:'dir', ArrowUp:'cima', KeyW:'cima', ArrowDown:'baixo', KeyS:'baixo', Space:'fogo', KeyZ:'fogo', ShiftLeft:'lento', ShiftRight:'lento'};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) return mudo();
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (aberto === 'ajuda' || aberto === 'recordes') fechar(); else if (modo === 'jogo') pausar(); else if (modo === 'pausa') continuar(); return e.preventDefault(); }
  if (modo === 'jogo') { if (MAPA[e.code]) { tecla[MAPA[e.code]] = true; e.preventDefault(); } if ((e.code === 'KeyX' || e.code === 'KeyB') && !e.repeat) querBomba = true; return; }
  if (e.code === 'KeyR' && modo === 'fim' && !$('b-denovo').disabled) return comecar(setorIni);
  if (aberto && /^Arrow/.test(e.code) && document.activeElement?.type !== 'range') { // setas também andam pelos menus
    const l = [...$('p-' + aberto).querySelectorAll('button:not(:disabled),input')].filter(b => b.offsetParent), i = l.indexOf(document.activeElement); if (l.length) { l[(i + (/Right|Down/.test(e.code) ? 1 : l.length - 1)) % l.length].focus(); e.preventDefault(); } }
});
addEventListener('keyup', e => { if (MAPA[e.code]) tecla[MAPA[e.code]] = false; });
const palco = $('palco'), ponto = e => { const r = tela.getBoundingClientRect(); return {x:(e.clientX - r.left) / r.width * LARG, y:(e.clientY - r.top) / r.height * ALT, k:LARG / r.width}; };
palco.addEventListener('pointerdown', e => {
  if (modo !== 'jogo' || e.target.closest('button')) return; if (e.pointerType !== 'mouse') e.preventDefault(); Som.iniciar();
  if (e.pointerType === 'mouse') { mira = ponto(e); }
  else if (!dedo) { dedo = {id:e.pointerId, x:e.clientX, y:e.clientY}; mira = {x:j.x, y:j.y}; }
  try { palco.setPointerCapture(e.pointerId); } catch {}
});
palco.addEventListener('pointermove', e => {
  if (modo !== 'jogo') return;
  if (e.pointerType === 'mouse') { if (e.movementX || e.movementY) mira = ponto(e); }
  else if (dedo && dedo.id === e.pointerId) { const k = ponto(e).k * 1.25, b = mira || j; mira = {x:lim(b.x + (e.clientX - dedo.x) * k, 9, LARG - 9), y:lim(b.y + (e.clientY - dedo.y) * k, 14, ALT - 12)}; dedo.x = e.clientX; dedo.y = e.clientY; }
});
const solta = e => { if (dedo && dedo.id === e.pointerId) { dedo = null; mira = null; } };
// no mouse, mousedown avisa cada botão mesmo com o outro apertado
palco.addEventListener('mousedown', e => { if (modo !== 'jogo' || e.target.closest('button') || e.sourceCapabilities?.firesTouchEvents) return; e.preventDefault(); if (e.button === 2) querBomba = true; else if (e.button === 0) clicando = true; });
addEventListener('mouseup', e => { if (e.button === 0) clicando = false; });
palco.addEventListener('pointerup', solta); palco.addEventListener('pointercancel', solta); palco.addEventListener('contextmenu', e => e.preventDefault());
$('bomba').addEventListener('pointerdown', e => { e.preventDefault(); if (modo === 'jogo') querBomba = true; }); $('bomba').addEventListener('click', e => { if (e.detail === 0 && modo === 'jogo') querBomba = true; });
addEventListener('blur', pausar); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); Som.suspender(); } else if (modo !== 'pausa') Som.iniciar(); });

// ---- tamanho e relógio
function ajustar() {
  const r = palco.getBoundingClientRect(), d = devicePixelRatio || 1; let e = min(r.width / LARG, r.height / ALT) * d; if (e >= 3 && floor(e) / e > .93) e = floor(e); e = max(.5, e / d);
  tela.style.width = LARG * e + 'px'; tela.style.height = ALT * e + 'px'; $('sobre').style.width = tela.style.width; $('sobre').style.height = tela.style.height; $('sobre').style.setProperty('--e', e);
}
new ResizeObserver(ajustar).observe(palco); ajustar();
let antes = 0, resto = 0;
function quadro(t) {
  requestAnimationFrame(quadro); resto += min(100, t - antes); antes = t; let n = 0;
  while (resto >= 1000 / 60 - .5) { resto = max(0, resto - 1000 / 60); if (n++ > 5) { resto = 0; break; }
    if (modo === 'jogo') { passo(); if (tAnun > 0 && --tAnun === 0) vazio($('anuncio')); if (tAviso > 0 && --tAviso === 0) vazio($('aviso')); }
    else if (modo === 'titulo') { q++; rolagem += .7; } }
  if (modo !== 'pausa') { pintar(); hud(); }
}
document.querySelectorAll('[data-spr]').forEach(i => { i.src = img(i.dataset.spr); });
{ const g = new Grade(16, 16); g.tx(1, 2, ['.....w', '....ww', 'wwwwww', 'wwwwww', 'wwwwww', 'wwwwww', '....ww', '.....w'].map(l => l)); g.li(9, 4, 10, 6, 1, 'w'); g.li(10, 6, 9, 8, 1, 'w'); g.li(11, 2, 13, 6, 1, 'w'); g.li(13, 6, 11, 10, 1, 'w'); $('i-som').src = g.canvas().toDataURL();
  const m = new Grade(16, 16); m.tx(1, 2, ['.....w', '....ww', 'wwwwww', 'wwwwww', 'wwwwww', 'wwwwww', '....ww', '.....w']); m.li(9, 3, 14, 8, 1, 'r'); m.li(14, 3, 9, 8, 1, 'r'); $('i-mudo').src = m.canvas().toDataURL();
  const p = new Grade(16, 16); p.li(4, 3, 4, 12, 3, 'w'); p.li(10, 3, 10, 12, 3, 'w'); $('i-pausa').src = p.canvas().toDataURL(); }
if (!NAVES.some(n => n.id === salvo.nave && (!n.setor || salvo.chefes >= n.setor))) salvo.nave = 'arara';
aplicarSom(); irTitulo(); requestAnimationFrame(t => { antes = t; quadro(t); });
