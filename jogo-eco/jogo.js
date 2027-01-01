// Telas, controles e progresso. As regras do jogo estão no Rust (rust/src).
{
  const $ = i => document.getElementById(i), corpo = document.body, tela = $('tela');
  const EV = { pulo: 1, pouso: 2, gravou: 4, laser: 8, agua: 16, liga: 32, desliga: 64, venceu: 128, rebobina: 256, inicio: 512, cheio: 1024, tempo: 2048, passo: 4096, apagou: 8192, reabriu: 65536, parou: 131072 };
  // situação da fita, na ordem do Rust
  const ESPERA = 0, GRAVA = 1, DESLIGA = 2, REBOBINA = 3, VENCEU = 4, VOLTA = 5, PARADA = 6, PRESO = 7;
  const CHAVE = 'eco:v1', FITA = 900;
  let W, n = 0, demo = false, antes = 'menu', hud, aspecto = 1, pausado = false, areaSuja = true, andou = false;

  // --- progresso, guardado pelo nome de cada fase ---
  // a versão 1 guardava pela posição; esta é a ordem que ela tinha
  const V1 = ['primeiro-eco', 'dois-lugares', 'degrau', 'escudo', 'agenda', 'ponte-de-luz', 'hora-marcada', 'torre', 'elevador', 'tres-vozes', 'revezamento', 'coro'];
  const objeto = x => !!x && typeof x === 'object';
  function limpa(v) {
    if (!objeto(v)) return null;
    const num = x => Number.isFinite(x) && x >= 0 ? x : 99, m = Array.isArray(v.m) ? v.m : [];
    return { ...v, m: [true, !!m[1], !!m[2]], t: num(v.t), e: num(v.e) };
  }
  const junta = (a, b) => !a ? b : !b ? a : { ...a, m: a.m.map((x, i) => x || b.m[i]), t: Math.min(a.t, b.t), e: Math.min(a.e, b.e) };
  function leSalvo() {
    let s; try { s = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
    if (!objeto(s) || Array.isArray(s)) s = {};
    const fases = {};
    // nomes que esta versão não conhece continuam guardados
    for (const [k, v] of Object.entries(objeto(s.fases) ? s.fases : {})) { const nome = /^\d+$/.test(k) ? V1[k] ?? k : k, x = limpa(v); if (x) fases[nome] = junta(fases[nome], x); }
    return { ...s, fases, mudo: !!s.mudo };
  }
  const salvo = leSalvo();
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch {} };
  if (Object.keys(salvo.fases).length) guarda();

  let total = DADOS.fases.length, porSetor = Math.ceil(total / 3);
  const slug = k => DADOS.fases[k].id, feita = k => Object.hasOwn(salvo.fases, slug(k)) ? salvo.fases[slug(k)] : undefined;
  const ENSINO = 6;
  /** As seis primeiras abrem em ordem. Depois, há sempre duas fases novas à escolha, para uma difícil não travar ninguém. */
  function abertas() {
    const r = new Set(); let ultima = -1;
    for (let k = 0; k < total; k++) if (feita(k)) ultima = k;
    for (let k = 0; k < total; k++) if (k <= ultima || k === 0 || (k < ENSINO && feita(k - 1))) r.add(k);
    let ensinou = true; for (let k = 0; k < Math.min(ENSINO, total); k++) ensinou &&= !!feita(k);
    if (ensinou || ultima >= ENSINO) for (let k = ENSINO, v = 0; k < total && v < 2; k++) if (!feita(k)) { r.add(k); v++; }
    return r;
  }
  /** Próxima fase aberta e não resolvida depois de `de`, ou a primeira que faltar. */
  function proxima(de = -1) {
    const a = [...abertas()].filter(k => !feita(k)).sort((x, y) => x - y);
    return a.find(k => k > de) ?? a[0] ?? -1;
  }
  const virgula = (v, c = 1) => v.toFixed(c).replace('.', ',');

  function mostra(t) {
    if (t === 'menu' || t === 'jogo') antes = t;
    corpo.dataset.tela = t;
    pausado = t === 'pausa' || t === 'dicas' || ((t === 'como' || t === 'fases') && antes === 'jogo');
    W.modo(pausado ? 3 : antes === 'menu' ? 1 : 0);
    // com um painel aberto, o Tab não passeia pelos botões de trás
    $('hud').inert = t !== 'jogo';
    solta(); areaSuja = true;
    document.activeElement?.blur?.();
    const s = $('p-' + t); if (!s || corpo.classList.contains('dedo')) return;
    (s.querySelector('.forte:not([hidden])') ?? s.querySelector('button:enabled:not([hidden])'))?.focus({ preventScroll: true });
  }
  let fimVem = 0;
  // entre o anel e a tela de vitória, nada abre por cima
  const vencida = () => !demo && hud?.[0] === VENCEU;
  function abre(k) {
    clearTimeout(fimVem); n = k; demo = false; andou = false; corpo.classList.remove('demo');
    W.carregar(k, 0); Desenho.trocaNivel();
    $('h-nome').replaceChildren(Object.assign(document.createElement('span'), { textContent: `${k + 1}. ${DADOS.fases[k].nome}` }));
    escreve('h-dica', DADOS.fases[k].intro); montaFita(); mostra('jogo');
  }
  // a partida da pessoa fica guardada no Rust enquanto a solução passa
  function espia(v) {
    demo = v; corpo.classList.toggle('demo', v);
    W.espia(v ? 1 : 0); montaFita(); mostra('jogo');
  }
  function menu() {
    clearTimeout(fimVem); demo = true; corpo.classList.remove('demo');
    const k = DADOS.fases.findIndex(f => f.id === 'torre-viva');
    W.carregar(k < 0 ? 0 : k, 1); Desenho.trocaNivel();
    $('b-joga').textContent = Object.keys(salvo.fases).length && proxima() >= 0 ? 'Continuar' : 'Jogar';
    mostra('menu');
  }
  const joga = () => { const k = proxima(); if (k < 0) listaFases(); else abre(k); };

  // --- dicas: três passos, e só depois a solução ---
  const vistas = {};
  function dicas(mais) {
    const f = DADOS.fases[n], todas = f.dicas ?? [], v = vistas[f.id] = Math.min(todas.length, (vistas[f.id] ?? 0) + (mais ? 1 : 0));
    $('d-intro').textContent = f.intro;
    // só acrescenta a que falta, para o leitor de tela ler apenas a nova
    const l = $('d-lista'); if (l.dataset.fase !== f.id || l.children.length > v) { l.replaceChildren(); l.dataset.fase = f.id; }
    while (l.children.length < v) l.append(Object.assign(document.createElement('li'), { textContent: todas[l.children.length] }));
    const falta = v < todas.length, solucao = !falta || !!feita(n);
    $('b-maisdica').hidden = !falta; $('b-maisdica').textContent = v ? `Mostrar outra dica (${v + 1} de ${todas.length})` : 'Mostrar a primeira dica';
    $('b-maisdica').classList.toggle('forte', falta);
    $('b-ver').hidden = !solucao; $('b-ver').classList.toggle('forte', !falta);
    $('d-nota').textContent = solucao ? 'Ver a solução não apaga a sua partida.' : 'São três, da mais leve à mais direta. Depois delas dá para ver uma solução.';
    if (mais && !corpo.classList.contains('dedo')) $(falta ? 'b-maisdica' : 'b-ver').focus();
  }
  const abreDicas = () => { dicas(false); mostra('dicas'); };

  // --- fita de gravação: uma pista por voz ---
  const CORES = ['--e1', '--e2', '--e3', '--e4'];
  let pistas = [];
  function montaFita() {
    W.quadro(0, aspecto); hud = le();
    const lim = hud[3]; pistas = [];
    $('pistas').replaceChildren(...[...Array(lim + 1)].map((_, k) => {
      const l = document.createElement('div'), s = document.createElement('span'), d = document.createElement('div'), i = document.createElement('i'), q = document.createElement('i');
      l.className = 'pista'; s.textContent = k ? `Eco ${k}` : 'Você'; l.style.setProperty('--c', `var(${k ? CORES[k - 1] : '--eu'})`);
      q.className = 'resto'; d.append(q, i); l.append(s, d); pistas.push({ l, i, q }); return l;
    }));
    areaSuja = true;
  }
  const le = () => new Float32Array(W.memory.buffer, W.onde(8), W.quanto(8));
  const apaga = (id, v) => { const b = $(id); if (b.ariaDisabled !== String(v)) b.ariaDisabled = String(v); };
  const escreve = (id, x) => { const e = $(id); if (e.textContent !== x) e.textContent = x; };
  let ensinaVolta = 3, faseAntes = -1;
  function pintaFita() {
    const f = hud[0], ecos = hud[2], t = Math.min(hud[1] / FITA, 1);
    pistas.forEach((p, k) => {
      const v = k ? hud[7 + k] / FITA : t, vaga = k > ecos;
      if (p.vaga !== vaga) { p.l.classList.toggle('vaga', vaga); p.vaga = vaga; }
      const w = (v * 100).toFixed(1); if (p.w !== w) { p.i.style.width = w + '%'; p.w = w; }
      if (k) return;
      // o trecho desfeito continua na fita, mais claro, até a pessoa seguir dali
      const r = f === REBOBINA ? '0.0' : (hud[15] / FITA * 100).toFixed(1); if (p.r !== r) { p.q.style.width = r + '%'; p.r = r; }
    });
    $('agulha').style.left = `calc(var(--nome) + (100% - var(--nome)) * ${t.toFixed(4)} - 1px)`;
    // apagados, mas ainda respondem com o motivo
    apaga('b-eco', !((f === GRAVA || f === PARADA) && hud[1] > 12 && ecos < hud[3]));
    apaga('b-apaga', ecos < 1);
    apaga('b-refaz', f === ESPERA);
    apaga('b-volta', f === ESPERA && !hud[18]);
    $('b-volta').classList.toggle('on', f === VOLTA); $('b-rapido').classList.toggle('on', hud[17] > 1); $('b-demo-rapido').classList.toggle('on', hud[17] > 1);
    corpo.classList.toggle('gravando', f === GRAVA); corpo.classList.toggle('voltando', f === VOLTA);
    if (corpo.classList.toggle('preso', f === PRESO && !demo)) escreve('preso', ['', 'Caiu na água.', 'O laser parou a gravação e não há vaga para outro eco.', 'A fita acabou e não há vaga para outro eco.'][hud[16]]);
    else escreve('preso', '');
    if (f !== faseAntes) {
      // no toque a apresentação da fase aparece uma vez só, e depois a fase ocupa o lugar dela
      if (f === GRAVA && !andou) { andou = true; areaSuja = true; }
      if (f === ESPERA && ecos > 0 && faseAntes >= 0) ensinaVolta--;
      faseAntes = f;
      $('h-dica').classList.toggle('curta', f !== ESPERA || ecos > 0);
    }
    const nova = f === ESPERA && !ecos && !(andou && corpo.classList.contains('dedo')), parada = f === PARADA, ensina = f === ESPERA && ecos > 0 && ensinaVolta >= 0;
    if (parada) escreve('h-dica', `Tempo parado em ${virgula(hud[1] / 60)} s. Ande para seguir daqui.`);
    else if (ensina) escreve('h-dica', hud[18] === 3 ? 'Para recuperar a gravação, toque em Voltar.' : hud[18] === 2 ? 'Apagou sem querer? Segure Voltar.' : `Para refazer o fim do Eco ${ecos}, segure Voltar.`);
    else if (nova) escreve('h-dica', DADOS.fases[n].intro);
    $('h-dica').classList.toggle('some', !(parada || ensina || nova));
  }
  let somBater = 0;
  function aviso(x) { const a = $('aviso'); a.textContent = x; a.classList.add('on'); clearTimeout(somBater); somBater = setTimeout(() => a.classList.remove('on'), 2600); }
  // resposta dos botões que não puderam agir, na ordem do Rust
  const CEDO = 1, SEM_ECO = 3, NO_PRESO = 5, NO_ZERO = 6;
  function explica(r, a) {
    const x = r === CEDO ? 'Ande um pouco antes de gravar o eco.' : r === SEM_ECO ? 'Ainda não há eco para apagar.'
      : r === NO_PRESO ? 'Daqui não dá para gravar. Segure Voltar e siga de outro jeito.'
      : r === NO_ZERO ? (a === 'volta' ? 'Você está no zero e não há eco para reabrir.' : 'Você já está no zero.') : '';
    if (x) { aviso(x); Som.faz('nega'); }
  }
  const age = a => { if (jogando()) explica(W.acao(a), a); };

  function acontece(e) {
    if (!e) return;
    const silencio = antes === 'menu';
    for (const k in EV) if (e & EV[k] && !(silencio && k !== 'gravou')) Som.faz(k, hud[2]);
    if (silencio || demo) return;
    if (e & EV.cheio) aviso(hud[3] > 1 ? `Só cabem ${hud[3]} ecos aqui. Apague o último para gravar outro.` : 'Só cabe um eco aqui. Apague para gravar outro.');
    else if (e & EV.laser && hud[0] !== PRESO) aviso('O laser encerrou a gravação. Seu eco fica ali.');
    else if (e & EV.tempo && hud[0] !== PRESO) aviso('Fim da fita: 15 segundos.');
    if (e & EV.venceu) venceu();
  }
  function venceu() {
    const faltava = proxima() >= 0, ecos = hud[2], t = hud[1] / 60, meta = W.fase_meta(n), mt = W.fase_tempo(n), v = feita(n);
    // cada rolo conquistado vale para sempre, mesmo em partidas diferentes
    const agora = [true, ecos <= meta, t <= mt];
    salvo.fases[slug(n)] = { m: agora.map((x, i) => x || !!v?.m?.[i]), t: Math.min(t, v?.t ?? 99), e: Math.min(ecos, v?.e ?? 99) }; guarda();
    $('f-tit').textContent = ecos < meta ? 'Você achou um atalho!' : faltava && proxima() < 0 ? 'Você resolveu todas!' : 'Fase resolvida!';
    const un = k => k === 1 ? '1 eco' : `${k} ecos`;
    $('f-marcas').innerHTML = [['Chegou ao anel', `em ${virgula(t)} segundos`], [`Com até ${un(meta)}`, `você usou ${un(ecos)}`], [`Em até ${virgula(mt)} segundos`, 'contando só a última gravação']]
      .map((x, i) => `<li class="${agora[i] ? 'on' : ''}" style="--k:${i}"><svg viewBox="0 0 32 32"><use href="#i-rolo"/></svg><span><b>${x[0]}</b>${x[1]}</span></li>`).join('');
    $('b-prox').textContent = proxima(n) < 0 ? 'Escolher fase' : 'Próxima fase';
    clearTimeout(fimVem);
    fimVem = setTimeout(() => { if (!vencida()) return; mostra('fim'); agora.forEach((x, i) => x && setTimeout(() => Som.faz('marca', i), 250 + i * 220)); }, 1100);
  }
  function listaFases() {
    const a = abertas(); let rolos = 0;
    $('lista').innerHTML = DADOS.setores.map((s, j) => `<section aria-label="${s}"><h3>${s}</h3><div>` + DADOS.fases.slice(j * porSetor, j === 2 ? total : (j + 1) * porSetor).map((f, i) => {
      const k = j * porSetor + i, v = feita(k), on = a.has(k), c = v ? v.m.filter(Boolean).length : 0; rolos += c;
      return `<button data-k="${k}" ${on ? '' : 'disabled'} aria-label="${k + 1}. ${f.nome}, ${on ? (v ? `${c} de 3 rolos` : 'aberta') : 'fechada'}"><b>${k + 1}</b><span>${f.nome}</span>`
        + (on ? `<span class="rolos">${[0, 1, 2].map(m => `<svg viewBox="0 0 32 32" class="${v?.m[m] ? 'on' : ''}"><use href="#i-rolo"/></svg>`).join('')}</span>` : '<span class="cad"><svg viewBox="0 0 32 32"><use href="#i-cad"/></svg></span>') + '</button>';
    }).join('') + '</div></section>').join('');
    $('placar').textContent = `${rolos} de ${total * 3} rolos`;
    mostra('fases');
    // começa na fase em que a pessoa está ou na próxima que falta
    const b = $('lista').querySelector(`[data-k="${antes === 'jogo' ? n : Math.max(0, proxima())}"]`);
    if (b) { b.scrollIntoView({ block: 'nearest' }); if (!corpo.classList.contains('dedo')) b.focus({ preventScroll: true }); }
  }
  function volta() { if (antes === 'jogo' && corpo.dataset.tela === 'dicas') mostra('jogo'); else if (antes === 'jogo' && corpo.dataset.tela !== 'fim') mostra('pausa'); else mostra(antes); }

  // --- controles ---
  const teclas = new Set(); let puxando = null, dedo = null, dx = 0, dy = 0, pulo = false, rato = false;
  const MAPA = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', Space: 'p' };
  // Voltar e Acelerar valem enquanto houver tecla ou dedo neles
  const segurando = { volta: new Set(), rapido: new Set() };
  function segura(qual, quem, v) {
    const c = segurando[qual]; if (v ? c.has(quem) : !c.has(quem)) return;
    v ? c.add(quem) : c.delete(quem);
    if (!W) return;
    const r = W.segura(segurando.volta.size ? 1 : 0, segurando.rapido.size ? 1 : 0);
    if (qual === 'volta' && v && !demo) { explica(r, 'volta'); if (r) c.delete(quem); else ensinaVolta = -1; }
  }
  function solta() { segurando.volta.clear(); segurando.rapido.clear(); puxando = null; if (W) { W.segura(0, 0); W.arrasta(-1); } teclas.clear(); dedo = null; dx = dy = aperto = 0; pulo = rato = false; if (W) { W.mira(0, 0, 0); manda(); } $('bola').firstElementChild.style.transform = ''; }
  // um toque mais curto que um quadro ainda vale como pulo
  let aperto = 0;
  const aperta = () => { aperto = performance.now() + 40; };
  function manda() {
    const k = t => teclas.has(t) ? 1 : 0;
    W.entrada(Math.max(-1, Math.min(1, k('d') - k('e') + dx)), Math.max(-1, Math.min(1, k('c') - k('b') + dy)), k('p') || pulo || aperto ? 1 : 0);
  }
  const jogando = () => corpo.dataset.tela === 'jogo' && !demo;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    Som.liga();
    if (e.code === 'KeyM' && !e.repeat) return trocaSom();
    if (e.code === 'Escape' && !e.repeat) { const t = corpo.dataset.tela; if (t === 'jogo') vencida() ? 0 : demo ? espia(false) : mostra('pausa'); else if (t === 'pausa') mostra('jogo'); else if (t === 'como' || t === 'fases' || t === 'dicas') volta(); return; }
    if (corpo.dataset.tela === 'jogo' && vencida()) return;
    if (corpo.dataset.tela !== 'jogo') { if (e.code.startsWith('Arrow')) passeia(e); return; }
    if (e.code === 'KeyF') return (e.repeat && !demo) || segura('rapido', 'F', true);
    if (!jogando()) return;
    // botão escolhido com Tab: Espaço e Enter são dele
    if (document.activeElement?.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return;
    if (e.code === 'KeyQ') return e.repeat || segura('volta', 'Q', true);
    if (e.code === 'KeyH' && !e.repeat) return abreDicas();
    if (MAPA[e.code]) { e.preventDefault(); teclas.add(MAPA[e.code]); if (e.code === 'Space' && !e.repeat) aperta(); manda(); }
    else if (e.repeat) return;
    else if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); age(1); }
    else if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); age(2); }
    else if (e.code === 'KeyR') age(4);
  });
  addEventListener('keyup', e => { if (e.code === 'KeyQ') segura('volta', 'Q', false); if (e.code === 'KeyF') segura('rapido', 'F', false); if (MAPA[e.code] && W) { teclas.delete(MAPA[e.code]); manda(); } });
  // setas andam entre os botões do painel, para o lado que a pessoa apontou
  function passeia(e) {
    const s = document.querySelector(`#p-${corpo.dataset.tela}`), de = document.activeElement; if (!s || de?.type === 'radio') return;
    const l = [...s.querySelectorAll('button:enabled,input')].filter(b => b.offsetParent && b !== de); if (!l.length) return;
    e.preventDefault(); if (!s.contains(de)) return l[0].focus();
    const meio = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [x, y] = meio(de), em_x = e.code === 'ArrowLeft' || e.code === 'ArrowRight', s1 = e.code === 'ArrowLeft' || e.code === 'ArrowUp' ? -1 : 1; let melhor, nota = 1e9;
    for (const b of l) { const [bx, by] = meio(b), frente = (em_x ? bx - x : by - y) * s1, lado = Math.abs(em_x ? by - y : bx - x); if (frente > 4 && frente + lado * 2 < nota) { nota = frente + lado * 2; melhor = b; } }
    melhor?.focus();
  }
  const modoDedo = v => { if (corpo.classList.contains('dedo') !== v) { corpo.classList.toggle('dedo', v); areaSuja = true; } };
  const estreita = () => innerWidth < 640;
  modoDedo(matchMedia('(pointer:coarse)').matches || estreita());
  addEventListener('resize', () => { areaSuja = true; if (estreita()) modoDedo(true); });
  const aponta = e => { const r = tela.getBoundingClientRect(); W.mira(1, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  tela.addEventListener('pointerdown', e => {
    Som.liga(); if (!jogando()) return;
    try { tela.setPointerCapture(e.pointerId); } catch {}
    if (e.pointerType === 'mouse') { if (!estreita()) modoDedo(false); if (e.button === 0) { rato = true; aponta(e); } else if (e.button === 2) { pulo = true; aperta(); manda(); } return; }
    modoDedo(true); if (!dedo) dedo = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  tela.addEventListener('pointermove', e => {
    if (rato && e.pointerType === 'mouse') aponta(e);
    if (dedo?.id !== e.pointerId) return;
    let x = (e.clientX - dedo.x) / 46, y = (e.clientY - dedo.y) / 46; const l = Math.hypot(x, y);
    // a origem acompanha o dedo que passa do limite
    if (l > 1) { dedo.x = e.clientX - x / l * 46; dedo.y = e.clientY - y / l * 46; x /= l; y /= l; }
    dx = Math.hypot(x, y) < .18 ? 0 : x; dy = Math.hypot(x, y) < .18 ? 0 : -y; manda();
    $('bola').firstElementChild.style.transform = `translate(${x * 38}px,${y * 38}px)`;
  });
  const acaba = e => {
    if (e.pointerType === 'mouse') { if (e.type !== 'pointerup' || e.button === 0) { rato = false; W?.mira(0, 0, 0); } if (e.type !== 'pointerup' || e.button === 2) { pulo = false; if (W) manda(); } }
    else if (dedo?.id === e.pointerId) { dedo = null; dx = dy = 0; manda(); $('bola').firstElementChild.style.transform = ''; }
  };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(t, acaba);
  // com os dois botões do mouse apertados, o navegador avisa o segundo por pointermove
  tela.addEventListener('mousedown', e => { if (jogando() && e.button === 2) { pulo = true; aperta(); manda(); } });
  tela.addEventListener('mouseup', e => { if (e.button === 2 && W) { pulo = false; manda(); } if (e.button === 0) { rato = false; W?.mira(0, 0, 0); } });
  addEventListener('contextmenu', e => { if (corpo.dataset.tela === 'jogo') e.preventDefault(); });
  $('t-pulo').addEventListener('pointerdown', e => { Som.liga(); pulo = true; aperta(); manda(); try { e.target.setPointerCapture(e.pointerId); } catch {} });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('t-pulo').addEventListener(t, () => { pulo = false; manda(); });

  // botões de segurar: dedo, mouse, Espaço ou Enter. Um toque de leitor de tela vale como um toque curto.
  for (const [id, qual] of [['b-volta', 'volta'], ['b-preso-volta', 'volta'], ['b-rapido', 'rapido'], ['b-demo-rapido', 'rapido']]) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { if (e.button) return; Som.liga(); try { b.setPointerCapture(e.pointerId); } catch {} segura(qual, id, true); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => segura(qual, id, false));
    b.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) segura(qual, id + 'k', true); } });
    for (const t of ['keyup', 'blur']) b.addEventListener(t, e => { if (t === 'blur' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); segura(qual, id + 'k', false); } });
    b.addEventListener('click', e => { if (e.detail) return b.blur(); segura(qual, id, true); setTimeout(() => segura(qual, id, false), qual === 'volta' ? 60 : 2000); });
  }
  // a fita também se puxa com o dedo ou o mouse
  const fita = $('fita'), passo = x => { const r = $('pistas').firstElementChild.lastElementChild.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)) * FITA; };
  fita.addEventListener('pointerdown', e => {
    if (!jogando() || puxando || e.button) return;
    Som.liga(); try { fita.setPointerCapture(e.pointerId); } catch {}
    puxando = { id: e.pointerId, x: e.clientX, foi: false };
  });
  fita.addEventListener('pointermove', e => {
    if (puxando?.id !== e.pointerId || (!puxando.foi && Math.abs(e.clientX - puxando.x) < 5)) return;
    if (W.arrasta(passo(e.clientX))) { explica(NO_ZERO, 'volta'); puxando = null; return; }
    puxando.foi = true; ensinaVolta = -1;
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) fita.addEventListener(t, e => {
    if (puxando?.id !== e.pointerId) return;
    // um toque em um ponto já gravado leva até ele
    if (t === 'pointerup' && !puxando.foi && passo(e.clientX) < hud[1]) W.arrasta(passo(e.clientX));
    puxando = null; W.arrasta(-1);
  });

  function trocaSom() { salvo.mudo = !salvo.mudo; guarda(); mudo(); }
  function mudo() { Som.mudo(salvo.mudo); corpo.classList.toggle('mudo', salvo.mudo); $('b-som').setAttribute('aria-label', salvo.mudo ? 'Ligar o som' : 'Desligar o som'); $('b-som').innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h5l8-7v22l-8-7H4z" fill="currentColor"/><path d="${salvo.mudo ? 'M22 12l7 8M29 12l-7 8' : 'M21 11q4 5 0 10M25 7q7 9 0 18'}"/></svg>`; }
  const liga = (id, f) => $(id).addEventListener('click', () => { Som.liga(); Som.faz('clique'); f(); });
  liga('b-joga', joga); liga('b-fases', listaFases); liga('b-como', () => mostra('como'));
  liga('b-pausa', () => vencida() ? 0 : demo ? espia(false) : mostra('pausa')); liga('b-segue', () => mostra('jogo'));
  liga('b-dica', () => vencida() || abreDicas()); liga('b-dica2', abreDicas); liga('b-maisdica', () => dicas(true));
  liga('b-zero', () => { mostra('jogo'); age(4); }); liga('b-limpa', () => { mostra('jogo'); age(3); });
  liga('b-ver', () => espia(true)); liga('b-fecha', () => espia(false));
  liga('b-como2', () => mostra('como')); liga('b-fases2', listaFases); liga('b-sair', menu);
  liga('b-denovo', () => abre(n)); liga('b-prox', () => { const k = proxima(n); if (k < 0) { menu(); listaFases(); } else abre(k); });
  for (const [id, a] of [['b-eco', 1], ['b-apaga', 2], ['b-refaz', 4], ['b-preso-zero', 4]]) $(id).addEventListener('click', e => { Som.liga(); age(a); if (e.detail) $(id).blur(); });

  // --- opções ---
  const reduz = matchMedia('(prefers-reduced-motion:reduce)');
  function opcoes() {
    const calmo = salvo.calmo ?? reduz.matches;
    corpo.classList.toggle('calmo', calmo); $('o-calmo').checked = calmo; W?.calmo(calmo ? 1 : 0);
    const q = ['alta', 'media', 'leve'].includes(salvo.qualidade) ? salvo.qualidade : 'auto';
    document.querySelector(`#o-qualidade [value=${q}]`).checked = true;
    Desenho.qualidade?.(q);
  }
  $('o-calmo').addEventListener('change', e => { salvo.calmo = e.target.checked; guarda(); opcoes(); });
  $('o-qualidade').addEventListener('change', e => { salvo.qualidade = e.target.value; guarda(); opcoes(); });
  reduz.addEventListener?.('change', opcoes);
  $('b-som').addEventListener('click', () => { Som.liga(); trocaSom(); $('b-som').blur(); });
  document.querySelectorAll('.volta').forEach(b => b.addEventListener('click', () => { Som.faz('clique'); volta(); }));
  $('lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Som.liga(); Som.faz('clique'); abre(+b.dataset.k); } });
  document.addEventListener('visibilitychange', () => { Som.dorme(document.hidden); if (document.hidden && jogando() && [GRAVA, DESLIGA, VOLTA].includes(hud[0])) mostra('pausa'); });
  addEventListener('blur', () => W && solta());

  // --- laço principal ---
  let ultimo = 0, lentos = 0, contados = 0;
  /** Mede o espaço livre entre a fita e os botões e manda a câmera pôr a fase nele. */
  function medeArea() {
    if (corpo.dataset.tela !== 'jogo') return;
    areaSuja = false;
    const h = innerHeight;
    if (demo) { const a = $('h-nome').getBoundingClientRect().bottom, b = $('demo').getBoundingClientRect().top - 8; return W.area(1 - (a + b) / h, (b - a) / h, .92); }
    const mesa = $('mesa').getBoundingClientRect(), topo = $('b-pausa').getBoundingClientRect(), dedo = corpo.classList.contains('dedo');
    let a, b, larga = .92;
    if (!dedo) { a = topo.top + 20; b = mesa.top - 6; }
    else if (innerWidth < innerHeight) { a = mesa.bottom + 6; b = $('b-eco').getBoundingClientRect().top - 50; if (!andou) b = Math.min(b, $('h-dica').getBoundingClientRect().top - 8); }
    else { a = mesa.bottom + 6; b = h - 50; larga = 1 - 2 * (innerWidth - $('b-eco').getBoundingClientRect().left + 4) / innerWidth; }
    W.area(1 - (a + b) / h, Math.max(.3, (b - a) / h), larga);
  }
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min((agora - ultimo) / 1000, .1); ultimo = agora;
    aspecto = Desenho.mede(tela);
    if (areaSuja) medeArea();
    W.quadro(dt, aspecto); hud = le();
    if (aperto && performance.now() > aperto) { aperto = 0; manda(); }
    acontece(W.eventos()); hud = le();
    const reb = Desenho.desenha();
    $('varre').style.opacity = reb > .02 ? reb * .55 : 0;
    if (antes === 'jogo') pintaFita();
    const anda = !pausado && corpo.dataset.tela !== 'fim' && (hud[0] === GRAVA || hud[0] === DESLIGA);
    Som.segue(hud[1] / 60 + hud[7], hud[2], !pausado && hud[0] === VOLTA ? -1 : anda ? hud[17] : 0);
    // computador lento: desenha com menos pontos (o desenho com níveis de qualidade cuida disso sozinho)
    if (!Desenho.qualidade && !document.hidden && dt > 0) { contados++; if (dt > .028) lentos++; if (contados > 90) { if (lentos > 60) Desenho.alivia(); contados = lentos = 0; } }
  }
  document.fonts?.ready.then(() => { areaSuja = true; });
  async function comeca() {
    try {
      const b = Uint8Array.from(atob(ECO_WASM), c => c.charCodeAt(0));
      W = (await WebAssembly.instantiate(b)).instance.exports;
      W.iniciar(); W.quadro(0, innerWidth / innerHeight);
    } catch (e) { console.error(e); $('carregando').textContent = 'Este navegador não abriu o jogo. Tente uma versão atual do Chrome, Edge, Firefox ou Safari.'; return; }
    if (!Desenho.inicia(tela, W)) { $('carregando').textContent = 'O jogo precisa de WebGL 2. Ligue a aceleração de vídeo do navegador ou use outro aparelho.'; return; }
    total = Math.min(total, W.fases()); porSetor = Math.ceil(total / 3);
    opcoes(); mudo(); menu(); requestAnimationFrame(t => { ultimo = t; quadro(t); });
  }
  comeca();
}
