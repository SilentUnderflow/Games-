// Telas, controles, câmera, oficina e progresso salvo.
(() => {
  const $=i=>document.getElementById(i),{M,V}=N,CHAVE='pe-na-tabua:v1',tela=$('tela'),lim=Corrida.lim,PI=Math.PI;
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let salvo={cfg:{...D.novo},tampas:60,comprei:[],rec:{},pos:{},mudo:false,viu:0};
  try{const s=JSON.parse(localStorage.getItem(CHAVE));if(s)salvo={...salvo,...s,cfg:{...D.novo,...s.cfg}}}catch{}
  // peça que não existe mais volta para a de fábrica
  for(const [k,g] of Object.entries(D.pecas))if(!g.ops.some(o=>o.id===salvo.cfg[k]))salvo.cfg[k]=D.novo[k];if(!D.turma.some(p=>p.id===salvo.cfg.piloto))salvo.cfg.piloto='juca';
  const guarda=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(salvo))}catch{}};
  let modo='carrega',J=null,T=null,pistaAtual=null,atlas,meu,rivais={},quintal,tj=0,VP=null,anterior='menu',demo=true;
  const vai=m=>{modo=m;document.body.dataset.tela=m;document.querySelectorAll('.saldo').forEach(e=>e.textContent=salvo.tampas)};
  const piloto=id=>D.turma.find(p=>p.id===id)||D.turma[0];
  const fmt=t=>{t=Math.floor(t*10+1e-6)/10;const m=t/60|0,s=t-m*60;return m+':'+(s<9.95?'0':'')+s.toFixed(1).replace('.',',')};
  const trofeu=['#ffc71f','#cfd8e6','#d98a4a'];

  // ---------- corrida ----------
  function preparaPista(id){if(T&&pistaAtual===id)return;if(T)T.solta();T=Pista.cria(D.pistas.find(p=>p.id===id));pistaAtual=id}
  function rival(i){const r=D.rivais[i];return rivais[r.id]??=O.criar(r.cfg,r)}
  function monta(id,ehDemo){
    preparaPista(id);demo=!!ehDemo;meu??=O.criar(salvo.cfg,piloto(salvo.cfg.piloto));
    const l=D.rivais.map((r,i)=>({o:rival(i),nome:r.nome,bot:1,hab:r.hab,cor:r.cfg.cor1,falas:r.falas}));l.splice(demo?2:5,0,{o:meu,nome:piloto(salvo.cfg.piloto).nome,eu:1,auto:demo,hab:1,cor:salvo.cfg.cor1});
    J=Corrida.cria(T,l,demo?null:evento);J.eu=J.r.find(r=>r.eu);if(demo){J.conta=.5;J.r.forEach((r,i)=>{r.s=70-i*4;r.v=12})}
    cam={x:J.eu.x,h:0,z:0,st:0,tr:0,fov:0};tj=0;fimEm=0;bal=null;$('balao').hidden=true;aviso('');$('conta').textContent='';
    if(!demo){$('m-sola').hidden=!J.eu.semFreio;$('rota').innerHTML=J.r.map(r=>`<i class="${r.eu?'eu':''}" style="background:${r.cor}"></i>`).join('');Som.musica('descida');dicas=salvo.viu?[]:[[.1,toqueTela?'Toque várias vezes em Embalo para remar com o pé!':'Aperte espaço várias vezes para remar com o pé!'],[4.5,toqueTela?'As setas viram o carrinho. Junte as tampinhas!':'Setas ou A e D viram o carrinho. Junte as tampinhas!'],[11,'Com graxa cheia, segure o embalo para disparar.'],[18,J.eu.semFreio?'Sem freio, o jeito é o chinelo. Cuidado com a sola!':'Curva fechada: freie um pouco antes de virar.']]}
  }
  function comeca(id){Som.liga();$('carregando').textContent='Subindo a ladeira...';vai('carrega');requestAnimationFrame(()=>setTimeout(()=>{monta(id);vai('corrida')},20))}
  let cam={},fimEm=0,dicas=[],avT=0,bal=null,balT=0;
  function aviso(t,bom){const a=$('aviso');if(t)a.textContent=t;a.classList.toggle('on',!!t);a.classList.toggle('bom',!!bom);avT=t?tj+(t.length>28?3.4:1.5):0}
  function fala(r,t){if(modo!=='corrida')return;bal=r;balT=tj+1.7;$('balao').textContent=t;$('balao').hidden=false}
  const sorte=l=>l[Math.random()*l.length|0];
  function evento(n,r,x){const eu=r&&r.eu,perto=r&&Math.abs(r.s-J.eu.s)<26;
    if(n==='conta'){$('conta').textContent=x>0?x:'Já!';Som.toca(x>0?'conta':'vai');if(x<=0)setTimeout(()=>$('conta').textContent='',700);return}
    if(eu){({chute:()=>Som.toca('chute'),tampinha:()=>{Som.toca('tampinha')},graxa:()=>{Som.toca('graxa');aviso('Graxa no rolamento!',1)},largada:()=>aviso('Largada perfeita!',1),voou:()=>{Som.toca('voou');if(x>1)aviso('Voou alto! +graxa',1)},
      caiu:()=>{Som.toca('caiu');cam.tr=1;fala(r,sorte(D.falasTombo));if(x==='tombou')aviso('Três rodas tombam! Alivie a curva.')},bate:()=>{Som.toca('bate');cam.tr=x},chegou:chegada,cao:()=>{Som.toca('cao')},galinha:()=>Som.toca('galinha')}[n]||(()=>{Som.toca(n);if(['buraco','pouso','caixote'].includes(n))cam.tr=.5}))()}
    else if(perto){if(n==='esbarra'){Som.toca('esbarra');if(Math.random()<.6)fala(r,sorte(D.falasBatida))}else if(n==='caiu'){Som.toca('cone');fala(r,sorte(D.falasTombo))}else if(['galinha','cao','caixote'].includes(n))Som.toca(n)}}
  function chegada(){const r=J.eu;fimEm=tj+3;Som.toca(r.pos<=3?'ganhou':'chegou');$('conta').textContent=D.ordinal(J.r.filter(q=>q.fimT).length);setTimeout(()=>$('conta').textContent='',2200)}
  function resultado(){const eu=J.eu,id=pistaAtual;for(const r of J.r)r.tf=r.fimT||J.t+(T.fim-r.s)/Math.max(9,r.v||14);const l=[...J.r].sort((a,b)=>a.tf-b.tf),p=l.indexOf(eu)+1,ganho=D.premio[p-1]+eu.tampas,i=D.pistas.findIndex(q=>q.id===id),antes=salvo.pos[id]||9;let nota='';
    if(!salvo.rec[id]||eu.tf<salvo.rec[id]){if(salvo.rec[id])nota='Novo recorde da ladeira!';salvo.rec[id]=eu.tf}
    const prox=D.pistas[i+1];if(p<=3&&antes>3&&prox)nota='Abriu: '+prox.nome+'!';if(p===1&&antes>1&&!prox)nota='Você desceu todas as ladeiras. É campeão da rua!';if(p>3&&antes>3&&prox)nota='Fique entre os três primeiros para abrir a próxima.';
    salvo.pos[id]=Math.min(antes,p);salvo.tampas+=ganho;salvo.viu=1;guarda();
    $('f-tit').textContent=['Primeiro lugar!','Segundo lugar!','Terceiro lugar!','Quarto lugar','Quinto lugar','Sexto lugar'][p-1];
    $('f-lista').replaceChildren(...l.map((r,i)=>{const e=document.createElement('li');e.className=r.eu?'eu':'';e.innerHTML=`<span>${i+1}º</span><i style="background:${r.cor}"></i><span></span><span>${fmt(r.tf)}</span>`;e.children[2].textContent=r.nome;return e}));
    $('f-dados').innerHTML=`<div><dd>+${ganho}</dd><dt>tampinhas</dt></div><div><dd>${eu.ralou}</dd><dt>${eu.ralou===1?'ralado':'ralados'}</dt></div><div><dd>${fmt(salvo.rec[id])}</dd><dt>recorde</dt></div>`;$('f-novo').textContent=nota;
    const pode=prox&&(salvo.pos[id]<=3);$('b-prox').textContent=pode?'Próxima ladeira':'Escolher ladeira';$('b-prox').onclick=()=>{clique();pode?comeca(prox.id):abrePistas()};$('conta').textContent='';$('balao').hidden=true;vai('fim');Som.musica('oficina')}

  // ---------- câmera ----------
  function camera(dt){
    const r=J.eu,q=(s,x,h)=>M.pt(T.quadro(s,x,h),[0,0,0]);const as=vista[2]/vista[3];
    if(demo){const a=tj*.22,b=J.r[(tj/9|0)%6]||r,k=(tj/9|0)%3;const [ds,dx,h]=[[6.5,2.1,1.5],[-6,-1.6,2.2],[7.5,-2.4,2.6]][k];cam.dx=(cam.dx??b.x)+(b.x-(cam.dx??b.x))*Math.min(1,dt*3);return {e:q(b.s+ds+Math.sin(a),lim(cam.dx+dx,-T.W-1,T.W+1),h),a:q(b.s+(k===1?5:-1.5),cam.dx*.8+(as>1?(k===1?-1.4:1.5):0),as>1?1:2.2),fov:as>1?.95:1.25,s:b.s}}
    const f=Math.min(1,dt*7);cam.x+=(r.x-cam.x)*f;cam.h+=(r.h-cam.h)*Math.min(1,dt*6);cam.st+=(r.st-cam.st)*Math.min(1,dt*4);cam.tr=Math.max(0,cam.tr-dt*2.2);cam.fov+=((r.usa?.16:0)+lim((r.v-12)/60,0,.2)-cam.fov)*Math.min(1,dt*4);
    const tr=calmo?0:cam.tr*cam.tr*.22+(T.def.piso===1?r.v*.0007:0),t1=Math.sin(tj*57)*tr,t2=Math.cos(tj*49)*tr;
    let d=as>1?4.9:6,h=as>1?2.35:2.9,ang=0,al=1;if(J.conta>1.9&&J.fase==='conta'){const k=lim((J.conta-1.9)/1.5,0,1),e=k*k*(3-2*k);ang=e*2.5;h-=e*.9;d-=e*.6;al=1-e}
    if(r.fimT){const k=lim((tj-(fimEm-3))/1.6,0,1);ang=k*(2.5+Math.sin(tj*.25)*.5);h-=k*.7;al=1-k}
    const e=q(r.s-Math.cos(ang)*d,cam.x*(al*.12+.86)+Math.sin(ang)*d*.8+t1,h+cam.h*.75+t2),l=modo==='fim'&&as>1?-1.5:0;return {e,a:q(r.s+6*al,cam.x*.82+cam.st*.5*al+(ang?l*-Math.cos(ang):0),(.85*al+.75*(1-al)*(modo==='fim'&&as<1?-.6:1))+cam.h*.6),fov:(as>1?1.08:1.22)+cam.fov,s:r.s}}

  // ---------- oficina ----------
  let aba='montar',giro=-.7,alto=.42,gv=0,arr=null,prova=null,mostra=null,fila=[],pulo=0;const minis=new Map();
  const tem=(p,o)=>!o.preco||salvo.comprei.includes(p+':'+o.id);
  const cfgV=()=>prova?{...salvo.cfg,[prova.p]:prova.o.id}:salvo.cfg;
  function refaz(som){const c=cfgV();O.solta(meu);meu=O.criar(c,piloto(c.piloto));if(J)J.eu.o=meu;pulo=1;if(som)Som.toca(som);const f=Corrida.forca(c);$('forca').innerHTML=[['Velocidade',f.v,8.2],['Agilidade',f.a,8.5],['Firmeza',f.f,10],['Freio',f.b,9.5]].map(([n,v,m])=>`<div><dt>${n}</dt><dd><i style="width:${Math.max(6,Math.min(100,v/m*100))}%"></i></dd></div>`).join('')}
  function abreOficina(){Som.liga();Som.musica('oficina');prova=null;vai('oficina');refaz();painel()}
  function saiProva(){if(prova){prova=null;refaz()}}
  function moeda(n,c=''){return `<span class="moeda ${c}"><svg viewBox="0 0 32 32"><use href="#i-tampa"/></svg><i>${n}</i></span>`}
  function painel(){
    const A=D.abas.find(a=>a.id===aba),el=$('ops'),rol=el.scrollTop,c=cfgV();$('abas').innerHTML=D.abas.map(a=>`<button role="tab" data-a="${a.id}" aria-selected="${a.id===aba}">${a.nome}</button>`).join('');fila=[];el.innerHTML='';
    const sec=(t,sub)=>{const s=document.createElement('div');s.innerHTML=`<h3>${t}${sub?`<small>${sub}</small>`:''}</h3>`;el.append(s);return s};
    if(A.turma){const g=document.createElement('div');g.className='grade';sec('Quem desce').append(g);D.turma.forEach(p=>g.append(botao(p.nome,c.piloto===p.id,'piloto',p.id,()=>{salvo.cfg.piloto=p.id;guarda();prova=null;refaz('troca');painel()})))}
    if(A.nome_carro){const s=sec('Nome na tábua'),i=document.createElement('input');i.id='nome-carro';i.maxLength=16;i.value=salvo.cfg.nome;i.setAttribute('aria-label','Nome do carrinho');i.autocomplete='off';i.oninput=()=>{salvo.cfg.nome=i.value.toLocaleUpperCase('pt-BR');guarda();refaz()};s.append(i)}
    for(const [k,n] of A.cores||[]){const s=sec(n),g=document.createElement('div');g.className='tintas';s.append(g);D.cores.forEach(([nm,h])=>{const b=document.createElement('button');b.style.setProperty('--c',h);b.title=nm;b.setAttribute('aria-label',nm);b.setAttribute('aria-pressed',c[k]===h);b.onclick=()=>{salvo.cfg[k]=h;guarda();refaz('spray');painel()};g.append(b)});const l=document.createElement('label');l.title='Outra cor';l.innerHTML=`<input type="color" aria-label="Escolher outra cor" value="${c[k]}">`;if(!D.cores.some(q=>q[1]===c[k]))l.setAttribute('aria-pressed',true);l.firstChild.onchange=e=>{salvo.cfg[k]=e.target.value;guarda();refaz('spray');painel()};g.append(l)}
    for(const p of A.pecas){const G=D.pecas[p],sel=G.ops.find(o=>o.id===c[p]),g=document.createElement('div');g.className='grade';sec(G.nome,sel?.sobre).append(g);
      G.ops.forEach(o=>{const b=botao(o.nome,c[p]===o.id,p,o.id,()=>{if(tem(p,o)){salvo.cfg[p]=o.id;prova=null;guarda();refaz('troca')}else{prova={p,o};refaz('clique')}painel()});if(!tem(p,o))b.insertAdjacentHTML('beforeend',moeda(o.preco,'preco'));g.append(b)})}
    el.scrollTop=rol;rodape();document.querySelectorAll('.saldo').forEach(e=>e.textContent=salvo.tampas)}
  function rodape(){const f=$('b-pronto');if(prova){const falta=prova.o.preco-salvo.tampas;f.textContent=falta>0?`Faltam ${falta} tampinhas`:`Comprar por ${prova.o.preco}`;f.disabled=falta>0}else{f.textContent='Correr';f.disabled=false}$('b-sorte').textContent=prova?'Deixar pra lá':'Sortear'}
  function botao(n,sel,p,id,fn){const b=document.createElement('button'),cv=document.createElement('canvas');cv.width=208;cv.height=156;b.append(cv,document.createTextNode(n));b.setAttribute('aria-pressed',sel);b.onclick=fn;const c={...salvo.cfg,...(p==='desenho'||p==='tabua'?{banco:'sem',freio:'sem',frente:'nada',tras:'nada'}:{}),[p]:id},ch=JSON.stringify(p==='rolamento'?[id]:p==='capacete'||p==='piloto'?[p,id,c.capacete,c.piloto,c.cor3]:[p,{...c,nome:0,piloto:0,capacete:0}]);if(minis.has(ch))cv.getContext('2d').drawImage(minis.get(ch),0,0);else fila.push({cv,c,p,ch});return b}
  const LUZ={dir:[-.55,1,-.75],sol:[1.06,1.02,.96],amb:[.66,.61,.8],nev:'#bfe6ee',ceu:'#8fd0ee',fog:[60,200]};
  const POSE={rodas:[[-2.2,1.5,-2.5],[0,.32,-.1],.62],freio:[[2.5,1.35,1.75],[.12,.4,.25],.52],banco:[[-1.7,1.35,-1.5],[0,.62,.2],.56],tabua:[[-1.5,2.7,-1.9],[0,.35,-.1],.58],desenho:[[-.9,3,-1.3],[0,.35,-.1],.56],frente:[[-1.2,1.05,-2.3],[0,.56,-.66],.42],tras:[[1.7,1.5,3],[0,.6,.7],.62]};
  function mini(){const q=fila.shift();if(!q||!q.cv.isConnected)return;const o=O.criar(q.c,piloto(q.c.piloto)),I=[],w=208,h=156;let c;
    if(q.p==='rolamento'){I.push({b:o.car.partes.roda,m:M.ry(.0)});c={e:[-.75,.22,-.42],a:[0,0,0],fov:.72}}
    else{O.fila(I,o,M.id(),{});if(q.p==='capacete'||q.p==='piloto'){const y=o.car.top+o.car.hb+.7;c={e:[-.62,y+.12,-1.25],a:[0,y+.03,.1],fov:q.p==='piloto'?.62:.56}}else{const n=I.length;/* tira a criança para mostrar a peça */const sai=new Set([...Object.values(o.pil)]);for(let i=n-1;i>=0;i--)if(sai.has(I[i].b)||(I[i].m[13]&&I[i].b.q<130&&!Object.values(o.car.partes).includes(I[i].b)))I.splice(i,1);const [e,a,f]=POSE[q.p]||POSE.rodas;c={e,a,fov:f}}}
    N.pinta({vista:[0,0,w,h],cam:c,luz:LUZ,foco:[0,0,0],raio:4,atlas,itens:I},false);const s=document.createElement('canvas');s.width=w;s.height=h;s.getContext('2d').drawImage(tela,0,tela.height-h,w,h,0,0,w,h);if(minis.size>160)minis.delete(minis.keys().next().value);minis.set(q.ch,s);q.cv.getContext('2d').drawImage(s,0,0);O.solta(o)}
  function sorteia(){const c=salvo.cfg;for(const [p,g] of Object.entries(D.pecas)){const l=g.ops.filter(o=>tem(p,o));c[p]=sorte(l).id}for(const k of ['cor1','cor2','cor3'])c[k]=sorte(D.cores)[1];while(c.cor2===c.cor1)c.cor2=sorte(D.cores)[1];guarda();refaz('spray');painel()}

  // ---------- telas ----------
  const clique=()=>{Som.liga();Som.toca('clique')};
  function abrePistas(){vai('pistas');const cs={vila:['#ffc71f','#23183f'],centro:['#c9502c','#fff'],morro:['#0b7f47','#fff'],praia:['#1f55d6','#fff'],junina:['#5a2fa8','#fff']};
    $('pistas').replaceChildren(...D.pistas.map((p,i)=>{const b=document.createElement('button'),ab=!i||(salvo.pos[D.pistas[i-1].id]||9)<=3,ps=salvo.pos[p.id];b.disabled=!ab;b.style.setProperty('--c',cs[p.id][0]);b.style.setProperty('--t',cs[p.id][1]);
      let x=0,y=0,a=0,P=[[0,0]];for(const [m,g] of p.t)for(let k=0;k<6;k++){a+=g*PI/180/6;x+=Math.sin(a)*m/6;y+=Math.cos(a)*m/6;P.push([x,y])}const xs=P.map(q=>q[0]),x0=Math.min(...xs),x1=Math.max(...xs),e=Math.min(84/y,48/(x1-x0)),d=P.map((q,i)=>(i?'L':'M')+(36+(q[0]-(x0+x1)/2)*e).toFixed(1)+' '+(10+q[1]*e).toFixed(1)).join('');
      b.innerHTML=`<svg class="mapa" viewBox="0 0 72 104" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#23183f" stroke-width="9"/><path d="${d}" stroke="${ab?cs[p.id][0]:'#9a90a8'}" stroke-width="4"/></svg><b>${p.nome}</b><small>${p.sobre}</small><em>${ab?(ps?`${ps<=3?`<svg viewBox="0 0 32 32" style="color:${trofeu[ps-1]}"><use href="#i-taca"/></svg>`:''}${ps}º, ${fmt(salvo.rec[p.id])}`:'Ainda não desceu'):'<svg viewBox="0 0 32 32"><use href="#i-cad"/></svg>Top 3 na anterior'}</em>`;b.onclick=()=>{clique();comeca(p.id)};return b}));
    const o=document.createElement('button');o.className='irofi';o.innerHTML=`<svg class="mapa chave" viewBox="0 0 72 104"><circle cx="36" cy="52" r="27" fill="#c3cede" stroke="#23183f" stroke-width="4"/><circle cx="36" cy="52" r="18" fill="#4a5068" stroke="#23183f" stroke-width="3"/><g fill="#fff">${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${36+Math.cos(i*.785)*14}" cy="${52+Math.sin(i*.785)*14}" r="4"/>`).join("")}</g><circle cx="36" cy="52" r="8" fill="#8792a8" stroke="#23183f" stroke-width="3"/></svg><b>Oficina</b><small>Trocar peças, pintar e enfeitar o carrinho.</small>`;o.onclick=()=>{clique();abreOficina()};$('pistas').append(o)}
  function menu(){if(!demo||!J)monta(D.pistas[0].id,true);Som.musica('oficina');vai('menu')}
  function volta(){clique();if(modo==='como'){vai(anterior);return}if(modo==='oficina'){saiProva()}if(!demo||J.eu.o!==meu)monta(pistaAtual||'vila',true);menu()}
  document.querySelectorAll('.volta').forEach(b=>b.onclick=volta);
  $('b-corre').onclick=()=>{clique();salvo.viu||Object.keys(salvo.pos).length?abrePistas():comeca('vila')};
  for(const i of ['b-ofi','b-ofi3'])$(i).onclick=()=>{clique();abreOficina()};
  $('b-como').onclick=()=>{clique();anterior=modo;vai('como')};
  $('b-pausa').onclick=()=>pausa();$('b-segue').onclick=()=>{clique();vai('corrida')};$('b-denovo').onclick=$('b-denovo2').onclick=()=>{clique();comeca(pistaAtual)};$('b-sair').onclick=()=>{clique();monta(pistaAtual,true);abrePistas();Som.musica('oficina')};
  const somB=()=>{$('b-som').classList.toggle('mudo',salvo.mudo);$('b-som').setAttribute('aria-label',salvo.mudo?'Ligar o som':'Desligar o som');Som.mudo(salvo.mudo)};$('b-som').onclick=()=>{Som.liga();salvo.mudo=!salvo.mudo;guarda();somB();$('b-som').blur()};
  $('abas').onclick=e=>{const a=e.target.dataset.a;if(a){Som.toca('clique');if(prova){prova=null;refaz()}aba=a;painel();$('ops').scrollTop=0}};
  $('b-sorte').onclick=()=>{if(prova){saiProva();painel()}else sorteia()};
  $('b-pronto').onclick=()=>{if(prova){const {p,o}=prova;if(salvo.tampas<o.preco)return Som.toca('nao');salvo.tampas-=o.preco;salvo.comprei.push(p+':'+o.id);salvo.cfg[p]=o.id;prova=null;guarda();refaz('compra');painel()}else{clique();abrePistas()}};
  function pausa(){if(modo==='corrida'&&!J.eu.fimT){soltaTudo();vai('pausa');Som.ronco(0,0,1)}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});

  // ---------- controles ----------
  const tec={},dedo={},mouse={on:false,x:0,e:false,f:false};let novo=false,toqueTela=matchMedia('(pointer:coarse)').matches;
  const TC={ArrowLeft:'esq',a:'esq',ArrowRight:'dir',d:'dir',ArrowDown:'freio',s:'freio',' ':'emb',ArrowUp:'emb',w:'emb'};
  const soltaTudo=()=>{for(const k in tec)tec[k]=false;for(const k in dedo)dedo[k]=false;mouse.e=mouse.f=false};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=TC[e.key.length===1?e.key.toLowerCase():e.key];if(modo==='corrida'){if(k){e.preventDefault();if(!e.repeat){Som.liga();if(k==='emb')novo=true}tec[k]=true;mouse.on=false}else if(e.key==='Escape'||e.key.toLowerCase()==='p')pausa()}else if(e.key==='Escape'){if(modo==='pausa')vai('corrida');else if(['pistas','oficina','como'].includes(modo))volta()}});
  addEventListener('keyup',e=>{const k=TC[e.key.length===1?e.key.toLowerCase():e.key];if(k)tec[k]=false});addEventListener('blur',soltaTudo);
  for(const [id,k] of [['t-esq','esq'],['t-dir','dir'],['t-freio','freio'],['t-emb','emb']]){const b=$(id),s=v=>{dedo[k]=v;b.classList.toggle('on',v)};b.onpointerdown=e=>{e.preventDefault();Som.liga();try{b.setPointerCapture(e.pointerId)}catch{}s(true);if(k==='emb')novo=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>s(false);b.oncontextmenu=e=>e.preventDefault()}
  tela.addEventListener('pointerdown',e=>{if(modo!=='corrida'||e.pointerType!=='mouse')return;Som.liga();mouse.on=true;mouse.x=e.clientX/innerWidth*2-1;if(e.button===2)mouse.f=true;else if(e.button===0){mouse.e=true;novo=true}});
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouse.x=e.clientX/innerWidth*2-1});addEventListener('pointerup',e=>{if(e.button===2)mouse.f=false;else mouse.e=false});tela.addEventListener('contextmenu',e=>e.preventDefault());
  const palco=$('palco');palco.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;arr=[e.clientX,e.clientY];palco.setPointerCapture(e.pointerId)});palco.addEventListener('pointermove',e=>{if(!arr)return;gv=-(e.clientX-arr[0])*.009;giro+=gv;alto=lim(alto+(e.clientY-arr[1])*.005,.05,1.25);arr=[e.clientX,e.clientY]});palco.addEventListener('pointerup',()=>arr=null);palco.addEventListener('pointercancel',()=>arr=null);
  function entrada(){let st=(tec.dir||dedo.dir?1:0)-(tec.esq||dedo.esq?1:0);if(mouse.on&&!st){const alvo=mouse.x*T.W*1.15;st=lim((alvo-J.eu.x)*.62,-1,1);if(Math.abs(st)<.07)st=0}const e={st,freio:!!(tec.freio||dedo.freio||mouse.f),embalo:!!(tec.emb||dedo.emb||mouse.e),novo};novo=false;return e}

  // ---------- laço ----------
  let nivel=0,lento=0,ult=0,vista=[0,0,1,1],W=1,H=1,dpr=1;
  function mede(){dpr=[Math.min(2,devicePixelRatio||1),Math.min(1.25,devicePixelRatio||1),1,.75][nivel];W=Math.max(1,Math.round(innerWidth*dpr));H=Math.max(1,Math.round(innerHeight*dpr));if(tela.width!==W||tela.height!==H){tela.width=W;tela.height=H}}
  addEventListener('resize',mede);
  const pos={};const poe=(id,v)=>{if(pos[id]!==v){pos[id]=v;$(id).textContent=v}};
  function hud(){const r=J.eu;poe('h-pos',D.ordinal(r.pos||6));poe('h-tempo',fmt(r.fimT||J.t));poe('h-vel',String(Math.round(r.v*3)));const m=document.querySelector('#h-tampas i');if(m.textContent!=r.tampas)m.textContent=r.tampas;$('m-graxa').querySelector('em').style.transform=`scaleX(${r.graxa.toFixed(3)})`;$('m-graxa').classList.toggle('cheio',r.graxa>.95);if(r.semFreio)$('m-sola').querySelector('em').style.transform=`scaleX(${r.sola.toFixed(3)})`;
    const c=$('rota').children;J.r.forEach((q,i)=>{c[i].style.top=(lim(q.s/T.fim,0,1)*100).toFixed(1)+'%'});if(avT&&tj>avT)aviso('');if(dicas.length&&J.fase==='vai'&&J.t>dicas[0][0]&&!avT)aviso(dicas.shift()[1]);
    const b=$('balao');if(bal&&tj<balT&&bal.m&&VP){const p=M.pt(bal.m,[0,2.2,0]),w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15],q=M.pt(VP,p);if(w>.5&&q[1]/w>-.35){const l=b.offsetWidth/2+8;b.style.left=lim((q[0]/w*.5+.5)*innerWidth,l,innerWidth-l)+'px';b.style.top=lim((.5-q[1]/w*.5)*innerHeight,60,innerHeight)+'px';b.hidden=false}else b.hidden=true}else if(!b.hidden){b.hidden=true;bal=null}}
  let posAnt=0;
  function quadroOficina(dt){const r=palco.getBoundingClientRect();vista=[Math.round(r.left*dpr),Math.round(H-r.bottom*dpr),Math.max(1,Math.round(r.width*dpr)),Math.max(1,Math.round(r.height*dpr))];if(!arr){gv+=((calmo?0:.0035)-gv)*Math.min(1,dt*2);giro+=gv*dt*60}
    pulo=Math.max(0,pulo-dt*2.6);const as=vista[2]/vista[3],d=as<1?4.1:3.7,y=aba==='piloto'?.95:.62,I=[{b:quintal,m:M.id(),semSombra:1}];O.fila(I,meu,M.mov(0,Math.sin(pulo*PI)*.16,0),{t:tj,giro:tj*.8,st:Math.sin(tj*.9)*.45,freio:Math.sin(tj*.7)>.75?1:0,sola:meu.cfg.freio==='sem'&&Math.sin(tj*.7)>.75?1:0,olha:Math.sin(tj*.6)*.2});
    VP=N.pinta({vista,cam:{e:[Math.sin(giro)*Math.cos(alto)*d,y+Math.sin(alto)*d,-Math.cos(giro)*Math.cos(alto)*d],a:[0,y,0],fov:aba==='piloto'?.6:.78},luz:{...LUZ,dir:[Math.sin(giro-.7),1.25,-Math.cos(giro-.7)]},foco:[0,0,0],raio:3.6,atlas,itens:I},nivel<2)}
  function quadroCorrida(dt){vista=[0,0,W,H];const parado=modo==='pausa'||(modo==='como'&&!demo);if(!parado){const e=demo?{st:0}:entrada(),n=Math.max(1,Math.ceil(dt/.011));for(let i=0;i<n;i++){Corrida.anda(J,dt/n,e);e.novo=false}}
    const c=camera(parado?0:dt),I=[{b:T.fundo,m:M.mov(...c.e),fundo:'fim'}];T.visiveis(I,c.s,demo?40:J.eu.fimT||J.fase==='conta'?40:14,[270,250,190,150][nivel]);Corrida.desenha(J,I,c,tj);
    const f=demo||J.eu.fimT||J.fase==='conta'?4:17;VP=N.pinta({vista,cam:c,luz:T.T.luz,piso:T.def.piso,foco:M.pt(T.quadro(c.s+f,0,0),[0,0,0]),raio:26,atlas,itens:I},nivel<2);
    if(!demo){if(modo==='corrida'){hud();const r=J.eu;Som.ronco(r.v,T.def.piso,r.h>.05,r.raspa||r.derrapa);if(r.pos<posAnt&&J.t>4&&r.pos){Som.toca('passou');const q=J.ordem[r.pos];if(q&&Math.random()<.3&&!bal)fala(q,sorte(['Volta aqui!','Ah, não!','Trapaça!','Espera eu!']))}else if(r.pos>posAnt&&J.t>4){const q=J.ordem[r.pos-2];if(q&&q.falas&&Math.random()<.6)fala(q,sorte(q.falas))}posAnt=r.pos;if(fimEm&&tj>fimEm)resultado()}else Som.ronco(0,0,1)}else Som.ronco(0,0,1);
    if(demo&&(J.eu.s>T.fim-20||tj>70)&&modo!=='oficina'){const k=modo;monta(D.pistas.filter((p,i)=>!i||(salvo.pos[D.pistas[i-1].id]||9)<=3).map(p=>p.id).sort(()=>Math.random()-.5)[0],true);modo=k}}
  function laco(t){requestAnimationFrame(laco);if(modo==='carrega'||!atlas||N.gl.isContextLost())return;const bruto=(t-ult)/1000;ult=t;const dt=Math.min(.05,Math.max(0,bruto));tj+=dt;
    if(!document.hidden&&bruto<.4&&!window.__fixo){lento=lento*.97+bruto*.03;if(lento>.027&&nivel<3&&tj>2){nivel++;lento=.012;mede()}}
    if(modo==='oficina'){if(fila.length)mini();quadroOficina(dt)}else quadroCorrida(dt)}
  tela.addEventListener('webglcontextlost',e=>e.preventDefault());tela.addEventListener('webglcontextrestored',()=>location.reload());
  async function inicio(){try{await Promise.race([Promise.all(['400 20px Shrikhand','500 20px Kanit','700 20px Kanit'].map(f=>document.fonts.load(f,'Aáç'))),new Promise(r=>setTimeout(r,3500))])}catch{}
    if(!N.liga(tela)){$('carregando').textContent='Este navegador está sem suporte a 3D (WebGL 2). Atualize o navegador ou ative a aceleração de vídeo para jogar.';return}
    atlas=N.textura(O.atlas());quintal=Pista.quintal();mede();somB();monta('vila',true);menu();requestAnimationFrame(laco)}
  window.__jogo={get J(){return J},get T(){return T},salvo,comeca,monta,get modo(){return modo},evento,nivel:n=>{nivel=n;mede()}};
  inicio();
})();
