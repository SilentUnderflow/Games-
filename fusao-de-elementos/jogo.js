// Tudo o que as páginas dividem: progresso salvo, menu, som, avisos, janelas e a bancada de mistura.
window.Jogo = (function(){
  'use strict';
  const BASE = ['fogo','agua','terra','ar'];
  const IDS = Object.keys(ELEMENTOS);
  const DICAS = {facil:3, medio:1, dificil:0};
  const NIVEL = {facil:'Fácil', medio:'Médio', dificil:'Difícil'};
  const $ = id => document.getElementById(id);
  const nome = id => ELEMENTOS[id].nome;
  const icone = id => '<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">'+(ICONES[id]||'')+'</svg>';
  const produto = chave => RECEITAS[chave].replace('EXPLODE:','');
  const chaveDe = (a,b) => [a,b].sort().join('+');

  // ---- Progresso (as chaves são as mesmas da primeira versão, para ninguém perder o que já fez) ----
  const ler = (k,padrao)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?padrao:v; }catch(e){ return padrao; } };
  const gravar = (k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  const lista = (v,vale)=> new Set((Array.isArray(v)?v:[]).filter(vale));
  const est = {};

  function carregar(d){
    est.itens = lista(d.itens, id=>ELEMENTOS[id]); BASE.forEach(id=>est.itens.add(id));
    est.liberados = lista(d.liberados, id=>est.itens.has(id));      // vieram do botão "Liberar todos", não de uma mistura
    est.receitas = lista(d.receitas, k=>RECEITAS[k]);
    est.conquistas = lista(d.conquistas, id=>CONQUISTAS.some(c=>c.id===id));
    est.explodiu = !!d.explodiu; est.mudo = !!d.mudo;
    est.historico = Array.isArray(d.historico)?d.historico:[];
    est.desafio = d.desafio || null;
    virarDia();
  }
  const doNavegador = ()=>({itens:ler('fusao_elementos_v1',[]), liberados:ler('fusao_liberados_v1',[]), receitas:ler('fusao_recipes_v1',[]),
    conquistas:ler('fusao_achievements_v1',[]), explodiu:ler('fusao_explosion_v1',0), mudo:ler('fusao_mute_v1',0),
    historico:ler('fusao_history_v1',[]), desafio:ler('fusao_challenge_v1',null)});
  const paraSalvar = ()=>({itens:[...est.itens], liberados:[...est.liberados], receitas:[...est.receitas], conquistas:[...est.conquistas],
    explodiu:est.explodiu?1:0, mudo:est.mudo?1:0, historico:est.historico, desafio:est.desafio});
  function salvar(){
    const d = paraSalvar();
    gravar('fusao_elementos_v1',d.itens); gravar('fusao_liberados_v1',d.liberados); gravar('fusao_recipes_v1',d.receitas);
    gravar('fusao_achievements_v1',d.conquistas); gravar('fusao_explosion_v1',d.explodiu); gravar('fusao_mute_v1',d.mudo);
    gravar('fusao_history_v1',d.historico); gravar('fusao_challenge_v1',d.desafio);
  }
  const conquistados = ()=>[...est.itens].filter(id=>!est.liberados.has(id));

  // ---- Desafio do dia ----
  function dia(atras){ const d=new Date(); d.setDate(d.getDate()-(atras||0));
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function sorteioDoDia(){
    let h=2166136261; for(const c of dia()) h=Math.imul(h^c.charCodeAt(0),16777619);
    h=Math.imul(h^(h>>>15),2246822507); h=(h^(h>>>13))>>>0;
    const opcoes = IDS.filter(id=>!BASE.includes(id));
    return opcoes[h%opcoes.length];
  }
  // Vira o dia: guarda o desafio anterior no histórico e abre o de hoje. Ter o item na coleção não resolve o desafio.
  function virarDia(){
    const v = est.desafio, hoje = dia();
    if(v && v.date===hoje && ELEMENTOS[v.target]) return false;
    if(v && v.date && v.date!==hoje) est.historico = est.historico.concat({date:v.date, difficulty:v.difficulty, solved:v.solved, hintsUsed:v.hintsUsed}).slice(-14);
    est.desafio = {date:hoje, difficulty:(v&&NIVEL[v.difficulty])?v.difficulty:'facil', hintsUsed:0, solved:false, target:sorteioDoDia(),
      streak:(v&&v.streak)||0, lastSolvedDate:(v&&v.lastSolvedDate)||null};
    salvar(); return true;
  }
  const sequencia = ()=>{ const d=est.desafio; return d.lastSolvedDate===dia()||d.lastSolvedDate===dia(1) ? d.streak||0 : 0; };
  function resolverDesafio(){
    const d=est.desafio, s=sequencia();
    d.solved=true; if(d.lastSolvedDate!==dia()) d.streak=s+1; d.lastSolvedDate=dia();
  }
  function dicas(alvo){
    const receita = id => { const k=Object.keys(RECEITAS).find(k=>produto(k)===id); return k&&k.split('+'); };
    const [a,b] = receita(alvo), fundo = receita(a)?a:receita(b)?b:null;
    const out = ['Um dos ingredientes é '+nome(a)+'.', 'O outro ingrediente é '+(a===b?nome(b)+' de novo':nome(b))+'.'];
    if(fundo){ const [x,y]=receita(fundo); out.push(nome(fundo)+' vem de '+nome(x)+' + '+nome(y)+'.'); }
    else out.push('Os dois ingredientes são elementos básicos.');
    return out;
  }

  // ---- Som ----
  let audio=null;
  function bip(freq,dur,tipo,vol,espera){
    if(est.mudo) return;
    try{
      audio = audio || new (window.AudioContext||window.webkitAudioContext)();
      const t=audio.currentTime+(espera||0), o=audio.createOscillator(), g=audio.createGain();
      o.frequency.value=freq; o.type=tipo||'sine'; g.gain.setValueAtTime(vol||.15,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t+dur+.02);
    }catch(e){}
  }
  const som = {
    novo(){ bip(990,.12); bip(1320,.18,0,0,.1); }, raro(){ [784,988,1175,1568].forEach((f,i)=>bip(f,.25,'triangle',.18,i*.11)); },
    bom(){ bip(660,.15); }, explosao(){ bip(120,.3,'sawtooth',.25); }, falha(){ bip(200,.2,'square',.1); },
    conquista(){ bip(660,.12,'triangle',.15,.25); bip(880,.22,'triangle',.15,.37); }
  };

  // ---- Avisos e janelas ----
  function aviso(ic,titulo,texto){
    const el=document.createElement('div'); el.className='aviso';
    el.innerHTML=icone(ic)+'<div><b>'+titulo+'</b>'+texto+'</div>';
    // Dentro da janela aberta, senão ela cobre o aviso.
    const pai=document.querySelector('dialog[open]')||document.body;
    let caixa=pai.querySelector(':scope > .avisos');
    if(!caixa){ caixa=document.createElement('div'); caixa.className='avisos'; caixa.setAttribute('role','status'); pai.appendChild(caixa); }
    caixa.appendChild(el); setTimeout(()=>el.remove(),4500);
  }
  function janela(html,classe,aoFechar){
    const d=document.createElement('dialog'); d.className=classe||''; d.innerHTML=html;
    document.body.appendChild(d);
    d.addEventListener('click',e=>{ const b=e.target.closest('[data-fechar]'); if(b||e.target===d) d.close(b?b.dataset.fechar:''); });
    d.addEventListener('close',()=>{
      const c=d.querySelector('.avisos'); if(c) document.body.appendChild(c);
      d.remove(); if(aoFechar) aoFechar(d.returnValue);
    });
    d.showModal(); return d;
  }
  function confirmar(titulo,texto,botao,fazer){
    janela('<h2>'+titulo+'</h2><p>'+texto+'</p><div class="linha"><button class="botao fraco" data-fechar="" autofocus>Cancelar</button><button class="botao perigo" data-fechar="sim">'+botao+'</button></div>','',
      r=>{ if(r==='sim') fazer(); });
  }
  function mostrarDescoberta(id,chave,resolveu){
    const raro=ELEMENTOS[id].raro, [a,b]=chave.split('+');
    const abre=Object.keys(RECEITAS).filter(k=>{ const p=k.split('+'); return p.includes(id)&&p.every(x=>est.itens.has(x))&&!est.receitas.has(k); }).length;
    janela('<div class="achado">'+icone(id)+'</div><p class="tipo">'+(raro?'Item raro!':'Novo elemento')+'</p><h2>'+nome(id)+'</h2>'+
      '<p class="conta">'+icone(a)+nome(a)+' <span>+</span> '+icone(b)+nome(b)+'</p>'+
      (resolveu?'<p class="certo">Era o desafio do dia. Você acertou!</p>':'')+
      (abre?'<p>Com ele, você já pode fazer '+(abre===1?'mais 1 mistura':'mais '+abre+' misturas')+' com o que tem.</p>':'')+
      '<button class="botao" data-fechar="" autofocus>Continuar</button>', 'descoberta'+(raro?' raro':''));
  }
  function conferirConquistas(){
    const meus=new Set(conquistados());
    const s={total:meus.size, maximo:IDS.length, tem:id=>meus.has(id), receitas:est.receitas.size, sequencia:sequencia(), explodiu:est.explodiu};
    const novas=CONQUISTAS.filter(c=>!est.conquistas.has(c.id)&&c.ok(s));
    novas.forEach(c=>{ est.conquistas.add(c.id); aviso(c.icone,'Conquista: '+c.nome,c.desc); });
    if(novas.length){ salvar(); som.conquista(); }
  }

  // ---- Topo e menu ----
  const PAGINAS=[['index','index.html','Jogar','ui_frasco'],['desafio','desafio.html','Desafio','ui_alvo'],['inverso','inverso.html','Inverso','ui_inverso'],['colecao','colecao.html','Coleção','ui_trofeu']];
  function topo(){
    const atual=document.body.dataset.pagina;
    $('topo').innerHTML='<div class="marca">'+icone('ui_frasco')+'<b>Fusão de Elementos</b><button id="somBtn" class="redondo"></button></div><nav>'+
      PAGINAS.map(([id,url,txt,ic])=>'<a href="'+url+'"'+(id===atual?' aria-current="page"':'')+'>'+icone(ic)+'<span>'+txt+'</span>'+(id==='desafio'&&!est.desafio.solved?'<i title="Desafio de hoje pendente"></i>':'')+'</a>').join('')+'</nav>';
    const b=$('somBtn');
    b.innerHTML=icone(est.mudo?'ui_mudo':'ui_som'); b.setAttribute('aria-label',est.mudo?'Ligar o som':'Desligar o som');
    b.onclick=()=>{ est.mudo=!est.mudo; salvar(); topo(); $('somBtn').focus(); if(!est.mudo) som.bom(); };
  }

  // ---- Bancada: coleção com busca e filtros + barra fixa com os dois espaços ----
  // opcoes: botao (texto), aoCombinar(chave,bancada), pronto() (se dá para jogar), resultado (id fixo à direita)
  function bancada(raiz,opcoes){
    let a=null, b=null, saida=opcoes.resultado||null, filtro='todos', novoId=null;
    raiz.innerHTML='<div class="busca">'+icone('ui_lupa')+'<input id="busca" type="search" placeholder="Buscar elemento" aria-label="Buscar elemento" autocomplete="off"></div>'+
      '<div class="filtros"></div><div class="grade"></div>'+
      '<div class="barra"><div class="recado"></div><div class="espacos"><button class="espaco"></button><span>+</span><button class="espaco"></button><span>=</span><div class="espaco saida"></div>'+
      '<button class="botao combinar">'+opcoes.botao+'</button></div><div class="msg" role="status">Toque em dois elementos. Para repetir o mesmo, toque nele duas vezes.</div></div>';
    const q=s=>raiz.querySelector(s), [ea,eb]=raiz.querySelectorAll('button.espaco'), busca=q('#busca'), grade=q('.grade');
    const semAcento=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

    function desenhar(){
      q('.filtros').innerHTML='<button data-f="todos" aria-pressed="'+(filtro==='todos')+'">Todos <b>'+est.itens.size+'/'+IDS.length+'</b></button>'+
        Object.entries(CATEGORIAS).map(([k,c])=>'<button data-f="'+k+'" aria-pressed="'+(filtro===k)+'">'+icone(c.icone)+c.nome+' <b>'+c.ids.filter(id=>est.itens.has(id)).length+'/'+c.ids.length+'</b></button>').join('');
      const t=semAcento(busca.value.trim());
      const ids=[...est.itens].filter(id=>(filtro==='todos'||CATEGORIAS[filtro].ids.includes(id))&&semAcento(nome(id)).includes(t));
      grade.innerHTML=ids.map(id=>'<button data-id="'+id+'" class="carta'+(ELEMENTOS[id].raro?' raro':'')+(id===novoId?' novo':'')+(id===a||id===b?' marcada':'')+'">'+icone(id)+'<span>'+nome(id)+'</span>'+(a===id&&b===id?'<em>×2</em>':'')+'</button>').join('')||
        '<p class="vazio">Nenhum elemento seu combina com essa busca.</p>';
      barra();
    }
    function barra(){
      [[ea,a],[eb,b]].forEach(([el,id])=>{ el.innerHTML=id?icone(id):'?'; el.classList.toggle('cheio',!!id); el.setAttribute('aria-label',id?'Tirar '+nome(id):'Espaço vazio'); });
      q('.saida').innerHTML=saida==='nada'?'✕':saida?icone(saida):'?';
      q('.combinar').disabled=!(a&&b)||(opcoes.pronto&&!opcoes.pronto());
      const r=opcoes.recado?opcoes.recado():''; q('.recado').innerHTML=r; q('.recado').hidden=!r;
    }
    // Troca só as marcações, para a grade não perder o foco nem a rolagem a cada toque.
    function marcar(){
      grade.querySelectorAll('.carta').forEach(c=>{ const id=c.dataset.id; c.classList.toggle('marcada',id===a||id===b);
        const x=c.querySelector('em'); if(a===id&&b===id){ if(!x) c.insertAdjacentHTML('beforeend','<em>×2</em>'); } else if(x) x.remove(); });
      barra();
    }
    grade.onclick=e=>{ const c=e.target.closest('.carta'); if(!c) return; const id=c.dataset.id;
      if(!opcoes.resultado) saida=null;
      if(!a) a=id; else if(!b) b=id; else { a=id; b=null; } marcar(); };
    ea.onclick=()=>{ a=null; marcar(); }; eb.onclick=()=>{ b=null; marcar(); };
    q('.filtros').onclick=e=>{ const f=e.target.closest('button'); if(f){ filtro=f.dataset.f; desenhar(); q('[data-f="'+filtro+'"]').focus(); } };
    busca.oninput=desenhar;
    q('.combinar').onclick=()=>{ if(!a||!b) return; const k=chaveDe(a,b); a=b=null; opcoes.aoCombinar(k,eu); desenhar(); };
    const eu={
      desenhar, el:q('.barra'),
      msg(t,c){ const m=q('.msg'); m.textContent=t; m.className='msg '+(c||''); },
      saida(id){ saida=id; opcoes.resultado=opcoes.fixa?id:null; barra(); },
      novo(id){ novoId=id; if(id){ filtro='todos'; busca.value=''; } },
      limpar(){ a=b=null; saida=null; novoId=null; desenhar(); },
      tremer(){ const el=q('.barra'); el.classList.remove('treme'); void el.offsetWidth; el.classList.add('treme'); },
      faiscas(cores,n){ for(let i=0;i<n;i++){ const p=document.createElement('i'), g=Math.random()*6.28, d=40+Math.random()*70; p.className='faisca';
        p.style.cssText='--dx:'+Math.cos(g)*d+'px;--dy:'+Math.sin(g)*d+'px;background:'+cores[i%cores.length]; q('.barra').appendChild(p); setTimeout(()=>p.remove(),750); } }
    };
    desenhar(); return eu;
  }

  // Mistura de verdade, usada em Jogar e no Desafio.
  function misturar(chave,banca,depois){
    virarDia();
    const receita=RECEITAS[chave];
    if(!receita){ som.falha(); banca.novo(null); banca.saida('nada'); banca.msg('Não reagiu. Tente outra dupla.'); banca.tremer(); return; }
    const explode=receita.startsWith('EXPLODE:'), id=produto(chave), novo=!est.itens.has(id)||est.liberados.has(id), raro=ELEMENTOS[id].raro;
    est.itens.add(id); est.liberados.delete(id); est.receitas.add(chave); if(explode) est.explodiu=true;
    const resolveu=id===est.desafio.target&&!est.desafio.solved;
    if(resolveu) resolverDesafio();
    salvar(); banca.novo(novo?id:null); banca.saida(id);
    if(explode){ som.explosao(); banca.tremer(); banca.faiscas(['#ff6b35','#ff3b3b','#ffd23f'],20); }
    else if(novo&&raro){ som.raro(); banca.faiscas(['#ffe9a8','#ffffff','#ffd700'],26); }
    else if(novo||resolveu){ som.novo(); banca.faiscas(['#8ab4f8','#c792ea','#ffffff'],14); }
    else som.bom();
    banca.msg((explode?'Reação explosiva! ':'')+(novo?'Novo: ':'Você já tinha: ')+nome(id)+(resolveu?'. Era o desafio do dia!':''), explode?'boom':'bom');
    topo();
    setTimeout(()=>{
      if(novo) mostrarDescoberta(id,chave,resolveu);
      else if(resolveu) aviso('ui_alvo','Desafio do dia resolvido','O item escondido era '+nome(id)+'.');
      conferirConquistas(); if(depois) depois();
    }, novo?450:0);
  }

  // ---- Início ----
  function iniciar(montar){
    carregar(doNavegador()); topo();
    let redesenhar=montar(est)||(()=>{});
    conferirConquistas();
    const hot=window.claude&&window.claude.hot;
    if(hot&&hot.snapshot) hot.snapshot(paraSalvar);
    // Se a página recarregar por causa de uma versão nova, volta ao ponto em que estava.
    if(hot&&hot.ready) hot.ready(d=>{ if(d&&Array.isArray(d.itens)){ carregar(d); salvar(); topo(); redesenhar(); } });
    const atualizar=()=>{ carregar(doNavegador()); topo(); redesenhar(); };
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&virarDia()){ topo(); redesenhar(); } });
    window.addEventListener('pageshow',e=>{ if(e.persisted) atualizar(); });
    window.addEventListener('storage',atualizar);
  }

  return {BASE,IDS,DICAS,NIVEL,$,nome,icone,produto,est,salvar,conquistados,sequencia,dicas,som,confirmar,topo,bancada,misturar,iniciar};
})();
