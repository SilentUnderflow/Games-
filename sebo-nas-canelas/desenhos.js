// Toda a arte: gente, bichos, casas e rua. Vetor puro no canvas, sem imagens.
window.A = (() => {
  const INK='#2a1633', PI=Math.PI, TAU=PI*2;
  const f=(c,cor,p,lw=3)=>{c.beginPath();p(c);if(cor){c.fillStyle=cor;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke()}};
  const ret=(c,x,y,w,h,cor,r=0,lw=3)=>f(c,cor,c=>c.roundRect(x,y,w,h,r),lw);
  const bola=(c,x,y,r,cor,lw=3,ry=r)=>f(c,cor,c=>c.ellipse(x,y,r,ry,0,0,TAU),lw);
  const poli=(c,cor,pts,lw=3)=>f(c,cor,c=>{pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()},lw);
  const linha=(c,pts,cor=INK,lw=3)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=cor;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke()};
  const membro=(c,pts,cor,w)=>{linha(c,pts,INK,w+5.5);linha(c,pts,cor,w)};
  const clip=(c,p,fn)=>{c.save();c.beginPath();p(c);c.clip();fn();c.restore()};
  const txt=(c,s,x,y,px,cor,fam='Chango',al='center')=>{c.font=`${fam==='Chango'?400:800} ${px}px "${fam}",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=cor;c.fillText(s,x,y)};
  const tom=(hex,k)=>{const n=parseInt(hex.length===4?hex.replace(/#(.)(.)(.)/,'$1$1$2$2$3$3'):hex.slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')).join('')};

  // ---------- gente ----------
  function cabeloTras(c,p,r){const k=p.cor;
    if(p.cabelo==='pompons'){bola(c,-r*.95,-r*.75,r*.55,k);bola(c,r*.45,-r*1.12,r*.5,k)}
    if(p.cabelo==='rabo')f(c,k,c=>{c.moveTo(-r*.6,-r*.7);c.quadraticCurveTo(-r*2,-r*.9,-r*1.7,r*.7);c.quadraticCurveTo(-r*1.1,r*.3,-r*.7,r*.1)});
    if(p.cabelo==='coque')bola(c,-r*.55,-r*1.12,r*.45,k);
    if(p.cabelo==='chanel')f(c,k,c=>{c.moveTo(r*.5,-r*1.05);c.quadraticCurveTo(-r*1.5,-r*1.3,-r*1.3,r*.8);c.lineTo(-r*.1,r*.7)});
    if(p.cabelo==='grisalho')bola(c,-r*.75,-r*.1,r*.5,k)}
  function cabeloFrente(c,p,r){const k=p.cor,calota=(a=.15,b=-.3)=>f(c,k,c=>{c.moveTo(r*.98,b*r);c.quadraticCurveTo(r*.3,-r*.62,-r*.25,-r*.5);c.quadraticCurveTo(-r*.45,-r*.1,-r*.62,a*r);c.lineTo(-r*1.02,a*r);c.arc(0,0,r*1.05,PI-.15,-.3)});
    switch(p.cabelo){
      case 'bone':f(c,k,c=>{c.moveTo(-r*.5,r*.1);c.lineTo(-r*1.02,r*.25);c.arc(0,0,r*1.03,PI,PI*1.3);c.lineTo(-r*.3,-r*.3)});
        f(c,p.bone,c=>{c.arc(0,-r*.22,r*1.06,PI,0);c.quadraticCurveTo(0,-r*.5,-r*1.06,-r*.22)});f(c,tom(p.bone,-.2),c=>{c.moveTo(-r*.8,-r*.4);c.quadraticCurveTo(-r*1.9,-r*.3,-r*1.75,r*.02);c.quadraticCurveTo(-r*1.2,r*.0,-r*.9,-r*.12)});break;
      case 'pompons':case 'curto':case 'coque':case 'chanel':calota();break;
      case 'rabo':calota(.1,-.42);bola(c,-r*.82,-r*.62,r*.17,'#ff3f7f',2);break;
      case 'tigela':f(c,k,c=>{c.arc(0,-r*.05,r*1.1,PI*.95,0);c.lineTo(r*.8,-r*.3);c.lineTo(r*.45,-r*.12);c.lineTo(r*.2,-r*.34);c.lineTo(-r*.1,-r*.1);c.lineTo(-r*.35,-r*.3);c.lineTo(-r*.5,r*.3)});break;
      case 'topete':calota(.05,-.4);f(c,k,c=>{c.moveTo(-r*.4,-r*.9);c.quadraticCurveTo(r*.2,-r*2,r*1.25,-r*1.15);c.quadraticCurveTo(r*1.1,-r*.5,r*.4,-r*.62)});break;
      case 'bobes':calota();[[-.9,-.45],[-.45,-1],[.15,-1.15],[.68,-.85],[-1.08,.05]].forEach(([x,y])=>{ret(c,x*r-r*.27,y*r-r*.24,r*.56,r*.48,'#5fd3e8',r*.2,2.5);linha(c,[[x*r-r*.05,y*r-r*.14],[x*r-r*.05,y*r+r*.14]],INK,1.5)});break;
      case 'careca':f(c,k,c=>{c.moveTo(-r*.45,-r*.15);c.lineTo(-r*1.02,-r*.35);c.arc(0,0,r*1.03,PI*1.1,PI*.82,true);c.lineTo(-r*.5,r*.3)});linha(c,[[-r*.1,-r*.95],[r*.2,-r*1.25],[r*.45,-r*.92]],INK,2);break;
      case 'grisalho':f(c,k,c=>{c.moveTo(r*.3,-r*.9);c.quadraticCurveTo(-r*.1,-r*.55,-r*.5,-r*.4);c.lineTo(-r*.6,r*.2);c.lineTo(-r*1.02,r*.1);c.arc(0,0,r*1.05,PI,PI*1.6)})}}
  function cabeca(c,p,r,e='feliz',t=0){
    cabeloTras(c,p,r);
    f(c,p.pele,c=>{c.arc(0,0,r,0,TAU)});
    clip(c,c=>c.arc(0,0,r-1.4,0,TAU),()=>{c.fillStyle=tom(p.pele,-.14);c.beginPath();c.ellipse(-r*.75,r*.55,r*.95,r*.8,0,0,TAU);c.fill();c.fillStyle='#ff5a4a55';c.beginPath();c.arc(r*.1,r*.38,r*.24,0,TAU);c.fill()});
    if(p.barba)clip(c,c=>c.arc(0,0,r-1,0,TAU),()=>{c.fillStyle=p.cor;c.beginPath();c.moveTo(-r*.4,r*.05);c.quadraticCurveTo(r*.3,r*.5,r*1.1,r*.1);c.lineTo(r,r*1.2);c.lineTo(-r*.6,r*1.2);c.fill()});
    cabeloFrente(c,p,r);
    bola(c,-r*.32,r*.12,r*.2,p.pele,2.5);
    const ex=[r*.24,r*.7],ey=-r*.08,br=e==='bravo'||e==='grita';
    ex.forEach((x,i)=>{
      if(e==='careta'&&i===0||e==='cansado'){linha(c,[[x-r*.15,ey-r*.08],[x+r*.1,ey+r*.02],[x-r*.15,ey+r*.12]],INK,2.6);return}
      bola(c,x,ey,r*(e==='susto'||e==='careta'?.24:.19),'#fff',2);c.fillStyle=INK;c.beginPath();c.arc(x+r*.05,ey+(br?r*.03:0),r*.1,0,TAU);c.fill();
    });
    const by=ey-r*.36;linha(c,[[ex[0]-r*.2,by+(br?-r*.1:0)],[ex[0]+r*.18,by+(br?r*.16:-r*.05)]],INK,3);linha(c,[[ex[1]-r*.16,by+(br?r*.16:-r*.05)],[ex[1]+r*.16,by+(br?-r*.06:0)]],INK,3);
    if(p.oculos)ex.forEach(x=>bola(c,x,ey,r*.29,null,2.4));
    f(c,p.pele,c=>{c.arc(r*.58,r*.2,r*.13,-1.4,2)},2.4);
    const mx=r*.46,my=r*.52;
    if(e==='feliz')f(c,'#fff',c=>{c.moveTo(mx-r*.26,my-r*.06);c.quadraticCurveTo(mx,my+r*.36,mx+r*.28,my-r*.1);c.closePath()},2.4);
    else if(e==='careta'){f(c,'#7a1f3a',c=>c.ellipse(mx,my,r*.28,r*.2,0,0,TAU),2.4);f(c,'#ff6f8f',c=>c.ellipse(mx+r*.04,my+r*(.3+.06*Math.sin(t*22)),r*.17,r*.32,0,0,TAU),2.4)}
    else if(e==='grita'||e==='susto')f(c,'#7a1f3a',c=>c.ellipse(mx,my+r*.04,r*(e==='grita'?.27:.15),r*.24,0,0,TAU),2.4);
    else if(e==='bravo')linha(c,[[mx-r*.22,my+r*.1],[mx,my-r*.04],[mx+r*.24,my+r*.1]],INK,2.8);
    else if(e==='cansado')f(c,'#7a1f3a',c=>c.ellipse(mx,my+r*.06,r*.17,r*.2,0,0,TAU),2.4);
    else linha(c,[[mx-r*.18,my],[mx+r*.2,my]],INK,2.6);
    if(p.bigode)f(c,p.cor,c=>{c.moveTo(r*.5,r*.3);c.quadraticCurveTo(r*.9,r*.28,r*.98,r*.56);c.quadraticCurveTo(r*.55,r*.44,r*.05,r*.58);c.quadraticCurveTo(r*.12,r*.3,r*.5,r*.3)},2);
  }
  // s: {pose, t, dir, e, arma}
  function pessoa(c,x,y,p,s={}){
    const L=p.L||27,T=p.T||27,W=p.W||27,r=p.r||(p.L?20:21),lw=p.L?12:10,b=p.barriga||0,pose=s.pose||'parado',t=s.t||0,k=s.k||1;
    c.save();c.translate(x,y);c.scale((s.dir||1)*k,k);
    const corre=pose==='corre',anda=pose==='anda',a=t*(corre?15:9),amp=corre?L*.72:anda?L*.42:0;
    let agacha=pose==='agacha'?L*.62:pose==='cansado'?L*.18:0,bob=corre?-Math.abs(Math.sin(a))*4:anda?-Math.abs(Math.sin(a))*2:pose==='agacha'?0:Math.sin(t*3)*.8,inc=corre?.17:pose==='cansado'?.5:pose==='tropeca'?.6:0;
    const hy=-L+agacha+bob;
    const pe=(i)=>{let fx,fy;
      if(corre||anda){const q=a+i*PI;fx=Math.sin(q)*amp;fy=-Math.max(0,Math.cos(q))*(corre?L*.55:L*.25)}
      else if(pose==='pulo'){fx=i?-14:12;fy=i?-4:-9}else if(pose==='agacha'){fx=i?-9:10;fy=0}else{fx=i?-W*.24:W*.24;fy=0}
      const h=[(i?-1:1)*W*.16,hy],m=[(h[0]+fx)/2+(corre||pose==='agacha'||pose==='pulo'?L*.28:2),(h[1]+fy)/2-(pose==='agacha'?4:0)];
      membro(c,[h,m,[fx,fy-5]],p.saia?p.pele:p.calca,lw);if(!p.saia&&!p.L)membro(c,[[(m[0]+fx)/2,(m[1]+fy-5)/2],[fx,fy-5]],p.pele,lw-3);
      f(c,p.pe,c=>{c.moveTo(fx-7,fy-9);c.lineTo(fx+5,fy-9);c.quadraticCurveTo(fx+15,fy-6,fx+14,fy);c.lineTo(fx-7,fy);c.closePath()},2.6)};
    const sy=hy-T, mao=(i)=>{let hx,hyy;const q=a+i*PI;const s0=[i?-W*.3:W*.26,sy+9];
      if(s.arma&&!i){hx=W*.5+10;hyy=sy-16+Math.sin(t*14)*7}
      else if(pose==='toca'&&!i){hx=W*.5+20;hyy=sy-1}
      else if(pose==='careta'){hx=i?-6:r*1.35;hyy=sy-r*(i?.6:.55)+Math.sin(t*22)*3}
      else if(corre||anda){hx=s0[0]-Math.sin(q)*amp*.75+(corre?5:0);hyy=sy+T*.72-Math.abs(Math.sin(q))*(corre?10:3)}
      else if(pose==='pulo'){hx=i?-W*.8:W*.9;hyy=sy-8}
      else if(pose==='cansado'){hx=12;hyy=hy+8}
      else if(pose==='bronca'){hx=i?-W*.45:W*.5+16;hyy=i?hy:sy-6+Math.sin(t*13)*6}
      else if(pose==='procura'&&!i){hx=r*.9;hyy=sy-r*1.25}
      else{hx=s0[0]+(i?-6:7);hyy=sy+T*.85}
      const m=[(s0[0]+hx)/2+(i?-6:-1),(s0[1]+hyy)/2+(pose==='parado'?0:5)];
      membro(c,[s0,m,[hx,hyy]],p.regata?p.pele:p.camisa,lw-1);bola(c,hx,hyy,lw*.52,p.pele,2.6);return[hx,hyy]};
    pe(1);
    c.save();c.translate(0,hy);c.rotate(inc);c.translate(0,-hy);
    mao(1);c.restore();pe(0);
    c.save();c.translate(0,hy);c.rotate(inc);c.translate(0,-hy);
    const tronco=c=>{c.moveTo(-W*.36,sy);c.lineTo(W*.36,sy);c.quadraticCurveTo(W*.5+Math.max(0,b)*.6,sy+T*.2,W*.44+b,sy+T*.7);c.quadraticCurveTo(W*.42+b*.7,hy+5,W*.36,hy+5);c.lineTo(-W*.42,hy+5);c.quadraticCurveTo(-W*.5,sy+T*.4,-W*.36,sy)};
    if(!p.saia)ret(c,-W*.42,hy-5,W*.84,15,p.calca,5);
    f(c,p.camisa,tronco);
    clip(c,tronco,()=>{
      if(p.listra){c.fillStyle=p.listra;c.fillRect(-60,sy+T*.38,120,T*.2)}
      if(p.listras){c.fillStyle=p.listras;for(let i=-30;i<40;i+=11)c.fillRect(i,sy,3.4,T+9)}
      if(p.estampa){c.fillStyle=p.estampa;for(let i=0;i<14;i++){c.beginPath();c.arc(-24+(i%5)*13,sy+6+(i/5|0)*15+(i%2)*6,3,0,TAU);c.fill()}}
      c.fillStyle='#2a163326';c.fillRect(-W,sy,W*.68,T+9)});
    f(c,null,tronco);
    if(p.gravata)poli(c,p.gravata,[[W*.1,sy],[W*.32,sy],[W*.36,sy+T*.6],[W*.24,sy+T*.75],[W*.12,sy+T*.6]],2.4);
    if(p.saia)f(c,p.saia,c=>{c.moveTo(-W*.42,hy-6);c.lineTo(W*.4+b*.5,hy-6);c.lineTo(W*.56+b*.5+Math.sin(a)*2,hy+L*.5);c.lineTo(-W*.58,hy+L*.5);c.closePath()});
    c.save();c.translate(3,sy-r*.72);if(pose==='procura')c.rotate(Math.sin(t*4)*.12);cabeca(c,p,r,s.e,t);c.restore();
    const m=mao(0);if(s.arma){c.save();c.translate(m[0],m[1]);coisa(c,s.arma,.0);c.restore()}
    c.restore();
    if(pose==='cansado'){for(let i=0;i<2;i++){const q=(t*1.6+i*.5)%1;f(c,'#7fd6ff',c=>c.ellipse(W*.7+q*14,sy-6-Math.sin(q*PI)*14,3.4,5,0,0,TAU),2)}}
    c.restore();
  }
  // ---------- coisas arremessadas e obstáculos pequenos ----------
  function coisa(c,k,rot=0){c.save();c.rotate(rot);
    if(k==='chinelo'){f(c,'#2f7de0',c=>c.ellipse(0,0,19,9,0,0,TAU));linha(c,[[-3,-6],[8,0],[-3,6]],'#ffd21f',4)}
    if(k==='vassoura'){linha(c,[[-34,0],[14,0]],INK,9);linha(c,[[-34,0],[14,0]],'#d99a4e',4);poli(c,'#ffcf4a',[[12,-7],[34,-13],[34,13],[12,7]]);linha(c,[[20,-5],[33,-5]],INK,1.6);linha(c,[[20,5],[33,5]],INK,1.6)}
    if(k==='livro'){ret(c,-16,-12,32,24,'#a3262a',3);ret(c,-12,-8,26,18,'#fff7e0',1,2);linha(c,[[-6,-2],[9,-2]],INK,1.6);linha(c,[[-6,4],[7,4]],INK,1.6)}
    if(k==='balde'){poli(c,'#e8362e',[[-15,-12],[15,-12],[10,14],[-10,14]]);bola(c,0,-12,15,'#6fd0ff',3,5)}
    if(k==='pneu'){bola(c,0,0,26,'#3b3444');bola(c,0,0,13,'#c9c4d0');for(let i=0;i<5;i++)linha(c,[[Math.cos(i*TAU/5)*4,Math.sin(i*TAU/5)*4],[Math.cos(i*TAU/5)*12,Math.sin(i*TAU/5)*12]],INK,3)}
    if(k==='melancia'){bola(c,0,0,23,'#2f9d4a');for(let i=-1;i<2;i++)f(c,null,c=>c.ellipse(0,0,Math.abs(i)*13+1,22,0,0,TAU),3)}
    if(k==='megafone'){poli(c,'#fff',[[0,-6],[26,-17],[26,17],[0,6]]);ret(c,-8,-6,10,12,'#e8362e',3)}
    if(k==='bexiga'){bola(c,0,0,12,'#ff4f9a',2.6,14);f(c,'#ffffffaa',c=>c.ellipse(-4,-5,3,4.5,.5,0,TAU),0)}
    if(k==='manga'){f(c,'#ffa62b',c=>c.ellipse(0,0,12,15,.35,0,TAU),2.8);f(c,'#f0562e99',c=>c.ellipse(-4,-4,6,8,.35,0,TAU),0);linha(c,[[4,-14],[5,-22]],INK,3)}
    c.restore()}
  function cao(c,x,y,t,dir){c.save();c.translate(x,y);c.scale(dir,1);const a=t*20,k='#d9954a',b=-Math.abs(Math.sin(a))*6;
    [[-20,0],[16,PI]].forEach(([q,p])=>{for(const d of [0,.8])membro(c,[[q,-22+b],[q+Math.sin(a+p+d)*17,-4-Math.max(0,Math.cos(a+p+d))*9]],d?tom(k,-.15):k,7)});
    membro(c,[[-28,-34+b],[-42,-52+b+Math.sin(t*25)*6]],k,6);
    f(c,k,c=>c.roundRect(-32,-42+b,60,24,12));f(c,'#f6dcb0',c=>c.ellipse(8,-22+b,14,6,0,0,TAU),0);
    ret(c,20,-52+b,9,18,'#e8362e',3,2.6);
    f(c,k,c=>{c.arc(34,-52+b,15,0,TAU)});f(c,'#f6dcb0',c=>c.roundRect(38,-54+b,22,13,6));bola(c,58,-52+b,4,INK,0);f(c,'#ff6f8f',c=>c.ellipse(48,-37+b,5,8,0,0,TAU),2.4);
    f(c,tom(k,-.3),c=>c.ellipse(24,-56+b,6,13,.5,0,TAU));bola(c,39,-58+b,3,INK,0);c.restore()}
  function bike(c,x,y,t,dir,tipo){c.save();c.translate(x,y);c.scale(dir,1);
    const roda=q=>{bola(c,q,-19,19,null,6);bola(c,q,-19,19,null,2);for(let i=0;i<3;i++){const g=t*9+i*PI/3;linha(c,[[q+Math.cos(g)*16,-19+Math.sin(g)*16],[q-Math.cos(g)*16,-19-Math.sin(g)*16]],'#fff',1.5)}};
    if(tipo==='picole'){ret(c,-6,-60,66,46,'#fff',8);c.fillStyle='#ff4f9a';c.fillRect(-4,-44,62,9);txt(c,'PICOLÉ',27,-28,12,'#2456c4');roda(8);roda(46);linha(c,[[-6,-50],[-26,-58]],INK,6);pessoa(c,-40,0,{pele:'#a8683f',cabelo:'bone',bone:'#fff',cor:'#222',camisa:'#fff',calca:'#4a7ac0',pe:'#5a2f22',L:40,T:42,W:36},{pose:'anda',t,e:'susto'})}
    else{roda(-28);roda(30);pessoa(c,-4,-10,{pele:'#7d4a2c',cabelo:'curto',cor:'#1f1412',camisa:'#8a5bd6',calca:'#333a5c',pe:'#fff',L:36,T:36,W:30},{pose:'corre',t:t*.6,e:'susto'});linha(c,[[-28,-19],[-8,-44],[20,-44],[0,-19],[-28,-19]],'#e8362e',5);linha(c,[[30,-19],[18,-56],[10,-60]],INK,5);roda(-28);roda(30)}
    c.restore()}
  function objeto(c,o,t){const {x,y}=o;c.save();c.translate(x,y);if(o.caiu){c.translate(0,-6);c.rotate(1.35)}
    switch(o.tipo){
      case 'cone':poli(c,'#ff6b1f',[[-13,-4],[-4,-46],[4,-46],[13,-4]]);poli(c,'#fff',[[-9.5,-18],[-7,-30],[7,-30],[9.5,-18]],2);ret(c,-19,-7,38,9,'#ff6b1f',3);break;
      case 'saco':f(c,'#3f3a55',c=>{c.moveTo(-23,0);c.quadraticCurveTo(-32,-34,-6,-38);c.lineTo(-10,-50);c.lineTo(9,-50);c.lineTo(6,-38);c.quadraticCurveTo(32,-32,24,0);c.closePath()});linha(c,[[-12,-26],[-15,-12]],'#8f88ad',3);break;
      case 'caixote':ret(c,-26,-38,52,38,'#d99a4e',3);for(const q of [-25,-12])linha(c,[[-26,q],[26,q]]);[[-14,-42],[2,-45],[16,-41]].forEach(([a,b],i)=>bola(c,a,b,9,['#ff8a1f','#e8362e','#ff8a1f'][i]));ret(c,-26,-38,52,12,'#eab469',2);break;
      case 'buraco':bola(c,0,-2,36,'#1b1230',3,11);c.fillStyle='#4a3b55';c.beginPath();c.ellipse(3,1,28,6,0,0,TAU);c.fill();break;
      case 'poca':f(c,o.lama?'#8fd8ff':'#6fbfe6',c=>{c.ellipse(0,-1,42,11,0,0,TAU)},2);linha(c,[[-20,-3],[-4,-3]],'#fff',3);linha(c,[[8,2],[18,2]],'#fff',3);break;
      case 'balaio':poli(c,'#2f7de0',[[-19,-20],[19,-20],[14,0],[-14,0]]);[[-10,-24],[4,-28],[13,-22]].forEach(([a,b],i)=>bola(c,a,b,9,['#ff4f9a','#ffd21f','#38c172'][i],2.4));break;
      case 'carro':{const k=o.cor,z=o.zoa||'lave',feito=o.feito||o.lave,vid=z==='lave'?'#c9b48a':z==='cara'?'#bfa275':'#9fd3ef';c.translate(0,2);f(c,k,c=>{c.moveTo(-94,-20);c.quadraticCurveTo(-98,-50,-74,-54);c.lineTo(-52,-57);c.quadraticCurveTo(-36,-88,-14,-90);c.lineTo(28,-90);c.quadraticCurveTo(48,-88,62,-57);c.lineTo(84,-52);c.quadraticCurveTo(98,-46,95,-20);c.closePath()},3.5);
        c.fillStyle='#2a163322';c.fillRect(-92,-34,184,13);
        const vt=c=>{c.moveTo(-42,-58);c.quadraticCurveTo(-30,-80,-12,-82);c.lineTo(3,-82);c.lineTo(3,-58);c.closePath()},vf=c=>{c.moveTo(10,-58);c.lineTo(10,-82);c.lineTo(27,-82);c.quadraticCurveTo(42,-80,51,-58);c.closePath()};
        f(c,z==='lave'&&feito?'#d9c9a5':vid,vt);f(c,vid,vf);
        if(z==='cone')for(const [a,b] of [[-24,-6],[22,30]])clip(c,a<0?vt:vf,()=>linha(c,[[a,-58],[b,-82]],'#ffffffaa',5));
        if(z==='cara'){c.fillStyle='#8f744c66';[[-28,-66,7],[-6,-74,5],[22,-64,6],[40,-70,4]].forEach(([a,b,q])=>{c.beginPath();c.ellipse(a,b,q,3,0,0,TAU);c.fill()});
          if(feito){const vd='#9fd3ef';clip(c,vt,()=>{linha(c,[[-31,-77],[-31,-73]],vd,3);linha(c,[[-22,-77],[-22,-73]],vd,3);c.beginPath();c.arc(-26,-70,9,.35,PI-.35);c.strokeStyle=vd;c.lineWidth=3;c.stroke()});
            clip(c,vf,()=>{c.beginPath();c.arc(27,-70,9,0,TAU);c.strokeStyle=vd;c.lineWidth=2.6;c.stroke();bola(c,24,-73,1.6,vd,0);bola(c,30,-73,1.6,vd,0);c.beginPath();c.arc(27,-69,5,.2,PI-.2);c.stroke();bola(c,29,-63,2.6,'#ff8fb1',0,3.4)})}}
        if(z==='lave'&&!feito){c.fillStyle='#a3825555';[[-70,-44,12],[-30,-38,16],[30,-40,18],[70,-40,11]].forEach(([a,b,q])=>{c.beginPath();c.ellipse(a,b,q,5,0,0,TAU);c.fill()})}
        if(z==='lave'&&feito)txt(c,'LAVE-ME',2,-41,20,'#fff');
        if(z==='cone'&&feito){c.save();c.translate(8,-90);c.rotate(-.1);poli(c,'#ff6b1f',[[-11,-4],[-3,-40],[3,-40],[11,-4]]);poli(c,'#fff',[[-8,-16],[-6,-27],[6,-27],[8,-16]],2);ret(c,-17,-7,34,8,'#ff6b1f',3);c.restore()}
        for(const q of [-56,58]){bola(c,q,-16,18,'#3b3444');bola(c,q,-16,8,'#d8d3df')}bola(c,88,-40,6,'#fff3b0');ret(c,-96,-46,7,12,'#e8362e',2);break}
      case 'cacamba':poli(c,'#ffb81f',[[-82,-60],[82,-60],[64,0],[-64,0]],3.5);c.fillStyle='#2a163322';c.fillRect(-66,-14,132,12);[[-50,-64],[-18,-70],[16,-66],[46,-68]].forEach(([a,b],i)=>poli(c,['#c9bfae','#b5533c','#a89f92','#b5533c'][i],[[a-20,-58],[a-8,b-6],[a+14,b],[a+22,-58]]));poli(c,'#ffb81f',[[-84,-62],[84,-62],[80,-50],[-80,-50]],3);txt(c,'DISK ENTULHO',0,-29,12,INK);break;
      case 'arvore':arvore(c,o,t);break;
      case 'bicicleta':{const g=o.trr>0?t*26:0,roda=q=>{bola(c,q,-19,19,null,6);bola(c,q,-19,19,null,2);for(let i=0;i<3;i++){const a=g+i*PI/3+q;linha(c,[[q+Math.cos(a)*16,-19+Math.sin(a)*16],[q-Math.cos(a)*16,-19-Math.sin(a)*16]],'#fff',1.5)}};
        roda(-28);roda(30);linha(c,[[-28,-19],[-8,-44],[20,-44],[0,-19],[-28,-19]],o.cor,5);linha(c,[[-8,-44],[-11,-52]],INK,4);ret(c,-22,-58,22,7,INK,3,0);linha(c,[[30,-19],[18,-56],[10,-60]],INK,5);linha(c,[[0,-19],[-9,0]],INK,3);
        if(o.feito){c.save();c.translate(30,-30);c.rotate(o.trr>0?Math.sin(t*50)*.25:-.3);ret(c,-6,-9,12,17,'#fff',2,2);bola(c,0,-1,3,'#e8362e',0);c.restore();
          if(o.trr>0)for(let i=0;i<3;i++)linha(c,[[44+i*6,-34+i*8],[54+i*6,-34+i*8]],'#fff',3)}break}
      case 'carrinho':{const dorme=!(o.acorda>0);
        pessoa(c,-58,0,{pele:'#a8683f',cabelo:'bone',bone:'#fff',cor:'#222',camisa:'#fff',calca:'#4a7ac0',pe:'#5a2f22',L:40,T:42,W:36},{pose:dorme?'parado':'procura',t,dir:1,e:dorme?'cansado':'susto'});
        ret(c,-22,-62,70,48,'#fff',8);c.fillStyle='#ff4f9a';c.fillRect(-20,-46,66,9);txt(c,'PICOLÉ',13,-28,12,'#2456c4');ret(c,-26,-68,78,8,'#7fd6ff',4,2.6);
        for(const q of [-8,34]){bola(c,q,-12,12,'#3b3444');bola(c,q,-12,5,'#d8d3df')}linha(c,[[48,-50],[64,-58]],INK,6);
        const sq=o.acorda>3?1.25:1;c.save();c.translate(64,-58);c.scale(sq,sq);bola(c,0,0,7,'#e8362e');poli(c,'#ffd21f',[[5,-3],[18,-8],[18,8],[5,3]],2.4);c.restore();
        if(dorme&&!o.feito)for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;c.globalAlpha=1-q;txt(c,'z',-48+q*22,-108-q*30,10+q*8,'#fff');c.globalAlpha=1}
        if(o.acorda>2.8)for(let i=0;i<3;i++)linha(c,[[86,-70+i*12],[100,-74+i*16]],'#fff',4);break}
      case 'orelhao':linha(c,[[0,0],[0,-90]],INK,13);linha(c,[[0,0],[0,-90]],'#8f88ad',7);ret(c,-14,-92,28,30,'#4a7ac0',3);linha(c,[[-8,-84],[-8,-66]],INK,6);f(c,'#ff7a1f',c=>{c.moveTo(-40,-76);c.bezierCurveTo(-52,-152,52,-152,40,-76);c.quadraticCurveTo(34,-100,0,-102);c.quadraticCurveTo(-34,-100,-40,-76)},3.5);f(c,'#ffffff66',c=>c.ellipse(-16,-120,9,5,-.6,0,TAU),0);break;
      case 'poste':linha(c,[[0,0],[0,-330]],INK,15);linha(c,[[0,0],[0,-330]],'#b9b2c4',9);linha(c,[[-34,-318],[34,-318]],INK,9);linha(c,[[0,-250],[46,-268]],INK,8);f(c,'#fff3b0',c=>c.ellipse(54,-266,16,8,-.2,0,TAU));break;
    }c.restore()}
  function arvore(c,o,t){const v=Math.sin(t*1.2+o.x)*2.5;
    if(o.esp==='coqueiro'){f(c,'#b0804f',c=>{c.moveTo(-10,0);c.quadraticCurveTo(-4,-120,20,-216);c.lineTo(32,-214);c.quadraticCurveTo(14,-110,13,0);c.closePath()});for(let i=1;i<7;i++)linha(c,[[-7+i*3.2,-i*30],[13+i*2,-i*30-3]],INK,2);
      [-2.9,-2.3,-1.6,-.8,-.1,.5,2.6].forEach((g,i)=>{const a=g+v*.01,X=26+Math.cos(a)*92,Y=-216+Math.sin(a)*62+22;f(c,i%2?'#2f9d4a':'#46b85a',c=>{c.moveTo(26,-218);c.quadraticCurveTo(26+Math.cos(a)*50,-250+Math.sin(a)*40,X,Y);c.quadraticCurveTo(26+Math.cos(a)*44,-222+Math.sin(a)*40,26,-208)})});bola(c,18,-208,9,'#8a5a2f');bola(c,34,-205,9,'#8a5a2f')}
    else{const ipe=o.esp==='ipe',k=ipe?'#ffc91f':'#2f9150',k2=ipe?'#ffe06b':'#4fb566';
      f(c,'#8a5637',c=>{c.moveTo(-16,0);c.quadraticCurveTo(-6,-60,-10,-130);c.lineTo(12,-130);c.quadraticCurveTo(7,-60,18,0);c.closePath()});linha(c,[[2,-90],[38,-140]],INK,10);linha(c,[[2,-90],[38,-140]],'#8a5637',5);
      const B=[[-52,-168,38],[52,-166,40],[-22,-210,42],[28,-212,40],[0,-172,46]];B.forEach(b=>bola(c,b[0]+v,b[1],b[2],k,6));B.forEach(b=>bola(c,b[0]+v,b[1],b[2],k,0));c.fillStyle=k2;[[-34,-222],[14,-234],[-64,-180],[40,-190],[-6,-190]].forEach(([a,b])=>{c.beginPath();c.ellipse(a+v,b,17,9,-.4,0,TAU);c.fill()});
      if(ipe){c.fillStyle='#ffc91f';for(let i=0;i<8;i++){c.beginPath();c.ellipse(-60+i*17,(i%3)*5+2,5,2.6,0,0,TAU);c.fill()}}}
    f(c,'#3aa35a',c=>{c.moveTo(-46,2);c.quadraticCurveTo(-56,-34,-26,-32);c.quadraticCurveTo(-8,-54,10,-34);c.quadraticCurveTo(42,-44,46,2);c.closePath()});c.fillStyle='#63c77a';[[-24,-20],[8,-24],[26,-14]].forEach(([a,b])=>{c.beginPath();c.ellipse(a,b,9,5,-.3,0,TAU);c.fill()})}
  // ---------- casas (cada lote é pintado uma vez e guardado) ----------
  function telhado(c,x,y,w,h,cor){poli(c,cor,[[x-16,y],[x+w*.18,y-h],[x+w*.82,y-h],[x+w+16,y]],3.5);clip(c,c=>{c.moveTo(x-16,y);c.lineTo(x+w*.18,y-h);c.lineTo(x+w*.82,y-h);c.lineTo(x+w+16,y)},()=>{for(let r=0;r<h/15;r++)for(let i=-2;i<w/18+2;i++)f(c,null,c=>c.arc(x+i*18+(r%2)*9,y-r*15-10,9,0,PI),1.8)});ret(c,x-18,y-4,w+36,9,tom(cor,-.2),4)}
  function janela(c,j,cor='#fff',est='grade'){ret(c,j.x-6,j.y-6,j.w+12,j.h+12,cor,est==='arco'?20:3);ret(c,j.x,j.y,j.w,j.h,'#3d5a80',est==='arco'?16:2);clip(c,c=>c.rect(j.x,j.y,j.w,j.h),()=>{c.fillStyle='#ffffff2e';c.beginPath();c.moveTo(j.x+10,j.y);c.lineTo(j.x+28,j.y);c.lineTo(j.x+8,j.y+j.h);c.lineTo(j.x-10,j.y+j.h);c.fill()});grade(c,j,cor,est)}
  function grade(c,j,cor,est){if(est==='grade'){linha(c,[[j.x+j.w/2,j.y],[j.x+j.w/2,j.y+j.h]],INK,6);linha(c,[[j.x+j.w/2,j.y],[j.x+j.w/2,j.y+j.h]],cor,2.4)}if(est==='arco'){linha(c,[[j.x+j.w/2,j.y],[j.x+j.w/2,j.y+j.h]],INK,3);linha(c,[[j.x,j.y+j.h*.45],[j.x+j.w,j.y+j.h*.45]],INK,3)}}
  function cobogo(c,x,y,n,cor){for(let i=0;i<n;i++){ret(c,x+i*25,y,24,24,cor,2,2.4);bola(c,x+i*25+12,y+12,7,'#2a163399',2.2)}}
  function vaso(c,x,y,k='#ff5d8f'){for(const d of [-9,0,9])linha(c,[[x,y-16],[x+d,y-34]],'#2f9150',5);for(const d of [-10,0,10])bola(c,x+d,y-36-(d?0:6),6.5,k,2.4);poli(c,'#d0683a',[[x-13,y-19],[x+13,y-19],[x+9,y],[x-9,y]])}
  function lote(c,L){const {w,cor,muro:m,est,num}=L,g=L.gx;
    if(est==='vila'){const h=226;ret(c,34,-h,w-78,h,cor,0,3.5);c.fillStyle='#2a16331c';c.fillRect(36,-h,34,h);telhado(c,34,-h,w-78,54,'#d8603a');janela(c,L.jan);if(L.vo){for(let i=0;i<4;i++)bola(c,L.jan.x+7+i*(L.jan.w-14)/3,L.jan.y+7,8,'#fff',2)}
      for(const q of [L.jan.x-38,L.jan.x+L.jan.w+8])ret(c,q,-206,30,74,tom(cor,-.3),2);
      ret(c,0,-118,w,118,m,0,3.5);c.fillStyle=tom(m,-.16);c.fillRect(2,-24,w-4,24);linha(c,[[0,-24],[w,-24]],INK,2);ret(c,-4,-126,w+8,12,tom(m,.45),3);cobogo(c,g>w/2?26:g+104,-96,4,tom(m,.4))}
    if(est==='mar'){const h=205;ret(c,40,-h,w-90,h,cor,0,3.5);for(let i=52;i<w-60;i+=17){c.fillStyle='#ffffff30';c.fillRect(i,-h+2,7,h)}telhado(c,40,-h,w-90,44,'#c98f4f');janela(c,L.jan,'#fff');
      ret(c,0,-96,w,96,m,0,3.5);for(let i=0;i<w;i+=22)poli(c,i/22%2?m:tom(m,-.1),[[i,0],[i,-98],[i+11,-110],[i+22,-98],[i+22,0]],2.6);linha(c,[[0,-70],[w,-70]],INK,3);linha(c,[[0,-24],[w,-24]],INK,3)}
    if(est==='chique'){ret(c,20,-300,w*.5,300,cor,0,3.5);ret(c,w*.38,-246,w*.54,246,tom(cor,-.18),0,3.5);ret(c,10,-306,w*.54,14,tom(cor,.5),0);ret(c,w*.36,-252,w*.6,12,tom(cor,.5),0);janela(c,L.jan,'#3b3444','liso');ret(c,w*.62,-230,w*.22,40,'#7fc7dd',0);
      ret(c,0,-164,w,164,m,0,3.5);for(let i=1;i<4;i++)linha(c,[[0,-i*41],[w,-i*41]],'#2a163322',2);for(let i=14;i<w-10;i+=34)f(c,i%3?'#3aa35a':'#2f9150',c=>c.ellipse(i,-168,22,13,0,PI,TAU));ret(c,0,-168,w,7,tom(m,-.25),0);
      const q=g+58;ret(c,q,-150,26,10,'#fff',3);bola(c,q+26,-145,4.5,'#e8362e',2)}
    if(est==='velho'){const h=296;ret(c,8,-h,w-16,h,cor,0,3.5);c.fillStyle='#2a16331a';c.fillRect(10,-h,26,h);ret(c,0,-h-12,w,16,'#fff',2);for(let i=14;i<w-14;i+=24)ret(c,i,-h+4,12,8,'#fff',0,2);telhado(c,6,-h-12,w-12,26,'#c95a36');ret(c,8,-166,w-16,8,'#fff',0);
      for(const jx of [w*.16,w*.42,w*.68]){janela(c,{x:jx,y:-262,w:44,h:66},'#fff','arco');ret(c,jx-14,-202,72,8,'#fff',2);for(let i=0;i<7;i++)linha(c,[[jx-10+i*11,-202],[jx-10+i*11,-224]],INK,2.4);linha(c,[[jx-13,-225],[jx+57,-225]],INK,4)}
      janela(c,L.jan,'#fff','arco');clip(c,c=>c.rect(10,-46,w-20,44),()=>{for(let i=0;i<w/23;i++)for(let j=0;j<2;j++){ret(c,9+i*23,-46+j*23,23,23,'#f7fbff',0,1.4);bola(c,20.5+i*23,-34.5+j*23,6,(i+j)%2?'#2f6fc9':'#8db9ec',0)}});linha(c,[[8,-46],[w-8,-46]])}
    if(L.tipo==='casa'){const H=L.gh;ret(c,g-46,-H-10,92,H+10,est==='velho'?'#fff':tom(m,.3),est==='velho'?26:5,3.5);if(est==='vila'&&!L.semTelha)poli(c,'#d8603a',[[g-58,-H-8],[g-42,-H-26],[g+42,-H-26],[g+58,-H-8]]);ret(c,g-36,-H,72,H,'#22123a',est==='velho'?20:2);
      const nx=L.bx<g?g+72:g-72;ret(c,nx-19,-(est==='chique'?120:84),38,19,'#2456c4',3,2.4);txt(c,num,nx,-(est==='chique'?110:74),13,'#fff','Baloo 2');
      if(L.vo){vaso(c,g+64,0);vaso(c,g+94,0,'#ffd21f')}}
    if(L.tipo==='mural'){ret(c,0,-120,w,120,m,0,3.5);clip(c,c=>c.rect(2,-118,w-4,116),()=>{const V=['#ff5d8f','#ffd21f','#23a6a0','#2456c4','#ff7a1f'];for(let i=0;i<6;i++){c.fillStyle=V[(i+L.num)%5];c.beginPath();c.arc(i*w/5,(i%2)*-90-10,74,0,TAU);c.fill()}});c.lineWidth=9;c.strokeStyle=INK;c.lineJoin='round';c.font='400 36px Chango,sans-serif';const pm=Math.min(36,36*(w-44)/c.measureText(L.frase).width);c.font=`400 ${pm}px Chango,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.strokeText(L.frase,w/2,-62);txt(c,L.frase,w/2,-62,pm,'#fff');ret(c,-3,-127,w+6,11,tom(m,.4),3);for(let i=0;i<9;i++)linha(c,[[i*w/9+12,-127],[i*w/9+6+(i%3)*8,-146-(i%4)*7]],'#2f9150',5)}
    if(L.tipo==='venda'){ret(c,8,-230,w-16,230,'#ffd35c',0,3.5);ret(c,8,-230,w-16,50,'#2456c4',0,3.5);txt(c,'MERCEARIA DA ESQUINA',w/2,-204,Math.min(23,w/20),'#ffd21f');ret(c,34,-122,w-150,122,'#4a2a4f',0);ret(c,24,-60,w-130,60,'#d99a4e',2);for(let i=0;i<5;i++)bola(c,48+i*(w-180)/4,-70,12,['#ff8a1f','#e8362e','#ffd21f','#38c172','#ff8a1f'][i]);
      ret(c,w-104,-118,76,118,'#fff',5);c.fillStyle='#7fd6ff';c.fillRect(w-98,-110,64,40);txt(c,'GELADINHO',w-66,-52,9,'#e0317a');[0,1,2].forEach(i=>ret(c,w-93+i*20,-104,13,28,['#ff4f9a','#ffd21f','#9b5bd6'][i],5,2.4));
      for(let i=0;i<w/30;i++)f(c,i%2?'#fff':'#e8362e',c=>{const x=6+i*(w-12)/Math.ceil(w/30),q=(w-12)/Math.ceil(w/30);c.moveTo(x,-182);c.lineTo(x+q,-182);c.lineTo(x+q,-150);c.arc(x+q/2,-150,q/2,0,PI);c.closePath()},2.6)}
  }
  function portao(c,L,ab){const g=L.gx,H=L.gh,w=72*(1-ab*.82),e=L.est;if(w<14){}
    const cor=e==='velho'?'#1d6b58':e==='chique'?'#a8683f':e==='mar'?'#36a5c0':'#e9e4ee';c.save();c.translate(g-36,-H);c.beginPath();c.roundRect(0,0,72,H,e==='velho'?20:2);c.clip();
    if(e==='vila'){if(ab<.05){c.fillStyle='#6fae7d';c.fillRect(0,H*.45,72,H)}for(let i=0;i<6;i++)linha(c,[[4+i*w/5.4,0],[4+i*w/5.4,H]],INK,8),linha(c,[[4+i*w/5.4,0],[4+i*w/5.4,H]],cor,4);ret(c,0,H*.52,w,H*.48,cor,0);ret(c,0,2,w,9,cor,0)}
    else{ret(c,0,0,w,H,cor,0);const n=e==='chique'?7:2;if(e==='velho')for(const y of [16,H*.52])for(let i=0;i<2;i++)ret(c,7+i*w/2,y,Math.max(2,w/2-14),H*.38,tom(cor,.15),3,2.4);else for(let i=1;i<n+2;i++)linha(c,[[0,i*H/(n+2)],[w,i*H/(n+2)]],INK,2.4)}
    bola(c,w-9,H*.55,4.5,'#ffd21f',2.4);c.restore()}
  function campainha(c,k,x,y,t,at){c.save();c.translate(x,y);const s=at>0?1+Math.sin(at*40)*.09:1;c.scale(s,s);
    if(k==='interfone'){ret(c,-14,-24,28,46,'#cfd6dc',4);bola(c,0,-13,6,'#26324a');for(let i=0;i<3;i++)linha(c,[[-7,-1+i*4],[7,-1+i*4]],INK,1.6);bola(c,0,15,4.5,at>0?'#ffd21f':'#38c172',2.2)}
    else if(k==='sino'){c.rotate(at>0?Math.sin(at*30)*.35:0);linha(c,[[0,-26],[0,-16]],INK,4);f(c,'#ffc21f',c=>{c.moveTo(-15,8);c.quadraticCurveTo(-9,2,-9,-8);c.quadraticCurveTo(-7,-20,0,-20);c.quadraticCurveTo(7,-20,9,-8);c.quadraticCurveTo(9,2,15,8);c.closePath()});bola(c,0,11,4,'#a8683f',2.4);linha(c,[[0,14],[0,34]],'#e8362e',3.5)}
    else if(k!=='portao'){ret(c,-12,-17,24,34,{simples:'#fff',cigarra:'#4a3b55',passaro:'#8fe0c0',musical:'#ffd21f'}[k],5);bola(c,0,1,7,at>0?'#ff8a1f':'#e8362e',2.6);
      if(k==='passaro'){bola(c,2,-24,8,'#2f7de0',2.4);poli(c,'#ffb81f',[[9,-26],[17,-23],[9,-21]],2);bola(c,4,-26,1.8,INK,0)}if(k==='musical'){linha(c,[[-4,-22],[-4,-34],[8,-37],[8,-25]],INK,3.4);bola(c,-7,-22,4,INK,0);bola(c,5,-25,4,INK,0)}}
    if(at>0)for(const d of [-1,1])for(const r of [22,31])f(c,null,c=>c.arc(0,-2,r,d>0?-.6:PI-.6,d>0?.6:PI+.6),3);
    c.restore()}
  // ---------- fundo ----------
  function morro(c,cor,x,w,y,h,sem){c.fillStyle=cor;c.beginPath();c.moveTo(-10,y);for(let i=-10;i<=w+20;i+=20){const q=(i+x)*.004+sem;c.lineTo(i,y-h*(.55+.3*Math.sin(q)+.16*Math.sin(q*2.7+1)))}c.lineTo(w+20,y);c.fill()}
  function balao(c,s,x,y,o={}){const px=o.px||19;c.font=`800 ${px}px "Baloo 2",sans-serif`;let ls=[''];for(const p of s.split(' ')){const q=ls[ls.length-1];if(q&&c.measureText(q+' '+p).width>(o.max||210))ls.push(p);else ls[ls.length-1]=q?q+' '+p:p}
    const w=Math.max(...ls.map(l=>c.measureText(l).width))+24,h=ls.length*px*1.08+14;const vx=Math.max(o.a+w/2+6,Math.min(o.b-w/2-6,x));const rx=Math.max(vx-w/2+16,Math.min(vx+w/2-16,x));
    const k=o.cor||'#fff';f(c,k,c=>c.roundRect(vx-w/2,y-h,w,h,13));poli(c,k,[[rx-9,y-2],[rx+9,y-2],[x*.5+rx*.5,y+13]]);c.fillStyle=k;c.fillRect(rx-7.5,y-6,15,5);ls.forEach((l,i)=>txt(c,l,vx,y-h+9+px*.54+i*px*1.08,px,o.tinta||INK,'Baloo 2'))}
  return {INK,f,ret,bola,poli,linha,clip,txt,tom,pessoa,cabeca,coisa,cao,bike,objeto,lote,portao,campainha,morro,balao};
})();
