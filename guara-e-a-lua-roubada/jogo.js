// Tela, câmera, controles, menus e progresso. As regras ficam em mundo.js e as fases em fases.js.
(() => {
const $ = i => document.getElementById(i), A = Arte, CHAVE = 'guara_progresso';
FASES.forEach(montarFase);
const TOTAL_CACOS = FASES.reduce((s, f) => s + f.caquinhos.length, 0), TOTAL_MOEDAS = FASES.reduce((s, f) => s + f.moedas, 0);
const LENCOS = [
  {nome:'Vermelho', cor:['#d8324a','#9c1f45'], tem:() => true, como:'O lenço de sempre.'},
  {nome:'Azul', cor:['#3f8fe0','#275aa8'], tem:t => t.moedas >= 50, como:'Junte 50 moedas somando as fases.'},
  {nome:'Verde', cor:['#4fb84a','#2c7a3c'], tem:t => t.cacos >= 9, como:'Ache 9 cacos da lua.'},
  {nome:'Dourado', cor:['#ffd23e','#c98a1e'], tem:t => t.moedas >= 140, como:'Junte 140 moedas somando as fases.'},
  {nome:'Luar', cor:['#eef4ff','#9db4dc'], tem:t => t.cacos >= TOTAL_CACOS, como:`Ache todos os ${TOTAL_CACOS} cacos da lua.`}
];
let S = {f:{}, lenco:0, mudo:false, musica:.6, efeitos:.8, mortes:0, final:false};
try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d && typeof d === 'object') S = {...S, ...d, f: d.f || {}}; } catch {}
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {} };
const somas = () => { let moedas = 0, cacos = 0; for (const k in S.f) { moedas += S.f[k].moedas || 0; cacos += (S.f[k].cacos || []).filter(Boolean).length; } return {moedas, cacos}; };
const liberada = n => n === 1 || !!S.f[n - 1];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- controles ----------
const TECLAS = {ArrowLeft:'e', KeyA:'e', ArrowRight:'d', KeyD:'d', ArrowDown:'baixo', KeyS:'baixo', ArrowUp:'pulo', KeyW:'pulo', Space:'pulo', KeyZ:'pulo', KeyK:'pulo'};
const teclas = new Set(), dedos = new Map(), toques = new Set(); // toques: apertos curtos demais para caber num passo
let robo = null; // usado nos testes: função que devolve as teclas de cada passo
const segura = n => { for (const c of teclas) if (TECLAS[c] === n) return true; for (const v of dedos.values()) if (v === n) return true; return toques.has(n); };
const entrada = () => { if (robo) return robo() || {}; const k = {e: segura('e'), d: segura('d'), pulo: segura('pulo'), baixo: segura('baixo')}; toques.clear(); return k; };
const soltaTudo = () => { teclas.clear(); dedos.clear(); toques.clear(); document.querySelectorAll('#toque .on').forEach(b => b.classList.remove('on')); };

// ---------- tela ----------
const tela = $('tela'), ctx = tela.getContext('2d'), palco = $('palco'); let VW = 320, VH = 184;
const [sombra, sx] = A.novo(8, 8);
function medir() {
  const d = devicePixelRatio || 1, r = palco.getBoundingClientRect(), W = r.width * d, H = r.height * d; if (!W || !H) return;
  const s = Math.max(1, Math.floor(Math.min(H / 184, W / 232)));
  VW = Math.min(480, Math.ceil(W / s)); VH = Math.min(272, Math.ceil(H / s));
  if (modo === 'jogo' || modo === 'pausa' || modo === 'fim') { VW = Math.min(VW, m.f.w * 16); VH = Math.min(VH, m.f.h * 16); }
  if (VW & 1) VW--; if (tela.width !== VW || tela.height !== VH) { tela.width = VW; tela.height = VH; sombra.width = VW; sombra.height = VH; }
  tela.style.width = VW * s / d + 'px'; tela.style.height = VH * s / d + 'px'; ctx.imageSmoothingEnabled = false;
}
let modo = 'titulo', m = null, n = 1, camada = null, fundos = {}, cam = {x: 0, y: 0, lado: 0}, part = [], treme = 0, clarao = 0, passada = 0, heroi = A.heroi(LENCOS[0].cor), molas = new Map(), q = 0, fimT = 0, hud = '', dica = '', avisado = 0;
const pegaFundo = k => fundos[k] ||= A.fundo(k);
const PAINEIS = {titulo:'p-titulo', mapa:'p-mapa', pausa:'p-pausa', fim:'p-fim', final:'p-final'};
function ir(novoModo) {
  modo = novoModo; document.body.dataset.modo = modo; soltaTudo();
  for (const k in PAINEIS) $(PAINEIS[k]).hidden = k !== modo;
  const joga = modo === 'jogo' || modo === 'pausa' || modo === 'fim';
  $('placar').hidden = !joga; $('b-pausa').hidden = modo !== 'jogo'; $('chefe').hidden = !(joga && m?.chefe); if (!joga) { $('dica').hidden = true; $('faixa').hidden = true; }
  mostraToque(); medir();
  const foco = {titulo:'b-jogar', pausa:'b-voltar', fim:'b-proxima', final:'b-final', mapa:'b-fase'}[modo];
  if (foco) $(foco).focus({preventScroll: true}); else tela.focus({preventScroll: true});
}
let usaToque = matchMedia('(pointer: coarse)').matches;
function mostraToque() { document.querySelector('.teclas').hidden = usaToque; $('toque').hidden = !(usaToque && modo === 'jogo'); }

function comecar(k) {
  n = k; const f = FASES[n - 1]; m = new Mundo(f); camada = A.pintarFase(f); part = []; molas.clear(); fimT = 0; hud = ''; treme = 0; avisado = 0;
  heroi = A.heroi(LENCOS[S.lenco].cor); cam = {x: m.p.x - 100, y: m.p.y - 100, lado: 0}; ir('jogo'); camera(true); Som.musica(f.musica); placar();
  $('faixa').children[0].textContent = f.nome; $('faixa').children[1].textContent = f.ideia; $('faixa').hidden = false; clearTimeout(comecar.t); comecar.t = setTimeout(() => $('faixa').hidden = true, 2200);
}
const f_ = p => p.mola && p.vy < -1; // no cogumelo a tela sobe junto
function camera(ja) {
  const p = m.p, W = m.f.w * 16, H = m.f.h * 16; cam.lado += (p.dir * VW * .09 - cam.lado) * (ja ? 1 : .035);
  const ax = p.x + 5 + cam.lado - VW / 2, foco = usaToque && innerWidth > innerHeight ? .53 : .56, y0 = p.y - cam.y;
  // a altura só acompanha quando ele pisa em algum lugar ou chega perto da borda, para o pulo não balançar a tela
  if (ja || p.chao || p.vento || f_(p) || y0 < VH * .2 || y0 > VH * .66) cam.alvo = p.y - VH * foco;
  const ay = cam.alvo ?? 0, d = ja ? 1 : m.f.sobe ? .14 : .1;
  cam.x += (ax - cam.x) * (ja ? 1 : .16); if (ja || Math.abs(ay - cam.y) > 6) cam.y += (ay - cam.y) * d;
  cam.x = Math.max(0, Math.min(W - VW, cam.x)); cam.y = Math.max(0, Math.min(H - VH, cam.y));
}

// ---------- partículas e eventos ----------
function solta(x, y, qtd, cores, forca = 1.4, o = {}) { for (let i = 0; i < qtd; i++) { const a = Math.random() * 6.28, v = Math.random() * forca; part.push({x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy ?? -.6), g: o.g ?? .08, vai: (o.vai || 26) + Math.random() * 14 | 0, t: o.t || 1 + (Math.random() * 2 | 0), c: cores[Math.random() * cores.length | 0]}); } if (part.length > 260) part.splice(0, part.length - 260); }
const PO = () => { const M = A.MUNDOS[m.f.mundo]; return [M.topo, M.clara, '#fff0d6']; };
function evento([t, x, y, extra]) {
  if (t === 'fim') { fimT = 1; Som.fx('fim'); solta(x, y, 40, ['#fff', '#c8fbff', '#ffd23e'], 2.6, {vai: 50}); registrar(); return; }
  Som.fx(t);
  if (t === 'moeda') solta(x, y, 6, ['#ffd23e', '#fff3a0'], 1.2, {g: 0, vy: 0, vai: 12});
  else if (t === 'caco') solta(x, y, 22, ['#fff', '#bfe9ff', '#6fa8dc'], 2, {g: .02, vai: 34});
  else if (t === 'vida' || t === 'poste') solta(x, y, 14, ['#ffb03a', '#fff6c0', '#ff8a7a'], 1.6);
  else if (t === 'pulo' || t === 'pouso') solta(x, y, 5, PO(), .9, {vy: -.3, vai: 12});
  else if (t === 'impacto') { solta(x, y, 12, PO(), 1.8); treme = 5; }
  else if (t === 'quebra') { solta(x, y, 16, [A.MUNDOS[m.f.mundo].terra, A.MUNDOS[m.f.mundo].escura, A.MUNDOS[m.f.mundo].clara], 2, {t: 3}); treme = 5; }
  else if (t === 'pisa') solta(x, y, 14, ['#fff', '#ffd23e', '#fff0d6'], 1.9);
  else if (t === 'dano' || t === 'morte') { solta(x, y, t === 'dano' ? 10 : 26, ['#f7a14e', '#d8324a', '#fff0d6'], 2); treme = 8; }
  else if (t === 'mola' || t === 'molona') molas.set(extra, 16);
  else if (t === 'baque' || t === 'raio') { solta(x, y, 18, ['#fff3a0', ...PO()], 2.2); treme = 10; if (t === 'raio') clarao = 5; }
  else if (t === 'chefeDano') { solta(x, y, 24, ['#2a1f33', '#fff0d6', '#ffd23e'], 2.6); treme = 8; }
  else if (t === 'chefeMorre') { solta(x, y, 60, ['#fffbe0', '#ffd23e', '#2a1f33'], 3.4, {vai: 60}); treme = 20; clarao = 8; }
  else if (t === 'renasce') { camera(true); part = []; avisado = 0; }
}
function registrar() {
  const a = S.f[n] || {moedas: 0, cacos: [], tempo: 0}, f = m.f;
  S.f[n] = {moedas: Math.max(a.moedas, m.moedas), cacos: f.caquinhos.map((i, k) => a.cacos[k] || m.cacos.has(i) ? 1 : 0), tempo: a.tempo ? Math.min(a.tempo, m.tempo) : m.tempo};
  S.mortes += m.mortes; m.mortes = 0; if (f.chefe) S.final = true; salvar();
}
const relogio = t => { const s = t / 60; return `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`; };
const ico = (k, alt = '') => `<img src="${A.ICONES[k]}" alt="${alt}">`;
function placar() {
  const c = m.f.caquinhos.map(i => m.cacos.has(i) ? 1 : 0), b = m.chefe, h = [m.p.vida, m.moedas, c, b?.vida].join(); if (h === hud) return; hud = h;
  $('vidas').innerHTML = [1, 2, 3].map(i => ico(i <= m.p.vida ? 'coracao' : 'vazio')).join(''); $('vidas').setAttribute('aria-label', `${m.p.vida} de 3 corações`);
  $('n-moedas').textContent = m.moedas; $('cacos').innerHTML = c.map(v => ico(v ? 'caco' : 'cacoFalta')).join('');
  if (b) $('chefe-vida').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= b.vida ? 'on' : ''}"></i>`).join('');
}

function passoJogo() {
  q++; m.passo(fimT ? {} : entrada()); const p = m.p;
  for (const e of m.ev) evento(e);
  if (Math.abs(p.vx) > .3 && p.chao) { passada += Math.abs(p.vx); if (q % 9 === 0) solta(p.x + 5 - p.dir * 4, p.y + 15, 1, PO(), .4, {vy: -.2, vai: 8}); }
  for (const s of part) { s.x += s.vx; s.y += s.vy; s.vy += s.g; s.vai--; } part = part.filter(s => s.vai > 0);
  for (const [k, v] of molas) v > 1 ? molas.set(k, v - 1) : molas.delete(k);
  if (treme > 0) treme--; if (clarao > 0) clarao--;
  camera(); placar();
  let t = ''; for (const [x, y, txt] of m.f.avisos) if (Math.abs(x * 16 + 8 - p.x - 5) < 44 && Math.abs(y * 16 - p.y) < 50) t = txt;
  if (m.f.sobe && m.tempo < 160) t = m.f.avisos[0][2];
  if (m.chefe && m.tempo > 60 && m.chefe.vida === 6 && !m.morto) t = 'Quando ele cair de bico no chão, pule na cabeça dele.';
  if (t !== dica) { dica = t; $('dica').textContent = t; $('dica').hidden = !t; }
  if (fimT && ++fimT > (m.f.chefe ? 60 : 80)) { if (m.f.chefe) mostraFinal(); else mostraFim(); }
}

// ---------- desenho ----------
const D = (c, x, y) => ctx.drawImage(c, Math.round(x), Math.round(y));
function fundoEm(k, cx, cy, H) {
  const l = pegaFundo(k); l.forEach(([c, v], i) => {
    if (!v) { ctx.drawImage(c, 0, 0, 512, A.AF, 0, 0, 512, Math.max(VH, 1)); return; }
    const x = -((cx * v) % 512 + 512) % 512, y = Math.round(VH - A.AF - (k === 2 ? 0 : 52) + (H - VH - cy) * v * .5);
    for (let X = x; X < VW; X += 512) D(c, X, y); const yb = y + A.AF; if (yb < VH) ctx.drawImage(c, 0, A.AF - 1, 512, 1, 0, yb, VW, VH - yb);
  });
}
function guara(p, X, Y) {
  let k = 'parado'; if (p.preso) k = 'dor'; else if (!p.chao) k = p.mergulho ? 'bolinha' : p.vy < 0 ? 'sobe' : 'cai'; else if (Math.abs(p.vx) > .3) k = 'corre' + (passada / 11 | 0) % 4;
  const l = p.dir > 0 ? 0 : 1, bob = k === 'corre1' || k === 'corre3' ? -1 : 0, topo = Y + p.h - 22 + bob, meio = X + 5;
  D(A.RABO[(q >> 3) % 2][l], meio + (l ? 1 : -13), topo + 10);
  const cor = LENCOS[S.lenco].cor; for (let i = 0; i < 6; i++) { ctx.fillStyle = cor[i % 3 === 2 ? 1 : 0]; ctx.fillRect(Math.round(meio - p.dir * (4 + i * 2) - p.vx * i * .3), Math.round(topo + 12 + Math.sin(q / 6 + i * .8) * i * .35 - p.vy * i * .35), 2, 3 - (i > 3)); }
  D(heroi[k][l], meio - 9 + (l ? 0 : 0), topo);
}
function desenhar() {
  const f = m.f, p = m.p, tx = treme && !calmo.matches ? Math.round((Math.random() - .5) * Math.min(6, treme)) : 0, cx = Math.round(cam.x) + tx, cy = Math.round(cam.y), t = m.t;
  fundoEm(f.mundo, cx, cy, f.h * 16); const X0 = Math.max(0, cx >> 4), X1 = Math.min(f.w - 1, (cx + VW) >> 4), Y0 = Math.max(0, cy >> 4), Y1 = Math.min(f.h - 1, (cy + VH) >> 4), L = A.SOLTOS[f.mundo];
  // vento
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (f.grade[y * f.w + x] === 'w') { const a = x * 16 - cx, b = y * 16 - cy; ctx.fillStyle = '#f4ffd026'; ctx.fillRect(a, b, 16, 16); ctx.fillStyle = '#f4ffd0b0'; for (let i = 0; i < 2; i++) { const s = (x * 7 + i * 9) % 16, h = 15 - (t * (1.2 + i * .4) + x * 5 + i * 8) % 16; ctx.fillRect(a + (s + Math.sin((t + y * 9) / 14) * 2 | 0), b + h | 0, 1, 5); } }
  ctx.drawImage(camada, cx, cy, VW, VH, 0, 0, VW, VH);
  const ac = m.corAcesa(), resta = CICLO - t % CICLO;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const i = y * f.w + x, c = f.grade[i], a = x * 16 - cx, b = y * 16 - cy;
    if (c === ' ' || c === '#' || c === 'w') continue;
    if (c === '~') {
      const topo = f.grade[i - f.w] !== '~', [c1, c2, c3] = f.mundo ? ['#1b4a7a', '#2f7fae', '#7fd6ea'] : ['#2c6fa0', '#3f9cc4', '#c9f4ff'], y0 = topo ? 5 : 0;
      ctx.fillStyle = c1; ctx.fillRect(a, b + y0, 16, 16 - y0); ctx.fillStyle = c2;
      if (topo) for (let j = 0; j < 16; j += 2) { const h = Math.round(Math.sin((x * 16 + j) / 7 + t / 16) * 1.4); ctx.fillStyle = c2; ctx.fillRect(a + j, b + 4 + h, 2, 6); ctx.fillStyle = c3; ctx.fillRect(a + j, b + 4 + h, 2, 1); }
      else ctx.fillRect(a + (x * 7 + y * 5 + (t >> 4)) % 11, b + 6, 5, 1);
    }
    else if (c === 'o') { if (!m.pegas.has(i)) { const k = [0, 1, 2, 1][(t >> 3) % 4], o = A.OBJ.moeda[k]; D(o, a + 8 - o.width / 2, b + 3 + (Math.sin((t + x * 9) / 16) > 0 ? 0 : 1)); } }
    else if (c === 'R') { if (!m.quebrados.has(i)) D(L.R, a, b); }
    else if (c === 't') { const z = m.caidos.get(i), d = z === undefined ? -1 : t - z; if (d < 0) D(L.t, a, b); else if (d < 28) D(L.t, a + (d % 4 < 2 ? -1 : 1), b); else if (d < 60) { ctx.globalAlpha = 1 - (d - 28) / 32; D(L.t, a, b + (d - 28) ** 2 * .12); ctx.globalAlpha = 1; } else if (d > 140) { ctx.globalAlpha = .4; D(L.t, a, b); ctx.globalAlpha = 1; } }
    else if (c === 'a' || c === 'b') { const on = c === ac; D(on && !(resta < 30 && resta % 10 < 4) ? L[c] : L[c.toUpperCase()], a, b); }
    else if (c === 'L') { if (!m.cacos.has(i)) { const k = f.caquinhos.indexOf(i); if (S.f[n]?.cacos[k]) ctx.globalAlpha = .55; D(A.OBJ.caco, a + 2, b + 1 + Math.sin(t / 18) * 2); ctx.globalAlpha = 1; if (t % 14 === 0) solta(x * 16 + 8, y * 16 + 8, 1, ['#fff', '#bfe9ff'], .5, {g: 0, vy: -.2, vai: 16, t: 1}); } }
    else if (c === 'H') { if (!m.pegas.has(i)) D(A.OBJ.coracao, a + 3, b + 4 + Math.sin(t / 14) * 1.5); }
    else if (c === 'K') D(A.OBJ.poste[m.jaFoi(f.postes.findIndex(z => z[0] === x && z[1] === y)) ? 1 : 0], a + 2, b - 2);
    else if (c === 'F') D(A.OBJ.totem, a, b - 9);
    else if (c === 'i') D(A.OBJ.placa, a + 1, b + 5);
    else if (c === 'M') { const v = molas.get(i), o = A.OBJ.mola[!v ? 0 : v > 11 ? 1 : v > 4 ? 2 : 0]; D(o, a, b + 17 - o.height); }
  }
  for (const z of f.plats) { const [a, b] = m.platPos(z, t); D(L.tabua, a - cx, b - cy); }
  for (const e of m.seres) {
    if (!e.vivo || e.x < cx - 40 || e.x > cx + VW + 40) continue;
    if (e.t === 'estalactite') { if (e.fase !== 3) D(A.OBJ.estalactite, e.x - 3 - cx + (e.fase === 1 ? (t % 4 < 2 ? -1 : 1) : 0), e.y - 1 - cy); continue; }
    const B = A.BICHO[e.t], k = e.t === 'flor' ? (e.tm > 95 ? 1 : 0) : e.t === 'sapo' ? (e.chao ? 0 : 1) : (t >> (e.t === 'morcego' ? 3 : 4)) % 2, s = B[k][e.dir > 0 ? 0 : 1];
    D(s, e.x + e.w / 2 - s.width / 2 - cx, e.y + e.h + 1 - s.height + (e.t === 'morcego' ? 2 : 0) - cy);
  }
  for (const s of m.tiros) D(s.t === 'pena' ? A.OBJ.pena : A.OBJ.semente, s.x - cx, s.y - cy);
  const b = m.chefe;
  if (b) {
    for (const r of b.raios) { const a = Math.round(r.x - cx), y = f.chaoChefe * 16 - cy; if (r.tm < 48) { ctx.fillStyle = r.tm % 8 < 4 ? '#fff3a0' : '#ff8a7a'; ctx.fillRect(a - 7, y - 2, 14, 2); ctx.globalAlpha = .18; ctx.fillRect(a - 7, 0, 14, y); ctx.globalAlpha = 1; } else { let u = a; for (let Y = 0; Y < y; Y += 8) { const v = a + (Math.random() * 11 - 5 | 0); ctx.fillStyle = '#ffd23e'; ctx.fillRect(Math.min(u, v) - 3, Y, Math.abs(u - v) + 6, 8); ctx.fillStyle = '#fff'; ctx.fillRect(Math.min(u, v) - 1, Y, Math.abs(u - v) + 3, 8); u = v; } } }
    if (b.modo === 'mira') { ctx.fillStyle = '#1d102266'; const w = 10 + b.tm / 3 | 0; ctx.fillRect(Math.round(b.x + 18 - w / 2 - cx), f.chaoChefe * 16 - 2 - cy, w, 2); }
    if (!(b.inv && b.inv % 6 < 3 && b.vida > 0)) { const k = b.modo === 'preso' || b.modo === 'caido' || b.modo === 'dor' ? 'preso' : b.modo === 'mergulha' ? 'mergulho' : (t >> 3) % 2 ? 'cima' : 'baixo', tr = b.modo === 'mira' ? (t % 4 < 2 ? -1 : 1) : 0; D(A.CHEFE[k][b.dir > 0 ? 0 : 1], b.x - 13 - cx + tr, b.y - 13 - cy); }
    if (b.modo === 'preso') for (let i = 0; i < 3; i++) { const a = t / 10 + i * 2.1; ctx.fillStyle = '#ffd23e'; ctx.fillRect(Math.round(b.x + 18 + Math.cos(a) * 14 - cx), Math.round(b.y - 12 + Math.sin(a) * 3 - cy), 3, 3); }
  }
  if (!m.morto && !(p.inv && p.inv < 900 && p.inv % 8 < 3)) guara(p, p.x - cx, p.y - cy);
  if (p.mergulho) { ctx.fillStyle = '#fff0d6'; ctx.fillRect(Math.round(p.x - cx), Math.round(p.y - cy - 14), 1, 7); ctx.fillRect(Math.round(p.x + 9 - cx), Math.round(p.y - cy - 11), 1, 7); }
  for (const s of part) { ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x - cx), Math.round(s.y - cy), s.t, s.t); }
  if (f.grade.includes('%')) paredes(f, p, X0, X1, Y0, Y1, cx, cy, L);
  if (f.sobe && m.nuvem - cy < VH + 30) nuvemSobe(m.nuvem - cy, t);
  if (f.escuro) escuridao(f, p, cx, cy, t);
  if (clarao && !calmo.matches) { ctx.fillStyle = `rgba(255,255,230,${clarao * .07})`; ctx.fillRect(0, 0, VW, VH); }
  // cortina redonda na morte e na volta
  const r = m.morto ? 1 - m.morto / 46 : Math.min(1, (abre += .03)); if (m.morto) abre = 0;
  if (r < 1) { sx.globalCompositeOperation = 'source-over'; sx.fillStyle = A.CONT; sx.fillRect(0, 0, VW, VH); sx.globalCompositeOperation = 'destination-out'; if (r > 0) A.bola(sx, '#000', p.x + 5 - cx, Math.min(VH, p.y + 8 - cy), Math.max(1, r * r * VW)); ctx.drawImage(sombra, 0, 0); }
}
let abre = 1;
// parede falsa: some aos poucos quando o herói está dentro do mesmo grupo
let vista = 0;
function paredes(f, p, X0, X1, Y0, Y1, cx, cy, L) {
  let dentro = false; for (const [a, b] of [[p.x, p.y], [p.x + 9, p.y], [p.x, p.y + 14], [p.x + 9, p.y + 14]]) if (m.c(a / 16 | 0, b / 16 | 0) === '%') dentro = true;
  vista += ((dentro ? .25 : 1) - vista) * .15; ctx.globalAlpha = vista;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (f.grade[y * f.w + x] === '%') D(L['%'], x * 16 - cx, y * 16 - cy); ctx.globalAlpha = 1;
}
function nuvemSobe(y, t) {
  ctx.fillStyle = '#241a3c'; ctx.fillRect(0, Math.round(y + 12), VW, VH);
  for (let i = -1; i < VW / 22 + 1; i++) { const x = i * 22 + (t * .3 % 22), r = 13 + Math.sin(t / 20 + i * 1.7) * 3; A.bola(ctx, '#6d5a9a', x, y + 10, r, r * .8); A.bola(ctx, '#3a2b5e', x + 1, y + 14, r, r * .8); A.bola(ctx, '#241a3c', x, y + 21, r + 2, r * .8); }
  if (t % 90 < 5) { ctx.fillStyle = '#fff3a0'; const x = t * 37 % VW; ctx.fillRect(x, y + 8, 2, 7); ctx.fillRect(x + 2, y + 14, 2, 7); ctx.fillRect(x, y + 20, 2, 8); }
}
function escuridao(f, p, cx, cy, t) {
  const luzes = [[p.x + 5, p.y + 6, 74]]; f.postes.forEach(([x, y], i) => luzes.push([x * 16 + 8, y * 16 + 4, m.jaFoi(i) ? 62 : 16])); luzes.push([f.fim[0] * 16 + 8, f.fim[1] * 16, 60]);
  const a0 = Math.max(0, (cx >> 4) - 2), a1 = Math.min(f.w - 1, (cx + VW >> 4) + 2);
  for (let y = 0; y < f.h; y++) for (let x = a0; x <= a1; x++) { const c = f.grade[y * f.w + x], i = y * f.w + x; if (c === 'o' && !m.pegas.has(i)) luzes.push([x * 16 + 8, y * 16 + 8, 15]); else if (c === 'L' && !m.cacos.has(i)) luzes.push([x * 16 + 8, y * 16 + 8, 26]); else if (c === 'a' || c === 'b' || c === 'M') luzes.push([x * 16 + 8, y * 16 + 8, 20]); }
  for (const e of m.seres) if (e.vivo && e.t === 'morcego') luzes.push([e.x + 6, e.y + 4, 11]);
  sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, VW, VH); sx.fillStyle = '#0b0920'; sx.fillRect(0, 0, VW, VH); sx.globalCompositeOperation = 'destination-out';
  const pul = Math.sin(t / 22) * 2; for (const [k, al] of [[1.28, .3], [1.12, .4], [1, 1]]) for (const [x, y, r] of luzes) if (x > cx - 100 && x < cx + VW + 100) A.bola(sx, `rgba(0,0,0,${al})`, x - cx, y - cy, (r + pul) * k);
  ctx.globalAlpha = .94; ctx.drawImage(sombra, 0, 0); ctx.globalAlpha = 1;
}
// abertura: Guará correndo no cerrado
const [chaoT, chx] = A.novo(64, 48); { const f = {w: 4, h: 3, grade: '############', mundo: 0}; chx.drawImage(A.pintarFase({w: 6, h: 4, mundo: 0, grade: '      ' + '#'.repeat(18)}), -16, -16); }
function cenaTitulo() {
  const x = q * 1.5, chao = Math.round(VH * .74); fundoEm(0, x, 0, VH); for (let X = -(x % 64); X < VW; X += 64) { D(chaoT, X, chao); for (let Y = chao + 32; Y < VH; Y += 16) ctx.drawImage(chaoT, 0, 16, 64, 16, Math.round(X), Y, 64, 16); }
  passada = x; const p = {vx: 1.8, vy: 0, dir: 1, chao: true, h: 15}, salto = q % 260; if (salto < 44) { p.vy = -4.4 + salto * .2; p.chao = false; }
  const y = chao - 15 - (salto < 44 ? 4.4 * salto - .1 * salto * salto : 0); for (let i = 0; i < 4; i++) { const u = ((i * 130 - x * 1) % 520 + 520) % 520 - 20; D(A.OBJ.moeda[[0, 1, 2, 1][(q >> 3) % 4]], u, chao - 40 - (i % 2) * 14); }
  guara(p, VW * .5 - 5, y);
}
function cenaFinal() {
  const x = VW / 2, k = somas().cacos / TOTAL_CACOS, y = Math.max(VH * .4, VH + 40 - q * .7), r = Math.min(VH * .17, 44); A.degrade.feito !== VW * 1000 + VH && cenaFinal.prep(); ctx.drawImage(cenaFinal.c, 0, 0);
  A.bola(ctx, '#ffffff10', x, y, r * 1.7); A.bola(ctx, '#ffffff16', x, y, r * 1.35); A.bola(ctx, '#fffbe0', x, y, r); for (const [a, b, s] of [[-.4, -.3, .22], [.35, .1, .28], [-.15, .45, .18], [.2, -.55, .13]]) A.bola(ctx, '#e8dcae', x + a * r, y + b * r, s * r);
  // cada caco que falta deixa um buraco na lua
  const falta = TOTAL_CACOS - somas().cacos; for (let i = 0; i < falta; i++) { const a = i * 2.399, d = Math.sqrt((i + .5) / TOTAL_CACOS) * r * .92; A.bola(ctx, '#2a2050', x + Math.cos(a) * d, y + Math.sin(a) * d, r * .1); }
  const h = Math.round(VH * .66); D(cenaFinal.morro, 0, h); D(heroi.parado[q % 200 < 100 ? 0 : 1], x - 34, h - 17); D(A.OBJ.totem, x + 14, h - 20);
}
cenaFinal.prep = () => { const [c, x] = A.novo(VW, VH); A.degrade(x, VW, VH, ['#0f1030', '#1d1a4a', '#3a2a6a', '#6a3f86']); const R = A.sorte(3); for (let i = 0; i < 90; i++) { x.fillStyle = i % 4 ? '#cfc6f0' : '#fff'; x.fillRect(R() * VW | 0, R() * VH * .8 | 0, 1, 1); } const [d, y] = A.novo(VW, VH); A.bola(y, '#241638', VW / 2, VH, VW * .8, VH - 2); cenaFinal.c = c; cenaFinal.morro = d; A.degrade.feito = VW * 1000 + VH; };

// ---------- mapa ----------
const NOS = [[26, 146], [62, 122], [92, 150], [128, 124], [160, 148], [190, 122], [226, 104], [256, 76], [290, 44]];
function pintaMapa() {
  const c = $('mapa'), x = c.getContext('2d'), R = A.sorte(9); A.degrade(x, 320, 180, ['#3a2a6e', '#8a3d86', '#e0647a', '#ffb070']);
  A.poli(x, '#2b5a6a', [[196, 180], [230, 110], [252, 84], [290, 36], [312, 70], [320, 60], [320, 180]]); A.poli(x, '#1f4658', [[290, 36], [300, 90], [286, 130], [310, 180], [320, 180], [320, 60], [312, 70]]); A.poli(x, '#eaf5d8', [[278, 51], [290, 36], [300, 50], [293, 55], [288, 50], [283, 57]]);
  A.nuvem(x, 250, 50, .8, '#a9cfae', '#dcebc4', R); A.nuvem(x, 306, 110, .8, '#79ae9e', '#c5dfb8', R); A.nuvem(x, 60, 40, .8, '#e8748a', '#ffb58a', R);
  A.poli(x, '#39407e', [[96, 180], [112, 112], [136, 92], [168, 100], [196, 88], [222, 118], [238, 180]]); A.poli(x, '#5560a8', [[112, 112], [136, 92], [168, 100], [196, 88], [200, 94], [168, 108], [138, 100], [114, 120]]); A.poli(x, '#171538', [[106, 180], [112, 128], [140, 108], [172, 116], [198, 104], [214, 126], [222, 180]]);
  for (const [a, b, k] of [[146, 176, 0], [178, 176, 1], [206, 172, 0], [114, 176, 1]]) A.poli(x, k ? '#4fc0d8' : '#e86ab0', [[a - 4, b], [a - 3, b - 14], [a, b - 20], [a + 4, b - 13], [a + 4, b]]);
  A.poli(x, '#a8453a', [[0, 180], [0, 150], [40, 134], [80, 136], [104, 160], [110, 180]]); A.poli(x, '#d9c23c', [[0, 150], [40, 134], [80, 136], [104, 160], [100, 160], [79, 141], [41, 139], [0, 155]]);
  A.ipe(x, 14, 142, .8, ['#c98a1e', '#f2b92c', '#ffe46a'], '#3a173d', R); A.ipe(x, 84, 140, .9, ['#a83a78', '#dd5c94', '#ff9dbb'], '#3a173d', R);
  A.poli(x, '#5a3426', [[274, 40], [306, 40], [300, 48], [280, 48]]); // ninho
  NOS.forEach((a, i) => { const b = NOS[i + 1]; if (!b) return; const k = 9; for (let j = 1; j < k; j++) { const u = a[0] + (b[0] - a[0]) * j / k, v = a[1] + (b[1] - a[1]) * j / k; x.fillStyle = A.CONT; x.fillRect(u - 2 | 0, v - 2 | 0, 5, 5); x.fillStyle = liberada(i + 2) ? '#fff0d6' : '#4d5168'; x.fillRect((u - 2 | 0) + 1, (v - 2 | 0) + 1, 3, 3); } });
}
let marcada = 1;
function abreMapa(k) {
  marcada = k || Math.min(FASES.length, FASES.findIndex((f, i) => !S.f[i + 1]) + 1 || FASES.length); ir('mapa'); Som.musica('titulo'); pintaMapa();
  $('nos').innerHTML = NOS.map(([x, y], i) => `<button data-n="${i + 1}" class="${S.f[i + 1] ? 'feita' : liberada(i + 1) ? '' : 'trancada'}" style="left:${x / 3.2}%;top:${y / 1.8}%" aria-label="Fase ${i + 1}, ${FASES[i].nome}${liberada(i + 1) ? '' : ', trancada'}">${liberada(i + 1) ? i + 1 : ico('cadeado')}</button>`).join(''); ficha();
}
function ficha() {
  const f = FASES[marcada - 1], r = S.f[marcada], ab = liberada(marcada), t = somas(); $('f-nome').textContent = f.nome; $('f-ideia').textContent = ab ? f.ideia : 'Termine a fase anterior para abrir esta.';
  $('f-marcas').innerHTML = (f.chefe ? '' : `<span>${f.caquinhos.map((_, i) => ico(r?.cacos[i] ? 'caco' : 'cacoFalta')).join('')}</span><span>${ico('moeda', 'Moedas')}${r?.moedas || 0}/${f.moedas}</span>`) + (r ? `<span>${ico('tempo', 'Melhor tempo')}${relogio(r.tempo)}</span>` : '');
  $('b-fase').disabled = !ab; $('b-fase').style.opacity = ab ? 1 : .4; for (const b of $('nos').children) b.setAttribute('aria-pressed', +b.dataset.n === marcada);
  $('lencos').innerHTML = LENCOS.map((l, i) => `<button data-l="${i}" aria-label="Lenço ${l.nome}${l.tem(t) ? '' : ', trancado'}" aria-pressed="${S.lenco === i}" style="background:${l.tem(t) ? l.cor[0] : '#4d5168'}">${l.tem(t) ? '' : ico('cadeado')}</button>`).join('');
  $('l-info').textContent = `Total: ${t.cacos} de ${TOTAL_CACOS} cacos e ${t.moedas} de ${TOTAL_MOEDAS} moedas.`;
}
function mostraFim() {
  const antes = mostraFim.tinha, t = somas(), ganhou = LENCOS.filter((l, i) => i && l.tem(t) && !antes.includes(i)); ir('fim');
  $('r-cacos').innerHTML = m.f.caquinhos.map(i => ico(m.cacos.has(i) ? 'caco' : 'cacoFalta')).join(''); $('r-linha').textContent = `${m.moedas} de ${m.f.moedas} moedas em ${relogio(m.tempo)}`;
  $('r-novo').textContent = ganhou.length ? `Lenço ${ganhou.map(l => l.nome.toLowerCase()).join(' e ')} liberado no mapa.` : ''; $('r-novo').hidden = !ganhou.length; mostraFim.tinha = tenho();
}
const tenho = () => LENCOS.map((l, i) => l.tem(somas()) ? i : -1); mostraFim.tinha = tenho();
function mostraFinal() {
  q = 0; ir('final'); Som.musica('titulo'); const c = somas().cacos, f = TOTAL_CACOS - c;
  $('z-texto').textContent = f ? `O Carcará largou a lua e ela subiu de volta, mas com ${f} ${f === 1 ? 'buraco' : 'buracos'}. Ache os cacos que faltam para deixá-la inteira.` : 'Com todos os cacos no lugar, a lua ficou inteira. O cerrado dorme claro de novo, e o Guará ganhou o lenço Luar.';
}

// ---------- botões ----------
const clique = (id, fn) => $(id).addEventListener('click', () => { Som.iniciar(); Som.fx('menu'); fn(); });
clique('b-jogar', () => Object.keys(S.f).length ? abreMapa() : comecar(1)); clique('b-pausa', pausar); clique('b-voltar', () => ir('jogo')); clique('b-denovo', () => comecar(n)); clique('b-mapa', () => abreMapa(n));
clique('b-proxima', () => n < FASES.length ? comecar(n + 1) : abreMapa()); clique('b-repetir', () => comecar(n)); clique('b-mapa2', () => abreMapa()); clique('b-final', () => abreMapa(9)); clique('b-fase', () => comecar(marcada)); clique('b-inicio', () => { ir('titulo'); });
clique('b-som', () => { S.mudo = !S.mudo; salvar(); aplicaSom(); if (modo === 'jogo') tela.focus({preventScroll: true}); });
$('nos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Som.iniciar(); Som.fx('menu'); const k = +b.dataset.n; if (k === marcada && liberada(k)) return comecar(k); marcada = k; ficha(); });
$('lencos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.l, l = LENCOS[i], ok = l.tem(somas()); if (ok) { S.lenco = i; heroi = A.heroi(l.cor); salvar(); } Som.fx(ok ? 'menu' : 'erro'); ficha(); $('l-info').textContent = ok ? `Lenço ${l.nome.toLowerCase()} escolhido.` : l.como; $('lencos').children[i].focus(); });
for (const k of ['musica', 'efeitos']) { $('v-' + k).value = S[k]; $('v-' + k).addEventListener('input', e => { S[k] = +e.target.value; salvar(); aplicaSom(); if (k === 'efeitos') Som.fx('moeda'); }); }
function aplicaSom() { Som.volume({musica: S.musica, efeitos: S.efeitos}); Som.mudo(S.mudo); $('b-som').firstElementChild.src = A.ICONES[S.mudo ? 'mudo' : 'som']; $('b-som').setAttribute('aria-label', S.mudo ? 'Ligar o som' : 'Desligar o som'); }
function pausar() { if (modo === 'jogo' && !fimT) ir('pausa'); }

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; Som.iniciar();
  if (e.code === 'KeyM' && !e.repeat) return $('b-som').click();
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) { if (modo === 'jogo') pausar(); else if (modo === 'pausa') ir('jogo'); else if (modo === 'mapa' && e.code === 'Escape') ir('titulo'); return; }
  if (modo === 'jogo') { if (TECLAS[e.code]) { e.preventDefault(); if (usaToque) { usaToque = false; mostraToque(); medir(); } if (!e.repeat) toques.add(TECLAS[e.code]); teclas.add(e.code); } return; }
  const seta = {ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1}[e.code]; if (!seta || e.target.type === 'range' && /Left|Right/.test(e.code)) return; e.preventDefault();
  if (modo === 'mapa' && /Left|Right/.test(e.code) && !e.target.closest?.('#lencos')) { marcada = Math.max(1, Math.min(FASES.length, marcada + seta)); Som.fx('menu'); ficha(); $('b-fase').focus({preventScroll: true}); return; }
  const l = [...$(PAINEIS[modo]).querySelectorAll('button:not(:disabled),input')].filter(b => b.offsetParent && !b.closest('#nos')); l[(l.indexOf(document.activeElement) + seta + l.length) % l.length]?.focus();
});
addEventListener('keyup', e => teclas.delete(e.code));
addEventListener('blur', () => { soltaTudo(); if (!robo) pausar(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); Som.suspender(); } else if (Som.estado()) Som.iniciar(); });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !usaToque) { usaToque = true; mostraToque(); medir(); } });
// o dedo pode escorregar de um botão para o outro
const qual = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#toque button');
const aperta = (id, b) => { const a = dedos.get(id), t = b?.dataset.t; if (a === t) return; if (t) { dedos.set(id, t); toques.add(t); } else dedos.set(id, null); for (const k of $('toque').querySelectorAll('button')) k.classList.toggle('on', [...dedos.values()].includes(k.dataset.t)); };
$('toque').addEventListener('pointerdown', e => { e.preventDefault(); Som.iniciar(); try { $('toque').setPointerCapture(e.pointerId); } catch {} aperta(e.pointerId, qual(e)); });
$('toque').addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) { const b = qual(e); if (b) aperta(e.pointerId, b); } });
for (const t of ['pointerup', 'pointercancel']) $('toque').addEventListener(t, e => { aperta(e.pointerId, null); dedos.delete(e.pointerId); });
$('toque').addEventListener('contextmenu', e => e.preventDefault());

// ---------- relógio ----------
let ultimo = 0, sobra = 0;
function quadro(t) {
  requestAnimationFrame(quadro); const d = Math.min(100, t - ultimo); ultimo = t; sobra += d; let k = 0;
  while (sobra >= 1000 / 60 - .5) { sobra = Math.max(0, sobra - 1000 / 60); if (++k > 6) { sobra = 0; break; } if (modo === 'jogo') passoJogo(); else if (modo === 'titulo' || modo === 'final') q++; }
  if (!k) return; if (modo === 'titulo') cenaTitulo(); else if (modo === 'final') cenaFinal(); else if (modo !== 'mapa' && m) desenhar();
}
document.querySelectorAll('[data-ico]').forEach(i => i.src = A.ICONES[i.dataset.ico]);
heroi = A.heroi(LENCOS[S.lenco]?.cor || LENCOS[0].cor); aplicaSom(); Som.musica('titulo'); new ResizeObserver(medir).observe(palco); ir('titulo'); requestAnimationFrame(quadro);
window.Jogo = {get mundo() { return m; }, get modo() { return modo; }, get salvo() { return S; }, comecar, abreMapa, mostraFinal, passoJogo, desenhar, set robo(f) { robo = f; }};
})();
