// Carrinho, piloto, placas e desenhos pintados. Frente do carrinho = -z, direita = +x, medidas em metros.
window.O = (() => {
  const {M,V,Malha,tom,sorteio}=N, PI=Math.PI, INK=N.INK;
  // ---------- atlas de placas e pinturas de rua ----------
  const R={};let atlasCv;
  function atlas(){
    const T=1024,c=document.createElement('canvas');c.width=c.height=T;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,36,36);atlasCv=c;
    const reg=(n,X,Y,W,H,fn)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);fn(W,H);x.restore();R[n]=[(X+1.5)/T,(Y+1.5)/T,(X+W-1.5)/T,(Y+H-1.5)/T]};
    const placa=(n,X,Y,W,H,fundo,letra,txt,f='Shrikhand',borda)=>reg(n,X,Y,W,H,()=>{x.fillStyle=fundo;x.fillRect(0,0,W,H);if(borda){x.strokeStyle=borda;x.lineWidth=7;x.strokeRect(7,7,W-14,H-14)}const L=txt.split('|');let px=(H-18)/L.length;x.textAlign='center';x.textBaseline='middle';const fo=()=>x.font=(f==='Shrikhand'?'400 ':'700 ')+px+'px "'+f+'",sans-serif';fo();while(Math.max(...L.map(l=>x.measureText(l).width))>W-30){px-=2;fo()}x.fillStyle=letra;L.forEach((l,i)=>x.fillText(l,W/2,H/2+(i-(L.length-1)/2)*px*1.02+2))});
    placa('padaria',40,0,250,84,'#e23427','#fff8ea','Padaria do Bairro');placa('gelinho',300,0,200,120,'#fff8ea','#1f55d6','VENDE-SE|GELINHO','Kanit','#e23427');placa('bar',510,0,250,84,'#ffc71f','#23183f','Bar da Esquina');placa('borracha',770,0,250,84,'#1f55d6','#ffc71f','BORRACHARIA','Kanit');
    placa('salao',40,90,250,80,'#ff5fa2','#fff8ea','Salão da Tetê');placa('acai',510,90,250,80,'#7b3fd1','#fff8ea','Açaí na Tigela');placa('mercado',770,90,250,80,'#0f9d58','#ffc71f','MERCADINHO','Kanit');placa('conserta',300,126,200,110,'#fff8ea','#0f9d58','CONSERTA-SE|PANELA','Kanit','#0f9d58');
    placa('pastel',40,176,250,72,'#ff7a1a','#fff8ea','Pastel e Caldo de Cana');placa('milho',510,176,250,72,'#ffc71f','#0f9d58','Milho Verde');placa('pescaria',770,176,250,72,'#16b3b0','#fff8ea','Pescaria');placa('coco',0,256,250,72,'#0f9d58','#fff8ea','Coco Gelado');placa('correio',256,256,250,72,'#e23427','#fff8ea','Correio Elegante');
    reg('xadrez',512,256,512,64,(W,H)=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#23183f':'#fff';x.fillRect(i*32,j*32,32,32)}});
    placa('chegada',512,326,512,100,'#e23427','#fff8ea','CHEGADA');placa('largada',512,432,512,100,'#1f55d6','#ffc71f','LARGADA');
    const giz=(cor,l=9)=>{x.strokeStyle=x.fillStyle=cor;x.lineWidth=l;x.lineCap=x.lineJoin='round'};
    reg('amarelinha',0,336,168,400,(W,H)=>{giz('#fff8ea',7);const q=(X,Y,t)=>{x.strokeRect(X,Y,54,54);x.font='700 34px Kanit';x.textAlign='center';x.textBaseline='middle';x.fillText(t,X+27,Y+30)};q(57,334,'1');q(57,280,'2');q(30,226,'3');q(84,226,'4');q(57,172,'5');q(30,118,'6');q(84,118,'7');x.beginPath();x.arc(84,64,50,PI,0);x.closePath();x.stroke();x.font='700 26px Kanit';x.fillText('CÉU',84,46)});
    reg('estrela',176,336,320,320,()=>{const s=(r,k)=>{x.fillStyle=k;x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.44:r;x.lineTo(160+Math.cos(a)*q,168+Math.sin(a)*q)}x.fill()};s(156,'#1f55d6');s(124,'#ffc71f');s(84,'#0f9d58')});
    reg('sol',176,664,240,240,()=>{x.translate(120,120);for(let i=0;i<12;i++){x.rotate(PI/6);x.fillStyle=i%2?'#ff7a1a':'#ffc71f';x.beginPath();x.moveTo(-22,-50);x.lineTo(0,-116);x.lineTo(22,-50);x.fill()}x.fillStyle='#ffc71f';x.beginPath();x.arc(0,0,56,0,7);x.fill();giz('#23183f',6);x.beginPath();x.arc(-18,-8,5,0,7);x.arc(18,-8,5,0,7);x.fill();x.beginPath();x.arc(0,4,26,.3,PI-.3);x.stroke()});
    reg('seta',420,664,110,240,(W,H)=>{x.fillStyle='#fff8ea';for(const y of [0,76,152]){x.beginPath();x.moveTo(55,y+4);x.lineTo(108,y+56);x.lineTo(108,y+84);x.lineTo(55,y+34);x.lineTo(2,y+84);x.lineTo(2,y+56);x.fill()}});
    reg('curva',540,540,150,150,()=>{x.fillStyle='#ffc71f';x.fillRect(0,0,150,150);x.fillStyle='#23183f';for(const y of [8,78]){x.beginPath();x.moveTo(y,10);x.lineTo(y+34,10);x.lineTo(y+66,75);x.lineTo(y+34,140);x.lineTo(y,140);x.lineTo(y+30,75);x.fill()}});
    reg('bueiro',700,540,130,130,()=>{x.fillStyle='#4a4660';x.beginPath();x.arc(65,65,62,0,7);x.fill();giz('#2c2740',6);x.beginPath();x.arc(65,65,50,0,7);x.stroke();for(let i=-2;i<3;i++){x.beginPath();x.moveTo(30,65+i*17);x.lineTo(100,65+i*17);x.stroke()}});
    reg('racha',840,540,180,130,()=>{giz('#3a3450',5);x.beginPath();x.moveTo(8,70);[[40,52],[70,78],[104,58],[140,80],[172,60]].forEach(p=>x.lineTo(...p));x.moveTo(70,78);x.lineTo(60,118);x.moveTo(104,58);x.lineTo(122,16);x.stroke()});
    reg('gol',540,700,300,200,()=>{giz('#fff8ea',8);x.strokeRect(20,20,260,160);x.strokeRect(90,20,120,60);x.beginPath();x.arc(150,180,44,PI,0);x.stroke()});
    reg('faixa',0,744,168,160,()=>{x.fillStyle='#fff8ea';x.fillRect(0,0,168,160)});
    placa('vai',850,690,170,100,'#00000000','#ffc71f','VAI!');placa('vote',850,800,170,90,'#fff8ea','#e23427','AULA DE|VIOLÃO','Kanit','#e23427');
    return c}

  // ---------- pintura da tábua, plaquinha com nome e número ----------
  const Q=(x,y,w,h)=>[x/512,y/512,(x+w)/512,(y+h)/512], RT={tabua:Q(0,40,512,220),nome:Q(2,270,508,86),num:Q(2,370,130,130)};
  function pintura(cfg,num){
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),A=cfg.cor1,B=cfg.cor2,rn=sorteio(5);
    x.fillStyle='#fff';x.fillRect(0,0,512,512);x.save();x.beginPath();x.rect(0,40,512,220);x.clip();x.translate(0,40);x.fillStyle=A;x.fillRect(0,0,512,220);x.fillStyle=x.strokeStyle=B;
    const est=(X,Y,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.45:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.fill()};
    ({liso(){},listras(){x.fillRect(0,64,512,30);x.fillRect(0,126,512,30)},
      raio(){x.beginPath();[[20,120],[230,30],[205,92],[330,70],[300,120],[500,60],[290,190],[318,140],[180,176],[210,126]].forEach(p=>x.lineTo(...p));x.fill();x.lineWidth=7;x.strokeStyle=INK;x.lineJoin='round';x.closePath();x.stroke()},
      chama(){for(const [k,e] of [[B,1],[tom(B,.5),.6]]){x.fillStyle=k;x.beginPath();x.moveTo(-10,-10);for(let i=0;i<5;i++){const y=i*55;x.quadraticCurveTo(150*e,y-6,(300+(i%2)*110)*e,y+4);x.quadraticCurveTo(170*e,y+18,130*e,y+42)}x.lineTo(-10,240);x.fill()}},
      xadrez(){for(let i=0;i<14;i++)for(let j=0;j<6;j++)if((i+j)%2)x.fillRect(i*37,j*37,37,37)},
      calcadao(){for(let k=0;k<7;k++){x.beginPath();for(let i=0;i<=64;i++)x.lineTo(i*8,k*40-30+Math.sin(i*.4)*17);for(let i=64;i>=0;i--)x.lineTo(i*8,k*40-10+Math.sin(i*.4)*17);x.fill()}},
      estrelas(){for(let i=0;i<9;i++)est(40+i*56,i%2?64:156,i%3?26:38)},bolinhas(){for(let i=0;i<13;i++)for(let j=0;j<5;j++){x.beginPath();x.arc(i*44+(j%2)*22,j*50+10,13,0,7);x.fill()}},
      onca(){for(let i=0;i<60;i++){const X=rn()*512,Y=rn()*220,r=10+rn()*9;x.lineWidth=7;x.beginPath();x.arc(X,Y,r,rn()*6,rn()*3+7.5);x.stroke()}},
      azulejo(){for(let i=0;i<7;i++)for(let j=0;j<3;j++){const X=i*73+36,Y=j*73+36;x.lineWidth=4;x.strokeRect(X-36,Y-36,73,73);for(let k=0;k<4;k++){x.save();x.translate(X,Y);x.rotate(k*PI/2);x.beginPath();x.ellipse(0,-17,8,15,0,0,7);x.fill();x.beginPath();x.arc(-36,-36,16,0,7);x.stroke();x.restore()}}},
      chita(){for(let i=0;i<11;i++){const X=20+i*50,Y=i%2?55:160;for(let k=0;k<5;k++){x.fillStyle=k%2?B:tom(B,.35);x.beginPath();x.arc(X+Math.cos(k*1.257)*22,Y+Math.sin(k*1.257)*22,17,0,7);x.fill()}x.fillStyle='#fff8ea';x.beginPath();x.arc(X,Y,11,0,7);x.fill();x.fillStyle='#0f9d58';x.beginPath();x.ellipse(X+26,i%2?150:62,20,9,.7,0,7);x.fill()}},
      tubarao(){x.beginPath();x.moveTo(0,0);x.lineTo(120,0);x.quadraticCurveTo(180,110,120,220);x.lineTo(0,220);x.fill();x.fillStyle='#fff';for(let i=0;i<8;i++){x.beginPath();x.moveTo(118+Math.sin(i/7*PI)*32,i*28);x.lineTo(180+Math.sin(i/7*PI)*32,i*28+14);x.lineTo(118+Math.sin(i/7*PI)*32,i*28+28);x.fill()}for(const y of [40,180]){x.fillStyle='#fff';x.beginPath();x.arc(260,y,24,0,7);x.fill();x.fillStyle=INK;x.beginPath();x.arc(252,y,12,0,7);x.fill()}}
    })[cfg.desenho]?.();
    // veios e arranhões da madeira por cima da tinta
    x.globalAlpha=.13;x.strokeStyle=INK;x.lineWidth=2;for(let i=0;i<9;i++){const y=rn()*220;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+14*rn(),340,y-14*rn(),512,y);x.stroke()}x.globalAlpha=1;x.restore();
    x.fillStyle='#fff8ea';x.fillRect(0,264,512,100);x.strokeStyle=cfg.cor3;x.lineWidth=9;x.strokeRect(9,276,494,74);x.textAlign='center';x.textBaseline='middle';let px=58;const t=cfg.nome||'';do{x.font='400 '+px+'px Shrikhand,serif';px-=2}while(x.measureText(t).width>455&&px>14);x.fillStyle=INK;x.fillText(t,256,316);
    x.fillStyle='#fff8ea';x.fillRect(0,366,140,140);x.fillStyle=INK;x.beginPath();x.arc(67,435,62,0,7);x.fill();x.fillStyle='#fff8ea';x.beginPath();x.arc(67,435,54,0,7);x.fill();x.fillStyle=INK;x.font='700 72px Kanit';x.fillText(num||'1',67,441);
    x.fillStyle='#fff';x.fillRect(0,0,40,36);return c}

  // ---------- rolamento grande, eixo em x ----------
  const RO={aco:{r:.25,fora:'#c3cede',den:'#8792a8',bolas:['#f4f8ff'],capa:'#4a5068'},graxa:{r:.25,fora:'#5a5f74',den:'#353a4e',bolas:['#c3cede'],capa:'#23202f'},caminhao:{r:.32,fora:'#b4c0d2',den:'#7b879c',bolas:['#f4f8ff'],capa:'#c23528'},colorido:{r:.25,fora:'#d3dbe8',den:'#8792a8',bolas:['#e23427','#ffc71f','#0f9d58','#1f55d6','#ff5fa2'],capa:'#2c2740'},ouro:{r:.26,fora:'#ffcf3a',den:'#d99412',bolas:['#fff3b8'],capa:'#8c5a10'}};
  function rolamento(t){const q=RO[t]||RO.aco,r=q.r,b=new Malha(.011),w=.055;b.com(M.rz(PI/2),b=>{
    const anel=(a,c,h,k)=>b.torno(0,0,0,[[a*r,-h],[c*r,-h],[c*r,h],[a*r,h],[a*r,-h]],20,k,{duro:1});
    anel(.74,1,w,q.fora);anel(.2,.42,w*1.08,q.den);b.torno(0,0,0,[[.4*r,-.018],[.76*r,-.018],[.76*r,.018],[.4*r,.018]],20,q.capa,{duro:1,ink:0});b.torno(0,0,0,[[.4*r,.018],[.4*r,-.018]],4,q.capa,{ink:0});
    const n=8;for(let i=0;i<n;i++){const a=i/n*2*PI;b.bola(Math.cos(a)*r*.58,0,Math.sin(a)*r*.58,r*.15,q.bolas[i%q.bolas.length],{n:8,k:5,ink:.006,s:[1,1.25,1]})}
    b.cil(0,-.1,0,r*.13,.2,'#8d93a3',{n:6});});
    // risco de tinta no aro para ver a roda girar
    b.com(M.rx(.4),b=>{for(const s of [-1,1])b.caixa(s*(w+.001),r*.76,0,.006,r*.21,r*.2,q===RO.ouro?'#fff3b8':'#e23427',{ink:0})});return b}

  // ---------- carrinho ----------
  const contorno={obra:[[-.31,-.92],[.31,-.92],[.31,.72],[-.31,.72]],bico:[[-.08,-1.12],[.08,-1.12],[.31,-.62],[.33,.72],[-.33,.72],[-.31,-.62]],prancha:[[-.1,-1.08],[.1,-1.08],[.24,-.82],[.32,-.35],[.33,.25],[.27,.62],[.14,.8],[-.14,.8],[-.27,.62],[-.33,.25],[-.32,-.35],[-.24,-.82]],porta:[[-.4,-.92],[.4,-.92],[.4,.76],[-.4,.76]]};
  const ALTB={sem:0,caixote:.17,praia:.15,pneu:.17,sofa:.2};
  function monta(cfg){
    const raio=(RO[cfg.rolamento]||RO.aco).r, y=raio+.13, tres=cfg.rodas==='3', C3=cfg.cor3, MAD='#d9a066', b=new Malha(.012), pts=contorno[cfg.tabua]||contorno.obra, tr=RT.tabua;
    const topo=p=>[tr[0]+(p[0]+1.12)/1.92*(tr[2]-tr[0]),tr[1]+(p[1]+.42)/.84*(tr[3]-tr[1])];
    // tábua: polígono em (z,-x) deitado
    b.com(M.cadeia(M.mov(0,y,0),M.rx(-PI/2)),b=>b.prisma(0,0,0,pts.map(p=>[p[0],-p[1]]),.075,cfg.cor1,{frente:'#ffffff',uv:p=>topo([-p[1],p[0]])}));
    if(cfg.tabua==='porta'){b.bola(.3,y+.07,.55,.04,'#ffc71f',{n:8,k:4});b.caixa(-.41,y-.03,-.6,.03,.06,.16,'#8d93a3');b.caixa(-.41,y-.03,.4,.03,.06,.16,'#8d93a3')}
    const top=y+.0375, ht=.5, zt=.52, zf=-.66, hf=.47;
    // eixo de trás e travessas
    b.caixa(0,y-.13,zt,ht*2,.095,.12,tom(MAD,-.12));b.caixa(0,y-.115,.05,.5,.07,.09,tom(MAD,-.2));
    for(const s of [-1,1])b.cil(s*.2,top,zt,.022,.014,'#8d93a3',{n:6});
    // placa do nome atrás
    b.caixa(0,y-.02,.78,.7,.19,.035,'#fff8ea');b.fig([0,y+.075,.8],[.68,0,0],[0,.17,0],RT.nome);
    // banco
    const zb=.2;({sem(){},
      caixote(){b.caixa(0,top,zb,.44,.17,.4,MAD);for(const h of [0,.15,.3])b.caixa(0,top+.17+h,zb+.2,.46,.11,.03,h===.15?C3:tom(MAD,.15));for(const s of [-1,1])b.caixa(s*.2,top+.1,zb+.23,.05,.5,.03,tom(MAD,-.2));for(const s of [-1,1])b.caixa(s*.225,top+.05,zb,.012,.05,.36,tom(MAD,-.25),{ink:0})},
      praia(){for(let i=0;i<5;i++){b.caixa((i-2)*.088,top+.12,zb,.088,.03,.4,i%2?'#fff8ea':C3,{ink:.006});b.caixa((i-2)*.088,top+.14,zb+.3,.088,.5,.03,i%2?'#fff8ea':C3,{ink:.006,r:[.35,0,0]})}for(const s of [-1,1]){b.tubo([s*.24,top,zb-.2],[s*.24,top+.62,zb+.38],.018,'#d3dbe8');b.tubo([s*.24,top,zb+.24],[s*.24,top+.3,zb-.12],.018,'#d3dbe8');b.caixa(s*.24,top+.3,zb,.05,.025,.3,MAD)}},
      pneu(){for(const [h,r] of [[0,.29],[.13,.27]])b.torno(0,top+h,zb,[[.1,0],[r-.05,0],[r,.05],[r,.1],[r-.05,.14],[.12,.14],[.1,.1]],16,'#3a3650',{ink:.012});b.torno(0,top+.1,zb,[[.292,0],[.292,.025]],16,C3,{ink:0})},
      sofa(){const k=C3,k2=tom(k,.16);b.caixa(0,top,zb,.62,.16,.48,k);b.caixa(0,top+.14,zb-.02,.42,.08,.42,k2);b.caixa(0,top+.1,zb+.24,.62,.5,.13,k);for(const s of [-1,1]){b.caixa(s*.29,top+.06,zb,.12,.27,.5,k);b.cil(s*.29,top+.33,zb-.25,.075,.5,k2,{r:[PI/2,0,0]})}for(const X of [-.15,0,.15])b.bola(X,top+.42,zb+.17,.018,'#ffc71f',{n:6,k:4,ink:0});b.caixa(0,top+.53,zb+.24,.34,.08,.15,'#fff8ea',{ink:.006})}})[cfg.banco]?.();
    // enfeites de trás
    const rz=.68;({nada(){},bandeira(){b.tubo([-.28,top,rz],[-.28,top+1.15,rz+.05],.014,'#d3dbe8');b.prisma(-.28,top+.98,rz+.05,[[0,-.13],[.4,0],[0,.13]],.012,C3)},
      latinhas(){[[-.22,.25,'#e23427'],[.02,.42,'#0f9d58'],[.24,.3,'#ffc71f']].forEach(([X,d,k])=>{b.tubo([X*.8,y-.02,.8],[X,.1,.8+d],.006,INK,{ink:0});b.cil(X,.065,.8+d,.06,.15,k,{r:[PI/2,0,0],n:8})})},
      rabiola(){const K=['#e23427','#ffc71f','#0f9d58','#1f55d6','#ff5fa2'];for(const s of [-.24,.24])for(let i=0;i<7;i++){const z=.84+i*.15,h=y+.12+Math.sin(i*.9+s*4)*.07;b.caixa(s+Math.sin(i*1.1)*.05,h,z,.17,.012,.07,K[i%5],{ink:.005,r:[0,i*.5,i%2?.3:-.3]});b.tubo([s+Math.sin(i*1.1-1.1)*.05,y+.12+Math.sin(i*.9-.9+s*4)*.07,z-.15],[s+Math.sin(i*1.1)*.05,h,z],.006,INK,{ink:0})}},
      radio(){b.caixa(0,top,rz,.4,.24,.13,'#8d93a3');for(const s of [-1,1])b.cil(s*.11,top+.11,rz+.06,.075,.02,'#2c2740',{r:[PI/2,0,0],n:12});b.caixa(0,top+.17,rz+.067,.1,.04,.01,'#ffc71f',{ink:0});b.tubo([.17,top+.24,rz],[.3,top+.66,rz],.009,'#d3dbe8')},
      garrafas(){for(const s of [-1,1]){b.torno(s*.23,y+.0,.58,[[0,0],[.075,.01],[.08,.05],[.08,.26],[.03,.36],[.03,.4]],10,s<0?'#7fd8a4':'#8fd6ff',{r:[PI/2,0,0]});b.torno(s*.23,y,.98,[[.05,0],[.03,.1],[0,.2]],8,'#ff7a1a',{r:[PI/2,0,0],luz:1,ink:0});b.torno(s*.23,y,.98,[[.03,0],[.018,.07],[0,.13]],8,'#ffe27a',{r:[PI/2,0,0],luz:1,ink:0,s:[1.1,1,1.1]})}}})[cfg.tras]?.();
    // o que vira junto com a direção: origem no pino do eixo da frente
    const e=new Malha(.012), rr=raio;
    if(tres){for(const s of [-1,1])e.caixa(s*.115,-.13-.02,0,.05,.3,.11,tom(MAD,-.1),{});e.caixa(0,.12,.02,.34,.09,.16,MAD);e.tubo([0,.16,.03],[0,.5,.2],.028,'#8d93a3');e.tubo([-.27,.5,.22],[.27,.5,.22],.02,'#d3dbe8');for(const s of [-1,1]){e.tubo([s*.27,.5,.22],[s*.36,.47,.3],.03,C3);e.caixa(s*.2,-.1,.02,.16,.035,.09,C3)}}
    else{e.caixa(0,-.13,0,hf*2,.095,.12,MAD);for(const s of [-1,1]){e.caixa(s*.3,-.035,.03,.17,.02,.13,C3);e.cil(s*.42,-.035,0,.02,.03,'#8d93a3',{n:6})}e.cil(0,.04,0,.035,.03,'#8d93a3',{n:6})}
    // enfeite da frente preso na ponta da tábua
    const fz=cfg.tabua==='bico'||cfg.tabua==='prancha'?-.84:-.8;const fx=tres?0:0;const f=b;const sob=tres?.05:0;
    ({nada(){},buzina(){f.torno(.22,top+.1,-.62,[[.018,0],[.025,.1],[.05,.16],[.09,.2],[.092,.21],[0,.17]],10,'#ffc71f',{r:[-PI/2,0,0]});f.bola(.22,top+.1,-.56,.055,'#2c2740',{n:8,k:5});f.caixa(.22,top,-.6,.05,.06,.05,'#8d93a3')},
      farol(){f.cil(-.2,top+.1,-.6,.085,.17,'#e23427',{r:[-PI/2,0,0],n:12});f.cil(-.2,top+.1,-.772,.075,.012,'#fff3b8',{r:[-PI/2,0,0],n:12,luz:1,ink:0});f.caixa(-.2,top,-.68,.05,.04,.05,'#8d93a3')},
      catavento(){f.tubo([-.24,top,-.6],[-.24,top+.4,-.6],.014,'#fff8ea')},
      boi(){const X=0,Y=top+.12,Z=fz;f.bola(X,Y,Z,.13,'#2c2740',{s:[1,.95,1.1]});f.bola(X,Y-.04,Z-.12,.085,'#fff8ea',{s:[1.1,.8,.8]});for(const s of [-1,1]){f.tubo([X+s*.09,Y+.08,Z],[X+s*.24,Y+.13,Z],.026,'#fff8ea');f.tubo([X+s*.235,Y+.12,Z],[X+s*.27,Y+.23,Z],.018,'#fff8ea');f.bola(X+s*.05,Y+.04,Z-.12,.022,'#fff',{ink:.005,n:6,k:4});f.caixa(X+s*.13,Y+.1,Z+.02,.02,.1,.06,s<0?'#e23427':'#ffc71f',{ink:.004,r:[0,0,s*-.6]})}f.bola(X,Y+.1,Z-.06,.03,'#e23427',{n:6,k:4});f.bola(X,Y+.07,Z-.1,.02,'#ffc71f',{n:6,k:4,ink:0})},
      carranca(){const X=0,Y=top+.14,Z=fz;f.bola(X,Y,Z,.15,'#c23528',{s:[.95,1.1,.9]});f.caixa(X,Y-.13,Z-.12,.17,.08,.06,'#2c2740',{ink:.008});for(let i=-2;i<3;i++)f.caixa(X+i*.032,Y-.085,Z-.155,.024,.04,.01,'#fff8ea',{ink:0});f.caixa(X,Y-.03,Z-.15,.06,.09,.06,'#a3261c');for(const s of [-1,1]){f.bola(X+s*.065,Y+.06,Z-.115,.038,'#fff8ea',{ink:.007,n:8,k:5});f.bola(X+s*.065,Y+.06,Z-.15,.017,INK,{ink:0,n:6,k:4});f.caixa(X+s*.07,Y+.105,Z-.12,.1,.025,.05,'#2c2740',{r:[0,0,s*.4],ink:0});f.bola(X+s*.13,Y,Z+.05,.07,'#2c2740',{n:7,k:4})}f.bola(X,Y+.13,Z+.04,.12,'#2c2740',{s:[1,.7,1]})}})[cfg.frente]?.();
    const partes={corpo:b.sobe(),eixo:e.sobe(),roda:rolamento(cfg.rolamento).sobe()};
    if(cfg.freio!=='sem'){const l=new Malha(.012);if(cfg.freio==='alavanca'){l.caixa(0,-.36,0,.06,.86,.045,tom(MAD,-.08));l.caixa(0,-.42,0,.08,.13,.09,'#3a3650');l.caixa(0,.42,0,.075,.12,.06,C3)}else{l.caixa(0,-.02,.2,.62,.04,.42,'#3a3650');for(let i=0;i<4;i++)l.caixa(0,-.05,.06+i*.1,.62,.035,.04,'#2c2740',{ink:0});l.caixa(0,.02,.02,.1,.04,.1,C3)}partes.freio=l.sobe()}
    if(cfg.frente==='catavento'){const l=new Malha(.007),K=['#e23427','#ffc71f','#0f9d58','#1f55d6'];for(let i=0;i<4;i++)l.com(M.rz(i*PI/2),l=>l.prisma(0,0,0,[[0,0],[.13,.02],[.09,.12]],.012,K[i]));l.bola(0,0,-.015,.022,'#fff8ea',{n:6,k:4});partes.cata=l.sobe()}
    return {partes,raio,y,top,tres,ht,zt,zf,hf,hb:ALTB[cfg.banco]||0,zb:cfg.banco==='sem'?.14:.14,cfg};
  }

  // ---------- criança ----------
  const LC=.33,LB=.23;
  function piloto(p,cap){
    const t=new Malha(.012),h=new Malha(.012),k=p.pele,c=p.cor;
    t.torno(0,-.02,0,[[0,0],[.13,.01],[.155,.08],[.15,.2],[.165,.33],[.12,.41],[.06,.44],[0,.44]],12,p.camisa,{s:[1.1,1,.78]});
    t.torno(0,-.03,0,[[0,0],[.135,.005],[.165,.06],[.16,.11]],12,p.calca,{s:[1.1,1,.8],ink:.008});t.cil(0,.4,0,.055,.09,k,{n:8});
    t.fig([0,.24,.137],[.2,0,0],[0,.2,0],RT.num,'#ffffff');
    // cabeça: rosto virado para -z
    const r=.235;h.bola(0,0,0,r,k,{n:16,k:10,s:[1,.98,.96]});for(const s of [-1,1]){h.bola(s*r*.98,-.02,.01,.052,k,{n:8,k:5});h.bola(s*.085,.025,-r*.88,.05,'#ffffff',{n:10,k:6,s:[1,1.25,.6],ink:.008});h.bola(s*.08,.02,-r*.88-.028,.024,INK,{n:8,k:5,s:[1,1.3,.6],ink:0});h.caixa(s*.09,.1,-r*.86,.09,.018,.02,c,{ink:0,r:[-.3,s*-.3,s*-.14]});h.bola(s*.14,-.065,-r*.72,.035,tom(k==='#7d4a2c'?'#c2504a':'#ff7a6a',0),{ink:0,s:[1,.7,.5],n:8,k:4})}
    h.bola(0,-.035,-r*.97,.032,k,{n:8,k:5,ink:.007});h.torno(0,-.1,-r*.85,[[0,-.028],[.045,-.012],[.062,.014],[0,.016]],10,'#7a1f3a',{s:[1,1,.55],ink:.007});h.caixa(0,-.097,-r*1.0,.07,.013,.012,'#ffffff',{ink:0});
    const cal=(o={})=>h.bola(0,.018,.018,r*1.06,c,{n:14,k:8,corte:PI*.5+(o.f||0),r:[o.i??.38,0,0]});
    const tampa=cap!=='nada';
    if(!tampa||cap!=='coquinho'){cal(p.cabelo==='tigela'?{f:-.1,i:.12}:{});if(p.cabelo==='tigela')h.torno(0,-.05,.02,[[r*1.08,0],[r*1.08,.09]],14,c,{r:[.12,0,0],ink:.01});h.bola(0,-.03,.1,r*.82,c,{n:10,k:6,s:[1.05,1,.8]})}else h.bola(0,-.07,.11,r*.72,c,{n:10,k:6,s:[1.1,1,.7]});
    if(p.cabelo==='pompons')for(const s of [-1,1]){h.bola(s*.22,tampa?.0:.17,.1,.115,c,{n:10,k:6});h.torno(s*.17,tampa?-.02:.11,.09,[[.04,0],[.04,.03]],8,'#ffc71f',{ink:.004,r:[0,0,-s*.9]})}
    if(p.cabelo==='rabo'){h.torno(0,.04,.2,[[0,0],[.06,.05],[.08,.16],[.05,.28],[0,.36]],9,c,{r:[2.35,0,0]});h.bola(0,.05,.225,.05,'#ff5fa2',{n:8,k:5})}
    if(p.cabelo==='curto'&&!tampa)for(const [X,Z] of [[-.08,-.1],[.03,-.13],[.1,-.05],[-.02,-.02]])h.bola(X,.21,Z,.07,c,{n:8,k:5,ink:.01});
    if(p.cabelo==='tigela'&&!tampa)h.torno(0,.21,0,[[.03,0],[.0,.09]],6,c,{r:[0,0,.3]});
    const K=p.camisa;
    ({nada(){},coquinho(){h.bola(0,.075,.02,r*1.13,p.manga==='#ffffff'?'#e23427':p.manga,{n:16,k:8,corte:PI*.5,s:[1,1.02,1.06]});h.torno(0,.075,.02,[[r*1.15,-.012],[r*1.15,.022]],16,INK,{ink:0});h.bola(0,.08,.02,r*1.16,'#fff8ea',{n:16,k:8,corte:PI*.5,s:[.2,1.02,1.06],ink:.006});for(const s of [-1,1])h.tubo([s*r*1.02,.02,-.03],[s*.08,-.225,-.09],.012,INK,{ink:0})},
      bone(){h.bola(0,.07,.02,r*1.08,'#e23427',{n:14,k:7,corte:PI*.5,r:[.12,0,0]});h.prisma(0,.045,.33,[[-.15,-.1],[.15,-.1],[.12,.08],[-.12,.08]],.022,'#b3201a',{r:[-PI/2+.25,0,0]});h.bola(0,.29,.04,.022,'#fff8ea',{n:6,k:4})},
      panela(){h.torno(0,.05,.01,[[r*1.1,0],[r*1.14,.005],[r*1.1,.2],[0,.215]],16,'#b9c4d4',{duro:1,r:[.06,0,0]});h.torno(0,.05,.01,[[r*1.12,0],[r*1.2,.0],[r*1.2,.02],[r*1.1,.02]],16,'#e3e9f2',{duro:1,r:[.06,0,0],ink:.006});h.caixa(.36,.13,0,.24,.035,.05,'#2c2740')},
      escorredor(){h.bola(0,.05,.01,r*1.14,'#ff7a1a',{n:16,k:8,corte:PI*.5});h.torno(0,.05,.01,[[r*1.12,0],[r*1.26,.0],[r*1.26,.025],[r*1.12,.025]],16,'#ff9a4a',{duro:1});for(let j=0;j<3;j++)for(let i=0;i<10;i++){const a=i/10*2*PI+j*.3,q=.3+j*.36,R=r*1.15;h.bola(Math.cos(a)*Math.cos(q)*R,.05+Math.sin(q)*R,.01+Math.sin(a)*Math.cos(q)*R,.018,INK,{n:5,k:3,ink:0})}},
      couro(){const m='#a5622d';h.torno(0,.07,.01,[[r*1.02,0],[r*1.0,.13],[r*.7,.2],[0,.19]],14,m,{});h.com(M.cadeia(M.mov(0,.1,-.1),M.rx(-.12)),h=>{h.torno(0,0,.04,[[.1,0],[.33,0],[.33,.025],[.1,.025]],16,tom(m,.12),{duro:1,s:[1.12,1,.8]});h.caixa(0,.02,-.17,.5,.16,.03,tom(m,.12),{r:[-.12,0,0]})});for(const X of [-.14,0,.14])h.bola(X,.2,-.305,.03,'#ffc71f',{n:5,k:4,ink:.005})}})[cap]?.();
    // braços e pernas: do ombro (0) para baixo (+y do osso)
    const bs=new Malha(.011),bi=new Malha(.011),co=new Malha(.011),ca=new Malha(.011);
    bs.torno(0,0,0,[[0,-.06],[.055,-.035],[.062,.04],[.056,.14]],8,p.manga);bs.torno(0,.12,0,[[.046,0],[.044,LB-.12],[0,LB-.08]],8,k,{ink:.008});
    bi.torno(0,0,0,[[0,-.045],[.044,-.01],[.04,LB-.04],[0,LB]],8,k);bi.bola(0,LB,0,.055,k,{n:8,k:5});
    co.torno(0,0,0,[[0,-.07],[.075,-.03],[.08,.08],[.076,.24]],8,p.calca);co.torno(0,.22,0,[[.056,0],[.054,LC-.22],[0,LC-.17]],8,k,{ink:.008});
    ca.torno(0,0,0,[[0,-.055],[.055,-.01],[.05,LC-.08],[.04,LC-.02],[0,LC+.02]],8,k);
    // pé com chinelo de tiras (dedos para +z do osso)
    ca.bola(0,LC,.05,.06,k,{s:[.95,.8,1.65],n:8,k:5});ca.caixa(0,LC+.045,.05,.115,.028,.25,p.pe,{ink:.009});ca.caixa(0,LC-.055,.075,.1,.02,.03,p.pe,{ink:0,r:[.5,0,0]});
    return {tronco:t.sobe(),cabeca:h.sobe(),bs:bs.sobe(),bi:bi.sobe(),co:co.sobe(),ca:ca.sobe()};
  }
  // osso de a até b dobrando para o lado "dobra"
  function membro(I,m,A,B,a,b,L,dobra,zref){
    let d=V.sub(b,a),l=V.tam(d);const mx=2*L-.004;if(l>mx){b=V.soma(a,V.vez(d,mx/l));d=V.sub(b,a);l=mx}const u=V.uni(d),pr=V.uni(V.sub(dobra,V.vez(u,V.dot(dobra,u)))),j=V.soma(V.mix(a,b,.5),V.vez(pr,Math.sqrt(Math.max(0,L*L-l*l/4))));
    const osso=(p,q)=>{const y=V.uni(V.sub(q,p));let z=V.sub(zref,V.vez(y,V.dot(zref,y)));z=V.uni(z);return M.base(V.cruz(y,z),y,z,p)};I.push({b:A,m:M.mul(m,osso(a,j))},{b:B,m:M.mul(m,osso(j,b))})}
  function criar(cfg,p){return {car:monta(cfg),pil:piloto(p,cfg.capacete),tex:N.textura(pintura(cfg,p.n)),cfg,p}}
  function solta(o){if(!o)return;Object.values(o.car.partes).forEach(b=>b.solta());Object.values(o.pil).forEach(b=>b.solta());N.apagaTex(o.tex)}
  // e: {giro, st (-1..1), freio 0..1, sola 0..1, rola, chute 0..1, t, queda:{m} , humor, solto}
  function fila(I,o,m0,e){
    const ini=I.length,c=o.car,P=c.partes,ang=-(e.st||0)*(c.tres?.5:.42),t=e.t||0;
    // tombando para o lado: gira em volta da roda que ficou no chão
    let m=m0;if(e.rola){const s=Math.sign(e.rola)*c.ht;m=M.cadeia(m0,M.mov(s,0,0),M.rz(-e.rola),M.mov(-s,0,0))}
    I.push({b:P.corpo,m});const me=M.cadeia(m,M.mov(0,c.y,c.zf),M.ry(ang));I.push({b:P.eixo,m:me});
    const ro=(mm,x,y,z)=>I.push({b:P.roda,m:M.cadeia(mm,M.mov(x,y,z),M.rx(-(e.giro||0)))});
    for(const s of [-1,1])ro(m,s*(c.ht+.05),c.raio,c.zt);if(c.tres)ro(me,0,c.raio-c.y,0);else for(const s of [-1,1])ro(me,s*(c.hf+.05),c.raio-c.y,0);
    if(P.freio){if(c.cfg.freio==='alavanca')I.push({b:P.freio,m:M.cadeia(m,M.mov(.41,c.y+.08,.1),M.rx((e.freio||0)*.5-.22))});else I.push({b:P.freio,m:M.cadeia(m,M.mov(0,c.y-.1,.8),M.rx((e.freio||0)*.42-.02))})}
    if(P.cata)I.push({b:P.cata,m:M.cadeia(m,M.mov(-.24,c.top+.4,-.63),M.rz((e.giro||0)*.35+t))});
    // criança
    const q=o.pil,ch=e.chute||0,incl=(e.st||0)*.16;let mk=M.cadeia(m,M.mov(0,c.top+c.hb+.04,c.zb),M.rz(-incl),M.rx(c.hb?.06:-.02+(e.deita||0)*-.25));if(e.queda)mk=e.queda;
    I.push({b:q.tronco,m:mk});I.push({b:q.cabeca,m:M.cadeia(mk,M.mov(0,.63+Math.sin(t*(e.treme||0))*.008,0),M.ry(-(e.st||0)*.35+(e.olha||0)),M.rz(incl*.8),M.rx(e.queda?.2:-.06+(e.feliz?Math.sin(t*9)*.1:0)))});
    const inv=p=>{ // ponto do carrinho para o espaço da criança
      const d=[p[0]-mk[12],p[1]-mk[13],p[2]-mk[14]];return [V.dot(d,[mk[0],mk[1],mk[2]]),V.dot(d,[mk[4],mk[5],mk[6]]),V.dot(d,[mk[8],mk[9],mk[10]])]};
    for(const s of [-1,1]){
      const om=[s*.165,.34,0],qd=[s*.09,.04,-.02];let mao,pe,dob=[s*.4,-1,.6],zr=[0,.4,-1];
      if(e.queda){const w=t*13+s;mao=[s*.42,.5+Math.sin(w)*.2,-.1+Math.cos(w)*.1];pe=[s*.2,-.3+Math.cos(w)*.16,-.42+Math.sin(w)*.16]}
      else{
        if(c.tres){mao=inv(M.pt(me,[s*.33,.52,.27]));pe=inv(M.pt(me,[s*.2,-.02,.08]))}
        else{mao=inv(M.pt(m,[s*.2,c.top+c.hb+.27,-.16+(e.st||0)*s*-.1]));pe=inv(M.pt(me,[s*.27,.05,.08]));}
        if(s>0&&P.freio&&c.cfg.freio==='alavanca'&&e.freio>.2)mao=inv(M.pt(m,[.42,c.y+.53,.02+.2*e.freio]));
        if(e.feliz&&(s>0||e.feliz>1)){mao=[s*.34,.74+Math.sin(t*9)*.05,-.05];dob=[s,0,0]}
        if(s>0&&(e.sola>0||ch>0)){const z=ch>0?-.3+.75*ch:-.12;pe=inv(M.pt(m,[.5,.07,z]));}
      }
      membro(I,mk,q.bs,q.bi,om,mao,LB,dob,[0,0,-1]);membro(I,mk,q.co,q.ca,qd,pe,LC,[s*.25,1,-.1],zr);
      if(!c.tres&&!e.queda&&!e.feliz){const a=M.pt(me,[s*.42,-.01,0]),b2=M.pt(mk,mao);I.push({b:corda(),m:esticada(a,b2)})}
    }
    for(let i=ini;i<I.length;i++)I[i].tex=o.tex;
  }
  let _c;const corda=()=>{if(!_c){const b=new Malha(0);b.cil(0,0,0,.011,1,'#fff3d6',{n:5});_c=b.sobe()}return _c};
  const esticada=(a,b)=>{const d=V.sub(b,a),l=V.tam(d),y=V.uni(d),z=V.uni(V.cruz([1,0,0],y)),x=V.cruz(y,z);return M.base(x,V.vez(y,l),z,a)};
  return {atlas,R,RT,criar,solta,fila,rolamento,RO};
})();
