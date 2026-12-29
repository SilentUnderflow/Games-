// Som 8 bits gerado na hora com WebAudio: ondas quadradas, uma triangular e ruído.
// Melodias originais. Em "voz" cada item vale uma colcheia: nota, "-" segura, "." pausa.
window.Som = (() => {
  let ctx, gMus, gFx, ruido, faixa = null, desejada = null, passo = 0, quando = 0, mudo = false, vol = {musica:.6, efeitos:.8};
  const SEMI = {c:0,d:2,e:4,f:5,g:7,a:9,b:11};
  const freq = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const AC = {G:'g b d',F:'f a c',C:'c e g',Em:'e g b',D:'d f# a',Am:'a c e',B:'b d# f#',Cm:'c eb g',Ab:'ab c eb',Fm:'f ab c',Eb:'eb g bb',Dm:'d f a',Bb:'bb d f',Gm:'g bb d',A:'a c# e'};
  const T = {
    titulo:{bpm:84, ac:'Em C G D Em C Am B', arp:'0121', baixo:'0.....2.0...2...', bat:'........h.......',
      voz:'b4 - e5 - g5 - f#5 e5 e5 - - c5 g4 - - - d5 - g5 - b5 - a5 g5 f#5 - - d5 a4 - - - b4 - e5 - g5 - a5 b5 c6 - b5 g5 e5 - - - a5 - g5 e5 c5 - a4 - b4 - d#5 - f#5 - - .'},
    cerrado:{bpm:124, ac:'G G F C G Em F D', arp:'0212', baixo:'0..0..2.0..0..2.', bat:'x..hs.x.x..hs.hh', // batida de baião
      voz:'g4 b4 d5 b4 f5 - d5 - e5 d5 b4 d5 g4 - - . a4 c5 f5 - e5 c5 a4 - g4 c5 e5 - d5 - c5 . d5 d5 b4 d5 g5 - f5 d5 e5 - b4 e5 g5 - e5 . f5 e5 c5 a4 c5 - f5 - d5 - a4 d5 f#5 - - .'},
    gruta:{bpm:98, ac:'Cm Ab Fm G Cm Eb Fm G', arp:'0120', baixo:'0.....0.2.....0.', bat:'x...h...s...h.h.',
      voz:'c5 . eb5 . g5 - f5 eb5 c5 - - . ab4 . c5 . f5 . ab5 . g5 - f5 . d5 - b4 - g4 - - . eb5 . g5 . c6 - b5 g5 bb5 - g5 . eb5 . bb4 . ab4 c5 f5 - eb5 - c5 - b4 - d5 - g5 - - .'},
    ceu:{bpm:134, ac:'Em D C D Em G Am B', arp:'0121', baixo:'0.0.2.0.0.0.2.2.', bat:'x.h.s.h.x.xhs.h.',
      voz:'e5 - b5 - a5 g5 a5 - f#5 - d5 - a4 - d5 - e5 - g5 - c5 - e5 g5 a5 - - f#5 d5 - - . b5 - g5 - e5 - g5 b5 d6 - b5 - g5 - d5 . c5 e5 a5 - g5 e5 c5 - d#5 - f#5 - b5 - - .'},
    chefe:{bpm:158, ac:'Dm Dm Eb Dm Dm Bb Gm A', arp:'0011', baixo:'0.00.0002.00.022', bat:'x.xhs.h.x.xhs.ss',
      voz:'d5 . d5 a4 d5 . f5 e5 d5 . d5 a4 f5 - e5 - eb5 . eb5 bb4 eb5 . g5 f5 d5 - a4 - f4 - - . a5 . a5 f5 a5 . g5 f5 bb5 - f5 - d5 - - . g5 f5 d5 bb4 g4 - bb4 d5 c#5 - e5 - a5 - - .'}
  };
  for (const k in T) { T[k].voz = T[k].voz.split(' '); T[k].ac = T[k].ac.split(' ').map(a => AC[a].split(' ')); }
  function tom(f, t, dur, tipo, v, dest, ate) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function chiado(t, dur, v, dest, corte = 8000, corte2) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = ruido; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(corte, t); if (corte2) f.frequency.exponentialRampToValueAtTime(corte2, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f).connect(g).connect(dest); s.start(t); s.stop(t + dur + .02);
  }
  function agenda() {
    if (!faixa || ctx.state !== 'running') return; const t = T[faixa], d = 15 / t.bpm; if (quando < ctx.currentTime) quando = ctx.currentTime + .05;
    while (quando < ctx.currentTime + .25) {
      const p = passo % (t.ac.length * 16), a = t.ac[p >> 4];
      if (p % 2 === 0) { const n = t.voz[p / 2]; if (n && n !== '-' && n !== '.') { let q = 1; while (t.voz[p / 2 + q] === '-') q++; tom(freq(n), quando, d * 2 * q * .9, 'square', .1, gMus); } tom(freq(a[+t.arp[(p / 2) % 4]] + '4'), quando, d * 1.3, 'square', .032, gMus); }
      const b = t.baixo[p % 16]; if (b !== '.') tom(freq(a[+b] + (b === '0' ? '2' : '2')), quando, d * 1.7, 'triangle', .28, gMus);
      const c = t.bat[p % 16]; if (c === 'x') tom(140, quando, .1, 'triangle', .35, gMus, 40); if (c === 's') chiado(quando, .1, .12, gMus, 6000); if (c === 'h') chiado(quando, .03, .05, gMus, 12000);
      quando += d; passo++;
    }
  }
  const seq = (ns, gap, dur, v, tipo = 'square') => t => ns.forEach((f, i) => tom(f, t + i * gap, dur, tipo, v, gFx));
  const FX = {
    pulo:t => tom(240, t, .15, 'square', .1, gFx, 560), pouso:t => chiado(t, .05, .14, gFx, 900),
    mola:t => tom(180, t, .28, 'square', .14, gFx, 900), molona:t => { tom(160, t, .4, 'square', .15, gFx, 1500); tom(320, t + .06, .3, 'square', .07, gFx, 1900); },
    moeda:seq([1175, 1568], .05, .09, .09), caco:seq([784, 988, 1319, 1568, 1976], .07, .18, .1), vida:seq([523, 659, 784], .07, .1, .12),
    dano:t => { tom(220, t, .12, 'sawtooth', .2, gFx, 90); tom(150, t + .1, .16, 'sawtooth', .18, gFx, 55); }, morte:seq([440, 370, 311, 247, 185], .09, .12, .13),
    pisa:t => { tom(360, t, .1, 'square', .15, gFx, 110); chiado(t, .06, .2, gFx, 3000); }, mergulho:t => tom(900, t, .16, 'square', .08, gFx, 200),
    impacto:t => { chiado(t, .14, .3, gFx, 1400, 200); tom(110, t, .14, 'triangle', .4, gFx, 45); }, quebra:t => { chiado(t, .22, .36, gFx, 5000, 500); tom(200, t, .1, 'square', .1, gFx, 60); },
    treme:t => chiado(t, .16, .16, gFx, 700), poste:seq([523, 784, 1047], .08, .16, .11), cospe:t => tom(620, t, .1, 'square', .08, gFx, 240), pof:t => chiado(t, .05, .1, gFx, 3000),
    grito:t => { tom(1300, t, .16, 'sawtooth', .12, gFx, 700); tom(1100, t + .15, .26, 'sawtooth', .12, gFx, 420); }, raio:t => { chiado(t, .45, .45, gFx, 6000, 100); tom(90, t, .3, 'triangle', .4, gFx, 30); },
    baque:t => { chiado(t, .35, .45, gFx, 1500, 80); tom(90, t, .3, 'triangle', .5, gFx, 28); }, chefeDano:t => { tom(700, t, .18, 'sawtooth', .2, gFx, 120); chiado(t, .12, .3, gFx, 4000); },
    chefeMorre:t => { for (let i = 0; i < 6; i++) tom(900 - i * 120, t + i * .11, .14, 'sawtooth', .16, gFx, 100); chiado(t + .5, .7, .4, gFx, 3000, 60); },
    fim:seq([392, 523, 659, 784, 1047, 784, 1047], .1, .16, .12), menu:t => tom(660, t, .05, 'square', .08, gFx), renasce:seq([330, 494], .07, .1, .08), erro:t => tom(150, t, .14, 'square', .1, gFx)
  };
  const ultimo = {}, aplica = () => { if (ctx) { gMus.gain.value = mudo ? 0 : vol.musica * .6; gFx.gain.value = mudo ? 0 : vol.efeitos * .8; } };
  return {
    iniciar() { // só funciona a partir de um clique ou tecla
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); gMus = ctx.createGain(); gFx = ctx.createGain(); gMus.connect(ctx.destination); gFx.connect(ctx.destination);
        ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
        aplica(); setInterval(agenda, 60); if (desejada) this.musica(desejada); }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    musica(n) { desejada = n; if (ctx && faixa !== n) { faixa = n; passo = 0; quando = ctx.currentTime + .08; } },
    fx(n) { if (!ctx || mudo || ctx.state !== 'running' || !FX[n] || ctx.currentTime - (ultimo[n] ?? -1) < .04) return; ultimo[n] = ctx.currentTime; FX[n](ctx.currentTime); },
    volume(v) { vol = {...vol, ...v}; aplica(); }, mudo(q) { mudo = q; aplica(); }, suspender() { ctx?.suspend().catch(() => {}); }, estado: () => ctx?.state, _T: T, _FX: FX
  };
})();
