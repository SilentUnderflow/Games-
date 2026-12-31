// Página inicial: jogo do dia, categorias e últimos jogos. Tudo roda no aparelho de quem visita.
(() => {
  const $ = id => document.getElementById(id), GUARDA = 'jogai_ultimos';
  const ler = () => { try { const l = JSON.parse(localStorage.getItem(GUARDA)); return Array.isArray(l) ? l : []; } catch { return []; } };

  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[data-jogo]');
    if (!a) return;
    const p = a.dataset.jogo;
    try { localStorage.setItem(GUARDA, JSON.stringify([p, ...ler().filter(x => x !== p)].slice(0, 3))); } catch {}
  });
  if (!window.JOGOS || !$('dia')) return;

  // O jogo muda à meia-noite do relógio da pessoa e segue a ordem de assets/jogos.js.
  const numero = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const doDia = n => JOGOS[n % JOGOS.length];
  let mostrado = -1;
  function dia() {
    const agora = new Date(), n = numero(agora);
    const min = Math.ceil((new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1) - agora) / 6e4), h = Math.floor(min / 60);
    $('dia-troca').textContent = 'Troca em ' + (h ? h + ' h' + (min % 60 ? ' ' + min % 60 + ' min' : '') : min + ' min');
    if (n === mostrado) return;
    mostrado = n;
    const j = doDia(n), url = './' + j.p + '/index.html';
    $('dia-nome').textContent = j.n; $('dia-frase').textContent = j.f;
    $('dia-dica').textContent = j.d[Math.floor(n / JOGOS.length) % j.d.length];
    $('dia-capa').firstElementChild.src = './assets/capa-' + j.c + '.jpg';
    for (const id of ['dia-capa', 'dia-jogar']) { $(id).href = url; $(id).dataset.jogo = j.p; }
    $('dia-como').href = './sobre/' + j.p + '.html';
    $('dia-amanha').textContent = 'Amanhã: ' + doDia(n + 1).n;
  }
  dia(); setInterval(dia, 3e4);

  document.querySelectorAll('[data-filtro]').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filtro;
    document.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.grupo').forEach(g => {
      let tem = false;
      g.querySelectorAll('.jogo').forEach(c => { const v = f === 'todos' || c.dataset.cat.split(' ').includes(f); c.hidden = !v; tem = tem || v; });
      g.hidden = !tem;
    });
  }));

  function ultimos() {
    const l = ler().map(p => JOGOS.find(j => j.p === p)).filter(Boolean), ul = $('ultimos').querySelector('ul');
    $('ultimos').hidden = !l.length;
    ul.replaceChildren(...l.map(j => {
      const li = document.createElement('li'), a = document.createElement('a'), i = document.createElement('img');
      a.href = './' + j.p + '/index.html'; a.dataset.jogo = j.p; i.src = './assets/capa-' + j.c + '.jpg'; i.alt = '';
      a.append(i, j.n); li.append(a); return li;
    }));
  }
  ultimos(); addEventListener('pageshow', ultimos);
})();
