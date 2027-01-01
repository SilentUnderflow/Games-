// Telas, controles e progresso. As regras do jogo estão no Rust (rust/src).
{
  const $ = i => document.getElementById(i), corpo = document.body, tela = $('tela');
  const EV = { pulo: 1, pouso: 2, gravou: 4, laser: 8, agua: 16, liga: 32, desliga: 64, venceu: 128, rebobina: 256, inicio: 512, cheio: 1024, tempo: 2048, passo: 4096, apagou: 8192 };
  const CHAVE = 'eco:v1', FITA = 900;
  let W, salvo = { fases: {}, mudo: false }, n = 0, demo = false, antes = 'menu', hud, aspecto = 1, pausado = false;
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.fases) salvo = s; } catch {}
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch {} };
  const total = DADOS.fases.length;
  const aberta = k => k === 0 || !!salvo.fases[k - 1] || !!salvo.fases[k];
  const proxima = () => { for (let k = 0; k < total; k++) if (!salvo.fases[k]) return k; return 0; };
  const virgula = (v, c = 1) => v.toFixed(c).replace('.', ',');

  function mostra(t) {
    if (t === 'menu' || t === 'jogo') antes = t;
    corpo.dataset.tela = t;
    pausado = t === 'pausa' || ((t === 'como' || t === 'fases') && antes === 'jogo');
    W.modo(pausado ? 3 : antes === 'menu' ? 1 : 0);
    solta();
    const b = document.querySelector(`#p-${t} .forte`); if (b && !corpo.classList.contains('dedo')) b.focus({ preventScroll: true });
    if (t === 'jogo') document.activeElement?.blur?.();
  }
  function abre(k, d = false) {
    n = k; demo = d;
    corpo.classList.toggle('demo', d);
    W.carregar(k, d ? 1 : 0); Desenho.trocaNivel();
    $('h-nome').replaceChildren(Object.assign(document.createElement('span'), { textContent: `${k + 1}. ${DADOS.fases[k][0]}` }));
    $('h-dica').textContent = DADOS.fases[k][1];
    montaFita(); mostra('jogo');
  }
  function menu() { demo = true; corpo.classList.remove('demo'); W.carregar(7, 1); Desenho.trocaNivel(); mostra('menu'); }

  // --- fita de gravação: uma pista por voz ---
  const CORES = ['--e1', '--e2', '--e3', '--e4'];
  let pistas = [];
  function montaFita() {
    W.quadro(0, aspecto); hud = le();
    const lim = hud[3]; pistas = [];
    $('pistas').replaceChildren(...[...Array(lim + 1)].map((_, k) => {
      const l = document.createElement('div'), s = document.createElement('span'), d = document.createElement('div'), i = document.createElement('i');
      l.className = 'pista'; s.textContent = k ? `Eco ${k}` : 'Você'; l.style.setProperty('--c', `var(${k ? CORES[k - 1] : '--eu'})`);
      d.append(i); l.append(s, d); pistas.push({ l, i }); return l;
    }));
  }
  const le = () => new Float32Array(W.memory.buffer, W.onde(8), W.quanto(8));
  function pintaFita() {
    const ecos = hud[2], t = Math.min(hud[1] / FITA, 1);
    pistas.forEach((p, k) => {
      const v = k ? hud[7 + k] / FITA : t, vaga = k > ecos;
      if (p.vaga !== vaga) { p.l.classList.toggle('vaga', vaga); p.vaga = vaga; }
      const w = (v * 100).toFixed(1); if (p.w !== w) { p.i.style.width = w + '%'; p.w = w; }
    });
    $('agulha').style.left = `calc(var(--nome) + (100% - var(--nome)) * ${t.toFixed(4)} - 1px)`;
    $('b-eco').disabled = hud[0] !== 1;
    $('b-apaga').disabled = ecos < 1;
    $('b-refaz').disabled = hud[0] !== 1;
    corpo.classList.toggle('gravando', hud[0] === 1);
    $('h-dica').classList.toggle('some', hud[0] !== 0 && hud[0] !== 3);
  }
  let somBater = 0;
  function aviso(x) { const a = $('aviso'); a.textContent = x; a.classList.add('on'); clearTimeout(somBater); somBater = setTimeout(() => a.classList.remove('on'), 2600); }

  function acontece(e) {
    if (!e) return;
    const silencio = antes === 'menu';
    for (const k in EV) if (e & EV[k] && !(silencio && k !== 'gravou')) Som.faz(k, hud[2]);
    if (silencio || demo) return;
    if (e & EV.cheio) aviso(hud[3] > 1 ? `Só cabem ${hud[3]} ecos aqui. Apague o último para gravar outro.` : 'Só cabe um eco aqui. Apague para gravar outro.');
    else if (e & EV.agua) aviso('Caiu na água. Esta gravação não valeu.');
    else if (e & EV.tempo) aviso('Fim da fita: 15 segundos.');
    if (e & EV.venceu) venceu();
  }
  function venceu() {
    const ecos = hud[2], t = hud[1] / 60, meta = W.fase_meta(n), mt = W.fase_tempo(n), v = salvo.fases[n];
    // cada rolo conquistado vale para sempre, mesmo em partidas diferentes
    const agora = [true, ecos <= meta, t <= mt];
    salvo.fases[n] = { m: agora.map((x, i) => x || !!v?.m?.[i]), t: Math.min(t, v?.t ?? 99), e: Math.min(ecos, v?.e ?? 99) }; guarda();
    $('f-tit').textContent = ecos < meta ? 'Você achou um atalho!' : n === total - 1 ? 'Coro completo!' : 'Fase resolvida!';
    const un = k => k === 1 ? '1 eco' : `${k} ecos`;
    $('f-marcas').innerHTML = [['Chegou ao anel', `em ${virgula(t)} segundos`], [`Com até ${un(meta)}`, `você usou ${un(ecos)}`], [`Em até ${virgula(mt)} segundos`, 'contando só a última gravação']]
      .map((x, i) => `<li class="${agora[i] ? 'on' : ''}" style="--k:${i}"><svg viewBox="0 0 32 32"><use href="#i-rolo"/></svg><span><b>${x[0]}</b>${x[1]}</span></li>`).join('');
    $('b-prox').textContent = n === total - 1 ? 'Escolher fase' : 'Próxima fase';
    setTimeout(() => { if (corpo.dataset.tela !== 'jogo' || demo) return; mostra('fim'); agora.forEach((x, i) => x && setTimeout(() => Som.faz('marca', i), 250 + i * 220)); }, 1100);
  }
  function listaFases() {
    $('lista').innerHTML = DADOS.setores.map((s, j) => `<section><h3>${s}</h3><div>` + [0, 1, 2, 3].map(i => {
      const k = j * 4 + i, v = salvo.fases[k], a = aberta(k);
      return `<button data-k="${k}" ${a ? '' : 'disabled'}><b>${k + 1}</b><span>${DADOS.fases[k][0]}</span>` + (a ? `<span class="rolos" role="img" aria-label="${v ? v.m.filter(Boolean).length : 0} de 3 rolos">${[0, 1, 2].map(m => `<svg viewBox="0 0 32 32" class="${v?.m[m] ? 'on' : ''}"><use href="#i-rolo"/></svg>`).join('')}</span>` : '<span class="cad"><svg viewBox="0 0 32 32" role="img" aria-label="Fechada"><use href="#i-cad"/></svg></span>') + '</button>';
    }).join('') + '</div></section>').join('');
    mostra('fases');
  }
  function volta() { if (antes === 'jogo' && corpo.dataset.tela !== 'fim') mostra('pausa'); else mostra(antes); }

  // --- controles ---
  const teclas = new Set(); let dedo = null, dx = 0, dy = 0, pulo = false, rato = false;
  const MAPA = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', Space: 'p' };
  function solta() { teclas.clear(); dedo = null; dx = dy = 0; pulo = rato = false; if (W) { W.mira(0, 0, 0); manda(); } $('bola').firstElementChild.style.transform = ''; }
  function manda() {
    const k = t => teclas.has(t) ? 1 : 0;
    W.entrada(Math.max(-1, Math.min(1, k('d') - k('e') + dx)), Math.max(-1, Math.min(1, k('c') - k('b') + dy)), k('p') || pulo ? 1 : 0);
  }
  const jogando = () => corpo.dataset.tela === 'jogo' && !demo;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    Som.liga();
    if (e.code === 'KeyM' && !e.repeat) return trocaSom();
    if (e.code === 'Escape' && !e.repeat) { const t = corpo.dataset.tela; if (t === 'jogo') demo ? abre(n) : mostra('pausa'); else if (t === 'pausa') mostra('jogo'); else if (t === 'como' || t === 'fases') volta(); return; }
    if (!jogando()) return;
    if (MAPA[e.code]) { e.preventDefault(); teclas.add(MAPA[e.code]); manda(); }
    else if (e.repeat) return;
    else if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); W.acao(1); }
    else if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); W.acao(2); }
    else if (e.code === 'KeyR') W.acao(4);
  });
  addEventListener('keyup', e => { if (MAPA[e.code] && W) { teclas.delete(MAPA[e.code]); manda(); } });
  const modoDedo = v => corpo.classList.toggle('dedo', v);
  const estreita = () => innerWidth < 640;
  modoDedo(matchMedia('(pointer:coarse)').matches || estreita());
  addEventListener('resize', () => { if (estreita()) modoDedo(true); });
  const aponta = e => { const r = tela.getBoundingClientRect(); W.mira(1, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  tela.addEventListener('pointerdown', e => {
    Som.liga(); if (!jogando()) return;
    try { tela.setPointerCapture(e.pointerId); } catch {}
    if (e.pointerType === 'mouse') { if (!estreita()) modoDedo(false); if (e.button === 0) { rato = true; aponta(e); } else if (e.button === 2) { pulo = true; manda(); } return; }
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
  tela.addEventListener('mousedown', e => { if (jogando() && e.button === 2) { pulo = true; manda(); } });
  tela.addEventListener('mouseup', e => { if (e.button === 2 && W) { pulo = false; manda(); } if (e.button === 0) { rato = false; W?.mira(0, 0, 0); } });
  addEventListener('contextmenu', e => { if (corpo.dataset.tela === 'jogo') e.preventDefault(); });
  $('t-pulo').addEventListener('pointerdown', e => { Som.liga(); pulo = true; manda(); try { e.target.setPointerCapture(e.pointerId); } catch {} });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('t-pulo').addEventListener(t, () => { pulo = false; manda(); });

  function trocaSom() { salvo.mudo = !salvo.mudo; guarda(); mudo(); }
  function mudo() { Som.mudo(salvo.mudo); corpo.classList.toggle('mudo', salvo.mudo); $('b-som').setAttribute('aria-label', salvo.mudo ? 'Ligar o som' : 'Desligar o som'); $('b-som').innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h5l8-7v22l-8-7H4z" fill="currentColor"/><path d="${salvo.mudo ? 'M22 12l7 8M29 12l-7 8' : 'M21 11q4 5 0 10M25 7q7 9 0 18'}"/></svg>`; }
  const liga = (id, f) => $(id).addEventListener('click', () => { Som.liga(); Som.faz('clique'); f(); });
  liga('b-joga', () => abre(proxima())); liga('b-fases', listaFases); liga('b-como', () => mostra('como'));
  liga('b-pausa', () => demo ? abre(n) : mostra('pausa')); liga('b-segue', () => mostra('jogo'));
  liga('b-limpa', () => { mostra('jogo'); W.acao(3); }); liga('b-ver', () => abre(n, true)); liga('b-fecha', () => abre(n));
  liga('b-como2', () => mostra('como')); liga('b-sair', menu);
  liga('b-denovo', () => abre(n)); liga('b-prox', () => n === total - 1 ? (menu(), listaFases()) : abre(n + 1));
  for (const [id, a] of [['b-eco', 1], ['b-apaga', 2], ['b-refaz', 4]]) liga(id, () => { W.acao(a); $(id).blur(); });
  $('b-som').addEventListener('click', () => { Som.liga(); trocaSom(); $('b-som').blur(); });
  document.querySelectorAll('.volta').forEach(b => b.addEventListener('click', () => { Som.faz('clique'); volta(); }));
  $('lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Som.liga(); Som.faz('clique'); abre(+b.dataset.k); } });
  document.addEventListener('visibilitychange', () => { Som.dorme(document.hidden); if (document.hidden && jogando() && hud[0] === 1) mostra('pausa'); });
  addEventListener('blur', () => W && solta());

  // --- laço principal ---
  let ultimo = 0, lentos = 0, contados = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min((agora - ultimo) / 1000, .1); ultimo = agora;
    aspecto = Desenho.mede(tela);
    // parte da tela que sobra para a fase, fora da fita e dos botões
    if (demo) W.area(.03, .84, .92); else if (!corpo.classList.contains('dedo')) W.area(.2, .74, .92); else if (aspecto < .9) W.area(.17, .58, .92); else W.area(-.1, .76, .74);
    W.quadro(dt, aspecto); hud = le();
    acontece(W.eventos()); hud = le();
    const reb = Desenho.desenha();
    $('varre').style.opacity = reb > .02 ? reb * .55 : 0;
    if (antes === 'jogo') pintaFita();
    Som.segue(hud[1] / 60 + hud[7], hud[2], !pausado && (hud[0] === 1 || hud[0] === 2) && corpo.dataset.tela !== 'fim');
    // computador lento: desenha com menos pontos
    if (!document.hidden && dt > 0) { contados++; if (dt > .028) lentos++; if (contados > 90) { if (lentos > 60) Desenho.alivia(); contados = lentos = 0; } }
  }
  async function comeca() {
    try {
      const b = Uint8Array.from(atob(ECO_WASM), c => c.charCodeAt(0));
      W = (await WebAssembly.instantiate(b)).instance.exports;
      W.iniciar(); W.quadro(0, innerWidth / innerHeight);
    } catch (e) { console.error(e); $('carregando').textContent = 'Este navegador não abriu o jogo. Tente uma versão atual do Chrome, Edge, Firefox ou Safari.'; return; }
    if (!Desenho.inicia(tela, W)) { $('carregando').textContent = 'O jogo precisa de WebGL 2. Ligue a aceleração de vídeo do navegador ou use outro aparelho.'; return; }
    mudo(); menu(); requestAnimationFrame(t => { ultimo = t; quadro(t); });
  }
  comeca();
}
