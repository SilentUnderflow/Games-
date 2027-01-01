// Música e sons feitos na hora com WebAudio.
// O compasso da fase dura 15 segundos: 8 compassos a 128 batidas por minuto.
// Cada eco gravado acrescenta um instrumento.
window.Som = (() => {
  let ctx, musica, efeitos, ruido, mudo = false, ultimo = -1, zumbido;
  const P = 15 / 128;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const ACORDES = [[50,57,60,64,65],[43,59,62,64,69],[48,55,59,62,64],[45,55,60,64,71],[41,57,60,64,67],[40,55,59,62,66],[50,57,60,64,65],[43,57,60,65,74]];
  // melodia do quarto eco: [passo, nota, duração em passos]
  const CANTO = [[0,77,3],[3,76,3],[6,74,6],[16,71,3],[19,72,3],[22,74,6],[32,76,3],[35,74,3],[38,72,2],[40,71,8],[52,67,3],[55,69,3],[58,71,5],
    [64,72,3],[67,76,3],[70,81,8],[80,79,3],[83,78,3],[86,74,6],[96,77,3],[99,76,3],[102,74,3],[105,72,3],[108,69,4],[112,74,6],[118,77,4],[122,79,5]];
  function tom(f, t, d, tipo, v, para = efeitos, f2, corte) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + d);
    if (corte) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(corte, t); q.frequency.exponentialRampToValueAtTime(corte * .3, t + d); q.Q.value = 4; o.connect(q).connect(g); } else o.connect(g);
    g.connect(para); o.start(t); o.stop(t + d + .02);
  }
  function chiado(t, d, v, f, para = efeitos, tipo = 'bandpass') {
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; s.loop = true; q.type = tipo; q.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d);
    s.connect(q).connect(g).connect(para); s.start(t, Math.random()); s.stop(t + d + .02);
  }
  function cama(notas, t, d, v) {
    const g = ctx.createGain(), q = ctx.createBiquadFilter();
    q.type = 'lowpass'; q.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .25); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d + .3);
    q.connect(g).connect(musica);
    for (const n of notas.slice(1)) for (const k of [.997, 1.003]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n) * k; o.connect(q); o.start(t); o.stop(t + d + .35); }
  }
  function toca(i, t, ecos) {
    const s = i % 16, a = ACORDES[i >> 4];
    if (s === 0) cama(a, t, 16 * P, .022);
    if (s % 4 === 0) tom(118, t, .2, 'sine', .34, musica, 46);
    if (ecos > 0 && [0,3,6,8,11,14].includes(s)) tom(hz(a[0] - (s === 6 || s === 14 ? 5 : 0)), t, .26, 'sawtooth', .2, musica, 0, 620);
    if (ecos > 1) { // ganzá e tamborim
      chiado(t, .035, s % 4 === 0 || s % 4 === 3 ? .09 : .045, 7800, musica, 'highpass');
      if ([0,2,5,7,9,12,14].includes(s)) tom(i % 32 > 15 && s === 7 ? 640 : 840, t, .05, 'square', .035, musica);
    }
    if (ecos > 2 && s % 2 === 0) { const n = a[[1,3,4,2,3,4,1,2][s / 2]] + 12; tom(hz(n), t, .3, 'triangle', .1, musica); tom(hz(n) * 2, t + P * 1.5, .16, 'sine', .03, musica); }
    if (ecos > 3) for (const c of CANTO) if (c[0] === i) { tom(hz(c[1]), t, c[2] * P + .12, 'square', .05, musica, 0, 2600); tom(hz(c[1]) * 1.005, t, c[2] * P + .12, 'sawtooth', .035, musica, 0, 2200); }
  }
  const E = {
    pulo(t) { tom(260, t, .18, 'triangle', .2, efeitos, 560); },
    pouso(t) { chiado(t, .09, .3, 320); tom(120, t, .1, 'sine', .2, efeitos, 60); },
    passo(t) { chiado(t, .03, .07, 1500 + Math.random() * 500); },
    inicio(t) { tom(880, t, .09, 'sine', .12); },
    gravou(t, n) { [0, 7, 12].forEach((k, i) => tom(hz(62 + n * 2 + k), t + i * .07, .3, 'triangle', .14)); },
    laser(t) { tom(1500, t, .35, 'sawtooth', .13, efeitos, 90); chiado(t, .3, .25, 2600); },
    agua(t) { chiado(t, .5, .4, 900); tom(420, t, .3, 'sine', .16, efeitos, 110); },
    liga(t) { tom(hz(69), t, .1, 'square', .05); tom(hz(76), t + .06, .22, 'triangle', .16); },
    desliga(t) { tom(hz(71), t, .1, 'triangle', .12); tom(hz(64), t + .06, .2, 'triangle', .12); },
    rebobina(t) { for (let i = 0; i < 9; i++) { chiado(t + i * .06, .05, .12, 900 + i * 420); tom(300 + i * 130, t + i * .06, .05, 'square', .03); } },
    cheio(t) { tom(190, t, .14, 'square', .08); tom(150, t + .12, .2, 'square', .08); },
    tempo(t) { tom(660, t, .12, 'square', .07); tom(660, t + .15, .2, 'square', .07); },
    apagou(t) { tom(520, t, .25, 'triangle', .14, efeitos, 130); },
    venceu(t) { [62,65,69,72,76,81].forEach((n, i) => { tom(hz(n), t + i * .08, i > 4 ? 1.1 : .3, 'triangle', .16); tom(hz(n + 12), t + i * .08, .2, 'square', .025); }); },
    marca(t, n) { tom(hz(74 + n * 5), t, .35, 'triangle', .18); },
    clique(t) { tom(600, t, .05, 'triangle', .16); }
  };
  return {
    liga() {
      if (!ctx) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        ctx = new A();
        const c = ctx.createDynamicsCompressor(); c.connect(ctx.destination);
        musica = ctx.createGain(); efeitos = ctx.createGain(); musica.connect(c); efeitos.connect(c);
        ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.mudo(mudo);
      }
      ctx.resume?.()?.catch?.(() => {});
    },
    mudo(v) { mudo = v; if (ctx) { musica.gain.value = v ? 0 : .8; efeitos.gain.value = v ? 0 : .9; } },
    faz(nome, n) { if (ctx && !mudo && ctx.state === 'running') E[nome](ctx.currentTime + .005, n); },
    // chamada a cada quadro com o tempo da gravação, em segundos
    segue(t, ecos, tocando) {
      if (!ctx || ctx.state !== 'running') return;
      if (!tocando) { ultimo = -1; return; }
      if (ultimo < 0) ultimo = Math.ceil(t / P - .5) - 1;
      const ate = Math.min(127, Math.floor((t + .09) / P));
      while (ultimo < ate) { ultimo++; if (!mudo) toca(ultimo, Math.max(ctx.currentTime, ctx.currentTime + ultimo * P - t), ecos); }
    },
    dorme(v) { if (ctx) (v ? ctx.suspend() : ctx.resume())?.catch?.(() => {}); }
  };
})();
