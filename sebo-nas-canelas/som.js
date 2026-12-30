// Sons e música gerados na hora com WebAudio. Melodias originais.
window.Som = (() => {
  let ctx, gm, gf, ruido, timer, faixa=null, passo=0, quando=0, mudo=false;
  const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
  const hz=n=>{const m=/^([a-g])(#|b)?(\d)$/.exec(n);return 440*2**((N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(m[3]-4)*12-9)/12)};
  const AC={G:'g b d',Em:'e g b',Am:'a c e',D7:'d f# c',C:'c e g',E7:'e g# d',B7:'b d# a',Dm:'d f a',F:'f a c',A7:'a c# g'};
  // cada nota vale um quarto de tempo; "-" segura, "." cala
  const T={
    passeio:{bpm:104,ac:'G E7 Am D7 G Em Am D7',mel:'d5 . b4 d5 . e5 d5 . b4 . g4 . a4 b4 . . . b4 . d5 e5 . d5 . g#4 - b4 . d5 . . . c5 . a4 c5 . d5 e5 . c5 . a4 . e4 . . . f#4 . a4 . c5 b4 . a4 . f#4 . d4 - . . . g4 . b4 d5 . g5 . f#5 . d5 . b4 . . . . e5 . . g5 . f#5 e5 . b4 . g4 . b4 - . . a4 . c5 . e5 . d5 c5 . a4 . c5 . e5 . . d5 c5 . a4 . f#4 . a4 g4 - - . . . . .'},
    fuga:{bpm:152,ac:'Em Em Am Am B7 B7 Em B7',mel:'e5 . e5 d5 . b4 . g4 b4 . e5 . d5 . b4 . e5 . e5 g5 . f#5 . e5 d5 . b4 . g4 . b4 . a4 . c5 e5 . a5 . g5 e5 . c5 . a4 . . . a5 . a5 g5 . e5 . c5 e5 . d5 c5 a4 . . . b4 . d#5 f#5 . a5 . f#5 d#5 . b4 . f#4 . . . b5 . b5 a5 . f#5 . d#5 f#5 . a5 . f#5 d#5 b4 . e5 . g5 . b5 . g5 . e5 . b4 . g4 . e4 . f#4 . a4 . b4 . d#5 . f#5 . a5 . b5 . . .'}
  };
  for(const t of Object.values(T)){t.mel=t.mel.split(' ');t.ac=t.ac.split(' ').map(a=>AC[a].split(' '))}
  function tom(f,t,d,tipo,v,dest=gf,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.02)}
  function chi(t,d,v,fq,dest=gf,tipo='bandpass'){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=ruido;s.loop=true;f.type=tipo;f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(dest);s.start(t,Math.random());s.stop(t+d+.02)}
  function agenda(){
    if(!faixa)return;const t=T[faixa],dt=60/t.bpm/4;
    if(quando<ctx.currentTime)quando=ctx.currentTime+.04;
    while(quando<ctx.currentTime+.18){
      const i=passo%t.mel.length,a=t.ac[(i>>4)%t.ac.length],s=i&15,n=t.mel[i],q=quando;
      if(n!=='.'&&n!=='-'){let k=1;while(t.mel[(i+k)%t.mel.length]==='-')k++;tom(hz(n),q,.16+k*dt,'triangle',.2,gm);tom(hz(n)*2,q,.09,'square',.03,gm)}
      if([0,3,6,8,11,14].includes(s))a.forEach((x,j)=>tom(hz(x+4),q+j*.008,.1,'sawtooth',.03,gm));
      if(s%8===0)tom(hz(a[s?2:0]+2),q,.3,'sine',.32,gm);if(s===6||s===14)tom(hz(a[0]+2),q,.12,'sine',.2,gm);
      chi(q,s%4===2?.09:.035,s%4===2?.09:.04,8200,gm,'highpass');if(s===4||s===12)chi(q,.08,.12,1500,gm);
      passo++;quando+=dt}
  }
  const S={
    simples(t){tom(784,t,.5,'sine',.4);tom(1568,t,.25,'sine',.1);tom(622,t+.28,.8,'sine',.4);tom(1244,t+.28,.3,'sine',.1)},
    cigarra(t){for(let i=0;i<14;i++){tom(190,t+i*.03,.028,'sawtooth',.16);chi(t+i*.03,.02,.12,2600)}},
    passaro(t){for(let i=0;i<5;i++)tom(2100+(i%2)*500,t+i*.11,.1,'sine',.22,gf,3100-(i%2)*700)},
    sino(t){for(const [f,v] of [[1046,.3],[1580,.14],[2480,.09],[3300,.05]]){tom(f,t,1.1,'sine',v);tom(f,t+.2,1.1,'sine',v*.7)}},
    interfone(t){tom(660,t,.14,'square',.1);tom(660,t+.2,.14,'square',.1);chi(t+.4,.22,.05,1800)},
    musical(t){['g4','c5','e5','g5','e5','c5','d5','g4'].forEach((n,i)=>{tom(hz(n)*2,t+i*.12,.35,'sine',.25);tom(hz(n)*6,t+i*.12,.08,'sine',.04)})},
    portao(t){for(let i=0;i<3;i++){const q=t+i*.14;chi(q,.12,.5,420);tom(150,q,.12,'square',.14);tom(1130,q,.2,'triangle',.07)}},
    passo(t){chi(t,.03,.05,900)}, pulo(t){tom(260,t,.18,'square',.07,gf,620)}, faixa(t){tom(420,t,.06,'triangle',.1,gf,560)},
    abre(t){tom(120,t,.35,'sawtooth',.09,gf,260);chi(t+.3,.12,.35,500)}, alerta(t){tom(880,t,.1,'square',.13);tom(1320,t+.09,.22,'square',.13)},
    grito(t){tom(330,t,.28,'sawtooth',.14,gf,190);tom(345,t,.28,'square',.06,gf,205)}, joga(t){chi(t,.22,.16,1300)}, bate(t){chi(t,.1,.35,700);tom(180,t,.14,'square',.12,gf,90)},
    cao(t){for(const d of [0,.17]){tom(420,t+d,.1,'sawtooth',.17,gf,210);chi(t+d,.07,.12,900)}}, agua(t){chi(t,.32,.32,1500);tom(700,t,.16,'sine',.1,gf,240)},
    careta(t){for(let i=0;i<7;i++)tom(150+(i%2)*35,t+i*.045,.05,'sawtooth',.15)}, ponto(t){tom(880,t,.07,'square',.06);tom(1320,t+.06,.12,'square',.06)},
    esconde(t){chi(t,.2,.14,3000)}, bonus(t){['g5','b5','d6','g6'].forEach((n,i)=>tom(hz(n),t+i*.07,.2,'square',.08))}, bike(t){tom(2400,t,.3,'sine',.12);tom(2400,t+.14,.3,'sine',.12)},
    pegou(t){['g4','f#4','f4','e4'].forEach((n,i)=>tom(hz(n),t+i*.2,i>2?.7:.2,'sawtooth',.11))}, fim(t){['e5','c5','a4','e4'].forEach((n,i)=>tom(hz(n),t+i*.22,.4,'triangle',.25))}, risca(t){for(let i=0;i<4;i++)chi(t+i*.13,.09,.12,3600+i*300)},
    cone(t){tom(210,t,.12,'triangle',.22,gf,140);chi(t,.06,.2,900);tom(620,t+.1,.1,'square',.05)}, fonfon(t){for(const d of [0,.22]){tom(392,t+d,.18,'square',.12,gf,370);tom(523,t+d,.18,'sawtooth',.07,gf,500)}},
    raio(t){for(let i=0;i<16;i++){chi(t+i*.045,.02,.18,2200+(i%3)*400);tom(110,t+i*.045,.015,'square',.05)}}
  };
  return {
    liga(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();const m=ctx.createDynamicsCompressor();m.connect(ctx.destination);gm=ctx.createGain();gf=ctx.createGain();gm.connect(m);gf.connect(m);ruido=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.mudo(mudo);timer=setInterval(agenda,60)}ctx.resume?.()},
    pausa(){ctx?.suspend?.()},volta(){ctx?.resume?.()},
    mudo(m){mudo=m;if(ctx){gm.gain.value=m?0:.5;gf.gain.value=m?0:.85}},
    toca(n){if(ctx&&!mudo&&S[n])S[n](ctx.currentTime+.005)},
    musica(n){if(faixa!==n){faixa=n;passo=0;quando=0}}
  };
})();
