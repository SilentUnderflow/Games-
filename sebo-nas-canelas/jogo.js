// Regras do jogo: rua sem fim, campainhas, moradores e fuga.
{
const $=i=>document.getElementById(i), INK=A.INK, R=Math.random, sorte=a=>a[R()*a.length|0], entre=(a,b)=>a+R()*(b-a), lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const tela=$('tela'), c=tela.getContext('2d'), PRE='sebo-nas-canelas:';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem(PRE+k))??d}catch{return d}}, grava=(k,v)=>{try{localStorage.setItem(PRE+k,JSON.stringify(v))}catch{}};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FAIXA=[424,482,546], yDe=l=>l<1?FAIXA[0]+(FAIXA[1]-FAIXA[0])*l:FAIXA[1]+(FAIXA[2]-FAIXA[1])*(l-1), BASE=384;
let VW=1000,VH=620,esc=1,toqueTela=matchMedia('(pointer:coarse)').matches;
let modo='titulo', T=0, cam=0, tremor=0, G=null, quem=ler('quem','juca'), recorde=ler('recorde',0), vistos=ler('vistos',{}), dicasVistas=ler('dicas',{}), mudo=ler('mudo',false);
const tecla={esq:0,dir:0};

// ---------- mundo ----------
function novoJogo(){
  G={pts:0,mult:1,seg:0,recados:3,max:0,toques:0,casas:0,fugas:0,caretas:0,tempo:0,
    lotes:[],itens:[],perseg:[],proj:[],bichos:[],fx:[],faixasMsg:null,ate:-1000,n:0,nc:0,ultMor:[],prox:3,proxArma:2,
    des:{i:-1,q:0},desN:0,respLote:null,
    j:{x:0,l:0,ly:0,z:0,vz:0,dir:1,vx:0,est:'livre',te:0,inv:0,gas:0,bexigas:1,alvo:null,esc:null,ch:0}};
  cam=-VW*.4;while(G.ate<cam+VW+1400)gera();novoDesafio();
}
const nivel=()=>Math.min(8,G.max/2600);
function novoDesafio(){let i;do i=R()*D.desafios.length|0;while(i===G.des.i);G.des={i,q:0}}
function evento(ev,n=1){const d=D.desafios[G.des.i];if(d.ev!==ev||modo!=='jogo')return;G.des.q+=n;if(G.des.q>=d.n){G.desN++;const p=200+G.desN*100;G.pts+=p;aviso('Desafio cumprido! +'+p);Som.toca('bonus');novoDesafio()}hud()}
function morador(){
  if(G.n>4&&!G.ultMor.slice(-6).includes('zulmira')&&R()<.2){G.ultMor.push('zulmira');return D.moradores.find(m=>m.vo)}
  const ops=D.moradores.filter(m=>!m.vo&&!G.ultMor.slice(-3).includes(m.id)&&(G.n>4||!m.tocaia&&m.id!=='kleber'));const m=sorte(ops);G.ultMor.push(m.id);return m}
function gera(){
  const x=G.ate,ib=Math.floor(Math.max(0,G.n-1)/8)%4,b=D.bairros[ib];
  let tipo='casa';if(G.n>2&&G.n%6===4)tipo='venda';else if(G.n%6===1&&G.n>1||G.n===0)tipo='mural';
  const w=tipo==='casa'?Math.round(entre(400,480)):tipo==='venda'?380:300;
  const L={x,w,tipo,est:tipo==='casa'?b.id:'livre',ib,num:(R()*900|0)+10,cor:sorte(b.casas),muro:sorte(b.muros),frase:sorte(['VEM BRINCAR','RUA É NOSSA','VIVA O BAIRRO','JOGA A BOLA']),st:'calmo',prog:0,ab:0,sino:0,n:0,vis:0,t:0};
  if(b.id==='velho'&&tipo==='casa')L.muro=L.cor;
  if(tipo==='casa'){
    const m=L.m=G.n===2?D.moradores[0]:morador();L.vo=m.vo;L.k=G.n===2?'simples':m.vo?'passaro':sorte(b.camp);
    const dir=R()<.5;L.gx=Math.round(w*(dir?.62:.4));L.bx=L.gx-66;if(L.bx<30)L.bx=L.gx+66;
    L.gh=b.id==='velho'?150:142;L.semTelha=R()<.4;
    L.jan=b.id==='velho'?{x:L.gx<w/2?w-120:36,y:-140,w:62,h:80}:{x:L.gx<w/2?w-190:62,y:b.id==='chique'?-236:b.id==='mar'?-188:-200,w:86,h:b.id==='chique'?52:62};
    L.ox=b.id==='velho'?L.jan.x+31:L.gx+(L.gx<w/2?120:-120);L.oy=b.id==='velho'?-76:b.id==='chique'?-168:b.id==='mar'?-104:-126;
  }
  if(tipo==='venda')L.gela=1;
  G.lotes.push(L);const I=(tipo,x,l,w,h,o={})=>{const i={tipo,x,l,w,h,...o};G.itens.push(i);return i};
  // esconderijos: um perto de toda casa, em lados e formas diferentes
  if(G.n>0){const s=tipo==='casa'?G.nc++%3:0,e=x+w;
    if(tipo==='casa'){if(s===0)I('arvore',e-8,0,0,0,{esp:b.arvore,esc:1,fundo:1});else if(s===1)carro(x+w*entre(.62,.85));else I('cacamba',e-30,1,164,70,{esc:1,bloco:1})}
    if(tipo==='casa'&&s===0&&R()<.45)carro(x+w*entre(.2,.34));
    if(tipo==='mural'){I('poste',x+20,0,0,0,{fundo:1});if(R()<.6)I('orelhao',x+w-70,0,0,0,{fundo:1,acao:'trote'});if(R()<.75)I('bicicleta',x+w*.48,0,0,0,{fundo:1,acao:'zoa',zoa:'raio',cor:sorte(['#e8362e','#2aa79b','#5a3bbd','#ff8a1f'])})}
    if(tipo==='venda'){I('balaio',x+w*.3,1,40,30,{pega:1});I('carrinho',x+w*.52,0,0,0,{fundo:1,acao:'zoa',zoa:'buzina'})}
    if(b.arvore==='mangueira'&&s===0&&tipo==='casa')for(const d of [-46,0,44])I('manga',e-8+d,0,0,0,{alt:128,pega:1});
    if(b.arvore!=='mangueira'&&G.n>3&&R()<.22)I('manga',x+w*.5,0,0,0,{alt:126,pega:1});
    if(G.n>2){const q=1+(R()*(1+nivel()*.25)|0);for(let i=0;i<q;i++){const ox=x+w*(i+entre(.15,.6))/q,l=R()<.45?1:2;solta(sorte(['cone','saco','caixote','buraco','poca']),ox,l)}}
  }
  G.ate+=w;G.n++;
}
// carro parado: sujo (Lave-me), de vidro empoeirado (carinha) ou limpinho (chapéu de cone)
function carro(x){const r=R();G.itens.push({tipo:'carro',x,l:2,w:190,h:90,esc:1,bloco:1,cor:sorte(['#e8362e','#4c86d9','#f5f0e6','#38a169','#8d7fd6']),zoa:r<.4?'lave':r<.7?'cara':'cone'})}
const DIM={cone:[30,44],saco:[44,46],caixote:[50,46],buraco:[56,8],poca:[70,6]};
function solta(tipo,x,l){const perto=G.itens.filter(o=>!o.fundo&&!o.pega&&Math.abs(o.x-x)<(o.w/2+95));if(perto.length>1||perto.some(o=>o.l===l))return;G.itens.push({tipo,x,l,w:DIM[tipo][0],h:DIM[tipo][1],lama:R()<.5})}
function pinta(L){const k=Math.min(2,esc*Math.min(devicePixelRatio||1,2)),cv=document.createElement('canvas'),m=70,alt=380;cv.width=(L.w+m*2)*k;cv.height=alt*k;const g=cv.getContext('2d');g.scale(k,k);g.translate(m,alt-8);A.lote(g,L);L.cv=cv;L.ck=k}

// ---------- pontos e mensagens ----------
function ponto(p,x,y,s='',cor='#ffd21f'){p=Math.round(p*G.mult/5)*5||5;G.pts+=p;flutua(`+${p}${s?' '+s:''}`,x,y,cor);hud();return p}
function flutua(s,x,y,cor='#ffd21f',px=24){G.fx.push({k:'txt',s,x,y,cor,px,t:0,d:1.3})}
function po(x,y,cor='#fff',n=6){for(let i=0;i<n;i++)G.fx.push({k:'po',x,y,vx:entre(-90,90),vy:entre(-150,-20),cor,r:entre(3,7),t:0,d:.5})}
let tAviso;function aviso(s){$('aviso').textContent=s;$('aviso').classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>$('aviso').classList.remove('on'),2600)}
function dica(k){if(dicasVistas[k]||modo!=='jogo')return;dicasVistas[k]=1;grava('dicas',dicasVistas);const d=D.dicas[k];aviso(d.length<3?d[0]:toqueTela?d[2]:d[1])}
function hud(){$('pts').textContent=G.pts.toLocaleString('pt-BR');$('mult').textContent='×'+G.mult;$('rec').textContent='Recorde '+Math.max(recorde,G.pts).toLocaleString('pt-BR');
  document.querySelectorAll('#recados svg').forEach((s,i)=>s.classList.toggle('foi',i>=G.recados));const d=D.desafios[G.des.i];$('des').textContent=d.txt;$('desn').textContent=G.des.q+'/'+d.n;for(const n of ['nbex','nbex2'])$(n).textContent=G.j.bexigas;for(const n of ['b-bex','k-bex'])$(n).disabled=!G.j.bexigas}
function maisMult(){G.seg++;if(G.mult<8&&G.seg>=1){G.mult++;G.seg=0}}

// ---------- ações da criança ----------
const fuga=()=>G.perseg.some(p=>p.st==='corre');
function perto(so){const j=G.j;let m=null,md=1e9;const ve=(o,d,x,y,rot,fn)=>{if(so&&o!==so)return;if(d<md){md=d;m={o,x,y,rot,fn}}};
  if(j.est==='esc')return null;
  for(const L of G.lotes){const d=Math.abs(L.x+(L.bx||0)-j.x);
    if(L.tipo==='casa'&&j.ly<1.5){const px=L.x+(L.k==='portao'?L.gx:L.bx),q=Math.abs(px-j.x);if(q<48&&L.st!=='fim'&&G.respLote!==L&&!['fora','aberto','procura','alerta','volta','vo'].includes(L.st)){const k=D.campainhas[L.k];ve(L,q-20,px,BASE-(L.k==='portao'?100:86),`${k.verbo} ${k.nome.toLowerCase()} +${valor(L)*G.mult}`,()=>tocar(L))}}
    if(L.gela&&L.tipo==='venda'){const px=L.x+L.w-66,q=Math.abs(px-j.x);if(q<50&&j.ly<1.5)ve(L,q-10,px,BASE-122,'Pegar geladinho',()=>{L.gela=0;j.gas=9;ponto(15,px,250,'Geladinho!','#7fe3ff');Som.toca('bonus');aviso('Geladinho! Corrida turbinada por 9 segundos.')})}}
  for(const o of G.itens){const q=Math.abs(o.x-j.x);
    if(o.esc&&q<(o.bloco?120:58)&&Math.abs(o.l-j.ly)<1.6&&podeEsconder())ve(o,q+(fuga()?-60:14),o.x,yDe(o.l)-(o.tipo==='arvore'?80:o.tipo==='cacamba'?146:98),'Esconder',()=>esconder(o));
    if(o.zoa&&!o.feito&&!fuga()&&(o.fundo?q<56&&j.ly<1.5:q<100&&j.ly>.5&&!G.lotes.some(L=>['vindo','aberto','procura','alerta'].includes(L.st)&&Math.abs(L.x+L.gx-j.x)<520))){const z=D.zoeiras[o.zoa];if(!so)dica('zoeira');ve(o,q-(o.fundo?15:30),o.x,o.fundo?BASE-(o.tipo==='carrinho'?104:58):yDe(2)-98,z.rot,()=>{j.est='zoa';j.te=z.te;j.obj=o;j.l=o.fundo?0:j.l;Som.toca(z.som)})}
    if(o.acao==='trote'&&!o.foi&&q<46&&j.ly<1.5&&!fuga())ve(o,q-15,o.x,230,'Passar trote',()=>{o.foi=1;j.est='trote';j.te=2.6;j.fala=sorte(D.trotes);Som.toca('interfone');ponto(60,o.x,220,'Trote!');evento('trote')})}
  return m}
function zoou(o){const z=D.zoeiras[o.zoa];o.feito=1;ponto(z.pts,o.x,o.fundo?BASE-110:420,z.msg,z.cor);evento(z.ev);Som.toca(z.fim||'ponto');
  if(o.zoa==='buzina'){o.acorda=3.4;o.fala={s:sorte(D.picoleiro),t:2.6}}if(o.zoa==='raio')o.trr=1.4;if(o.zoa==='cone')po(o.x+6,yDe(2)-92,'#ff8a3d',5)}
const podeEsconder=()=>!G.perseg.some(p=>p.st==='corre'&&Math.abs(p.x-G.j.x)<230)&&!G.bichos.some(b=>!b.foi&&Math.abs(b.x-G.j.x)<230);
const valor=L=>D.campainhas[L.k].pts*Math.min(6,L.n+1)*(L.st==='olho'&&!L.espia?2:1);
function agir(so){const j=G.j;if(modo!=='jogo')return;if(j.est==='esc'){sair();return}if(j.est!=='livre'||j.z>5)return;const a=perto(so);if(a)a.fn()}
function sair(){const j=G.j;if(j.est==='esc'){j.est='livre';j.alvo=null;j.l=Math.round(Math.min(2,j.esc.bloco?(j.esc.l===2?1:2):0));j.esc=null}}
function esconder(o){const j=G.j;j.est='esc';j.esc=o;j.x=o.x+(o.tipo==='arvore'?0:-20);j.alvo=null;j.vx=0;soltaTudo();Som.toca('esconde')}
function tocar(L){const j=G.j,px=L.x+(L.k==='portao'?L.gx:L.bx),v=valor(L),corr=fuga();
  j.l=0;j.dir=px>=j.x?1:-1;if(!corr){j.x=px-j.dir*24}j.est='toca';j.te=corr?.14:.3;j.alvo=null;
  L.sino=.55;Som.toca(L.k);if(!L.n&&!L.vis)G.casas++;L.n++;G.toques++;
  ponto(v*(corr?2:1),px,BASE-130,corr?'Na correria!':L.n>1?L.n+'º toque':'');evento('toque');if(L.k==='portao')evento('portao');if(corr)evento('correria');
  if(L.st==='olho'){if(L.espia){L.prog=1;L.st='vindo';L.pego=1;L.t=0;return}evento('olho');flutua('Nem viu!',px,200,'#8fffc1');L.st='vindo';L.prog=.25;return}
  if(L.st==='calmo'){L.st='vindo';L.prog=0;L.t=0;if(L.m.tocaia&&R()<.5)L.prog=.55;dica(L.n>1?'esconde':'toque')}
  else{L.prog+=.13;if(L.n>=2)dica('esconde')}
  if(L.k==='interfone'&&L.n===1&&!corr){L.quem=1.1}
}
function responde(i){const L=G.respLote;if(!L)return;const r=D.respostas[i];fechaResp();ponto(r.pts,L.x+L.bx,200,'');L.fala=null;
  if(i===0){diz(L,'Oba! Já desço pra pegar!');L.prog=.45}
  else if(i===1){if(R()<.55){diz(L,'Hahaha! Essa é velha!');L.st='olho';L.vis++;L.n=0;L.espia=0;L.te=2.5;flutua('Ele riu!',L.x+L.bx,170,'#8fffc1')}else{diz(L,'Engraçadinho, né? Espera aí!');L.prog=.8}}
  else{Som.toca('careta');G.j.est='careta';G.j.te=.6;diz(L,'QUE LÍNGUA É ESSA?!');L.prog=.86;L.furia=1}}
function abreResp(L){G.respLote=L;L.tr=6;$('resp').hidden=false}
function fechaResp(){G.respLote=null;$('resp').hidden=true}
function diz(L,s,d=2){L.fala={s,t:d}}
function pular(){const j=G.j;if(modo!=='jogo')return;if(j.est==='esc')return sair();if(j.z<=0&&(j.est==='livre'||j.est==='toca')){j.est='livre';j.vz=560;j.z=.1;Som.toca('pulo')}}
function faixa(d){const j=G.j;if(modo!=='jogo')return;if(j.est==='esc'){const o=j.esc;sair();if(o.bloco)j.l=d<0?0:o.l===2?1:2;return}const n=lim(j.l+d,0,2);if(n!==j.l&&j.est!=='caido'){j.l=n;j.alvo=null;Som.toca('faixa')}}
function careta(){const j=G.j;if(modo!=='jogo'||j.est!=='livre'||j.z>5)return;j.est='careta';j.te=.55;j.alvo=null;Som.toca('careta');G.caretas++;
  let ok=0;for(const p of G.perseg){const d=Math.abs(p.x-j.x);if(p.st==='corre'&&d<380){j.dir=p.x<j.x?-1:1;p.fol=Math.min(p.max,p.fol+.9);ponto(d<170?80:40,j.x,j.yt-110,d<170?'De pertinho!':'Careta!','#ff9ec0');evento('careta');ok=1}
    else if(p.st==='cansou'&&d<450&&!p.zoou){p.zoou=1;j.dir=p.x<j.x?-1:1;ponto(50,j.x,j.yt-110,'Perdeu!','#ff9ec0');evento('careta');ok=1}}
  for(const L of G.lotes)if(L.st==='procura'&&Math.abs(L.x+L.gx-j.x)<500){j.dir=L.x+L.gx<j.x?-1:1;ponto(60,j.x,j.yt-110,'Que coragem!','#ff9ec0');evento('careta');L.st='alerta';L.te=.35;Som.toca('alerta');ok=1}
  if(!ok)flutua('Blé!',j.x,j.yt-105,'#ff9ec0',20)}
function bexiga(){const j=G.j;if(modo!=='jogo'||!j.bexigas||j.est!=='livre')return;let a=null,d=620;
  for(const p of G.perseg)if(p.st==='corre'&&Math.abs(p.x-j.x)<d){d=Math.abs(p.x-j.x);a=p}
  if(!a)for(const L of G.lotes)if(L.st==='procura'&&Math.abs(L.x+L.gx-j.x)<d){d=Math.abs(L.x+L.gx-j.x);a=L}
  if(!a){flutua('Guarde para quem vier atrás!',j.x,j.yt-110,'#7fe3ff',19);return}
  j.bexigas--;G.proj.push({k:'bexiga',x:j.x,y0:yDe(j.ly)-50,x0:j.x,alvo:a,t:0,d:.42,meu:1});Som.toca('joga');hud()}

// ---------- moradores ----------
function visivel(L,alc){const j=G.j;return j.est!=='esc'&&j.inv<=0&&Math.abs(L.x+L.gx-j.x)<alc}
function atualizaCasa(L,dt){
  L.sino=Math.max(0,L.sino-dt);if(L.fala&&(L.fala.t-=dt)<=0)L.fala=null;const j=G.j,gx=L.x+L.gx,dist=Math.abs(gx-j.x);
  L.ab+=((['aberto','procura','alerta','vo'].includes(L.st)?1:0)-L.ab)*Math.min(1,dt*11);
  if(L.quem>0&&(L.quem-=dt)<=0&&L.st==='vindo'&&dist<200&&!G.respLote){diz(L,'Quem é?',6);abreResp(L)}
  if(G.respLote===L){L.tr-=dt;if(L.tr<=0||dist>240||L.st!=='vindo'){fechaResp();L.fala=null}else return}
  switch(L.st){
    case 'vindo':{const a=L.prog;L.prog+=dt/(L.m.demora*(L.vis?.62:1)*(1-nivel()*.035));if(a<.45&&L.prog>=.45&&!L.pego&&!L.fala)diz(L,sorte(L.m.vem),1.8);
      if(L.prog>=1){Som.toca('abre');L.t=0;if(L.vo){L.st='vo';L.te=3.2;diz(L,L.m.corre[0],3);conhece(L.m);if(dist<420){if(G.recados<3){G.recados++;aviso('A Vó rasgou um recado. Valeu, Vó!');hud()}else ponto(100,gx,180,'Bolo de fubá!','#ffb3e6');Som.toca('bonus')}break}
        L.st='aberto';L.te=L.pego?.12:.35;conhece(L.m)}break}
    case 'vo':if((L.te-=dt)<=0)L.st='fim';break;
    case 'aberto':if((L.te-=dt)<=0){if(visivel(L,470)){L.st='alerta';L.te=.5;Som.toca('alerta')}else{L.st='procura';L.te=2.5;L.viu=j.est==='esc'&&dist<520;diz(L,sorte(D.procura),2.3)}}break;
    case 'procura':L.te-=dt;if(j.est==='esc'&&dist<520)L.viu=1;if(visivel(L,410)){L.st='alerta';L.te=.35;Som.toca('alerta');break}
      if(L.te<=0){if(L.viu){ponto(40+L.n*10,j.x,j.yt-110,'Nem viu!','#8fffc1');evento('nemviu');maisMult()}else if(dist<900)ponto(20,j.x,j.yt-110,'Fugiu antes!','#8fffc1');hud();L.st='volta';L.te=1.1;diz(L,sorte(D.volta),1.5)}break;
    case 'alerta':if((L.te-=dt)<=0){L.vis++;if(G.perseg.filter(p=>p.st==='corre').length>2){L.st='volta';L.te=1.1;diz(L,'Vocês me pagam!')}else{const n=nivel(),m=L.m;G.perseg.push({m,L,x:gx,ly:0,l:0,fol:m.folego+n*.12+(L.furia?1.2:0),max:m.folego+n*.12+1.2,vel:m.vel+n*3.4,st:'corre',t:0,fala:{s:sorte(m.corre),t:2},dir:1,lento:0});G.proxArma=1.5;dica('fuga');L.st='fora'}}break;
    case 'volta':if((L.te-=dt)<=0){L.n=0;L.prog=0;L.pego=0;if(L.vis>=2)L.st='fim';else{L.vis++;L.st='olho';L.te=1.2;L.espia=0}}break;
    case 'olho':if((L.te-=dt)<=0){L.espia=!L.espia;L.te=L.espia?entre(1.5,2.6):entre(1.3,2.4);if(dist<300)dica('olho')}break;
  }}
function conhece(m){if(!vistos[m.id]){vistos[m.id]=1;grava('vistos',vistos);aviso('Novo na caderneta: '+m.nome)}}
function atualizaPerseg(p,dt){
  const j=G.j;p.t+=dt;if(p.fala&&(p.fala.t-=dt)<=0)p.fala=null;p.lento=Math.max(0,p.lento-dt);
  if(p.st==='corre'){
    const d=j.x-p.x,cego=j.est==='esc';p.fol-=dt;
    if(Math.random()<dt*5)p.l=j.l;p.ly+=lim((cego?0:p.l)-p.ly,-dt*4.2,dt*4.2);
    const q=lim(p.fol/p.max,0,1),v=p.vel*(.8+.3*Math.sqrt(q))*(p.lento?.25:1)*(p.t<.7?.3:1);
    if(Math.abs(d)>8){p.dir=d>0?1:-1;p.x+=p.dir*Math.min(v*dt,Math.abs(d))}
    if(cego&&Math.abs(d)<70){p.st='perdeu';p.te=2.3;p.fala={s:sorte(D.procura),t:2.2};return}
    if(!cego&&p.t>.7&&j.inv<=0&&Math.abs(j.x-p.x)<27&&Math.abs(p.ly-j.ly)<.55&&j.z<52){pego(p);return}
    if(p.fol<=0||Math.abs(d)>1100){p.st='cansou';p.te=3;p.fala={s:p.m.cansa,t:2.6};G.fugas++;ponto(80+p.L.n*15,j.x,j.yt-120,'Escapou!','#8fffc1');evento('escapou');maisMult();hud();Som.toca('bonus')}
  }else if(p.st==='perdeu'){if((p.te-=dt)<=0){p.st='vai';G.fugas++;ponto(120,j.x,j.yt-110,'Sumiu!','#8fffc1');evento('escapou');evento('nemviu');maisMult();hud()}}
  else if(p.st==='cansou'){if((p.te-=dt)<=0)p.st='vai'}
  else if(p.st==='vai'){const casa=p.L.x+p.L.gx;p.dir=casa<p.x?-1:1;p.x+=p.dir*130*dt;p.ly+=lim(-p.ly,-dt*2,dt*2);if(p.x<cam-120||p.x>cam+VW+120||Math.abs(p.x-casa)<6){p.st='sumiu';if(p.L.st==='fora')p.L.st='fim'}}
}
function pego(p){const j=G.j;modo='bronca';G.te=2.6;G.pegou=p;G.recados--;G.mult=1;G.seg=0;p.dir=j.x>=p.x?1:-1;p.x=j.x-p.dir*52;p.ly=j.ly;p.fala={s:sorte(D.pegou),t:3};j.dir=-p.dir;j.est='bronca';j.z=0;j.alvo=null;fechaResp();G.proj=[];G.bichos=[];Som.toca('pegou');treme(8);hud()}
function fimBronca(){const j=G.j;for(const p of G.perseg){p.st='vai';p.fala=null}j.est='livre';j.inv=2.6;if(G.recados<=0)return fim();modo='jogo'}
const treme=n=>{if(!calmo)tremor=n};

function armas(dt){const vivos=G.perseg.filter(p=>p.st==='corre'&&Math.abs(p.x-G.j.x)<800);if(!vivos.length)return;
  if((G.proxArma-=dt)<=0){G.proxArma=entre(1.5,2.5)-nivel()*.09;const p=sorte(vivos),j=G.j;let k=sorte(p.m.armas);const s=p.dir;
    if(k==='cao'){if(G.bichos.some(b=>b.k==='cao'))k='grito';else{G.bichos.push({k:'cao',x:p.x-s*60,l:j.l,ly:p.ly,t:0,s,vis:0});p.fala={s:p.m.corre[0],t:1.6};Som.toca('cao');return}}
    if(k==='grito'){const s2=sorte(p.m.gritos);G.proj.push({k:'grito',s:s2,x:p.x+s*30,l:j.l,v:s*(500+nivel()*10),t:-.5,d:3,dir:s});p.grita=.8;Som.toca('grito');return}
    if(k==='pneu'||k==='melancia'){G.proj.push({k,x:p.x+s*40,l:j.l,v:s*(470+nivel()*8),t:-.45,d:4,dir:s,rola:1});p.arma=.5;Som.toca('joga');return}
    const alvo=j.x+(j.vx||s*120)*.95+entre(-30,60)*s;G.proj.push({k,x0:p.x+s*20,x1:alvo,l:j.l,y0:yDe(p.ly)-100,t:-.25,d:.95});p.arma=k;p.ta=.5;Som.toca('joga')}
  if((G.prox-=dt)<=0){G.prox=entre(2.4,4)-nivel()*.15;const j=G.j,s=j.vx<0?-1:1,borda=s>0?cam+VW:cam;
    if(R()<.42)G.bichos.push({k:R()<.5?'bike':'picole',x:borda+s*(R()*60+330),l:R()<.5?1:2,t:0,s:-s,v:150,avisa:1}),Som.toca('bike');
    else solta(sorte(['cone','saco','caixote','buraco','poca']),borda+s*90,j.l)}}
function tropeca(x,t=.5){const j=G.j;if(j.inv>0||j.est==='caido')return;j.est='caido';j.te=t;j.inv=Math.max(j.inv,0);j.imune=1.1;j.alvo=j.alvo&&fuga()?j.alvo:null;Som.toca('bate');treme(5);po(x,yDe(j.ly),'#e9d9c0')}

function atualiza(dt){
  const j=G.j;G.tempo+=dt;j.inv=Math.max(0,j.inv-dt);j.imune=Math.max(0,(j.imune||0)-dt);j.gas=Math.max(0,j.gas-dt);
  if(j.te>0&&(j.te-=dt)<=0){if(j.est==='zoa')zoou(j.obj);if(!['esc'].includes(j.est))j.est='livre'}
  const emFuga=fuga();
  // andar
  if(!emFuga&&j.alvo?.sempre)j.alvo=null;
  let d=(tecla.dir?1:0)-(tecla.esq?1:0);
  if(d){j.alvo=null;if(j.est==='esc')sair()}
  if(!d&&j.alvo&&j.est==='livre'){const q=j.alvo.x-j.x;if(j.alvo.sempre)d=j.alvo.dir;else if(Math.abs(q)>9)d=Math.sign(q);else{const a=j.alvo;j.alvo=null;if(a.agir)agir(a.o)}}
  const livre=j.est==='livre'||j.est==='caido',v=(emFuga?302:205)*(j.gas?1.14:1)*(j.est==='caido'?.32:1);
  j.vx=livre?d*v:0;if(d&&livre)j.dir=d;j.x+=j.vx*dt;if(j.vx)j.ch+=dt*(emFuga?1:.9);
  const min=Math.max(-150,G.max-3200);if(j.x<min){j.x=min;j.alvo=null}G.max=Math.max(G.max,j.x);
  if(j.x>200&&dicasVistas.andar===undefined)dicasVistas.andar=1;
  if(j.z>0||j.vz>0){j.z+=j.vz*dt;j.vz-=1620*dt;if(j.z<=0){j.z=0;j.vz=0;po(j.x,yDe(j.ly),'#e9d9c0',3)}}
  j.ly+=lim(j.l-j.ly,-dt*7,dt*7);j.yt=yDe(j.ly)-j.z;
  // coisas da rua
  for(const o of G.itens){const dx=Math.abs(o.x-j.x);
    if(o.fala&&(o.fala.t-=dt)<=0)o.fala=null;if(o.acorda>0)o.acorda-=dt;if(o.trr>0)o.trr-=dt;
    if(o.pega&&!o.foi&&dx<34){if(o.alt?j.ly<.6&&j.z+96>o.alt:Math.abs(o.l-j.ly)<.5){o.foi=1;Som.toca('ponto');if(o.tipo==='manga'){ponto(25,o.x,BASE-130,'Manga!','#ffb13d');evento('manga')}else{j.bexigas=Math.min(5,j.bexigas+2);flutua('+2 bexigas d’água',o.x,yDe(1)-90,'#7fe3ff');hud()}}}
    if(o.fundo||o.pega||j.est==='esc'||o.caiu||Math.abs(o.l-j.ly)>.42)continue;
    if(o.bloco){if(dx<o.w/2+8){if(j.l===o.l){j.l=o.l===2?1:(R()<.5&&o.l===1?2:0)}if(emFuga&&!j.imune&&!o.bateu){o.bateu=1;tropeca(j.x,.45);flutua('Ai!',j.x,j.yt-100,'#fff')}}continue}
    if(dx<o.w/2+6&&j.z<Math.min(o.h,40)*.8){
      if(o.tipo==='poca'){if(!o.foi&&j.vz<=0){o.foi=1;Som.toca('agua');po(o.x,yDe(o.l),'#8fd8ff',10);if(emFuga)tropeca(j.x,.28);else ponto(5,o.x,yDe(o.l)-50,'Tchibum!','#8fd8ff')}}
      else if(emFuga&&!j.imune&&j.est!=='caido'){tropeca(j.x);if(o.tipo!=='buraco')o.caiu=1;flutua(sorte(['Ai!','Opa!','Eita!']),j.x,j.yt-100,'#fff')}}
  }
  for(const L of G.lotes)if(L.tipo==='casa')atualizaCasa(L,dt);
  for(const p of G.perseg){atualizaPerseg(p,dt);if(p.ta>0&&(p.ta-=dt)<=0)p.arma=null;p.grita=Math.max(0,(p.grita||0)-dt);if(modo!=='jogo')return}
  G.perseg=G.perseg.filter(p=>p.st!=='sumiu');
  armas(dt);
  for(const p of G.proj){p.t+=dt;
    if(p.meu){const q=p.t/p.d,ax=p.alvo.m&&p.alvo.st&&p.alvo.L?p.alvo.x:p.alvo.x+p.alvo.gx;p.x=p.x0+(ax-p.x0)*q;p.y=p.y0-Math.sin(q*Math.PI)*70;if(q>=1){p.fim=1;Som.toca('agua');po(ax,yDe(0)-60,'#8fd8ff',16);evento('molhou');if(p.alvo.L){p.alvo.lento=1.7;p.alvo.fala={s:'Tô encharcado!',t:1.5};ponto(60,ax,205,'Splash!','#7fe3ff')}else{ponto(80,ax,200,'Splash!','#7fe3ff');if(p.alvo.st==='procura'){p.alvo.st='alerta';p.alvo.te=.3;p.alvo.furia=1}}}continue}
    if(p.t<0)continue;
    if(p.v){p.x+=p.v*dt;if(Math.abs(p.x-j.x)<(p.k==='grito'?46:30)&&Math.abs(p.l-j.ly)<.5&&!p.foi&&j.est!=='esc'){if(j.z<(p.k==='grito'?34:36)){p.foi=1;p.fim=1;if(!j.imune)tropeca(j.x,p.k==='grito'?.4:.5)}else if(!p.pulou){p.pulou=1;ponto(10,j.x,j.yt-100,'Pulou!','#fff')}}if(p.t>p.d)p.fim=1}
    else{const q=p.t/p.d;p.x=p.x0+(p.x1-p.x0)*q;p.y=p.y0+(yDe(p.l)-8-p.y0)*q-Math.sin(q*Math.PI)*120;if(q>=1){p.fim=1;if(p.k==='balde'){Som.toca('agua');po(p.x1,yDe(p.l),'#8fd8ff',16);G.itens.push({tipo:'poca',x:p.x1,l:p.l,w:70,h:6,lama:1})}else{Som.toca('bate');po(p.x1,yDe(p.l),'#e9d9c0')}if(Math.abs(p.x1-j.x)<40&&Math.abs(p.l-j.ly)<.5&&j.z<44&&j.est!=='esc'&&!j.imune)tropeca(j.x)}}}
  G.proj=G.proj.filter(p=>!p.fim);
  for(const b of G.bichos){b.t+=dt;if(b.k==='cao'){if(b.t<3.4&&R()<dt*1.5)b.l=j.l;b.ly+=lim(b.l-b.ly,-dt*2.6,dt*2.6);b.x+=b.s*395*dt;if(b.t>5)b.fim=1}else{b.ly=b.l;b.x+=b.s*b.v*dt;if(b.t>7)b.fim=1}
    if(!b.foi&&j.est!=='esc'&&Math.abs(b.x-j.x)<(b.k==='cao'?36:48)&&Math.abs(b.ly-j.ly)<.45&&j.z<(b.k==='cao'?38:200)){b.foi=1;if(!j.imune){tropeca(j.x,.55);flutua(b.k==='cao'?'Au au!':'Olha a frente!',b.x,yDe(b.ly)-110,'#fff')}}}
  G.bichos=G.bichos.filter(b=>!b.fim);
  while(G.ate<cam+VW+1300)gera();
  G.lotes=G.lotes.filter(L=>L.x+L.w>G.max-4300);G.itens=G.itens.filter(o=>o.x>G.max-4300);
  const pb=G.lotes.find(L=>j.x>=L.x&&j.x<L.x+L.w);if(pb&&pb.ib!==G.bairro){G.bairro=pb.ib;aviso('Bairro: '+D.bairros[pb.ib].nome)}
  if(G.tempo>1&&G.tempo<1.1)dica('andar');
  Som.musica(emFuga?'fuga':'passeio');
}

// ---------- desenho ----------
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A1=p(a),B=p(b);return`rgb(${A1.map((v,i)=>Math.round(v+(B[i]-v)*k))})`};
const CEU=[['#3fb6ea','#d6f3ee',0],['#4fb3dd','#ffe9a8',.0],['#f0626a','#ffc75a',.16],['#1a1450','#6a3f94',.5],['#120f42','#33307e',.55],['#f28a7a','#ffe0a0',.12]];
function ceu(){const q=(Math.max(0,cam)/2600)%CEU.length,i=q|0,k=Math.max(0,(q-i-.5)*2),a=CEU[i],b=CEU[(i+1)%CEU.length];return{t:mix(a[0],b[0],k),h:mix(a[1],b[1],k),n:a[2]+(b[2]-a[2])*k}}
function desenha(){
  const dpr=Math.min(devicePixelRatio||1,2),S=ceu(),j=G.j;c.setTransform(esc*dpr,0,0,esc*dpr,0,0);
  if(tremor>.3)c.translate(entre(-tremor,tremor),entre(-tremor,tremor));
  const g=c.createLinearGradient(0,0,0,BASE);g.addColorStop(0,S.t);g.addColorStop(1,S.h);c.fillStyle=g;c.fillRect(-10,-10,VW+20,BASE+20);
  const ast=((cam/2600)%6)/6;if(S.n>.3){c.fillStyle='#fff8d8';for(let i=0;i<30;i++){c.globalAlpha=(S.n-.3)*3*(.4+(i%5)/8);c.fillRect((i*137)%VW,(i*53)%190,2.6,2.6)}c.globalAlpha=1;A.bola(c,VW*.76,84,34,'#fff3c4',0);A.bola(c,VW*.76+13,76,29,S.t,0)}
  else A.bola(c,VW*.76,96+S.n*560,44,S.n>.08?'#ffe27a':'#fff2a0',0);
  c.fillStyle=S.n>.3?'#ffffff1a':'#ffffffc0';for(let i=0;i<4;i++){const x=((i*390-cam*.06)%(VW+400)+VW+400)%(VW+400)-200,y=50+(i%3)*42;c.beginPath();c.ellipse(x,y,56,15,0,0,7);c.ellipse(x-18,y-12,25,18,0,0,7);c.ellipse(x+18,y-8,21,14,0,0,7);c.fill()}
  const ib=G.bairro||0;A.morro(c,mix('#7fc4c0','#2f2f74',Math.min(1,S.n*1.7)),cam*.12,VW,BASE,300,ib);
  if(ib===3){c.fillStyle=mix('#2f9fd0','#26307e',Math.min(1,S.n*1.7));c.fillRect(-10,250,VW+20,BASE-250)}
  A.morro(c,mix('#4fa37f','#27265f',Math.min(1,S.n*1.7)),cam*.25,VW,BASE,ib===3?90:205,ib+2);
  // casinhas no morro
  for(let i=Math.floor(cam*.25/46)-1,n=0;n<VW/46+3;i++,n++){const x=i*46-cam*.25,y=BASE-(ib===3?90:205)*(.55+.3*Math.sin((i*46)*.004+ib+2)+.16*Math.sin(((i*46)*.004+ib+2)*2.7+1));if((i*7%5+5)%5<2)continue;const k=['#f28f6b','#f7d774','#7fd0c8','#f3b6c6'][((i%4)+4)%4];c.fillStyle=mix(k,'#3a3274',Math.min(.85,S.n*1.5));const q=y+22+((i*13%30)+30)%30;c.fillRect(x,q,34,30);c.fillStyle=S.n>.25?'#ffe27a':'#2a163355';c.fillRect(x+7,q+9,8,9);c.fillRect(x+20,q+9,8,9)}
  // calçada e rua
  c.fillStyle='#e7dcc9';c.fillRect(-10,BASE-2,VW+20,62);
  c.save();c.beginPath();c.rect(-10,BASE,VW+20,56);c.clip();c.fillStyle='#3f3850';const o0=-((cam%64)+64)%64;for(let x=o0-64;x<VW+64;x+=64){c.beginPath();c.moveTo(x,BASE+30);c.bezierCurveTo(x+16,BASE+2,x+16,BASE+2,x+32,BASE+26);c.bezierCurveTo(x+48,BASE+50,x+48,BASE+50,x+64,BASE+30);c.lineTo(x+64,BASE+41);c.bezierCurveTo(x+48,BASE+62,x+48,BASE+62,x+32,BASE+38);c.bezierCurveTo(x+16,BASE+14,x+16,BASE+14,x,BASE+41);c.globalAlpha=.32;c.fill()}c.globalAlpha=1;c.restore();
  c.fillStyle='#fff8ea';c.fillRect(-10,440,VW+20,9);c.fillStyle='#8f83a0';c.fillRect(-10,449,VW+20,8);c.fillStyle='#675c7a';c.fillRect(-10,457,VW+20,VH-457+10);c.fillStyle='#5a4f6d';c.fillRect(-10,588,VW+20,VH);
  c.fillStyle='#ffd95e';for(let x=-((cam%130)+130)%130-20;x<VW+20;x+=130){c.beginPath();c.roundRect(x,511,66,6,3);c.fill()}
  A.linha(c,[[-10,440],[VW+10,440]],INK,2.5);A.linha(c,[[-10,457],[VW+10,457]],INK,2.5);
  c.save();c.translate(-cam,0);
  const vis=G.lotes.filter(L=>L.x+L.w>cam-90&&L.x<cam+VW+90);
  // quem abre fica atrás do portão
  for(const L of vis){if(!L.cv)pinta(L);c.drawImage(L.cv,L.x-70,BASE-372,L.w+140,380);
    if(L.tipo==='casa'){c.save();c.translate(L.x,BASE);
      if(L.st==='olho'&&L.espia||L.m.tocaia&&L.st==='vindo'&&!L.vis){const by=L.oy;A.clip(c,c=>L.est==='velho'?c.rect(L.jan.x,L.jan.y,L.jan.w,L.jan.h):c.rect(L.ox-60,by-90,120,90),()=>{c.save();c.translate(L.ox,by+(L.est==='velho'?-2:-3)+Math.sin(T*3)*2);c.scale(1.1*(j.x<L.x+L.ox?-1:1),1.1);A.cabeca(c,L.m,20,'bravo',T);c.restore()})}
      if(L.ab>.04&&L.st!=='fora'&&L.st!=='fim'&&!(L.st==='volta'&&L.ab<.2))A.clip(c,c=>c.rect(L.gx-(L.ab>.7?80:36),-L.gh-10,L.ab>.7?160:72,L.gh+30),()=>morDesenho(L));
      A.portao(c,L,L.ab);c.restore()}}
  if(S.n>.02){c.fillStyle=`rgba(24,14,84,${S.n*.62})`;c.fillRect(cam-10,60,VW+20,VH)}
  for(const L of vis)if(L.tipo==='casa'){c.save();c.translate(L.x,BASE);
      const ac=L.st==='vindo'&&L.prog>.1||L.st==='olho';if(ac||S.n>.3&&L.num%3){c.fillStyle='#ffe27a';c.globalAlpha=ac?.92:.6;c.fillRect(L.jan.x+1,L.jan.y+1,L.jan.w-2,L.jan.h-2);c.globalAlpha=1;if(L.st==='vindo'&&L.prog<.5){A.clip(c,c=>c.rect(L.jan.x,L.jan.y,L.jan.w,L.jan.h),()=>{c.fillStyle='#4a2a4f';const x=L.jan.x+L.jan.w*L.prog*2;c.beginPath();c.arc(x,L.jan.y+26,14,0,7);c.rect(x-19,L.jan.y+38,38,60);c.fill()})}A.linha(c,[[L.jan.x+L.jan.w/2,L.jan.y],[L.jan.x+L.jan.w/2,L.jan.y+L.jan.h]],INK,3)}
      A.campainha(c,L.k,L.bx,-76,T,L.sino);
      if(L.k==='portao'&&L.sino>0)for(let i=0;i<3;i++)A.linha(c,[[L.gx-22+i*22,-108],[L.gx-28+i*28,-126]],'#fff',5);
      if(L.st==='fim'&&!L.vo){A.ret(c,L.gx-31,-88,62,30,'#fff',3,2.6);A.txt(c,'NÃO',L.gx,-79,11,'#e8362e');A.txt(c,'PERTURBE',L.gx,-66,7.5,'#e8362e')}
      if(L.st==='vindo'&&!L.vo){for(let i=0;i<4;i++)pezinho(L.gx-33+i*22,-L.gh-38,L.prog*4>i)}
      c.restore()}
  // tudo que tem profundidade
  const F=[];for(const o of G.itens)if(!o.foi||o.tipo==='poca'||o.acao)if(o.x>cam-140&&o.x<cam+VW+140){if(o.tipo==='manga')F.push([1e3,()=>{c.save();c.translate(o.x,BASE+40-o.alt+Math.sin(T*3+o.x)*3);A.coisa(c,'manga');c.restore()}]);else F.push([o.fundo?FAIXA[0]-22:yDe(o.l)+(o.tipo==='buraco'||o.tipo==='poca'?-40:0),()=>A.objeto(c,{...o,y:o.fundo?BASE+18:yDe(o.l)+(o.tipo==='carro'?6:3)},T)])}
  const sombra=(x,y,r)=>{c.fillStyle='#2a163340';c.beginPath();c.ellipse(x,y,r,r*.24,0,0,7);c.fill()};
  const kid=D.turma.find(k=>k.id===quem),yj=j.est==='esc'?(j.esc.fundo?BASE+34:yDe(j.esc.l)+22):yDe(j.ly);
  F.push([j.est==='esc'?yj+30:yj+1,()=>{if(j.inv>0&&(T*12|0)%2)return;sombra(j.x,yj,24);if(j.gas>0&&j.vx)for(let i=1;i<4;i++)A.linha(c,[[j.x-j.dir*(24+i*8),yj-20*i],[j.x-j.dir*(48+i*12),yj-20*i]],'#7fe3ff',4);
    const f=fuga(),est=j.est;let pose=est==='esc'?'agacha':est==='caido'?'tropeca':est==='toca'||est==='zoa'?'toca':est==='careta'?'careta':j.z>4?'pulo':j.vx?(f?'corre':'anda'):'parado';
    A.pessoa(c,j.x,yj-j.z+1,kid,{pose,t:j.vx?j.ch:T,dir:est==='zoa'?(j.obj.x>j.x?1:-1):j.dir,e:est==='careta'?'careta':est==='caido'||est==='bronca'?'susto':'feliz',k:1.04})}]);
  for(const p of G.perseg)F.push([yDe(p.ly),()=>{const y=yDe(p.ly);sombra(p.x,y,34);const m=p.m;A.pessoa(c,p.x,y,m,{pose:p.st==='corre'?(p.lento?'cansado':'corre'):p.st==='cansou'?'cansado':p.st==='perdeu'?'procura':p.st==='vai'?'anda':'parado',...(modo==='bronca'&&p===G.pegou?{pose:'bronca'}:{}),t:p.st==='corre'?p.t*.8:p.t,dir:p.dir,e:modo==='bronca'||p.st==='corre'?(p.grita||p.arma?'grita':'bravo'):p.st==='cansou'?'cansado':'neutro',arma:p.st!=='corre'?null:typeof p.arma==='string'?p.arma:m.megafone?'megafone':null});
    if(p.st==='corre'){const q=lim(p.fol/p.max,0,1);A.ret(c,p.x-31,y-162,62,11,INK,5,0);A.ret(c,p.x-29,y-160,58*q,7,q>.4?'#ff5a3c':'#ffd21f',3,0)}}]);
  for(const b of G.bichos)F.push([yDe(b.ly)+1,()=>{sombra(b.x,yDe(b.ly),40);b.k==='cao'?A.cao(c,b.x,yDe(b.ly),b.t,b.s):A.bike(c,b.x,yDe(b.ly),b.t,b.s,b.k)}]);
  F.sort((a,b)=>a[0]-b[0]).forEach(f=>f[1]());
  if(S.n>.3){for(const o of G.itens)if(o.tipo==='poste'){const g=c.createLinearGradient(0,BASE-248,0,BASE+60);g.addColorStop(0,'#ffe99a88');g.addColorStop(1,'#ffe99a00');c.fillStyle=g;c.beginPath();c.moveTo(o.x+42,BASE-246);c.lineTo(o.x+66,BASE-246);c.lineTo(o.x+140,BASE+60);c.lineTo(o.x-36,BASE+60);c.fill()}}
  for(const p of G.proj){
    if(p.meu){c.save();c.translate(p.x,p.y||p.y0);A.coisa(c,'bexiga',p.t*9);c.restore();continue}
    if(p.v){const y=yDe(p.l);if(p.t<0){alerta(Math.max(cam+34,Math.min(cam+VW-34,p.x)),y-30);continue}
      if(p.k==='grito'){c.save();c.translate(p.x,y-26+Math.sin(p.t*30)*2);c.rotate(-.05*p.dir);c.font='400 27px Chango,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=10;c.strokeText(p.s,0,0);c.fillStyle='#ff5a3c';c.fillText(p.s,0,0);for(let i=0;i<3;i++)A.linha(c,[[-p.dir*(95+i*12),-12+i*12],[-p.dir*(125+i*12),-12+i*12]],'#fff',4);c.restore()}
      else{sombra(p.x,y,24);c.save();c.translate(p.x,y-24);A.coisa(c,p.k,p.t*11*p.dir);c.restore()}continue}
    const y=yDe(p.l),q=lim((p.t+.25)/(p.d+.25),0,1);c.strokeStyle='#ff3b2f';c.lineWidth=4;c.setLineDash([10,7]);c.beginPath();c.ellipse(p.x1,y,44-q*12,13-q*3,0,0,7);c.stroke();c.setLineDash([]);sombra(p.x1,y,10+q*20);if(p.t>=0){c.save();c.translate(p.x,p.y||p.y0);A.coisa(c,p.k,p.t*12);c.restore()}}
  for(const b of G.bichos){const f=b.x>cam+VW+20?cam+VW-34:b.x<cam-20?cam+34:0;if(f)alerta(f,yDe(b.ly??b.l)-34)}
  for(const p of G.perseg)if(p.st==='corre'&&(p.x<cam-10||p.x>cam+VW+10)){const e=p.x<cam;c.save();c.translate(e?cam+38:cam+VW-38,yDe(p.ly)-64);A.bola(c,0,0,30,'#ff5a3c');c.scale(e?1:-1,1);A.cabeca(c,p.m,17,'bravo',T);c.restore()}
  // convite de ação
  if(modo==='jogo'){const a=perto();if(a){const y=a.y-(a.o.st==='vindo'?0:0)+Math.sin(T*5)*3;A.balao(c,a.rot,a.x,y-12,{px:18,cor:'#ffd21f',a:cam,b:cam+VW,max:260})}
    else if(j.est==='esc')A.balao(c,'Quietinho...',j.x,yj-76,{px:17,a:cam,b:cam+VW})}
  for(const L of vis)if(L.fala)A.balao(c,L.fala.s,L.x+(L.k==='interfone'&&L.st==='vindo'?L.bx:L.gx),BASE-(L.st==='vindo'?L.gh+48:L.gh+12),{a:cam,b:cam+VW});
  for(const p of G.perseg)if(p.fala)A.balao(c,p.fala.s,p.x,yDe(p.ly)-168,{a:cam,b:cam+VW});
  for(const o of G.itens)if(o.fala&&o.x>cam-140&&o.x<cam+VW+140)A.balao(c,o.fala.s,o.x-34,BASE-112,{a:cam,b:cam+VW});
  if(j.est==='trote')A.balao(c,j.fala,j.x,280,{a:cam,b:cam+VW,max:230});
  for(const f of G.fx){const q=f.t/f.d;if(f.k==='po'){c.globalAlpha=1-q;A.bola(c,f.x,f.y,f.r*(1-q*.4),f.cor,0);c.globalAlpha=1}else{c.save();c.translate(lim(f.x,cam+90,cam+VW-90),Math.max(118,f.y)-q*46);const s=q<.12?.6+q*4:1;c.scale(s,s);c.globalAlpha=q>.7?(1-q)/.3:1;c.font=`400 ${f.px}px Chango,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=7;c.strokeText(f.s,0,0);c.fillStyle=f.cor;c.fillText(f.s,0,0);c.restore()}}
  c.restore();
}
function morDesenho(L){const m=L.m,e=L.st==='alerta'?'bravo':L.vo?'feliz':'neutro';A.pessoa(c,L.gx,2,m,{pose:L.st==='procura'?'procura':'parado',t:T,dir:L.st==='procura'?(Math.sin(T*2.2)>0?1:-1):G.j.x<L.x+L.gx?-1:1,e});if(L.st==='alerta')alerta(L.gx,-L.gh-16)}
function alerta(x,y){const s=1+Math.sin(T*18)*.1;c.save();c.translate(x,y);c.scale(s,s);A.bola(c,0,0,17,'#ffd21f');A.txt(c,'!',0,1,21,'#c81f1f');c.restore()}
function pezinho(x,y,on){c.fillStyle=on?'#ff5a3c':'#ffffffd0';c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();c.ellipse(x,y+4,6,9,0,0,7);c.fill();c.stroke();for(let i=0;i<3;i++){c.beginPath();c.arc(x-5+i*5,y-8-(i===1?1:0),2.6,0,7);c.fill();c.stroke()}}

// ---------- telas ----------
const PAINEIS=['p-titulo','p-pausa','p-fim','p-cad','p-como'];
function mostra(id){PAINEIS.forEach(p=>$(p).hidden=p!==id);document.body.dataset.modo=id?'menu':'jogo';if(id)for(const e of [$(id),$(id).querySelector('.caixa')])e?.scrollTo(0,0)}
function guardaRec(){if(G&&modo!=='titulo'&&G.pts>recorde){recorde=G.pts;grava('recorde',recorde);return true}return false}
function titulo(){guardaRec();Som.volta();modo='titulo';novoJogo();$('t-rec').textContent=recorde?'Recorde: '+recorde.toLocaleString('pt-BR'):'';fechaResp();mostra('p-titulo');hud();Som.musica('passeio')}
let recIni=0;
function comeca(){Som.liga();recIni=recorde;modo='jogo';novoJogo();G.bairro=0;soltaTudo();mostra(null);hud();document.activeElement?.blur?.();if(dicasVistas.andar===1&&ler('partidas',0)<1)delete dicasVistas.andar}
let antes='jogo';
function pausa(){if(modo==='jogo'||modo==='bronca'){antes=modo;guardaRec();modo='pausa';soltaTudo();Som.pausa();mostra('p-pausa')}else if(modo==='pausa'){modo=antes;Som.volta();mostra(null);document.activeElement?.blur?.()}}
function fim(){const novo=G.pts>=recorde&&G.pts>recIni;guardaRec();modo='fim';fechaResp();Som.toca('fim');Som.musica('passeio');grava('partidas',ler('partidas',0)+1);
  $('f-novo').textContent=novo?'Novo recorde!':'Recorde: '+recorde.toLocaleString('pt-BR');$('f-pts').textContent=G.pts.toLocaleString('pt-BR');
  $('f-lista').innerHTML=[['Toques e batidas',G.toques],['Casas visitadas',G.casas],['Fugas',G.fugas],['Caretas',G.caretas],['Desafios',G.desN]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const k=$('f-mae').getContext('2d');k.setTransform(2,0,0,2,0,0);k.clearRect(0,0,220,170);A.pessoa(k,66,162,{pele:'#a8683f',cabelo:'rabo',cor:'#22130f',camisa:'#ff7a1f',estampa:'#ffe27a',saia:'#23a6a0',pe:'#5a3bbd',L:42,T:44,W:36},{pose:'bronca',e:'bravo',t:.1});A.pessoa(k,158,162,D.turma.find(q=>q.id===quem),{dir:-1,e:'susto',t:0});
  mostra('p-fim')}
function caderneta(){const n=D.moradores.filter(m=>vistos[m.id]).length;$('cad-n').textContent=`${n} de ${D.moradores.length} moradores conhecidos`;
  $('cad').innerHTML=D.moradores.map(m=>`<li><canvas width="128" height="128"></canvas><div><b>${vistos[m.id]?m.nome:'Quem será?'}</b><span>${vistos[m.id]?m.sobre:'Toque mais campainhas para descobrir.'}</span></div></li>`).join('');
  D.moradores.forEach((m,i)=>{const cv=$('cad').querySelectorAll('canvas')[i],k=cv.getContext('2d');k.scale(2,2);k.translate(33,40);A.cabeca(k,m,21,m.vo?'feliz':'bravo',0);if(!vistos[m.id]){k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-in';k.fillStyle=INK;k.fillRect(0,0,128,128)}});volta=modo;mostra('p-cad')}
let volta='titulo';
function voltar(){mostra(volta==='titulo'?'p-titulo':volta==='fim'?'p-fim':'p-pausa')}
$('turma').innerHTML=D.turma.map(k=>`<button id="k-${k.id}" data-k="${k.id}" aria-pressed="${k.id===quem}"><canvas width="140" height="190"></canvas>${k.nome}</button>`).join('');
D.turma.forEach(k=>{const g=$('k-'+k.id).querySelector('canvas').getContext('2d');g.scale(1.8,1.8);A.pessoa(g,37,101,k,{t:0})});
$('turma').onclick=e=>{const b=e.target.closest('button');if(!b)return;quem=b.dataset.k;grava('quem',quem);$('turma').querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b))};
$('resp').innerHTML=D.respostas.map((r,i)=>`<button id="r${i}"><kbd>${i+1}</kbd><span>${r.texto}</span><b>+${r.pts}</b></button>`).join('');
// botões que também precisam responder ao segundo dedo
const botao=(id,fn)=>{let u=0;$(id).addEventListener('pointerup',e=>{if(e.pointerType==='touch'){u=performance.now();fn()}});$(id).addEventListener('click',()=>{if(performance.now()-u>500)fn()})};
D.respostas.forEach((r,i)=>botao('r'+i,()=>responde(i)));
$('b-joga').onclick=$('b-denovo').onclick=comeca;botao('b-pausa',pausa);$('b-segue').onclick=pausa;$('b-sair').onclick=$('b-menu').onclick=titulo;
$('b-cad').onclick=$('b-cad2').onclick=caderneta;$('b-cadv').onclick=$('b-comov').onclick=voltar;$('b-como').onclick=$('b-como2').onclick=()=>{volta=modo;mostra('p-como')};
const pintaSom=()=>{$('b-som').classList.toggle('mudo',mudo);$('b-som').setAttribute('aria-pressed',mudo);$('b-som').setAttribute('aria-label',mudo?'Ligar o som':'Desligar o som')};
const trocaSom=()=>{mudo=!mudo;grava('mudo',mudo);Som.liga();Som.mudo(mudo);pintaSom();if(modo==='pausa')Som.pausa();$('b-som').blur()};botao('b-som',trocaSom);Som.mudo(mudo);pintaSom();

// ---------- controles ----------
const MAPA={ArrowLeft:'esq',KeyA:'esq',ArrowRight:'dir',KeyD:'dir'};
function soltaTudo(){tecla.esq=tecla.dir=0}
addEventListener('keydown',e=>{const k=e.code;if(modo==='jogo'&&(k.startsWith('Arrow')||k==='Space'))e.preventDefault();
  if(k==='Escape'||k==='KeyP'){if(e.repeat)return;if(!$('p-cad').hidden||!$('p-como').hidden)voltar();else pausa();return}if(k==='KeyM'&&!e.repeat){trocaSom();return}
  if(modo!=='jogo')return;if(MAPA[k]){if(e.repeat&&G.j.est==='esc')return;tecla[MAPA[k]]=1;return}if(e.repeat)return;toqueTela=false;
  if(k==='ArrowUp'||k==='KeyW')faixa(-1);else if(k==='ArrowDown'||k==='KeyS')faixa(1);else if(k==='Space')pular();
  else if(k==='KeyE'||k==='Enter'){if(document.activeElement?.closest?.('#resp'))return;e.preventDefault();agir()}
  else if(k==='KeyC')careta();else if(k==='KeyX')bexiga();else if(/^(Digit|Numpad)[123]$/.test(k))responde(+k.slice(-1)-1)});
addEventListener('keyup',e=>{if(MAPA[e.code])tecla[MAPA[e.code]]=0});addEventListener('blur',soltaTudo);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(modo==='jogo'||modo==='bronca')pausa();else Som.pausa()}else if(modo!=='pausa')Som.volta()});
const segura=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();toqueTela=true;b.setPointerCapture?.(e.pointerId);tecla[k]=1});for(const v of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>tecla[k]=0)};
segura('t-esq','esq');segura('t-dir','dir');
for(const [id,fn] of [['t-cima',()=>faixa(-1)],['t-baixo',()=>faixa(1)],['b-agir',agir],['b-pular',pular],['b-careta',careta],['b-bex',bexiga],['k-careta',careta],['k-bex',bexiga]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();fn()});b.addEventListener('click',e=>{if(e.detail===0)fn()})}
// clicar na rua: vai até lá; na campainha: vai e toca; durante a fuga: corre e troca de faixa
let dedo=null,tipoDedo='';
const mundo=e=>{const r=tela.getBoundingClientRect();return{x:(e.clientX-r.left)/esc+cam,y:(e.clientY-r.top)/esc}};
function mira(p,novo){const j=G.j;if(!novo&&j.est==='esc')return;const l=p.y<452?0:p.y<514?1:2;
  if(novo&&j.est==='esc'){const o=j.esc;if(Math.abs(p.x-j.x)<90&&p.y>250)return;sair();if(o.bloco&&p.y<452)j.l=0}
  if(novo){let a=null;for(const L of G.lotes)if(L.tipo==='casa'&&L.st!=='fim'){const x=L.x+(L.k==='portao'?L.gx:L.bx);if(Math.abs(p.x-x)<44&&p.y>230&&p.y<430)a={x,l:0,o:L}}else if(L.gela&&Math.abs(p.x-L.x-L.w+66)<44&&p.y<430)a={x:L.x+L.w-66,l:0,o:L};
    for(const o of G.itens)if(!a&&(o.esc||o.acao&&!o.foi&&!o.feito)&&Math.abs(p.x-o.x)<(o.bloco?90:44)&&p.y>yDe(o.l)-120&&p.y<yDe(o.l)+16)a={x:Math.abs(o.x-j.x)<(o.bloco?100:40)?j.x:o.x,l:o.l===2?1:0,o};
    if(a){if(!fuga()||Math.abs(a.x-j.x)<48){j.l=a.l;j.alvo={x:a.x,agir:1,o:a.o};return}}}
  if(fuga()){if(l!==j.l&&j.est!=='caido'){j.l=l;Som.toca('faixa')}j.alvo={x:p.x,dir:p.x<j.x-40?-1:1,sempre:1}}
  else{j.l=l;j.alvo={x:p.x}}}
tela.addEventListener('pointerdown',e=>{tipoDedo=e.pointerType;if(modo!=='jogo'||e.button)return;e.preventDefault();dedo={id:e.pointerId,y:e.clientY,x:e.clientX,t:performance.now(),l:G.j.l,alvo:G.j.alvo};mira(mundo(e),1)});
tela.addEventListener('pointermove',e=>{if(!dedo||dedo.id!==e.pointerId||modo!=='jogo')return;if(!dedo.pulou&&dedo.y-e.clientY>36&&Math.abs(e.clientX-dedo.x)<60){dedo.pulou=1;if(!G.j.alvo?.agir){G.j.l=dedo.l;G.j.alvo=dedo.alvo}pular()}else if(!dedo.pulou&&performance.now()-dedo.t>200&&!G.j.alvo?.agir)mira(mundo(e),0)});
for(const v of ['pointerup','pointercancel'])addEventListener(v,()=>dedo=null);
tela.addEventListener('contextmenu',e=>{e.preventDefault();if(modo==='jogo'&&tipoDedo!=='touch')pular()});

// ---------- laço ----------
function ajusta(){const r=$('palco').getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(!r.width)return;tela.width=r.width*dpr;tela.height=r.height*dpr;esc=r.height/VH;VW=r.width/esc;if(VW<430){esc=r.width/430;VW=430}G?.lotes.forEach(L=>L.cv=null)}
new ResizeObserver(ajusta).observe($('palco'));
let ant=0,rotAnt='';
function passo(dt){T+=dt;tremor*=.86;
  if(modo==='jogo')atualiza(dt);
  else if(modo==='titulo'){const j=G.j;j.x+=62*dt;j.vx=62;j.ch+=dt*.8;j.yt=yDe(0);while(G.ate<cam+VW+1300)gera();G.lotes=G.lotes.filter(L=>L.x+L.w>cam-300);G.itens=G.itens.filter(o=>o.x>cam-300);const p=G.lotes.find(L=>j.x<L.x+L.w);if(p)G.bairro=p.ib}
  else if(modo==='bronca'){if((G.te-=dt)<=0)fimBronca()}
  if(modo!=='pausa'){for(const f of G.fx){f.t+=dt;if(f.k==='po'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=420*dt}}G.fx=G.fx.filter(f=>f.t<f.d);
    const j=G.j,alvo=j.x-VW*(fuga()?(j.vx<0?.6:.42):.42);cam+=(alvo-cam)*Math.min(1,dt*(fuga()?5:4))}}
function laco(t){const dt=Math.min(.04,(t-ant)/1000||0);ant=t;passo(dt);desenha();
  if(modo==='jogo'){const j=G.j,a=perto(),r=j.est==='esc'?'Sair':a?a.rot.replace(/ \+\d+$/,''):'Tocar';if(r!==rotAnt){rotAnt=r;$('b-agir-t').textContent=r}$('b-agir').classList.toggle('on',!!a||j.est==='esc')}
  requestAnimationFrame(laco)}
if(location.hostname==='localhost')window.__t={get G(){return G},get modo(){return modo},passo,desenha,agir,pular,faixa,careta,bexiga,responde,tecla,perto,fuga,comeca,fim,yDe,VW:()=>VW,set cam(v){cam=v}};
titulo();ajusta();(document.fonts?Promise.all([document.fonts.load('20px Chango'),document.fonts.load('800 20px "Baloo 2"')]):Promise.resolve()).catch(()=>{}).then(()=>{G.lotes.forEach(L=>L.cv=null);requestAnimationFrame(laco)});
}
