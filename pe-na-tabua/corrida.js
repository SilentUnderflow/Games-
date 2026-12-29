// Regras da descida: gravidade, direção, freio, tombos, obstáculos e adversários.
window.Corrida = (() => {
  const {M,V}=N, lim=(v,a,b)=>v<a?a:v>b?b:v, G=21, PI=Math.PI;
  function forca(cfg){const f={v:3,a:4,f:3,b:1.5};for(const [k,g] of Object.entries(D.pecas)){const o=g.ops.find(o=>o.id===cfg[k]);if(o)for(const q in f)f[q]+=o[q]||0}for(const q in f)f[q]=lim(f[q],.5,10);return f}
  function cria(T,lista,avisa){
    // lista: [{o, nome, bot, hab, eu}] na ordem do grid
    const J={T,t:0,fase:'conta',conta:3.6,av:avisa||(()=>{}),part:[],soltos:[],lider:0};
    J.r=lista.map((q,i)=>{const cfg=q.o.cfg,f=forca(cfg);return {...q,f,i,s:25-(i>>1)*2.6-(i%2)*1.1,x:(i%2?1:-1)*T.W*.36,h:0,vh:0,v:0,st:0,psi:0,giro:0,roll:0,tomba:0,sola:1,graxa:.25,queda:0,pisca:0,chute:0,tch:0,lento:0,ralou:0,tampas:0,fimT:0,vt:(q.bot?21.3*q.hab:20+f.v*.6)*T.def.forca,ag:q.bot?1:.72+f.a*.055,tres:cfg.rodas==='3',semFreio:cfg.freio==='sem',toc:new Set(),alvo:0,pensa:Math.random()*.3,freia:0,usa:0,fala:0,m:M.id()}});
    J.eu=J.r.find(r=>r.eu)||J.r[0];J.obs=T.obs.map(o=>({...o,x0:o.x,som:0}));J.ini=0;return J}
  const mundo=(J,r,x=0,h=0,z=0)=>M.pt(J.T.quadro(r.s-z,r.x+x,r.h+h),[0,0,0]);
  function solta(J,p,v,k,o={}){if(J.part.length<420)J.part.push({p,v,k,t:0,d:o.d||.5,g:o.g??9,e:o.e||.05,f:o.f||0})}
  const frente=(J,s)=>{const a=J.T.em(s);return [Math.sin(a.th),-a.d,-Math.cos(a.th)]};
  function faisca(J,r,n){const f=frente(J,r.s);for(let i=0;i<n;i++){const s=Math.random()<.5?-1:1;solta(J,mundo(J,r,s*.55,.06,.5),[f[0]*r.v*.45+(Math.random()-.5)*4,f[1]*r.v*.45+1+Math.random()*3,f[2]*r.v*.45+(Math.random()-.5)*4],Math.random()<.5?'#ffe27a':'#ff9a2a',{d:.3+Math.random()*.25,e:.045,f:1})}}
  function poeira(J,r,n,k='#e8dcc8',o={}){const f=frente(J,r.s);for(let i=0;i<n;i++)solta(J,mundo(J,r,(Math.random()-.5)*1.1,.1,.5),[f[0]*r.v*.3+(Math.random()-.5)*2.4,f[1]*r.v*.3+Math.random()*2,f[2]*r.v*.3+(Math.random()-.5)*2.4],k,{d:.5,g:o.g??0,e:o.e||.17,...o})}
  function cai(J,r,porque){if(r.queda>0||r.pisca>0||J.fase==='conta')return;r.queda=1.9;r.vq=Math.min(r.v,16);r.ralou++;r.roll=0;r.tomba=0;poeira(J,r,14);J.av('caiu',r,porque)}
  function passo(J,r,e,dt){
    const T=J.T,a=T.em(r.s),ar=r.h>.02;r.freia+=((e.freio&&r.v>.5?1:0)-r.freia)*Math.min(1,dt*12);r.pisca=Math.max(0,r.pisca-dt);
    if(r.queda>0){r.queda-=dt;r.v+=(0-r.v)*Math.min(1,dt*2.2);r.s+=r.v*dt;r.giro+=r.v*dt/.25;r.h=Math.max(0,r.h-dt*4);if(r.queda<=0){r.pisca=2;r.v=Math.max(r.v,6);r.psi=r.st=0;r.x=lim(r.x*.5,-T.W+1,T.W-1);J.av('voltou',r)}return}
    r.st+=(e.st-r.st)*Math.min(1,dt*(5+r.ag*4));
    const base=G*.14/(r.vt*r.vt);let ac=G*a.d/1.4-base*r.v*r.v*(r.v>0?1:0)-.12;
    if(!ar){if(e.freio&&r.v>.3){let p=r.semFreio?(r.sola>0?6.5:1.6):4+r.f.b*1.15;if(r.semFreio){r.sola=Math.max(0,r.sola-dt*.2);if(r.sola>0&&Math.random()<dt*40)poeira(J,r,1,'#fff8ea',{e:.11})}else if(Math.random()<dt*30)poeira(J,r,1,'#6b6480',{e:.1});ac-=p;}
      else if(r.semFreio)r.sola=Math.min(1,r.sola+dt*.045);
      if(r.lento>0){r.lento-=dt;ac-=r.v*1.5;if(Math.random()<dt*50)poeira(J,r,1,'#f0cd83',{g:7,e:.09})}}
    // embalo: remar com o pé quando está devagar; graxa quando está rápido
    r.chute=Math.max(0,r.chute-dt*3.4);r.tch-=dt;r.usa=0;
    if(e.embalo&&!ar){if(r.v<9.5){if(r.tch<=0){r.tch=e.novo?.24:.42;r.chute=1;r.v+=e.novo?1.9:1.6;J.av('chute',r)}}else if(r.graxa>0){r.graxa=Math.max(0,r.graxa-dt*.3);ac+=6.5;r.usa=1;if(Math.random()<dt*90)faisca(J,r,1)}}
    r.v=Math.max(0,r.v+ac*dt);if(J.passou)r.v=Math.min(r.v,40);
    const vf=r.v/20;r.psi+=(r.st*.36*r.ag/(1+vf*.35)*Math.min(1,r.v/4)-r.psi)*Math.min(1,dt*(ar?1:9));
    const forca=a.k*r.v*r.v,vx=r.v*Math.sin(r.psi)-(ar?0:forca*(r.tres?.2:.235));r.x+=vx*dt;r.s+=r.v*Math.cos(r.psi)*dt;r.giro+=r.v*dt/.25;r.vx=vx;
    // três rodas levantam; quatro escorregam
    const carga=Math.abs(r.st)*vf*vf*(1+Math.abs(a.k)*14*(Math.sign(a.k)===Math.sign(r.st)?1:0));let rol=0;
    if(!ar&&r.tres){const l=1.28;if(carga>l)r.tomba+=(carga-l)*dt*1.9;else r.tomba=Math.max(0,r.tomba-dt*1.5);rol=-Math.sign(r.st)*Math.min(.62,r.tomba*.62)*-1;if(r.tomba>1)cai(J,r,'tombou')}else r.tomba=Math.max(0,r.tomba-dt*2);
    r.roll+=(rol-r.roll)*Math.min(1,dt*9);
    r.derrapa=!ar&&r.v>12&&Math.abs(r.st)>.62&&(carga>.55);if(r.derrapa){r.graxa=Math.min(1,r.graxa+dt*.11);if(Math.random()<dt*55)faisca(J,r,1)}
    // meio-fio
    const b=T.W-.55;if(Math.abs(r.x)>b){const l=Math.sign(r.x);if(vx*l>4.5){r.v*=.8;J.av('bate',r,.6);faisca(J,r,6)}r.x=l*b;if(r.psi*l>0)r.psi*=.2;r.v-=r.v*dt*.38;r.raspa=1;if(Math.random()<dt*40)faisca(J,r,1)}else r.raspa=0;
    // voo
    if(ar||r.vh>0){r.vh-=13*dt;r.h+=r.vh*dt;r.ta=(r.ta||0)+dt;if(r.h<=0){r.h=0;const q=-r.vh;r.vh=0;if(r.ta>.55){r.graxa=Math.min(1,r.graxa+.16*r.ta);J.av('voou',r,r.ta)}J.av('pouso',r,q);poeira(J,r,6);const tr=q+Math.abs(r.psi)*8-r.f.f*.55;if(tr>7.1)cai(J,r,'pouso');r.ta=0}}
    // obstáculos
    for(let i=J.ini;i<J.obs.length;i++){const o=J.obs[i];if(o.s>r.s+6)break;if(o.sumiu||r.toc.has(i))continue;const dz=Math.abs(o.s-r.s),dx=Math.abs(o.x-r.x);if(dz<o.l+.75&&dx<o.w+.42&&r.h<(o.h?o.h+1:o.alt)&&(!o.h||r.h+1.5>o.h)){if((o.t==='tampinha'||o.t==='graxa')&&r.bot&&!r.eu&&o.t==='tampinha')continue;toca(J,r,o,i)}}
  }
  function toca(J,r,o,i){r.toc.add(i);const T=J.T,f=frente(J,r.s);
    switch(o.t){
      case 'tampinha':o.sumiu=1;r.tampas++;J.av('tampinha',r);for(let k=0;k<4;k++)solta(J,M.pt(T.quadro(o.s,o.x,o.h),[0,0,0]),[f[0]*r.v+(Math.random()-.5)*5,Math.random()*4,f[2]*r.v+(Math.random()-.5)*5],'#ffc71f',{e:.06});break;
      case 'graxa':if(r.bot&&!r.eu&&Math.random()<.5)break;o.sumiu=1;r.graxa=Math.min(1,r.graxa+.4);J.av('graxa',r);break;
      case 'cone':o.sumiu=1;r.v*=.95;arremessa(J,o,'cone',r);J.av('cone',r);break;
      case 'caixote':o.sumiu=1;r.v*=.8;for(let k=0;k<7;k++)arremessa(J,o,'laranja',r);poeira(J,r,8,'#d9a066',{g:9,e:.12});J.av('caixote',r);if(r.v*.3-r.f.f*.5>5.2)cai(J,r,'caixote');break;
      case 'buraco':{const q=(o.w+o.l)*r.v*.26-(r.f.f*.55+(r.o.cfg.rolamento==='caminhao'?1.6:0));r.v*=.84;r.vh=Math.min(3,r.v*.13);r.h=.03;J.av('buraco',r);faisca(J,r,8);if(q>4.6)cai(J,r,'buraco');break}
      case 'lombada':{r.vh=Math.min(6.2,r.v*.27);r.h=.05;r.ta=0;r.v*=.96;J.av('pulo',r);break}
      case 'rampa':{r.vh=Math.min(9,2.2+r.v*.3);r.h=.3;r.ta=0;J.av('rampa',r);break}
      case 'areia':r.lento=.75;J.av('areia',r);break;
      case 'poca':r.psi+=(Math.random()<.5?-1:1)*.3;r.st*=.3;r.v*=.97;poeira(J,r,18,'#8fd0ee',{g:9,e:.1});J.av('agua',r);break;
      case 'galinha':for(let k=0;k<12;k++)solta(J,M.pt(T.quadro(o.s,o.x,.4),[0,0,0]),[f[0]*r.v*.7+(Math.random()-.5)*4,2+Math.random()*3,f[2]*r.v*.7+(Math.random()-.5)*4],'#fff8ea',{d:1.1,g:2.5,e:.09});o.pula=1;r.v*=.9;J.av('galinha',r);break;
      case 'caramelo':o.pula=1;r.v*=.62;J.av('cao',r);if(r.f.f<2.6)cai(J,r,'cao');break;
      default:// carro ou caçamba: raspou ou bateu de frente
        if(Math.abs(o.x-r.x)>o.w+.12){r.v*=.82;r.x+=Math.sign(r.x-o.x||1)*.35;r.psi=Math.sign(r.x-o.x)*.12;faisca(J,r,12);J.av('bate',r,.7)}else{J.av('bate',r,1);r.x=lim(o.x-Math.sign(o.x)*(o.w+.9),-T.W+1,T.W-1);r.v*=.3;cai(J,r,'carro')}
    }}
  function arremessa(J,o,k,r){const p=M.pt(J.T.quadro(o.s,o.x,.3),[0,0,0]),f=frente(J,o.s),q=Math.random;J.soltos.push({k,p,v:[f[0]*r.v*(.6+q()*.5)+(q()-.5)*6,3+q()*4,f[2]*r.v*(.6+q()*.5)+(q()-.5)*6],s:o.s,x:o.x,t:0,g:[q()*6,q()*6]})}
  function pensa(J,r,dt){const T=J.T,W=T.W-1;r.pensa-=dt;
    if(r.pensa<=0){r.pensa=.16+Math.random()*.12;let mel=1e9,ma=r.alvo;const k=T.em(r.s+r.v*.9).k,dentro=lim(k*42,-1,1)*W*.55;
      for(let i=0;i<9;i++){const x=(i/4-1)*W;let c=Math.abs(x-r.x)*.22+Math.abs(x-dentro)*.3+Math.abs(x-r.alvo)*.12;
        for(let j=J.ini;j<J.obs.length;j++){const o=J.obs[j],d=o.s-r.s;if(d<-1)continue;if(d>r.v*1.7+4)break;if(o.sumiu||o.t==='lombada')continue;const ox=o.anda?o.x+(o.vai?o.v*d/Math.max(5,r.v):0):o.x,dx=Math.abs(ox-x);if(o.t==='tampinha'||o.t==='graxa'||o.t==='rampa'){if(dx<o.w+.3)c-=o.t==='tampinha'?(r.eu?.5:0):.7;continue}if(dx<o.w+.75)c+=(o.duro?30:o.t==='cone'?2:9)*(1.4-d/(r.v*1.7+4))}
        for(const q of J.r)if(q!==r){const d=q.s-r.s;if(d>.5&&d<7&&Math.abs(q.x-x)<1.15)c+=3}
        if(c<mel){mel=c;ma=x}}
      if(Math.random()<.012&&r.bot)ma=(Math.random()*2-1)*W;r.alvo=ma}
    const a=T.em(r.s+r.v*.35),comp=a.k*r.v*r.v*.22/Math.max(6,r.v),st=lim((r.alvo-r.x)*.75-(r.vx||0)*.16+comp*2.4,-1,1),forte=Math.abs(T.em(r.s+r.v*.6).k)*r.v*r.v;
    return {st:r.tres&&r.tomba>.5?st*.35:st,freio:forte>15.5&&r.v>15,embalo:r.v<9||(r.graxa>.45&&forte<4&&Math.random()<.9)||(r.usa&&r.graxa>.05&&forte<6)}}
  function anda(J,dt,e){
    const T=J.T;
    if(J.fase==='conta'){const a=Math.ceil(J.conta-.6);J.conta-=dt;const b=Math.ceil(J.conta-.6);if(b!==a&&b>=0)J.av('conta',null,b);for(const r of J.r)if(r.eu&&!r.auto&&e.novo&&J.conta<1.6)r.cedo=J.conta;if(J.conta<=.6){J.fase='vai';for(const r of J.r)if(r.bot)r.v=1+Math.random()*2.5}else return passaPart(J,dt)}
    J.t+=dt;const eu=J.eu;
    for(const r of J.r){let q;
      if(r.fimT){q={st:lim(-r.x*.2+(r.i%2?.12:-.12),-1,1),freio:r.s>T.fim+18||r.v>14,embalo:false};if(r.s>T.fim+66)r.v=0;r.sola=1}
      else if(r.bot||r.auto)q=pensa(J,r,dt);else q=e;
      if(r.bot&&!r.eu){const d=eu.s-r.s;r.vt=21.3*r.hab*T.def.forca*(1+lim(d/260,-.085,.1))}
      if(r.eu&&!r.auto&&e.novo&&!r.largou){r.largou=1;if(J.t<.34){r.v+=3.4;J.av('largada',r)}}
      passo(J,r,q,dt);if(!r.fimT&&r.s>=T.fim){r.fimT=J.t;J.av('chegou',r)}}
    for(let i=0;i<J.r.length;i++)for(let j=i+1;j<J.r.length;j++){const a=J.r[i],b=J.r[j],dx=b.x-a.x,dz=b.s-a.s;if(Math.abs(dx)<1.12&&Math.abs(dz)<1.75&&Math.abs(a.h-b.h)<.8&&!a.queda&&!b.queda){const pa=a.f.f+3,pb=b.f.f+3,l=dx>=0?1:-1,p=(1.12-Math.abs(dx));a.x-=l*p*pb/(pa+pb);b.x+=l*p*pa/(pa+pb);if(!(a.fala>J.t)){a.fala=b.fala=J.t+1.2;a.psi-=l*.1;b.psi+=l*.1;if(Math.abs(dx)<.6){const t=dz>0?a:b,f=dz>0?b:a;t.v*=.93;f.v+=.8}if(a.eu||b.eu){J.av('esbarra',a.eu?b:a);faisca(J,eu,5)}}}}
    // bichos atravessando
    const p=Math.max(...J.r.map(r=>r.queda?0:r.s));for(let i=J.ini;i<J.obs.length;i++){const o=J.obs[i];if(o.s>p+60)break;if(o.anda){if(o.s-p<42)o.vai=1;if(o.vai){const m=o.pula?3.2:1;o.t0=(o.t0||0)+dt;o.x+=o.v*m*dt;if(o.pula)o.hp=(o.hp||0)+dt;if(Math.abs(o.x)>T.W+1.6)o.sumiu=1}}}
    const ult=Math.min(...J.r.map(r=>r.s));while(J.ini<J.obs.length&&J.obs[J.ini].s<ult-8)J.ini++;
    const ord=J.ordem=[...J.r].sort((a,b)=>(a.fimT||1e9)-(b.fimT||1e9)||b.s-a.s);ord.forEach((r,i)=>r.pos=i+1);passaPart(J,dt)}
  function passaPart(J,dt){J.part=J.part.filter(p=>{p.t+=dt;p.v[1]-=p.g*dt;p.p=V.soma(p.p,V.vez(p.v,dt));return p.t<p.d});
    J.soltos=J.soltos.filter(o=>{o.t+=dt;o.v[1]-=14*dt;o.p=V.soma(o.p,V.vez(o.v,dt));const a=J.T.em(o.s);if(o.t>.2){const f=frente(J,o.s),d=V.sub(o.p,a.p),l=d[0]*f[0]+d[2]*f[2],y=a.p[1]-a.d*l;if(o.p[1]<y+.05){o.p[1]=y+.05;o.v=[o.v[0]*.7,Math.abs(o.v[1])*.45,o.v[2]*.7]}}return o.t<2.4})}
  // ---------- desenho ----------
  const bufP=()=>J0.b||(J0.b=new N.Malha(0).sobe(1)),J0={};
  function desenha(J,I,cam,t){const T=J.T;
    for(const r of J.r){const s=r.s;if(s<cam.s-14||s>cam.s+190)continue;if(r.pisca>0&&!r.queda&&(r.pisca*9|0)%2)continue;
      const tr=T.def.piso===1&&r.v>3&&!r.h?Math.sin(t*61+r.i)*.012:0;let yaw=r.psi*1.25+r.st*.06,m;const e={giro:r.giro,st:r.st,freio:r.freia,sola:r.semFreio&&r.freia>.3?1:0,rola:r.roll,chute:r.chute>0?1-r.chute:0,t:t+r.i,treme:T.def.piso===1?50:14,deita:r.usa?1:0,feliz:r.fimT?(r.pos===1?2:1):0,olha:0};if(r.chute<=0)e.chute=0;
      if(r.queda>0){const q=1.9-r.queda;yaw+=q*4.5*(1-q/3.8);m=T.quadro(s,r.x,r.h,yaw);const k=Math.min(1,q/1.05),al=Math.sin(k*PI)*1.6;const mk=T.quadro(s+1.2+k*2.2,r.x+(r.x>0?-1:1)*k*.9,.42+al);e.queda=M.mul(mk,k<1?M.rx(-k*2*PI):M.rx(.3))}
      else m=M.mul(T.quadro(s,r.x,r.h+tr,yaw),M.rx(r.h>.1?lim(r.vh*.045,-.2,.3):0));
      r.m=m;O.fila(I,r.o,m,e)}
    const P=T.pecas;for(let i=J.ini;i<J.obs.length;i++){const o=J.obs[i];if(o.s>cam.s+170)break;if(o.sumiu)continue;const gi=t*2.6+o.s;
      if(o.t==='tampinha')I.push({b:P.tampinha,m:M.mul(T.quadro(o.s,o.x,o.h+Math.sin(gi)*.06),M.ry(gi)),semSombra:1});else if(o.t==='graxa')I.push({b:P.graxa,m:M.mul(T.quadro(o.s,o.x,o.h+Math.sin(gi)*.08),M.ry(gi*.6))});
      else if(o.t==='cone'||o.t==='caixote')I.push({b:P[o.t],m:T.quadro(o.s,o.x,0)});
      else if(o.t==='galinha'){const h=o.pula?Math.abs(Math.sin(o.hp*7))*.9:o.vai?Math.abs(Math.sin(t*16+i))*.07:0;I.push({b:P.galinha,m:M.mul(T.quadro(o.s,o.x,h+(Math.abs(o.x)>T.W?.18:0)),M.ry(o.v>0?-PI/2:PI/2))})}
      else if(o.t==='caramelo'){const w=t*(o.pula?20:12),h=(Math.abs(o.x)>T.W?.18:0)+(o.vai?Math.abs(Math.sin(w))*.08:0),m=M.mul(T.quadro(o.s,o.x,h),M.ry(o.v>0?-PI/2:PI/2));I.push({b:P.cao,m});for(const [a,b,f] of [[-.13,-.26,0],[.13,-.26,PI],[-.13,.3,PI],[.13,.3,0]])I.push({b:P.pata,m:M.cadeia(m,M.mov(a,.38,b),M.rx(o.vai?Math.sin(w+f)*.7:0))})}}
    for(const o of J.soltos)I.push({b:P[o.k],m:M.cadeia(M.mov(...o.p),M.rx(o.t*o.g[0]*2),M.rz(o.t*o.g[1]*2))});
    for(const c of T.torcida)if(c.s<cam.s+130&&c.s>cam.s-20)I.push({b:P[c.k],m:M.mul(c.m,M.mov(0,.18+Math.abs(Math.sin(t*5+c.f))*.3,0))});
    if(J.part.length){const b=new N.Malha(0),z=V.uni(V.sub(cam.e,cam.a)),x=V.uni(V.cruz([0,1,0],z)),y=V.cruz(z,x);for(const p of J.part){if(V.tam(V.sub(p.p,cam.e))<2.6)continue;const k=1-p.t/p.d;let X=V.vez(x,p.e*(p.f?1:.6+p.t*1.6)*(p.f?k:1)),Y=V.vez(y,p.e*(p.f?1:.6+p.t*1.6)*(p.f?k:1));if(p.f)Y=V.vez(p.v,.022*k);if(!p.f&&k<.35){X=V.vez(X,k*2.8);Y=V.vez(Y,k*2.8)}b.face(p.f?[V.sub(V.sub(p.p,X),Y),V.sub(V.soma(p.p,X),Y),V.soma(V.soma(p.p,X),Y),V.soma(V.sub(p.p,X),Y)]:[0,1,2,3,4,5,6].map(i=>V.soma(p.p,V.soma(V.vez(X,Math.cos(i*.8976)),V.vez(Y,Math.sin(i*.8976))))),z,p.k,null,false,0)}bufP().poe(b,1);I.push({b:bufP(),m:M.id(),semSombra:1})}
  }
  return {cria,anda,desenha,forca,lim,mundo};
})();
