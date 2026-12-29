// Som 8 bits gerado na hora com WebAudio: duas ondas quadradas, uma triangular e ruído.
// Melodias originais. Em "lead" cada item vale uma colcheia: nota, "-" segura, "." pausa.
window.Som = (() => {
  let ctx, gMus, gFx, ruido, timer, faixa = null, passo = 0, quando = 0, desejada = null;
  let vol = {musica:.6, efeitos:.8};
  const SEMI = {c:0,d:2,e:4,f:5,g:7,a:9,b:11};
  const freq = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const ACORDES = {Am:'a c e',G:'g b d',F:'f a c',E:'e g# b',Dm:'d f a',Bb:'bb d f',C:'c e g',Gm:'g bb d',A:'a c# e',Em:'e g b',B:'b d# f#',Cm:'c eb g',Ab:'ab c eb',Fm:'f ab c',D:'d f# a',Bm:'b d f#','F#':'f# a# c#'};
  const T = {
    titulo:{bpm:126, acordes:'D D G A Bm G Em A', arp:'0121', bat:'x..hs..hx.xhs.hh',
      lead:'d5 - f#5 a5 - f#5 d5 - e5 f#5 e5 d5 a4 - - . b4 - d5 g5 - f#5 e5 d5 e5 - - c#5 a4 - - . f#5 - d5 b4 - d5 f#5 b5 a5 - g5 f#5 g5 - d5 - e5 - g5 b5 - a5 g5 e5 a5 - - e5 c#5 - a4 .'},
    mata:{bpm:142, acordes:'Am Am F G Am C Dm E', arp:'0121', bat:'x.hxs.h.x.hxs.hh',
      lead:'a4 - e5 - d5 c5 - a4 c5 - d5 e5 - - g5 e5 f5 - c5 - a4 c5 f5 - e5 d5 - b4 g4 - b4 d5 e5 - a5 - g5 e5 - c5 g5 - e5 c5 - e5 g5 - f5 e5 d5 - f5 a5 - f5 e5 - g#4 b4 e5 - d5 b4'},
    mar:{bpm:134, acordes:'Dm Bb F C Dm Bb Gm A', arp:'0212', bat:'x..xs..hx.x.s.hh',
      lead:'f5 - - e5 d5 - a4 - bb4 - d5 - f5 - d5 - c5 - - a4 c5 f5 a5 - g5 - e5 - c5 - - . d5 - f5 a5 - g5 f5 e5 d5 - bb4 - f5 - d5 - bb4 d5 g5 - f5 d5 bb4 - a4 - c#5 - e5 - a5 -'},
    gelo:{bpm:150, acordes:'Em D C B Em G Am B', arp:'0202', bat:'x.h.s.hhx.h.s.xs',
      lead:'b5 - g5 e5 - g5 b5 - a5 - f#5 d5 - f#5 a5 - g5 - e5 c5 - e5 g5 - f#5 - d#5 - b4 - - . e5 g5 b5 - g5 e5 g5 b5 d5 g5 b5 - a5 g5 d5 - c5 e5 a5 - g5 e5 c5 - d#5 - f#5 - b5 - a5 f#5'},
    ninho:{bpm:158, acordes:'Cm Ab Fm G Cm Bb Ab G', arp:'0121', bat:'x.xxs.h.x.xxs.ss',
      lead:'c5 - eb5 c5 g5 - eb5 - ab5 - g5 eb5 c5 - ab4 - f5 - ab5 f5 c5 - f5 - g5 - f5 d5 b4 - g4 - eb5 - g5 eb5 c5 - eb5 g5 f5 - d5 - bb4 - d5 f5 eb5 - c5 - ab4 - c5 eb5 d5 - b4 - d5 f5 g5 -'},
    chefe:{bpm:170, acordes:'Em Em F F Em G F B', arp:'0202', bat:'x.hxs.h.x.xxs.ss',
      lead:'e4 e4 e5 . e4 e4 d5 - e4 e4 b4 . c5 b4 g4 - f4 f4 f5 . f4 f4 e5 - f4 f4 c5 . d5 c5 a4 - e5 - g5 e5 b5 - g5 - d5 - g5 b5 - a5 g5 - f5 - a5 f5 c5 - a4 - d#5 f#5 b5 . a5 f#5 d#5 .'},
    final:{bpm:182, acordes:'Dm Bb Gm A Dm F Gm A', arp:'0121', bat:'x.xxs.xhx.xxs.ss',
      lead:'d5 . d5 a5 - g5 f5 e5 d5 . bb4 f5 - e5 d5 c5 bb4 . d5 g5 - f5 d5 bb4 a4 . c#5 e5 - g5 a5 - f5 . d5 f5 a5 - f5 d5 c5 . f5 a5 - g5 f5 c5 bb4 d5 g5 bb5 - a5 g5 f5 e5 - c#5 - a4 c#5 e5 a5'},
    vitoria:{bpm:138, acordes:'G C D G Em C D G', arp:'0121', bat:'x..hs..hx..hs.hh',
      lead:'g4 b4 d5 g5 - - d5 - e5 - g5 e5 c5 - - . f#5 - a5 f#5 d5 - f#5 - g5 - - d5 b4 - - . e5 - g5 b5 - g5 e5 - c5 - e5 g5 - e5 c5 - d5 - f#5 - a5 - f#5 - g5 - - - - - . .'},
    fim:{bpm:88, acordes:'Am F Dm E', arp:'0121', bat:'x.......h.......',
      lead:'e5 - c5 - a4 - - - f5 - c5 - a4 - - - d5 - f5 - e5 d5 - - b4 - g#4 - e4 - - -'}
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
  const arp = (t, ns, p, d, v = .11) => ns.forEach((f, i) => tom(f, t + i * p, d, 'square', v, gFx));
  const FX = {
    tiro:t => tom(880, t, .05, 'square', .035, gFx, 420),
    acerto:t => tom(300, t, .03, 'square', .05, gFx, 160),
    morte:t => { chiado(t, .16, .24, gFx, 5000, 500); tom(520, t, .14, 'square', .1, gFx, 70); },
    boom:t => { chiado(t, .5, .5, gFx, 3500, 80); tom(120, t, .4, 'triangle', .5, gFx, 28); },
    dano:t => { tom(420, t, .3, 'sawtooth', .22, gFx, 50); chiado(t, .35, .35, gFx, 4000, 150); },
    escudo:t => { tom(300, t, .18, 'triangle', .4, gFx, 900); tom(1200, t + .05, .12, 'square', .08, gFx, 500); },
    bomba:t => { chiado(t, .9, .55, gFx, 6000, 60); tom(60, t, .8, 'triangle', .6, gFx, 24); arp(t, [262, 392, 523, 784, 1047], .04, .1, .09); },
    item:t => arp(t, [523, 784, 1047, 1319], .05, .08),
    semente:t => tom(1319, t, .05, 'square', .05, gFx, 1760),
    vida:t => arp(t, [523, 659, 784, 1047, 784, 1047], .07, .1),
    combo:t => arp(t, [659, 988], .05, .08, .09),
    perdeu:t => arp(t, [392, 294], .06, .08, .07),
    aviso:t => { tom(988, t, .07, 'square', .1, gFx); tom(740, t + .09, .09, 'square', .1, gFx); },
    raio:t => { tom(180, t, .4, 'sawtooth', .16, gFx, 90); chiado(t, .35, .2, gFx, 9000, 900); },
    sirene:t => { for (let i = 0; i < 3; i++) { tom(330, t + i * .42, .2, 'sawtooth', .16, gFx, 495); tom(495, t + .2 + i * .42, .2, 'sawtooth', .16, gFx, 330); } },
    onda:t => arp(t, [440, 554, 659, 880], .07, .1),
    raspao:t => tom(2093, t, .025, 'square', .03, gFx),
    menu:t => tom(660, t, .05, 'square', .09, gFx)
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
