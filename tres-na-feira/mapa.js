/* Cenários: a banca da abertura e a trilha do mapa. */
'use strict';

const BAIRROS = [
  { nome: 'Feira da Praça', chao: '#2f8f49', luz: '#43a85d', itens: ['arvore', 'banca', 'arvore', 'banco'] },
  { nome: 'Feira da Praia', chao: '#f2c879', luz: '#f8d996', itens: ['coqueiro', 'guardasol', 'coqueiro', 'onda'] },
  { nome: 'Feira da Serra', chao: '#b4532f', luz: '#c96a41', itens: ['morro', 'araucaria', 'casa', 'araucaria'] },
  { nome: 'Feira da Noite', chao: '#1a2258', luz: '#27327a', itens: ['bancaluz', 'lampada', 'casaluz', 'lampada'] }
];

const banquinha = (a, b, fundo) => `<path d="M-38 0V-50H38V0" fill="${fundo}"/><path d="M-46 -26H46V0H-46Z" fill="#c98643"/><path d="M-46 -26H46V-19H-46Z" fill="#e9b271"/>
  ${[-32, -11, 11, 32].map((x, i) => `<circle cx="${x}" cy="-30" r="9" fill="${['#f0402c', '#ffc21a', '#7a35b8', '#ff8a14'][i]}"/>`).join('')}
  <path d="M-50 -58L-40 -84H40L50 -58Z" fill="${a}"/><path d="M-30 -58L-24 -84H-8L-10 -58ZM10 -58L8 -84H24L30 -58Z" fill="${b}"/>
  ${[-40, -20, 0, 20, 40].map((x, i) => `<path d="M${x - 10} -58h20a10 10 0 0 1-20 0Z" fill="${i % 2 ? b : a}"/>`).join('')}`;
const casinha = (parede, telha, janela) => `<path d="M-30 0V-40H30V0Z" fill="${parede}"/><path d="M-38 -38L0 -68L38 -38Z" fill="${telha}"/><path d="M-8 0V-24H8V0Z" fill="${telha}"/><path d="M-24 -30h11v11h-11ZM13 -30h11v11h-11Z" fill="${janela}"/>`;

const ITENS = {
  arvore: `<path d="M-6 0V-34H6V0Z" fill="#6d3f17"/><circle cx="-16" cy="-44" r="21" fill="#1c6b33"/><circle cx="16" cy="-46" r="23" fill="#1c6b33"/><circle cy="-64" r="25" fill="#237d3d"/>${[[-18, -46], [10, -40], [2, -68], [22, -56], [-12, -72]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#ff8a14"/>`).join('')}`,
  banca: banquinha('#e2281d', '#fff6e0', '#14552a'),
  bancaluz: banquinha('#ffd400', '#e2281d', '#fff0a8'),
  banco: `<path d="M-30 0V-16M30 0V-16" stroke="#123f22" stroke-width="6"/><path d="M-38 -20H38V-13H-38ZM-38 -34H38V-27H-38Z" fill="#e9b271"/>`,
  coqueiro: `<path d="M-6 0C-4 -30 0 -52 10 -74L17 -71C9 -50 6 -28 6 0Z" fill="#8a5a2b"/>${[-160, -120, -60, -20, 20, 165].map(a => `<path d="M0 0C14 -14 36 -14 48 2C32 -4 16 -2 0 0Z" fill="#1f8a3d" transform="translate(13 -74) rotate(${a})"/>`).join('')}<circle cx="10" cy="-68" r="6" fill="#5d3a18"/><circle cx="19" cy="-67" r="6" fill="#5d3a18"/>`,
  guardasol: `<path d="M0 0V-60" stroke="#fff" stroke-width="5"/><path d="M-44 -44A44 40 0 0 1 44 -44Z" fill="#e2281d"/><path d="M-24 -44A24 40 0 0 1 24 -44Z" fill="#fff6e0"/><path d="M-8 -44A8 40 0 0 1 8 -44Z" fill="#e2281d"/><path d="M20 0L50 -14V-6L26 6Z" fill="#1a7fd6"/>`,
  onda: `<ellipse rx="66" ry="20" cy="-14" fill="#1a9ed0"/><path d="M-46 -16q11 -10 23 0t23 0t23 0t23 0" stroke="#d8f3fb" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  morro: `<path d="M-70 0C-50 -50 -26 -72 -6 -70C20 -66 48 -36 70 0Z" fill="#7d3218"/><path d="M-6 -70C6 -52 -8 -34 4 -16C10 -4 4 0 0 0H70C48 -36 20 -66 -6 -70Z" fill="#6a2812"/>`,
  araucaria: `<path d="M-5 0V-66H5V0Z" fill="#4e2a10"/><path d="M-36 -66Q0 -50 36 -66Q20 -84 0 -84T-36 -66ZM-24 -46Q0 -34 24 -46Q12 -58 0 -58T-24 -46Z" fill="#1d6b34"/>`,
  casa: casinha('#fff6e0', '#1a7fd6', '#ffd400'),
  casaluz: casinha('#3c4aa0', '#0d1338', '#ffe88a'),
  lampada: `<path d="M0 0V-62" stroke="#0d1338" stroke-width="6"/><circle cy="-68" r="26" fill="#ffe88a" opacity=".22"/><circle cy="-68" r="11" fill="#ffe88a"/>`
};

function trilha(W, progresso, atual) {
  const PASSO = 108, TOPO = 130, POR = 10, HB = TOPO + PASSO * POR, H = HB * 4 + 60;
  const amp = Math.min(W * .3, 230), rnd = Motor.sorteador(11);
  const nos = FASES.map((f, i) => ({ x: W / 2 + Math.sin(i * .95) * amp, y: Math.floor(i / POR) * HB + TOPO + 40 + (i % POR) * PASSO }));
  let s = '';
  BAIRROS.forEach((b, k) => {
    const y = k * HB;
    s += `<rect x="0" y="${y}" width="${W}" height="${HB + 60}" fill="${b.chao}"/>`;
    for (let i = 0; i < W / 40; i++) s += `<ellipse cx="${(rnd() * W).toFixed()}" cy="${(y + 40 + rnd() * (HB - 60)).toFixed()}" rx="${(30 + rnd() * 60).toFixed()}" ry="${(10 + rnd() * 14).toFixed()}" fill="${b.luz}"/>`;
  });
  let d = `M${nos[0].x.toFixed(1)} ${nos[0].y}`;
  for (let i = 1; i < nos.length; i++) { const a = nos[i - 1], b = nos[i], m = (a.y + b.y) / 2; d += `C${a.x.toFixed(1)} ${m} ${b.x.toFixed(1)} ${m} ${b.x.toFixed(1)} ${b.y}`; }
  s += `<path d="${d}" fill="none" stroke="#0a2f5c" stroke-opacity=".25" stroke-width="52" stroke-linecap="round" transform="translate(0 7)"/><path d="${d}" fill="none" stroke="#fff6e0" stroke-width="50" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3a4654" stroke-width="30" stroke-dasharray="7 13"/><path d="${d}" fill="none" stroke="#fff6e0" stroke-width="10"/>`;
  /* enfeites longe do caminho, de cima para baixo para ficarem na ordem certa */
  const postos = [];
  for (let y = 120; y < H - 20; y += 74) for (let t = 0; t < Math.ceil(W / 260); t++) {
    const x = 40 + rnd() * (W - 80), yy = y + rnd() * 50, k = Math.min(3, Math.floor(yy / HB));
    if (yy - k * HB < 190 && Math.abs(x - W / 2) < 210) continue;
    if (nos.some((n, i) => Math.hypot(n.x - x, (n.y - yy + 34) * .8) < 96 || (nos[i + 1] && Math.hypot((n.x + nos[i + 1].x) / 2 - x, (n.y + PASSO / 2 - yy + 34) * .8) < 88))) continue;
    if (postos.some(p => Math.hypot(p.x - x, p.y - yy) < 105)) continue;
    postos.push({ x, y: yy, k });
  }
  postos.sort((a, b) => a.y - b.y).forEach((p, i) => { const it = BAIRROS[p.k].itens; s += `<g transform="translate(${p.x.toFixed()} ${p.y.toFixed()})">${ITENS[it[i % it.length]]}</g>`; });
  let h = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  BAIRROS.forEach((b, k) => { h += `<h3 class="bairro" style="top:${k * HB + 34}px">${b.nome}</h3>`; });
  FASES.forEach((f, i) => {
    const n = i + 1, p = progresso[n], solta = n <= atual;
    h += `<button class="no${n === atual && !p ? ' atual' : ''}${f.dificil ? ' dificil' : ''}" data-fase="${n}" style="left:${nos[i].x.toFixed(1)}px;top:${nos[i].y}px" ${solta ? '' : 'disabled'} aria-label="Fase ${n}${f.dificil ? ', difícil' : ''}${p ? ', ' + p.e + ' de 3 estrelas' : solta ? '' : ', trancada'}">${solta ? n : svg('cadeado')}${p ? `<span class="est">${[1, 2, 3].map(e => svg('estrela', e <= p.e ? '' : 'vazia')).join('')}</span>` : ''}</button>`;
  });
  return { h, H, nos };
}

function bancaAbertura() {
  const caixa = (x, y, fr, preco) => {
    let s = `<g transform="translate(${x} ${y})"><path d="M6 -8H214L204 40H16Z" fill="#4a2a10"/>`;
    for (const [n, yy, x0] of [[3, -74, 47], [4, -46, 24], [5, -14, 2]]) for (let i = 0; i < n; i++) s += `<g transform="translate(${x0 + i * 42} ${yy}) scale(.5) rotate(${((i * 37 + n * 23) % 40) - 20} 50 50)">${FRUTAS[fr]}</g>`;
    s += `<path d="M0 26H220L210 122H10Z" fill="#6d3f17"/><path d="M4 30H216L213 56H7Z" fill="#e0a25c"/><path d="M8 62H212L209 88H11Z" fill="#d18f49"/><path d="M12 94H208L206 118H14Z" fill="#c47f3a"/>
      <g transform="rotate(-4 110 74)"><rect x="52" y="44" width="116" height="58" rx="5" fill="#ffd400" stroke="#c3150f" stroke-width="5"/><text x="110" y="84" text-anchor="middle" font-family="Grandstander,Trebuchet MS,sans-serif" font-weight="800" font-size="28" fill="#c3150f">${preco}</text></g></g>`;
    return s;
  };
  const cx = [], pre = ['leve 3!', 'doce', 'fresca', 'no pé', 'madura', 'leve 3!', 'da roça', 'provou?'];
  for (let i = 0; i < 8; i++) cx.push(caixa(-120 + i * 232 - 116, 96, [4, 1, 3, 5, 0, 2, 1, 4][i], pre[i]));
  for (let i = 0; i < 8; i++) cx.push(caixa(-120 + i * 232, 270, [2, 0, 4, 2, 1, 3, 0, 5][i], pre[(i + 3) % 8]));
  return `<svg viewBox="0 0 1500 400" preserveAspectRatio="xMidYMax slice"><path d="M-200 130H1700V400H-200Z" fill="#0a4f97"/>${cx.join('')}<path d="M-200 386H1700V400H-200Z" fill="#6d3f17"/></svg>`;
}
