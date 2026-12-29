// Regras e telas do Estufa Cheia.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const jogo = $('#jogo'), CHAVE = 'estufacheia:v1';
const sorte = a => a[Math.floor(Math.random() * a.length)];
const reais = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const chaveSand = l => 'S:' + [...l].sort().join('+');
const COZINHA = { ...RECEITAS, burger: CARNE };

// ---------- progresso ----------
const PADRAO = () => ({ v: 1, dinheiro: 0, prog: 0, estrelas: [], loja: {}, tem: ['t0', 'a0'], uso: { toldo: 't0', azulejo: 'a0', enfeite: [] }, tut: {}, op: { efeitos: true, musica: true }, recorde: 0, fim: false });
let S = PADRAO();
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g && g.v === 1) S = { ...S, ...g, uso: { ...S.uso, ...g.uso }, op: { ...S.op, ...g.op } }; } catch (e) {}
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} }
const nivel = k => S.loja[k] || 0;
const efeito = k => LOJA[k].valores[nivel(k)];
const simpatia = () => (S.tem.length - 2) * 3; // % de gorjeta
Object.assign(Som.op, S.op);

// ---------- estado do expediente ----------
let E = null, pausado = true, idItem = 0;
function novoDia(n) {
  const livre = n >= DIAS.length, cfg = livre ? LIVRE : DIAS[n], num = livre ? 99 : n + 1;
  E = { n, num, cfg, livre, t: 0, prox: .6, lugares: [null, null, null, null], vagas: num === 1 ? 2 : num < 4 ? 3 : 4,
    est: Array(efeito('estufa')).fill(null), tach: {}, tabua: null, vendas: 0, gorj: 0, combo: 0, maxCombo: 0, felizes: 0, perdidos: 0, chegaram: 0, onda: 0, tut: null, lixo: false, acabou: false };
  for (const e of ['frit', 'forno', 'chapa', 'beb']) if (ESTACOES[e].dia <= num) E.tach[e] = Array(efeito(e)).fill(null);
  E.menu = Object.keys(RECEITAS).filter(k => RECEITAS[k].dia <= num);
  if (num === 1 && !S.tut.d1) iniciarTutorial(TUT1);
  else if (num === 5 && !S.tut.d5) iniciarTutorial(TUT5);
  else if (num === 8 && !S.tut.d8) iniciarTutorial(TUT8);
  montarCozinha(); desenharEstufa(); $('#lugares').innerHTML = '';
  for (let i = 0; i < 4; i++) desenharLugar(i);
  jogo.classList.toggle('chove', cfg.evento === 'chuva'); jogo.classList.remove('joga');
  tela('jogo'); pausado = false; hud();
}

// ---------- pedidos ----------
function pedirItem(tipo, evitar = []) {
  const ev = E.cfg.evento;
  let pool = E.menu.filter(k => !evitar.includes(k));
  if (tipo === 'crianca') { const p = pool.filter(k => ['pastelQ', 'coxinha', 'pdq', 'churros', 'laranja', 'acai'].includes(k)); if (p.length) pool = p; }
  if (tipo === 'caramelo') return novoItem('pdq');
  const peso = k => (ev === 'feira' && k.startsWith('pastel') ? 4 : ev === 'chuva' && (k === 'cafe' || k === 'pdq') ? 4 : 1) * (RECEITAS[k].dia === E.num ? 2.2 : 1);
  let s = pool.reduce((a, k) => a + peso(k), 0) * Math.random();
  const k = pool.find(k => (s -= peso(k)) <= 0) || pool[0];
  return novoItem(k);
}
function novoItem(k, sem) {
  const r = RECEITAS[k]; if (!r.ing) return { k, nome: r.nome, preco: r.preco };
  let ing = r.ing;
  if (k === 'xsalada' && (sem || Math.random() < .45)) { sem = sem || sorte(['tomate', 'alface']); ing = ing.filter(i => i !== sem); return { k: chaveSand(ing), sem, nome: `${r.nome} sem ${sem}`, preco: r.preco }; }
  return { k: chaveSand(ing), nome: r.nome, preco: r.preco };
}
function chegar(tipoFixo, itensFixos) {
  const livres = E.lugares.map((c, i) => c || i >= E.vagas ? -1 : i).filter(i => i >= 0);
  if (!livres.length) return null;
  const i = sorte(livres), ev = E.cfg.evento;
  let tipo = tipoFixo;
  if (!tipo) {
    const op = Object.entries(CLIENTES).filter(([k, c]) => c.dia <= E.num && !(k === 'caramelo' && E.lugares.some(c => c?.tipo === k)));
    const peso = ([k, c]) => c.peso * (c.dia === E.num ? 2 : 1) * (ev === 'jogo' && k === 'torcedor' ? 4 : ev === 'excursao' && k === 'turista' ? 5 : 1);
    let s = op.reduce((a, o) => a + peso(o), 0) * Math.random();
    tipo = (op.find(o => (s -= peso(o)) <= 0) || op[0])[0];
  }
  const T = CLIENTES[tipo], [a, b] = T.itens, n = itensFixos ? itensFixos.length : E.num < 3 ? 1 + (E.chegaram > 2 && Math.random() < .35) : a + Math.floor(Math.random() * (b - a + 1));
  const itens = itensFixos ? itensFixos.map(k => novoItem(k)) : [];
  if (!itensFixos) {
    if (E.chegaram === 0 && tipo !== 'caramelo') { const nv = E.menu.find(k => RECEITAS[k].dia === E.num); if (nv) itens.push(novoItem(nv)); }
    while (itens.length < n) itens.push(pedirItem(tipo, n > 1 && E.menu.length > 2 ? itens.map(x => Object.keys(RECEITAS).find(k => x.nome.startsWith(RECEITAS[k].nome))) : []));
  }
  const max = (E.cfg.pac + 8 * itens.length) * T.pac * (1 + efeito('banco') / 100);
  const c = { tipo, itens, max, p: max, semente: Math.floor(Math.random() * 1e4), h: 1, t: 0, q1: false, estado: '' };
  E.lugares[i] = c; E.chegaram++;
  desenharLugar(i, 'entra'); Som.fx(tipo === 'caramelo' ? 'au' : 'chegou');
  return c;
}
const humor = c => { const f = c.p / c.max; return f > .5 ? 1 : f > .22 ? 2 : 3; };

// ---------- ações ----------
function fase(e, s) {
  const r = COZINHA[s.k], j = r.jan * (1 + efeito('termo') / 100);
  if (e === 'beb') return s.t < r.tempo ? 'cru' : 'ponto';
  return s.t < r.tempo ? 'cru' : s.t < r.tempo + j ? 'ponto' : s.t < r.tempo + j + PASSA ? 'passado' : 'queimado';
}
const travado = quem => E.tut && !E.tut.passos[E.tut.i].pode(quem);
function tocarBin(k) {
  if (travado('bin:' + k)) return;
  if (INGREDIENTES[k]) return tocarIngrediente(k);
  const e = COZINHA[k].est, i = E.tach[e].indexOf(null);
  if (i < 0) { Som.fx('nao'); return avisar(e === 'beb' ? 'Os copos estão ocupados' : `${ESTACOES[e].nome}: sem lugar livre`); }
  E.tach[e][i] = { k, t: 0, f: '' }; Som.fx(e === 'beb' ? 'toque' : 'fritar'); passoTut('bin:' + k);
}
function tocarIngrediente(k) {
  if (k === 'pao') {
    if (E.tabua) { if (!E.tabua.ing.length) { E.tabua = null; desenharTabua(); return; } Som.fx('nao'); return avisar('Já tem um sanduíche na tábua'); }
    E.tabua = { ing: [], q: 2 };
  } else {
    if (!E.tabua) { Som.fx('nao'); return avisar('Comece pelo pão'); }
    const i = E.tabua.ing.indexOf(k); i < 0 ? E.tabua.ing.push(k) : E.tabua.ing.splice(i, 1);
  }
  Som.fx('toque'); desenharTabua(); passoTut('bin:' + k);
}
const VALIDOS = {};
for (const k in RECEITAS) if (RECEITAS[k].ing) VALIDOS[chaveSand(RECEITAS[k].ing)] = RECEITAS[k].nome;
for (const s of ['tomate', 'alface']) VALIDOS[chaveSand(RECEITAS.xsalada.ing.filter(i => i !== s))] = `X-salada sem ${s}`;
const nomeTabua = () => E.tabua && VALIDOS[chaveSand(E.tabua.ing)];
function tocarTabua() {
  if (travado('tabua')) return;
  if (!E.tabua) return avisar('Toque no pão para começar');
  if (!nomeTabua()) { Som.fx('nao'); return avisar(E.tabua.ing.length ? 'Esse sanduíche não está no cardápio' : 'Falta o recheio'); }
  if (!guardar(chaveSand(E.tabua.ing), E.tabua.q)) return;
  E.tabua = null; desenharTabua(); passoTut('tabua');
}
function guardar(k, q) {
  const i = E.est.indexOf(null);
  if (i < 0) { Som.fx('nao'); avisar('A estufa está cheia. Entregue ou jogue algo fora'); return false; }
  E.est[i] = { k, q, id: ++idItem }; desenharEstufa(); Som.fx('tirar'); return true;
}
// devolve o item pronto do cesto, ou null se ainda não dá para tirar
function pegar(e, i) {
  const s = E.tach[e]?.[i]; if (!s) return null;
  const f = fase(e, s);
  if (f === 'cru') { avisar(e === 'beb' ? 'Ainda está batendo' : 'Ainda está cru'); return null; }
  if (f === 'queimado') { E.tach[e][i] = null; Som.fx('nao'); avisar('Queimou. Foi para o lixo'); return null; }
  return { k: s.k, q: f === 'ponto' ? 2 : 1 };
}
function tocarSlot(e, i) {
  if (travado('slot:' + e)) return;
  const it = pegar(e, i); if (!it) return;
  if (it.k === 'burger') {
    if (!E.tabua || E.tabua.ing.includes('burger')) { Som.fx('nao'); return avisar(E.tabua ? 'Esse sanduíche já tem carne' : 'Ponha um pão na tábua primeiro'); }
    E.tabua.ing.push('burger'); E.tabua.q = Math.min(E.tabua.q, it.q); desenharTabua(); Som.fx('tirar');
  } else if (!guardar(it.k, it.q)) return;
  E.tach[e][i] = null; passoTut('slot:' + e);
}
function tocarItem(i) {
  const it = E.est[i]; if (!it) return;
  if (E.lixo) { E.est[i] = null; modoLixo(false); desenharEstufa(); Som.fx('nao'); return; }
  let melhor = -1;
  E.lugares.forEach((c, j) => { if (ativo(c) && falta(c, it) >= 0 && (melhor < 0 || c.p < E.lugares[melhor].p)) melhor = j; });
  if (melhor < 0) { Som.fx('nao'); return avisar('Ninguém pediu isso agora'); }
  if (travado('cli')) return;
  if (entregar(melhor, it)) { E.est[i] = null; desenharEstufa(); passoTut('cli'); }
}
const ativo = c => c && !c.estado;
const falta = (c, it) => c.tipo === 'critica' && it.q < 2 ? -1 : c.itens.findIndex(x => !x.ok && x.k === it.k);
function entregar(j, it) {
  const c = E.lugares[j]; if (!ativo(c)) return false;
  const n = falta(c, it);
  if (n < 0) {
    const passou = c.tipo === 'critica' && it.q < 2 && c.itens.some(x => !x.ok && x.k === it.k);
    c.p -= c.max * .08; balancar(j); Som.fx('nao'); avisar(passou ? 'A crítica só aceita comida no ponto' : 'Não foi isso que pediram'); return false;
  }
  c.itens[n].ok = true; if (it.q < 2) c.q1 = true; c.p = Math.min(c.max, c.p + c.max * .08);
  if (c.itens.every(x => x.ok)) pagar(j); else { Som.fx('entrega'); desenharPedido(j); }
  return true;
}
function tocarCliente(j) {
  const c = E.lugares[j]; if (!ativo(c) || travado('cli')) return;
  let deu = 0;
  for (let i = 0; i < E.est.length && ativo(c); i++) if (E.est[i] && falta(c, E.est[i]) >= 0) { entregar(j, E.est[i]); E.est[i] = null; deu++; }
  if (deu) { desenharEstufa(); passoTut('cli'); }
  else { balancar(j); const passou = c.tipo === 'critica' && E.est.some(it => it && c.itens.some(x => !x.ok && x.k === it.k)); avisar(passou ? 'A crítica só aceita comida no ponto' : 'Falta: ' + c.itens.filter(x => !x.ok).map(x => x.nome.toLowerCase()).join(', ')); }
}
function pagar(j) {
  const c = E.lugares[j], T = CLIENTES[c.tipo], f = Math.max(0, c.p / c.max);
  if (c.tipo === 'caramelo') { acalmar(.35); avisar('O Caramelo abanou o rabo. A fila se acalmou'); Som.fx('au'); return sair(j, 'feliz'); }
  if (c.itens.some(x => x.k === 'maracuja')) acalmar(.1);
  if (f > .3 && !c.q1) { E.combo++; E.maxCombo = Math.max(E.maxCombo, E.combo); } else E.combo = 0;
  const base = c.itens.reduce((a, x) => a + x.preco, 0);
  const g = Math.round(base * .4 * f * T.gorj * (1 + efeito('pote') / 100) * (1 + simpatia() / 100) * (1 + Math.min(10, Math.max(0, E.combo - 1)) * .1) * (c.q1 ? .3 : 1));
  E.vendas += base; E.gorj += g; E.felizes++;
  voar(j, `+${base + g}`); Som.fx('caixa'); sair(j, 'feliz'); hud(true);
}
function acalmar(v) { E.lugares.forEach(c => { if (ativo(c)) c.p = Math.min(c.max, c.p + c.max * v); }); }
function sair(j, como) {
  const c = E.lugares[j]; c.estado = como; c.h = como === 'feliz' ? 0 : 3; c.t = 0; desenharPessoa(j);
  const el = lugarEl(j); el.classList.remove('entra', 'nao'); el.classList.add(como);
}
function modoLixo(v) { E.lixo = v; jogo.classList.toggle('joga', v); if (v) avisar('Toque no item da estufa para jogar fora'); }

// ---------- passagem do tempo ----------
function passo(dt) {
  if (!E || E.acabou) return;
  const tut = !!E.tut;
  if (!tut) E.t += dt;
  let fritando = 0;
  for (const e in E.tach) E.tach[e].forEach(s => {
    if (!s) return;
    const r = COZINHA[s.k], antes = fase(e, s); s.t += dt; if (tut) s.t = Math.min(s.t, r.tempo + .2);
    const f = fase(e, s); if (f !== 'queimado' && (e === 'frit' || e === 'chapa')) fritando++;
    if (f !== antes) Som.fx({ ponto: 'pronto', passado: 'passou', queimado: 'queimou' }[f]);
  });
  Som.fritando(fritando);
  E.lugares.forEach((c, j) => {
    if (!c) return;
    c.t += dt;
    if (c.estado) { if (c.t > .95) { E.lugares[j] = null; desenharLugar(j); } return; }
    if (tut) return;
    c.p -= dt;
    if (c.tipo === 'indecisa' && !c.mudou && c.t > 8) {
      const n = c.itens.findIndex(x => !x.ok); c.mudou = true;
      if (n >= 0) { const nv = pedirItem(c.tipo, E.menu.filter(k => RECEITAS[k].ing || c.itens.some(x => x.k === k))); c.itens[n] = nv; c.p = Math.min(c.max, c.p + 5); desenharPedido(j); balancar(j); avisar(`Mudou de ideia: agora quer ${nv.nome.toLowerCase()}`); }
    }
    if (c.p <= 0) { if (c.tipo !== 'caramelo') { E.perdidos++; E.combo = 0; hud(true); } Som.fx('foi'); sair(j, 'sai'); return; }
    const h = humor(c); if (h !== c.h) { c.h = h; desenharPessoa(j); }
  });
  if (tut) return conferirTutorial();
  const aberto = E.t < E.cfg.dur, vazio = !E.lugares.some(c => c);
  if (aberto) {
    E.prox -= dt; if (vazio) E.prox = Math.min(E.prox, 1.2);
    if (E.prox <= 0) {
      if (E.cfg.evento === 'jogo' && ++E.onda % 4 === 0) { chegar('torcedor'); chegar('torcedor'); chegar('torcedor'); E.prox = E.cfg.gap * 1.8; }
      else E.prox = chegar() ? E.cfg.gap * (.75 + Math.random() * .5) : .5;
    }
  } else if (vazio) encerrar();
}
function encerrar() {
  E.acabou = true; pausado = true; Som.fritando(0);
  const total = E.vendas + E.gorj, m = E.cfg.meta, est = E.livre ? 0 : total >= m * 1.6 ? 3 : total >= m * 1.3 ? 2 : total >= m ? 1 : 0;
  S.dinheiro += total; let extra = '';
  if (E.livre) { if (total > S.recorde) { S.recorde = total; extra = 'Novo recorde'; } }
  else { S.estrelas[E.n] = Math.max(S.estrelas[E.n] || 0, est); if (est) S.prog = Math.max(S.prog, E.n + 1); }
  const final = est && E.n === DIAS.length - 1 && !S.fim; if (final) S.fim = true;
  salvar(); Som.fx(est || E.livre ? 'fim' : 'triste');
  telaFim({ total, est, extra, final });
}

// ---------- tutorial jogando ----------
const passoBin = (k, txt, el) => ({ alvo: () => el || `[data-k=${k}]`, txt, quer: 'bin:' + k, pode: q => q === 'bin:' + k });
const espera = (e, k, txt) => ({ alvo: () => `[data-e=${e}]`, txt, pode: () => false, pronto: () => E.tach[e][0] && E.tach[e][0].t >= COZINHA[k].tempo });
const passoSlot = (e, txt) => ({ alvo: () => `[data-e=${e}]`, txt, quer: 'slot:' + e, pode: q => q === 'slot:' + e });
const passoCli = txt => ({ alvo: () => '.lugar', txt, quer: 'cli', pode: q => q === 'cli' });
const TUT1 = { id: 'd1', chega: { 0: ['estudante', ['pastelC']], 4: ['vovo', ['laranja']] }, passos: [
  passoBin('pastelC', 'Pediram pastel. Toque aqui para fritar'), espera('frit', 'pastelC', 'Espere ficar dourado'), passoSlot('frit', 'Agora! Tire do óleo'), passoCli('Entregue para quem pediu'),
  passoBin('laranja', 'Agora um suco de laranja'), passoSlot('beb', 'Quando encher, pegue o copo'), passoCli('Entregue o suco') ] };
const TUT5 = { id: 'd5', chega: { 0: ['estudante', ['misto']] }, passos: [
  passoBin('pao', 'Misto! Comece pelo pão'), passoBin('presunto', 'Ponha presunto'), passoBin('queijo', 'E queijo'), { alvo: () => '#tab', txt: 'Toque no sanduíche para fechar', quer: 'tabua', pode: q => q === 'tabua' }, passoCli('Entregue o misto') ] };
const TUT8 = { id: 'd8', chega: { 0: ['estudante', ['xburg']] }, passos: [
  passoBin('burger', 'X-burguer! Ponha a carne na chapa'), passoBin('pao', 'Enquanto grelha, pegue o pão'), passoBin('queijo', 'Ponha queijo'), passoSlot('chapa', 'Quando a carne dourar, toque nela'), { alvo: () => '#tab', txt: 'Feche o sanduíche', quer: 'tabua', pode: q => q === 'tabua' }, passoCli('Entregue o X-burguer') ] };
function iniciarTutorial(t) { E.tut = { ...t, i: 0, fez: {} }; }
function conferirTutorial() {
  const t = E.tut, ch = t.chega[t.i];
  if (ch && !t.fez[t.i]) { if (E.lugares.some(c => c)) return esconderBalao(); t.fez[t.i] = 1; chegar(...ch); }
  const p = t.passos[t.i]; if (p.pronto && p.pronto()) avancarTut();
  mostrarBalao();
}
function passoTut(q) { if (E.tut && E.tut.passos[E.tut.i].quer === q) avancarTut(); }
function avancarTut() {
  const t = E.tut; t.i++;
  if (t.i >= t.passos.length) { S.tut[t.id] = 1; salvar(); E.tut = null; esconderBalao(); E.prox = 1.5; avisar(`Agora é com você. Meta: ${reais(E.cfg.meta)}`, 3500); }
}
function esconderBalao() { $('#balao').hidden = true; $$('.alvo').forEach(x => x.classList.remove('alvo')); }
function mostrarBalao() {
  if (!E?.tut) return;
  const p = E.tut.passos[E.tut.i]; let el = $(p.alvo());
  if (p.quer === 'cli') { const j = E.lugares.findIndex(ativo); el = j < 0 ? null : lugarEl(j); }
  $$('.alvo').forEach(x => x !== el && x.classList.remove('alvo')); if (!el) return;
  el.classList.add('alvo');
  const b = $('#balao'); b.hidden = false; if (b.textContent !== p.txt) b.textContent = p.txt;
  const r = el.getBoundingClientRect(), J = jogo.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight;
  b.style.left = Math.max(6, Math.min(J.width - w - 6, r.left - J.left + r.width / 2 - w / 2)) + 'px';
  b.style.top = (p.quer === 'cli' ? r.bottom - J.top + 14 : r.top - J.top - h - 16) + 'px';
}

// ---------- desenho da partida ----------
const lugarEl = j => $('#lugares').children[j];
function desenharLugar(j, cls = '') {
  let el = lugarEl(j);
  if (!el) { el = document.createElement('button'); el.dataset.a = 'cli'; el.dataset.i = j; $('#lugares').append(el); }
  const c = E.lugares[j]; el.className = 'lugar ' + cls; el.disabled = !c; el.style.cursor = c ? '' : 'default';
  el.innerHTML = c ? '<div class="pedido"></div><div class="corpo"></div>' : ''; el.removeAttribute('aria-label');
  if (c) { desenharPedido(j); desenharPessoa(j); }
}
function desenharPessoa(j) { const c = E.lugares[j]; lugarEl(j).querySelector('.corpo').innerHTML = pessoa(c.tipo, c.semente, c.h); }
function desenharPedido(j) {
  const c = E.lugares[j], el = lugarEl(j);
  el.setAttribute('aria-label', `${CLIENTES[c.tipo].nome} quer ${c.itens.filter(x => !x.ok).map(x => x.nome).join(', ')}`); el.title = `${CLIENTES[c.tipo].nome}: ${c.itens.map(x => x.nome).join(', ')}`;
  el.querySelector('.pedido').innerHTML = `<div class="itens">${c.itens.map(x => `<span class="${x.ok ? 'ok' : ''}">${comida(x.k)}${x.sem && !x.ok ? `<i class="sem">${comida(x.sem)}</i>` : ''}${x.ok ? ic('certo') : ''}</span>`).join('')}</div><div class="pac"><i></i></div>`;
}
function balancar(j) { const el = lugarEl(j); el.classList.remove('nao', 'entra'); void el.offsetWidth; el.classList.add('nao'); }
function voar(j, txt) {
  const r = lugarEl(j).getBoundingClientRect(), J = jogo.getBoundingClientRect(), b = document.createElement('b');
  b.textContent = txt; b.style.left = r.left - J.left + r.width / 2 + 'px'; b.style.top = r.top - J.top + r.height * .4 + 'px'; $('#voa').append(b); setTimeout(() => b.remove(), 1300);
}
let tAviso;
function avisar(t, ms = 1900) { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ve'), ms); }
function desenharEstufa() {
  const el = $('#estufa');
  if (el.children.length !== E.est.length) el.innerHTML = E.est.map((_, i) => `<button class="cel" data-a="item" data-i="${i}"></button>`).join('');
  E.est.forEach((it, i) => { const b = el.children[i], id = it ? it.id : 0; if (b.dataset.id === String(id)) return; b.dataset.id = id; b.className = 'cel' + (it ? ' tem' : ''); b.innerHTML = it ? comida(it.k, it.q < 2 ? 'passado' : 'ponto') : ''; b.setAttribute('aria-label', it ? nomeDe(it.k) + (it.q < 2 ? ', passou do ponto' : '') : 'Lugar vazio'); });
}
const nomeDe = k => k.startsWith('S:') ? VALIDOS[k] : (COZINHA[k] || INGREDIENTES[k]).nome;
function montarCozinha() {
  const bin = k => { const o = RECEITAS[k] || INGREDIENTES[k] || CARNE; return `<button class="bin ${o.dia === E.num && E.num > 1 ? 'novo' : ''}" data-a="bin" data-k="${k}" aria-label="${o.nome}" title="${o.nome}">${comida(k, o.est && o.est !== 'beb' ? 'cru' : 'ponto')}</button>`; };
  $('#cozinha').innerHTML = Object.entries(ESTACOES).map(([e, o]) => {
    if (o.dia > E.num) return `<div class="est ${e} fecha">${o.nome}: chega no dia ${o.dia}</div>`;
    const bins = e === 'tabua' ? Object.keys(INGREDIENTES).filter(k => INGREDIENTES[k].dia <= E.num) : e === 'chapa' ? ['burger'] : E.menu.filter(k => RECEITAS[k].est === e);
    const sl = e === 'tabua' ? '<button id="tab" data-a="tabua" aria-label="Tábua"></button>' : `<div class="grupo" style="flex-grow:${E.tach[e].length}">${E.tach[e].map((_, i) => `<button class="slot vazio" data-a="slot" data-e="${e}" data-i="${i}" aria-label="${o.nome}, vazio"></button>`).join('')}</div>`;
    return `<div class="est ${e}"><h3>${o.nome}</h3><div class="lin"><div class="grupo b" style="flex-grow:${e === 'tabua' ? '' : bins.length}">${bins.map(bin).join('')}</div>${sl}</div></div>`;
  }).join('');
  desenharTabua();
}
function desenharTabua() {
  const el = $('#tab'); if (!el) return;
  const t = E.tabua, n = nomeTabua();
  el.innerHTML = t ? svg('0 0 64 64', sanduiche(t.ing, !!n, t.q), 'com') + (n ? `<em>${n.replace('X-salada sem', 'Sem')}</em>` : '') : '<small>Comece pelo pão</small>';
  el.classList.toggle('serve', !!n); el.setAttribute('aria-label', t ? (n ? `Fechar ${n}` : 'Sanduíche em montagem') : 'Tábua vazia');
  $$('.est.tabua .bin').forEach(b => b.classList.toggle('usa', !!t && (b.dataset.k === 'pao' || t.ing.includes(b.dataset.k))));
}
const mistura = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
function ceu(f) {
  const q = E?.cfg.evento === 'chuva' ? [['#7f96ab', '#b9c8d2'], ['#7f96ab', '#b9c8d2'], ['#58677f', '#8f9bb0']] : [['#6fc8ea', '#fff0c9'], ['#48b4e6', '#d8f3f4'], ['#6a4fa0', '#ff9a6a']];
  const i = f < .5 ? 0 : 1, g = f < .5 ? f * 2 : f * 2 - 1, c = $('#cena').style;
  c.setProperty('--c1', mistura(q[i][0], q[i + 1][0], g)); c.setProperty('--c2', mistura(q[i][1], q[i + 1][1], g)); c.setProperty('--jan', f > .72 ? '#ffe27a' : '#4a6a86');
}
function hud(pulo) {
  const v = E.vendas + E.gorj, m = E.cfg.meta, f = Math.min(1, E.t / E.cfg.dur), min = Math.floor(f * 60) * 10;
  $('#dia b').textContent = E.livre ? 'Livre' : `Dia ${E.num}`; $('#dia span').textContent = f >= 1 ? 'Fechando' : `${8 + Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`;
  $('#barra').hidden = E.livre; $('#barra i').style.width = m ? Math.min(100, v / (m * 1.6) * 100) + '%' : 0; $('#barra u').style.left = '62.5%';
  $('#valor').innerHTML = `${reais(v)} <small>${E.livre ? 'recorde ' + reais(S.recorde) : 'de ' + reais(m)}</small>`;
  const c = $('#combo'); c.hidden = E.combo < 2; c.innerHTML = ic('fogo') + E.combo; c.title = `${E.combo} pedidos perfeitos seguidos`;
  if (pulo && !c.hidden) { c.classList.remove('pula'); void c.offsetWidth; c.classList.add('pula'); }
  ceu(f);
}
let ultHud = 0;
function quadro(agora) {
  E.lugares.forEach((c, j) => { if (!ativo(c)) return; const p = lugarEl(j).querySelector('.pac'), f = c.p / c.max; p.firstChild.style.width = Math.max(0, f * 100) + '%'; p.className = 'pac ' + (f > .5 ? '' : f > .22 ? 'm' : 'b'); });
  $$('.slot').forEach(el => {
    const e = el.dataset.e, s = E.tach[e]?.[el.dataset.i], f = s ? fase(e, s) : 'vazio', chave = s ? s.k + f : '';
    if (el.dataset.c !== chave) {
      el.dataset.c = chave; el.className = 'slot ' + f; el.setAttribute('aria-label', s ? `${nomeDe(s.k)}: ${{ cru: 'preparando', ponto: 'no ponto', passado: 'passou do ponto', queimado: 'queimado' }[f]}` : `${ESTACOES[e].nome}, vazio`);
      if (!s) el.innerHTML = '';
      else if (e === 'beb') el.innerHTML = `<div class="enche sombra">${comida(s.k)}</div><div class="enche cheio">${comida(s.k)}</div>`;
      else { const r = COZINHA[s.k], j = r.jan * (1 + efeito('termo') / 100), T = r.tempo + j + PASSA, a = r.tempo / T * 100, b = (r.tempo + j) / T * 100;
        el.innerHTML = `${comida(s.k, f)}<div class="bar" style="background:linear-gradient(90deg,#fff ${a}%,#4cc05e ${a}% ${b}%,#ff7a2a ${b}%)"><b></b></div>`; el.dataset.total = T; }
    }
    if (!s) return;
    if (e === 'beb') el.lastChild.style.clipPath = `inset(${Math.max(0, 100 - s.t / COZINHA[s.k].tempo * 100)}% 0 0 0)`;
    else el.querySelector('.bar b').style.left = Math.min(100, s.t / el.dataset.total * 100) + '%';
  });
  if (agora - ultHud > 250) { ultHud = agora; hud(); }
}
let ult = 0;
function laco(t) {
  const dt = Math.min(.1, (t - ult) / 1000); ult = t;
  if (E && !pausado) { passo(dt); if (!E.acabou) quadro(t); }
  requestAnimationFrame(laco);
}

// ---------- telas ----------
let telaAtual = 'inicio';
function tela(t) { telaAtual = t; jogo.dataset.tela = t; $('#painel').scrollTop = 0; $('#voa').innerHTML = ''; esconderBalao(); if (t !== 'jogo') { jogo.classList.remove('chove', 'joga'); $('#aviso').classList.remove('ve'); } }
const estrelas = n => `<div class="est3" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => svg('0 0 24 24', IC.estrela, 'ic ' + (i <= n ? 's' : ''))).join('')}</div>`;
const bt = (a, t, c = '') => `<button class="bt ${c}" data-a="${a}">${t}</button>`;
function plateia(tipos) { // clientes de enfeite nas telas fora do expediente
  $('#lugares').innerHTML = tipos.map((t, i) => `<div class="lugar">${t ? `<div class="corpo">${pessoa(t, [6, 13, 24, 35][i], 0)}</div>` : ''}</div>`).join(''); ceu(.25);
}
function decorar() {
  const u = S.uso, t = DECOR.toldo.itens.find(x => x.id === u.toldo) || DECOR.toldo.itens[0];
  $('#toldo').innerHTML = toldoSvg(t.cor); document.documentElement.style.setProperty('--azul', azulejoUrl(u.azulejo));
  $('#varais').innerHTML = ['bandeiras', 'luzes'].filter(x => u.enfeite.includes(x)).map(varal).join('');
  $('#objetos').innerHTML = Object.keys(ENFEITE).filter(x => u.enfeite.includes(x)).map(x => ENFEITE[x].replace('class=""', `class="${x}"`)).join('');
}
const somBt = () => { const on = S.op.efeitos || S.op.musica; $('#bsom').innerHTML = ic(on ? 'som' : 'mudo'); $('#bsom').setAttribute('aria-label', on ? 'Desligar som' : 'Ligar som'); return on; };
function telaInicio() {
  E = null; tela('inicio'); plateia(['estudante', 'vovo', 'motoboy', 'caramelo']);
  const novo = !S.prog && !S.dinheiro;
  $('#painel').innerHTML = `<div class="bots">${bt(novo ? 'abrir' : 'continuar', novo ? 'Abrir a lanchonete' : 'Continuar', 'p g')}${novo ? '' : bt('dias', 'Dias') + bt('loja', 'Loja')}${bt('opcoes', 'Opções')}</div>`;
}
function telaDias() {
  E = null; tela('dias'); plateia(['turista', 'crianca', 'indecisa', 'critica']);
  $('#painel').innerHTML = `<div class="topo"><h2>Escolha o dia</h2>${bt('loja', 'Loja')}${bt('inicio', 'Início')}</div><div class="dias">${DIAS.map((d, i) => `<button data-a="dia" data-i="${i}" class="${i === S.prog ? 'atual' : ''}" ${i > S.prog ? 'disabled' : ''} aria-label="Dia ${i + 1}, ${d.nome}${i > S.prog ? ', bloqueado' : ''}"><small>${SEMANA[i % 6]}</small><b>${i + 1}</b>${i > S.prog ? ic('cadeado') : estrelas(S.estrelas[i] || 0)}</button>`).join('')}</div>
    <div class="bots" style="margin-top:14px"><button class="bt p" data-a="dia" data-i="${DIAS.length}" ${S.prog < DIAS.length ? 'disabled' : ''}>${S.prog < DIAS.length ? 'Turno livre: termine o dia 18' : 'Turno livre' + (S.recorde ? ' (recorde ' + reais(S.recorde) + ')' : '')}</button></div>`;
}
let escolhido = 0;
function telaDia(n) {
  escolhido = n; E = null; tela('dia'); const livre = n >= DIAS.length, d = livre ? LIVRE : DIAS[n], num = n + 1;
  const nv = livre ? [] : Object.keys(RECEITAS).filter(k => RECEITAS[k].dia === num), cl = livre ? [] : Object.keys(CLIENTES).filter(k => CLIENTES[k].dia === num && num > 1);
  plateia([cl[0] || sorte(['estudante', 'vovo']), null, null, cl[0] ? null : 'crianca']);
  $('#painel').innerHTML = `<div class="topo"><h2>${livre ? '' : 'Dia ' + num + ': '}${d.nome}</h2></div>
    ${livre ? '' : `<p class="meta">Meta do dia: ${reais(d.meta)}</p>`}${d.aviso ? `<p>${d.aviso}</p>` : ''}
    ${num === 1 ? '' : nv.map(k => `<div class="novid"><div>${comida(k)}</div><div><b>Receita nova: ${RECEITAS[k].nome}</b><p>${RECEITAS[k].dica}</p></div></div>`).join('')}
    ${cl.map(k => `<div class="novid"><div class="pessoa">${pessoa(k, 7, 0)}</div><div><b>Cliente novo: ${CLIENTES[k].nome}</b><p>${CLIENTES[k].fala}</p></div></div>`).join('')}
    <div class="bots" style="margin-top:14px">${bt('comecar', 'Abrir as portas', 'p')}${num > 1 ? bt('loja', 'Loja') : ''}${bt('dias', 'Dias')}</div>`;
}
let aba = 'equip';
function telaLoja(manter) {
  const y = manter ? $('#painel').scrollTop : 0; E = null; tela('loja'); if (!manter) plateia([null, 'estudante', null, 'vovo']);
  const num = S.prog + 1;
  const equip = () => `<div class="cartas">${Object.entries(LOJA).map(([k, o]) => { const n = nivel(k), p = o.precos[n], fech = o.dia > num;
    return `<div class="carta"><div><h3>${o.nome}</h3><p>${o.txt(o.valores[n])}${p ? `<br>Depois: ${o.txt(o.valores[n + 1]).toLowerCase()}` : ''}</p></div><div><div class="niv">${o.precos.map((_, i) => `<i class="${i < n ? 's' : ''}"></i>`).join('')}</div>
      <button class="bt ${p && !fech && S.dinheiro >= p ? 'p' : ''}" data-a="comprar" data-k="${k}" ${!p || fech || S.dinheiro < p ? 'disabled' : ''}>${!p ? 'No máximo' : fech ? `A partir do dia ${o.dia}` : reais(p)}</button></div></div>`; }).join('')}</div>`;
  const decor = () => `<p>Cada item comprado aumenta as gorjetas em 3%. Agora: ${simpatia()}% a mais.</p>` + Object.entries(DECOR).map(([g, o]) => `<p class="sub">${o.nome}</p><div class="cartas">${o.itens.map(x => { const tem = S.tem.includes(x.id), usa = o.varios ? S.uso.enfeite.includes(x.id) : S.uso[g] === x.id;
    const am = g === 'toldo' ? `<div class="am" style="background:repeating-linear-gradient(90deg,${x.cor[0]} 0 22px,${x.cor[1]} 22px 44px)"></div>` : g === 'azulejo' ? `<div class="am" style='background:${azulejoUrl(x.id)} 0 0/32px'></div>` : `<div class="am o">${ENFEITE[x.id] || svg('0 0 120 50', x.id === 'luzes' ? `<path d="M0 6q60 30 120 0" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="25" cy="22" r="8" class="luz"/><circle cx="60" cy="29" r="8" class="luz"/><circle cx="95" cy="22" r="8" class="luz"/>` : `<path d="M0 6h120" stroke="${INK}" stroke-width="2"/><path d="M10 6h26v32l-13-10-13 10z" fill="#ffc42e"/><path d="M47 6h26v32l-13-10-13 10z" fill="#ef4a32"/><path d="M84 6h26v32l-13-10-13 10z" fill="#e8368f"/>`)}</div>`;
    return `<div class="carta"><h3>${x.nome}</h3>${am}<button class="bt ${!tem && S.dinheiro >= x.preco ? 'p' : ''}" data-a="decor" data-g="${g}" data-k="${x.id}" ${(!tem && S.dinheiro < x.preco) || (usa && !o.varios) ? 'disabled' : ''}>${!tem ? reais(x.preco) : usa ? (o.varios ? 'Guardar' : 'Em uso') : 'Usar'}</button></div>`; }).join('')}</div>`).join('');
  $('#painel').innerHTML = `<div class="topo"><h2>Loja</h2><span class="grana">${reais(S.dinheiro)}</span><button class="bt p" data-a="continuar">${S.prog < DIAS.length ? `Ir para o dia ${S.prog + 1}` : 'Escolher o dia'}</button></div>
    <div class="abas"><button data-a="aba" data-k="equip" aria-pressed="${aba === 'equip'}">Equipamentos</button><button data-a="aba" data-k="decor" aria-pressed="${aba === 'decor'}">Decoração</button></div>${aba === 'equip' ? equip() : decor()}`;
  $('#painel').scrollTop = y;
}
function telaFim({ total, est, extra, final }) {
  const e = E, m = e.cfg.meta; tela('fim'); plateia(est || e.livre ? ['estudante', 'caramelo', 'vovo', 'indecisa'] : [null, 'caramelo', null, null]);
  const tit = final ? 'A rua inteira é freguesa' : e.livre ? extra || 'Turno encerrado' : est ? ['', 'Meta batida', 'Dia ótimo', 'Dia perfeito'][est] : 'Meta não batida';
  $('#painel').innerHTML = `<div class="topo"><h2>${tit}</h2></div>
    ${final ? `<p style="margin-bottom:10px">Você passou pelos 18 dias e juntou ${S.estrelas.reduce((a, b) => a + (b || 0), 0)} de 54 estrelas. O turno livre está aberto, e dá para voltar aos dias em que faltou estrela.</p>` : ''}
    <div class="fim"><div class="gr">${e.livre ? '' : estrelas(est)}</div><div class="conta"><div>Vendas <b>${reais(e.vendas)}</b></div><div>Gorjetas <b>${reais(e.gorj)}</b></div><div class="tot">Caixa <b>${reais(total)}</b></div>
    ${e.livre ? '' : `<div>${est === 3 ? 'Meta' : est ? `Para ${est + 1} estrelas` : 'Meta'} <b>${reais(est && est < 3 ? Math.ceil(m * (est === 1 ? 1.3 : 1.6)) : m)}</b></div>`}<div>Clientes atendidos <b>${e.felizes}</b></div><div>Foram embora <b>${e.perdidos}</b></div><div>Maior sequência <b>${e.maxCombo}</b></div></div></div>
    ${est || e.livre ? '' : '<p style="margin-bottom:12px">O dinheiro ficou com você. Melhore algo na loja e tente de novo.</p>'}
    <div class="bots">${bt('loja', 'Ir para a loja', 'p')}${est && e.n < DIAS.length - 1 ? bt('continuar', 'Próximo dia') : ''}${bt('repetir', 'Repetir')}${bt('dias', 'Dias')}</div>`;
}
let antesModal, acaoSim;
function modal(html) { if ($('#modal').hidden) antesModal = document.activeElement; $('#modal').hidden = false; $('#modal>div').innerHTML = html; $('#modal>div').scrollTop = 0; $('#modal>div').focus(); }
function fecharModal() { $('#modal').hidden = true; antesModal?.focus?.({ preventScroll: true }); }
const chaveSom = (q, n) => `<button class="liga" role="switch" aria-checked="${S.op[q]}" data-a="op" data-k="${q}">${n}<i></i></button>`;
function pausar() {
  if (!E || E.acabou || telaAtual !== 'jogo') return; pausado = true; Som.fritando(0);
  modal(`<h2>Pausa</h2>${chaveSom('musica', 'Música')}${chaveSom('efeitos', 'Efeitos')}<p class="sub">Cardápio de hoje</p><div class="rec">${E.menu.map(k => { const r = RECEITAS[k]; return `<div>${comida(k)}<span><b>${r.nome}</b><small>${r.ing ? 'Pão, ' + r.ing.map(i => i === 'burger' ? 'carne' : i).join(', ') : ESTACOES[r.est].nome} · ${reais(r.preco)}</small></span></div>`; }).join('')}</div>
    <div class="bots">${bt('voltar', 'Continuar', 'p')}${bt('repetir', 'Recomeçar o dia')}${bt('dias', 'Sair')}</div>`);
}
function opcoes() { modal(`<h2>Opções</h2>${chaveSom('musica', 'Música')}${chaveSom('efeitos', 'Efeitos')}<p style="margin-top:12px">No teclado: teclas 1 a 4 entregam aos clientes, P pausa.</p><div class="bots">${bt('fechar', 'Pronto', 'p')}${S.prog || S.dinheiro ? bt('apagar', 'Apagar progresso') : ''}</div>`); }
function voltar() { fecharModal(); pausado = false; ult = performance.now(); }

const ACOES = {
  bin: d => tocarBin(d.k), slot: d => tocarSlot(d.e, +d.i), tabua: tocarTabua, item: d => tocarItem(+d.i), cli: d => tocarCliente(+d.i),
  lixo: () => modoLixo(!E.lixo), pausa: pausar, voltar, fechar: fecharModal, opcoes,
  som: () => { const on = !(S.op.efeitos || S.op.musica); S.op = { efeitos: on, musica: on }; Som.ajustar('efeitos', on); Som.ajustar('musica', on); salvar(); somBt(); },
  op: (d, el) => { S.op[d.k] = !S.op[d.k]; Som.ajustar(d.k, S.op[d.k]); el.setAttribute('aria-checked', S.op[d.k]); salvar(); somBt(); },
  abrir: () => novoDia(0), continuar: () => S.prog >= DIAS.length ? telaDias() : telaDia(S.prog),
  dias: () => { fecharModal(); telaDias(); }, inicio: telaInicio, loja: () => telaLoja(), dia: d => telaDia(+d.i), comecar: () => novoDia(escolhido), repetir: () => { fecharModal(); novoDia(E.n); },
  aba: d => { aba = d.k; telaLoja(true); $('#painel').scrollTop = 0; },
  comprar: d => { const n = nivel(d.k), p = LOJA[d.k].precos[n]; if (!p || S.dinheiro < p) return; S.dinheiro -= p; S.loja[d.k] = n + 1; Som.fx('compra'); salvar(); telaLoja(true); },
  decor: d => {
    const o = DECOR[d.g], x = o.itens.find(i => i.id === d.k), tem = S.tem.includes(x.id);
    if (!tem) { if (S.dinheiro < x.preco) return; S.dinheiro -= x.preco; S.tem.push(x.id); Som.fx('compra'); }
    if (!o.varios) S.uso[d.g] = x.id; else if (tem && S.uso.enfeite.includes(x.id)) S.uso.enfeite = S.uso.enfeite.filter(i => i !== x.id); else S.uso.enfeite.push(x.id);
    salvar(); decorar(); telaLoja(true);
  },
  apagar: () => modal(`<h2>Apagar tudo?</h2><p>Dias, dinheiro e compras voltam ao começo.</p><div class="bots">${bt('fechar', 'Manter', 'p')}${bt('apagar2', 'Apagar')}</div>`),
  apagar2: () => { const op = S.op; S = PADRAO(); S.op = op; salvar(); decorar(); fecharModal(); telaInicio(); },
};

// ---------- entrada: toque, clique, arrasto e teclado ----------
let arr = null, engolir = false;
document.addEventListener('click', ev => {
  Som.ligar(); if (engolir) { engolir = false; return; }
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
  if (['bin', 'slot', 'tabua', 'item', 'cli', 'lixo'].includes(el.dataset.a) && (!E || pausado)) return;
  ACOES[el.dataset.a](el.dataset, el);
});
document.addEventListener('pointerdown', ev => {
  engolir = false; if (!E || pausado || E.tut) return;
  const el = ev.target.closest('.bin,.slot,.cel.tem,#tab'); if (!el) return;
  arr = { el, d: el.dataset, x: ev.clientX, y: ev.clientY, id: ev.pointerId, g: null };
});
document.addEventListener('pointermove', ev => {
  if (!arr || ev.pointerId !== arr.id) return;
  if (!arr.g) {
    if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 12) return;
    const s = arr.el.querySelector('.cheio .com') || arr.el.querySelector('.com'); if (!s) { arr = null; return; }
    arr.g = document.createElement('span'); arr.g.append(s.cloneNode(true)); $('#voa').append(arr.g);
  }
  const J = jogo.getBoundingClientRect(); arr.g.style.left = ev.clientX - J.left + 'px'; arr.g.style.top = ev.clientY - J.top + 'px';
  const sob = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.lugar'); $$('.lugar').forEach(l => l.classList.toggle('quer', l === sob));
});
function largar(ev) {
  if (!arr || ev.pointerId !== arr.id) return;
  const a = arr; arr = null; if (!a.g) return;
  a.g.remove(); $$('.quer').forEach(l => l.classList.remove('quer')); engolir = true; setTimeout(() => engolir = false, 60);
  if (ev.type === 'pointercancel' || !E || pausado) return;
  soltar(a.d, document.elementFromPoint(ev.clientX, ev.clientY));
}
document.addEventListener('pointerup', largar); document.addEventListener('pointercancel', largar);
function soltar(d, em) {
  if (!em) return;
  const cli = em.closest('.lugar'), lixo = em.closest('#lixo'), est = em.closest('#balcao'), tab = em.closest('.est.tabua'), estac = em.closest('.est');
  if (d.a === 'bin') { const alvo = INGREDIENTES[d.k] ? tab : estac?.classList.contains(COZINHA[d.k].est); if (alvo) tocarBin(d.k); }
  else if (d.a === 'item') {
    const it = E.est[+d.i]; if (!it) return;
    if (lixo) { E.est[+d.i] = null; Som.fx('nao'); desenharEstufa(); }
    else if (cli && entregar(+cli.dataset.i, it)) { E.est[+d.i] = null; desenharEstufa(); }
  } else if (d.a === 'slot') {
    const i = +d.i;
    if (lixo) { if (E.tach[d.e][i]) { E.tach[d.e][i] = null; Som.fx('nao'); } }
    else if (cli) { const it = pegar(d.e, i); if (it && it.k === 'burger') avisar('A carne vai no sanduíche'); else if (it && entregar(+cli.dataset.i, it)) E.tach[d.e][i] = null; }
    else if (est || tab) tocarSlot(d.e, i);
  } else if (d.a === 'tabua' || d.a === undefined) {
    if (!E.tabua) return;
    if (lixo) { E.tabua = null; Som.fx('nao'); desenharTabua(); }
    else if (cli && nomeTabua()) { if (entregar(+cli.dataset.i, { k: chaveSand(E.tabua.ing), q: E.tabua.q })) { E.tabua = null; desenharTabua(); } }
    else if (est) tocarTabua();
  }
}
document.addEventListener('keydown', ev => {
  const mod = !$('#modal').hidden;
  if (ev.key === 'Escape' || ev.key.toLowerCase() === 'p') { if (mod) E ? voltar() : fecharModal(); else pausar(); }
  else if (/^[1-4]$/.test(ev.key) && E && !pausado) tocarCliente(+ev.key - 1);
  else if (ev.key === 'Tab' && mod) { const b = [...$('#modal').querySelectorAll('button')], i = b.indexOf(document.activeElement); ev.preventDefault(); b[(i + (ev.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); Som.dormir(); } });
document.addEventListener('contextmenu', ev => { if (telaAtual === 'jogo') ev.preventDefault(); });

$('#fundo').innerHTML = rua(); $('#bpausa').innerHTML = ic('pausa'); $('#lixo').innerHTML = ic('lixo');
decorar(); somBt(); telaInicio(); requestAnimationFrame(laco);
