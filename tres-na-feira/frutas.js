/* Todos os desenhos do jogo, em SVG feito à mão. Cada peça ocupa um quadro de 100 x 100. */
'use strict';

const NOMES = ['caju', 'açaí', 'maracujá', 'goiaba', 'manga', 'jabuticaba'];
const SUMOS = ['#f0402c', '#7a35b8', '#ffc21a', '#ff6d8a', '#ff8a14', '#3a2b57'];

const baga = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4d1a86"/><circle cx="${x - 1.5}" cy="${y - 2}" r="${r - 3}" fill="#7a35b8"/><ellipse cx="${x - r * .35}" cy="${y - r * .42}" rx="${r * .3}" ry="${r * .2}" fill="#c79af0" transform="rotate(-30 ${x - r * .35} ${y - r * .42})"/>`;
const roda = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');

const FRUTAS = [
  /* caju */
  `<path d="M49 16C48 9 51 5 57 3" fill="none" stroke="#5d7a1f" stroke-width="5" stroke-linecap="round"/>
   <path d="M55 9C64 0 78 2 84 9C76 17 63 18 55 9Z" fill="#4fa83a"/>
   <path d="M50 13C68 11 79 32 78 52C77 70 65 77 50 77C35 77 23 70 22 52C21 32 32 11 50 13Z" fill="#c9201b"/>
   <path d="M48 16C64 15 73 33 72 51C71 66 61 72 48 72C35 72 26 65 26 51C25 33 34 16 48 16Z" fill="#f0402c"/>
   <path d="M27 56C31 68 42 72 49 72C61 72 69 66 72 55C62 63 38 64 27 56Z" fill="#ff8a2b"/>
   <path d="M34 28C29 35 28 43 30 50" fill="none" stroke="#ffb09a" stroke-width="6" stroke-linecap="round"/>
   <path d="M31 80C31 70 43 69 50 75C57 68 71 71 70 82C69 94 55 99 45 95C36 92 31 88 31 80Z" fill="#5b4a3a"/>
   <path d="M36 79C37 74 44 74 50 80C56 74 65 76 65 82C58 88 42 87 36 79Z" fill="#8f7860"/>`,
  /* açaí */
  `<path d="M50 24C50 14 47 9 41 5" fill="none" stroke="#7b5a2a" stroke-width="6" stroke-linecap="round"/>
   <path d="M50 20C60 4 80 4 92 12C82 24 62 28 50 20Z" fill="#2f9147"/><path d="M53 19C66 13 78 11 88 12" stroke="#8fd08a" stroke-width="2.5" fill="none"/>
   ${baga(26, 38, 17)}${baga(74, 38, 17)}${baga(38, 62, 17)}${baga(63, 62, 17)}${baga(50, 37, 18)}${baga(50, 82, 16)}`,
  /* maracujá cortado */
  `<circle cx="50" cy="51" r="43" fill="#d98a00"/><circle cx="50" cy="50" r="41" fill="#ffc21a"/>
   <circle cx="50" cy="50" r="33" fill="#fff3cf"/><circle cx="50" cy="50" r="28" fill="#f28a00"/><circle cx="49" cy="49" r="25" fill="#ffab1f"/>
   ${roda(7, a => `<g transform="rotate(${a} 50 50)"><ellipse cx="50" cy="33" rx="4.4" ry="6.6" fill="#2d2013"/><ellipse cx="48.6" cy="31" rx="1.3" ry="2" fill="#a88c6a"/></g>`)}
   <ellipse cx="50" cy="50" rx="4.4" ry="6" fill="#2d2013"/>
   <path d="M17 36C21 25 29 18 38 15" stroke="#fff0b0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  /* goiaba cortada */
  `<path d="M50 10C50 6 52 4 55 2" stroke="#6b5320" stroke-width="5" fill="none" stroke-linecap="round"/>
   <path d="M50 8C62 8 66 20 76 29C94 45 92 94 50 95C8 94 6 45 24 29C34 20 38 8 50 8Z" fill="#4d9a25"/>
   <path d="M50 11C60 11 64 23 73 31C89 46 87 90 50 91C13 90 11 46 27 31C36 23 40 11 50 11Z" fill="#a7d944"/>
   <path d="M50 19C57 19 60 28 68 36C81 48 79 83 50 84C21 83 19 48 32 36C40 28 43 19 50 19Z" fill="#ff6d8a"/>
   <circle cx="50" cy="59" r="18" fill="#ff94a8"/>
   ${roda(8, a => `<ellipse cx="50" cy="46" rx="2.6" ry="3.8" fill="#ffe9bd" transform="rotate(${a} 50 59)"/>`)}
   <circle cx="50" cy="59" r="3" fill="#ffe9bd"/>
   <path d="M20 47C16 57 17 68 22 75" stroke="#dff39a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  /* manga */
  `<path d="M33 19C31 13 32 8 36 4" stroke="#6b5320" stroke-width="6" fill="none" stroke-linecap="round"/>
   <path d="M35 14C44 0 62 0 72 6C64 19 47 23 35 14Z" fill="#3f9c3a"/><path d="M38 13C49 8 59 6 68 7" stroke="#9bd98a" stroke-width="2.5" fill="none"/>
   <path d="M31 17C54 10 88 28 92 58C95 82 74 96 52 91C26 85 8 66 9 43C10 28 18 20 31 17Z" fill="#d95f00"/>
   <path d="M32 20C53 14 84 31 87 58C89 78 71 89 52 85C29 80 13 64 13 43C14 30 21 23 32 20Z" fill="#ff8a14"/>
   <path d="M32 20C45 16 62 22 73 33C56 30 32 38 16 57C10 40 16 25 32 20Z" fill="#7dbb2f"/>
   <path d="M44 27C59 27 74 38 79 52C64 44 40 48 22 63C17 56 17 52 17 50C24 38 33 29 44 27Z" fill="#ffb52e"/>
   <path d="M24 34C28 29 33 27 38 26" stroke="#e2f2a0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  /* jabuticaba aberta */
  `<path d="M50 14C49 9 51 6 54 3" stroke="#7b5a2a" stroke-width="5" fill="none" stroke-linecap="round"/>
   <circle cx="50" cy="54" r="41" fill="#120d20"/><circle cx="48" cy="52" r="38" fill="#30234a"/>
   <path d="M21 43C24 31 33 24 43 22" stroke="#8d7bb8" stroke-width="6.5" fill="none" stroke-linecap="round"/>
   <path d="M86 47C70 40 45 52 43 82C44 90 50 94 54 94C78 92 94 70 86 47Z" fill="#8d2f6b"/>
   <path d="M84 53C71 48 50 58 49 82C50 87 53 90 56 89C75 86 88 70 84 53Z" fill="#fbf6ff"/>
   <ellipse cx="69" cy="70" rx="8" ry="10.5" fill="#cfa877" transform="rotate(35 69 70)"/><ellipse cx="67" cy="67" rx="2.4" ry="4" fill="#efd6b0" transform="rotate(35 67 67)"/>`
];

const seta = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 -15L9 0L-9 15Z" fill="#fff" stroke="#0a3f78" stroke-width="5" stroke-linejoin="round"/></g>`;
const estrela = (cx, cy, R, r, n, cor, extra) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); }
  return `<path d="${d}Z" fill="${cor}" stroke-linejoin="round" ${extra || ''}/>`;
};
const menor = (cor, k) => `<g transform="translate(${50 - 50 * k} ${50 - 50 * k}) scale(${k})">${FRUTAS[cor]}</g>`;

const SACOLA = `<path d="M31 36C31 4 69 4 69 36" fill="none" stroke="#0a3f78" stroke-width="8" stroke-linecap="round"/>
  <path d="M12 32H88L82 92Q81 97 76 97H24Q19 97 18 92Z" fill="#0a3f78"/>
  <path d="M17 36H29L30 92H25Q23 92 23 90Z" fill="#f0402c"/><path d="M29 36H43L43.500 92H30Z" fill="#fff6e0"/><path d="M43 36H57L56.500 92H43.500Z" fill="#ffc21a"/><path d="M57 36H71L70 92H56.500Z" fill="#fff6e0"/><path d="M71 36H83L77 90Q77 92 75 92H70Z" fill="#2f9147"/>
  <path d="M18.500 50H81.500L80.800 57H19.200ZM20.500 71H79.500L78.800 78H21.200Z" fill="#1a7fd6" opacity=".55"/>
  ${estrela(50, 64, 19, 8.5, 5, '#fff', 'stroke="#0a3f78" stroke-width="4"')}`;

const caixote = hp => `<rect x="5" y="6" width="90" height="89" rx="7" fill="#6d3f17"/>
  ${[10, 38, 66].map((y, i) => `<rect x="9" y="${y}" width="82" height="24" rx="4" fill="${i % 2 ? '#c98643' : '#d99a55'}"/><path d="M16 ${y + 8}H${60 + i * 8}M${30 - i * 4} ${y + 16}H82" stroke="#b06f30" stroke-width="2.500" stroke-linecap="round"/>`).join('')}
  <rect x="12" y="8" width="14" height="85" rx="3" fill="#e9b271"/><rect x="74" y="8" width="14" height="85" rx="3" fill="#e9b271"/>
  ${[20, 50, 80].map(y => `<circle cx="19" cy="${y}" r="2.800" fill="#6d3f17"/><circle cx="81" cy="${y}" r="2.800" fill="#6d3f17"/>`).join('')}
  ${hp > 1 ? '<path d="M8 40H92V60H8Z" fill="#5b6b7a"/><path d="M8 43H92V48H8Z" fill="#9fb1c1"/>' : ''}
  ${hp > 2 ? '<path d="M40 6H60V95H40Z" fill="#5b6b7a"/><path d="M43 6H48V95H43Z" fill="#9fb1c1"/><circle cx="50" cy="50" r="7" fill="#dfe8ef"/>' : ''}`;

const formiga = (x, y, a, k) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-9 -8L-4 0L-10 8M0 -10V10M9 -8L5 0L10 8" stroke="#2a0f08" stroke-width="2.400" fill="none"/><ellipse cx="-9" rx="7" ry="5.500" fill="#7d1f10"/><circle r="4" fill="#5a150b"/><circle cx="8" r="5" fill="#7d1f10"/><path d="M12 -2L18 -7M12 2L18 7" stroke="#2a0f08" stroke-width="2"/></g>`;
const FORMIGA = `<path d="M6 92C10 60 26 24 50 22C74 24 90 60 94 92Q50 100 6 92Z" fill="#7a4a22"/>
  <path d="M14 86C20 58 32 32 50 30C62 32 71 46 77 64C58 60 32 66 14 86Z" fill="#a86a35"/>
  <ellipse cx="50" cy="30" rx="12" ry="6" fill="#2b1608"/>${formiga(38, 52, 60, 1)}${formiga(66, 62, -35, 1.1)}${formiga(36, 80, 15, 1.15)}${formiga(60, 20, -20, .9)}`;

const MELANCIA = `<circle cx="50" cy="51" r="45" fill="#0f4d24"/><circle cx="49" cy="49" r="42" fill="#3fa744"/>
  <path d="M50 7C44 20 54 32 47 47C42 62 54 74 50 91M26 15C16 30 28 44 18 58C16 68 26 76 28 84M74 15C84 30 72 44 82 58C84 68 74 76 72 84" fill="none" stroke="#14632d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M50 8C50 3 55 2 60 4" stroke="#7b5a2a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M33 21C27 26 24 32 23 39" stroke="#b9ec9d" stroke-width="6" fill="none" stroke-linecap="round"/>`;

const FIOS = 'M4 34L34 4M4 66L66 4M4 96L96 4M34 96L96 34M66 96L96 66M66 4L96 34M34 4L96 66M4 4L96 96M4 34L66 96M4 66L34 96';
const REDE = `<g fill="none" stroke-linecap="round"><path d="${FIOS}" stroke="#0a2f5c" stroke-width="6"/><path d="${FIOS}" stroke="#fff" stroke-width="3"/><rect x="4" y="4" width="92" height="92" rx="14" stroke="#0a2f5c" stroke-width="7"/><rect x="4" y="4" width="92" height="92" rx="14" stroke="#fff" stroke-width="3.500"/></g>`;

const folha = n => `<rect x="1" y="1" width="98" height="98" rx="12" fill="${n > 1 ? '#1d6b34' : '#5cb04a'}"/>
  <path d="M50 1V99" stroke="${n > 1 ? '#7cc45f' : '#d5efa8'}" stroke-width="6"/>
  <path d="M50 26L6 10M50 52L5 34M50 78L5 60M50 98L10 84M50 26L94 10M50 52L95 34M50 78L95 60M50 98L90 84" stroke="${n > 1 ? '#0f4d24' : '#3f8f36'}" stroke-width="3.500" fill="none" stroke-linecap="round"/>`;

const PECAS = {
  s: SACOLA, a: FORMIGA, m: MELANCIA, rede: REDE,
  x1: caixote(1), x2: caixote(2), x3: caixote(3), l1: folha(1), l2: folha(2)
};
FRUTAS.forEach((f, i) => {
  PECAS['f' + i] = f;
  PECAS['f' + i + 'h'] = menor(i, .74) + seta(12, 50, 180) + seta(88, 50, 0);
  PECAS['f' + i + 'v'] = menor(i, .74) + seta(50, 12, -90) + seta(50, 88, 90);
  PECAS['f' + i + 'b'] = estrela(50, 50, 50, 37, 12, '#fff', 'stroke="#d6281c" stroke-width="4"') + estrela(50, 50, 41, 31, 12, '#ffd400') + menor(i, .62);
});

const svg = (chave, classe) => `<svg viewBox="0 0 100 100" class="${classe || 'peca'}" aria-hidden="true">${PECAS[chave] || ICONES[chave]}</svg>`;

const tra = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICONES = {
  som: `<path d="M12 38H30L52 18V82L30 62H12Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>` + tra('M66 36Q76 50 66 64M80 24Q98 50 80 76'),
  mudo: `<path d="M12 38H30L52 18V82L30 62H12Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>` + tra('M68 38L92 62M92 38L68 62'),
  pausa: tra('M34 22V78M66 22V78'),
  dica: `<path d="M50 10C28 10 18 26 20 42C22 54 34 58 35 70H65C66 58 78 54 80 42C82 26 72 10 50 10Z" fill="currentColor"/>` + tra('M39 86H61'),
  voltar: tra('M60 20L30 50L60 80'),
  ajuda: tra('M34 34C34 12 68 14 67 36C66 50 50 48 50 64M50 84V85'),
  estrela: estrela(50, 53, 46, 21, 5, 'currentColor', 'stroke="currentColor" stroke-width="8"'),
  cadeado: `<rect x="18" y="44" width="64" height="46" rx="9" fill="currentColor"/>` + tra('M32 44V32C32 10 68 10 68 32V44'),
  pontos: `<path d="M8 36L44 6L92 40L58 92L14 72Z" fill="#fff6e0" stroke="#b81414" stroke-width="7" stroke-linejoin="round"/><circle cx="28" cy="38" r="6" fill="#b81414"/><path d="M44 44L66 58M38 56L56 68" stroke="#b81414" stroke-width="7" stroke-linecap="round"/>`
};
const METAS = {
  pontos: { icone: () => 'pontos', texto: m => `Faça ${m.n.toLocaleString('pt-BR')} pontos` },
  fruta: { icone: m => 'f' + m.cor, texto: m => `Colha ${m.n} ${['cajus', 'açaís', 'maracujás', 'goiabas', 'mangas', 'jabuticabas'][m.cor]}` },
  caixote: { icone: () => 'x1', texto: m => `Quebre ${m.n} caixotes` },
  folha: { icone: () => 'l1', texto: m => 'Limpe as folhas de bananeira' },
  rede: { icone: () => 'rede', texto: m => `Solte ${m.n} frutas das redes` },
  formiga: { icone: () => 'a', texto: m => 'Acabe com os formigueiros' },
  melancia: { icone: () => 'm', texto: m => `Leve ${m.n} melancias até o chão` }
};
