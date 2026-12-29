// Todos os desenhos do jogo, em SVG escrito à mão. Nada de emoji nem de imagem externa.
const INK = '#3a1a2e';
const svg = (vb, dentro, cls = '') => `<svg ${cls === 'pes' ? 'preserveAspectRatio="xMidYMax meet" ' : ''}viewBox="${vb}" class="${cls}" aria-hidden="true">${dentro}</svg>`;
const tr = (l = 2.6) => `stroke="${INK}" stroke-width="${l}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- comida (64 x 64). --a e --b mudam conforme o ponto ----------
const COMIDA = {
  pastelC: `<path d="M6 44C6 22 20 10 34 10s25 12 25 31c0 4-3 6-7 6H12c-4 0-6-1-6-3z" fill="var(--a)" ${tr()}/>
    <path d="M9 42c3-15 13-24 25-24s19 9 21 22" fill="none" stroke="var(--b)" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>
    <path d="M24 30c5-4 12-4 16 0M22 37c8-3 16-3 22 0" fill="none" stroke="var(--b)" stroke-width="3" stroke-linecap="round"/>
    <path d="M10 47c6 6 36 6 44 0" fill="#9c3b22" ${tr()}/>`,
  pastelQ: `<rect x="7" y="16" width="50" height="33" rx="6" fill="var(--a)" ${tr()}/>
    <rect x="12" y="21" width="40" height="23" rx="3" fill="none" stroke="var(--b)" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>
    <path d="M22 30c4-3 9-3 12 0M28 37c4-2 9-2 13 0" fill="none" stroke="var(--b)" stroke-width="3" stroke-linecap="round"/>
    <path d="M36 47h18v5c0 3-4 3-4 0 0 7-6 7-6 1 0 3-5 3-5 0z" fill="#ffd84a" ${tr(2.2)}/>`,
  coxinha: `<path d="M33 6c4 9 20 20 20 34 0 11-9 17-21 17s-21-6-21-17C11 27 29 17 33 6z" fill="var(--a)" ${tr()}/>
    <path d="M19 36c1-6 6-11 9-14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 28h.1M44 38h.1M34 40h.1M26 47h.1M40 49h.1M31 32h.1" stroke="var(--b)" stroke-width="4" stroke-linecap="round"/>`,
  pdq: `<ellipse cx="32" cy="36" rx="25" ry="20" fill="var(--a)" ${tr()}/>
    <path d="M18 31c2-5 7-8 12-8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
    <path d="M34 27l5 4-3 4M44 38l-5 3M24 41l5 3" fill="none" stroke="var(--b)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  churros: `<path d="M13 52L46 12c3-4 11 2 8 6L22 58c-4 4-12-2-9-6z" fill="var(--a)" ${tr()}/>
    <path d="M20 50l27-33M25 54l27-33" fill="none" stroke="var(--b)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 14c3-6 15 2 9 8-3 3-5 1-6 4s-5 0-3-3-3-5 0-9z" fill="#7a3a16" ${tr(2.2)}/>`,
  burger: `<path d="M7 34c0-9 10-14 25-14s25 5 25 14-9 13-25 13S7 43 7 34z" class="carne" fill="var(--a)" ${tr()}/>
    <path d="M18 29l8 8M29 26l10 11M41 26l7 7" stroke="var(--b)" stroke-width="3.4" stroke-linecap="round"/>`,
  pao: `<path d="M6 36C6 20 18 12 32 12s26 8 26 24c0 3-2 4-5 4H11c-3 0-5-1-5-4z" fill="#efa84c" ${tr()}/>
    <path d="M9 46h46c0 6-4 9-9 9H18c-5 0-9-3-9-9z" fill="#efa84c" ${tr()}/>
    <path d="M22 22h.1M32 19h.1M42 23h.1M28 28h.1M39 30h.1" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>`,
  presunto: `<path d="M10 26c4-14 24-16 36-8s10 26-2 32-22 0-28-6-8-12-6-18z" fill="#ff9fae" ${tr()}/>
    <path d="M19 28c5-7 15-8 21-4M22 40c5 4 12 5 17 2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`,
  queijo: `<path d="M6 34L44 12c8 1 14 8 14 17v5z" fill="#ffe27a" ${tr()}/><path d="M6 34h52v16H6z" fill="#ffc42e" ${tr()}/>
    <circle cx="20" cy="42" r="3.6" fill="#e59a12"/><circle cx="41" cy="43" r="4.4" fill="#e59a12"/><circle cx="42" cy="25" r="3" fill="#ffc42e"/>`,
  tomate: `<circle cx="32" cy="33" r="23" fill="#ef4a32" ${tr()}/><circle cx="32" cy="33" r="16.5" fill="#ff8b6b"/>
    <path d="M32 18v30M19 25l26 16M45 25L19 41" stroke="#ef4a32" stroke-width="4"/>
    <path d="M27 24h.1M38 24h.1M22 33h.1M42 33h.1M27 42h.1M38 42h.1" stroke="#ffe9a6" stroke-width="4" stroke-linecap="round"/>`,
  alface: `<path d="M32 56C20 56 6 48 8 36c-4-6 2-12 6-12 0-8 9-12 14-8 4-6 13-4 14 2 8-2 13 6 10 12 7 4 5 13-1 15-2 7-11 11-19 11z" fill="#8ccf3f" ${tr()}/>
    <path d="M32 54V26M32 44l-12-9M32 40l12-8M32 33l-7-7" fill="none" stroke="#e2f7b3" stroke-width="3" stroke-linecap="round"/>`,
  laranja: copo('#ffa12b', `<circle cx="47" cy="15" r="9" fill="#ffb84d" ${tr(2.2)}/><path d="M47 9v12M41 15h12" stroke="#fff3d6" stroke-width="2"/>`),
  maracuja: copo('#ffd43b', `<circle cx="47" cy="15" r="9" fill="#7b3fa0" ${tr(2.2)}/><circle cx="47" cy="15" r="5" fill="#ffd43b"/><path d="M45 14h.1M49 16h.1" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`, `<path d="M25 36h.1M34 42h.1M29 49h.1M38 34h.1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  cafe: `<path d="M12 24h34v16c0 9-7 14-17 14s-17-5-17-14z" fill="#fff" ${tr()}/><path d="M46 28c10-2 11 14-1 14" fill="none" ${tr(3.4)}/>
    <ellipse cx="29" cy="24" rx="17" ry="5" fill="#5a2c16" ${tr(2.2)}/><path d="M22 15c-3-4 3-5 0-10M33 15c-3-4 3-5 0-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M12 38h34" stroke="#1c9a9a" stroke-width="4"/>`,
  acai: `<path d="M9 28h46c0 16-8 27-23 27S9 44 9 28z" fill="#ffcf3f" ${tr()}/><path d="M9 28c2-12 14-17 23-17s21 5 23 17z" fill="#5a1f66" ${tr()}/>
    <circle cx="22" cy="21" r="5.5" fill="#fff0b8" ${tr(1.8)}/><circle cx="33" cy="17" r="5.5" fill="#fff0b8" ${tr(1.8)}/><path d="M42 20h.1M46 24h.1M39 25h.1M28 26h.1" stroke="#e59a4a" stroke-width="4" stroke-linecap="round"/>`,
};
function copo(cor, extra, polpa = '') {
  return `<path d="M42 4L34 24" stroke="#ef4a32" stroke-width="4" stroke-linecap="round"/><path d="M15 16h32l-4 41H19z" fill="#eafcff" ${tr()}/>
    <path d="M17 25h28l-3 29H20z" fill="${cor}"/>${polpa}<path d="M22 30l2 18" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M15 16h32l-4 41H19z" fill="none" ${tr()}/>${extra}`;
}
function sanduiche(ings, fechado = true, q = 2) {
  const cam = { burger: [`<rect x="8" y="Y" width="48" height="10" rx="5" fill="${q === 1 ? '#5e3216' : '#9a4f24'}" ${tr(2.2)}/>`, 8],
    presunto: [`<path d="M7 Yh50c1 5-6 7-9 4-4 4-9 4-12 0-4 4-9 4-12 0-4 4-9 3-10 0-4 2-8 0-7-4z" fill="#ff9fae" ${tr(2)}/>`, 6],
    queijo: [`<path d="M8 Yh48l-10 8-7-4H15z" fill="#ffc42e" ${tr(2)}/>`, 5],
    tomate: [`<rect x="11" y="Y" width="20" height="6" rx="3" fill="#ef4a32" ${tr(2)}/><rect x="33" y="Y" width="20" height="6" rx="3" fill="#ef4a32" ${tr(2)}/>`, 6],
    alface: [`<path d="M6 Yq5 8 10 2 5 8 11 1 5 8 11 1 5 7 10 0 5 5 10-3z" fill="#8ccf3f" ${tr(2)}/>`, 5] };
  let y = 50, s = `<path d="M9 50h46c0 6-4 9-9 9H18c-5 0-9-3-9-9z" fill="#efa84c" ${tr()}/>`;
  for (const k of ['burger', 'queijo', 'presunto', 'tomate', 'alface']) if (ings.includes(k)) { y -= cam[k][1]; s += cam[k][0].replaceAll('Y', y); }
  if (fechado) s += `<path d="M8 ${y}c0-13 10-18 24-18s24 5 24 18z" fill="#efa84c" ${tr()}/><path d="M22 ${y - 9}h.1M32 ${y - 12}h.1M42 ${y - 9}h.1" stroke="#fff3d6" stroke-width="3.6" stroke-linecap="round"/>`;
  return s;
}
// k: chave de receita, de ingrediente ou "S:queijo+presunto"
function comida(k, estado = 'ponto') {
  const q = estado === 'passado' ? 1 : 2;
  let d;
  if (k.startsWith('S:')) d = sanduiche(k.slice(2).split('+').filter(Boolean), true, q);
  else if (RECEITAS[k]?.ing) d = sanduiche(RECEITAS[k].ing, true, q);
  else d = COMIDA[k];
  return svg('0 0 64 64', d, 'com ' + estado);
}

// ---------- ícones da interface (24 x 24) ----------
const IC = {
  pausa: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  som: '<path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/><path d="M17.5 8.500a5 5 0 010 7M20 5.500a9 9 0 010 13"/>',
  mudo: '<path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>',
  lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  estrela: '<path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.400-6 3.400 1.300-6.700-5-4.700 6.800-.8z" fill="currentColor"/>',
  cadeado: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>',
  certo: '<path d="M4 12.500l5.500 5.500L20 6.500"/>', volta: '<path d="M15 5l-7 7 7 7"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  fogo: '<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 1 1 2 2 3 1-2 1-5 1-8z" fill="currentColor"/>',
};
const ic = n => svg('0 0 24 24', IC[n], 'ic');

// ---------- clientes (160 x 190) ----------
const PELES = [['#ffdcc0', '#f2b893'], ['#f1bd8d', '#d9976440'], ['#c98654', '#a8663a'], ['#8f5836', '#6e3f24'], ['#6b3f2a', '#4e2b1b']];
PELES[1][1] = '#d99764';
const CABELOS = ['#2b1820', '#5a2f1c', '#8f4a22', '#d99a3a', '#b8322a'];
const ROUPAS = ['#ef4a32', '#ffc42e', '#2f7fd6', '#e8368f', '#6b3fa8', '#3a9d5a', '#ff8a3a'];
function rosto(h, pele, extra = {}) {
  // h: 0 feliz, 1 tranquilo, 2 impaciente, 3 bravo
  const ol = h === 0 ? `<path d="M58 80q7-9 14 0M88 80q7-9 14 0" fill="none" ${tr(4)}/>`
    : `<g class="olho"><ellipse cx="65" cy="80" rx="5" ry="${h === 3 ? 5 : 6.5}" fill="${INK}"/><ellipse cx="95" cy="80" rx="5" ry="${h === 3 ? 5 : 6.5}" fill="${INK}"/><circle cx="67" cy="77.500" r="1.800" fill="#fff"/><circle cx="97" cy="77.500" r="1.800" fill="#fff"/></g>`;
  const so = [`M56 67q8-6 15-2M89 65q8-4 15 2`, `M57 68q7-4 14-1M89 67q7-3 14 1`, `M57 67h14M89 64q8-3 14 3`, `M56 64l15 6M104 64l-15 6`][h];
  const bo = [`<path d="M64 97q16 20 32 0z" fill="#8c1f2e" ${tr(3)}/><path d="M71 104q9-5 18 0-9 7-18 0z" fill="#ff8b8b"/>`,
    `<path d="M69 100q11 8 22 0" fill="none" ${tr(3.4)}/>`, `<path d="M70 104q6-4 11 0t11-2" fill="none" ${tr(3.4)}/>`,
    `<path d="M67 108q13-14 26 0z" fill="#8c1f2e" ${tr(3)}/>`][h];
  return `${extra.semOlho || ''}${ol}<path d="${so}" fill="none" ${tr(4)}/><path d="M78 84q-5 9 3 9" fill="none" stroke="${pele[1]}" stroke-width="4" stroke-linecap="round"/>${bo}
    ${h < 2 ? '<circle cx="54" cy="95" r="6" fill="#ff6b5e" opacity=".35"/><circle cx="106" cy="95" r="6" fill="#ff6b5e" opacity=".35"/>' : ''}
    ${h === 3 ? '<path d="M118 42l10-8M122 52l13-2M112 34l4-12" stroke="#ef4a32" stroke-width="5" stroke-linecap="round"/>' : ''}`;
}
const CAB = {
  curto: c => ['', `<path d="M40 76C34 40 58 28 82 28s46 12 38 48c-4-12-8-18-14-22-14 8-38 8-52 2-6 4-11 12-14 20z" fill="${c}" ${tr()}/>`],
  afro: c => [`<path d="M80 12c14-4 26 2 32 12 14 4 22 18 18 32 4 14-4 30-18 32H48c-14-2-22-18-18-32-4-14 4-28 18-32 6-10 18-16 32-12z" fill="${c}" ${tr()}/>`, `<path d="M42 66c4-16 20-24 38-24s34 8 38 24c-10-10-22-13-38-13s-28 3-38 13z" fill="${c}"/>`],
  longo: c => [`<path d="M80 26c-34 0-48 26-46 56l-6 62h104l-6-62c2-30-12-56-46-56z" fill="${c}" ${tr()}/>`, `<path d="M41 78c0-32 18-46 39-46s39 14 39 46c-10-8-18-16-24-28-12 14-34 18-54 28z" fill="${c}" ${tr()}/>`],
  cachos: c => [`<g fill="${c}" ${tr()}><circle cx="42" cy="60" r="19"/><circle cx="118" cy="60" r="19"/><circle cx="36" cy="88" r="18"/><circle cx="124" cy="88" r="18"/><circle cx="42" cy="114" r="17"/><circle cx="118" cy="114" r="17"/><circle cx="58" cy="36" r="19"/><circle cx="102" cy="36" r="19"/><circle cx="80" cy="28" r="19"/></g>`, `<path d="M44 64c6-18 20-24 36-24s30 6 36 24c-8-6-14-10-20-10-8 6-24 6-32 0-8 0-14 4-20 10z" fill="${c}"/>`],
  rabo: c => [`<path d="M112 40c30-6 36 30 20 62-4 8-12 4-10-4 4-20 0-34-14-40z" fill="${c}" ${tr()}/>`, `<path d="M41 74C38 42 58 28 80 28s42 14 39 46c-6-10-14-18-22-24-16 4-44 6-56 24z" fill="${c}" ${tr()}/>`],
  coque: c => [`<circle cx="80" cy="22" r="17" fill="${c}" ${tr()}/>`, `<path d="M41 74C38 44 58 30 80 30s42 14 39 44c-8-12-20-20-39-20s-31 8-39 20z" fill="${c}" ${tr()}/>`],
  liso: c => ['', `<path d="M41 72C34 44 54 28 84 28c26 0 42 16 35 44-2-8-6-14-10-18-22 2-42-2-56-8-4 8-9 16-12 26z" fill="${c}" ${tr()}/>`],
};
function pessoa(tipo, s, h) {
  if (tipo === 'caramelo') return caramelo(h);
  const pele = PELES[s % 5], fem = s % 2;
  let cor = CABELOS[(s >> 2) % (s % 5 > 2 ? 2 : 5)], roupa = ROUPAS[(s >> 1) % 7], cab = fem ? ['longo', 'afro', 'rabo', 'cachos'][(s >> 3) % 4] : ['curto', 'afro', 'liso'][(s >> 3) % 3];
  let corpo = '', sobre = '', esc = 1, face = '';
  const tronco = c => `<path d="M22 192c0-36 18-52 58-52s58 16 58 52z" fill="${c}" ${tr()}/>`;
  if (tipo === 'estudante') corpo = tronco(roupa) + `<path d="M64 140q16 16 32 0" fill="${pele[0]}" ${tr()}/><path d="M46 146l-4 46M114 146l4 46" stroke="${INK}" stroke-width="13"/><path d="M46 146l-4 46M114 146l4 46" stroke="#fff6e2" stroke-width="8"/>`;
  if (tipo === 'vovo') { cor = ['#f3eef2', '#c9c2cc'][fem]; cab = 'coque'; corpo = tronco(roupa) + `<path d="M62 142l18 50 18-50" fill="#fff6e2" ${tr()}/><path d="M62 145q18 18 36 0" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray=".1 8" stroke-linecap="round"/>`;
    face = `<circle cx="65" cy="81" r="14" fill="#fff" fill-opacity=".35" ${tr(3)}/><circle cx="95" cy="81" r="14" fill="#fff" fill-opacity=".35" ${tr(3)}/><path d="M79 80h2" ${tr(3)}/>`; }
  if (tipo === 'crianca') { esc = .78; cab = fem ? 'rabo' : 'curto'; corpo = tronco(roupa) + `<path d="M24 170h112" stroke="#fff6e2" stroke-width="12"/>` + `<path d="M22 192c0-36 18-52 58-52s58 16 58 52" fill="none" ${tr()}/>`;
    sobre = `<path d="M42 50c0-22 16-32 38-32s38 10 38 32z" fill="${ROUPAS[(s + 3) % 7]}" ${tr()}/><path d="M80 18v32M36 50c14-8 74-8 88 0 4 6-92 6-88 0z" fill="#ffc42e" ${tr()}/><circle cx="80" cy="16" r="5" fill="#ffc42e" ${tr()}/>`; }
  if (tipo === 'apressado') { cor = '#2b1820'; cab = fem ? 'coque' : 'liso'; corpo = tronco('#34406e') + `<path d="M60 141l20 40 20-40z" fill="#fff" ${tr()}/><path d="M80 148l-7 7 4 6-6 22 9 8 9-8-6-22 4-6z" fill="#ef4a32" ${tr(2.2)}/><path d="M60 141l-10 16 16 6 14 22M100 141l10 16-16 6-14 22" fill="none" ${tr()}/>`;
    sobre = `<g ${tr()}><path d="M124 118l14-6 10 28-14 6z" fill="#2b1820"/></g><path d="M120 136q10-10 20 0l4 22-22 2z" fill="${pele[0]}" ${tr()}/>`; }
  if (tipo === 'motoboy') { corpo = tronco('#3b3550') + `<path d="M26 172h108M80 142v50" stroke="#ffc42e" stroke-width="8"/>` + `<path d="M22 192c0-36 18-52 58-52s58 16 58 52" fill="none" ${tr()}/>`; cab = null;
    sobre = `<path d="M34 100C26 46 48 18 80 18s54 28 46 82l-14 8c4-22 2-36-4-44H52c-6 8-8 22-4 44z" fill="${roupa}" ${tr()}/><path d="M66 20q14-4 28 0v34H66z" fill="#fff6e2" ${tr()}/><path d="M44 56q36-16 72 0l4 8H40z" fill="#8fe0e6" ${tr()}/>`; }
  if (tipo === 'indecisa') { cab = 'cachos'; corpo = tronco(roupa) + `<g fill="#fff6e2"><circle cx="52" cy="166" r="6"/><circle cx="80" cy="172" r="6"/><circle cx="108" cy="166" r="6"/><circle cx="66" cy="186" r="6"/><circle cx="95" cy="187" r="6"/></g>`;
    sobre = `<path d="M44 56q36-26 72 0l-2 9q-34-22-68 0z" fill="#1c9a9a" ${tr()}/><circle cx="40" cy="106" r="8" fill="none" stroke="#ffc42e" stroke-width="5"/><circle cx="120" cy="106" r="8" fill="none" stroke="#ffc42e" stroke-width="5"/>`; }
  if (tipo === 'torcedor') { corpo = tronco('#ffc42e') + `<path d="M50 143l-6 49M80 142v50M110 143l6 49" stroke="#6b3fa8" stroke-width="11"/>` + `<path d="M22 192c0-36 18-52 58-52s58 16 58 52" fill="none" ${tr()}/>`;
    face = `<path d="M48 90h12M48 97h12M100 90h12M100 97h12" stroke="#6b3fa8" stroke-width="5" stroke-linecap="round"/>`;
    sobre = `<path d="M40 54c2-26 20-36 40-36s38 10 40 36z" fill="#6b3fa8" ${tr()}/><path d="M64 20l-4 34h40l-4-34" fill="#ffc42e" ${tr()}/><path d="M38 54h84v9H38z" fill="#ffc42e" ${tr()}/><circle cx="80" cy="14" r="9" fill="#fff6e2" ${tr()}/>`; }
  if (tipo === 'critica') { cor = '#f3eef2'; cab = 'longo'; corpo = tronco('#5b2a56') + `<path d="M54 140q26 26 52 0l4 16q-30 24-60 0z" fill="#ef4a32" ${tr()}/><path d="M98 156l12 34 12-4-10-34z" fill="#ef4a32" ${tr()}/>`;
    sobre = `<path d="M36 48c-8-24 30-38 58-34s40 20 28 32c-20 8-62 12-86 2z" fill="#ef4a32" ${tr()}/><path d="M84 14l4-9" ${tr(5)}/>`;
    face = `<path d="M48 73h30l-4 17q-11 6-22 0zM82 73h30l-4 17q-11 6-22 0z" fill="#fff" fill-opacity=".3" ${tr(3)}/>`; }
  if (tipo === 'turista') { corpo = tronco('#2f9fd6') + `<g fill="#ffc42e" ${tr(1.6)}><circle cx="46" cy="164" r="8"/><circle cx="114" cy="164" r="8"/><circle cx="36" cy="186" r="7"/><circle cx="124" cy="186" r="7"/></g><path d="M56 144l12 30M104 144l-12 30" ${tr(4)}/><rect x="60" y="164" width="40" height="26" rx="5" fill="#4a4358" ${tr()}/><circle cx="80" cy="178" r="9" fill="#8fe0e6" ${tr()}/>`;
    sobre = `<path d="M20 56q60 20 120 0-10-10-24-12C114 20 98 14 80 14s-34 6-36 30q-14 2-24 12z" fill="#ffe09a" ${tr()}/><path d="M44 44q36 10 72 0v8q-36 10-72 0z" fill="#e8368f"/>`; }
  const [tras, frente] = cab ? CAB[cab](cor) : ['', ''];
  const g = `${tras}${corpo.split('SEP')[0]}<path d="M66 116h28v26q-14 14-28 0z" fill="${pele[1]}" ${tr()}/>
    <circle cx="41" cy="84" r="8" fill="${pele[0]}" ${tr()}/><circle cx="119" cy="84" r="8" fill="${pele[0]}" ${tr()}/>
    <path d="M42 74c0-26 16-38 38-38s38 12 38 38c0 34-14 50-38 50S42 108 42 74z" fill="${pele[0]}" ${tr()}/>${rosto(h, pele)}${face}${frente}${sobre}`;
  return svg('0 0 160 190', esc === 1 ? g : `<g transform="translate(${80 - 80 * esc} ${192 - 192 * esc}) scale(${esc})">${g}</g>`, 'pes');
}
function caramelo(h) {
  const o = '#e09a4a', e = '#b8702c';
  return svg('0 0 160 190', `<path d="M36 192c0-36 16-54 44-54s44 18 44 54z" fill="${o}" ${tr()}/><path d="M62 192c0-24 6-36 18-36s18 12 18 36z" fill="#ffe3b8"/>
    <path d="M50 146q30 18 60 0" fill="none" stroke="#ef4a32" stroke-width="9"/><circle cx="80" cy="160" r="8" fill="#ffc42e" ${tr()}/>
    <path d="M42 100c0-26 16-40 38-40s38 14 38 40-16 46-38 46-38-20-38-46z" fill="${o}" ${tr()}/>
    <path d="M52 70C36 58 20 70 20 92c0 16 14 18 18 6 4-10 8-20 14-28zM108 70c16-12 32 0 32 22 0 16-14 18-18 6-4-10-8-20-14-28z" fill="${e}" ${tr()}/>
    <ellipse cx="80" cy="120" rx="22" ry="17" fill="#ffe3b8"/>
    ${h === 0 ? `<path d="M57 98q7-9 14 0M89 98q7-9 14 0" fill="none" ${tr(4)}/>` : `<g class="olho"><circle cx="64" cy="97" r="6.500" fill="${INK}"/><circle cx="96" cy="97" r="6.500" fill="${INK}"/><circle cx="66" cy="95" r="2" fill="#fff"/><circle cx="98" cy="95" r="2" fill="#fff"/></g>`}
    <path d="${h > 1 ? 'M56 86l12-5M104 86l-12-5' : 'M57 84q6-5 12-1M91 83q6-4 12 1'}" fill="none" ${tr(4)}/>
    <path d="M70 110q10-6 20 0-2 9-10 9t-10-9z" fill="${INK}"/><path d="M80 119v6M66 124q7 8 14 1 7 7 14-1" fill="none" ${tr(3)}/>
    ${h < 2 ? `<path d="M74 129h13v10q-6 9-13 0z" fill="#ff8b8b" ${tr(2.4)}/>` : ''}`, 'pes');
}

// ---------- rua ao fundo ----------
function rua() {
  const casa = (x, w, h, c, tel, porta) => {
    let j = ''; const n = Math.floor(w / 46);
    for (let i = 0; i < n; i++) { const jx = x + (w / n) * (i + .5) - 12; j += `<path d="M${jx} ${330 - h + 62}v-20q12-14 24 0v20z" fill="#fff6e2"/><path d="M${jx + 3} ${330 - h + 60}v-16q9-10 18 0v16z" class="jan"/><path d="M${jx + 12} ${330 - h + 36}v25" stroke="#fff6e2" stroke-width="2.500"/>`; }
    return `<path d="M${x} 330v-${h}h${w}v${h}z" fill="${c}"/><path d="M${x - 5} ${330 - h}h${w + 10}l-9-20H${x + 4}z" fill="${tel}"/><path d="M${x} ${330 - h}h${w}v7h-${w}z" fill="#000" opacity=".14"/>${j}
      <path d="M${x + w * porta} 330v-52q16-18 32 0v52z" fill="#fff6e2"/><path d="M${x + w * porta + 4} 330v-49q12-14 24 0v49z" fill="${tel}"/>`; };
  const palma = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0q8-60 2-120h9q4 60 6 120z" fill="#8a5a38"/><g fill="#2f8f4e"><path d="M2-120q-46-30-74 14 40-20 74-8zM2-120q46-30 74 14-40-20-74-8zM2-122q-30-52-66-34 40 4 62 38zM2-122q30-52 66-34-40 4-62 38zM0-122q-4-40 10-58 8 30-4 60z"/></g><circle cx="-4" cy="-112" r="6" fill="#6b3f1e"/><circle cx="8" cy="-111" r="6" fill="#6b3f1e"/></g>`;
  let ondas = ''; for (let x = -40; x < 1240; x += 80) ondas += `<path d="M${x} 420q0-22 40-38t40-38h-34q0 22-40 38t-40 38z"/>`;
  return svg('0 0 1200 420', `<circle class="sol" cx="860" cy="92" r="42"/>
    <g class="nuvens" fill="#fff"><path d="M150 96q4-26 32-24 14-26 44-14 24-8 32 16 26 0 26 22z"/><path d="M620 60q4-20 26-18 12-20 36-10 20-4 24 12 20 0 20 16z"/><path d="M1010 120q4-20 26-18 12-20 36-10 20-4 24 12 20 0 20 16z"/></g>
    <path d="M0 260Q120 120 260 190T540 170 820 200 1000 130 1200 220V340H0z" fill="#3f9d6b"/><path d="M0 290q160-70 340-30t380-20 480 30v80H0z" fill="#5cb87c"/>
    ${palma(330, 330, 1)}${palma(905, 330, 1.15)}
    ${casa(20, 130, 150, '#ff9fb8', '#c2362a', .55)}${casa(150, 150, 118, '#ffd76a', '#1f7f8c', .1)}${casa(370, 140, 146, '#7fc8f0', '#c2362a', .38)}${casa(510, 120, 122, '#fff0d2', '#d8582e', .6)}${casa(630, 150, 156, '#ff9460', '#7a2a56', .4)}${casa(780, 100, 114, '#b8a2ec', '#c2362a', .3)}${casa(940, 140, 140, '#ffe08a', '#1f7f8c', .55)}${casa(1080, 130, 160, '#ff9fb8', '#c2362a', .3)}
    <path d="M0 330h1200v18H0z" fill="#d9c7b4"/><path d="M0 346h1200v80H0z" fill="#6c6076"/><path d="M0 372h1200" stroke="#ffe9a6" stroke-width="5" stroke-dasharray="46 34"/>
    <g class="carro"><g transform="translate(-160 318)"><path d="M6 44q0-18 22-20Q40 2 74 2q30 0 42 22 26 2 26 20z" fill="#ef4a32" ${tr()}/><path d="M38 24q8-15 30-15v15zM76 9q22 0 30 15H76z" fill="#c9f3f7" ${tr(2)}/><circle cx="36" cy="46" r="12" fill="${INK}"/><circle cx="112" cy="46" r="12" fill="${INK}"/><circle cx="36" cy="46" r="5" fill="#fff6e2"/><circle cx="112" cy="46" r="5" fill="#fff6e2"/><circle cx="138" cy="34" r="4" fill="#ffe9a6"/></g></g>
    <path d="M0 392h1200v30H0z" fill="#fff6e2"/><g fill="#4a3a52" transform="translate(0 226) scale(1 .47)">${ondas}</g>`, 'rua').replace('viewBox', 'preserveAspectRatio="xMidYMax slice" viewBox');
}

// ---------- enfeites ----------
const ENFEITE = {
  planta: svg('0 0 60 90', `<g ${tr(2.2)} fill="#3a9d5a"><path d="M28 60Q8 40 14 12 30 30 32 60z"/><path d="M32 60Q50 40 48 8 30 26 28 60z"/><path d="M28 60Q24 30 31 2q8 26 5 58z" fill="#6fc26a"/></g><path d="M12 56h38l-5 32H17z" fill="#ef4a32" ${tr()}/><path d="M10 54h42v9H10z" fill="#ff8a5c" ${tr()}/>`),
  pinguim: svg('0 0 60 90', `<path d="M30 6C14 6 12 24 13 38 6 50 6 84 30 86c24-2 24-36 17-48C48 24 46 6 30 6z" fill="#2f3a66" ${tr()}/><path d="M30 34c-12 0-15 14-15 26s6 24 15 24 15-12 15-24-3-26-15-26z" fill="#fff"/><path d="M17 24q3-10 13-4 10-6 13 4 0 12-13 12t-13-12z" fill="#fff"/><circle cx="24" cy="24" r="3" fill="${INK}"/><circle cx="36" cy="24" r="3" fill="${INK}"/><path d="M24 30h12l-6 7z" fill="#ffc42e" ${tr(2)}/><path d="M24 42l-7-5v11zM36 42l7-5v11z" fill="#ef4a32" ${tr(2)}/><circle cx="30" cy="42" r="3.500" fill="#ef4a32" ${tr(2)}/><path d="M14 86h14M32 86h14" stroke="#ffc42e" stroke-width="6" stroke-linecap="round"/>`),
  radio: svg('0 0 80 90', `<path d="M58 40L74 6" ${tr(3)}/><circle cx="74" cy="6" r="3" fill="#ffc42e"/><rect x="4" y="38" width="72" height="48" rx="10" fill="#1c9a9a" ${tr()}/><circle cx="25" cy="62" r="15" fill="#fff6e2" ${tr()}/><path d="M16 62h18M25 53v18M18 56l14 12M32 56L18 68" stroke="#c9b48e" stroke-width="2"/><rect x="46" y="48" width="24" height="11" rx="3" fill="#ffc42e" ${tr(2)}/><circle cx="51" cy="73" r="5" fill="#ef4a32" ${tr(2)}/><circle cx="66" cy="73" r="5" fill="#fff6e2" ${tr(2)}/>`),
  filtro: svg('0 0 60 90', `<path d="M14 12h32l3 34H11z" fill="#d8713a" ${tr()}/><path d="M9 46h42l-3 40H12z" fill="#c25a28" ${tr()}/><path d="M10 6h40v8H10z" fill="#e98a52" ${tr()}/><path d="M26 6q4-8 8 0" fill="#e98a52" ${tr()}/><path d="M26 70h8v7h5" fill="none" stroke="#fff6e2" stroke-width="5"/><path d="M13 30h34M12 56h36" stroke="#fff6e2" stroke-width="2.500" stroke-dasharray="4 4"/>`),
  gato: svg('0 0 110 60', `<path d="M10 58c-6-26 18-40 46-38 30 0 50 14 44 38z" fill="#4a3a52" ${tr()}/><path d="M12 34L10 14l14 8q8-3 16 0l12-8-1 20c2 16-9 22-19 22S10 50 12 34z" fill="#4a3a52" ${tr()}/><path d="M20 37q4 4 8 0M36 37q4 4 8 0" fill="none" stroke="#ffe9a6" stroke-width="2.500" stroke-linecap="round"/><path d="M29 43h6l-3 3z" fill="#ff9fae"/><path class="rabo" d="M92 54c14 6 14-16 6-20" fill="none" stroke="#4a3a52" stroke-width="9" stroke-linecap="round"/>`),
};
const AZULEJO = {
  a0: '<rect width="44" height="44" fill="#fff"/><path d="M0 0h44M0 0v44" stroke="#cfe3e6" stroke-width="3"/>',
  a1: '<rect width="44" height="44" fill="#fff"/><g fill="#2f6fc4"><ellipse cx="22" cy="12" rx="5" ry="8"/><ellipse cx="22" cy="32" rx="5" ry="8"/><ellipse cx="12" cy="22" rx="8" ry="5"/><ellipse cx="32" cy="22" rx="8" ry="5"/><path d="M0 0h9A9 9 0 010 9zM44 0v9a9 9 0 01-9-9zM0 44v-9a9 9 0 019 9zM44 44h-9a9 9 0 019-9z"/></g><circle cx="22" cy="22" r="4" fill="#ffc42e"/><path d="M0 0h44M0 0v44" stroke="#cfe3e6" stroke-width="2"/>',
  a2: '<rect width="44" height="44" fill="#ffc42e"/><path d="M22 2l20 20-20 20L2 22z" fill="#ef4a32"/><path d="M22 12l10 10-10 10-10-10z" fill="#fff6e2"/>',
  a3: '<rect width="44" height="44" fill="#fff6e2"/><path d="M0 44Q0 33 11 22T22 0H44Q44 11 33 22T22 44z" fill="#4a3a52"/>',
};
const azulejoUrl = id => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44">${AZULEJO[id]}</svg>`)}")`;
const toldoSvg = ([a, b]) => `<svg aria-hidden="true" width="100%" height="100%"><defs><pattern id="pt" width="72" height="44" patternUnits="userSpaceOnUse"><path d="M0 0h36v26a18 18 0 01-36 0z" fill="${a}"/><path d="M36 0h36v26a18 18 0 01-36 0z" fill="${b}"/><path d="M0 0h72v7H0z" fill="#000" opacity=".16"/><path d="M0 26a18 18 0 0036 0 18 18 0 0036 0" fill="none" stroke="${INK}" stroke-width="2.600"/></pattern></defs><rect width="100%" height="44" fill="url(#pt)"/></svg>`;
function varal(tipo) {
  let s = ''; const cs = ['#ffc42e', '#ef4a32', '#e8368f', '#3a9d5a', '#2f7fd6'];
  for (let i = 0; i < 30; i++) { const x = 20 + i * 40, y = 6 + Math.sin(((i % 5) + .5) / 5 * Math.PI) * 13;
    s += tipo === 'luzes' ? `<path d="M${x} ${y}v6" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y + 12}" r="6.500" class="luz" style="animation-delay:${-i * .37}s"/>` : `<path d="M${x - 10} ${y}h20v24l-10-8-10 8z" fill="${cs[i % 5]}"/>`; }
  let fio = 'M0 4'; for (let i = 0; i < 6; i++) fio += `q100 34 200 0`;
  return `<svg aria-hidden="true" width="1200" height="40" class="${tipo}"><path d="${fio}" fill="none" stroke="${INK}" stroke-width="2"/>${s}</svg>`;
}
