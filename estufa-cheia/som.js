// Sons e música gerados na hora com WebAudio. Nenhum arquivo de áudio.
const Som = (() => {
  let ctx, mestre, musica, ruido, chiado, relogio, passo = 0, prox = 0;
  const op = { efeitos: true, musica: true };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function ligar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      mestre = ctx.createGain(); mestre.gain.value = .5; mestre.connect(ctx.destination);
      musica = ctx.createGain(); musica.gain.value = op.musica ? .32 : 0; musica.connect(mestre);
      const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ruido = b;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      s.buffer = b; s.loop = true; f.type = 'highpass'; f.frequency.value = 3800;
      chiado = ctx.createGain(); chiado.gain.value = 0;
      s.connect(f).connect(chiado).connect(mestre); s.start();
      prox = ctx.currentTime + .1; relogio = setInterval(tocar, 60);
    } catch (e) { ctx = null; }
  }
  function nota(n, t, dur, vol, tipo, saida, desliza) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(hz(n), t);
    if (desliza) o.frequency.exponentialRampToValueAtTime(hz(n + desliza), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .02);
  }
  function bate(t, vol, freq, dur, saida) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(saida); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  // Sambinha de oito compassos: baixo, violão sincopado, melodia e chocalho
  const BAIXO = [45, 50, 43, 48, 41, 47, 40, 45];
  const ACORDE = [[57, 60, 64, 67], [57, 60, 62, 66], [55, 59, 62, 66], [55, 59, 60, 64], [53, 57, 60, 64], [53, 57, 59, 62], [56, 59, 62, 64], [57, 60, 64, 71]];
  const VIOLAO = [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0];
  const MELODIA = '76..74.72..71.69|..69.72.74...78..|79..78.74..71...|..72.76..74.72...|77..76.72.69....|..74.77.74.71...|80..76.74..71.68|69......76..81..'.split('|')
    .map(c => { const r = []; for (let i = 0; i < c.length;) if (c[i] === '.') { r.push(0); i++; } else { r.push(+c.slice(i, i + 2)); i += 2; } return r; });
  function tocar() {
    if (!ctx || ctx.state !== 'running') return;
    if (prox < ctx.currentTime - .3) prox = ctx.currentTime + .05;
    while (prox < ctx.currentTime + .18) {
      const c = Math.floor(passo / 16) % 8, p = passo % 16, volta = Math.floor(passo / 128) % 2;
      if (op.musica) {
        if (p === 0 || p === 8) nota(BAIXO[c] - (p ? 5 : 0), prox, .34, .5, 'triangle', musica);
        if (p === 6 || p === 14) nota(BAIXO[c], prox, .16, .35, 'triangle', musica);
        if (VIOLAO[p]) ACORDE[c].forEach((n, i) => nota(n, prox + i * .006, .2, .085, 'triangle', musica));
        const m = MELODIA[c][p]; if (m && volta === 0) nota(m, prox, .3, .13, 'sine', musica);
        bate(prox, p % 4 === 0 ? .1 : .045, 7500, .04, musica);
        if (p === 4 || p === 12) bate(prox, .12, 1900, .06, musica);
      }
      prox += .142; passo++;
    }
  }
  const FX = {
    toque: t => nota(74, t, .07, .16, 'triangle', mestre),
    fritar: t => { bate(t, .4, 4200, .35, mestre); },
    pronto: t => { nota(83, t, .16, .16, 'sine', mestre); nota(88, t + .09, .26, .16, 'sine', mestre); },
    tirar: t => nota(67, t, .1, .2, 'triangle', mestre, 7),
    passou: t => nota(62, t, .22, .16, 'sawtooth', mestre, -5),
    queimou: t => { bate(t, .5, 700, .5, mestre); nota(48, t, .4, .2, 'sawtooth', mestre, -7); },
    chegou: t => { nota(91, t, .3, .09, 'sine', mestre); nota(86, t + .12, .35, .09, 'sine', mestre); },
    entrega: t => { nota(72, t, .1, .2, 'triangle', mestre); nota(79, t + .07, .14, .2, 'triangle', mestre); },
    caixa: t => { bate(t, .25, 6000, .06, mestre); [84, 88, 91, 96].forEach((n, i) => nota(n, t + i * .055, .2, .12, 'triangle', mestre)); },
    nao: t => { nota(56, t, .1, .2, 'square', mestre); nota(52, t + .1, .16, .2, 'square', mestre); },
    foi: t => [64, 61, 57].forEach((n, i) => nota(n, t + i * .13, .2, .16, 'triangle', mestre)),
    au: t => { nota(66, t, .1, .25, 'sawtooth', mestre, -9); nota(68, t + .18, .1, .25, 'sawtooth', mestre, -9); },
    fim: t => [69, 72, 76, 81, 84, 88].forEach((n, i) => nota(n, t + i * .1, .4, .18, 'triangle', mestre)),
    triste: t => [69, 67, 64, 60].forEach((n, i) => nota(n, t + i * .16, .35, .16, 'triangle', mestre)),
    compra: t => [76, 83, 88].forEach((n, i) => nota(n, t + i * .07, .2, .18, 'triangle', mestre)),
  };
  return {
    op, ligar,
    fx(n) { if (ctx && op.efeitos && ctx.state === 'running') FX[n](ctx.currentTime); },
    fritando(n) { if (ctx) chiado.gain.setTargetAtTime(op.efeitos && n ? .012 + n * .009 : 0, ctx.currentTime, .12); },
    ajustar(q, v) { op[q] = v; if (ctx && q === 'musica') musica.gain.setTargetAtTime(v ? .32 : 0, ctx.currentTime, .05); },
    dormir() { if (ctx) ctx.suspend().catch(() => {}); },
  };
})();
