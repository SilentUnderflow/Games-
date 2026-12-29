// Monta a ladeira: traçado, chão, casas, enfeites da rua e obstáculos.
window.Pista = (() => {
  const {M,V,Malha,tom,sorteio}=N, PI=Math.PI, PASSO=2, CH=40, INK=N.INK;
  const TEMAS={
    vila:{asf:'#777290',cal:'#d9cfc0',guia:'#f3ead8',solo:'#7fb04a',enc:[-.12,-.12],luz:{dir:[-.55,.95,.35],sol:[1.05,1.01,.95],amb:[.6,.58,.78],nev:'#c4e8ee',ceu:'#3fa9ec',fog:[110,270],astro:[-.35,.55,-1],raio:.05},morros:['#7fb9a0','#5e9f8a'],
      casas:['#ef5d4c','#2aa79b','#ffd35c','#4c86d9','#f28fb1','#9bcf6a','#ffa65c'],arv:'ipe'},
    centro:{asf:'#b3a698',cal:'#d2c4b2',guia:'#8f8478',solo:'#9aa86a',enc:[-.1,-.1],luz:{dir:[.6,.8,.3],sol:[1.08,1,.88],amb:[.6,.55,.74],nev:'#fbe0b8',ceu:'#5fb0dc',fog:[100,250],astro:[.4,.5,-1],raio:.055},morros:['#c3b88a','#9aa680'],
      casas:['#fff4e2','#f2c14e','#e0776b','#7fb7d6','#a8cfa0','#fff4e2','#e9a6c4'],arv:'mangueira'},
    morro:{asf:'#c1b8aa',cal:'#cfc5b5',guia:'#e8dfd0',solo:'#8f9f5a',enc:[-.75,.55],luz:{dir:[-.7,.75,.1],sol:[1.1,.98,.84],amb:[.6,.52,.74],nev:'#ffd6b0',ceu:'#4f9fe0',fog:[110,280],astro:[-.5,.4,-1],raio:.06},morros:['#6fa08a','#4f8478'],
      casas:['#c8694a','#c8694a','#e88a5a','#36b5c9','#ffd35c','#8fce62','#ff7e9b','#7d6fd6'],arv:'mangueira'},
    praia:{asf:'#6d6a86',cal:'#e6dcc8',guia:'#fff4de',solo:'#4f9a52',enc:[-.6,.35],luz:{dir:[-.6,.62,-.35],sol:[1.12,.95,.78],amb:[.62,.52,.76],nev:'#ffd3a1',ceu:'#5b8fe0',fog:[120,320],astro:[-.12,.22,-1],raio:.09,disco:'#fff0b0'},morros:['#5b8f86','#3f7470'],mar:'#2f9bb8',
      casas:['#36b5c9','#ffb84d','#ff7e6b','#fff1c9','#9bd770'],arv:'coqueiro'},
    junina:{asf:'#8b7fa6',cal:'#a693b0',guia:'#c9b4c4',solo:'#4a5a6a',enc:[-.12,-.12],luz:{dir:[.4,.9,.4],sol:[.98,.86,.86],amb:[.44,.38,.7],nev:'#3b2a72',ceu:'#150f3c',fog:[80,230],astro:[.42,.42,-1],raio:.05,disco:'#fff3cf'},morros:['#33286a','#2a2058'],noite:1,
      casas:['#d9564c','#3a8f9b','#e8b04c','#4c6fc9','#c96f9b'],arv:'mangueira'}
  };
  const BAND=['#e23427','#ffc71f','#0f9d58','#1f55d6','#ff5fa2','#fff8ea'];

  // ---------- peças da rua ----------
  const arvore={
    ipe(b,r,e=1){const h=2.6*e;b.cil(0,-1,0,.2,h+1.2,'#8a5a3a',{r2:.12,n:7});const k=r()<.6?'#ffc21f':'#f07fb0';for(const [x,y,z,q] of [[0,h+1.1,0,1.35],[-1,h+.5,.2,.95],[1,h+.6,-.2,1],[.1,h+.4,.9,.85]])b.bola(x*e,y*e,z*e,q*e,k,{n:9,k:6,s:[1,.85,1]});for(let i=0;i<7;i++)b.cil((r()-.5)*3,.17,(r()-.5)*2.4,.09,.02,k,{n:5,ink:0})},
    mangueira(b,r,e=1){const h=2.3*e;b.cil(0,-1,0,.26,h+1.2,'#6b4530',{r2:.17,n:7});for(const [x,y,z,q] of [[0,h+1.2,0,1.5],[-1,h+.6,.3,1.1],[1.05,h+.7,0,1.1]])b.bola(x*e,y*e,z*e,q*e,x?'#3f9a4a':'#4fae54',{n:9,k:6,s:[1,.85,1]});for(let i=0;i<5;i++)b.bola((r()-.5)*2.6*e,h+.1+r()*.8,1.05*e,.13,'#ff9a2a',{n:6,k:4,ink:.03})},
    coqueiro(b,r,e=1){let a=[0,-1,0],dx=(r()-.5)*.35;for(let i=0;i<5;i++){const c=[a[0]+dx*(i+1)*.35,a[1]+1.25*e,a[2]];b.tubo(a,c,.17-i*.015,i%2?'#a5784e':'#94683f',{n:6});a=c}for(let i=0;i<8;i++){const an=i/8*2*PI+r()*.3,k=i%2?'#3aa35a':'#2c8a4e';b.com(M.cadeia(M.mov(...a),M.ry(an)),b=>{const P=[[0,.05,0],[.9,.35,0],[1.7,.1,0],[2.2,-.65,0]];for(let j=0;j<3;j++){const w=[.16,.34,.26,.02],p=P[j],q=P[j+1];for(const n of [1,-1])b.face([[p[0],p[1],-w[j]],[q[0],q[1],-w[j+1]],[q[0],q[1],w[j+1]],[p[0],p[1],w[j]]],[0,n,0],k)}})}for(let i=0;i<3;i++)b.bola(a[0]+Math.cos(i*2.1)*.22,a[1]-.1,a[2]+Math.sin(i*2.1)*.22,.17,'#7a9a3a',{n:7,k:5})},
    moita(b,r,e=1){for(let i=0;i<3;i++)b.bola((i-1)*.75*e,.25,(r()-.5)*.5,(.55+r()*.3)*e,i%2?'#3f9a4a':'#57b054',{n:8,k:5})}
  };
  function janela(b,x,y,z,w,h,k,o={}){b.caixa(x,y,z,w+.2,h+.2,.12,k);b.caixa(x,y+.1,z+.05,w,h,.06,o.noite?'#ffe08a':'#5b7fa8',{ink:0,luz:o.noite});b.caixa(x,y+.1,z+.09,.06,h,.03,k,{ink:0});if(o.grade)for(let i=-1;i<2;i++)b.caixa(x,y+.1+(i+1.5)*h/3.3,z+.12,w,.04,.03,k,{ink:0})}
  function porta(b,x,y,z,k,w=1,h=2.05){b.caixa(x,y-1,z,w+.18,h+1.1,.12,'#fff4e2');b.caixa(x,y-1,z+.05,w,h+1,.08,k,{ink:0});b.bola(x+w*.34,y+1,z+.12,.05,'#ffc71f',{n:6,k:4,ink:0})}
  const telhado=(b,y,z,w,d,h,k='#d9653b')=>b.prisma(0,y,z,[[-d/2-.35,0],[d/2+.35,0],[d/2+.35,.14],[0,h],[-d/2-.35,.14]],w+.5,k,{r:[0,PI/2,0],ink:.06});
  const caixaDagua=(b,x,y,z)=>{b.torno(x,y,z,[[.5,0],[.62,.75],[.66,.75],[.66,.85],[0,1]],12,'#2f7fd6',{duro:1})};
  const antena=(b,x,y,z)=>{b.tubo([x,y,z],[x,y+1,z],.03,'#8d93a3',{ink:.02});for(let i=0;i<3;i++)b.caixa(x,y+.6+i*.16,z,.7-i*.14,.035,.035,'#8d93a3',{ink:.015})};
  const varal=(b,r,x0,x1,y,z)=>{for(const x of [x0,x1])b.caixa(x,0,z,.08,y,.08,'#8a5a3a');b.tubo([x0,y-.05,z],[x1,y-.05,z],.015,'#fff8ea',{ink:0});for(let x=x0+.45;x<x1-.3;x+=.75){const k=BAND[r()*6|0];b.caixa(x,y-.75,z,.5,.68,.03,k,{ink:.03})}};
  const LOJAS=['padaria','bar','borracha','salao','acai','mercado'];
  const casa={
    vila(b,r,w,T){const k=T.casas[r()*T.casas.length|0],h=2.9+r()*.3,z=-5.2,d=5,k2=BAND[r()*6|0],alto=r()<.28,loja=r()<.3;
      if(loja){b.caixa(0,-3,-3,w-.4,6.4,5.6,k);b.caixa(0,3.4,-3,w-.2,.35,5.8,tom(k,.35));b.fig([0,2.95,-.12],[Math.min(5.2,w-1.4),0,0],[0,.95,0],O.R[LOJAS[r()*6|0]],'#ffffff',T.noite);b.caixa(-1.3,0,-.17,2.5,2.1,.1,'#4a3f63');b.caixa(-1.3,0,-.1,2.3,.95,.3,'#fff4e2');for(let i=0;i<5;i++)b.prisma(-2.3+i*.5,2.32,.3,[[0,0],[1,-.32],[1,-.25],[0,.08]],.5,i%2?'#fff8ea':k2,{r:[0,-PI/2,0],ink:.02});porta(b,2,0,-.2,k2);if(r()<.6)caixaDagua(b,w*.2,3.75,-3);return}
      b.caixa(0,-3,z,w-1.2,h+3,d,k);janela(b,-1.5,.95,z+d/2,1.3,1.15,'#fff8ea',{noite:T.noite,grade:1});janela(b,2.2,.95,z+d/2,1,1.15,'#fff8ea',{noite:T.noite});porta(b,.6,0,z+d/2,k2);b.caixa(0,-1,z+d/2,w-1.18,1.45,.05,tom(k,-.25),{ink:0});
      if(alto){b.caixa(0,h,z-.2,w-1.6,2.5,d-.6,tom(k,.3));janela(b,-1.2,h+.7,z+d/2-.5,1.2,1.1,k2,{noite:T.noite});janela(b,1.5,h+.7,z+d/2-.5,1.2,1.1,k2,{noite:T.noite});b.caixa(0,h+2.5,z-.2,w-1.2,.2,d-.2,'#fff4e2');caixaDagua(b,-w*.2,h+2.7,z)}else{telhado(b,h,z,w-1.2,d,1.6);if(r()<.5)antena(b,w*.22,h+1.2,z)}
      const km=r()<.5?tom(k,.45):'#fff4e2',g=.6,mh=1+r()*.35;for(const s of [-1,1]){const a=(w/2-.75)/1;b.caixa(g+s*(.75+(s>0?(w/2-.75-g)/2:(w/2-.75+g)/2)),-2,-.12,s>0?w/2-.75-g:w/2-.75+g,mh+2,.24,km);b.caixa(g+s*.75,-2,-.12,.34,mh+2.35,.36,tom(km,-.15))}
      for(let i=0;i<5;i++)b.caixa(g-.44+i*.22,.05,-.12,.06,1.05,.05,k2,{ink:.02});b.caixa(g,.85,-.12,1.1,.07,.06,k2,{ink:.02});if(r()<.35)b.fig([-w*.24,mh*.55,.02],[1.25,0,0],[0,.72,0],O.R[r()<.6?'gelinho':'conserta']);else if(r()<.4)varal(b,r,-w/2+.8,-.6,1.9,-1.4);if(r()<.4)for(let i=0;i<4;i++)b.bola(-w/2+.9+i*.55,mh+.15,-.12,.3,i%2?'#e84f8a':'#3f9a4a',{n:6,k:4})},
    centro(b,r,w,T){const k=T.casas[r()*T.casas.length|0],k2=['#1f55d6','#0f7a4e','#a3262a','#7a4a2b','#e0a020'][r()*5|0],an=r()<.6?2:1,h=an*3.1+.3,W=w-.12;b.caixa(0,-3,-3,W,h+3,6,k);b.caixa(0,-1,.02,W,1.5,.08,tom(k2,.1),{ink:0});for(const s of [-1,1])b.caixa(s*(W/2-.16),-1,.02,.3,h+1,.12,'#fff8ea',{ink:.03});b.caixa(0,h,-.05,W,.3,.7,'#fff8ea');telhado(b,h+.2,-3,W-.4,6,1.5,'#c95a34');
      const n=3;for(let i=0;i<n;i++){const x=(i-1)*W*.29;if(i===1||(i===2&&r()<.4)){porta(b,x,0,.03,k2,1.05,2.2);b.cil(x,2.2,.03,.55,.12,'#fff8ea',{r:[PI/2,0,0],n:12})}else{janela(b,x,.85,.03,.95,1.3,k2,{noite:T.noite})}if(an>1){janela(b,x,3.7,.03,.95,1.5,k2,{noite:T.noite});b.caixa(x,3.45,.3,1.35,.1,.55,'#fff8ea');for(let j=0;j<5;j++)b.caixa(x-.56+j*.28,3.55,.54,.05,.5,.05,INK,{ink:0});b.caixa(x,4.03,.54,1.3,.06,.07,INK,{ink:0})}}
      b.caixa(W*.42,2.4,.3,.07,.07,.6,INK,{ink:0});b.caixa(W*.42,2.05,.55,.17,.3,.17,'#ffe08a',{luz:1,ink:.03})},
    morro(b,r,w,T){let y=0,W=w-.3,d=6;const an=1+(r()*2.6|0);for(let i=0;i<=an;i++){const k=T.casas[r()*T.casas.length|0],h=2.65,dx=(r()-.5)*.8,z=-3-i*.35;b.caixa(dx,i?y:-4,z,W,i?h:h+4,d,k);if(k==='#c8694a')for(let j=1;j<6;j++)b.caixa(dx,y+j*.44,z+d/2+.005,W-.02,.035,.02,'#a34e34',{ink:0});b.caixa(dx,y+h,z,W+.35,.2,d+.35,'#cfc5b5');const k2=BAND[r()*6|0];if(!i){porta(b,dx+1.4,0,z+d/2,k2);janela(b,dx-1.3,.95,z+d/2,1.4,1.1,k2,{grade:1})}else{janela(b,dx-1.4,y+.8,z+d/2,1.1,1.1,k2);janela(b,dx+1.2,y+.8,z+d/2,1.1,1.1,k2);if(r()<.45)b.caixa(dx+1.2,y+.35,z+d/2+.12,.7,.42,.4,'#e3e9f2')}W*=.88+r()*.08;y+=h+.2}
      caixaDagua(b,-W*.25,y,-3.6);if(r()<.6)antena(b,W*.3,y,-3);else varal(b,(()=>{const q=r;return q})(),W*0+.2,W*.45,1.9,-2),0;if(r()<.4){for(let i=0;i<5;i++)b.caixa(w/2-.5,-1+i*.24,-.2-i*.3,1,1,.34,'#d8cfc0')}},
    junina(b,r,w,T){if(r()<.55){const n=['pastel','milho','pescaria','correio','coco'][r()*5|0],k=BAND[r()*5|0];b.caixa(0,-1,-1.6,4.2,2,2.4,'#c98a4a');for(const x of [-2,2])for(const z of [-.5,-2.7])b.caixa(x,-1,z,.14,3.8,.14,'#8a5a3a');for(let i=0;i<7;i++)b.prisma(-2.1+i*.7,2.7,-1.6,[[-1.7,0],[1.7,0],[0,1]],.7,i%2?'#fff8ea':k,{r:[0,PI/2,0],ink:.03});b.fig([0,2.35,-.36],[3.4,0,0],[0,.8,0],O.R[n],'#ffffff',1);b.fig([0,2.35,-.42],[-3.4,0,0],[0,.8,0],O.R[n]);for(let i=0;i<4;i++)b.bola(-1.4+i*.9,1.16,-1,.17,['#ffc71f','#ff7a1a','#fff8ea'][i%3],{n:7,k:5});for(const x of [-1.6,1.6])b.bola(x,1.9,-.5,.14,'#ffe08a',{luz:1,n:7,k:5});pessoinha(b,r,.4,.0,-2.2,.9)}else casa.vila(b,r,w,T)}
  };
  casa.praia=casa.vila;
  function pessoinha(b,r,x,y,z,e=1,braco){const pele=['#7d4a2c','#b9774a','#d99a6c','#f0bd94'][r()*4|0],k=BAND[r()*6|0],c=BAND[r()*5|0];b.com(M.cadeia(M.mov(x,y,z),M.esc(e)),b=>{for(const s of [-1,1])b.cil(s*.1,0,0,.07,.45,c,{n:6});b.cil(0,.42,0,.2,.55,k,{r2:.15,n:8});b.bola(0,1.2,0,.24,pele,{n:9,k:6});b.bola(0,1.26,-.05,.245,r()<.5?'#2a1a18':'#6b3a20',{n:8,k:5,ink:.03});for(const s of [-1,1]){b.bola(s*.08,1.2,.21,.035,INK,{n:5,k:3,ink:0});const sobe=braco||r()<.5;b.tubo([s*.17,.9,0],sobe?[s*.38,1.4,.05]:[s*.32,.55,.08],.055,pele,{n:5})}})}
  function carro(b,r){const k=['#ffc71f','#4cb4f0','#e23427','#fff4e2','#0f9d58','#8d93a3'][r()*6|0],kombi=r()<.4,roda=(x,z)=>{b.cil(x-.11,.32,z,.32,.22,'#2c2740',{r:[0,0,-PI/2],n:12});b.cil(x+Math.sign(x)*.11-.02,.32,z,.16,.04,'#d3dbe8',{r:[0,0,-PI/2],n:10,ink:0})};
    for(const x of [-.72,.72])for(const z of [-1.15,1.15])roda(x,z);
    if(kombi){b.caixa(0,.35,0,1.72,.85,4,k);b.caixa(0,1.15,0,1.66,.85,3.9,'#fff8ea');b.caixa(0,1.98,0,1.5,.12,3.6,'#fff8ea');for(const s of [-1,1]){for(let i=0;i<4;i++)b.caixa(s*.83,1.3,-1.35+i*.9,.03,.5,.7,'#5b7fa8',{ink:0});for(const z of [-2,2])b.cil(s*.55,.72,z-.02*Math.sign(z),.15,.05,z<0?'#fff3b8':'#e23427',{r:[z<0?-PI/2:PI/2,0,0],n:10})}for(const s of [-1,1])b.caixa(0,1.3,s*1.95,1.4,.5,.03,'#5b7fa8',{ink:0});for(const s of [-1,1])b.caixa(0,.32,s*2.05,1.7,.16,.12,'#d3dbe8')}
    else{b.bola(0,.62,-.1,1,k,{n:14,k:8,s:[.82,.55,1.95]});b.bola(0,1.02,.12,.86,k,{n:14,k:8,s:[.82,.72,1.15]});b.bola(0,1.07,.12,.84,'#5b7fa8',{n:14,k:8,s:[.86,.58,1.16],ink:0});b.bola(0,1.36,.12,.62,k,{n:14,k:6,s:[1,.5,1.25],ink:0});for(const s of [-1,1]){for(const z of [-1.15,1.15])b.bola(s*.7,.42,z,.45,tom(k,-.08),{n:10,k:6,s:[.45,1,1.1]});b.bola(s*.55,.68,-1.72,.14,'#fff3b8',{n:8,k:5});b.bola(s*.6,.62,1.75,.1,'#e23427',{n:7,k:5})}for(const z of [-2,2])b.caixa(0,.33,z,1.4,.13,.1,'#d3dbe8')}}
  const coisa={
    buraco(b,o){const n=11,rn=sorteio(o.s*7|0),bo=(e,h,k)=>{const p=[];for(let i=0;i<n;i++){const a=-i/n*2*PI,q=(1+(rn()-.5)*.22)*e;p.push([Math.cos(a)*o.w*q,h,Math.sin(a)*o.l*q])}b.face(p,[0,1,0],k,null,false,0)};bo(1.22,.03,'#d8cdbf');bo(1.1,.036,INK);bo(.92,.042,'#4a3436');bo(.62,.048,'#33222c')},
    lombada(b,o){const n=Math.round(o.w*2/.9);for(let i=0;i<n;i++)b.prisma(-o.w+(i+.5)*o.w*2/n,.0,0,[[-.75,0],[.75,0],[.4,.2],[0,.26],[-.4,.2]],o.w*2/n,i%2?'#ffc71f':'#2c2740',{r:[0,PI/2,0],ink:.02})},
    rampa(b,o){b.prisma(0,0,0,[[-1.5,.72],[-1.5,0],[1.6,0]],o.w*2,'#d9a066',{r:[0,-PI/2,0]});b.com(M.cadeia(M.mov(0,.38,.05),M.rx(.2281)),b=>{b.fig([0,.02,0],[1.6,0,0],[0,0,-2.6],O.R.seta,'#e23427')})},
    carro(b,o,r){b.com(M.ry((o.x<0?PI:0)+(r()-.5)*.1),b=>carro(b,r))},
    cacamba(b,o){b.prisma(0,0,0,[[-1.5,.1],[1.5,.1],[2,1.35],[-2,1.35]],1.9,'#ffc71f',{r:[0,PI/2,0]});b.caixa(0,1.3,0,1.8,.12,3.8,'#b98a2a');b.bola(0,1.25,.3,.8,'#b98a5a',{s:[.95,.7,1.7],n:9,k:5});b.fig([0,.75,1.86],[1.5,0,0],[0,.5,0],O.R.xadrez)},
    areia(b,o){for(const [e,k] of [[1.08,'#c99b55'],[1,'#f0cd83']]){const p=[];for(let i=0;i<14;i++){const a=-i/14*2*PI;p.push([Math.cos(a)*o.w*e*(i%2?1:.9),e>1?.03:.045,Math.sin(a)*o.l*e])}b.face(p,[0,1,0],k)}for(let i=0;i<3;i++)b.bola((i-1)*o.w*.5,.0,(i%2-.5)*o.l,.4,'#f0cd83',{s:[1.3,.35,1.3],n:8,k:4,ink:.02})},
    poca(b,o){for(const [e,k,h] of [[1.06,'#4f6fa8',.03],[1,'#8fd0ee',.036],[.5,'#d6f3fb',.042]]){const p=[];for(let i=0;i<14;i++){const a=-i/14*2*PI;p.push([Math.cos(a)*o.w*e*(1+.12*Math.sin(i*2.3))-(e<1?.25:0),h,Math.sin(a)*o.l*e])}b.face(p,[0,1,0],k,null,false,0)}}
  };
  // ---------- peças que se mexem (uma malha cada, usada por todas as pistas) ----------
  let moveis;
  function pecas(){if(moveis)return moveis;const q={},f=(n,ink,fn)=>{const b=new Malha(ink);fn(b);q[n]=b.sobe()};
    f('cone',.02,b=>{b.caixa(0,0,0,.46,.06,.46,'#ff7a1a');b.torno(0,.05,0,[[.17,0],[.13,.2],[.09,.4],[.04,.62],[0,.64]],10,['#ff7a1a','#fff8ea','#ff7a1a','#ff7a1a'],{anel:1})});
    f('caixote',.025,b=>{for(let i=0;i<3;i++)for(const s of [-1,1]){b.caixa(s*.36,.03+i*.19,0,.05,.15,.72,'#d9a066');b.caixa(0,.03+i*.19,s*.36,.72,.15,.05,'#c98f55')}for(let i=0;i<9;i++)b.bola((i%3-1)*.21,.55+(i===4?.12:0),((i/3|0)-1)*.21,.14,'#ff8a1f',{n:7,k:5,ink:.012})});
    f('laranja',.012,b=>b.bola(0,.12,0,.12,'#ff8a1f',{n:8,k:5}));
    f('tampinha',.02,b=>{b.torno(0,0,0,[[0,-.05],[.27,-.05],[.3,-.03],[.24,.05],[0,.06]],14,['#ffc71f','#f0a800'],{r:[PI/2,0,0]});for(const s of [-1,1])b.torno(0,0,0,[[0,s>0?.062:-.056],[.15,s>0?.058:-.052]].sort((a,c)=>s*(c[0]-a[0])),12,'#e23427',{r:[PI/2,0,0],ink:0,luz:1})});
    f('graxa',.022,b=>{b.cil(0,-.28,0,.24,.52,'#e23427',{n:14});b.torno(0,-.12,0,[[.246,0],[.246,.2]],14,'#ffc71f',{ink:0});b.cil(0,.24,0,.25,.05,'#d3dbe8',{n:14});b.torno(0,.29,0,[[.07,0],[.04,.16],[.02,.34]],8,'#ffc71f',{r:[0,0,-.3]});b.bola(.02,-.02,.24,.075,INK,{n:8,k:5,ink:0,s:[1,1.2,.3]});b.bola(.02,-.02,-.24,.075,INK,{n:8,k:5,ink:0,s:[1,1.2,.3]})});
    f('galinha',.016,b=>{b.bola(0,.32,0,.2,'#fff8ea',{s:[.9,1,1.2],n:9,k:6});b.bola(0,.42,.2,.12,'#fff8ea',{s:[.6,1.3,.7],n:7,k:5});b.bola(0,.6,-.17,.11,'#fff8ea',{n:8,k:6});b.torno(0,.59,-.27,[[.035,0],[0,.09]],6,'#ff8a1f',{r:[-PI/2,0,0],ink:.008});b.caixa(0,.68,-.17,.03,.08,.12,'#e23427',{ink:.01});for(const s of [-1,1]){b.bola(s*.08,.62,-.22,.018,INK,{n:5,k:3,ink:0});b.tubo([s*.07,.18,0],[s*.07,0,0],.014,'#ff8a1f',{ink:.006});b.bola(s*.17,.34,.02,.12,'#f0e2c8',{s:[.35,.8,1.2],n:7,k:5})}});
    const K='#d99a4a';
    f('cao',.02,b=>{b.bola(0,.48,.05,.25,K,{s:[.85,.85,1.5],n:10,k:7});b.bola(0,.78,-.38,.2,K,{n:10,k:7});b.bola(0,.72,-.55,.1,'#f0cd9a',{s:[1,.85,1.2],n:8,k:5});b.bola(0,.76,-.67,.04,INK,{n:6,k:4,ink:0});for(const s of [-1,1]){b.bola(s*.075,.84,-.55,.025,INK,{n:5,k:4,ink:0});b.torno(s*.14,.9,-.34,[[.07,0],[0,.18]],6,'#b9772f',{r:[0,0,-s*.9]})}b.torno(0,.55,.4,[[.05,0],[.035,.2],[0,.38]],7,K,{r:[.7,0,0]});b.torno(0,.6,-.28,[[.17,0],[.17,.05]],10,'#e23427',{r:[-.6,0,0],ink:.008})});
    f('pata',.014,b=>{b.torno(0,-.36,0,[[0,0],[.06,.01],[.055,.1],[.06,.36],[0,.38]],7,K)});
    f('torcida0',.03,b=>pessoinha(b,sorteio(3),0,0,0,1,1));f('torcida1',.03,b=>pessoinha(b,sorteio(11),0,0,0,.9,1));f('torcida2',.03,b=>pessoinha(b,sorteio(29),0,0,0,1.05,1));f('torcida3',.03,b=>pessoinha(b,sorteio(5),0,0,0,.85,1));
    return moveis=q}

  function fundo(T){const b=new Malha(0),r=sorteio(9),ng=T.luz.nev;const camada=(R,k,hmin,hmax,n,base)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+r()*.2,h=hmin+r()*(hmax-hmin),w=R*(.16+r()*.14);b.bola(Math.cos(a)*R,base,Math.sin(a)*R,1,k,{n:12,k:8,s:[w,h,w*.6],ink:0,luz:1,r:[0,-a+PI/2,0]})}};
    const mix=(a,c,t)=>{const A=N.rgb(a),C=N.rgb(c);return '#'+A.map((v,i)=>Math.round((v+(C[i]-v)*t)*255).toString(16).padStart(2,'0')).join('')};
    for(let i=0;i<9;i++){const a=i/9*2*PI+r(),y=70+r()*95,e=.8+r()*.8;if(!T.noite)for(let j=0;j<4;j++)b.bola(Math.cos(a+j*.05*e)*520,y+(j%2)*9*e,Math.sin(a+j*.05*e)*520,1,'#ffffff',{n:9,k:6,s:[24*e,9*e+j%3*4,18*e],ink:0,luz:1,r:[0,-a,0]})}
    if(T.noite)for(let i=0;i<150;i++){const a=r()*2*PI,e=.12+r()*.9;b.bola(Math.cos(a)*Math.cos(e)*600,Math.sin(e)*600,Math.sin(a)*Math.cos(e)*600,r()<.15?2.4:1.3,'#fff3cf',{n:4,k:2,ink:0,luz:1})}
    camada(560,mix(T.morros[0],ng,.62),70,150,15,-70);
    if(!T.mar){camada(470,mix(T.morros[0],ng,.38),40,85,15,-75);const p=[];for(let i=0;i<24;i++){const a=-i/24*2*PI;p.push([Math.cos(a)*600,-62,Math.sin(a)*600])}b.face(p,[0,1,0],mix(T.solo,ng,.55),null,false,0)}
    else{const p=[];for(let i=0;i<40;i++){const a=-i/40*2*PI;p.push([Math.cos(a)*700,-40,Math.sin(a)*700])}b.face(p,[0,1,0],mix(T.mar,ng,.28),null,false,0);for(let i=0;i<70;i++){const a=r()*2*PI,R=260+r()*380;b.caixa(Math.cos(a)*R,-39.8,Math.sin(a)*R,16+r()*26,.1,1.4,mix(T.mar,'#fff6d8',.6),{ink:0,luz:1,r:[0,0,0]})}for(const [a,R,w,h] of [[-1.95,430,46,34],[-1.2,470,70,42],[-1.45,520,30,56]])b.bola(Math.cos(a)*R,-42,Math.sin(a)*R,1,mix(T.morros[1],ng,.3),{n:12,k:8,s:[w,h,w*.7],ink:0,luz:1});for(const [a,R] of [[-1.62,300],[-1.75,360]]){const x=Math.cos(a)*R,z=Math.sin(a)*R;b.caixa(x,-40,z,9,2,3,'#a3262a',{ink:0,luz:1});b.prisma(x,-37,z,[[-4,0],[4.5,0],[0,12]],.4,'#fff8ea',{ink:0})}}
    if(!T.mar)for(let i=0;i<150;i++){const a=r()*2*PI,R=300+r()*160,k=mix([...T.casas,'#fff4e2'][r()*T.casas.length|0],ng,.45),h=7+r()*(r()<.2?34:10);b.caixa(Math.cos(a)*R,-62,Math.sin(a)*R,8+r()*8,h,8+r()*8,k,{ink:0,luz:1});if(T.noite&&r()<.7)b.caixa(Math.cos(a)*(R-9),-62+h*.5,Math.sin(a)*(R-9),1.5,1.5,1.5,'#ffd873',{ink:0,luz:1})}
    return b.sobe()}

  // ---------- pista inteira ----------
  function cria(def){
    const T=TEMAS[def.tema],W=def.W,r=sorteio(def.semente);let L=0;const kk=[],dd=[];
    for(const [m,g,d] of def.t){const n=Math.round(m/PASSO);for(let i=0;i<n;i++){kk.push(g*PI/180/(n*PASSO));dd.push(d)}L+=n*PASSO}
    const fim=L;for(let i=0;i<50;i++){kk.push(0);dd.push(i<8?.05:.0)}
    const amac=(a,n)=>a.map((_,i)=>{let s=0,q=0;for(let j=-n;j<=n;j++){const w=n+1-Math.abs(j);s+=(a[Math.max(0,Math.min(a.length-1,i+j))])*w;q+=w}return s/q});
    const K=amac(kk,6),Dc=amac(dd,7),A=[];let p=[0,0,0],th=0;for(let i=0;i<K.length;i++){A.push({p:[...p],th,k:K[i],d:Dc[i]*1.4});const t2=th+K[i]*PASSO/2;p=[p[0]+Math.sin(t2)*PASSO,p[1]-Dc[i]*PASSO*1.4,p[2]-Math.cos(t2)*PASSO];th+=K[i]*PASSO}
    const total=(A.length-1)*PASSO;
    const em=s=>{const q=Math.max(0,Math.min(A.length-1.001,s/PASSO)),i=q|0,f=q-i,a=A[i],b=A[i+1],e=s<0?s:0,th=a.th+(b.th-a.th)*f;const o={p:V.mix(a.p,b.p,f),th,k:a.k+(b.k-a.k)*f,d:a.d+(b.d-a.d)*f};if(e){o.p=[o.p[0]+Math.sin(th)*e,o.p[1]-o.d*e,o.p[2]-Math.cos(th)*e]}return o};
    const quadro=(s,x=0,h=0,yaw=0)=>{const a=em(s),c=Math.cos(a.th),n=Math.sin(a.th),l=Math.hypot(1,a.d),f=[n/l,-a.d/l,-c/l],R=[c,0,n],u=V.cruz(R,f),P=[a.p[0]+R[0]*x+u[0]*h,a.p[1]+R[1]*x+u[1]*h,a.p[2]+R[2]*x+u[2]*h];const m=M.base(R,u,[-f[0],-f[1],-f[2]],P);return yaw?M.mul(m,M.ry(-yaw)):m};
    const lote=(s,lado,off)=>{const a=em(s),c=Math.cos(a.th),n=Math.sin(a.th),R=[c,0,n],z=V.vez(R,-lado);return M.base(V.cruz([0,1,0],z),[0,1,0],z,V.soma(a.p,V.vez(R,lado*(W+off))))};
    // ---- obstáculos ----
    const obs=[],coisas=[],mix=[];for(const [t,n] of Object.entries(def.mix))for(let i=0;i<n;i++)mix.push(t);
    const po=(t,s,x,o={})=>{const q={t,s,x,w:.5,l:.5,alt:.3,...o};obs.push(q);return q},fila=(s,x,n,dx=0,h=.55)=>{for(let i=0;i<n;i++)po('tampinha',s+i*2.6,x+dx*i,{w:.55,l:.7,h,alt:9})};
    let s=78,ult='',saco=[];const lim=W-1;
    while(s<fim-34){if(!saco.length)saco=[...mix].sort(()=>r()-.5);let t=saco.pop();if(t===ult&&saco.length){saco.unshift(t);t=saco.pop()}ult=t;const x=(r()*2-1)*lim*.8,lado=r()<.5?-1:1,cur=Math.abs(em(s).k)>.012;if(cur&&(t==='rampa'||t==='cacamba'))t='cones';
      if(t==='buraco'){const n=1+(r()*2.4|0);for(let i=0;i<n;i++)po('buraco',s+i*(3+r()*2),Math.max(-lim,Math.min(lim,x+(i%2?1:-1)*i*1.7)),{w:.6+r()*.3,l:.55+r()*.3,alt:.12});fila(s,x>0?x-2.6:x+2.6,3)}
      else if(t==='lombada'){po(t,s,0,{w:W,l:.7,alt:.22});fila(s+4,x,3,0,1.35)}
      else if(t==='rampa'){const X=x*.7;po(t,s,X,{w:.95,l:1.5,alt:.5});fila(s+6,X,4,0,1.7);for(const d of [-1.6,1.6])if(Math.abs(X+d)<lim)po('cone',s,X+d,{w:.24,l:.24,alt:.5})}
      else if(t==='cones'){const n=3+(r()*2|0);for(let i=0;i<n;i++)po('cone',s+i*2.2,lado*(-lim+.3+i*(1+W*.09)),{w:.24,l:.24,alt:.5});fila(s+3,lado*lim*.75,3)}
      else if(t==='carro'){po(t,s,lado*(W-1),{w:.85,l:2.05,alt:1.7,duro:1});if(r()<.5)po(t,s+13,-lado*(W-1),{w:.85,l:2.05,alt:1.7,duro:1});fila(s-2,lado*(W-3),3)}
      else if(t==='cacamba'){po(t,s,lado*(W-1.1),{w:1,l:2,alt:1.5,duro:1});po('cone',s-4,lado*(W-1.6),{w:.24,l:.24,alt:.5});po('cone',s-3.3,lado*(W-.6),{w:.24,l:.24,alt:.5})}
      else if(t==='galinha'){for(let i=0;i<3;i++)po(t,s+i*1.7,lado*(W-.6-i*.4),{w:.3,l:.3,alt:.6,v:-lado*(1.5+i*.35),anda:1})}
      else if(t==='caramelo')po(t,s,lado*(W+.8),{w:.4,l:.55,alt:.8,v:-lado*2.6,anda:1});
      else if(t==='caixote'){const n=2+(r()*2|0);for(let i=0;i<n;i++)po(t,s+(i%2)*.9,Math.max(-lim,Math.min(lim,x+(i-(n-1)/2)*.86)),{w:.4,l:.4,alt:.65});fila(s,x>0?x-2.8:x+2.8,3)}
      else if(t==='areia')po(t,s,x,{w:1.3+r()*.6,l:3,alt:.08});else if(t==='poca')po(t,s,x,{w:1.1+r()*.5,l:1.3,alt:.08});
      if(r()<.3)po('graxa',s+11,(r()*2-1)*lim*.7,{w:.55,l:.7,h:.62,alt:9});
      s+=(20+r()*13)*(def.semente>40?.92:1)}
    // ---- malhas por trecho ----
    const nch=Math.ceil(total/CH),ch=[];for(let i=0;i<nch;i++)ch.push(new Malha(.05));const de=s=>ch[Math.max(0,Math.min(nch-1,s/CH|0))];
    const beira=(a,lado)=>{const k=a.k*lado;return Math.min(60,k>1e-4?.86/k:60)};
    const ondas=def.tema==='praia';
    for(let i=0;i<A.length-1;i++){const a=A[i],c=A[i+1],b=de(i*PASSO+.01),s0=i*PASSO,ra=[Math.cos(a.th),0,Math.sin(a.th)],rc=[Math.cos(c.th),0,Math.sin(c.th)],pt=(q,R,x,h)=>[q.p[0]+R[0]*x,q.p[1]+h,q.p[2]+R[2]*x],cima=[0,1,0];
      const q=(x0,h0,x1,h1,k,mat,n=cima,uv)=>b.face([pt(a,ra,x0,h0),pt(a,ra,x1,h1),pt(c,rc,x1,h1),pt(c,rc,x0,h0)],n,k,uv?[[x0,s0],[x1,s0],[x1,s0+PASSO],[x0,s0+PASSO]]:null,false,mat);
      const asf=s0<fim+3&&s0>=fim-1?T.asf:T.asf;q(-W,0,0,0,asf,128,cima,1);q(0,0,W,0,asf,128,cima,1);
      if(def.piso===0&&(i%4)<2&&!ondas)for(const s of [-1,1])q(s*(W-.32),.02,s*(W-.46),.02,'#f3ead8',255);if(ondas&&(i%5)<3)q(-.09,.02,.09,.02,'#ffc71f',255);
      for(const s of [-1,1]){const lat=[-s*ra[0],0,-s*ra[2]];q(s*W,0,s*W,.18,T.guia,255,lat);q(s*W,.18,s*(W+.22),.18,T.guia,255);q(s*(W+.22),.18,s*(W+2.2),.18,ondas&&i%2?tom(T.cal,-.12):i%2?T.cal:tom(T.cal,-.04),255);
        const e=T.enc[(s+1)/2],fa=beira(a,s),fc=beira(c,s),z=[W+2.2,W+9,60];for(let j=0;j<2;j++){const x0=Math.min(z[j],Math.max(W+2.2,fa)),x1=Math.min(z[j+1],Math.max(W+2.2,fa)),y0=Math.min(z[j],Math.max(W+2.2,fc)),y1=Math.min(z[j+1],Math.max(W+2.2,fc)),H=x=>.16+(x-W-2.2)*e*(e>0&&x>W+9?.8:1);if(x1-x0<.01&&y1-y0<.01)continue;b.face([pt(a,ra,s*x0,H(x0)),pt(a,ra,s*x1,H(x1)),pt(c,rc,s*y1,H(y1)),pt(c,rc,s*y0,H(y0))],V.uni([-s*e*ra[0],1,-s*e*ra[2]]),(i>>1)%2?T.solo:tom(T.solo,.05))}}
    }
    // pinturas no chão
    const pin=(n,s,x,w,l,k)=>{const m=quadro(s,x,.022);de(s).com(m,b=>b.fig([0,0,0],[w,0,0],[0,0,-l],O.R[n],k))};
    if(def.tema!=='praia'){for(let q=40;q<fim-30;q+=44+r()*40){if(Math.abs(em(q).k)>.01)continue;const n=def.piso===1?'bueiro':['amarelinha','estrela','sol','gol','racha','bueiro','vai'][r()*7|0],x=(r()-.5)*W;n==='amarelinha'?pin(n,q,x,1.7,4.2):n==='estrela'||n==='sol'?pin(n,q,x*.5,4.2,4.2):n==='gol'?pin(n,q,0,5,3.4):n==='vai'?pin(n,q,x*.4,3.4,2.4):n==='racha'?pin(n,q,x,2.4,1.8):pin(n,q,x,1.1,1.1)}}else for(let q=50;q<fim;q+=60)pin('seta',q,W*.5,.9,2.4);
    for(let j=0;j<2;j++)for(let i=-3;i<3;i++)pin('xadrez',fim+j*1.1,(i+.5)*W/3,W/3,1.1);
    // lombadas, buracos, carros...
    for(const o of obs)if(coisa[o.t])de(o.s).com(quadro(o.s,o.x,0),b=>coisa[o.t](b,o,r));
    // faixas penduradas
    const varalFesta=(s,h,luz)=>{const b=de(s),w=W+1.7,a=lote(s,-1,1.7),m=lote(s,1,1.7),A0=[a[12],a[13]+h,a[14]],B0=[m[12],m[13]+h,m[14]];for(const P of [A0,B0])b.caixa(P[0],P[1]-h,P[2],.13,h+.1,.13,'#8a5a3a');const n=14,ex=V.uni(V.sub(B0,A0)),ez=V.cruz(ex,[0,1,0]);let u=null;for(let i=0;i<=n;i++){const t=i/n,P=V.mix(A0,B0,t);P[1]-=Math.sin(t*PI)*.9;if(u)b.tubo(u,P,.018,'#fff8ea',{n:4,ink:0});u=P;if(i&&i<n){if(luz&&i%2)b.bola(P[0],P[1]-.16,P[2],.13,['#ffe08a','#ff9a5c','#9be8ff'][i%3],{luz:1,n:7,k:5,ink:.02});else{const k=BAND[(i+(s|0))%6],e=.3,q=[V.soma(P,V.vez(ex,-e)),V.soma(P,V.vez(ex,e)),V.soma(V.soma(P,V.vez(ex,e)),[0,-.85,0]),V.soma(P,[0,-.6,0]),V.soma(V.soma(P,V.vez(ex,-e)),[0,-.85,0])];for(const z of [1,-1]){const nn=V.vez(ez,z);b.face([q[0],q[1],q[3]],nn,k);b.face([q[1],q[2],q[3]],nn,k);b.face([q[0],q[3],q[4]],nn,k)}}}}};
    if(def.tema!=='praia')for(let q=30;q<fim;q+=def.tema==='junina'?17:def.tema==='centro'?58:46)varalFesta(q,5.6+r()*.5,def.tema==='junina');
    // arcos de largada e chegada
    const arco=(s,n)=>{const m=quadro(s,0,0);de(s).com(m,b=>{for(const x of [-1,1]){for(let i=0;i<6;i++)b.caixa(x*(W+.7),i*.85,0,.5,.85,.5,i%2?'#fff8ea':n==='chegada'?'#e23427':'#1f55d6');b.bola(x*(W+.7),5.3,0,.32,'#ffc71f')}b.caixa(0,4.1,0,W*2+1.2,1.35,.25,n==='chegada'?'#e23427':'#1f55d6');b.fig([0,4.78,.14],[6.4,0,0],[0,1.2,0],O.R[n]);b.fig([0,4.78,-.14],[-6.4,0,0],[0,1.2,0],O.R[n])})};
    arco(30,'largada');arco(fim,'chegada');
    // calçada: postes, árvores, placas, gente
    for(const lado of [-1,1]){let ant=null;for(let q=8+(lado>0?11:0);q<total-6;q+=22){const m=lote(q,lado,1.75),b=de(q);if(lado<0&&def.tema!=='centro'){b.com(m,b=>{b.cil(0,-.5,0,.13,7.6,T.noite?'#7a6f92':'#b9b3ab',{r2:.09,n:7});b.caixa(0,6.4,0,1.5,.1,.1,'#8a5a3a');b.tubo([0,5.6,0],[0,6,1.4],.05,'#8d93a3',{n:5});b.caixa(0,5.92,1.5,.3,.12,.6,T.noite?'#ffe9a8':'#d3dbe8',{luz:T.noite})});const P=[-.6,0,.6].map(x=>M.pt(m,[x,6.55,0]));if(ant)P.forEach((p,i)=>{const c=V.mix(ant[i],p,.5);c[1]-=.5;b.tubo(ant[i],c,.02,INK,{n:4,ink:0});b.tubo(c,p,.02,INK,{n:4,ink:0})});ant=P}
        if(r()<.62)de(q+7).com(lote(q+7,lado,1.35),b=>{b.caixa(0,.16,0,.9,.06,.9,'#8a5a3a',{ink:.02});arvore[T.arv](b,r,.72+r()*.16)});if(r()<.3)de(q+13).com(lote(q+13,lado,1),b=>pessoinha(b,r,0,.18,0,1));if(r()<.14)de(q+16).com(lote(q+16,lado,1.2),b=>{b.caixa(0,.18,0,.9,.55,.45,'#c98a4a');b.fig([0,.5,.24],[.8,0,0],[0,.4,0],O.R.vote)})}}
    for(let i=20;i<A.length-60;i+=1){const k=A[i].k,k0=A[i-1].k;if(Math.abs(k)>.013&&Math.abs(k0)<=.013){const s=i*PASSO,lado=k>0?-1:1;for(let j=0;j<4;j++)de(s+j*7).com(M.mul(lote(s+4+j*7,lado,.5),M.id()),b=>{b.caixa(0,.1,0,.1,1.2,.1,'#8d93a3');b.com(M.ry(lado*-.7),b=>{b.caixa(0,1.05,0,.98,.98,.08,'#ffc71f');b.fig([0,1.54,.055],[lado<0?.9:-.9,0,0],[0,lado<0?.9:.9,0],O.R.curva);if(lado>0){b.face([[-.45,1.09,.056],[.45,1.09,.056],[.45,1.99,.056],[-.45,1.99,.056]],[0,0,1],'#ffffff',[[O.R.curva[2],O.R.curva[3]],[O.R.curva[0],O.R.curva[3]],[O.R.curva[0],O.R.curva[1]],[O.R.curva[2],O.R.curva[1]]])}})})}}
    // casas dos dois lados
    for(const lado of [-1,1]){let q=2;while(q<total-4){let w=7.2+r()*2.6;const k=em(q+w/2).k*lado,off=W+2.2,ds=w/Math.max(.45,1-off*k);const c=q+ds/2;let tipo='casa';const e=T.enc[(lado+1)/2];
        if(def.tema==='praia')tipo=c<fim*.72?(lado<0?'vista':'mata'):r()<.55?'casa':'mata';else if(r()<.1)tipo='mata';if(def.tema==='morro'&&lado<0&&r()<.42)tipo='vista';
        const m=lote(c,lado,2.25),b=de(c);
        b.com(m,b=>{if(tipo==='casa'){if(Math.abs(e)>.2)b.caixa(0,-9,-3.4,w-.1,9.1,6.6,tom(T.cal,-.18));(casa[def.tema])(b,r,w,T)}
          else if(tipo==='vista'){for(let i=0;i<3;i++)b.caixa(-w/2+(i+.5)*w/3,-1,-.1,.14,1.9,.14,'#fff8ea');for(const h of [.4,.75])b.caixa(0,h,-.02,w*1.06,.17,.07,'#d3dbe8');if(r()<.6)b.com(M.mov((r()-.5)*4,-2.4+e*2,-4),b=>arvore[def.tema==='praia'?'coqueiro':'mangueira'](b,r,1.1))}
          else{for(let i=0;i<3;i++)b.com(M.mov((i-1)*w*.32,e*(1.6+i*1.5),-1.4-i*1.6),b=>arvore[i===1?(def.tema==='praia'?'coqueiro':T.arv):'moita'](b,r,i===1?1.1:1.2))}});q+=ds}}
    if(def.tema==='centro')for(const q of [fim*.45,fim-60]){const b=de(q);b.com(lote(q,1,16),b=>{const k='#fff4e2',z=0;b.caixa(0,-4,-4,9,13,9,k);b.prisma(0,9,.3,[[-4.6,0],[4.6,0],[0,3.6]],.7,k);for(const s of [-1,1]){b.caixa(s*5.4,-4,-1,3,17,3,k);b.prisma(s*5.4,13,-1,[[-1.7,0],[1.7,0],[0,2.6]],3.2,'#4c86d9');b.bola(s*5.4,11,.6,.5,'#ffc71f',{s:[1,1.1,.6]});janela(b,s*5.4,5.5,.5,1.1,2,'#4c86d9')}porta(b,0,0,.5,'#4c86d9',2.2,3.6);b.cil(0,7,.5,1,.15,'#4c86d9',{r:[PI/2,0,0],n:14})})}
    if(def.tema==='junina')for(const q of [90,fim*.5,fim-40]){const b=de(q);b.com(lote(q,-1,1.4),b=>{for(let i=0;i<4;i++)b.cil(0,.2+i*.22,-.7,.12,1.4,'#8a5a3a',{r:[PI/2,i%2*PI/2,0],n:6});b.torno(0,.7,0,[[.5,0],[.62,.4],[.3,1.2],[0,2]],8,'#ff7a1a',{luz:1});b.torno(0,.75,.1,[[.3,0],[.4,.35],[.18,.9],[0,1.4]],8,'#ffe27a',{luz:1,ink:0,s:[1.1,1,1.5]})})}
    // torcida na chegada
    const torcida=[];for(let i=0;i<16;i++)torcida.push({m:M.mul(lote(fim-22+i*2.6+r(),i%2?1:-1,.7+r()*.8),M.id()),s:fim-22+i*2.6,k:'torcida'+(i%4),f:r()*6});
    const bufs=ch.map(c=>c.n?c.sobe():null),fd=fundo(T),nv=ch.reduce((a,c)=>a+c.n,0);
    return {def,T,W,fim,total,em,quadro,lote,obs,bufs,fundo:fd,CH,torcida,pecas:pecas(),nv,
      visiveis(I,s,tras=30,frente=280){for(let i=Math.max(0,(s-tras)/CH|0);i<Math.min(nch,(s+frente)/CH);i++)if(bufs[i])I.push({b:bufs[i],m:M.id(),semSombra:(i*CH-s)>70})},
      solta(){bufs.forEach(b=>b&&b.solta());fd.solta()}}
  }
  // quintal da oficina
  function quintal(){const b=new Malha(.02),r=sorteio(4);
    b.caixa(0,-.1,0,30,.1,30,'#c9b79c',{ink:0});for(let i=-5;i<6;i++){b.caixa(i*1.5,.0,0,.025,.004,15,'#a8947a',{ink:0});b.caixa(0,.0,i*1.5,15,.004,.025,'#a8947a',{ink:0})}
    const parede=(m)=>b.com(m,b=>{b.caixa(0,0,-4.2,14,1.1,.3,'#1f8f86',{ink:0});b.caixa(0,1.1,-4.2,14,3.6,.3,'#ffd873',{ink:0});b.caixa(0,1.06,-4.18,14,.08,.34,'#fff8ea',{ink:.01})});parede(M.id());parede(M.ry(PI/2));parede(M.ry(PI));parede(M.ry(-PI/2));
    b.caixa(-1.2,1.6,-3.98,3.6,1.6,.06,'#c98a4a');const f=[[-2.6,'#e23427'],[-2.1,'#1f55d6'],[-1.6,'#0f9d58'],[-1.1,'#ff7a1a'],[-.6,'#7b3fd1'],[-.1,'#e23427']];f.forEach(([x,k],i)=>{b.caixa(x,1.95,-3.9,.07,.5,.05,k);i%2?b.caixa(x,2.42,-3.9,.3,.16,.07,'#8d93a3'):b.torno(x,2.55,-3.9,[[.09,-.03],[.14,-.03],[.14,.03],[.09,.03],[.09,-.03]],10,'#c3cede',{r:[PI/2,0,0],duro:1,ink:.012})});
    b.caixa(2.6,.0,-3.5,2.2,.95,.85,'#8a5a3a');b.caixa(2.6,.95,-3.5,2.4,.08,1,'#c98a4a');['#e23427','#ffc71f','#1f55d6','#0f9d58','#ff5fa2'].forEach((k,i)=>{b.cil(1.8+i*.36,1.03,-3.6+(i%2)*.22,.13,.26,'#d3dbe8',{n:10});b.torno(1.8+i*.36,1.08,-3.6+(i%2)*.22,[[.134,0],[.134,.15]],10,k,{ink:0});b.cil(1.8+i*.36,1.28,-3.6+(i%2)*.22,.11,.02,k,{n:10,ink:0})});
    for(let i=0;i<3;i++)b.torno(-3.5,i*.24,-3.4,[[.25,0],[.44,0],[.5,.06],[.5,.17],[.44,.23],[.25,.23]],16,'#3a3650');
    b.fig([2.7,2.5,-4.03],[2.1,0,0],[0,.72,0],O.R.borracha);
    b.com(M.ry(-PI/2),b=>{for(let i=0;i<5;i++)b.caixa(-2.6+i*.3,0,-3.8,.2,2.4+i%2*.4,.1,i%2?'#d9a066':'#c98a4a',{r:[-.09,0,0]});b.caixa(1.6,1.5,-3.98,1.5,1.2,.08,'#fff8ea');b.caixa(1.6,1.56,-3.95,1.36,1.08,.06,'#8fd0ee',{ink:0});b.bola(2.9,.45,-3.5,.4,'#3f9a4a',{n:8,k:5});b.cil(2.9,0,-3.5,.28,.35,'#c8694a',{r2:.34})});
    b.com(M.ry(PI/2),b=>{b.com(M.mov(-1.6,0,-3.7),b=>{for(let i=0;i<2;i++)b.caixa(0,i*.52,0,.85,.5,.6,['#d9a066','#c98f55'][i])});b.fig([1.2,2.4,-4.03],[1.7,0,0],[0,.94,0],O.R.conserta);b.caixa(1.2,0,-3.6,.1,1.6,.1,'#8a5a3a',{r:[-.2,0,0]});b.caixa(1.2,0,-3.55,.5,.12,.16,'#ffc71f')});
    return b.sobe()}
  return {cria,quintal,TEMAS,pecas};
})();
