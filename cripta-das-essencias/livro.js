// Livro de monstros: o que o jogador já encontrou, venceu e descobriu na prática.
// Carregado antes de jogo.js; quem chama encontrou, matou, imune, fraco e desenha é o motor.
{
const CHAVE = 'cripta_livro';
const $ = id => document.getElementById(id);
const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const COR = {fogo:'#f68b36', agua:'#5fc3f2', terra:'#d09a6c', ar:'#dff5f7', raio:'#ffe45c', luz:'#fff6c9', planta:'#8fdc62'};
const fichaDe = id => (tem(MONSTROS, id) && MONSTROS[id]) || (tem(CHEFES, id) && CHEFES[id]) || null;
const tiposBons = v => Array.isArray(v) ? [...new Set(v.filter(t => typeof t === 'string' && tem(TIPOS, t)))] : [];

// A cópia em memória vale mesmo quando o navegador não deixa guardar.
let notas = null, escolhido = null, imagem = null;
function leNotas() {
  if (notas) return notas;
  notas = {};
  let cru = null;
  try { cru = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
  if (cru && typeof cru === 'object' && !Array.isArray(cru)) for (const id of Object.keys(cru)) {
    const n = cru[id];
    if (!fichaDe(id) || !n || typeof n !== 'object') continue;
    notas[id] = {v:1, m:Number.isFinite(n.m) && n.m > 0 ? Math.floor(n.m) : 0, i:tiposBons(n.i), f:tiposBons(n.f)};
  }
  return notas;
}
function guarda() { try { localStorage.setItem(CHAVE, JSON.stringify(notas)); } catch {} }
function anota(id, muda) {
  if (!fichaDe(id)) return;
  const n = leNotas(), nova = !tem(n, id);
  if (nova) n[id] = {v:1, m:0, i:[], f:[]};
  if (muda?.(n[id]) || nova) guarda();
}
const viu = (campo, id, tipo) => { if (tem(TIPOS, tipo)) anota(id, n => !n[campo].includes(tipo) && n[campo].push(tipo)); };

// ---------- montagem ----------
function cria(tag, classe, texto) { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; }
function figura(id, conhecido) {
  const caixa = cria('span', 'fig' + (conhecido ? '' : ' oculto') + (tem(CHEFES, id) ? ' grande' : ''));
  let url = null;
  try { url = imagem?.(id); } catch {}
  if (url) { const i = cria('img'); i.alt = ''; i.src = url; caixa.append(i); } else caixa.append(cria('b', '', '?'));
  return caixa;
}
function reacoes(titulo, vistos, todos) {
  const linha = cria('div', 'reacao'), lista = cria('ul');
  linha.append(cria('h4', '', titulo), lista);
  const mostra = todos ? vistos.filter(t => todos.includes(t)) : vistos, faltam = todos ? todos.length - mostra.length : 1;
  for (const t of mostra) { const li = cria('li', '', TIPOS[t]); li.style.color = COR[t] || ''; lista.append(li); }
  for (let k = 0; k < faltam; k++) { const li = cria('li', 'falta', '?'); li.setAttribute('aria-label', 'ainda não visto'); lista.append(li); }
  if (!lista.children.length) lista.append(cria('li', 'falta', 'nada visto'));
  return linha;
}
function abrePagina(id) {
  const pag = $('livro-pagina'), f = id && fichaDe(id), n = f && tem(leNotas(), id) ? notas[id] : null;
  escolhido = f ? id : null;
  for (const b of $('livro-lista').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.monstro === escolhido);
  pag.scrollTop = 0;
  if (!f) { pag.replaceChildren(cria('p', 'branco', 'As páginas ainda estão em branco. Cada monstro que você encontrar na cripta aparece aqui.')); return; }
  const cabeca = cria('div', 'cabeca'), lado = cria('div');
  cabeca.append(figura(id, !!n), lado);
  lado.append(cria('h3', '', n ? f.nome : '???'));
  if (!n) { lado.append(cria('p', '', tem(CHEFES, id) ? 'Um chefe que você ainda não enfrentou.' : 'Um monstro que você ainda não encontrou.')); pag.replaceChildren(cabeca); return; }
  const dl = cria('dl');
  for (const [t, d] of [['Vida', f.vida], ['Derrotados', n.m]]) { const v = cria('div'); v.append(cria('dt', '', t), cria('dd', '', d ?? '?')); dl.append(v); }
  lado.append(dl);
  pag.replaceChildren(cabeca);
  if (f.texto) pag.append(cria('p', 'frase', f.texto));
  pag.append(reacoes('Fraco contra', n.f, tiposBons(FRAQUEZA[f.tipo])), reacoes('Imune a', n.i, Array.isArray(f.imune) ? tiposBons(f.imune) : null));
}
function secao(titulo, ids) {
  const s = cria('section'), grade = cria('div', 'grade');
  s.append(cria('h3', '', titulo), grade);
  for (const id of ids) {
    const conhecido = tem(notas, id), b = cria('button');
    b.type = 'button'; b.dataset.monstro = id;
    b.append(figura(id, conhecido), cria('span', 'nome', conhecido ? fichaDe(id).nome : '???'));
    b.addEventListener('click', () => abrePagina(id));
    b.addEventListener('focus', () => { if (escolhido !== id) abrePagina(id); });
    grade.append(b);
  }
  return s;
}

window.Livro = {
  encontrou(id) { anota(id); },
  matou(id) { anota(id, n => ++n.m); },
  imune(id, tipo) { viu('i', id, tipo); },
  fraco(id, tipo) { viu('f', id, tipo); },
  desenha(imagemDe) {
    if (typeof imagemDe === 'function') imagem = imagemDe;
    leNotas();
    const monstros = Object.keys(MONSTROS), chefes = Object.keys(CHEFES), todos = [...monstros, ...chefes];
    $('livro-n').textContent = `${todos.filter(id => tem(notas, id)).length} de ${todos.length}`;
    $('livro-lista').replaceChildren(secao('Monstros', monstros), secao('Chefes', chefes));
    $('livro-lista').scrollTop = 0;
    abrePagina(escolhido && tem(notas, escolhido) ? escolhido : todos.find(id => tem(notas, id)));
  }
};
}
