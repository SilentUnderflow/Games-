/* Vila Candeia: efeitos e música originais, tocados por síntese (Web Audio). */
(function () {
  let ac = null, gm, ge, mestre, ruido, tema = null, prox = 0, passo = 0, relogio = null;
  const vol = { musica: .6, efeitos: .7, mudo: false };
  const S = VC.som = { vol, liga, toca, musica, aplica, suspende: b => { if (ac) b ? ac.suspend() : ac.resume(); } };

  function liga() {
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      ac = new A(); mestre = ac.createDynamicsCompressor(); mestre.connect(ac.destination);
      gm = ac.createGain(); ge = ac.createGain(); gm.connect(mestre); ge.connect(mestre);
      ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      aplica(); relogio = setInterval(agenda, 60); prox = ac.currentTime + .1;
    } catch (e) { ac = null; }
  }
  function aplica() { if (!ac) return; const t = ac.currentTime; gm.gain.setTargetAtTime(vol.mudo ? 0 : vol.musica * .55, t, .05); ge.gain.setTargetAtTime(vol.mudo ? 0 : vol.efeitos, t, .02); }

  function nota(f, t, d, tipo, v, dest = ge, f2, corte) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    if (corte) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; o.connect(q); q.connect(g); } else o.connect(g);
    g.connect(dest); o.start(t); o.stop(t + d + .02);
  }
  function chiado(t, d, v, tipo, freq, dest = ge, q = 1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5, d + .02);
  }

  /* intervalo mínimo entre repetições, para muitas torres não virarem barulho */
  const ult = {}, MIN = { pedra: .06, abelha: .1, virote: .08, morteiro: .08, explode: .09, morre: .05, congela: .2, cura: .5 };
  const FX = {
    pedra: t => { nota(620 + Math.random() * 120, t, .06, 'triangle', .13, ge, 240); },
    virote: t => { chiado(t, .09, .2, 'bandpass', 1800); nota(190, t, .12, 'sawtooth', .1, ge, 80, 900); },
    morteiro: t => { nota(130, t, .2, 'sine', .38, ge, 48); chiado(t, .09, .14, 'lowpass', 700); },
    abelha: t => { nota(240, t, .12, 'sawtooth', .045, ge, 300, 1200); },
    explode: t => { chiado(t, .3, .32, 'lowpass', 850); nota(95, t, .24, 'sine', .35, ge, 38); },
    congela: t => { [1568, 2093, 2637].forEach((f, i) => nota(f, t + i * .035, .35, 'sine', .07)); },
    morre: t => { nota(330 + Math.random() * 90, t, .1, 'square', .05, ge, 120, 1500); chiado(t, .07, .07, 'highpass', 1500); },
    moeda: t => { nota(1175, t, .07, 'triangle', .1); nota(1568, t + .05, .13, 'triangle', .1); },
    constroi: t => { nota(180, t, .09, 'triangle', .32, ge, 110); chiado(t, .05, .2, 'bandpass', 900); nota(240, t + .1, .09, 'triangle', .28, ge, 150); },
    melhora: t => { [587, 740, 880, 1175].forEach((f, i) => nota(f, t + i * .06, .2, 'triangle', .15)); },
    vende: t => { [1175, 880, 1175].forEach((f, i) => nota(f, t + i * .05, .1, 'triangle', .12)); },
    clique: t => nota(700, t, .04, 'triangle', .12, ge, 520),
    nega: t => { nota(200, t, .1, 'square', .07, ge, 150, 900); nota(150, t + .09, .13, 'square', .07, ge, 110, 900); },
    onda: t => { [294, 392, 440].forEach((f, i) => nota(f, t + i * .13, .34, 'sawtooth', .13, ge, null, 1300)); },
    chefe: t => { [147, 156, 147, 110].forEach((f, i) => nota(f, t + i * .2, .4, 'sawtooth', .2, ge, null, 800)); chiado(t, .8, .1, 'lowpass', 300); },
    vazou: t => { nota(440, t, .35, 'triangle', .28, ge, 130); chiado(t, .25, .14, 'highpass', 2500); },
    apaga: t => { chiado(t, .4, .22, 'highpass', 1800); nota(520, t, .3, 'sine', .15, ge, 90); },
    quebra: t => { chiado(t, .25, .35, 'highpass', 1200); nota(160, t, .25, 'square', .14, ge, 60, 900); },
    limpa: t => { [587, 784, 988].forEach((f, i) => nota(f, t + i * .08, .25, 'triangle', .14)); },
    vitoria: t => { [587, 740, 880, 1175, 988, 1175, 1480].forEach((f, i) => { nota(f, t + i * .13, .45, 'triangle', .18); nota(f / 2, t + i * .13, .4, 'sawtooth', .05, ge, null, 1200); }); },
    derrota: t => { [440, 392, 349, 294, 220].forEach((f, i) => nota(f, t + i * .2, .5, 'triangle', .18)); },
    estrela: t => { nota(988, t, .15, 'triangle', .18); nota(1480, t + .07, .4, 'triangle', .18); }
  };
  function toca(n, k = 0) { if (!ac || vol.mudo || ac.state !== 'running' || !FX[n]) return; const t = ac.currentTime + k; if (ult[n] && t - ult[n] < (MIN[n] || .02)) return; ult[n] = t; FX[n](t); }

  /* Música: 0 é pausa, 1 prolonga a nota. Oito colcheias por compasso, em ré mixolídio, com levada de baião. */
  const M = {
    vila: { bpm: 96, ac: [[50, 'D'], [48, 'C'], [43, 'G'], [50, 'D'], [50, 'D'], [48, 'C'], [45, 'a'], [50, 'D']], leve: true,
      mel: [74, 1, 78, 81, 1, 81, 79, 78, 76, 1, 79, 84, 1, 83, 81, 79, 83, 1, 81, 79, 1, 78, 79, 81, 78, 1, 1, 76, 74, 1, 1, 0, 74, 76, 78, 81, 1, 84, 83, 81, 79, 1, 76, 79, 1, 84, 1, 83, 81, 79, 76, 72, 76, 79, 81, 1, 78, 76, 74, 1, 1, 1, 0, 0] },
    onda: { bpm: 122, ac: [[50, 'D'], [48, 'C'], [43, 'G'], [50, 'D'], [47, 'b'], [43, 'G'], [45, 'a'], [50, 'D']],
      mel: [81, 81, 0, 78, 81, 0, 84, 81, 79, 79, 0, 76, 79, 0, 84, 79, 83, 0, 81, 83, 0, 86, 83, 81, 81, 78, 76, 78, 74, 1, 0, 0, 78, 0, 78, 81, 83, 1, 81, 78, 79, 0, 79, 83, 86, 1, 83, 79, 84, 83, 81, 79, 76, 79, 81, 84, 81, 78, 76, 74, 74, 1, 0, 69] },
    chefe: { bpm: 134, ac: [[50, 'd'], [50, 'd'], [51, 'E'], [50, 'd'], [46, 'B'], [48, 'C'], [45, 'A'], [50, 'd']],
      mel: [74, 0, 74, 75, 74, 0, 69, 0, 74, 0, 77, 75, 74, 1, 0, 69, 75, 0, 75, 79, 82, 1, 79, 75, 74, 1, 0, 69, 74, 77, 81, 1, 82, 0, 82, 81, 79, 77, 74, 0, 84, 0, 84, 82, 79, 76, 72, 0, 81, 1, 79, 77, 76, 73, 69, 73, 74, 0, 74, 0, 74, 1, 1, 0] }
  };
  const TRI = { D: [0, 4, 7], C: [0, 4, 7], G: [0, 4, 7], a: [0, 3, 7], b: [0, 3, 7], d: [0, 3, 7], E: [0, 4, 7], B: [0, 4, 7], A: [0, 4, 7] };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function musica(n) { if (tema === n) return; tema = n; passo = 0; if (ac) prox = Math.max(prox, ac.currentTime + .08); }
  function agenda() {
    if (!ac || ac.state !== 'running' || !tema) return;
    if (prox < ac.currentTime - .2) prox = ac.currentTime + .05;
    const m = M[tema], q = 30 / m.bpm;
    while (prox < ac.currentTime + .2) {
      const t = prox, i = passo % 64, comp = i >> 3, c = i % 8, [baixo, tr] = m.ac[comp], volta = Math.floor(passo / 64) % 2;
      const n = m.mel[i];
      if (n > 1) { let d = 1; while (m.mel[(i + d) % 64] === 1) d++; const f = hz(n - (volta && m.leve ? 12 : 0)); nota(f, t, d * q * .95 + .06, 'sawtooth', .085, gm, null, 2300); nota(f * 1.006, t, d * q * .95 + .06, 'square', .035, gm, null, 1800); }
      if (c === 0 || c === 3 || c === 6) nota(hz(baixo - 12 + (c === 6 ? 7 : 0)), t, q * 1.3, 'triangle', .26, gm);
      if (c === 2 || c === 5 || (!m.leve && c === 7)) TRI[tr].forEach(k => nota(hz(baixo + 12 + k), t, q * .7, 'triangle', .05, gm));
      if (c === 0 || c === 3) nota(105, t, .16, 'sine', m.leve ? .22 : .42, gm, 45); if (c === 4 || c === 7) chiado(t, .05, m.leve ? .04 : .09, 'bandpass', 1500, gm);
      chiado(t, c % 2 ? .1 : .035, m.leve ? .012 : .024, 'highpass', 7500, gm); chiado(t + q / 2, .03, m.leve ? .007 : .014, 'highpass', 7500, gm);
      prox += q; passo++;
    }
  }
})();
