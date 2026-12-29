// Toda a arte do jogo, em pixels: letras viram cores e o contorno escuro é posto sozinho.
(() => {
const COR = {o:'#e0692a',O:'#f7a14e',k:'#42202c',w:'#fff0d6',e:'#170d1a',r:'#d8324a',R:'#9c1f45',
  b:'#2b7fa8',B:'#63c5d6',g:'#2d3a5c',G:'#5fae3c',L:'#a6dc52',l:'#2f7a3f',s:'#6b4a3a',S:'#c49a6a',f:'#e8c08c',
  m:'#7a4fb0',M:'#b78be6',p:'#f06a9b',P:'#ffb3c7',y:'#ffd23e',Y:'#fff3a0',a:'#c78a1e',c:'#bfe9ff',C:'#6fa8dc',
  t:'#8a5a3a',T:'#b98150',n:'#5a3426',v:'#e8413c',V:'#ff8a7a',x:'#8d93a8',X:'#c9cede',z:'#4d5168',i:'#f4f7ff'};
const CONT = '#1d1022';
const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false; return [c, x]; };
function contorno(c, cor = CONT) { // devolve uma cópia 1 pixel maior de cada lado, com contorno
  const [d, x] = novo(c.width + 2, c.height + 2); x.drawImage(c, 1, 1);
  const im = x.getImageData(0, 0, d.width, d.height), a = im.data, w = d.width, h = d.height, pos = [];
  const cheio = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && a[(Y * w + X) * 4 + 3] > 0;
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (!cheio(X, Y) && (cheio(X - 1, Y) || cheio(X + 1, Y) || cheio(X, Y - 1) || cheio(X, Y + 1))) pos.push([X, Y]);
  x.fillStyle = cor; for (const [X, Y] of pos) x.fillRect(X, Y, 1, 1); return d;
}
function pinta(txt, troca = {}, semContorno) {
  const l = txt.replace(/^\n/, '').replace(/\n *$/, '').split('\n'), w = Math.max(...l.map(s => s.length)), [c, x] = novo(w, l.length);
  l.forEach((s, y) => [...s].forEach((k, i) => { if (k !== '.' && k !== ' ') { x.fillStyle = troca[k] || COR[k]; x.fillRect(i, y, 1, 1); } }));
  return semContorno ? c : contorno(c);
}
const vira = c => { const [d, x] = novo(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return d; };
function poli(x, cor, pts) { // polígono sem suavização
  x.fillStyle = cor; const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const c = [], Y = y + .5;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= Y) !== (q[1] <= Y)) c.push(p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); });
    c.sort((a, b) => a - b); for (let i = 0; i + 1 < c.length; i += 2) { const a = Math.round(c[i]), b = Math.round(c[i + 1]); if (b > a) x.fillRect(a, y, b - a, 1); } }
}
function bola(x, cor, cx, cy, rx, ry = rx) { x.fillStyle = cor; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k > 0) { const d = rx * Math.sqrt(k), a = Math.round(cx - d), b = Math.round(cx + d); if (b > a) x.fillRect(a, y, b - a, 1); } } }
const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- Guará ----------
const CABECA = `
...k....k.......
...kk...kk......
...kpo..kpo.....
...opoo.opo.....
...ooooooooo....
..oooooooooo....
..ooooowkoook...
..ooooowkooooee.
..owwooooowwwwe.
...wwwwwwwwwww..
....wwwwwww.....`, CABECA_DOR = CABECA.replace('wkoook', 'kokook').replace('wkooooee', 'okooooee');
const TRONCO = `
...rrrrrrrr.....
...rRrrrrRr.....
....ooooooo.....
...kooooOOo.....
...kkooowwo.....
....kkoowwo.....`, TRONCO_AR = `
...rrrrrrrr.....
.kkrRrrrrRrkk...
..kkooooooook...
....oooOOwo.....
....ooowwwo.....
....ooowwoo.....`;
const PERNAS = {
  parado:`
....kk..kk......
....kk..kk......
....kk..kk......
....kkk.kkk.....`, corre0:`
...kkk...kkk....
..kkk.....kkk...
.kkk.......kk...
.kk.........kk..`, corre1:`
....kkkkkk......
....kk.kkk......
...kk...kk......
..kkk...kkk.....`, corre2:`
.....kkkk.......
.....kkk........
....kkkk........
....kk.kkk......`, corre3:`
....kkkkk.......
...kkk.kk.......
..kk...kkk......
.......kk.......`, sobe:`
....kk..kkkk....
...kkk...kkk....
...kk....kk.....
...k............`, cai:`
...kkk..kkk.....
..kkk....kkk....
..kk......kk....
................`, bolinha:`
....kkkkkkk.....
....kkk.kkk.....
................
................`};
const junta = (cab, tr, pe) => cab + tr + pe;
function heroi(lenco) {
  const t = {r: lenco[0], R: lenco[1]}, H = {};
  for (const p in PERNAS) { const ar = p === 'sobe' || p === 'cai' || p === 'bolinha'; const c = pinta(junta(CABECA, ar ? TRONCO_AR : TRONCO, PERNAS[p]), t); H[p] = [c, vira(c)]; }
  const d = pinta(junta(CABECA_DOR, TRONCO_AR, PERNAS.cai), t); H.dor = [d, vira(d)]; return H;
}
const RABO = [`
ww........
wwo.......
.ooo......
..oooo....
...ooooo..
.....oooo.`, `
..........
..........
wwoo......
wwoooooo..
..ooooooo.
.....oooo.`].map(t => { const c = pinta(t); return [c, vira(c)]; });

// ---------- bichos ----------
const par = (...q) => q.map(t => { const c = pinta(t); return [c, vira(c)]; }); // [quadro][0 direita, 1 esquerda]
const BICHO = {
  besouro: par(`
....bbbbb.......
..bbBBbbkbb.....
.bbBBbbbkbbb.gg.
.bBBbbbbkbbbgggg
bbbbbbbbkbbbgwkg
bbbbbbbbkbbbgwkg
bbbbbbbbkbbbgggg
.gggggggggggggg.
..g...gg...g....
.gg...g...gg....`, `
....bbbbb.......
..bbBBbbkbb.....
.bbBBbbbkbbb.gg.
.bBBbbbbkbbbgggg
bbbbbbbbkbbbgwkg
bbbbbbbbkbbbgwkg
bbbbbbbbkbbbgggg
.gggggggggggggg.
...g..g...gg....
...gg.gg...gg...`),
  ourico: par(`
.....w..w.......
..w.ws.ws.w.....
..sw.ssss.sw....
w.ssssssssss....
ssswsswssswsff..
.wsssssssssffff.
sssswssswssfkfff
wsssssssssffkffe
.sswsswsssfffff.
..ffffffffffff..
...nn.....nn....`, `
.....w..w.......
..w.ws.ws.w.....
..sw.ssss.sw....
w.ssssssssss....
ssswsswssswsff..
.wsssssssssffff.
sssswssswssfkfff
wsssssssssffkffe
.sswsswsssfffff.
..ffffffffffff..
.....nn.nn......`),
  sapo: par(`
.........www....
........wwkkG...
..GGGGGGGwkkG...
.GGLLGGGGGGGGG..
GGGLGGGGGGGGGGG.
GGGGGGGGGGkkkkk.
GGGGGGGGLLLLLL..
lGGGllGGLLLLL...
llGGGllGGGLG....
.llllll.GG.GG...`, `
..........www...
.........wwkkG..
...GGGGGGGwkkG..
..GGLLGGGGGGGG..
.GGGLGGGGGGGGGG.
.GGGGGGGGGkkkkk.
GGGGGGGLLLLLL...
GGllGGGLLLL.....
.ll..GG..GG.....
ll....G...GG....
l...............`),
  morcego: par(`
m................m
mm....m....m....mm
mmm...mm..mm...mmm
mmmm..mmmmmm..mmmm
.mmmmmmMMMMmmmmmm.
..mmmmMyeyeMmmmm..
....mmMMMMMMmm....
......MwMMwM......
.......MMMM.......`, `
......m....m......
......mm..mm......
......mmmmmm......
..mmmmmMMMMmmmmm..
.mmmmmMyeyeMmmmmm.
mmmm.mMMMMMMm.mmmm
mmm...MwMMwM...mmm
mm.....MMMM.....mm
m................m`),
  flor: par(`
....pppp........
..ppPPPPpp......
.ppPPPPPPPpp....
.pPPPkPPPPPPkk..
ppPPPkPPPPPPPkk.
ppPPPPPPPPPPPkk.
.pPPPPPPPPPPkk..
.ppPPPPPPPpp....
..ppppppppp.....
.....GG.........
.....GG...LL....
.LL..GG..LLG....
.GLL.GG.LLG.....
..GLLGGLLG......
...GGGGGG.......`, `
.....pppp.......
...ppPPPPpp.....
..ppPPPPPPkkk...
..pPPPkPPkkkkk..
.ppPPPkPPkkvvk..
.ppPPPPPPkkvvk..
..pPPPPPPkkkkk..
..ppPPPPPPkkk...
...ppppppppp....
.....GG.........
.....GG...LL....
.LL..GG..LLG....
.GLL.GG.LLG.....
..GLLGGLLG......
...GGGGGG.......`)
};

// ---------- objetos ----------
const OBJ = {
  moeda: [`
..yyyy..
.yYYyya.
yYyaayya
yYyayyya
yYyayyya
yYyaayya
.yyyyaa.
..aaaa..`, `
..yyy.
.yYya.
.yYyya
.yYyya
.yYyya
.yYyya
.yyaa.
..aa..`, `
.yy.
.Ya.
.Ya.
.Ya.
.Ya.
.Ya.
.Ya.
.aa.`].map(t => pinta(t)),
  caco: pinta(`
.......ii.
.....iiic.
...iiiicc.
..iiYiccC.
.iiYYicC..
.iiiicC...
iiYiccC...
iiiccC....
.iccC.....
.cCC......
..C.......`),
  coracao: pinta(`
.vv..vv.
vVVvvvvr
vVvvvvvr
vvvvvvvr
.vvvvvr.
..vvvr..
...vr...`),
  vazio: pinta(`
.zz..zz.
zzzzzzzz
zzzzzzzz
zzzzzzzz
.zzzzzz.
..zzzz..
...zz...`),
  mola: [`
....vvvvvv....
..vvVVvvvvvv..
.vvVVvvwwvvvv.
vvwwvvvwwvvvvv
vvwwvvvvvvwwvv
vvvvvvvvvvwwvv
.rrrrrrrrrrrr.
.....wwff.....
.....wwff.....
....wwwfff....`, `
..............
..............
..............
..............
...vvvvvvvv...
.vvVVvvwwvvvv.
vvwwvvvwwvvwwv
rrrrrrrrrrrrrr
....wwwfff....
....wwwfff....`, `
...vvvvvvvv...
.vvVVvvwwvvvv.
vvwwvvvwwvvwwv
vvwwvvvvvvwwvv
.rrrrrrrrrrrr.
.....wwff.....
.....wwff.....
.....wwff.....
.....wwff.....
.....wwff.....
....wwwfff....`].map(t => pinta(t)),
  poste: [0, 1].map(q => pinta(`
...zzzz...
..zzzzzz..
.zqqqqqqz.
.zqQQQQqz.
.zqQQQQqz.
.zqqqqqqz.
..zzzzzz..
....tT....
....tT....
....tT....
....tT....
....tT....
....tT....
....tT....
....tT....
...ttTT...
..ttttTT..`, q ? {q: '#ffb03a', Q: '#fff6c0'} : {q: '#33405c', Q: '#46567a'})),
  totem: pinta(`
.....i.........
....ii.........
...iic.........
...iic.........
...iiic....c...
....iiicccc....
......ccc......
.......X.......
.....xXXXx.....
....xXXXXXx....
....xkkXkkx....
....xXkXkXx....
....xXXXXXx....
....xXkkkXx....
....zxxxxxz....
...xXXXXXXXx...
...xXrXrXrXx...
...xXXXXXXXx...
...zxxxxxxxz...
..xXXXXXXXXXx..
..xXXzXXXzXXx..
..zxxxxxxxxxz..
.xxxxxxxxxxxxx.
.zzzzzzzzzzzzz.`),
  placa: pinta(`
.TTTTTTTTTTT.
TTnnTnnnTnnTT
TTTTTTTTTTTTT
TTnnnnTnnnTTT
TTTTTTTTTTTTT
.ttttttttttt.
.....tT......
.....tT......
.....tT......
.....tT......`),
  semente: pinta(`
.ss.
sSSs
sSss
.ss.`), pena: pinta(`
...nw.
..nww.
.nwwn.
nnwn..
.nn...`),
  estalactite: null
};

// ---------- Carcará ----------
function carcara(pose) {
  const [c, x] = novo(60, 46), P = '#2a1f33', p2 = '#4a3850', B = '#fff0d6', L = '#ff8a2a', A = '#ffd23e';
  const asa = (dx, lado) => { // lado 1 frente, -1 fundo
    const cor = lado > 0 ? p2 : P;
    if (pose === 'cima') poli(x, cor, [[24 + dx, 24], [36 + dx, 22], [30 + dx - 14, 0], [22 + dx - 14, 3], [16 + dx - 8, 8], [14 + dx - 2, 14]]);
    else if (pose === 'baixo') poli(x, cor, [[24 + dx, 20], [36 + dx, 20], [28 + dx, 34], [20 + dx, 44], [14 + dx, 40], [10 + dx, 34]]);
    else if (pose === 'mergulho') poli(x, cor, [[24 + dx, 24], [36 + dx, 24], [24 + dx, 2], [14 + dx, 0], [16 + dx, 10]]);
    else poli(x, cor, [[22 + dx, 24], [36 + dx, 22], [16 + dx, 40], [2 + dx, 42], [6 + dx, 32]]);
    if (lado > 0) { const y0 = {cima: 8, baixo: 38, mergulho: 5, preso: 38}[pose]; for (let i = 0; i < 4; i++) { x.fillStyle = B; x.fillRect(13 + dx + i * 3, y0 - (pose === 'cima' || pose === 'mergulho' ? i : i - 1), 2, 2); } }
  };
  asa(6, -1);
  poli(x, P, [[6, 28], [20, 22], [20, 32], [4, 34]]); x.fillStyle = B; x.fillRect(6, 29, 4, 4); // cauda
  bola(x, P, 28, 27, 13, 9); bola(x, B, 37, 23, 7, 8);
  for (let i = 0; i < 3; i++) { x.fillStyle = P; x.fillRect(32 + i * 3, 27 + i, 2, 1); x.fillRect(31 + i * 3, 30, 2, 1); }
  bola(x, B, 42, 15, 7, 7); poli(x, P, [[33, 9], [38, 5], [46, 6], [49, 12], [36, 13], [30, 12]]); poli(x, P, [[34, 9], [28, 5], [34, 12]]); // boné de penas
  poli(x, L, [[45, 12], [51, 13], [51, 19], [46, 19]]); poli(x, '#8fb4d8', [[51, 13], [57, 16], [57, 21], [54, 18], [51, 18]]);
  if (pose === 'preso') { x.fillStyle = '#170d1a'; x.fillRect(43, 12, 1, 1); x.fillRect(45, 12, 1, 1); x.fillRect(44, 13, 1, 1); x.fillRect(43, 14, 1, 1); x.fillRect(45, 14, 1, 1); }
  else { x.fillStyle = '#fff'; x.fillRect(43, 12, 3, 3); x.fillStyle = '#c0182f'; x.fillRect(44, 13, 2, 2); x.fillStyle = P; x.fillRect(42, 11, 4, 1); }
  x.fillStyle = A; if (pose === 'mergulho' || pose === 'preso') { x.fillRect(27, 36, 2, 7); x.fillRect(33, 36, 2, 7); x.fillRect(25, 42, 5, 2); x.fillRect(32, 42, 5, 2); } else { x.fillRect(27, 35, 2, 4); x.fillRect(33, 35, 2, 4); x.fillRect(26, 38, 5, 2); x.fillRect(32, 38, 5, 2); }
  asa(0, 1);
  // colar com a lua roubada
  bola(x, '#fffbe0', 40, 27, 4); bola(x, '#d9c98a', 41.5, 26, 2.4);
  const d = contorno(c); return [d, vira(d)];
}
const CHEFE = {}; for (const p of ['cima', 'baixo', 'mergulho', 'preso']) CHEFE[p] = carcara(p);

// ---------- cenários ----------
const MUNDOS = [
  {terra:'#a8453a', escura:'#7c2f38', clara:'#cf6a48', topo:'#d9c23c', topo2:'#f7e87a', topo3:'#8f8a2c', fina:'#b98150', fina2:'#7a4a30', fora:'#7c2f38', ceu:['#4c2f7a','#8a3d86','#cf5880','#f58a6c','#ffc070','#ffe39a']},
  {terra:'#39407e', escura:'#262a5c', clara:'#5560a8', topo:'#3fb5a0', topo2:'#8ff0cf', topo3:'#25736e', fina:'#8a6ab8', fina2:'#54408a', fora:'#262a5c', ceu:['#141233','#18173d','#1d1c49','#232456','#2a2c62','#30346c']},
  {terra:'#6a5566', escura:'#4a3a50', clara:'#8e7484', topo:'#cfe59a', topo2:'#f4ffd0', topo3:'#7da05e', fina:'#c9a070', fina2:'#80604e', fora:'#4a3a50', ceu:['#14304a','#1d4c62','#2f7078','#5b9a8c','#9cc7a0','#dbe8b4']}
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function degrade(x, w, h, cores) {
  const n = cores.length - 1; for (let Y = 0; Y < h; Y++) { const p = Y / h * n, i = Math.min(n - 1, p | 0), f = p - i; x.fillStyle = cores[i]; x.fillRect(0, Y, w, 1); x.fillStyle = cores[i + 1]; for (let X = 0; X < w; X++) if (f * 16 > BAYER[(Y & 3) * 4 + (X & 3)] + .5) x.fillRect(X, Y, 1, 1); }
}
const LF = 512, AF = 272;
const onda = (X, ...h) => h.reduce((s, [k, a, f]) => s + a * Math.sin(X / LF * Math.PI * 2 * k + f), 0); // sempre emenda
function morro(x, cor, base, ...h) { x.fillStyle = cor; for (let X = 0; X < LF; X++) { const y = Math.round(base + onda(X, ...h)); x.fillRect(X, y, 1, AF - y); } return X => Math.round(base + onda(X, ...h)); }
function repete(x, X, r, fn) { for (const d of [-LF, 0, LF]) if (X + d > -r && X + d < LF + r) fn(X + d); }
function ipe(x, X, Y, s, cores, tronco, rnd) {
  const g = [0, 1, 2, 3, 4, 5, 6].map(() => [rnd() * 2 - 1, rnd() * 2 - 1, .55 + rnd() * .45]), pts = Array.from({length: 26 * s | 0}, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd()]);
  repete(x, X, 40 * s, q => {
    poli(x, tronco, [[q - 2 * s, Y + 3], [q - s, Y - 16 * s], [q - 8 * s, Y - 25 * s], [q - 6 * s, Y - 27 * s], [q, Y - 20 * s], [q + 7 * s, Y - 28 * s], [q + 9 * s, Y - 26 * s], [q + 2 * s, Y - 15 * s], [q + 3 * s, Y + 3]]);
    for (const [k, c] of [[0, cores[0]], [1, cores[1]], [2, cores[2]]]) for (const [a, b, r] of g) bola(x, c, q + a * 13 * s - k * 1.5 * s, Y - 31 * s + b * 7 * s - k * 2.2 * s, 9 * s * r * (1 - k * .3), 7 * s * r * (1 - k * .32));
    for (const [a, b, c] of pts) { x.fillStyle = cores[c < .5 ? 2 : 0]; x.fillRect(Math.round(q + a * 18 * s), Math.round(Y - 31 * s + b * 11 * s), 1, 1); }
  });
}
function nuvem(x, X, Y, s, cor, luz, rnd) { const g = [0, 1, 2, 3, 4].map(i => [(i - 2) * 9 * s, rnd() * 4 * s, (6 + rnd() * 6) * s]); repete(x, X, 50 * s, q => { for (const [a, b, r] of g) bola(x, luz, q + a, Y - b, r, r * .7); for (const [a, b, r] of g) bola(x, cor, q + a + 1, Y - b + 2.5 * s, r, r * .66); }); }
// devolve [camada, velocidade em relação à câmera] do fundo para a frente
function fundo(m) {
  const R = sorte(77 + m), M = MUNDOS[m], cam = () => { const [c, x] = novo(LF, AF); return [c, x]; }, [ceu, cx] = cam(), [a, ax] = cam(), [b, bx] = cam(), [d, dx] = cam();
  degrade(cx, LF, AF, M.ceu);
  if (m === 0) {
    for (let i = 0; i < 40; i++) { cx.fillStyle = '#ffe9c9'; cx.fillRect(R() * LF | 0, R() * 80 | 0, 1, 1); }
    // o lugar vazio onde a lua ficava
    for (let i = 0; i < 44; i += 2) { const q = i / 44 * Math.PI * 2; cx.fillStyle = '#e7a5b8'; cx.fillRect(Math.round(330 + Math.cos(q) * 20), Math.round(52 + Math.sin(q) * 20), 2, 2); }
    bola(cx, '#fff3b8', 120, 196, 30); for (let i = 0; i < 5; i++) { cx.fillStyle = M.ceu[4]; cx.fillRect(80, 200 + i * 5, 80, 1 + i * .6 | 0); }
    for (let i = 0; i < 6; i++) nuvem(ax, i * 90 + R() * 40, 90 + R() * 60, .8 + R() * .5, '#e8748a', '#ffb58a', R);
    morro(ax, '#a8467c', 196, [2, 14, 1], [5, 6, 2]); morro(ax, '#8a376f', 214, [3, 10, 3], [7, 4, 0]);
    const y1 = morro(bx, '#6c2b5e', 226, [2, 9, 0], [5, 4, 2]);
    for (let i = 0; i < 9; i++) { const X = i * 57 + R() * 30 | 0; ipe(bx, X, y1((X + LF) % LF), .7 + R() * .3, i % 3 ? ['#b8623c', '#dd8d3e', '#ffc24a'] : ['#8c3a78', '#bf4f8e', '#f080a8'], '#4a1f48', R); }
    const y2 = morro(dx, '#4c2050', 250, [3, 7, 1], [8, 3, 2]);
    for (let i = 0; i < 5; i++) { const X = i * 102 + R() * 50 | 0; ipe(dx, X, y2((X + LF) % LF), 1.15 + R() * .35, i % 2 ? ['#c98a1e', '#f2b92c', '#ffe46a'] : ['#a83a78', '#dd5c94', '#ff9dbb'], '#3a173d', R); }
    for (let X = 0; X < LF; X += 3) { dx.fillStyle = '#4c2050'; dx.fillRect(X, y2(X) - 2 - R() * 5, 1, 7); }
  } else if (m === 1) {
    for (let i = 0; i < 26; i++) { const X = R() * LF, h = 20 + R() * 70, w = 6 + R() * 14; repete(ax, X, 30, q => { poli(ax, '#1c1b45', [[q - w, 0], [q + w, 0], [q, h]]); poli(ax, '#1c1b45', [[q - w + 9, AF], [q + w + 9, AF], [q + 9, AF - h * .9]]); }); }
    morro(ax, '#1c1b45', 235, [3, 12, 0], [7, 6, 1]);
    for (let i = 0; i < 16; i++) { const X = R() * LF, w = 8 + R() * 12, h = 14 + R() * 50; repete(bx, X, 40, q => { poli(bx, '#2f3270', [[q - w, 0], [q + w, 0], [q + 2, h]]); poli(bx, '#3d428a', [[q - w, 0], [q - w * .4, 0], [q + 1, h]]); }); }
    morro(bx, '#2f3270', 246, [2, 9, 0], [5, 8, 2]);
    for (let i = 0; i < 13; i++) { const X = R() * LF, Y = 232 + R() * 22, s = .8 + R() * .9, rosa = R() < .55, c = rosa ? ['#3f2f74', '#5a3f8e', '#8465b4'] : ['#26487a', '#356594', '#5a92b8'];
      repete(bx, X, 30, q => { for (const [k, h, l] of [[-9, 16, -4], [8, 20, 5], [0, 32, 0]]) { const u = q + k * s, H = h * s, L = l * s; poli(bx, c[0], [[u - 4 * s, Y + 8], [u + 4 * s, Y + 8], [u + 4 * s + L, Y - H], [u + L, Y - H - 5 * s], [u - 4 * s + L, Y - H]]); poli(bx, c[1], [[u - 4 * s, Y + 8], [u + s, Y + 8], [u + s + L, Y - H], [u + L, Y - H - 5 * s], [u - 4 * s + L, Y - H]]); poli(bx, c[2], [[u - 3 * s, Y], [u - 2 * s, Y], [u - 2 * s + L, Y - H], [u - 3 * s + L, Y - H]]); } }); }
  } else {
    for (let i = 0; i < 7; i++) nuvem(cx, i * 76 + R() * 40, 40 + R() * 50, 1.6 + R(), '#1a4258', '#2b6473', R);
    const pico = (x, X, h, w, c1, c2, neve) => repete(x, X, w, q => { poli(x, c1, [[q - w, AF], [q, AF - h], [q + w, AF]]); poli(x, c2, [[q, AF - h], [q + w, AF], [q + w * .25, AF]]); poli(x, neve, [[q - w * .16, AF - h * .84], [q, AF - h], [q + w * .16, AF - h * .84], [q + w * .05, AF - h * .88], [q - w * .04, AF - h * .8]]); });
    for (let i = 0; i < 6; i++) pico(ax, i * 86 + R() * 30, 110 + R() * 60, 60 + R() * 24, '#4d8587', '#3d7278', '#eaf5d8');
    for (let i = 0; i < 6; i++) nuvem(ax, i * 90 + R() * 30, 236 + R() * 20, 1.8 + R(), '#a9cfae', '#dcebc4', R);
    for (let i = 0; i < 4; i++) pico(bx, i * 128 + R() * 40, 80 + R() * 50, 46 + R() * 20, '#2b5a6a', '#214a5c', '#cfe5cc');
    for (let i = 0; i < 8; i++) nuvem(bx, i * 66 + R() * 30, 262 + R() * 14, 1.7 + R(), '#79ae9e', '#c5dfb8', R);
  }
  return [[ceu, 0], [a, .14], [b, .3], ...(m === 0 ? [[d, .5]] : [])];
}

// ---------- blocos ----------
// camada parada da fase inteira, com a borda de cada bloco conforme os vizinhos
function pintarFase(f) {
  const M = MUNDOS[f.mundo], [c, x] = novo(f.w * 16, f.h * 16), R = sorte(f.w * 31 + f.h), cheio = (X, Y) => X < 0 || X >= f.w || Y >= f.h || (Y >= 0 && '#X%'.includes(f.grade[Y * f.w + X])) || (Y < 0 && f.mundo === 1);
  const p = (cor, X, Y, w = 1, h = 1) => { x.fillStyle = cor; x.fillRect(X, Y, w, h); };
  for (let Y = 0; Y < f.h; Y++) for (let X = 0; X < f.w; X++) {
    const k = f.grade[Y * f.w + X], a = X * 16, b = Y * 16;
    if (k === '#' || k === 'X') {
      bloco(x, M, a, b, cheio(X, Y - 1), cheio(X, Y + 1), cheio(X - 1, Y), cheio(X + 1, Y), R);
      const dentro = [-1, 0, 1].every(i => [-1, 0, 1].every(j => cheio(X + i, Y + j)));
      if (dentro && f.mundo === 1) { x.globalAlpha = .5; p(M.escura, a, b, 16, 16); x.globalAlpha = 1; }
      if (!cheio(X, Y - 1) && f.grade[(Y - 1) * f.w + X] === ' ') enfeite(p, f.mundo, a, b, R);
    } else if (k === '=') {
      const e = f.grade[Y * f.w + X - 1] !== '=', d = f.grade[Y * f.w + X + 1] !== '=';
      p(CONT, a, b, 16, 7); p(M.fina, a + (e ? 1 : 0), b + 1, 16 - (e ? 1 : 0) - (d ? 1 : 0), 3); p(M.fina2, a + (e ? 1 : 0), b + 4, 16 - (e ? 1 : 0) - (d ? 1 : 0), 2); p(CONT, a + 7, b + 1, 1, 5); p('#ffffff44', a + (e ? 1 : 0), b + 1, 16 - (e ? 1 : 0) - (d ? 1 : 0), 1);
      if (e || d) { p(CONT, a + (e ? 3 : 10), b + 7, 3, 3); p(M.fina2, a + (e ? 4 : 11), b + 6, 1, 3); }
    } else if (k === '^' || k === 'v') {
      const s = k === '^';
      for (let i = 0; i < 2; i++) { const q = a + i * 8; poli(x, CONT, s ? [[q, b + 16], [q + 4, b + 4], [q + 8, b + 16]] : [[q, b], [q + 4, b + 12], [q + 8, b]]); poli(x, f.mundo === 1 ? '#d9b8f0' : '#e6e2ea', s ? [[q + 1, b + 16], [q + 4, b + 6], [q + 7, b + 16]] : [[q + 1, b], [q + 4, b + 10], [q + 7, b]]); poli(x, f.mundo === 1 ? '#8a62b8' : '#9a90a8', s ? [[q + 4, b + 16], [q + 4, b + 6], [q + 7, b + 16]] : [[q + 4, b], [q + 4, b + 10], [q + 7, b]]); }
    }
  }
  return c;
}
function bloco(x, M, a, b, cima, baixo, esq, dir, R) {
  const p = (cor, X, Y, w = 1, h = 1) => { x.fillStyle = cor; x.fillRect(X, Y, w, h); };
  p(M.terra, a, b, 16, 16);
  for (let i = 0; i < 4; i++) p(R() < .5 ? M.escura : M.clara, a + (R() * 14 | 0), b + (R() * 14 | 0), 1 + R() * 3 | 0, 1 + R() * 2 | 0);
  if (R() < .16) { const X = a + 3 + (R() * 7 | 0), Y = b + 5 + (R() * 6 | 0); p(M.escura, X, Y, 5, 4); p(M.clara, X, Y, 4, 3); p(M.terra, X + 1, Y + 1, 3, 2); }
  if (!esq) { p(CONT, a, b, 1, 16); p(M.clara, a + 1, b, 1, 16); } if (!dir) { p(CONT, a + 15, b, 1, 16); p(M.escura, a + 13, b, 2, 16); }
  if (!baixo) { p(M.escura, a, b + 12, 16, 3); p(CONT, a, b + 15, 16, 1); }
  if (!cima) { p(CONT, a, b, 16, 1); p(M.topo2, a, b + 1, 16, 1); p(M.topo, a, b + 2, 16, 3); for (let i = 0; i < 16; i += 2) { const h = 1 + R() * 4 | 0; p(M.topo, a + i, b + 5, 2, h); p(M.topo3, a + i, b + 5 + h, 2, 1); } if (!esq) p(CONT, a, b, 1, 9); if (!dir) p(CONT, a + 15, b, 1, 9); }
}
function enfeite(p, m, a, b, R) { const q = R(), M = MUNDOS[m];
  if (q < .34) for (let i = 0; i < 4; i++) { const h = 2 + R() * 5 | 0; p(i % 2 ? M.topo : M.topo3, a + 2 + i * 3, b - h, 1, h + 1); }
  else if (q < .44 && m !== 1) { const c = ['#ff7aa8', '#ffd23e', '#fff0d6'][R() * 3 | 0]; p(M.topo3, a + 7, b - 6, 1, 6); p(c, a + 6, b - 9, 3, 3); p(c, a + 5, b - 8, 5, 1); p('#a8453a', a + 7, b - 8); }
  else if (q < .42) { p('#4fc0d8', a + 6, b - 7, 3, 7); p('#c8fbff', a + 6, b - 7, 1, 6); p('#2a6a94', a + 9, b - 4, 2, 4); }
}
// blocos que mudam durante a fase
const SOLTOS = MUNDOS.map(M => { const f = (fn) => { const [c, x] = novo(16, 16); fn(x, (cor, X, Y, w = 1, h = 1) => { x.fillStyle = cor; x.fillRect(X, Y, w, h); }); return c; }, R = sorte(5);
  return {
    R: f((x, p) => { p(CONT, 0, 0, 16, 16); p(M.clara, 1, 1, 14, 14); p(M.terra, 2, 3, 13, 12); for (const [X, Y, w, h] of [[7, 1, 1, 4], [8, 4, 1, 3], [6, 7, 3, 1], [5, 8, 1, 3], [4, 10, 1, 4], [9, 7, 3, 1], [12, 8, 1, 3], [13, 10, 1, 2], [8, 8, 1, 6]]) p(CONT, X, Y, w, h); p(M.topo2, 1, 1, 14, 1); }),
    t: f((x, p) => { p(CONT, 0, 0, 16, 12); p('#e9d8b0', 1, 1, 14, 3); p('#bfa57c', 1, 4, 14, 5); p('#8a7258', 1, 9, 14, 2); for (const [X, Y, w, h] of [[4, 1, 1, 4], [5, 5, 2, 1], [6, 6, 1, 5], [11, 1, 1, 3], [10, 4, 1, 3], [11, 7, 1, 4]]) p('#5a4438', X, Y, w, h); }),
    '%': f((x, p) => bloco(x, M, 0, 0, true, true, true, true, R)),
    a: f((x, p) => cristal(p, '#d4488f', '#ff8cc0', '#ffd9ea')), b: f((x, p) => cristal(p, '#2a86b8', '#5fd0ea', '#d8fbff')),
    A: f((x, p) => apagado(p, '#ff8cc0')), B: f((x, p) => apagado(p, '#5fd0ea')),
    tabua: (() => { const [c, x] = novo(48, 10), p = (cor, X, Y, w, h) => { x.fillStyle = cor; x.fillRect(X, Y, w, h); }; p(CONT, 0, 0, 48, 9); p('#e0a860', 1, 1, 46, 3); p('#b0703c', 1, 4, 46, 3); p('#7a4a30', 1, 7, 46, 1); for (const X of [11, 23, 35]) p(CONT, X, 1, 1, 7); for (const X of [4, 42]) { p(CONT, X - 1, 0, 4, 10); p('#c9cede', X, 1, 2, 8); } return c; })()
  }; });
function cristal(p, e, m, c) { p(CONT, 0, 0, 16, 16); p(m, 1, 1, 14, 14); p(e, 8, 1, 7, 14); p(e, 1, 10, 14, 5); p(c, 2, 2, 5, 2); p(c, 2, 2, 2, 7); p(m, 9, 3, 4, 5); p(c, 11, 11, 2, 2); }
function apagado(p, c) { for (let i = 0; i < 16; i += 4) { p(c, i + 1, 0, 2, 1); p(c, i + 1, 15, 2, 1); p(c, 0, i + 1, 1, 2); p(c, 15, i + 1, 1, 2); } p(c, 7, 7, 2, 2); }
OBJ.estalactite = (() => { const [c, x] = novo(12, 16); poli(x, '#5560a8', [[0, 0], [12, 0], [6, 16]]); poli(x, '#8f9ade', [[1, 0], [5, 0], [6, 14]]); return contorno(c); })();

// ---------- ícones da tela (desenhados aqui para não depender de emoji) ----------
const ICO = {
  pausa:`
www..www
www..www
www..www
www..www
www..www
www..www
www..www`, som:`
...ww....w..
..www..w..w.
wwwww...w.w.
wwwww...w.w.
wwwww...w.w.
..www..w..w.
...ww....w..`, mudo:`
...ww.......
..www.v...v.
wwwww..v.v..
wwwww...v...
wwwww..v.v..
..www.v...v.
...ww.......`, esq:`
....ww
...www
..wwww
.wwwww
..wwww
...www
....ww`, dir:`
ww....
www...
wwww..
wwwww.
wwww..
www...
ww....`, pulo:`
...www...
..wwwww..
.wwwwwww.
wwwwwwwww
...www...
...www...
...www...`, baixo:`
...www...
...www...
...www...
wwwwwwwww
.wwwwwww.
..wwwww..
...www...`, cadeado:`
..www..
.w...w.
.w...w.
yyyyyyy
yyykyyy
yyykyyy
yyyyyyy`, tempo:`
...www...
.ww...ww.
.w..k..w.
w...k...w
w...kkk.w
w.......w
.w.....w.
.ww...ww.
...www...`};
const url = c => c.toDataURL();
const ICONES = {}; for (const n in ICO) ICONES[n] = url(pinta(ICO[n]));
Object.assign(ICONES, {coracao: url(OBJ.coracao), vazio: url(OBJ.vazio), moeda: url(OBJ.moeda[0]), caco: url(OBJ.caco)});
{ const c = OBJ.caco, [d, x] = novo(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#7d7698'; x.fillRect(0, 0, 20, 20); x.globalCompositeOperation = 'destination-over'; ICONES.cacoFalta = url(d); }

window.Arte = {novo, bola, poli, heroi, RABO, BICHO, OBJ, CHEFE, MUNDOS, SOLTOS, fundo, pintarFase, ICONES, degrade, nuvem, ipe, sorte, contorno, LF, AF, CONT};
})();
