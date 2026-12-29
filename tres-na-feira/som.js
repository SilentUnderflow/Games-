/* Som feito na hora com Web Audio: efeitos e um baião original em laço. */
'use strict';
const Som = (() => {
  let ctx = null, saida, busMus, busEf, ruido, relogio = null, passo = 0, prox = 0;
  const op = { som: true, musica: true };

  function liga() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      try { ctx = new A(); } catch (e) { return false; }
      saida = ctx.createDynamicsCompressor(); saida.connect(ctx.destination);
      busMus = ctx.createGain(); busMus.gain.value = 0.32; busMus.connect(saida);
      busEf = ctx.createGain(); busEf.gain.value = 0.6; busEf.connect(saida);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function nota(bus, freq, t, dur, tipo, vol, desce) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    if (desce) o.frequency.exponentialRampToValueAtTime(desce, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  function chiado(bus, t, dur, freq, vol, tipo, ate) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; s.loop = true; f.type = tipo || 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = 1.2;
    if (ate) f.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + 0.02);
  }

  /* Baião em ré mixolídio. Cada compasso tem 8 passos; 0 é pausa. */
  const A1 = [74, 0, 78, 81, 0, 79, 78, 76], A2 = [78, 0, 76, 74, 0, 72, 74, 0], A3 = [69, 0, 72, 74, 0, 76, 78, 74], A4 = [76, 0, 74, 72, 0, 69, 74, 0];
  const B1 = [81, 0, 84, 83, 0, 81, 79, 0], B2 = [79, 0, 81, 79, 0, 78, 76, 0], B3 = [78, 0, 79, 78, 0, 76, 74, 72], B4 = [74, 0, 0, 69, 0, 72, 74, 0];
  const MEL = [A1, A2, A3, A4, A1, A2, A3, B4, B1, B2, B3, A4, B1, B2, B3, B4];
  const BAIXO = [38, 36, 38, 36, 38, 36, 38, 38, 43, 43, 38, 36, 43, 43, 36, 38];
  const DUR = 60 / 104 / 4 * 1.12;
  function toca(i, t) {
    const comp = Math.floor(i / 8) % 16, p = i % 8, volta = Math.floor(i / 128) % 3;
    const b = BAIXO[comp];
    if (p === 0 || p === 3) { nota(busMus, 120, t, .2, 'sine', .9, 48); nota(busMus, hz(b), t, .26, 'triangle', .5); }
    if (p === 6) { chiado(busMus, t, .05, 1800, .35); nota(busMus, hz(b + 7), t, .16, 'triangle', .35); }
    chiado(busMus, t, p % 4 === 2 ? .12 : .03, 8200, p % 4 === 2 ? .16 : .07, 'highpass');
    const m = MEL[comp][p];
    if (m && volta < 2) {
      nota(busMus, hz(m), t, DUR * 2.1, 'square', .085); nota(busMus, hz(m) * 1.006, t, DUR * 2.1, 'sawtooth', .06);
    }
    if ((p === 2 || p === 5) && volta) for (const n of [12, 16, 19]) nota(busMus, hz(b + n + 12), t, .1, 'triangle', .1);
  }
  function agenda() {
    if (!ctx || ctx.state !== 'running') { if (ctx) prox = ctx.currentTime + .1; return; }
    if (prox < ctx.currentTime) prox = ctx.currentTime + .05;
    while (prox < ctx.currentTime + .25) { toca(passo++, prox); prox += DUR; }
  }
  function atualiza() {
    const quer = op.som && op.musica && !document.hidden;
    if (quer && ctx && !relogio) { prox = ctx.currentTime + .1; relogio = setInterval(agenda, 80); }
    if (!quer && relogio) { clearInterval(relogio); relogio = null; }
  }
  const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];
  const EF = {
    clique: t => nota(busEf, 520, t, .07, 'triangle', .3, 700),
    troca: t => chiado(busEf, t, .12, 900, .25, 'bandpass', 2200),
    erro: t => { nota(busEf, 220, t, .1, 'triangle', .35, 170); nota(busEf, 180, t + .1, .14, 'triangle', .35, 120); },
    combina: (t, n) => { const k = Math.min(n - 1, 8); [0, 2, 3].forEach((d, i) => nota(busEf, hz(PENTA[k + d] + 12), t + i * .045, .22, 'triangle', .32)); chiado(busEf, t, .05, 1200, .3); },
    rolima: t => { chiado(busEf, t, .38, 500, .5, 'bandpass', 3800); nota(busEf, 160, t, .35, 'sawtooth', .13, 620); },
    estalo: t => { nota(busEf, 150, t, .3, 'sine', .9, 40); for (let i = 0; i < 5; i++) chiado(busEf, t + i * .035, .06, 1500 + i * 500, .5); },
    sacola: t => [74, 78, 81, 86, 90].forEach((n, i) => nota(busEf, hz(n), t + i * .06, .3, 'triangle', .28)),
    criou: t => { nota(busEf, hz(81), t, .14, 'square', .1); nota(busEf, hz(86), t + .07, .24, 'square', .1); },
    caixote: t => { nota(busEf, 260, t, .08, 'square', .22, 120); chiado(busEf, t, .1, 700, .5); },
    folha: t => chiado(busEf, t, .14, 3200, .22, 'bandpass', 1500),
    melancia: t => { nota(busEf, 190, t, .22, 'sine', .8, 70); [69, 74, 78].forEach((n, i) => nota(busEf, hz(n), t + .1 + i * .07, .22, 'triangle', .3)); },
    formiga: t => { for (let i = 0; i < 4; i++) nota(busEf, 900 + i * 90, t + i * .03, .03, 'square', .08); },
    xepa: t => [74, 74, 78, 81, 81, 86].forEach((n, i) => nota(busEf, hz(n), t + i * .09, .2, 'square', .13)),
    vitoria: t => [[62, 0], [66, .12], [69, .24], [74, .36], [78, .54], [81, .54], [86, .72]].forEach(([n, d]) => nota(busEf, hz(n + 12), t + d, .42, 'triangle', .3)),
    derrota: t => [[74, 0], [72, .18], [69, .36], [62, .56]].forEach(([n, d]) => nota(busEf, hz(n), t + d, .35, 'triangle', .32)),
    estrela: (t, n) => { nota(busEf, hz(78 + n * 4), t, .4, 'triangle', .4); nota(busEf, hz(90 + n * 4), t + .05, .4, 'sine', .2); }
  };
  document.addEventListener('visibilitychange', () => { atualiza(); if (ctx) document.hidden ? ctx.suspend().catch(() => {}) : op.som && ctx.resume().catch(() => {}); });
  return {
    op,
    acorda() { if (op.som && liga()) atualiza(); },
    ef(nome, n) { if (op.som && ctx && ctx.state === 'running') EF[nome](ctx.currentTime + .005, n || 1); },
    muda(campo, v) { op[campo] = v; if (v) this.acorda(); atualiza(); if (ctx && !op.som) ctx.suspend().catch(() => {}); }
  };
})();
