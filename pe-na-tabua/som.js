// Sons e música feitos na hora com WebAudio. Melodias originais.
window.Som = (() => {
  let ctx,gm,gf,ruido,faixa=null,passo=0,quando=0,mudo=false,rol;
  const NT={c:0,d:2,e:4,f:5,g:7,a:9,b:11},hz=n=>{const m=/^([a-g])(#|b)?(\d)$/.exec(n);return 440*2**((NT[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(m[3]-4)*12-9)/12)};
  const AC={G7:'g b d f',C7:'c e g bb',D7:'d f# a c',F:'f a c f',Am:'a c e g',Dm:'d f a c',E7:'e g# b d',A7:'a c# e g',C:'c e g c',G:'g b d g',Em:'e g b d'};
  // um quarto de tempo por nota; "-" segura, "." cala
  const T={
    descida:{bpm:128,jeito:'baiao',ac:'G7 G7 C7 G7 G7 F C7 D7',mel:'g4 . b4 d5 . d5 e5 . f5 . e5 d5 . b4 d5 . d5 . . b4 d5 . f5 . e5 - d5 - b4 . g4 . c5 . e5 g5 . g5 a5 . bb5 . a5 g5 . e5 g5 . f5 . . e5 d5 . b4 . g4 - - - . . . . g5 . g5 f5 . d5 f5 . g5 . g5 f5 . d5 b4 . a4 . c5 f5 . f5 e5 . f5 . a5 . f5 . c5 . e5 . c5 e5 . g5 e5 . bb5 . g5 . e5 . c5 . d5 . f#5 a5 . a5 g5 . f#5 . d5 . c5 . a4 .'},
    oficina:{bpm:92,jeito:'samba',ac:'C A7 Dm G7 Em A7 Dm G7',mel:'e5 . . g5 . e5 . c5 - . d5 . e5 . g5 . a5 . . g5 . e5 . c#5 - . . . e5 . g5 . f5 . . a5 . f5 . d5 - . e5 . f5 . a5 . g5 . . f5 . d5 . b4 - . . . . . g4 . b4 . . e5 . g5 . b5 - . a5 . g5 . e5 . a5 . g5 e5 . c#5 . a4 - . . . . . a4 . d5 . f5 . . a5 . f5 . e5 . d5 . c5 . b4 . d5 . f5 . d5 . g4 - - - . . . . .'}
  };
  for(const t of Object.values(T)){t.mel=t.mel.split(' ');t.ac=t.ac.split(' ').map(a=>AC[a].split(' '))}
  function tom(f,t,d,tipo,v,dest=gf,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.02)}
  function chi(t,d,v,fq,dest=gf,tipo='bandpass'){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=ruido;s.loop=true;f.type=tipo;f.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(dest);s.start(t,Math.random());s.stop(t+d+.02)}
  function sanfona(f,t,d,v){for(const k of [.994,1.006])tom(f*k,t,d,'sawtooth',v*.5,gm);tom(f*2,t,d,'square',v*.16,gm)}
  function agenda(){if(!faixa)return;const t=T[faixa],dt=60/t.bpm/4;if(quando<ctx.currentTime)quando=ctx.currentTime+.04;
    while(quando<ctx.currentTime+.2){const L=t.mel.length,i=passo%L,a=t.ac[(i>>4)%t.ac.length],s=i&15,n=t.mel[i],q=quando;
      if(n!=='.'&&n!=='-'){let k=1;while(t.mel[(i+k)%L]==='-')k++;if(t.jeito==='baiao')sanfona(hz(n),q,.13+k*dt,.15);else{tom(hz(n),q,.22+k*dt,'triangle',.22,gm);tom(hz(n)*2,q,.12,'sine',.07,gm)}}
      if(t.jeito==='baiao'){ // zabumba, triângulo e baixo
        if(s%8===0||s%8===3){tom(105,q,.22,'sine',.5,gm,52);tom(hz(a[s%8?2:0]+2),q,.2,'triangle',.26,gm)}if(s%8===6)chi(q,.05,.13,2100,gm);
        tom(4700,q,s%4===2?.16:.035,'sine',s%4===2?.045:.03,gm);if([2,5,10,13].includes(s))a.slice(0,3).forEach(x=>tom(hz(x+4),q,.07,'sawtooth',.026,gm))}
      else{if(s%8===4)tom(92,q,.3,'sine',.46,gm,55);if(s%8===0)tom(92,q,.1,'sine',.2,gm,70);chi(q,.03,s%4===0||s%4===3?.07:.035,7600,gm,'highpass');if([0,3,6,8,11,14].includes(s))a.forEach((x,j)=>tom(hz(x+4),q+j*.007,.13,'triangle',.05,gm));if([2,5,9,12,15].includes(s))tom(s%2?620:830,q,.05,'square',.028,gm);if(s%8===0)tom(hz(a[s?2:0]+2),q,.28,'triangle',.3,gm)}
      passo++;quando+=dt}}
  const S={
    conta(t){tom(660,t,.16,'square',.13)},vai(t){tom(1320,t,.5,'square',.13);chi(t,.4,.1,3000)},
    chute(t){chi(t,.12,.28,700)},tampinha(t){tom(1760,t,.06,'square',.05);tom(2637,t+.05,.14,'square',.05)},graxa(t){tom(180,t,.3,'sine',.3,gf,720);chi(t+.05,.2,.1,1200)},
    cone(t){tom(300,t,.12,'square',.12,gf,140);chi(t,.08,.2,900)},caixote(t){for(let i=0;i<4;i++){chi(t+i*.045,.09,.42,500+i*350);tom(160+i*30,t+i*.045,.06,'square',.1)}},
    buraco(t){chi(t,.16,.6,220);tom(95,t,.2,'square',.22,gf,45)},pulo(t){chi(t,.1,.4,300);tom(220,t,.25,'triangle',.18,gf,520)},rampa(t){for(let i=0;i<4;i++)chi(t+i*.04,.03,.3,600);tom(240,t+.1,.4,'triangle',.2,gf,820)},pouso(t){chi(t,.12,.5,260);tom(120,t,.12,'square',.14,gf,60)},
    areia(t){chi(t,.55,.28,2600)},agua(t){chi(t,.4,.34,1500);tom(700,t,.18,'sine',.1,gf,240)},
    galinha(t){for(let i=0;i<5;i++)tom(700+(i%2)*260,t+i*.09,.08,'sawtooth',.11,gf,1150-(i%2)*200)},cao(t){for(const d of [0,.17]){tom(430,t+d,.1,'sawtooth',.17,gf,210);chi(t+d,.07,.12,900)}},
    bate(t){chi(t,.2,.6,420);tom(230,t,.3,'square',.16,gf,55);tom(1900,t,.25,'triangle',.07)},esbarra(t){chi(t,.07,.35,650);tom(520,t,.06,'square',.08)},
    caiu(t){['g5','e5','c5','g4'].forEach((n,i)=>tom(hz(n),t+i*.1,.13,'square',.08));chi(t+.45,.25,.5,300);tom(110,t+.45,.25,'square',.2,gf,50)},
    voou(t){['c5','e5','g5','c6'].forEach((n,i)=>tom(hz(n),t+i*.055,.16,'square',.07))},passou(t){tom(880,t,.08,'square',.07);tom(1175,t+.07,.14,'square',.07)},
    clique(t){tom(520,t,.05,'triangle',.2)},troca(t){for(let i=0;i<4;i++)tom(1500+i*120,t+i*.045,.03,'square',.05);chi(t+.18,.06,.3,1100)},spray(t){chi(t,.35,.22,5200)},compra(t){tom(1318,t,.08,'square',.09);tom(1760,t+.08,.35,'square',.09)},nao(t){tom(190,t,.16,'square',.11);tom(150,t+.12,.2,'square',.11)},
    buzina(t){for(const d of [0,.2]){tom(349,t+d,.15,'sawtooth',.16);tom(440,t+d,.15,'sawtooth',.12)}},
    ganhou(t){['g4','c5','e5','g5','e5','g5','c6'].forEach((n,i)=>{const q=t+[0,.12,.24,.36,.54,.66,.78][i];tom(hz(n),q,i>5?.8:.14,'square',.1);tom(hz(n)/2,q,i>5?.8:.14,'sawtooth',.06)});for(let i=0;i<22;i++)chi(t+.8+Math.random()*1.4,.09,.07,1500+Math.random()*2200)},
    chegou(t){['e5','d5','c5','g4','c5'].forEach((n,i)=>tom(hz(n),t+i*.13,.2,'triangle',.24))}
  };
  function liga(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();const m=ctx.createDynamicsCompressor();m.connect(ctx.destination);gm=ctx.createGain();gf=ctx.createGain();gm.connect(m);gf.connect(m);ruido=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      // ronco do rolimã: dois ruídos afinados e um chiado de aço
      const g=ctx.createGain();g.gain.value=0;g.connect(gf);const f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter(),g2=ctx.createGain(),s=ctx.createBufferSource();s.buffer=ruido;s.loop=true;f1.type='bandpass';f1.Q.value=1.6;f2.type='bandpass';f2.Q.value=7;g2.gain.value=.5;s.connect(f1).connect(g);s.connect(f2).connect(g2).connect(g);s.start();const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=9;lg.gain.value=0;l.connect(lg).connect(g.gain);l.start();rol={g,f1,f2,l,lg};setInterval(agenda,60);cala()}ctx.resume?.()}
  function cala(){if(ctx){gm.gain.value=mudo?0:.42;gf.gain.value=mudo?0:.8}}
  return {liga,mudo(m){mudo=m;cala()},toca(n){if(ctx&&!mudo&&S[n])S[n](ctx.currentTime+.005)},musica(n){if(faixa!==n){faixa=n;passo=0;quando=0}},
    ronco(v,piso,ar,raspa){if(!ctx)return;const t=ctx.currentTime,k=Math.min(1,v/24),q=ar?0:k*(.2+.16*k);rol.g.gain.setTargetAtTime(q,t,.05);rol.f1.frequency.setTargetAtTime(240+v*34,t,.08);rol.f2.frequency.setTargetAtTime((raspa?2600:1300)+v*55,t,.08);rol.l.frequency.setTargetAtTime(4+v*1.3,t,.1);rol.lg.gain.setTargetAtTime(ar?0:q*(piso===1?.75:.18),t,.06)}};
})();
