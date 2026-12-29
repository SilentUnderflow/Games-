/* Vila Candeia: telas, controles e laço principal. */
(function () {
  const { TORRES, ORDEM, MONSTROS, MAPAS, NIVEIS, Partida, COLS, LINS, INK, desenho: D, som, TEMAS } = VC;
  const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- ícones ---------- */
  const svg = (p, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${p}</svg>`;
  const estrelaPath = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7.1L12 17.7l-6.4 3.5L7 14.1 1.8 9.2l7.1-.9z';
  const IC = {
    chama: svg('<path d="M12 1c1 4 7 7 7 13.5C19 19.500 16 23 12 23s-7-3.500-7-8.500C5 11 7 9.500 7.500 7 9.500 8 10 9.500 10 11c2-2.500 2.500-6 2-10z" fill="#ff7a2f"/><path d="M12 11c.8 2.200 3.200 3.500 3.200 6.300 0 2-1.400 3.500-3.200 3.500s-3.200-1.500-3.200-3.500c0-2.300 2.400-3.800 3.200-6.300z" fill="#ffd95e"/>'),
    moeda: svg('<circle cx="12" cy="12" r="10" fill="#c98611"/><circle cx="12" cy="11.300" r="9" fill="#ffc93c"/><path d="M12 5.500c.6 2.300 3.500 3.700 3.500 6.700 0 2.200-1.500 3.800-3.500 3.800s-3.500-1.600-3.500-3.800c0-3 2.900-4.400 3.500-6.700z" fill="#c98611"/>'),
    som: svg('<path d="M3 9h4l6-5v16l-6-5H3z" fill="#fff6e6"/><path d="M16 8.500a5 5 0 010 7M18.500 5.500a9 9 0 010 13" fill="none" stroke="#fff6e6" stroke-width="2.200" stroke-linecap="round"/>'),
    mudo: svg('<path d="M3 9h4l6-5v16l-6-5H3z" fill="#fff6e6"/><path d="M16 9l6 6m0-6l-6 6" stroke="#ff8fa6" stroke-width="2.600" stroke-linecap="round"/>'),
    pausa: svg('<rect x="5" y="4" width="5" height="16" rx="1.500" fill="#fff6e6"/><rect x="14" y="4" width="5" height="16" rx="1.500" fill="#fff6e6"/>'),
    veloz: svg('<path d="M3 5l8 7-8 7zM12 5l9 7-9 7z" fill="#fff6e6"/>'),
    fechar: svg('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
    asa: svg('<path d="M3 15C5 7 12 4 21 4c0 3-1 5-3 6 1 0 1 0 2 0-1 3-3 4-5 4 0 0 1 1 1 1-3 4-9 4-13 0z" fill="#d6f6ff"/>'),
    casca: svg('<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z" fill="#c9d2e0"/>'),
    cad: svg('<rect x="4" y="10" width="16" height="11" rx="2.500" fill="#b9dcda"/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="#b9dcda" stroke-width="2.600"/>')
  };
  const estrela = (sim) => `<svg viewBox="0 0 24 24" class="${sim ? 'sim' : ''}" aria-hidden="true"><path d="${estrelaPath}" fill="${sim ? '#ffc93c' : '#0a2c34'}" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/></svg>`;
  const ests = n => `<span class="ests" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => estrela(i <= n)).join('')}</span>`;
  const preco = v => `<span class="preco">${IC.moeda}${v}</span>`;
  document.querySelectorAll('i[data-i]').forEach(e => e.innerHTML = IC[e.dataset.i]);

  /* ---------- progresso ---------- */
  const le = (k, v) => { try { return JSON.parse(localStorage.getItem('candeia_' + k)) || v; } catch (e) { return v; } };
  const grava = (k, v) => { try { v == null ? localStorage.removeItem('candeia_' + k) : localStorage.setItem('candeia_' + k, JSON.stringify(v)); } catch (e) { } };
  const prog = Object.assign({ estrelas: {}, semFim: {}, vistos: {}, dicas: {}, dif: 'normal' }, le('progresso', {}));
  Object.assign(som.vol, le('som', {}));
  const salvaProg = () => grava('progresso', prog);
  const estDe = (i, d) => (prog.estrelas[MAPAS[i].id] || {})[d] || 0;
  const venceu = i => Object.values(prog.estrelas[MAPAS[i].id] || {}).some(n => n > 0);
  const aberto = i => i === 0 || venceu(i - 1);

  /* ---------- telas ---------- */
  let telaAtual = 'inicio';
  function tela(n) {
    telaAtual = n; ['inicio', 'mapas', 'jogo'].forEach(k => $(k).hidden = k !== n); fechaJanela();
    if (n !== 'jogo') { P = null; som.musica('vila'); }
    if (n === 'inicio') $('b-continuar').hidden = !partidaSalva();
    if (n === 'mapas') montaMapas();
  }
  function partidaSalva() { const s = le('partida', null); return s && MAPAS[s.im] && s.vidas > 0 && (s.torres || []).every(t => TORRES[t.k]) ? s : null; }

  function montaMapas() {
    $('total').innerHTML = estrela(true) + MAPAS.reduce((s, m, i) => s + estDe(i, prog.dif), 0) + ' de ' + MAPAS.length * 3;
    $('niveis').innerHTML = Object.entries(NIVEIS).map(([k, n]) => `<button role="radio" aria-checked="${k === prog.dif}" data-d="${k}"><b>${n.nome}</b>${n.desc}</button>`).join('');
    $('cartoes').innerHTML = MAPAS.map((m, i) => {
      const a = aberto(i), v = venceu(i), r = prog.semFim[m.id];
      return `<article class="mapa ${a ? '' : 'fechado'}"><canvas data-m="${i}"></canvas><div><h3>${m.nome}</h3>${ests(estDe(i, prog.dif))}
        <p>${a ? m.dica + (r ? ` Recorde sem fim: onda ${r}.` : '') : `Vença ${MAPAS[i - 1].nome} para abrir.`}</p>
        <div class="linha" style="padding:0">${a ? `<button class="bt ouro" data-j="${i}">Jogar</button>${v ? `<button class="bt" data-s="${i}">Sem fim</button>` : ''}` : ''}</div></div></article>`;
    }).join('');
    document.querySelectorAll('#cartoes canvas').forEach(cv => { const w = 560; cv.width = w; cv.height = w * 9 / 14; miniatura(cv.getContext('2d'), +cv.dataset.m, w / COLS); });
  }
  function miniatura(c, i, u) { const { F } = D.terreno(c, i, COLS, LINS, (x, y) => [x, y], u); c.save(); c.scale(u, u); c.translate(F[0], F[1]); D.candeia(c, 0, 0, 1, 1); c.restore(); }

  $('niveis').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { prog.dif = b.dataset.d; salvaProg(); som.toca('clique'); const y = $('mapas').scrollTop; montaMapas(); $('mapas').scrollTop = y; $('niveis').querySelector('[aria-checked=true]').focus(); } };
  $('cartoes').onclick = e => { const b = e.target.closest('button'); if (!b) return; som.toca('clique'); comeca(new Partida(+(b.dataset.j ?? b.dataset.s), prog.dif, b.dataset.s != null)); };
  $('b-jogar').onclick = () => { som.toca('clique'); tela('mapas'); };
  $('b-voltar').onclick = () => { som.toca('clique'); tela('inicio'); };
  $('b-continuar').onclick = () => { const s = partidaSalva(); if (s) comeca(Partida.abre(s)); };
  $('b-almanaque').onclick = () => almanaque('torres');
  $('b-ajustes').onclick = () => ajustes();

  /* ---------- partida ---------- */
  let P = null, sel = null, cur = null, vel = 1, auto = false, autoEm = 0, pausado = false, acum = 0, fx = [], tVis = 0, vazaram = {}, foiToque = false, vendaConf = 0;
  let U = 40, vert = false, fundo = null, dpr = 1, info = null, fimEm = 0;
  const T = (x, y) => vert ? [y, x] : [x, y];

  function comeca(p) {
    P = p; sel = null; cur = null; fx = []; acum = 0; vazaram = {}; pausado = false; autoEm = 0; fimEm = 0; avisos.length = 0; $('aviso').hidden = true; fichaKey = '';
    tela2jogo(); montaLoja(); medir(); novaPrevia(); hud(true); som.musica('vila'); guarda();
    if (p.im === 0 && !prog.dicas.construir) avisa('construir', 'Escolha uma torre e toque em uma casa livre ao lado do caminho. Perto das curvas ela atira por mais tempo.');
  }
  function tela2jogo() { telaAtual = 'jogo'; ['inicio', 'mapas'].forEach(k => $(k).hidden = true); $('jogo').hidden = false; fechaJanela(); }
  const guarda = () => { if (P && !P.fim && !P.fila.length && !P.inimigos.length) grava('partida', P.salva()); };

  function medir() {
    if (telaAtual === 'inicio') { const cv = $('cartaz'); dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    if (telaAtual !== 'jogo' || !P) return;
    const cv = $('campo'), r = $('mesa').getBoundingClientRect(); if (!r.width || !r.height) return;
    dpr = Math.min(2.5, devicePixelRatio || 1); vert = r.height > r.width;
    const W = vert ? LINS : COLS, H = vert ? COLS : LINS; U = Math.min(r.width / W, r.height / H);
    cv.style.width = W * U + 'px'; cv.style.height = H * U + 'px'; cv.width = Math.round(W * U * dpr); cv.height = Math.round(H * U * dpr);
    fundo = document.createElement('canvas'); fundo.width = cv.width; fundo.height = cv.height; info = D.terreno(fundo.getContext('2d'), P.im, W, H, T, U * dpr);
    $('mesa').style.background = TEMAS[P.m.tema].fora; fichaKey = '';
    document.querySelectorAll('.loja canvas').forEach(c => D.retrato(c, 'torre', c.dataset.k, 0)); pintaChips();
  }
  addEventListener('resize', medir); new ResizeObserver(medir).observe($('mesa'));

  /* ---------- painel ---------- */
  function montaLoja() {
    $('loja').innerHTML = ORDEM.map((k, i) => `<button class="item" data-k="${k}" title="${TORRES[k].papel}. Tecla ${i + 1}" aria-label="${TORRES[k].nome}, ${TORRES[k].papel}, ${TORRES[k].niveis[0].custo} moedas"><canvas data-k="${k}"></canvas><b>${TORRES[k].curto || TORRES[k].nome}</b>${preco(TORRES[k].niveis[0].custo)}</button>`).join('') + '<p class="expl" id="expl"></p>';
  }
  function novaPrevia() {
    const pv = P.previa();
    $('prox').innerHTML = pv ? `<small>Próxima onda</small>` + pv.map(({ t, n }) => { const b = MONSTROS[t]; return `<button class="chip ${b.chefe ? 'chefe' : ''}" data-t="${t}" aria-label="${n} ${b.nome}${b.voa ? ', voa' : ''}${b.casca ? ', casca' : ''}"><canvas data-t="${t}"></canvas>${b.voa || b.casca ? `<i class="marca">${b.voa ? IC.asa : IC.casca}</i>` : ''}${b.chefe ? 'Chefão' : n}</button>`; }).join('') : `<small>Esta é a última onda</small>`;
    pintaChips();
    (pv || []).forEach(({ t }) => { if (!prog.vistos[t]) { prog.vistos[t] = 1; salvaProg(); if (t !== 'f') avisaMonstro(t); } });
  }
  const pintaChips = () => document.querySelectorAll('#prox canvas').forEach(c => D.retrato(c, 'monstro', c.dataset.t));
  $('prox').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { avisos.length = 0; avisaMonstro(b.dataset.t, true); } };

  const poe = (el, txt) => { if (el._t !== txt) { el._t = txt; el.innerHTML = txt; } };
  function hud(tudo) {
    if (!P) return;
    poe($('p-vidas').querySelector('b'), '' + P.vidas); poe($('p-moedas').querySelector('b'), '' + P.moedas);
    poe($('p-onda').querySelector('b'), `<span>Onda </span>${P.onda}${P.semFim ? '' : '/' + P.total}`);
    const pode = P.podeChamar(), bo = P.bonusChamar(), b = $('b-onda');
    b.disabled = !pode; b.classList.toggle('chamando', pode && !P.inimigos.length && P.torres.length > 0);
    poe(b, pode ? (P.onda ? `Chamar onda ${P.onda + 1}` : 'Começar') + (bo ? `<small>+${bo} moedas agora</small>` : '') : P.onda >= P.total ? 'Última onda' : 'Onda chegando');
    poe($('b-vel').querySelector('b'), vel + 'x'); $('b-auto').setAttribute('aria-pressed', auto);
    document.querySelectorAll('.item').forEach(e => { e.classList.toggle('caro', P.moedas < TORRES[e.dataset.k].niveis[0].custo); e.classList.toggle('sel', !!sel && sel.k === e.dataset.k); });
    const ex = $('expl'); if (ex) { const k = sel && sel.k; poe(ex, k ? `<b>${TORRES[k].papel}.</b> ${TORRES[k].desc}` : sel && sel.casa ? 'Escolha a torre para este lugar.' : 'Escolha uma torre e depois uma casa livre. Toque em uma torre pronta para melhorar.'); }
    ficha();
  }

  let fichaKey = '';
  function numeros(s, t) {
    const b = 1 + (t ? t.bD : 0), r = v => Math.round(v * 10) / 10, br = v => ('' + r(v)).replace('.', ','), o = [];
    if (s.dano) o.push(['Dano', br(s.dano * b)]); if (s.veneno) o.push(['Ferroada', br(s.veneno * b) + ' por s']);
    if (s.cad && !TORRES[t.k].aura) o.push(['Ritmo', br(s.cad * (1 + t.bC)) + ' por s']);
    if (s.lento) o.push(['Lentidão', Math.round(s.lento * 100) + '%']); if (s.raio) o.push(['Explosão', br(s.raio)]);
    if (s.bDano) o.push(['Dano das vizinhas', '+' + Math.round(s.bDano * 100) + '%'], ['Ritmo', '+' + Math.round(s.bCad * 100) + '%']);
    o.push(['Alcance', br(t.k === 'candeeiro' ? s.alc : s.alc * (1 + t.bA))]); return o;
  }
  const muda = (a, b, t) => { const A = numeros(a, t), B = numeros(b, t); return B.filter((x, i) => !A[i] || A[i][1] !== x[1]).slice(0, 3).map(x => { const y = A.find(z => z[0] === x[0]); return `${x[0]} ${y ? y[1].replace(' por s', '') + ' para ' : ''}${x[1]}`; }).join(', '); };
  function ficha() {
    const t = sel && sel.t; $('ficha').hidden = !t; $('loja').hidden = !!t; if (!t) { fichaKey = ''; return; }
    const TT = TORRES[t.k], s = P.st(t), ops = t.esp != null ? [] : t.n < 2 ? [null] : [0, 1], pod = ops.map(e => P.moedas >= P.custoMelhora(t, e)), vd = P.valorVenda(t);
    const key = [t.id, t.n, t.esp, pod, t.alvo, vd, vendaConf === t.id, t.bD, t.bC, t.bA, Math.floor(t.dano / 50)].join(); if (key === fichaKey) return; fichaKey = key;
    const alvos = !TT.aura;
    $('ficha').innerHTML = `<div class="cab"><canvas></canvas><div><h3>${t.esp != null ? TT.esp[t.esp].nome : TT.nome}</h3><p>${t.esp != null ? 'Ofício completo' : 'Nível ' + (t.n + 1)}${TT.apoio ? '' : `, ${Math.round(t.dano).toLocaleString('pt-BR')} de dano`}</p></div><button class="ic" data-a="fecha" aria-label="Fechar">${IC.fechar}</button></div>
      <div class="nums">${numeros(s, t).map(([a, b]) => `<span>${a} <b>${b}</b></span>`).join('')}${t.esp != null ? `<span style="white-space:normal">${TT.esp[t.esp].desc}</span>` : ''}</div>
      <div class="ops">${ops.map((e, i) => { const nx = e == null ? TT.niveis[t.n + 1] : TT.esp[e]; return `<button class="op ${e === 1 ? 'b2' : ''}" data-a="m" data-e="${e ?? ''}" aria-disabled="${!pod[i]}"><b>${e == null ? 'Melhorar' : nx.nome}</b>${preco(nx.custo)}<em>${e == null ? muda(s, nx, t) : nx.desc}</em></button>`; }).join('')}</div>
      <div class="duo">${alvos ? `<button class="bt" data-a="alvo" title="Quem a torre ataca primeiro">Mira: ${VC.ALVOS[t.alvo]}</button>` : ''}<button class="bt ${vendaConf === t.id ? 'rosa' : ''}" data-a="vende">${vendaConf === t.id ? 'Confirmar venda' : t.nova ? 'Desfazer' : 'Vender'} +${vd}</button></div>`;
    D.retrato($('ficha').querySelector('canvas'), 'torre', t.k, t.n, t.esp);
  }
  $('ficha').onclick = e => {
    const b = e.target.closest('[data-a]'), t = sel && sel.t; if (!b || !t) return;
    const a = b.dataset.a; if (a !== 'vende') vendaConf = 0;
    if (a === 'fecha') { sel = null; som.toca('clique'); }
    if (a === 'm') melhora(t, b.dataset.e === '' ? null : +b.dataset.e);
    if (a === 'alvo') { const l = Object.keys(VC.ALVOS).filter(k => k !== 'livre' || t.k === 'colmeia'); t.alvo = l[(l.indexOf(t.alvo) + 1) % l.length]; som.toca('clique'); }
    if (a === 'vende') vende(t);
    hud();
  };
  function melhora(t, e) { if (t.esp != null || (t.n === 2 && e == null)) return; if (P.melhora(t, e)) { som.toca('melhora'); fx.push({ k: 'sobe', x: t.x, y: t.y, t0: tVis }); prog.dicas.melhorar = 1; guarda(); } else { som.toca('nega'); pisca('p-moedas'); } }
  function vende(t) { if (!t.nova && vendaConf !== t.id) { vendaConf = t.id; return; } vendaConf = 0; P.vende(t); som.toca('vende'); sel = null; guarda(); }
  const pisca = id => { const e = $(id); e.classList.remove('mau'); void e.offsetWidth; e.classList.add('mau'); };

  $('loja').onclick = e => { const b = e.target.closest('[data-k]'); if (b) escolhe(b.dataset.k); };
  function escolhe(k) {
    vendaConf = 0;
    if (P.moedas < TORRES[k].niveis[0].custo) { som.toca('nega'); pisca('p-moedas'); }
    if (sel && sel.casa) { const c = sel.casa; if (constroi(k, c)) return; }
    sel = sel && sel.k === k ? null : { k }; cur = null; som.toca('clique'); hud();
  }
  function constroi(k, [x, y], fica) {
    const t = P.constroi(k, x, y); if (!t) { som.toca('nega'); if (P.livre(x, y)) pisca('p-moedas'); return false; }
    if ($('aviso').dataset.id === 'toque' && !$('aviso').hidden) fechaAviso();
    som.toca('constroi'); fx.push({ k: 'poeira', x: t.x, y: t.y, t0: tVis }); sel = fica && P.moedas >= TORRES[k].niveis[0].custo ? sel : null; cur = null; guarda(); hud();
    if (P.im === 0 && !prog.dicas.construir) { prog.dicas.construir = 1; salvaProg(); fechaAviso(); avisa('chamar', 'Boa! Junte mais uma torre se der e chame a primeira onda. Construir durante a luta também vale.'); }
    return true;
  }

  /* ---------- controles no mapa ---------- */
  const casaDe = e => { const r = $('campo').getBoundingClientRect(), a = Math.floor((e.clientX - r.left) / U), b = Math.floor((e.clientY - r.top) / U), [x, y] = vert ? [b, a] : [a, b]; return x >= 0 && y >= 0 && x < COLS && y < LINS ? [x, y] : null; };
  const igual = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  $('campo').onpointermove = e => { if (e.pointerType === 'mouse') cur = casaDe(e); };
  $('campo').onpointerleave = e => { if (e.pointerType === 'mouse') cur = null; };
  $('campo').onclick = e => { foiToque = e.pointerType !== 'mouse' && e.pointerType !== ''; const c = casaDe(e); if (c) clica(c, foiToque, e.shiftKey); };
  $('campo').oncontextmenu = e => { e.preventDefault(); sel = null; hud(); };
  function clica(c, toque, fica) {
    if (!P || P.fim) return; vendaConf = 0;
    const t = P.torreEm(...c);
    if (t) { sel = sel && sel.t === t ? null : { t }; som.toca('clique'); return hud(); }
    if (sel && sel.k) {
      if (!P.livre(...c)) { som.toca('nega'); fx.push({ k: 'nao', x: c[0] + .5, y: c[1] + .5, t0: tVis }); if (toque) cur = null; return; }
      if (toque && !igual(cur, c)) { cur = c; som.toca('clique'); if (!prog.dicas.toque) { prog.dicas.toque = 1; salvaProg(); avisa('toque', 'Toque de novo na mesma casa para construir.'); } return; }
      return constroi(sel.k, c, fica);
    }
    sel = P.livre(...c) && !(sel && igual(sel.casa, c)) ? { casa: c } : null; if (sel) som.toca('clique'); hud();
  }
  $('b-onda').onclick = () => chama();
  function chama() { if (!P || pausado) return; if (P.chamar()) { autoEm = 0; guardaFx(); novaPrevia(); if (P.im === 0) prog.dicas.chamar = 1; hud(); } }
  $('b-vel').onclick = () => { vel = vel % 3 + 1; som.toca('clique'); hud(); };
  $('b-auto').onclick = () => { auto = !auto; autoEm = 0; som.toca('clique'); hud(); };
  $('b-pausa').onclick = () => pausa();
  $('b-som').onclick = () => { som.liga(); som.vol.mudo = !som.vol.mudo; mudaSom(); som.toca('clique'); };
  function mudaSom() { som.aplica(); grava('som', som.vol); $('b-som').innerHTML = som.vol.mudo ? IC.mudo : IC.som; $('b-som').setAttribute('aria-label', som.vol.mudo ? 'Ligar o som' : 'Desligar o som'); }
  addEventListener('pointerdown', () => som.liga(), true); addEventListener('keydown', () => som.liga(), true);
  addEventListener('keydown', e => {
    if (!$('veu').hidden) { if (e.key === 'Escape' && fechaCom) fechaCom(); return; }
    if (telaAtual !== 'jogo' || !P || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(), noBotao = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if (k >= '1' && k <= '6') return escolhe(ORDEM[k - 1]);
    if (k === ' ' && !noBotao) { e.preventDefault(); return chama(); }
    if (k === 'escape') { if (sel) { sel = null; vendaConf = 0; hud(); } else pausa(); return; }
    if (k === 'p') return pausa();
    if (k === 'f') return $('b-vel').click();
    if (k === 'u' && sel && sel.t) { melhora(sel.t, null); return hud(); }
    if (k === 'x' && sel && sel.t) { vende(sel.t); return hud(); }
    if (k.startsWith('arrow')) { e.preventDefault(); let [a, b] = cur ? T(...cur) : vert ? [4, 7] : [7, 4]; a += k === 'arrowright' ? 1 : k === 'arrowleft' ? -1 : 0; b += k === 'arrowdown' ? 1 : k === 'arrowup' ? -1 : 0; const c = T(a, b); if (c[0] >= 0 && c[1] >= 0 && c[0] < COLS && c[1] < LINS) cur = c; return; }
    if (k === 'enter' && cur && !noBotao) { const c = cur; clica(c, false, e.shiftKey); cur = c; }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (telaAtual === 'jogo' && P && !P.fim && !pausado) pausa(); som.suspende(true); } else som.suspende(false); });

  /* ---------- avisos sobre o mapa ---------- */
  const avisos = []; let avisoAte = 0;
  function avisa(id, txt, cv) { avisos.push({ id, txt, cv }); if ($('aviso').hidden) mostraAviso(); }
  function avisaMonstro(t, ja) { const b = MONSTROS[t]; if (ja) $('aviso').hidden = true; avisa(null, `<b>${b.nome}.</b> ${b.desc}`, t); }
  function mostraAviso() { const a = avisos.shift(), el = $('aviso'); if (!a) { el.hidden = true; return; } el.className = 'aviso' + (a.cv ? '' : ' simples'); el.innerHTML = (a.cv ? '<canvas></canvas>' : '') + `<p>${a.txt}</p><button aria-label="Fechar aviso">${IC.fechar}</button>`; el.hidden = false; if (a.cv) D.retrato(el.querySelector('canvas'), 'monstro', a.cv); avisoAte = performance.now() + (a.id === 'construir' || a.id === 'chamar' ? 1e9 : 6500); el.dataset.id = a.id || ''; }
  const fechaAviso = () => mostraAviso();
  $('aviso').onclick = e => { if (e.target.closest('button')) fechaAviso(); };

  /* ---------- janelas ---------- */
  let fechaCom = null, antes = null;
  function janela(html, cls, aoFechar) { antes = antes || document.activeElement; const j = $('janela'); j.className = 'janela ' + (cls || ''); j.innerHTML = html; j.scrollTop = 0; $('veu').hidden = false; fechaCom = aoFechar; j.focus(); return j; }
  function fechaJanela() { $('veu').hidden = true; fechaCom = null; if (antes && antes.isConnected) antes.focus({ preventScroll: true }); antes = null; }
  $('janela').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { som.toca('clique'); b._f ? b._f() : acoesJ[b.dataset.f](b); } };
  $('janela').onkeydown = e => { if (e.key !== 'Tab') return; const f = [...$('janela').querySelectorAll('button:not(:disabled),input')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } };
  const acoesJ = {
    continua: () => { pausado = false; fechaJanela(); }, reinicia: () => comeca(new Partida(P.im, P.dif, P.semFim)), mapas: () => tela('mapas'),
    fecha: () => fechaCom ? fechaCom() : fechaJanela(), aba: b => almanaque(b.dataset.a, volta), livro: () => almanaque('torres', pausa), sons: () => ajustes(pausa),
    proximo: () => comeca(new Partida(P.im + 1, P.dif)), semfim: () => comeca(new Partida(P.im, P.dif, true))
  };
  let volta = null;
  function pausa() {
    if (!P || P.fim) return; pausado = true;
    janela(`<h2>Pausa</h2><p>${P.m.nome}, ${NIVEIS[P.dif].nome.toLowerCase()}. A partida fica guardada ao fim de cada onda.</p><div class="pilha"><button class="bt ouro grande" data-f="continua">Continuar</button><button class="bt" data-f="livro">Almanaque</button><button class="bt" data-f="sons">Som</button><button class="bt" data-f="reinicia">Recomeçar o mapa</button><button class="bt" data-f="mapas">Sair para os mapas</button></div>`, 'pausa', acoesJ.continua);
  }
  function ajustes(v) {
    const f = v || fechaJanela, j = janela(`<div class="topoj"><h2>Som</h2><button class="ic" data-f="fecha" aria-label="Fechar">${IC.fechar}</button></div>
      <label class="desl" for="v-musica">Música<input type="range" id="v-musica" min="0" max="100" value="${som.vol.musica * 100}"></label>
      <label class="desl" for="v-efeitos">Efeitos<input type="range" id="v-efeitos" min="0" max="100" value="${som.vol.efeitos * 100}"></label>
      <button class="bt" id="v-mudo">${som.vol.mudo ? 'Ligar todo o som' : 'Desligar todo o som'}</button>`, '', f);
    ['musica', 'efeitos'].forEach(k => { const i = $('v-' + k); i.oninput = () => { som.vol[k] = i.value / 100; mudaSom(); }; i.onchange = () => som.toca('moeda'); });
    $('v-mudo').onclick = () => { som.vol.mudo = !som.vol.mudo; mudaSom(); ajustes(v); };
  }
  function almanaque(aba, v) {
    volta = v || null; const corpo = aba === 'torres' ? `<div class="livro">${ORDEM.map(k => { const t = TORRES[k]; return `<article><canvas data-k="${k}"></canvas><h3>${t.nome}</h3><p class="tag">${t.papel}, ${t.niveis[0].custo} moedas</p><p>${t.desc}</p><p style="grid-column:1/-1"><b>${t.esp[0].nome}:</b> ${t.esp[0].desc}<br><b>${t.esp[1].nome}:</b> ${t.esp[1].desc}</p></article>`; }).join('')}</div>`
      : aba === 'monstros' ? `<div class="livro">${Object.entries(MONSTROS).map(([k, b]) => { const s = prog.vistos[k]; return `<article class="${s ? '' : 'oculto'}"><canvas data-t="${k}"></canvas><h3>${s ? b.nome : 'Desconhecido'}</h3><p class="tag">${s ? [b.chefe ? 'Chefão' : null, b.voa ? 'voa' : null, b.casca ? 'casca ' + b.casca : null, b.v >= 1.5 ? 'veloz' : b.v <= .5 ? 'lento' : null, 'apaga ' + (b.vidas || 1) + (b.vidas > 1 ? ' chamas' : ' chama')].filter(Boolean).join(', ') : 'Ainda não apareceu'}</p><p>${s ? b.desc : 'Continue jogando para descobrir.'}</p></article>`; }).join('')}</div>`
        : `<ul class="regras"><li>Monstros seguem a trilha até a vila. Cada um que chega apaga chamas. Sem chama, a partida acaba.</li><li>Construa em qualquer casa livre. Trilha, água, plantas e casas não aceitam torres.</li><li>Toda torre tem três níveis e depois um ofício à sua escolha entre dois.</li><li>Quem voa vai em linha reta e o Morteiro não alcança. A casca desconta parte de cada golpe, então prefira golpes fortes ou ferroadas.</li><li>Chamar a onda antes de limpar o mapa rende moedas extras.</li><li>Uma torre erguida entre ondas pode ser desfeita sem perda até a onda começar. Depois, a venda devolve 70%.</li><li>Três estrelas: terminar com 18 chamas ou mais. Duas: com 10 ou mais. Uma: vencer.</li><li>No teclado: 1 a 6 escolhem a torre, espaço chama a onda, F acelera, U melhora, X vende, P pausa. Shift mantém a torre na mão.</li></ul>`;
    const j = janela(`<div class="topoj"><h2>Almanaque</h2><button class="ic" data-f="fecha" aria-label="Fechar">${IC.fechar}</button></div><div class="abas">${[['torres', 'Torres'], ['monstros', 'Monstros'], ['regras', 'Como jogar']].map(([k, n]) => `<button class="bt peq" data-f="aba" data-a="${k}" aria-pressed="${k === aba}">${n}</button>`).join('')}</div>${corpo}`, 'larga', v || fechaJanela);
    j.querySelectorAll('canvas[data-k]').forEach(c => D.retrato(c, 'torre', c.dataset.k, 2)); j.querySelectorAll('canvas[data-t]').forEach(c => D.retrato(c, 'monstro', c.dataset.t));
  }
  function fimDeJogo() {
    const v = P.fim === 'vitoria', n = P.estrelas(), id = P.m.id; grava('partida', null); som.musica(null); som.toca(v ? 'vitoria' : 'derrota');
    let rec = false; if (P.semFim) { rec = P.onda > (prog.semFim[id] || 0); if (rec) prog.semFim[id] = P.onda; }
    else if (v) { const e = prog.estrelas[id] = prog.estrelas[id] || {}; e[P.dif] = Math.max(e[P.dif] || 0, n); for (let i = 0; i < n; i++) som.toca('estrela', .9 + i * .25); }
    salvaProg();
    const top = [...P.torres].sort((a, b) => b.dano - a.dano)[0], nt = top && top.dano > 0 ? `<p>Torre destaque: ${top.esp != null ? TORRES[top.k].esp[top.esp].nome : TORRES[top.k].nome}, com ${Math.round(top.dano).toLocaleString('pt-BR')} de dano.</p>` : '';
    const ult = P.im === MAPAS.length - 1;
    if (v) janela(`${ests(n)}<h2>${ult ? 'O Breu foi embora!' : 'A vila está a salvo!'}</h2><p>${P.vidas} de ${VC.VIDAS} chamas acesas e ${P.abatidos} monstros derrotados.${n < 3 ? ` Com 18 chamas são três estrelas.` : ''}</p>${nt}<div class="pilha">${ult ? '' : `<button class="bt ouro grande" data-f="proximo">Próximo mapa</button>`}<button class="bt" data-f="semfim">Jogar este mapa sem fim</button><button class="bt" data-f="reinicia">Jogar de novo</button><button class="bt" data-f="mapas">Mapas</button></div>`, 'fim pausa', acoesJ.mapas);
    else janela(`<h2>A chama apagou</h2><p>${P.semFim ? `Você aguentou até a onda ${P.onda}.${rec ? ' Novo recorde!' : ` Recorde: onda ${prog.semFim[id]}.`}` : `Você chegou à onda ${P.onda} de ${P.total}.`} ${conselho()}</p>${nt}<div class="pilha"><button class="bt ouro grande" data-f="reinicia">Tentar de novo</button><button class="bt" data-f="mapas">Mapas</button></div>`, 'fim pausa', acoesJ.mapas);
  }
  function conselho() {
    const p = Object.entries(vazaram).sort((a, b) => b[1] - a[1])[0]; if (!p) return ''; const b = MONSTROS[p[0]], tem = k => P.torres.some(t => t.k === k);
    const dica = b.voa ? 'Estilingue, Besta e Colmeia alcançam quem voa.' : b.regen ? 'Ferroadas da Colmeia impedem a cura.' : b.casca ? 'Besta e Colmeia passam pela casca.' : b.v >= 1.5 ? 'Uma Fonte Gelada nas curvas segura os velozes.' : b.id === 'pingo' || b.divide ? 'Dano em área, como o do Morteiro, limpa os bandos.' : tem('candeeiro') ? 'Tente melhorar menos torres até o fim, em vez de muitas pela metade.' : 'Um Candeeiro entre as torres fortalece todas elas.';
    return `Quem mais passou foi ${b.nome}. ${dica}`;
  }

  /* ---------- acontecimentos do motor ---------- */
  function guardaFx() {
    for (const v of P.ev) {
      const k = v.k, e = { ...v, t0: tVis };
      if (k === 'tiro') som.toca({ estilingue: 'pedra', morteiro: 'morteiro', besta: 'virote', colmeia: 'abelha' }[v.t.k]);
      else if (k === 'morre') { som.toca('morre'); if (fx.length < 160) fx.push({ k: 'puf', x: v.e.x, y: v.e.y, r: v.e.b.tam, voa: v.e.b.voa, t0: tVis }, { k: 'txt', x: v.e.x, y: v.e.y, s: '+' + v.m, cor: '#ffe07a', t0: tVis }); }
      else if (k === 'explode') { som.toca('explode'); fx.push(e); } else if (k === 'congela') { som.toca('congela'); fx.push(e); }
      else if (k === 'arpao' || k === 'ferroa') fx.push(e); else if (k === 'acerta') { if (v.crit) fx.push({ k: 'txt', x: v.x, y: v.y, s: 'Em cheio!', cor: '#ffb0c2', t0: tVis }); if (fx.length < 120) fx.push(e); }
      else if (k === 'vazou') { som.toca('vazou'); pisca('p-vidas'); vazaram[v.e.t] = (vazaram[v.e.t] || 0) + v.p; fx.push({ k: 'txt', x: v.e.x, y: v.e.y - .4, s: '-' + v.p, cor: '#ff8fa6', g: 1.7, t0: tVis }, { k: 'vazou', t0: tVis }); }
      else if (k === 'onda') { som.toca('onda'); som.musica('onda'); }
      else if (k === 'chefe') { som.toca('chefe'); som.musica('chefe'); }
      else if (k === 'limpa') { if (P.fim !== 'vitoria') { som.toca('limpa'); som.musica('vila'); } fx.push({ k: 'faixa', s: `Onda vencida! +${v.bonus} moedas`, t0: tVis }); if (auto) autoEm = tVis + 2.5; if (P.im === 0 && v.n === 1 && !prog.dicas.melhorar) avisa('melhorar', 'Toque em uma torre pronta para melhorar, mudar a mira ou vender.'); if (!P.fim) guarda(); }
      else if (k === 'apaga') { som.toca('apaga'); fx.push({ k: 'raio', x: v.e.x, y: v.e.y, x1: v.t.x, y1: v.t.y, t0: tVis }); } else if (k === 'quebra') { som.toca('quebra'); fx.push({ k: 'explode', x: v.e.x, y: v.e.y, raio: 1, t0: tVis }); }
      else if (k === 'cura') fx.push({ k: 'cura', x: v.e.x, y: v.e.y, t0: tVis });
      else if (k === 'vitoria' || k === 'derrota') fimEm = tVis + 1.3;
    }
    P.ev.length = 0;
  }

  /* ---------- pintura ---------- */
  function pinta(c) {
    const W = vert ? LINS : COLS, H = vert ? COLS : LINS, t = tVis, tem = TEMAS[P.m.tema];
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fundo, 0, 0); c.scale(U * dpr, U * dpr);
    const em = (x, y, f) => { const [a, b] = T(x, y); c.save(); c.translate(a, b); f(); c.restore(); };
    const calma = !P.fila.length && !P.inimigos.length && !P.fim;

    /* casas livres, ao construir */
    if (sel && (sel.k || sel.casa)) for (let x = 0; x < COLS; x++) for (let y = 0; y < LINS; y++) if (P.livre(x, y)) { const [a, b] = T(x + .5, y + .5); D.cx(c, a - .45, b - .45, .9, .9, .14, 'rgba(255,255,255,.17)', 'rgba(255,255,255,.4)', .025); }
    /* por onde vem a próxima onda */
    if (calma && P.onda < P.total) {
      const pv = P.previa(), ar = pv.some(q => MONSTROS[q.t].voa), qt = pv.reduce((s, q) => s + q.n, 0);
      P.mp.cams.forEach(cam => { for (let d = (t * .8) % 1.5; d < cam.len; d += 1.5) { const p = VC.ponto(cam, d), [a, b] = T(p.x, p.y), [u, v] = T(p.dx, p.dy); c.save(); c.translate(a, b); c.rotate(Math.atan2(v, u)); c.globalAlpha = .75 * Math.min(1, d, cam.len - d); D.poli(c, [[-.12, -.15], [.14, 0], [-.12, .15], [-.05, 0]], '#e4476b', '#fff', .03); c.restore(); } });
      if (ar) { c.save(); c.setLineDash([.22, .2]); c.lineDashOffset = -t * .8; P.mp.voos.forEach(v => { const a = T(...v.p[0]), b = T(...v.p[v.p.length - 1]); D.lin(c, [a, b], 'rgba(255,255,255,.9)', .06); }); c.restore(); }
    }
    for (const z of P.zonas) em(z.x, z.y, () => { c.globalAlpha = Math.min(1, z.r); D.circ(c, 0, 0, z.raio, 'rgba(255,110,40,.35)'); for (let i = 0; i < 6; i++) { const g = i * 1.05; D.chama(c, Math.cos(g) * z.raio * .62, Math.sin(g) * z.raio * .55 + .1, .2, t + i); } });
    for (const w of P.torres) if (w.k === 'fonte') em(w.x, w.y, () => { const p = Math.max(0, 1 - (P.t - w.tiro) * 1.6); D.circ(c, 0, 0, w.alc, `rgba(140,225,255,${.10 + p * .12})`, `rgba(230,250,255,${.25 + p * .4})`, .03); });

    /* alcance do que está escolhido */
    const alc = (x, y, r, cor = 'rgba(255,255,255,.2)') => em(x, y, () => D.circ(c, 0, 0, r, cor, '#fff', .05));
    if (sel && sel.t) { alc(sel.t.x, sel.t.y, sel.t.alc); }
    const casa = sel && sel.k ? cur : null;
    if (casa) { const ok = P.livre(...casa) && P.moedas >= TORRES[sel.k].niveis[0].custo; alc(casa[0] + .5, casa[1] + .5, TORRES[sel.k].niveis[0].alc, ok ? 'rgba(255,255,255,.22)' : 'rgba(228,71,107,.35)'); em(casa[0] + .5, casa[1] + .5, () => { c.globalAlpha = ok ? .8 : .4; D.torre(c, sel.k, 0, null, { t }); }); }
    else if (cur && !sel) em(cur[0] + .5, cur[1] + .5, () => D.cx(c, -.46, -.46, .92, .92, .14, null, 'rgba(255,255,255,.75)', .05));
    if (sel && sel.casa) em(sel.casa[0] + .5, sel.casa[1] + .5, () => { D.cx(c, -.45, -.45, .9, .9, .14, 'rgba(255,201,60,.45)', '#fff', .06); D.lin(c, [[-.16, 0], [.16, 0]], '#fff', .08); D.lin(c, [[0, -.16], [0, .16]], '#fff', .08); });

    /* tudo que tem altura, de trás para a frente */
    const L = [];
    for (const w of P.torres) L.push({ y: T(w.x, w.y)[1] + .22, f: () => em(w.x, w.y, () => pintaTorre(c, w, t)) });
    L.push({ y: info.F[1] + .3, f: () => { c.save(); c.translate(info.F[0], info.F[1]); D.candeia(c, 0, 0, P.vidas / VC.VIDAS, t); c.restore(); } });
    for (const e of P.inimigos) if (!e.b.voa) L.push({ y: T(e.x, e.y)[1] + e.b.tam * .5, f: () => pintaMonstro(c, e, t) });
    L.sort((a, b) => a.y - b.y).forEach(o => o.f());
    const fil = {}; info.casas.forEach(q => (fil[q[1]] = fil[q[1]] || []).push(q[0]));
    for (const y in fil) { const a = Math.min(...fil[y]), b = Math.max(...fil[y]); if (b - a < 1.1 && b > a) D.bandeirinhas(c, [a - .05, y - .4], [b + .05, y - .4], 5, .16, t, .13); }
    P.inimigos.filter(e => e.b.voa).forEach(e => pintaMonstro(c, e, t));

    for (const p of P.proj) { const [x, y] = T(p.x, p.y), [u, v] = T(p.dx || 0, p.dy || 0); c.save();
      if (p.k === 'abobora') { const h = Math.sin(Math.min(1, p.u) * Math.PI) * 1.3; D.sombra(c, x, y, .16, .07); c.translate(x, y - h - .3 * (1 - p.u)); c.rotate(p.u * 7); const r = p.s.atordoa ? .24 : .16; D.elip(c, 0, 0, r * 1.15, r, '#ff8a2a', 1, .045); D.lin(c, [[0, -r * .8], [0, r * .8]], '#c85a14', .03); }
      else { c.translate(x, y - .25); if (p.k === 'pedra') D.circ(c, 0, 0, p.crit ? .13 : .075, p.crit ? '#ffc93c' : '#efe9f2', 1, .035); else if (p.k === 'virote') { c.rotate(Math.atan2(v, u)); D.lin(c, [[-.3, 0], [.1, 0]], INK, .1); D.lin(c, [[-.3, 0], [.1, 0]], '#fff3df', .05); D.poli(c, [[.08, -.07], [.24, 0], [.08, .07]], '#cfd6e0', 1, .03); } else for (let i = 0; i < 3; i++) D.abelha(c, Math.sin(t * 15 + i * 2) * .12, Math.cos(t * 13 + i * 2.2) * .1, u < 0 ? -1 : 1, t, 1); }
      c.restore(); }

    fx = fx.filter(f => pintaFx(c, f, t - f.t0, W, H)); clima(c, W, H, t, tem);

    const ch = P.inimigos.filter(e => e.b.chefe)[0];
    if (ch) { const w = Math.min(W * .6, 6), x = (W - w) / 2, y = H - .55; D.cx(c, x - .08, y - .08, w + .16, .46, .2, INK); D.cx(c, x, y, Math.max(.3, w * ch.hp / ch.max), .3, .13, '#e4476b'); letra(c, ch.b.nome, W / 2, y - .24, .4, '#fff6e6'); }
  }
  function letra(c, s, x, y, tam, cor) { c.font = `${tam}px 'Lilita One',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = tam * .24; c.strokeText(s, x, y); c.fillStyle = cor; c.fillText(s, x, y); }
  function pintaTorre(c, w, t) {
    const [ax, ay] = T(w.ax ?? 1, w.ay ?? 0), s = P.st(w), nas = Math.min(1, (t - (w._v = w._v ?? t)) * 5); c.scale(1, .6 + .4 * nas);
    if (w.bD && !TORRES[w.k].apoio) D.elip(c, 0, .24, .5, .24, null, 'rgba(255,220,110,.95)', .05);
    D.torre(c, w.k, w.n, w.esp, { t, ax, ay, rec: s.cad ? (P.t - w.tiro) * s.cad : 1 });
    if (w.apagada > 0) { c.globalAlpha = .75; for (let i = 0; i < 4; i++) D.circ(c, Math.cos(t * 2 + i * 1.6) * .22, -.12 + Math.sin(t * 1.7 + i * 1.6) * .16, .2, '#3a2a4a'); c.globalAlpha = 1; letra(c, Math.ceil(w.apagada) + '', 0, -.12, .36, '#ffd0da'); }
    if (w.esp == null) for (let i = 0; i <= w.n; i++) D.circ(c, (i - w.n / 2) * .17, .41, .055, '#ffc93c', 1, .03);
    const cm = [0, 1].map(i => P.custoMelhora(w, i)); if (w.esp == null && P.moedas >= Math.min(...cm) && !P.fim) { const y = -.42 + Math.sin(t * 4) * .03; D.poli(c, [[.24, y], [.37, y - .16], [.5, y], [.42, y], [.42, y + .13], [.32, y + .13], [.32, y]], '#5fe0a0', 1, .035); }
  }
  function pintaMonstro(c, e, t) {
    const [x, y] = T(e.x, e.y), [u] = T(e.dx, e.dy), b = e.b, alt = b.voa ? .45 + Math.sin(t * 3 + e.id) * .05 : 0, anda = e.gelo > 0 ? 0 : Math.abs(Math.sin(t * 6 * Math.sqrt(b.v) + e.id)) * .05;
    if (Math.abs(u) > .3) e.dir = u < 0 ? -1 : 1; else if (vert && !e.dir) e.dir = 1;
    c.save(); c.translate(x, y); D.sombra(c, 0, b.tam * .8 + (b.voa ? .1 : 0), b.tam * .95, b.tam * .32, b.voa ? .18 : .28); c.translate(0, -alt - anda);
    const nas = Math.min(1, (P.t - e.nasc) * 4); c.scale(nas, nas);
    D.monstro(c, b, e.gelo > 0 ? 0 : t + e.id * .37, e.dir || 1, e);
    if (e.hit > 0 && !calmo) { c.globalAlpha = Math.min(.5, e.hit * 4); D.circ(c, 0, 0, b.tam * .85, '#fff'); c.globalAlpha = 1; }
    if (e.gelo > 0) { D.cx(c, -b.tam, -b.tam, b.tam * 2, b.tam * 2, .1, 'rgba(170,230,255,.55)', '#fff', .04); }
    else if (e.lento) for (let i = 0; i < 3; i++) D.circ(c, Math.cos(t * 3 + i * 2.1) * b.tam, b.tam * .7 + Math.sin(t * 3 + i * 2.1) * .06, .05, '#c9f3ff');
    if (e.ven.length) for (let i = 0; i < 3; i++) D.abelha(c, Math.cos(t * 6 + i * 2.1) * b.tam * .9, Math.sin(t * 7 + i * 2.1) * b.tam * .6 - .05, i % 2 ? 1 : -1, t, .75);
    if (e.hp < e.max && !b.chefe) { const w = Math.max(.42, b.tam * 1.7), yy = -b.tam * 1.35 - .08; D.cx(c, -w / 2 - .03, yy - .03, w + .06, .14, .05, INK); D.cx(c, -w / 2, yy, w * Math.max(0, e.hp / e.max), .08, .03, e.hp / e.max > .5 ? '#7be07a' : e.hp / e.max > .25 ? '#ffc93c' : '#ff6b7d'); }
    c.restore();
  }
  function pintaFx(c, f, q, W, H) {
    const [x, y] = f.x != null ? T(f.x, f.y) : [0, 0]; let viva = true; c.save();
    if (f.k === 'txt') { const d = .9; viva = q < d; c.globalAlpha = Math.max(0, 1 - q / d); letra(c, f.s, x, y - .5 - q * .7, .3 * (f.g || 1), f.cor); }
    else if (f.k === 'puf') { viva = q < .4; c.globalAlpha = Math.max(0, 1 - q / .4); for (let i = 0; i < 6; i++) { const g = i * 1.05, r = f.r * (.4 + q * 3); D.circ(c, x + Math.cos(g) * r, y - (f.voa ? .45 : 0) + Math.sin(g) * r, f.r * .4 * (1 - q), '#5b4870'); } }
    else if (f.k === 'explode') { viva = q < .35; const k = q / .35; c.globalAlpha = Math.max(0, 1 - k); D.circ(c, x, y, f.raio * (.4 + .6 * k), '#ffb347', '#fff3df', .08); D.circ(c, x, y, f.raio * (.25 + .4 * k), '#fff3c4'); if (!calmo) for (let i = 0; i < 7; i++) D.circ(c, x + Math.cos(i * .9) * f.raio * k * 1.1, y + Math.sin(i * .9) * f.raio * k - Math.sin(k * 3.1) * .3, .08, '#ff8a2a', 1, .025); }
    else if (f.k === 'congela') { viva = q < .5; const [a, b] = T(f.t.x, f.t.y); c.globalAlpha = Math.max(0, .7 - q * 1.4); D.circ(c, a, b, f.t.alc * Math.min(1, q * 4 + .3), '#d6f6ff', '#fff', .08); }
    else if (f.k === 'arpao') { viva = q < .22; const [a, b] = T(f.x + f.ux * f.l, f.y + f.uy * f.l); c.globalAlpha = Math.max(0, 1 - q / .22); D.lin(c, [[x, y - .3], [a, b - .2]], '#17a398', .16); D.lin(c, [[x, y - .3], [a, b - .2]], '#fff', .06); }
    else if (f.k === 'raio') { viva = q < .5; const [a, b] = T(f.x1, f.y1); c.globalAlpha = Math.max(0, 1 - q / .5); D.lin(c, [[x, y], [(x + a) / 2, (y + b) / 2 - .5], [a, b]], '#3a2a4a', .18); }
    else if (f.k === 'acerta') { viva = q < .15; c.globalAlpha = Math.max(0, 1 - q / .15); D.circ(c, x, y - .15, .1 + q, null, '#fff', .05); }
    else if (f.k === 'ferroa') { viva = q < .2; c.globalAlpha = Math.max(0, 1 - q / .2); D.circ(c, x, y - .1, .12 + q, null, '#ffcf3a', .06); }
    else if (f.k === 'cura') { viva = q < .5; c.globalAlpha = Math.max(0, .8 - q * 1.6); D.circ(c, x, y, 1.5 * q * 2, null, '#9df0b4', .07); }
    else if (f.k === 'poeira') { viva = q < .4; c.globalAlpha = Math.max(0, 1 - q / .4); for (let i = 0; i < 8; i++) D.circ(c, x + Math.cos(i * .8) * (.3 + q), y + .25 + Math.sin(i * .8) * (.1 + q * .4), .1, '#fff3df'); }
    else if (f.k === 'sobe') { viva = q < .7; c.globalAlpha = Math.max(0, 1 - q / .7); for (let i = 0; i < 6; i++) { const a = x - .4 + i * .16, b = y + .2 - q * 1.4 - (i % 3) * .15; D.poli(c, [[a, b - .1], [a + .04, b - .03], [a + .1, b], [a + .04, b + .03], [a, b + .1], [a - .04, b + .03], [a - .1, b], [a - .04, b - .03]], '#ffc93c'); } }
    else if (f.k === 'nao') { viva = q < .4; c.globalAlpha = Math.max(0, 1 - q / .4); D.lin(c, [[x - .22, y - .22], [x + .22, y + .22]], '#e4476b', .11); D.lin(c, [[x + .22, y - .22], [x - .22, y + .22]], '#e4476b', .11); }
    else if (f.k === 'vazou') { viva = q < .35; c.globalAlpha = Math.max(0, .3 - q); c.fillStyle = '#e4476b'; c.fillRect(0, 0, W, H); }
    else if (f.k === 'faixa') { viva = q < 1.9; c.globalAlpha = Math.max(0, Math.min(1, q * 6, (1.9 - q) * 3)); letra(c, f.s, W / 2, H * .44, vert ? .48 : .66, '#ffe07a'); }
    c.restore(); return viva;
  }
  function clima(c, W, H, t, tem) {
    if (calmo) return; const k = P.m.tema; if (k === 'campo' || k === 'sal') return;
    for (let i = 0; i < 26; i++) { const s = (i * 37 % 100) / 100, a = (i * 61 % 100) / 100;
      if (k === 'neve') D.circ(c, ((a + t * .02 + Math.sin(t * .5 + i) * .01) % 1) * W, ((s + t * (.03 + a * .03)) % 1) * H, .035 + a * .03, 'rgba(255,255,255,.85)');
      else if (k === 'pomar') { if (i < 12) D.elip(c, ((a + t * .025) % 1) * W, ((s + t * .035) % 1) * H, .07, .04, '#ffc3d2', null, 0, t + i); }
      else if (i < 18) { c.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * 1.2 + i)); const x = a * W + Math.sin(t * .6 + i) * .5, y = s * H + Math.cos(t * .5 + i * 2) * .4; D.circ(c, x, y, .11, 'rgba(255,235,140,.25)'); D.circ(c, x, y, .04, '#fff3b0'); c.globalAlpha = 1; } }
  }

  /* ---------- laço ---------- */
  let ant = 0, hudEm = 0;
  function quadro(ag) {
    requestAnimationFrame(quadro); const dt = Math.min(.1, (ag - ant) / 1000 || 0); ant = ag;
    if (telaAtual === 'inicio') { tVis += calmo ? 0 : dt; const cv = $('cartaz'); if (Math.round(innerWidth * Math.min(2, devicePixelRatio || 1)) !== cv.width) medir(); D.cartaz(Object.assign(cv.getContext('2d')), cv.width, cv.height, tVis); return; }
    if (telaAtual !== 'jogo' || !P || !fundo) return;
    if (!pausado) {
      tVis += dt; acum += dt * vel; let n = 0; while (acum >= VC.PASSO && n++ < 20) { P.passo(); acum -= VC.PASSO; } if (n > 20) acum = 0;
      guardaFx(); if (sel && sel.t && !P.torres.includes(sel.t)) sel = null;
      if (auto && autoEm && tVis > autoEm && P.podeChamar()) chama();
      if (fimEm && tVis > fimEm) { fimEm = 0; pausado = true; sel = null; hud(); fimDeJogo(); }
      if (!$('aviso').hidden && ag > avisoAte) fechaAviso(); if (!$('aviso').hidden && $('aviso').dataset.id === 'chamar' && P.onda) fechaAviso();
    }
    pinta($('campo').getContext('2d')); if (ag > hudEm) { hudEm = ag + 90; hud(); }
  }
  mudaSom(); tela('inicio'); medir(); requestAnimationFrame(quadro);
  VC.teste = { get P() { return P; }, get U() { return U; }, get vert() { return vert; }, set vel(v) { vel = v; } };
})();
