// Pixel art desenhada por código. Cada desenho é uma grade de cores que vira um canvas.
const COR = {k:'#1b0f24',w:'#fff6e0',y:'#ffd23f',o:'#ff8a1f',r:'#ee3b2e',R:'#a01c30',b:'#3b8dff',B:'#1d45a8',c:'#6fe6ee',
  g:'#58d05a',G:'#1f8a4c',p:'#ff6ec0',P:'#8a3398',s:'#d5cfd2',S:'#8b8794',D:'#4c4757',n:'#c8702a',N:'#743616',t:'#ffb873',v:'#3a1d5c'};
const COBRE = ['N','n','n','t'], ACO = ['D','S','S','s'], FOLHA = ['#0f5a3a','G','g','#b4f07a'], OURO = ['#a8560f','o','y','w'],
  RUBI = ['#6e1028','R','r','#ff9a7a'], ROXO = ['#4a1a60','P','#c04fb8','#ff9ede'], AZUL = ['#12307a','B','b','c'], GELO = ['#4a86a8','#8cc9dc','#c9f0f4','w'];
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

class Grade {
  constructor(w, h, volta) { this.w = w; this.h = h; this.volta = volta; this.a = new Array(w * h).fill(null); }
  p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (this.volta) y = ((y % this.h) + this.h) % this.h;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c && (COR[c] || c);
  }
  tom(x, y, l, cs) { // escolhe o tom com pontilhado
    const v = l * cs.length - .5 + (BAYER[(((y | 0) & 3) << 2) + ((x | 0) & 3)] / 16 - .5) * .8;
    return cs[Math.max(0, Math.min(cs.length - 1, Math.round(v)))];
  }
  el(cx, cy, rx, ry, cs) { // elipse com luz vinda de cima
    if (!Array.isArray(cs)) cs = [cs];
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / (rx + .3), ny = (y - cy) / (ry + .3), d = nx * nx + ny * ny;
      if (d <= 1) this.p(x, y, this.tom(x, y, .72 - .5 * ny - .42 * d, cs));
    }
  }
  po(pts, cs) { // polígono, mais claro em cima
    if (!Array.isArray(cs)) cs = [cs];
    const ys = pts.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = Math.round(y0); y <= y1; y++) {
      const xs = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= xs[i + 1]; x++) this.p(x, y, this.tom(x, y, 1 - (y - y0) / (y1 - y0 + 1), cs));
    }
  }
  li(x0, y0, x1, y1, e, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let a = 0; a < e; a++) for (let b = 0; b < e; b++) this.p(x + a - (e - 1) / 2, y + b - (e - 1) / 2, c); }
  }
  tx(x, y, linhas) { linhas.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && this.p(x + i, y + j, c))); }
  espelha() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w >> 1; x++) this.a[y * this.w + this.w - 1 - x] = this.a[y * this.w + x]; }
  borda(c = COR.k) {
    const o = this.a.slice(), v = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && o[y * this.w + x];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!v(x, y) && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) this.a[y * this.w + x] = c;
  }
  canvas(cor) {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const x = c.getContext('2d'), im = x.createImageData(this.w, this.h);
    this.a.forEach((h, i) => { if (!h) return; const n = parseInt((cor || h).slice(1), 16); im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = n >> 8 & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255; });
    x.putImageData(im, 0, 0); return c;
  }
}
// desenho com um ou mais quadros; "luz" é a versão branca usada quando leva tiro
const SPR = {};
function desenho(nome, w, h, fn, {quadros = 1, espelho = true, borda = true} = {}) {
  const q = [], luz = [];
  for (let f = 0; f < quadros; f++) { const g = new Grade(w, h); fn(g, f); if (espelho) g.espelha(); if (borda) g.borda(); q.push(g.canvas()); luz.push(g.canvas('#ffffff')); }
  SPR[nome] = {q, luz, w, h};
}

// ---- naves
desenho('arara', 20, 22, (g, f) => {
  g.tx(1, 1, ['........r','.......rr','.......rw','......rww','......rwc','......rcB','.....rrwB','.....yrrw','...bbyrrr','..bbbyrrR','.bbbbyyrR','bbbbBbyrR','bbBBBbbrR','bB.BBBbrr','B...BBrro','......rRo','......rRr','......b.r','.......br']);
});
desenho('beijaflor', 18, 22, g => {
  g.tx(1, 1, ['.......D','.......S','.......S','.......D','......gg','......gw','......wB','.....Ggg','.....ggp','..c.Gggp','.cccGggp','ccccgggp','cwccGggG','.ccc.Ggg','..cc.Ggg','.....GgG','....Gg.G','....G..g']);
});
desenho('tucano', 24, 22, g => {
  g.tx(1, 1, ['..........o','.........oy','.........oy','........ooy','........oor','.......DDoo','.......Dwwb','......DDwbk','......DDwww','....SDDDwyy','..SSDDDDwyy','SSSDDDvvDww','SSDDDvvvDDD','sDDDvvvvDDD','SDD.vvvDDDD','D....vvDDDr','........DDr','........DDD','.........DD','.........SD']);
});

// ---- inimigos, sempre virados para baixo
desenho('sauva', 18, 18, (g, f) => {
  for (const [y, k] of [[8, -1], [9, 1], [10, 3]]) g.li(7, y, 2, y + k + (f ? 1 : 0), 1, 'n');
  g.el(8.5, 4.5, 4, 3.6, COBRE); g.el(8.5, 9, 2.2, 1.8, COBRE); g.el(8.5, 12.4, 3.4, 2.4, COBRE);
  g.p(6, 13, 'c'); g.p(6, 12, 'w'); g.li(6, 15, f ? 7 : 6, 16, 1, 's'); g.p(4, 16, f ? null : 's');
}, {quadros: 2});
desenho('vespa', 22, 20, (g, f) => {
  g.po(f ? [[8, 8], [1, 2], [1, 7]] : [[8, 8], [1, 9], [3, 13]], ['#8fc6d8', 'c', 'w']);
  g.el(10.5, 5.5, 3.6, 4.6, OURO); g.li(7, 3, 10, 3, 1, 'k'); g.li(7, 6, 10, 6, 1, 'k'); g.li(7, 8, 10, 8, 1, 'k');
  g.el(10.5, 11, 2.6, 2, ['N', 'D', 'S']); g.el(10.5, 14.5, 3.6, 2.6, OURO); g.p(8, 15, 'r'); g.p(8, 14, 'r'); g.p(9, 18, 'r'); g.p(10, 18, 'r');
}, {quadros: 2});
desenho('besouro', 30, 28, (g, f) => {
  for (const y of [9, 14, 19]) { g.li(7, y, 2, y + (f ? 2 : 0), 2, 'S'); }
  g.el(14.5, 11, 10, 9.5, FOLHA); g.li(14, 2, 14, 20, 1, '#0f5a3a'); g.el(10, 8, 1.8, 1.8, ['g', '#b4f07a']);
  g.el(14.5, 20, 6, 3.4, ACO); g.p(10, 21, 'r'); g.p(11, 21, 'r'); g.li(14, 22, 14, 26, 2, 's'); g.li(10, 23, 11, 25, 1, 's');
}, {quadros: 2});
desenho('libelula', 28, 20, (g, f) => {
  const d = f ? 2 : 0; g.po([[12, 8], [1, 3 + d], [2, 7 + d]], ['b', 'c', 'w']); g.po([[12, 11], [3, 9 + d], [4, 13 + d]], ['b', 'c', 'w']);
  g.li(13, 1, 13, 9, 2, 'B'); g.li(13, 1, 13, 1, 2, 'c'); g.p(13, 4, 'c'); g.p(13, 7, 'c'); g.el(13.5, 11, 2.6, 3, AZUL); g.el(13.5, 15.6, 3.4, 2.2, RUBI); g.p(11, 16, 'w');
}, {quadros: 2});
desenho('cigarra', 28, 26, (g, f) => {
  g.po([[10, 13], [f ? 1 : 3, 2], [7, 1], [12, 8]], ['#c98fd0', '#e8c8ee', 'w']);
  g.el(13.5, 10, 6, 8, ROXO); for (const y of [6, 9, 12]) g.li(8, y, 13, y + 1, 1, '#4a1a60');
  g.el(13.5, 19, 8, 3.6, ROXO); g.el(6.5, 19, 2.6, 2.6, ['o', 'y', 'w']); g.p(6, 20, 'k'); g.p(13, 22, 'y');
}, {quadros: 2});
desenho('lagarta', 16, 16, g => { g.li(3, 7, 1, 5, 1, 'y'); g.li(3, 9, 1, 11, 1, 'y'); g.el(7.5, 7.5, 5, 5, RUBI); g.el(7.5, 7.5, 1.6, 1.6, ['y', 'w']); });
desenho('lagartaCab', 20, 20, g => { g.li(6, 14, 4, 17, 1, 's'); g.li(5, 5, 2, 1, 1, 'y'); g.el(9.5, 9.5, 7, 6.4, RUBI); g.el(6, 11, 2, 2, ['y', 'w']); g.p(6, 12, 'k'); g.p(7, 12, 'k'); });
desenho('aranha', 28, 22, (g, f) => {
  for (const [y, a, b] of [[8, 2, 4], [10, 7, 12], [12, 13, 18]]) { g.li(10, y, 4, a, 1, 'S'); g.li(4, a, 1, b + (f ? 1 : 0), 1, 's'); }
  g.el(13.5, 7, 5.4, 5.6, ['#2c1836', 'v', 'P', 'p']); g.el(13.5, 14.5, 4.2, 3.2, ['#2c1836', 'v', 'P']); g.p(11, 16, 'r'); g.p(12, 14, 'r'); g.p(13, 16, 'r'); g.p(12, 18, 's');
  g.li(13, 5, 13, 8, 1, 'r'); g.p(12, 5, 'r'); g.p(12, 8, 'r');
}, {quadros: 2});
desenho('tatu', 20, 20, (g, f) => {
  g.el(9.5, 9.5, 8, 8, ACO);
  for (let i = -1; i < 2; i++) f === 0 ? g.li(3, 9 + i * 5, 16, 9 + i * 5, 1, 'D') : f === 1 ? g.li(4 + i * 3, 5 + i * 3 + 6, 12 + i * 3, 3 + i * 3 + 3, 1, 'D') : f === 2 ? g.li(9 + i * 5, 3, 9 + i * 5, 16, 1, 'D') : g.li(6 + i * 3, 5 - i * 3 + 2, 12 + i * 3, 12 - i * 3 + 1, 1, 'D');
  g.el(9.5, 9.5, 2, 2, ['o', 'y']);
}, {quadros: 4, espelho: false});
desenho('vagalume', 20, 20, (g, f) => {
  g.po(f ? [[8, 9], [1, 5], [2, 9]] : [[8, 9], [2, 11], [4, 14]], ['c', 'w']);
  g.el(9.5, 6, 4.4, 5, f ? ['y', 'w'] : ['o', 'y', 'w']); g.el(9.5, 12, 3.4, 2.6, ['B', 'b']); g.el(9.5, 15.5, 2.6, 2, ['R', 'r']); g.p(8, 16, 'w');
}, {quadros: 2});

// ---- chefões
desenho('tanajura', 84, 66, (g, f) => {
  const d = f ? 2 : 0;
  g.po([[36, 26], [8, 4 + d], [2, 12 + d], [6, 22 + d], [30, 32]], ['#9a5a3a', '#d89a6a', '#ffdcb0']); g.li(34, 27, 6, 10 + d, 1, 'N'); g.li(32, 29, 8, 19 + d, 1, 'N');
  for (const [y, k] of [[32, -2], [37, 4], [42, 11]]) { g.li(34, y, 20, y + k - 3, 3, 'n'); g.li(20, y + k - 3, 12, y + k + 6 - d, 2, 't'); }
  g.el(41.5, 17, 19, 15, COBRE); for (const y of [9, 16, 23]) { g.li(24, y + 2, 32, y + 4, 1, 'N'); g.li(32, y + 4, 42, y + 5, 1, 'N'); }
  g.el(41.5, 17, 6, 5, RUBI); g.el(41.5, 37, 8, 7, COBRE); g.el(41.5, 51, 13, 8.5, COBRE);
  g.el(33, 52, 3.4, 3.4, ['r', 'o', 'y']); g.p(33, 53, 'k'); g.p(34, 53, 'k'); g.li(33, 58, 30 + d, 63, 3, 's'); g.li(30 + d, 63, 35 + d, 64, 2, 's');
  g.tx(36, 40, ['y....y', 'yy..yy', 'yyyyyy', 'yryyry'].map(s => s.slice(0, 6)));
}, {quadros: 2});
desenho('louvadeus', 100, 72, (g, f) => {
  const d = f ? 3 : 0;
  g.po([[46, 20], [24, 2 + d], [14, 6 + d], [30, 30], [44, 34]], ['#2f8f5a', '#8fe08a', '#e6ffc0']); g.li(44, 24, 20, 6 + d, 1, 'G');
  g.li(44, 34, 30, 44, 3, 'G'); g.li(30, 44, 24, 60, 2, 'g'); g.li(44, 38, 34, 54, 3, 'G'); g.li(34, 54, 32, 68, 2, 'g');
  g.li(44, 32, 22, 26 - d, 5, 'G'); g.li(22, 26 - d, 12, 34 - d, 5, 'g');
  g.po([[10, 30 - d], [2, 40 - d], [2, 56 - d], [8, 68 - d], [9, 52 - d], [17, 38 - d]], ['S', 's', 'w']); for (let i = 0; i < 4; i++) g.p(9, 46 + i * 4 - d, 'r');
  g.el(49.5, 18, 8, 17, FOLHA); for (const y of [8, 15, 22, 29]) g.li(43, y, 50, y + 2, 1, '#0f5a3a');
  g.el(49.5, 40, 5, 8, FOLHA); g.po([[34, 46], [66, 46], [50, 64]], FOLHA); g.el(37, 48, 5, 4.4, ['r', 'o', 'y']); g.p(37, 49, 'k'); g.p(38, 49, 'k');
  g.li(44, 46, 38, 38, 1, 'g'); g.el(49.5, 52, 2.6, 2.6, OURO); g.li(47, 63, 47, 66, 1, 's');
}, {quadros: 2});
desenho('mariposa', 112, 72, (g, f) => {
  const d = f ? 5 : 0;
  g.po([[52, 26], [38, 4], [16, 2 + d], [3, 12 + d], [8, 32], [30, 42], [52, 38]], GELO); g.po([[52, 36], [28, 40], [14, 52 - d], [22, 66 - d], [36, 64], [50, 48]], ['#3a6f98', '#7ab8d4', '#c9f0f4']);
  g.el(24, 20 + d / 2, 8, 8, ['#2a4f7a', 'B', 'b']); g.el(24, 20 + d / 2, 4.4, 4.4, OURO); g.el(24, 20 + d / 2, 1.6, 1.6, 'k'); g.el(31, 53 - d / 2, 4.6, 4.6, ROXO);
  g.li(48, 28, 14, 10 + d, 1, '#4a86a8'); g.li(48, 34, 16, 30, 1, '#4a86a8');
  g.el(55.5, 22, 7, 16, ['#6a5a86', '#b0a4c8', '#ece4f4', 'w']); for (const y of [12, 18, 24, 30]) g.li(49, y, 56, y + 2, 1, '#6a5a86');
  g.el(55.5, 42, 9, 7, ['#6a5a86', '#b0a4c8', 'w']); g.el(55.5, 53, 8, 6, ['#6a5a86', '#b0a4c8', 'w']); g.el(50, 54, 3.2, 3.2, ['R', 'r', 'p']); g.p(50, 53, 'w');
  g.li(51, 58, 40, 66, 1, 'w'); g.li(45, 62, 42, 59, 1, 'w'); g.li(42, 65, 38, 62, 1, 'w');
}, {quadros: 2});
desenho('colmeia', 124, 84, (g, f) => {
  const d = f ? 1 : 0;
  for (const [y, k] of [[30, -12], [42, 2], [54, 16]]) { g.li(40, y, 20, y + k, 5, 'P'); g.li(20, y + k, 8, y + k + 14 + d * 2, 4, '#c04fb8'); g.li(8, y + k + 14 + d * 2, 8, y + k + 20 + d * 2, 2, 's'); }
  g.el(61.5, 36, 36, 32, ['#7a3a10', '#b8641a', '#ee9a2a', '#ffd97a']);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const x = 26 + i * 11 + (j & 1) * 5.5, y = 12 + j * 9; if (Math.hypot((x - 61.5) / 32, (y - 36) / 28) < 1) { g.el(x, y, 4, 3.4, ['#4a1a10', '#7a3a10']); if ((i * 3 + j + f) % 4 === 0) g.el(x, y, 1.8, 1.6, ['r', 'y']); } }
  g.el(61.5, 38, 15, 14, ['#2c1030', '#5a1e58', 'P']); g.el(61.5, 38, 10 + d, 9 + d, RUBI); g.el(61.5, 38, 5, 5, ['o', 'y', 'w']); g.li(61, 33, 61, 43, 2, 'k');
  g.el(61.5, 68, 15, 9, ROXO); g.el(52, 69, 3.6, 3, ['o', 'y', 'w']); g.p(52, 70, 'k'); g.p(53, 70, 'k'); g.li(54, 75, 50 + d, 81, 3, 's'); g.li(50 + d, 81, 56, 82, 2, 's');
  g.tx(50, 55, ['y.....y....y', 'yy...yyy...y', 'yyy.yyyyy.yy', 'yyyyyyryyyyy']); g.el(30, 58, 6, 6, ACO); g.el(30, 60, 3, 3, ['R', 'r']);
}, {quadros: 2});

// ---- itens e tiros
const icone = (nome, cs, fn) => desenho(nome, 17, 17, g => { g.el(8, 8, 7.4, 7.4, cs[0]); g.el(8, 8, 6, 6, cs[1]); fn(g); }, {espelho: false});
icone('i-duplo', ['w', 'B'], g => { for (const x of [5, 10]) { g.li(x, 5, x, 11, 1, 'y'); g.li(x + 1, 5, x + 1, 11, 1, 'w'); } });
icone('i-espalhado', ['w', 'R'], g => { g.li(8, 12, 8, 4, 1, 'w'); g.li(8, 12, 4, 6, 1, 'y'); g.li(8, 12, 12, 6, 1, 'y'); g.p(7, 5, 'w'); g.p(9, 5, 'w'); });
icone('i-escudo', ['w', 'G'], g => g.tx(4, 4, ['wwwwwwwww', 'wccccbbbw', 'wccccbbbw', 'wccccbbbw', '.wcccbbw.', '..wccbw..', '...wwww..', '....w....']));
icone('i-bomba', ['w', 'P'], g => { g.el(8, 9, 3.6, 3.6, ['k', 'D', 'S']); g.li(9, 5, 11, 4, 1, 't'); g.p(12, 4, 'y'); g.p(7, 7, 'w'); });
icone('i-vida', ['w', 'v'], g => g.tx(4, 5, ['.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....']));
desenho('semente', 7, 7, g => g.tx(1, 1, ['..y..', '.ywy.', 'ywyoo', '.yoo.', '..o..']), {espelho: false});
desenho('t-pena', 5, 10, g => g.tx(1, 1, ['.w.', 'ywy', 'ywy', 'yyy', 'oyo', 'oyo', '.o.', '.o.']), {espelho: false, borda: false});
desenho('t-verde', 3, 9, g => g.tx(0, 0, ['.w.', 'cwc', 'cwc', 'cgc', 'cgc', '.g.', '.g.', '.g.']), {espelho: false, borda: false});
desenho('t-bico', 7, 11, g => g.tx(1, 1, ['..w..', '.www.', 'owwwo', 'oyyyo', 'oyyyo', '.oyo.', '.rrr.', '..r..']), {espelho: false, borda: false});
desenho('t-rosa', 8, 8, g => { g.el(3.5, 3.5, 2.9, 2.9, 'p'); g.el(3.5, 3.5, 1.6, 1.6, 'w'); }, {});
desenho('t-fogo', 8, 8, g => { g.el(3.5, 3.5, 2.9, 2.9, 'o'); g.el(3.5, 3.5, 1.6, 1.6, 'w'); }, {});
desenho('t-grande', 12, 12, g => { g.el(5.5, 5.5, 4.8, 4.8, 'p'); g.el(5.5, 5.5, 3, 3, 'w'); }, {});

// algarismos 3x5 para os pontos que saltam na tela
const DIG = {'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','011','001','111'],'4':['101','101','111','001','001'],
  '5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111']};
const cacheNum = {};
function numero(n, cor) {
  const s = String(n), k = s + cor; if (cacheNum[k]) return cacheNum[k];
  const g = new Grade(s.length * 4 + 1, 7);
  [...s].forEach((c, i) => DIG[c].forEach((l, y) => [...l].forEach((b, x) => b === '1' && g.p(1 + i * 4 + x, 1 + y, cor)))); g.borda();
  return cacheNum[k] = g.canvas();
}

// ---- cenários: uma faixa que emenda em cima e embaixo, mais uma camada que passa por cima
function semear(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const FUNDO_H = 512;
function cenario(n) {
  const g = new Grade(216, FUNDO_H, true), a = new Grade(216, FUNDO_H, true), R = semear(77 + n * 13), T = Math.PI * 2 / FUNDO_H;
  const cheio = c => g.a.fill(c);
  if (n === 0) { // mata de cobre vista do alto
    cheio('#124034');
    for (let i = 0; i < 260; i++) { const r = 7 + R() * 9; g.el(R() * 216, R() * FUNDO_H, r, r * .9, R() < .14 ? ['#4d3020', '#6b4026', '#80522e'] : ['#0e3630', '#164a3a', '#1f5c43']); }
    for (let y = 0; y < FUNDO_H; y++) { const m = 104 + 52 * Math.sin(y * T) + 16 * Math.sin(y * T * 3), l = 15 + 5 * Math.sin(y * T * 2);
      for (let x = m - l; x <= m + l; x++) g.p(x, y, Math.abs(x - m) > l - 2 ? '#2f7a68' : '#1d5f70'); }
    for (let i = 0; i < 80; i++) { const y = R() * FUNDO_H, m = 104 + 52 * Math.sin(y * T) + 16 * Math.sin(y * T * 3), x = m + (R() - .5) * 18; g.li(x, y, x + 2 + R() * 5, y, 1, '#3c8a92'); }
    for (let i = 0; i < 70; i++) { const y = R() * FUNDO_H, m = 104 + 52 * Math.sin(y * T) + 16 * Math.sin(y * T * 3), e = R() < .5 ? -1 : 1, r = 5 + R() * 6; g.el(m + e * (22 + r + R() * 5), y, r, r * .9, ['#0e3630', '#19523e', '#277050']); }
    for (let i = 0; i < 7; i++) nuvem(a, R, '#e8f4d8');
  } else if (n === 1) { // mar de ferrugem ao entardecer
    cheio('#5c2433');
    for (let i = 0; i < 150; i++) g.el(R() * 216, R() * FUNDO_H, 18 + R() * 34, 3 + R() * 4, ['#4c1c2e', '#612838', '#78343c']);
    for (let i = 0; i < 9; i++) { const x = R() * 200, y = i * 56 + R() * 20, w = 16 + R() * 26; g.po([[x, y + 8], [x + w, y], [x + w + 8, y + 12], [x + 4, y + 22]], ['#3a1a2c', '#6b3a3c', '#8a5044']); for (let k = 0; k < 4; k++) g.li(x + 6 + k * w / 5, y + 8, x + 8 + k * w / 5, y + 18, 1, '#3a1a2c'); }
    for (let i = 0; i < 90; i++) { const x = R() * 216, y = R() * FUNDO_H; g.li(x, y, x + 4 + R() * 8, y, 1, '#a35a48'); }
    for (let i = 0; i < 8; i++) nuvem(a, R, '#ffb98a');
  } else if (n === 2) { // cinturão de gelo
    cheio('#17405c');
    for (let i = 0; i < 90; i++) g.el(R() * 216, R() * FUNDO_H, 14 + R() * 24, 8 + R() * 14, ['#153a55', '#1a4865', '#205370']);
    for (let i = 0; i < 120; i++) g.p(R() * 216, R() * FUNDO_H, R() < .3 ? '#d8f4f4' : '#5b9ab0');
    for (let i = 0; i < 26; i++) { const x = R() * 216, y = R() * FUNDO_H, r = 6 + R() * 14; g.po([[x - r, y], [x - r * .3, y - r], [x + r * .8, y - r * .6], [x + r, y + r * .3], [x + r * .1, y + r]], ['#1f5674', '#357892', '#5c9fb2']); g.li(x - r * .3, y - r + 2, x + r * .1, y + r - 2, 1, '#2a6884'); }
    for (let i = 0; i < 26; i++) { const x = R() * 216, y = R() * FUNDO_H, r = 1.5 + R() * 3; a.el(x, y, r, r, ['#7fb6c6', '#e0f8f8']); }
  } else { // coração do formigueiro
    cheio('#43194a');
    for (let j = 0; j < 32; j++) for (let i = 0; i < 10; i++) { const x = i * 24 + (j & 1) * 12, y = j * 16, q = R(); g.el(x, y, 10, 7.4, q < .16 ? ['#5c2a30', '#6e3830', '#7c4434'] : ['#2f1038', '#3a1642', '#38143f']); if (q > .8) g.el(x, y + 1, 5, 3, ['#5c2a5e', '#743a70']); }
    for (let i = 0; i < 12; i++) { const x = R() * 216, y = R() * FUNDO_H, h = 24 + R() * 40; a.li(x, y, x + 6, y + h, 2, '#e8a040'); a.el(x + 6, y + h, 3, 4, ['#e8a040', '#ffd98a']); }
  }
  return {base: g.canvas(), alto: a.canvas(), alfa: [.22, .3, .55, .35][n]};
}
function nuvem(a, R, c) { const x = R() * 216, y = R() * FUNDO_H; for (let i = 0; i < 9; i++) a.el(x + (R() - .5) * 60, y + (R() - .5) * 16, 8 + R() * 14, 4 + R() * 6, c); }
