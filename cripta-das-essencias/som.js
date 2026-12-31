// Som 8 bits gerado na hora com WebAudio: duas ondas quadradas, uma triangular e ruído.
// Melodias originais. Em "lead" cada item vale uma colcheia: nota, "-" segura, "." pausa.
window.Som = (() => {
  let ctx, gMus, gFx, ruido, timer, faixa = null, passo = 0, quando = 0, desejada = null;
  let vol = {musica:.6, efeitos:.8};
  const SEMI = {c:0,d:2,e:4,f:5,g:7,a:9,b:11};
  const freq = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const ACORDES = {Am:'a c e',G:'g b d',F:'f a c',E:'e g# b',Dm:'d f a',Bb:'bb d f',C:'c e g',Gm:'g bb d',A:'a c# e',Em:'e g b',B:'b d# f#',Cm:'c eb g',Ab:'ab c eb',Fm:'f ab c',D:'d f# a',Bm:'b d f#','F#':'f# a# c#'};
  const T = {
    titulo:{bpm:92, acordes:'Am G F E Am G F E', arp:'0121', bat:'x.......h...h...',
      lead:'a4 - c5 - e5 - d5 c5 b4 - - g4 d5 - - - c5 - a4 - f5 - e5 c5 b4 - - - - - . . a4 - c5 - e5 - a5 g5 g5 - d5 - b4 - d5 - f5 - e5 c5 a4 - c5 - b4 - g#4 - e4 - - -'},
    gruta:{bpm:118, acordes:'Dm Dm Bb C Dm F Gm A', arp:'0212', bat:'x..hs..hx.xhs..h',
      lead:'d5 - . a4 d5 e5 f5 - e5 - d5 - a4 - - . bb4 - . f4 bb4 c5 d5 - c5 - g4 - e5 - - . d5 - . a4 f5 e5 d5 - c5 - a4 - f4 - - . g4 - bb4 - d5 - g5 - e5 - c#5 - a4 - - .'},
    cisterna:{bpm:104, acordes:'Em C Am B Em G C B', arp:'0120', bat:'x...h...s...h..h',
      lead:'e5 - - b4 g5 - f#5 e5 e5 - - - c5 - - . a4 - - c5 e5 - d5 c5 b4 - - - d#5 - - . e5 - - g5 b5 - a5 g5 d5 - - - b4 - - . c5 - e5 - g5 - e5 - f#5 - d#5 - b4 - - .'},
    forja:{bpm:146, acordes:'Cm Cm Ab G Cm Fm Ab G', arp:'0101', bat:'x.h.s.h.x.x.s.hh',
      lead:'c5 c5 . g4 c5 - eb5 - d5 c5 . g4 eb4 - g4 - ab4 ab4 . eb4 ab4 - c5 - b4 - d5 - g5 - f5 d5 eb5 eb5 . c5 g5 - eb5 - f5 - ab5 - c5 - . . eb5 - d5 c5 ab4 - c5 - b4 - g4 - d5 - - .'},
    jardim:{bpm:112, acordes:'G Em C D G Bm C D', arp:'0210', bat:'x...h.s.x.h.s.h.',
      lead:'g4 b4 d5 - b4 - g5 - e5 - d5 b4 g4 - - . e5 g5 e5 c5 g4 - c5 - d5 - a4 - f#4 - - . g4 b4 d5 g5 - f#5 e5 d5 f#5 - d5 - b4 - - . c5 e5 g5 - e5 c5 a4 c5 b4 - a4 - d5 - - .'},
    torre:{bpm:124, acordes:'Bm G D A Bm G Em F#', arp:'0121', bat:'x..h..s.x..h.hs.',
      lead:'f#5 - - d5 b4 - c#5 d5 g5 - - - d5 - b4 - a5 - f#5 - d5 - e5 f#5 e5 - - c#5 a4 - - . b5 - - f#5 d5 - f#5 b5 a5 - g5 - d5 - - . e5 g5 b5 - g5 e5 b4 - c#5 - f#5 - a#4 - - .'},
    horda:{bpm:154, acordes:'Dm Dm C C Bb Bb A A', arp:'0011', bat:'x.xhs.h.x.xhs.ss',
      lead:'d5 . d5 f5 . d5 a4 - d5 . d5 f5 g5 f5 e5 d5 c5 . c5 e5 . c5 g4 - c5 . c5 e5 f5 e5 d5 c5 bb4 . bb4 d5 . bb4 f4 - bb4 d5 f5 - d5 - bb4 - a4 . a4 c#5 . e5 a5 - g5 f5 e5 - c#5 - a4 .'},
    horda_final:{bpm:176, acordes:'Em Em C D Em G Am B', arp:'0202', bat:'x.xxs.hhx.xxs.ss',
      lead:'e5 e5 . b4 e5 . g5 - f#5 e5 . b4 e5 - - . g5 g5 . e5 c5 . e5 - f#5 f#5 . d5 a4 - d5 - e5 e5 . b4 g5 . b5 - a5 g5 . d5 b4 - d5 - c5 . e5 . a5 - e5 - d#5 . f#5 . b5 - a5 f#5'},
    loja:{bpm:100, acordes:'C Am Dm G C F G C', arp:'0121', bat:'x..h..x.s..h..h.',
      lead:'e4 g4 c5 - . b4 a4 g4 a4 - c5 - e5 - . . f5 - e5 d5 - a4 d5 - b4 - d5 - g4 - . . g4 c5 e5 - . d5 c5 b4 a4 - c5 - f5 - - . d5 - b4 g4 - a4 b4 - c5 - g4 - c4 - . .'},
    chefe:{bpm:166, acordes:'Am Am Bb Bb Am F Dm E', arp:'0202', bat:'x.hxs.h.x.xxs.ss',
      lead:'a4 . a4 c5 b4 a4 e5 - a4 . a4 c5 e5 d#5 e5 - bb4 . bb4 d5 c5 bb4 f5 - bb4 . d5 f5 e5 d5 c5 bb4 a5 - g#5 a5 e5 - c5 - f5 - e5 c5 a4 - c5 - d5 - f5 - a5 g5 f5 - e5 d5 b4 - g#4 - b4 -'},
    vitoria:{bpm:132, acordes:'C F G C Am F G C', arp:'0121', bat:'x..hs..hx..hs.hh',
      lead:'g4 c5 e5 - g5 - e5 - f5 - a5 g5 f5 - c5 - d5 g5 b5 - a5 - g5 - e5 - - - c5 - . . a5 - g5 e5 c5 - e5 - f5 - e5 d5 c5 - a4 - b4 - d5 - g5 - f5 d5 c5 - - - - - . .'}
  };
  for (const t of Object.values(T)) { t.lead = t.lead.split(' '); t.acordes = t.acordes.split(' ').map(a => ACORDES[a].split(' ')); }

  function tom(f, t, dur, tipo, v, dest, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function chiado(t, dur, v, dest, corte = 8000, corte2) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = ruido; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(corte, t);
    if (corte2) f.frequency.exponentialRampToValueAtTime(corte2, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t); s.stop(t + dur + .02);
  }
  function agenda() {
    if (!faixa || ctx.state !== 'running') return;
    const t = T[faixa], d16 = 15 / t.bpm;
    if (quando < ctx.currentTime) quando = ctx.currentTime + .05;
    while (quando < ctx.currentTime + .25) {
      const total = t.acordes.length * 16, p = passo % total, ac = t.acordes[p >> 4];
      if (p % 2 === 0) {
        const n = t.lead[p / 2];
        if (n && n !== '-' && n !== '.') { let q = 1; while (t.lead[p / 2 + q] === '-') q++; tom(freq(n), quando, d16 * 2 * q * .92, 'square', .11, gMus); }
        tom(freq(ac[+t.arp[(p / 2) % 4]] + '4'), quando, d16 * 1.4, 'square', .035, gMus);
      }
      if (p % 4 === 0 || p % 16 === 14) tom(freq(ac[p % 16 === 12 ? 2 : 0] + (p % 8 === 4 ? '3' : '2')), quando, d16 * 3, 'triangle', .26, gMus);
      const b = t.bat[p % 16];
      if (b === 'x') tom(140, quando, .1, 'triangle', .35, gMus, 40);
      if (b === 's') chiado(quando, .11, .13, gMus, 6000);
      if (b === 'h') chiado(quando, .03, .06, gMus, 12000);
      quando += d16; passo++;
    }
  }
  const FX = {
    moeda:t => { tom(1319, t, .05, 'square', .09, gFx); tom(1976, t + .05, .13, 'square', .09, gFx); },
    espada:t => chiado(t, .09, .25, gFx, 9000, 1500),
    acerto:t => { tom(320, t, .07, 'square', .16, gFx, 110); chiado(t, .05, .2, gFx, 4000); },
    morte:t => { tom(420, t, .22, 'square', .14, gFx, 50); chiado(t, .2, .2, gFx, 5000, 400); },
    dano:t => { tom(200, t, .12, 'sawtooth', .22, gFx, 90); tom(140, t + .1, .16, 'sawtooth', .2, gFx, 50); },
    magia:t => tom(500, t, .13, 'square', .11, gFx, 980),
    fogo:t => { chiado(t, .2, .24, gFx, 3000, 500); tom(260, t, .14, 'square', .08, gFx, 120); },
    agua:t => { tom(700, t, .09, 'triangle', .3, gFx, 300); tom(450, t + .06, .1, 'triangle', .3, gFx, 850); },
    raio:t => { for (let i = 0; i < 5; i++) tom(1500 - i * 220, t + i * .025, .03, 'sawtooth', .13, gFx, 300); },
    boom:t => { chiado(t, .45, .5, gFx, 3500, 80); tom(120, t, .35, 'triangle', .5, gFx, 28); },
    luz:t => [784, 988, 1319, 1568].forEach((f, i) => tom(f, t + i * .035, .16, 'square', .09, gFx)),
    item:t => { tom(988, t, .06, 'square', .12, gFx); tom(1319, t + .06, .16, 'square', .12, gFx); },
    vida:t => [523, 659, 784].forEach((f, i) => tom(f, t + i * .07, .1, 'square', .12, gFx)),
    fusao:t => { [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tom(f, t + i * .055, .12, 'square', .12, gFx)); tom(1319, t + .4, .35, 'square', .1, gFx); },
    erro:t => { tom(160, t, .1, 'square', .13, gFx); tom(120, t + .11, .16, 'square', .13, gFx); },
    porta:t => { chiado(t, .18, .3, gFx, 900, 200); tom(90, t + .05, .15, 'square', .14, gFx, 60); },
    abre:t => [330, 440, 554, 659].forEach((f, i) => tom(f, t + i * .06, .09, 'square', .1, gFx)),
    bau:t => [392, 494, 587, 784, 988].forEach((f, i) => tom(f, t + i * .09, .14, 'square', .12, gFx)),
    pote:t => { chiado(t, .12, .3, gFx, 7000, 1200); tom(900, t, .05, 'square', .07, gFx, 500); },
    chefe:t => { tom(70, t, .8, 'sawtooth', .3, gFx, 45); chiado(t, .7, .25, gFx, 700, 100); },
    menu:t => tom(660, t, .05, 'square', .09, gFx),
    fim:t => [440, 415, 392, 330, 262, 220].forEach((f, i) => tom(f, t + i * .17, .2, 'square', .13, gFx))
  };
  const ultimo = {};
  return {
    iniciar() { // só pode ser chamado a partir de um clique ou tecla
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ctx = new AC(); gMus = ctx.createGain(); gFx = ctx.createGain(); gMus.connect(ctx.destination); gFx.connect(ctx.destination);
        ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); let v = 0;
        for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
        this.volume(vol); timer = setInterval(agenda, 60); if (desejada) this.musica(desejada);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    musica(n) { desejada = n; if (ctx && faixa !== n) { faixa = n; passo = 0; quando = ctx.currentTime + .08; } },
    fx(n) { if (!ctx || ctx.state !== 'running' || ctx.currentTime - (ultimo[n] ?? -1) < .04) return; ultimo[n] = ctx.currentTime; FX[n](ctx.currentTime); },
    volume(v) { vol = {...vol, ...v}; if (ctx) { gMus.gain.value = vol.musica * .6; gFx.gain.value = vol.efeitos * .8; } },
    suspender() { ctx?.suspend().catch(() => {}); },
    _faixas: T
  };
})();
