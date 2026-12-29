/* Três na Feira: telas, desenho do tabuleiro, animações e toque. */
'use strict';

const $ = id => document.getElementById(id);
const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = n => n.toLocaleString('pt-BR');

/* ---------- progresso ---------- */
const CHAVE = 'tresnafeira_progresso';
let prog = { v: 1, fases: {}, som: true, musica: true };
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g && g.fases) prog = Object.assign(prog, g); } catch (e) { /* sem armazenamento: joga sem salvar */ }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(prog)); } catch (e) { /* idem */ } };
const faseAtual = () => { let n = 1; while (prog.fases[n] && n < FASES.length) n++; return n; };
Som.op.som = prog.som; Som.op.musica = prog.musica;

/* ---------- novidades de cada fase ---------- */
const NOVAS = {
  trio: ['f0', 'Junte três', 'Troque duas frutas vizinhas para alinhar três iguais. Arraste, ou toque em uma e depois na outra.'],
  rolima: ['f0h', 'Fruta rolimã', 'Alinhe quatro frutas e ganhe uma rolimã. Ao combinar, ela sai rolando e limpa a linha ou a coluna das setas.'],
  estalo: ['f3b', 'Fruta estalo', 'Junte cinco em L ou em T. A fruta estalo limpa tudo em volta dela.'],
  sacola: ['s', 'Sacola de feira', 'Alinhe cinco iguais e ganhe a sacola. Troque com qualquer fruta para recolher todas daquele tipo.'],
  folha: ['l1', 'Folha de bananeira', 'Combine frutas em cima da folha para limpar. A folha escura precisa de duas vezes.'],
  caixote: ['x1', 'Caixote', 'Combine frutas ao lado do caixote para quebrar. Com ferragem, ele aguenta mais batidas.'],
  juntar: ['f4b', 'Junte duas especiais', 'Troque uma fruta especial com outra especial vizinha. O efeito é bem maior.'],
  rede: ['rede', 'Rede', 'Fruta na rede não sai do lugar. Use a fruta em uma combinação para soltar.'],
  melancia: ['m', 'Melancia', 'Ela não combina com nada. Limpe as frutas embaixo dela até a melancia chegar ao chão.'],
  formiga: ['a', 'Formigueiro', 'Combine ao lado para acabar com ele. Se uma jogada não acertar nenhum, as formigas se espalham.']
};

/* ---------- janelas ---------- */
let aoFechar = null, focoAntes = null;
function janela(html, fechar) {
  focoAntes = focoAntes || document.activeElement;
  $('janela').innerHTML = html; $('fundoJanela').hidden = true; void $('fundoJanela').offsetWidth; $('fundoJanela').hidden = false;
  aoFechar = fechar || null;
  $('janela').focus({ preventScroll: true });
}
function fecharJanela() { $('fundoJanela').hidden = true; aoFechar = null; if (focoAntes && focoAntes.isConnected) focoAntes.focus({ preventScroll: true }); focoAntes = null; }
const bt = (id, f) => $(id).addEventListener('click', () => { Som.ef('clique'); f(); });
const cartao = k => { const [i, t, p] = NOVAS[k]; return `<div class="nova">${svg(i)}<div><h3>${t}</h3><p>${p}</p></div></div>`; };
const listaMetas = ms => `<ul class="mt">${ms.map(m => `<li>${svg(METAS[m.tipo].icone(m))}<span>${METAS[m.tipo].texto(m)}</span></li>`).join('')}</ul>`;

function ajuda() {
  janela(`<h2 id="janelaTitulo">Como jogar</h2><div class="guia" tabindex="0">${Object.keys(NOVAS).map(cartao).join('')}</div><button class="bt" id="jOk">Entendi</button>`, fecharJanela);
  bt('jOk', fecharJanela);
}

/* ---------- troca de telas ---------- */
let tela = 'inicio';
function mostrar(t) {
  tela = t;
  for (const k of ['inicio', 'mapa', 'jogo']) $(k).hidden = k !== t;
  if (t === 'mapa') montarMapa(true);
  if (t !== 'jogo') P = null;
}
let larguraMapa = 0;
function montarMapa(rolar) {
  const W = $('mapa').clientWidth, atual = faseAtual(), t = trilha(W, prog.fases, atual);
  larguraMapa = W;
  $('trilha').style.height = t.H + 'px'; $('trilha').innerHTML = t.h;
  const tot = Object.values(prog.fases).reduce((s, f) => s + f.e, 0);
  $('totalEstrelas').innerHTML = `${svg('estrela')}<span>${tot} de ${FASES.length * 3}</span>`;
  if (rolar) $('mapa').scrollTop = t.nos[(ultima || atual) - 1].y - $('mapa').clientHeight * .5;
}
$('trilha').addEventListener('click', e => { const b = e.target.closest('.no'); if (b && !b.disabled) { Som.ef('clique'); abrirFase(+b.dataset.fase); } });

function abrirFase(n) {
  const f = FASES[n - 1];
  const metas = new Motor.Partida(f, 1).metas;
  janela(`<h2 id="janelaTitulo">Fase ${n}</h2>${f.dificil ? '<p><b>Fase difícil. Capriche nas frutas especiais.</b></p>' : ''}${listaMetas(metas)}<p>Você tem <b>${f.jogadas} jogadas</b>.</p>${f.nova ? cartao(f.nova) : ''}<button class="bt" id="jIr">Começar</button><button class="bt fino" id="jVolta">Voltar</button>`, sair);
  function sair() { fecharJanela(); if (tela === 'jogo') mostrar('mapa'); }
  bt('jIr', () => { fecharJanela(); comecar(n); });
  bt('jVolta', sair);
}

/* ---------- partida: estado da tela ---------- */
let P = null, nFase = 0, ultima = 0;
const cv = $('tabuleiro'), cx = cv.getContext('2d');
let T = 60, M = 20, dpr = 1, fundo = null, recorte = null;
let sprites = new Map(), folhas = [], efeitos = [], anims = [], depoisDe = [];
let agora = 0, ultimoT = 0, vel = 1, ocupado = false, sel = null, dica = null, parado = 0, cursor = null, tremor = 0;

const imagens = {}, prontas = {};
const carregando = Promise.all(Object.keys(PECAS).map(k => new Promise(ok => {
  const i = new Image(); i.onload = i.onerror = ok;
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 100 100">${PECAS[k]}</svg>`);
  imagens[k] = i;
})));
function rasterizar() {
  const px = Math.max(8, Math.round(T * dpr));
  for (const k in imagens) { const c = document.createElement('canvas'); c.width = c.height = px; try { c.getContext('2d').drawImage(imagens[k], 0, 0, px, px); } catch (e) { /* imagem não carregou */ } prontas[k] = c; }
}
const chaveDe = p => p.t === 'x' ? 'x' + Math.max(1, p.hp) : p.t !== 'f' ? p.t : p.esp === 's' ? 's' : 'f' + p.cor + (p.esp || '');
const novoSprite = (p, r, c) => ({ id: p.id, k: chaveDe(p), rede: p.rede, x: c, y: r, e: 1, ex: 1, ey: 1, rot: 0, a: 1 });
function sincronizar() {
  sprites = new Map();
  P.cada((p, r, c) => { if (p) sprites.set(p.id, novoSprite(p, r, c)); });
  folhas = P.cel.map(l => l.map(c => ({ n: c.folha, e: 1 })));
}
/* confere se a tela terminou igual às regras; em teste, diferença vira erro */
function conferir() {
  let n = 0, erros = 0;
  P.cada((p, r, c) => { if (!p) return; n++; const s = sprites.get(p.id); if (!s || s.k !== chaveDe(p) || Math.abs(s.x - c) > .01 || Math.abs(s.y - r) > .01) erros++; });
  if (n !== sprites.size) erros++;
  P.cel.forEach((l, r) => l.forEach((c, i) => { if (folhas[r][i].n !== c.folha) erros++; }));
  if (erros) { console.error('tela diferente das regras: ' + erros); sincronizar(); }
}

function medir() {
  if (!P) return;
  const a = $('area'), w = a.clientWidth, h = a.clientHeight;
  T = Math.max(22, Math.floor(Math.min(w / (P.C + .5), h / (P.L + .62), 92)));
  M = Math.round(T * .24);
  dpr = Math.min(3, window.devicePixelRatio || 1);
  const W = P.C * T + 2 * M, H = P.L * T + 2 * M + Math.round(T * .1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  rasterizar();
  fundo = document.createElement('canvas'); fundo.width = cv.width; fundo.height = cv.height;
  const f = fundo.getContext('2d'); f.scale(dpr, dpr);
  const cada = fn => P.cel.forEach((l, r) => l.forEach((c, i) => { if (!c.vazio) fn(M + i * T, M + r * T, r, i); }));
  const caixa = (x, y, w2, r2, cor) => { f.fillStyle = cor; f.beginPath(); f.roundRect(x - w2, y - w2, T + 2 * w2, T + 2 * w2, r2); f.fill(); };
  const g = M * .92;
  cada((x, y) => caixa(x, y + T * .09, g, g * 1.2, '#06264e'));
  cada((x, y) => caixa(x, y, g, g * 1.2, '#6d3f17'));
  cada((x, y) => caixa(x, y, g * .72, g, '#dfa05a'));
  cada((x, y) => caixa(x, y, g * .22, g * .5, '#6d3f17'));
  cada((x, y, r, c) => { f.fillStyle = (r + c) % 2 ? '#cfe6f3' : '#e2f1f9'; f.fillRect(x, y, T, T); });
  if (P.metas.some(m => m.tipo === 'melancia')) P.saidaDe.forEach((r, c) => {
    if (r < 0) return; const x = M + (c + .5) * T, y = M + (r + 1) * T + M * .12, q = T * .16;
    f.fillStyle = '#14702c'; f.beginPath(); f.moveTo(x - q, y); f.lineTo(x + q, y); f.lineTo(x, y + q); f.fill();
  });
  recorte = new Path2D(); cada((x, y) => recorte.rect(x - 1, y - 1, T + 2, T + 2));
}
window.addEventListener('resize', () => { if (P) medir(); if (tela === 'mapa' && $('mapa').clientWidth !== larguraMapa) montarMapa(true); });

/* ---------- relógio e animações ---------- */
const anima = (ms, f, atraso) => new Promise(ok => anims.push({ t: agora + (atraso || 0), ms, f, ok }));
const espera = ms => anima(ms, () => {});
const depois = (ms, f) => { depoisDe.push({ t: agora + ms, f }); };
const suave = k => k * k * (3 - 2 * k), volta = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);

function quadro(t) {
  requestAnimationFrame(quadro);
  const dt = Math.min(50, t - ultimoT) || 0; ultimoT = t;
  if (!P) return;
  if (!$('fundoJanela').hidden && !ocupado) { desenhar(); return; }
  agora += dt * vel;
  for (let i = 0; i < depoisDe.length; i++) if (depoisDe[i].t <= agora) { const d = depoisDe.splice(i--, 1)[0]; d.f(); }
  const vivos = [], acabou = [];
  for (const a of anims) {
    if (a.t > agora) { vivos.push(a); continue; }
    const k = Math.min(1, (agora - a.t) / a.ms); a.f(k);
    (k < 1 ? vivos : acabou).push(a);
  }
  anims = vivos; acabou.forEach(a => a.ok());
  if (!ocupado && !P.fim) { parado += dt; if (parado > 7000 && !dica) { dica = P.melhorLance(); } }
  tremor = Math.max(0, tremor - dt * .03);
  desenhar(dt * vel);
}

function peca(k, x, y, esc, rot, alfa, ex, ey) {
  const im = prontas[k]; if (!im) return;
  cx.save(); cx.translate(M + (x + .5) * T, M + (y + .5) * T);
  if (rot) cx.rotate(rot);
  cx.scale(esc * (ex || 1), esc * (ey || 1)); cx.globalAlpha = Math.max(0, Math.min(1, alfa));
  cx.drawImage(im, -T / 2, -T / 2, T, T); cx.restore();
}
function desenhar(dt) {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
  if (tremor && !calmo) cx.translate(Math.sin(agora * .09) * tremor, Math.cos(agora * .11) * tremor);
  cx.drawImage(fundo, 0, 0, fundo.width / dpr, fundo.height / dpr);
  folhas.forEach((l, r) => l.forEach((f, c) => { if (f.n) peca('l' + f.n, c, r, .98 * f.e, 0, 1); }));
  const marca = (p, cor) => { cx.strokeStyle = cor; cx.lineWidth = Math.max(3, T * .07); cx.beginPath(); cx.roundRect(M + p[1] * T + 2, M + p[0] * T + 2, T - 4, T - 4, T * .18); cx.stroke(); };
  cx.save(); cx.clip(recorte);
  const ordem = [...sprites.values()].sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const s of ordem) {
    let x = s.x, y = s.y, e = s.e * .9, rot = s.rot;
    if (s.k === 's' || s.k.length === 3) e *= calmo ? 1.04 : 1.04 + Math.sin(agora * .005 + s.id) * .035;
    if (dica && !ocupado) { const o = Math.max(0, Math.sin(agora * .008)) * .16; const i = dica.findIndex(p => p[0] === s.y && p[1] === s.x); if (i >= 0) { const q = dica[1 - i]; x += (q[1] - s.x) * o; y += (q[0] - s.y) * o; e *= 1.06; } }
    if (sel && !ocupado && sel[0] === s.y && sel[1] === s.x) { e *= 1.1; rot += calmo ? 0 : Math.sin(agora * .012) * .08; }
    peca(s.k, x, y, e, rot, s.a, s.ex, s.ey);
    if (s.rede) peca('rede', x, y, s.e * .98, 0, s.a * .85);
  }
  cx.restore();
  if (sel && !ocupado) marca(sel, '#c3150f');
  if (cursor && document.activeElement === cv) marca(cursor, '#0a2f5c');
  desenharEfeitos(dt || 0);
}

/* ---------- partículas e efeitos ---------- */
function espirro(x, y, cor, n, forte) {
  if (calmo) n = Math.ceil(n / 3);
  for (let i = 0; i < n && efeitos.length < 420; i++) {
    const a = Math.random() * 6.28, v = (.0018 + Math.random() * .004) * (forte || 1);
    efeitos.push({ t: 'gota', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .002, cor, r: .05 + Math.random() * .08, vida: 0, ms: 380 + Math.random() * 260 });
  }
}
function desenharEfeitos(dt) {
  const px = (x) => M + (x + .5) * T;
  efeitos = efeitos.filter(f => (f.vida += dt) < f.ms);
  for (const f of efeitos) {
    if (f.vida < 0) continue;
    const k = f.vida / f.ms;
    cx.save();
    if (f.t === 'gota') {
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += .000016 * dt;
      cx.fillStyle = f.cor; cx.globalAlpha = 1 - k * k; cx.beginPath(); cx.arc(px(f.x), px(f.y), T * f.r * (1 - k * .5), 0, 6.3); cx.fill();
    } else if (f.t === 'lasca') {
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += .00002 * dt;
      cx.translate(px(f.x), px(f.y)); cx.rotate(f.vida * f.g); cx.globalAlpha = 1 - k * k; cx.fillStyle = f.cor; cx.fillRect(-T * .13, -T * .04, T * .26, T * .08);
    } else if (f.t === 'rolo') {
      const d = k * 8.5, dx = f.dir === 'h' ? 1 : 0, dy = 1 - dx;
      cx.globalAlpha = .75 * (1 - k); cx.strokeStyle = '#fff'; cx.lineWidth = T * .42 * (1 - k * .5); cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(px(f.x - d * dx), px(f.y - d * dy)); cx.lineTo(px(f.x + d * dx), px(f.y + d * dy)); cx.stroke();
      cx.restore(); cx.save();
      if (f.cor >= 0) for (const s of [-1, 1]) peca('f' + f.cor, f.x + d * dx * s, f.y + d * dy * s, .85, d * s * 1.6, 1 - k * k);
    } else if (f.t === 'anel') {
      cx.globalAlpha = 1 - k; cx.strokeStyle = f.cor; cx.lineWidth = T * .3 * (1 - k); cx.beginPath(); cx.arc(px(f.x), px(f.y), T * f.raio * (1 - Math.pow(1 - k, 3)), 0, 6.3); cx.stroke();
    } else if (f.t === 'raio') {
      const a = Math.min(1, k * 2.2), b = Math.max(0, k * 2.2 - 1.2);
      const pt = q => { const c = Math.sin(q * Math.PI) * .5; return [px(f.x + (f.x2 - f.x) * q + c * f.lado), px(f.y + (f.y2 - f.y) * q - c)]; };
      cx.strokeStyle = f.cor; cx.lineWidth = T * .1; cx.lineCap = 'round'; cx.beginPath();
      for (let i = 0; i <= 10; i++) { const p = pt(b + (a - b) * i / 10); i ? cx.lineTo(...p) : cx.moveTo(...p); } cx.stroke();
    } else if (f.t === 'texto') {
      cx.globalAlpha = k > .6 ? (1 - k) / .4 : 1; cx.font = `800 ${T * f.tam}px Grandstander,"Trebuchet MS",sans-serif`; cx.textAlign = 'center'; cx.lineJoin = 'round';
      const x = Math.max(T * .9, Math.min(cv.width / dpr - T * .9, px(f.x))), y = Math.max(T * .5, px(f.y - k * .7));
      cx.lineWidth = T * .14; cx.strokeStyle = '#0a2f5c'; cx.strokeText(f.txt, x, y); cx.fillStyle = '#fff'; cx.fillText(f.txt, x, y);
    }
    cx.restore();
  }
}
let gritoT = 0;
function gritar(txt) { const g = $('grito'); g.textContent = txt; g.classList.remove('vai'); void g.offsetWidth; g.classList.add('vai'); gritoT = agora; }

/* ---------- painel ---------- */
function montarPainel() {
  $('nomeFase').textContent = 'Fase ' + nFase;
  $('metas').innerHTML = P.metas.map(m => `<li aria-label="${METAS[m.tipo].texto(m)}">${svg(METAS[m.tipo].icone(m))}<span></span></li>`).join('');
  const [e2, e3] = P.fase.estrelas;
  $('barra').innerHTML = `<i></i>` + svg('estrela').replace('<svg', `<svg style="left:${e2 / e3 * 100}%"`) + svg('estrela').replace('<svg', '<svg style="left:100%"');
  painel(P.placar());
}
let faltasAntes = [];
function painel(pl) {
  $('numJogadas').textContent = pl.jogadas;
  document.querySelector('.jogadas').classList.toggle('fim', pl.jogadas <= 5 && pl.jogadas > 0 && !P.fim);
  $('numPontos').textContent = num(pl.pontos);
  pl.faltas.forEach((n, i) => {
    const li = $('metas').children[i];
    li.lastChild.textContent = n > 0 ? num(n) : 'Feito';
    li.classList.toggle('feita', n <= 0);
    if (faltasAntes[i] !== n) { li.classList.remove('pulo'); void li.offsetWidth; li.classList.add('pulo'); }
  });
  faltasAntes = pl.faltas;
  const [e2, e3] = P.fase.estrelas, b = $('barra');
  b.firstChild.style.width = Math.min(100, pl.pontos / e3 * 100) + '%';
  b.children[1].classList.toggle('on', pl.pontos >= e2); b.children[2].classList.toggle('on', pl.pontos >= e3);
}

/* ---------- tocar os passos que o motor devolveu ---------- */
const D = 34;
const PASSOS = {
  async troca(p) {
    const a = acha(p.a), b = acha(p.b); b.z = 1;
    painel(p.placar); Som.ef('troca');
    await anima(150, k => { const q = suave(k); mover(a, p.a, p.b, q); mover(b, p.b, p.a, q); });
    b.z = 0;
  },
  async limpa(p) {
    let fim = 0;
    const paraOnde = new Map(); p.criados.forEach(n => n.de.forEach(id => paraOnde.set(id, n)));
    if (p.removidos.length && !p.efeitos.length) Som.ef('combina', p.cascata);
    else if (p.removidos.length) Som.ef('combina', p.cascata + 2);
    for (const x of p.removidos) {
      const s = sprites.get(x.id), t = x.d * D, n = paraOnde.get(x.id); fim = Math.max(fim, t + 210);
      if (!s) continue;
      depois(t, () => { s.rede = 0; espirro(x.c, x.r, x.cor >= 0 ? SUMOS[x.cor] : '#ffd400', n ? 3 : 8); if (x.rede) lascas(x.c, x.r, '#ffffff', 6); });
      const e0 = s.e;
      anima(210, k => {
        if (n && !x.esp) { const q = suave(k); s.x = x.c + (n.c - x.c) * q; s.y = x.r + (n.r - x.r) * q; s.e = e0 * (1 - k * .5); if (k === 1) s.e = 0; }
        else s.e = e0 * (k < .3 ? 1 + k * .7 : 1.21 * (1 - (k - .3) / .7));
      }, t).then(() => sprites.delete(x.id));
    }
    for (const e of p.efeitos) {
      const t = e.d * D;
      if (e.tipo === 'h' || e.tipo === 'v') { fim = Math.max(fim, t + 300); depois(t, () => { Som.ef('rolima'); efeitos.push({ t: 'rolo', dir: e.tipo, x: e.c, y: e.r, cor: e.cor, vida: 0, ms: 9 * D + 60 }); }); }
      else if (e.tipo === 'b') { fim = Math.max(fim, t + 320); depois(t, () => { Som.ef('estalo'); tremor = 5 + e.raio * 2; efeitos.push({ t: 'anel', x: e.c, y: e.r, raio: e.raio + .9, cor: '#ffd400', vida: 0, ms: 380 }, { t: 'anel', x: e.c, y: e.r, raio: e.raio + .4, cor: '#fff', vida: -60, ms: 340 }); espirro(e.c, e.r, '#ffd400', 18, 1.7); }); }
      else if (e.tipo === 's') { fim = Math.max(fim, t + 420); depois(t, () => { Som.ef('sacola'); e.alvos.forEach(([r, c], i) => efeitos.push({ t: 'raio', x: e.c, y: e.r, x2: c, y2: r, lado: i % 2 ? 1 : -1, cor: SUMOS[e.cor] || '#fff', vida: 0, ms: 380 })); }); }
      else { fim = Math.max(fim, 700); depois(t, () => { Som.ef('estalo'); Som.ef('sacola'); tremor = 12; for (let i = 0; i < 3; i++) efeitos.push({ t: 'anel', x: e.c, y: e.r, raio: 9, cor: ['#ffd400', '#fff', '#f0402c'][i], vida: -i * 110, ms: 640 }); }); }
    }
    for (const x of p.batidos) {
      const s = sprites.get(x.id), t = x.d * D; fim = Math.max(fim, t + 180); if (!s) continue;
      depois(t, () => {
        Som.ef(x.t === 'x' ? 'caixote' : 'formiga'); lascas(x.c, x.r, x.t === 'x' ? '#d99a55' : '#8a5426', x.hp > 0 ? 5 : 10);
        if (x.t === 'x' && x.hp > 0) { s.k = 'x' + x.hp; anima(170, k => { s.rot = Math.sin(k * 12) * .12 * (1 - k); }); }
        else anima(150, k => { s.e = 1 - k; }).then(() => sprites.delete(x.id));
      });
    }
    for (const x of p.folhas) {
      const t = x.d * D + 60; fim = Math.max(fim, t + 160);
      depois(t, () => { Som.ef('folha'); espirro(x.c, x.r, '#7cc45f', 5); const f = folhas[x.r][x.c]; anima(140, k => { f.e = 1 - k * .5; }).then(() => { f.n = x.n; f.e = 1; }); });
    }
    if (p.criados.length) { fim = Math.max(fim, 340); depois(190, () => { Som.ef('criou'); for (const n of p.criados) { const s = novoSprite({ ...n, t: 'f' }, n.r, n.c); s.z = 2; s.e = .4; sprites.set(n.id, s); efeitos.push({ t: 'anel', x: n.c, y: n.r, raio: 1, cor: '#fff', vida: 0, ms: 300 }); anima(200, k => { s.e = .4 + .6 * volta(k); }).then(() => { s.z = 0; }); } }); }
    const cs = p.removidos.concat(p.batidos);
    if (p.ganho && cs.length) {
      const q = cs.reduce((a, b) => [a[0] + b.c / cs.length, a[1] + b.r / cs.length], [0, 0]);
      efeitos.push({ t: 'texto', txt: num(p.ganho), x: q[0], y: q[1], tam: Math.min(.8, .4 + p.ganho / 3000), vida: 0, ms: 850 });
    }
    if (p.cascata > 2 && agora - gritoT > 900) gritar(['Boa!', 'Que beleza!', 'Arretado!', 'Eita, freguês!'][Math.min(3, p.cascata - 3)]);
    await espera(fim * .92);
    painel(p.placar);
    await espera(fim * .08 + 10);
  },
  async cai(p) {
    if (!p.movs.length) return;
    const tempos = [0]; for (let i = 0; i <= p.ticks; i++) tempos.push(tempos[i] + Math.max(46, 92 - i * 13));
    for (const n of p.novos) { const s = novoSprite(n, n.r, n.c); s.a = 0; sprites.set(n.id, s); }
    const fins = [];
    for (const m of p.movs) {
      const s = sprites.get(m.id); if (!s) continue;
      const t0 = m.passos[0][0], tf = m.passos[m.passos.length - 1][0];
      fins.push(anima(tempos[tf + 1] - tempos[t0], k => {
        const t = tempos[t0] + k * (tempos[tf + 1] - tempos[t0]); s.a = 1;
        let de = m.de, j = 0;
        while (j < m.passos.length - 1 && tempos[m.passos[j][0] + 1] <= t) { de = [m.passos[j][1], m.passos[j][2]]; j++; }
        const [tk, r, c] = m.passos[j], q = Math.max(0, Math.min(1, (t - tempos[tk]) / (tempos[tk + 1] - tempos[tk])));
        s.x = de[1] + (c - de[1]) * q; s.y = de[0] + (r - de[0]) * q;
      }, tempos[t0]).then(() => { if (!calmo) anima(170, k => { const o = Math.sin(k * Math.PI) * .13 * (1 - k * .4); s.ex = 1 + o; s.ey = 1 - o; }); }));
    }
    await Promise.all(fins);
    await espera(50);
  },
  async entrega(p) {
    Som.ef('melancia');
    await Promise.all(p.saiu.map(x => { const s = sprites.get(x.id); espirro(x.c, x.r, '#3fa744', 14); efeitos.push({ t: 'texto', txt: '500', x: x.c, y: x.r, tam: .6, vida: 0, ms: 850 }); return anima(300, k => { s.y = x.r + k * k * 1.1; s.a = 1 - k * .4; }).then(() => sprites.delete(x.id)); }));
    painel(p.placar);
  },
  async cresce(p) {
    Som.ef('formiga');
    const v = sprites.get(p.sai), s = novoSprite({ id: p.id, t: 'a' }, ...p.de); s.e = .5; sprites.set(p.id, s);
    await anima(220, k => { s.x = p.de[1] + (p.c - p.de[1]) * k; s.y = p.de[0] + (p.r - p.de[0]) * k; s.e = .5 + k * .5; v.e = 1 - k; });
    sprites.delete(p.sai); painel(p.placar);
  },
  async transforma(p) {
    Som.ef('criou');
    if (p.placar) depois(p.lista.length * 45, () => painel(p.placar));
    await Promise.all(p.lista.map((x, i) => { const s = sprites.get(x.id); if (p.de) efeitos.push({ t: 'raio', x: p.de[1], y: p.de[0], x2: x.c, y2: x.r, lado: 1, cor: '#ffd400', vida: -i * 25, ms: 300 }); return anima(220, k => { if (k > .4) s.k = chaveDe({ ...x, t: 'f' }); s.e = 1 + Math.sin(k * Math.PI) * .3; }, i * 45); }));
    await espera(120);
  },
  async embaralha(p) {
    gritar('Embaralhando!'); await espera(350); Som.ef('rolima');
    await Promise.all(p.lista.map(x => { const s = sprites.get(x.id), x0 = s.x, y0 = s.y; return anima(520, k => { const q = suave(k); s.x = x0 + (x.c - x0) * q; s.y = y0 + (x.r - y0) * q; s.rot = q * 6.283; s.e = 1 - Math.sin(k * Math.PI) * .35; if (k > .5) s.k = chaveDe({ ...x, t: 'f' }); if (k === 1) s.rot = 0; }); }));
  },
  async xepa(p) { painel(p.placar); gritar(p.sobra ? 'Hora da xepa!' : 'Conseguiu!'); Som.ef('xepa'); await espera(900); },
  async fim(p) { painel(p.placar); await espera(200); }
};
const acha = p => { for (const s of sprites.values()) if (s.x === p[1] && s.y === p[0]) return s; };
const mover = (s, a, b, k) => { s.x = a[1] + (b[1] - a[1]) * k; s.y = a[0] + (b[0] - a[0]) * k; };
function lascas(x, y, cor, n) { for (let i = 0; i < n && efeitos.length < 420; i++) efeitos.push({ t: 'lasca', x, y, vx: (Math.random() - .5) * .008, vy: -Math.random() * .006, g: (Math.random() - .5) * .03, cor, vida: 0, ms: 480 + Math.random() * 200 }); }

async function tentar(a, b) {
  if (ocupado || !P || P.fim) return;
  const jogo = P;
  sel = null; dica = null; parado = 0;
  if (!P.podeTrocar(a, b)) { Som.ef('erro'); return; }
  ocupado = true;
  const res = P.jogar(a, b);
  if (!res.valido) {
    const s = acha(a), q = acha(b); Som.ef('troca');
    await anima(120, k => { mover(s, a, b, suave(k)); mover(q, b, a, suave(k)); });
    Som.ef('erro');
    await anima(140, k => { mover(s, b, a, suave(k)); mover(q, a, b, suave(k)); });
  } else {
    for (const p of res.passos) { await PASSOS[p.k](p); if (P !== jogo) return; }
    conferir();
  }
  if (P !== jogo) return;
  vel = 1; parado = 0; ocupado = false;
  if (P.fim) terminar();
}

/* ---------- começo e fim da fase ---------- */
function comecar(n, semente) {
  nFase = ultima = n;
  P = null; mostrar('jogo');
  P = new Motor.Partida(FASES[n - 1], semente);
  anims = []; efeitos = []; depoisDe = []; sel = dica = cursor = null; ocupado = true; vel = 1; parado = 0; tremor = 0; faltasAntes = [];
  montarPainel(); medir(); sincronizar();
  const jogo = P;
  const cai = [...sprites.values()].map(s => { const y = s.y; s.y = y - 10; return anima(420, k => { s.y = y - 10 * Math.pow(1 - k, 2); }, (P.L - y) * 28 + s.x * 14); });
  Promise.all(cai).then(() => { if (P === jogo) ocupado = false; });
}
function terminar() {
  const n = nFase, ganhou = P.fim === 'venceu', pontos = P.pontos, e = P.estrelas();
  if (ganhou) {
    const antes = prog.fases[n] || { e: 0, p: 0 };
    prog.fases[n] = { e: Math.max(e, antes.e), p: Math.max(pontos, antes.p) }; salvar();
    const ultimaFase = n === FASES.length, falta = e < 3 ? P.fase.estrelas[e - 1] - pontos : 0;
    if (!ultimaFase) ultima = n + 1;
    janela(`<h2 id="janelaTitulo">${ultimaFase ? 'Você fechou a feira!' : 'Banca limpa!'}</h2><div class="estrelas" role="img" aria-label="${e} de 3 estrelas">${[1, 2, 3].map(i => svg('estrela', i <= e ? 'on' : '').replace('<svg', `<svg style="animation-delay:${i * .28}s"`)).join('')}</div><b class="numero">${num(pontos)}</b><p>${pontos > antes.p && antes.p ? 'Seu novo recorde nesta fase. ' : ''}${falta > 0 ? `Faltaram ${num(falta)} pontos para a próxima estrela.` : 'Três estrelas, serviço completo.'}</p>${ultimaFase ? '<p>As 40 fases estão vencidas. Volte ao mapa para buscar as estrelas que faltam.</p>' : `<button class="bt" id="jProx">Próxima fase</button>`}<div class="linha"><button class="bt fino" id="jDeNovo">Jogar de novo</button><button class="bt fino" id="jMapa">Mapa</button></div>`);
    Som.ef('vitoria'); for (let i = 1; i <= e; i++) setTimeout(() => Som.ef('estrela', i), 280 * i + 120);
    if (!ultimaFase) bt('jProx', () => { mostrar('mapa'); abrirFase(n + 1); });
  } else {
    const falta = P.metas.filter(m => m.falta > 0);
    janela(`<h2 id="janelaTitulo">Acabaram as jogadas</h2><p>Nesta banca ainda falta:</p><ul class="mt">${falta.map(m => `<li>${svg(METAS[m.tipo].icone(m))}<span>${m.tipo === 'pontos' ? num(m.falta) + ' pontos' : 'Mais ' + num(m.falta)}</span></li>`).join('')}</ul><button class="bt" id="jDeNovo">Tentar de novo</button><button class="bt fino" id="jMapa">Mapa</button>`);
    Som.ef('derrota');
  }
  bt('jDeNovo', () => { fecharJanela(); comecar(n); });
  bt('jMapa', () => { fecharJanela(); mostrar('mapa'); });
}
function pausar() {
  if (!P || ocupado) return;
  janela(`<h2 id="janelaTitulo">Pausa</h2>${listaMetas(P.metas)}<button class="bt" id="jSegue">Continuar</button><div class="linha"><button class="bt fino" id="jMus"></button><button class="bt fino" id="jDeNovo">Recomeçar</button><button class="bt fino" id="jSai">Sair da fase</button></div>`, fecharJanela);
  const rot = () => { $('jMus').textContent = Som.op.musica ? 'Música: ligada' : 'Música: desligada'; }; rot();
  bt('jSegue', fecharJanela);
  bt('jMus', () => { prog.musica = !Som.op.musica; Som.muda('musica', prog.musica); salvar(); rot(); });
  bt('jDeNovo', () => { fecharJanela(); comecar(nFase); });
  bt('jSai', () => { fecharJanela(); mostrar('mapa'); });
}

/* ---------- mouse, toque e teclado ---------- */
let toque = null;
function celula(e) {
  const b = cv.getBoundingClientRect(), c = Math.floor((e.clientX - b.left - M) / T), r = Math.floor((e.clientY - b.top - M) / T);
  return P && r >= 0 && c >= 0 && r < P.L && c < P.C && !P.cel[r][c].vazio ? [r, c] : null;
}
const vizinhas = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
cv.addEventListener('pointerdown', e => {
  if (!P) return;
  cursor = null;
  if (ocupado) { if (P.fim) vel = 3; return; }
  parado = 0; dica = null;
  const p = celula(e); if (!p) { sel = null; return; }
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro simulado */ }
  if (sel && vizinhas(sel, p)) { const a = sel; tentar(a, p); return; }
  const mesma = sel && sel[0] === p[0] && sel[1] === p[1];
  if (!P.movel(P.g[p[0]][p[1]])) { sel = null; Som.ef('erro'); return; }
  sel = p; toque = { p, x: e.clientX, y: e.clientY, mesma }; Som.ef('clique');
});
cv.addEventListener('pointermove', e => {
  if (!toque || ocupado) return;
  const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < T * .38) return;
  const p = toque.p, q = Math.abs(dx) > Math.abs(dy) ? [p[0], p[1] + Math.sign(dx)] : [p[0] + Math.sign(dy), p[1]];
  toque = null; tentar(p, q);
});
cv.addEventListener('pointerup', () => { if (toque && toque.mesma) sel = null; toque = null; });
cv.addEventListener('pointercancel', () => { toque = null; sel = null; });
cv.addEventListener('keydown', e => {
  const s = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (!P || ocupado || (!s && e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault(); parado = 0; dica = null;
  if (!cursor) { cursor = [Math.floor(P.L / 2), 3]; return; }
  if (!s) { sel = sel ? null : P.movel(P.g[cursor[0]][cursor[1]]) ? cursor.slice() : null; return; }
  const q = [cursor[0] + s[0], cursor[1] + s[1]];
  if (q[0] < 0 || q[1] < 0 || q[0] >= P.L || q[1] >= P.C) return;
  if (sel) tentar(sel, q);
  cursor = q;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !$('fundoJanela').hidden) {
    const f = [...$('janela').querySelectorAll('button')], a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === $('janela'))) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  if (e.key !== 'Escape') return;
  if (!$('fundoJanela').hidden) { if (aoFechar) aoFechar(); } else if (tela === 'jogo') pausar();
});

/* ---------- botões fixos ---------- */
function botoesSom() { document.querySelectorAll('.js-som').forEach(b => { b.innerHTML = svg(Som.op.som ? 'som' : 'mudo'); b.setAttribute('aria-pressed', Som.op.som); }); }
document.querySelectorAll('.js-som').forEach(b => b.addEventListener('click', () => { prog.som = !Som.op.som; Som.muda('som', prog.som); salvar(); botoesSom(); Som.ef('clique'); }));
document.querySelectorAll('.js-inicio').forEach(b => { b.innerHTML = svg('voltar'); b.addEventListener('click', () => { Som.ef('clique'); mostrar('inicio'); }); });
$('btPausa').innerHTML = svg('pausa'); $('btDica').innerHTML = svg('dica') + '<span>Dica</span>';
bt('btPausa', pausar);
bt('btDica', () => { if (P && !ocupado) { sel = null; dica = P.melhorLance(); } });
bt('btAjuda', ajuda);
bt('btJogar', () => { ultima = 0; mostrar('mapa'); if (!prog.fases[1]) abrirFase(1); });
document.addEventListener('pointerdown', () => Som.acorda(), true);
document.addEventListener('keydown', () => Som.acorda(), true);

botoesSom();
$('banca').innerHTML = bancaAbertura();
carregando.then(() => { if (P) medir(); });
requestAnimationFrame(quadro);

/* usado só nos testes automáticos */
window.tresNaFeira = { partida: () => P, ocupado: () => ocupado, comecar, tentar, sprites: () => sprites, rapido: v => { vel = v; }, geo: () => ({ T, M }) };
