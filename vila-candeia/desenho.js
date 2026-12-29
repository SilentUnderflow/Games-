/* Vila Candeia: toda a arte, desenhada em canvas. Unidade: 1 = uma casa do mapa. */
(function () {
  const TAU = Math.PI * 2, INK = '#2b1a2f';
  const { TORRES, MONSTROS, COLS, LINS } = VC;
  const sorte = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };

  /* ---------- pincéis ---------- */
  function P(c, cor, tr, lw = .055) { if (cor) { c.fillStyle = cor; c.fill(); } if (tr) { c.strokeStyle = tr === 1 ? INK : tr; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
  function circ(c, x, y, r, cor, tr, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); P(c, cor, tr, lw); }
  function elip(c, x, y, rx, ry, cor, tr, lw, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); P(c, cor, tr, lw); }
  function poli(c, pts, cor, tr, lw) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); P(c, cor, tr, lw); }
  function cx(c, x, y, w, h, r, cor, tr, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); P(c, cor, tr, lw); }
  function lin(c, pts, cor, lw) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); P(c, null, cor, lw); }
  function sombra(c, x, y, rx, ry = rx * .4, a = .25) { elip(c, x, y, rx, ry, `rgba(30,12,40,${a})`); }
  function olhos(c, x, y, d, r, cor = '#fff', pup = INK, ox = .25, oy = 0) { for (const s of [-1, 1]) { circ(c, x + s * d, y, r, cor); circ(c, x + s * d + r * ox, y + r * oy, r * .55, pup); } }

  /* ---------- temas dos mapas ---------- */
  const TEMAS = VC.TEMAS = {
    campo: { chao: '#8fc24a', m1: '#a3d058', m2: '#7bb03f', borda: '#4c7f33', tri: '#eccb82', triB: '#a9793f', triL: '#f7e0a6', agua: '#4fb7d6', fora: '#3c6b2f', flor: ['#ffd23f', '#ff7d5c', '#fff'] },
    pomar: { chao: '#6fb768', m1: '#84c777', m2: '#5aa257', borda: '#2f6d48', tri: '#dfb27b', triB: '#8d5b3b', triL: '#f0cc9a', agua: '#3fa9d8', fora: '#27563c', flor: ['#ffb3c7', '#fff', '#ff9d3c'] },
    sal: { chao: '#f3c3bd', m1: '#fad5cd', m2: '#e8aeab', borda: '#b9707d', tri: '#fff3e6', triB: '#c98a86', triL: '#ffffff', agua: '#e0607f', fora: '#a85a6e', flor: ['#fff', '#fff6ec', '#f08aa0'] },
    neve: { chao: '#dcecf3', m1: '#eef8fb', m2: '#c3dbe8', borda: '#7fa6bf', tri: '#b99f8e', triB: '#75605f', triL: '#cfb8a6', agua: '#7cc3e2', fora: '#5f88a3', flor: ['#fff', '#a9cfe0', '#e5566d'] },
    mangue: { chao: '#3f9a86', m1: '#4fac95', m2: '#338673', borda: '#1b5a55', tri: '#c9a06a', triB: '#6d4a38', triL: '#dcb983', agua: '#1f6f86', fora: '#123f42', flor: ['#ffd166', '#ff7a90', '#b6f09c'] },
    noite: { chao: '#2f4a7a', m1: '#385689', m2: '#27406c', borda: '#16264a', tri: '#a9a1c9', triB: '#4f4778', triL: '#c4bde0', agua: '#1d3a72', fora: '#101b38', flor: ['#ffe28a', '#8fd8ff', '#ff9ecb'], noite: true }
  };

  /* ---------- cenário ---------- */
  function planta(c, tema, x, y, r) {
    c.save(); c.translate(x, y);
    const e = .85 + r() * .3; c.scale(r() < .5 ? e : -e, e);
    const q = r();
    if (tema === 'campo') {
      if (q < .78) { sombra(c, 0, .34, .4, .12); for (const [a, b, s] of [[-.24, .05, .17], [.22, .1, .16], [0, -.16, .2]]) { lin(c, [[a, b], [a, .34]], '#3c7a34', .07); for (let i = 0; i < 9; i++) { const g = i / 9 * TAU; elip(c, a + Math.cos(g) * s * .8, b + Math.sin(g) * s * .8, s * .42, s * .24, '#ffc928', '#c98611', .025, g); } circ(c, a, b, s * .55, '#7a4422', 1, .035); } }
      else pedra(c, '#b7ab9c', '#d6ccbd');
    } else if (tema === 'pomar') {
      if (q < .75) { sombra(c, 0, .36, .38, .12); cx(c, -.07, .05, .14, .32, .04, '#8a5636', 1); circ(c, -.17, -.06, .24, '#3f8f4c', 1); circ(c, .18, -.04, .23, '#3f8f4c', 1); circ(c, 0, -.2, .28, '#4fa55a', 1); circ(c, 0, -.08, .24, '#4fa55a'); for (const [a, b] of [[-.2, -.02], [.05, -.26], [.2, -.06], [-.03, -.03]]) circ(c, a, b, .065, '#ff9426', 1, .025); }
      else pedra(c, '#a7a99b', '#c9cbbd');
    } else if (tema === 'sal') {
      sombra(c, 0, .3, .42, .12);
      if (q < .6) { poli(c, [[-.4, .3], [-.1, -.3], [.02, -.36], [.14, -.26], [.42, .3]], '#fff', 1); poli(c, [[.02, -.36], [.14, -.26], [.42, .3], [.12, .3]], '#e9cfd6'); poli(c, [[-.4, .3], [-.1, -.3], [.02, -.36], [.14, -.26], [.42, .3]], null, 1); }
      else { cx(c, -.09, -.34, .18, .66, .09, '#4f9e85', 1); lin(c, [[-.09, .02], [-.26, .02], [-.26, -.14]], INK, .17); lin(c, [[-.09, .02], [-.26, .02], [-.26, -.14]], '#4f9e85', .1); lin(c, [[.09, .1], [.25, .1], [.25, -.08]], INK, .17); lin(c, [[.09, .1], [.25, .1], [.25, -.08]], '#4f9e85', .1); circ(c, 0, -.36, .07, '#ff5d86', 1, .03); }
    } else if (tema === 'neve') {
      if (q < .75) { sombra(c, 0, .36, .34, .11); cx(c, -.06, .18, .12, .2, .03, '#6d4b3f', 1); for (const [yy, w] of [[.22, .36], [0, .29], [-.2, .2]]) { poli(c, [[-w, yy], [0, yy - .36], [w, yy]], '#2f7a72', 1); poli(c, [[-w * .52, yy - .17], [0, yy - .36], [w * .52, yy - .17], [w * .2, yy - .1], [0, yy - .18], [-w * .25, yy - .09]], '#fff'); } }
      else { pedra(c, '#8fa1b0', '#b4c5d1'); elip(c, -.03, -.17, .2, .08, '#fff'); }
    } else if (tema === 'mangue') {
      sombra(c, 0, .36, .38, .12); for (const s of [-1, -.4, .4, 1]) lin(c, [[0, 0], [s * .2, .12], [s * .3, .36]], INK, .1), lin(c, [[0, 0], [s * .2, .12], [s * .3, .36]], '#8c5a44', .05);
      circ(c, -.18, -.12, .22, '#1f6e5c', 1); circ(c, .18, -.1, .22, '#1f6e5c', 1); circ(c, 0, -.24, .25, '#2c8a6d', 1); circ(c, 0, -.12, .2, '#2c8a6d'); circ(c, -.08, -.28, .05, '#8fe0a8'); circ(c, .14, -.12, .04, '#8fe0a8');
    } else {
      sombra(c, 0, .34, .36, .12, .4);
      if (q < .55) { cx(c, -.06, .02, .12, .34, .04, '#4b3557', 1); circ(c, -.16, -.08, .22, '#1f5a6b', 1); circ(c, .16, -.06, .22, '#1f5a6b', 1); circ(c, 0, -.2, .25, '#2a7181', 1); circ(c, 0, -.1, .2, '#2a7181'); }
      else for (const [a, b, s] of [[-.17, .1, .16], [.16, .14, .13], [.02, -.1, .2]]) { cx(c, a - s * .3, b, s * .6, .3 - b * .3, .04, '#efe4ff', 1, .04); c.beginPath(); c.arc(a, b, s, Math.PI, 0); c.closePath(); P(c, '#59e0d0', 1, .045); circ(c, a - s * .35, b - s * .4, s * .18, '#dffffa'); }
    }
    c.restore();
  }
  function pedra(c, a, b) { sombra(c, 0, .28, .42, .13); poli(c, [[-.38, .26], [-.32, -.06], [-.08, -.26], [.2, -.2], [.38, .06], [.36, .27]], a, 1); poli(c, [[-.28, -.03], [-.07, -.21], [.17, -.16], [.02, .02]], b); }

  function casa(c, x, y, e, parede, telha, r) {
    c.save(); c.translate(x, y); c.scale(e, e);
    sombra(c, 0, .36, .46, .12); cx(c, -.34, -.08, .68, .46, .04, parede, 1); poli(c, [[-.46, -.04], [-.26, -.42], [.26, -.42], [.46, -.04]], telha, 1);
    for (const k of [-.2, 0, .2]) lin(c, [[k * .8, -.4], [k * 1.6, -.06]], 'rgba(43,26,47,.25)', .03);
    cx(c, -.08, .1, .18, .28, [.09, .09, 0, 0], '#7c4a34', 1, .04); cx(c, .18, .06, .12, .13, .02, '#ffe07a', 1, .035); cx(c, -.28, .06, .12, .13, .02, '#ffe07a', 1, .035);
    c.restore();
  }

  function terreno(c, im, W, H, T, u) {
    const mp = VC.preparaMapa(im), m = mp.m, t = TEMAS[m.tema], r = sorte(im * 977 + 31);
    c.save(); c.scale(u, u); c.fillStyle = t.chao; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) elip(c, r() * W, r() * H, .3 + r() * 1.1, .15 + r() * .4, i % 2 ? t.m1 : t.m2);
    if (m.tema === 'campo') { c.globalAlpha = .35; for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H; lin(c, [[x, y], [x + .5, y]], t.m2, .05); } c.globalAlpha = 1; }
    for (let i = 0; i < 60; i++) { /* mato miúdo e flores */
      const x = r() * W, y = r() * H, f = r();
      if (f < .6) { lin(c, [[x - .06, y - .1], [x, y], [x + .02, y - .14]], t.borda + '88', .035); lin(c, [[x, y], [x + .09, y - .08]], t.borda + '88', .035); }
      else { circ(c, x, y, .055, t.flor[i % 3]); circ(c, x, y, .02, t.borda); }
    }
    /* água */
    const ag = [...(m.agua || []), ...(m.pontes || [])].map(p => T(p[0] + .5, p[1] + .5));
    if (ag.length) {
      const traco = (cor, lw) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = cor; c.lineWidth = lw; ag.forEach((a, i) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0], a[1] + .001); c.stroke(); ag.forEach((b, j) => { if (j > i && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 1.01) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }); [[0, 0]].forEach(() => { for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (a[0] + dx < 0 || a[1] + dy < 0 || a[0] + dx > W || a[1] + dy > H) if (m.pontes) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + dx, a[1] + dy); c.stroke(); } }); }); };
      traco(t.borda, 1.0); traco(t.agua, .86);
      c.globalAlpha = .45; ag.forEach(([x, y], i) => { lin(c, [[x - .22, y - .12], [x + .02, y - .12]], '#fff', .045); lin(c, [[x + .02, y + .16], [x + .24, y + .16]], '#fff', .035); }); c.globalAlpha = 1;
    }
    /* trilha */
    const tr = (cor, lw, dash, dy = 0) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = lw; c.setLineDash(dash || []); mp.cams.forEach(cam => { c.beginPath(); cam.p.forEach((p, i) => { const [x, y] = T(p[0], p[1]); i ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy); }); c.stroke(); }); c.setLineDash([]); };
    tr('rgba(30,12,40,.18)', .9, null, .06); tr(t.triB, .84); tr(t.tri, .72); tr(t.triL, .36, [.5, .9]); 
    mp.cams.forEach(cam => { for (let d = .4; d < cam.len; d += .55) { const p = VC.ponto(cam, d), l = (r() - .5) * .6, [x, y] = T(p.x - p.dy * l, p.y + p.dx * l); elip(c, x, y, .035 + r() * .035, .03, t.triB + '99'); } });
    (m.pontes || []).forEach(([px, py]) => { const [x, y] = T(px + .5, py + .5); for (let i = -4; i <= 4; i++) { const k = i * .125; T(1, 0)[0] ? cx(c, x + k - .06, y - .46, .12, .92, .03, i % 2 ? '#b9794a' : '#cd8d58', 1, .03) : cx(c, x - .46, y + k - .06, .92, .12, .03, i % 2 ? '#b9794a' : '#cd8d58', 1, .03); } });
    /* obstáculos */
    (m.bloq || []).map(p => T(p[0] + .5, p[1] + .5)).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => planta(c, m.tema, x, y, r));
    /* vila */
    const fim = m.caminhos[0][m.caminhos[0].length - 1], F = T(fim[0] + .5, fim[1] + .5);
    circ(c, F[0], F[1], .56, t.triB); circ(c, F[0], F[1], .5, t.tri);
    const tel = ['#e4476b', '#17a398', '#ff9d2e', '#e4476b', '#17a398'], par = ['#fff1d6', '#ffe0c2', '#f7f3e8'];
    const cs = m.vila.filter(v => v[0] !== fim[0] || v[1] !== fim[1]).map(v => T(v[0] + .5, v[1] + .5)).sort((a, b) => a[1] - b[1]);
    cs.forEach(([x, y], i) => casa(c, x, y, .98, par[i % 3], tel[i % 5], r));
    c.restore();
    return { F, casas: cs };
  }

  /* bandeirinhas entre dois pontos */
  function bandeirinhas(c, a, b, n, queda, t, tam = .14) {
    const cor = ['#e4476b', '#ffc93c', '#17a398', '#fff3df', '#ff8a3c'], q = i => { const k = i / n; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * queda]; };
    lin(c, Array.from({ length: n + 1 }, (_, i) => q(i)), INK, tam * .16);
    for (let i = 0; i < n; i++) { const [x, y] = q(i + .5), s = Math.sin(t * 2 + i) * tam * .18; poli(c, [[x - tam * .42, y], [x + tam * .42, y], [x + tam * .42 + s, y + tam * 1.15], [x + s, y + tam * .75], [x - tam * .42 + s, y + tam * 1.15]], cor[i % 5]); }
  }

  function chama(c, x, y, s, t) {
    const o = Math.sin(t * 7) * .07 + Math.sin(t * 13) * .04;
    const f = (k, cor) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - s * .62 * k, y - s * .1 * k, x - s * .42 * k, y - s * .75 * k, x + o * s, y - s * 1.35 * k); c.bezierCurveTo(x + s * .5 * k, y - s * .7 * k, x + s * .6 * k, y - s * .08 * k, x, y); P(c, cor); };
    f(1, '#ff7a2f'); f(.72, '#ffc23a'); f(.4, '#fff6cf');
  }

  /* A grande candeia da vila; f = fração de chamas restantes */
  function candeia(c, x, y, f, t) {
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(0, -.4, .05, 0, -.4, 1.5); g.addColorStop(0, `rgba(255,214,110,${.25 + .4 * f})`); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(-1.6, -2, 3.2, 3.2);
    sombra(c, 0, .32, .42, .13); poli(c, [[-.32, .32], [-.2, .02], [.2, .02], [.32, .32]], '#c5563f', 1); cx(c, -.36, .24, .72, .13, .05, '#8f3b35', 1);
    c.beginPath(); c.moveTo(-.4, -.18); c.quadraticCurveTo(0, .28, .4, -.18); c.closePath(); P(c, '#e9a13b', 1); elip(c, 0, -.18, .4, .1, '#7a4a1f', 1);
    if (f > 0) chama(c, 0, -.14, .26 + .3 * f, t); else { c.globalAlpha = .6; for (let i = 0; i < 3; i++) circ(c, Math.sin(t * 2 + i) * .06, -.3 - i * .17, .07 + i * .02, '#8b8296'); }
    c.restore();
  }

  /* ---------- torres ---------- */
  function torre(c, k, n, esp, o = {}) {
    const t = o.t || 0, ax = o.ax ?? 1, ay = o.ay ?? 0, rec = o.rec ?? 1; /* rec: 0 acabou de atirar, 1 pronto */
    const nv = esp != null ? 3 : n, fl = esp === 0 ? '#17a398' : '#e4476b';
    sombra(c, 0, .3, .46, .17, .3);
    if (k !== 'candeeiro') { elip(c, 0, .24, .42, .19, '#8d8494', 1); elip(c, 0, .2, .4, .17, ['#b8aebb', '#cbbfae', '#e0c48c', '#f3cf63'][nv]); }
    const tri = 1 - Math.min(1, rec * 3);
    if (k === 'estilingue') {
      const a = Math.atan2(ay, ax), m = Math.max(-.5, Math.min(.5, Math.cos(a) * .3)), alt = -.28 - nv * .03;
      cx(c, -.09, -.12, .18, .36, .05, '#8a5232', 1);
      for (const s of [-1, 1]) { lin(c, [[0, -.08], [s * .2, -.16], [s * .22, alt - .1]], INK, .2); lin(c, [[0, -.08], [s * .2, -.16], [s * .22, alt - .1]], '#c07a45', .11); }
      const px = -m * (1 - tri) * .5, py = alt + .12 * (1 - tri) + .02;
      lin(c, [[-.22, alt - .08], [px, py], [.22, alt - .08]], '#e4476b', .06); if (rec > .35) circ(c, px, py, .075, '#d9d3dc', 1, .035);
      if (nv >= 1) { cx(c, .2, .02, .2, .2, .05, '#a3683d', 1, .04); circ(c, .26, .02, .05, '#d9d3dc', 1, .025); circ(c, .35, .03, .05, '#c2bac7', 1, .025); }
      if (nv >= 2) lin(c, [[-.1, .02], [.1, .02]], '#ffc93c', .06);
      if (esp === 0) for (const s of [-1, 1]) { circ(c, s * .22, alt - .14, .07, '#17a398', 1, .035); }
      if (esp === 1) { circ(c, 0, .08, .1, '#fff', 1, .035); circ(c, .02, .08, .05, '#e4476b'); }
    } else if (k === 'morteiro') {
      const s = Math.sign(ax) || 1, rc = tri * .09;
      c.save(); c.scale(s, 1); c.translate(-rc, rc * .5);
      circ(c, -.02, .02, .27 + nv * .015, esp === 1 ? '#6b3f7a' : '#4f5a6e', 1); circ(c, -.1, -.06, .1, 'rgba(255,255,255,.18)');
      c.rotate(.5); cx(c, -.17, -.46, .34, .32, .05, esp === 1 ? '#80508f' : '#606d84', 1); cx(c, -.22, -.52, .44, .12, .05, nv >= 2 ? '#ffc93c' : '#8d99ad', 1); c.restore();
      const ab = (x, y, r) => { elip(c, x, y, r * 1.15, r, '#ff8a2a', 1, .04); lin(c, [[x, y - r * .8], [x, y + r * .8]], '#c85a14', .025); cx(c, x - .025, y - r - .06, .05, .08, .02, '#4f8a3c', 1, .025); };
      ab(-s * .3, .2, .1); if (nv >= 1) ab(-s * .14, .28, .08); if (esp === 0) chama(c, s * .2, -.32, .13, t);
    } else if (k === 'fonte') {
      cx(c, -.33, -.02, .66, .28, .1, '#9fb4c7', 1); elip(c, 0, 0, .34, .14, '#58c7ee', 1); const on = (t * .7) % 1; c.globalAlpha = 1 - on; elip(c, 0, 0, .3 * on, .12 * on, null, '#fff', .03); c.globalAlpha = 1;
      const cr = (x, y, h, w, cor) => { poli(c, [[x - w, y], [x - w * .8, y - h * .6], [x, y - h], [x + w * .8, y - h * .6], [x + w, y]], cor, 1, .045); poli(c, [[x, y - h * .9], [x + w * .6, y - h * .55], [x + w * .7, y - .02], [x, y - .02]], 'rgba(40,110,170,.28)'); };
      cr(0, .02, .38 + nv * .05, .1, '#d6f6ff'); if (nv >= 1) cr(-.17, .04, .24, .07, '#b9ecff'); if (nv >= 2) cr(.17, .04, .26, .07, '#b9ecff');
      if (esp === 0) for (let i = 0; i < 5; i++) { const g = t * 1.5 + i * TAU / 5; circ(c, Math.cos(g) * .4, -.2 + Math.sin(g) * .16, .04, '#fff'); }
      if (esp === 1) { poli(c, [[-.12, -.5], [0, -.66], [.12, -.5], [0, -.36]], '#5a8dff', 1, .04); }
    } else if (k === 'besta') {
      const h = .34 + nv * .05; for (const s of [-1, 1]) { lin(c, [[s * .26, .22], [s * .16, -h + .1]], INK, .15); lin(c, [[s * .26, .22], [s * .16, -h + .1]], '#9a6340', .08); }
      lin(c, [[-.22, .12], [.18, -.12]], '#7b4a30', .05); lin(c, [[.22, .12], [-.18, -.12]], '#7b4a30', .05);
      cx(c, -.27, -h + .02, .54, .13, .04, nv >= 2 ? '#e0a44a' : '#b87a4b', 1);
      c.save(); c.translate(0, -h - .06); c.rotate(Math.atan2(ay, ax)); c.translate(-tri * .08, 0);
      const l = esp === 1 ? 1.25 : 1; c.scale(l, l); cx(c, -.24, -.05, .46, .1, .03, '#7b4a30', 1, .04);
      c.beginPath(); c.moveTo(.06, -.28); c.quadraticCurveTo(.26, 0, .06, .28); P(c, null, INK, .11); c.beginPath(); c.moveTo(.06, -.28); c.quadraticCurveTo(.26, 0, .06, .28); P(c, null, esp === 0 ? '#17a398' : esp === 1 ? '#e4476b' : '#d8cdb8', .06);
      const px = rec > .4 ? -.14 : .1; lin(c, [[.06, -.28], [px, 0], [.06, .28]], '#fff3df', .025); if (rec > .4) { lin(c, [[px, 0], [.32, 0]], '#fff3df', .045); poli(c, [[.3, -.06], [.42, 0], [.3, .06]], '#cfd6e0', 1, .025); }
      c.restore();
    } else if (k === 'colmeia') {
      cx(c, -.24, .1, .48, .11, .03, '#8a5232', 1); const w = [.27, .25, .2, .12], cor = esp === 1 ? ['#ffb02e', '#ffc658'] : esp === 0 ? ['#d98a2b', '#efa845'] : ['#e9a63a', '#f7c25c'];
      w.forEach((q, i) => cx(c, -q - nv * .012, .0 - i * .13, 2 * (q + nv * .012), .15, .07, cor[i % 2], 1, .045)); circ(c, 0, .0, .065, INK);
      if (esp === 1) poli(c, [[-.13, -.42], [-.15, -.58], [-.06, -.5], [0, -.62], [.06, -.5], [.15, -.58], [.13, -.42]], '#ffe07a', 1, .04);
      for (let i = 0; i <= nv + 1; i++) { const g = t * (2 + i * .3) + i * 2.1; abelha(c, Math.cos(g) * .38, -.2 + Math.sin(g * 1.3) * .22, Math.sin(g) > 0 ? -1 : 1, t, .8); }
    } else {
      const br = c.createRadialGradient(0, -.4, 0, 0, -.4, .7); br.addColorStop(0, 'rgba(255,220,120,.65)'); br.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = br; c.fillRect(-.8, -1.1, 1.6, 1.4);
      elip(c, 0, .24, .26, .12, '#8d8494', 1);
      if (esp === 1) { for (const s of [-1, 1]) cx(c, s * .3 - .03, -.2, .06, .46, .02, '#8a5232', 1, .035); cx(c, -.34, .02, .68, .22, .03, '#c07a45', 1); for (let i = 0; i < 4; i++) circ(c, -.22 + i * .15, .0, .06, ['#e4476b', '#ffc93c', '#7cc35a', '#ff8a2a'][i], 1, .03); for (let i = 0; i < 6; i++) poli(c, [[-.4 + i * .133, -.22], [-.34 + i * .113, -.42], [-.227 + i * .113, -.42], [-.267 + i * .133, -.22]], i % 2 ? '#fff3df' : '#e4476b', 1, .03); chama(c, 0, -.42, .17, t); }
      else {
        const h = .3 + nv * .05; cx(c, -.055, -h, .11, h + .24, .03, '#4f3a52', 1, .045);
        const lamp = (x, y, e) => { cx(c, x - .13 * e, y - .28 * e, .26 * e, .28 * e, .04, '#ffe48a', 1, .045); chama(c, x, y - .03, .12 * e, t); poli(c, [[x - .18 * e, y - .27 * e], [x, y - .43 * e], [x + .18 * e, y - .27 * e]], esp === 0 ? '#17a398' : '#e4476b', 1, .045); cx(c, x - .15 * e, y - .02, .3 * e, .06, .02, '#4f3a52', 1, .035); };
        if (nv >= 1) { lin(c, [[-.26, -h + .16], [.26, -h + .16]], INK, .07); if (nv >= 1) lamp(-.27, -h + .3, .55); if (nv >= 2) lamp(.27, -h + .3, .55); }
        lamp(0, -h + .02, esp === 0 ? 1.3 : 1);
      }
    }
    if (esp != null && k !== 'candeeiro') { lin(c, [[.33, .22], [.33, -.2]], INK, .045); poli(c, [[.33, -.2], [.52, -.14 + Math.sin(t * 5) * .015], [.33, -.05]], fl, 1, .03); }
  }
  function abelha(c, x, y, s, t, e = 1) { c.save(); c.translate(x, y); c.scale(s * e, e); const b = Math.sin(t * 40) * .03; elip(c, -.01, -.06, .035, .05 + b, 'rgba(255,255,255,.85)'); elip(c, 0, 0, .07, .05, '#ffcf3a', 1, .022); lin(c, [[0, -.04], [0, .04]], INK, .022); c.restore(); }

  /* ---------- monstros ---------- */
  const F = {
    fuligem(c, t) { for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + t * .8; circ(c, Math.cos(g) * .23, Math.sin(g) * .21, .1 + Math.sin(t * 5 + i) * .015, '#4a3a5c', 1); } circ(c, 0, 0, .25, '#5b4870'); circ(c, -.08, -.1, .08, '#75608c'); olhos(c, .03, 0, .1, .075, '#ffd25e'); lin(c, [[-.03, .13], [.03, .15], [.09, .13]], INK, .03); },
    pingo(c, t) { const e = 1 + Math.sin(t * 9) * .08; c.save(); c.scale(1 / e, e); c.beginPath(); c.moveTo(0, -.3); c.bezierCurveTo(.08, -.1, .2, 0, .18, .08); c.arc(0, .06, .18, 0, Math.PI); c.bezierCurveTo(-.2, 0, -.08, -.1, 0, -.3); P(c, '#2f7fa8', 1); circ(c, -.06, -.02, .045, '#8fd4ee'); olhos(c, .03, .07, .065, .05); c.restore(); },
    lebreu(c, t) { const k = Math.sin(t * 16); c.save(); c.rotate(k * .08); for (const s of [-1, 1]) lin(c, [[-.1 + s * .04, .12], [-.16 + s * k * .14, .27]], INK, .09), lin(c, [[.14, .12], [.16 - s * k * .14, .27]], INK, .09); elip(c, -.02, .04, .27, .17, '#a03a72', 1); circ(c, -.27, 0, .07, '#f3c8de', 1, .04); circ(c, .2, -.08, .15, '#b9478a', 1); for (const s of [0, 1]) elip(c, .02 - s * .08, -.26 + s * .05, .06, .2, s ? '#8a2f61' : '#b9478a', 1, .045, -.75); circ(c, .24, -.1, .045, '#ffe07a'); circ(c, .255, -.1, .022, INK); circ(c, .345, -.04, .03, INK); c.restore(); },
    cascudo(c, t) { const k = Math.sin(t * 10) * .04; for (const x of [-.18, 0, .18]) lin(c, [[x, .08], [x + k * (x ? 1 : -1), .27]], INK, .075); circ(c, .27, .03, .13, '#4b3a2f', 1); olhos(c, .3, .0, .05, .042, '#fff'); lin(c, [[.33, -.08], [.44, -.18]], INK, .04); c.beginPath(); c.arc(-.02, .1, .31, Math.PI, 0); c.closePath(); P(c, '#4f9a5b', 1, .06); c.beginPath(); c.arc(-.02, .1, .31, Math.PI * 1.05, Math.PI * 1.45); P(c, null, '#a4e08f', .05); lin(c, [[-.02, -.2], [-.02, .1]], INK, .045); for (const [x, y] of [[-.16, -.02], [.12, -.02]]) circ(c, x, y, .05, '#2f6b45'); },
    traca(c, t) { const a = .55 + Math.abs(Math.sin(t * 14)) * .55; for (const s of [-1, 1]) { c.save(); c.scale(s * a, 1); elip(c, .2, -.1, .2, .15, '#e9d6f5', 1, .045, -.45); elip(c, .16, .1, .13, .1, '#c9a9df', 1, .045, .5); circ(c, .22, -.11, .06, '#e4476b'); circ(c, .22, -.11, .025, INK); c.restore(); } elip(c, 0, 0, .08, .2, '#8e6da5', 1, .045); for (const s of [-1, 1]) lin(c, [[0, -.17], [s * .1, -.32]], INK, .03); olhos(c, 0, -.12, .045, .04, '#ffe07a', INK, 0, .2); },
    mofo(c, t) { const e = Math.sin(t * 4) * .02; c.beginPath(); for (let i = 0; i <= 24; i++) { const g = i / 24 * TAU, r = .29 + Math.sin(i * 1.8 + t * 2) * .035 + e; const x = Math.cos(g) * r * 1.08, y = Math.sin(g) * r * .92; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); P(c, '#8fb63d', 1); for (const [x, y, r] of [[-.17, -.09, .08], [.12, -.18, .06], [-.1, .14, .06], [.2, .1, .05]]) { circ(c, x, y, r, '#5f8a2b'); circ(c, x - r * .2, y - r * .2, r * .45, '#c8e07a'); } for (const x of [-.16, .02, .16]) { lin(c, [[x, -.24], [x + .02, -.36]], INK, .03); circ(c, x + .02, -.37, .04, '#e8f0b0', 1, .025); } olhos(c, .04, .0, .09, .07); lin(c, [[-.02, .12], [.12, .12]], INK, .035); },
    baba(c, t) { const e = 1 + Math.sin(t * 5) * .05; c.save(); c.scale(e, 2 - e); c.beginPath(); c.moveTo(-.38, .28); c.bezierCurveTo(-.42, -.1, -.24, -.36, 0, -.36); c.bezierCurveTo(.24, -.36, .42, -.1, .38, .28); c.quadraticCurveTo(.2, .2, .1, .29); c.quadraticCurveTo(-.05, .2, -.15, .29); c.quadraticCurveTo(-.25, .21, -.38, .28); P(c, '#7a5fc0', 1); elip(c, -.14, -.16, .09, .06, '#a992e2', null, 0, -.6); olhos(c, .06, -.08, .12, .09); c.beginPath(); c.arc(.06, .06, .11, 0, Math.PI); c.closePath(); P(c, '#3a1f52', 1, .035); cx(c, .02, .1, .07, .15 + Math.sin(t * 3) * .03, .035, '#c7f0ff'); c.restore(); },
    carpideira(c, t) { c.save(); c.translate(0, Math.sin(t * 3) * .03); c.beginPath(); c.moveTo(-.26, .3); c.bezierCurveTo(-.3, -.1, -.22, -.38, 0, -.38); c.bezierCurveTo(.22, -.38, .3, -.1, .26, .3); for (let i = 0; i < 4; i++) c.quadraticCurveTo(.195 - i * .13, i % 2 ? .36 : .2, .13 - i * .13, .3); c.closePath(); P(c, '#6f86a8', 1); elip(c, .03, -.13, .16, .17, '#f2e9f0', 1, .04); for (const s of [-1, 1]) { c.beginPath(); c.arc(.03 + s * .065, -.13, .035, 0, Math.PI); P(c, null, INK, .028); const y = (t * .5 + (s > 0 ? .5 : 0)) % 1; circ(c, .03 + s * .065, -.07 + y * .18, .025, '#5cc4ee'); } circ(c, .03, -.02, .025, INK); poli(c, [[-.03, .16], [-.03, .07], [.05, .07], [.05, .16], [.12, .16], [.12, .22], [.05, .22], [.05, .29], [-.03, .29], [-.03, .22], [-.1, .22], [-.1, .16]].map(([x, y]) => [x * .8 + .01, y * .8 + .03]), '#9df0b4', 1, .025); c.restore(); },
    zangalhao(c, t) { const a = Math.sin(t * 38) * .06; for (const s of [-1, 1]) elip(c, -.06 + s * .08, -.26, .1, .19 + a, 'rgba(220,245,255,.85)', 1, .035, s * .5); poli(c, [[-.32, -.03], [-.5, .03], [-.32, .09]], '#e8dfd0', 1, .035); elip(c, -.06, .02, .3, .21, '#ff9a2e', 1); for (const x of [-.2, -.04]) lin(c, [[x, -.14], [x, .18]], INK, .08); c.beginPath(); c.arc(.0, .0, .22, -Math.PI * .95, -.2); P(c, null, '#ffd08a', .04); circ(c, .24, -.01, .15, '#7a3b2a', 1); olhos(c, .28, -.03, .06, .055, '#ffe07a'); lin(c, [[.28, -.15], [.4, -.27]], INK, .04); lin(c, [[.2, -.15], [.24, -.3]], INK, .04); },
    tocao(c, t) { const k = Math.sin(t * 5) * .05; for (const s of [-1, 1]) cx(c, s * .16 - .09, .16 + (s * k > 0 ? -.03 : 0), .18, .2, .05, '#6d4530', 1); cx(c, -.3, -.28, .6, .5, .09, '#99643f', 1, .06); elip(c, 0, -.28, .3, .11, '#e2b57c', 1, .05); elip(c, 0, -.28, .17, .06, null, '#a8713f', .025); for (const x of [-.2, .22]) lin(c, [[x, -.12], [x + .02, .12]], '#6d4530', .035); lin(c, [[-.3, -.08], [-.46, -.2 + k], [-.52, -.12]], INK, .1); lin(c, [[.3, -.08], [.46, .02 - k], [.44, .12]], INK, .1); olhos(c, .02, -.05, .1, .07, '#ffe07a'); lin(c, [[-.16, -.16], [-.03, -.11]], INK, .045); lin(c, [[.2, -.16], [.07, -.11]], INK, .045); lin(c, [[-.06, .1], [.1, .1]], INK, .045); poli(c, [[-.12, -.36], [-.04, -.56], [.02, -.36]], '#7cc35a', 1, .035); },
    donafuligem(c, t) { c.save(); c.scale(1.28, 1.28); for (let i = 0; i < 11; i++) { const g = i / 11 * TAU + t * .5; circ(c, Math.cos(g) * .25, Math.sin(g) * .23, .1 + Math.sin(t * 4 + i) * .02, '#4a3a5c', 1, .045); } circ(c, 0, 0, .28, '#5b4870'); olhos(c, .03, -.02, .1, .075, '#ffd25e'); elip(c, .03, .13, .08, .045, '#e4476b', 1, .03); poli(c, [[-.2, -.2], [-.24, -.4], [-.1, -.31], [0, -.44], [.1, -.31], [.24, -.4], [.2, -.2]], '#ffc93c', 1, .04); circ(c, 0, -.28, .035, '#e4476b'); c.restore(); },
    reicascudo(c, t, e) { c.save(); c.scale(1.45, 1.45); const q = e && e.marco; F.cascudo(c, q ? t * 2 : t); if (q) { lin(c, [[-.2, -.12], [-.1, .02], [-.16, .1]], '#ffe07a', .04); lin(c, [[.1, -.16], [.04, 0], [.14, .08]], '#ffe07a', .04); } else { c.beginPath(); c.arc(-.02, .1, .31, Math.PI, 0); c.closePath(); P(c, '#7f8ba3', 1, .05); for (const x of [-.2, -.02, .16]) circ(c, x, -.02, .035, '#c9d2e0', 1, .02); lin(c, [[-.02, -.2], [-.02, .1]], INK, .035); } poli(c, [[.17, -.08], [.16, -.24], [.23, -.17], [.28, -.27], [.32, -.16], [.4, -.22], [.37, -.07]], '#ffc93c', 1, .035); c.restore(); },
    mariposa(c, t) { c.save(); c.scale(1.9, 1.9); const a = .75 + Math.abs(Math.sin(t * 6)) * .35; for (const s of [-1, 1]) { c.save(); c.scale(s * a, 1); poli(c, [[.04, -.05], [.2, -.3], [.4, -.24], [.36, -.02], [.05, .03]], '#e4476b', 1, .035); poli(c, [[.04, .02], [.32, .04], [.26, .26], [.12, .2]], '#a52f63', 1, .035); circ(c, .26, -.15, .07, '#ffc93c', 1, .025); circ(c, .26, -.15, .03, INK); circ(c, .2, .12, .04, '#ffc93c'); c.restore(); } elip(c, 0, 0, .075, .2, '#5a2850', 1, .035); circ(c, 0, -.17, .08, '#7a3b6a', 1, .035); olhos(c, 0, -.17, .035, .035, '#fff', INK, 0, .2); poli(c, [[-.07, -.23], [-.08, -.33], [-.03, -.28], [0, -.35], [.03, -.28], [.08, -.33], [.07, -.23]], '#ffc93c', 1, .025); c.restore(); },
    apagador(c, t) { c.save(); c.scale(1.35, 1.35); c.translate(0, Math.sin(t * 3) * .02); for (const s of [-1, 1]) lin(c, [[s * .1, .2], [s * .12 + Math.sin(t * 6) * .04 * s, .36]], INK, .09); poli(c, [[-.3, .24], [-.08, -.34], [.08, -.34], [.3, .24]], '#b98a3c', 1, .045); poli(c, [[-.18, .1], [-.06, -.28], [0, -.28], [-.06, .1]], '#e2b95f'); elip(c, 0, .24, .32, .08, '#8a6226', 1, .04); circ(c, 0, -.4, .07, '#e2b95f', 1, .035); c.beginPath(); c.ellipse(.02, .02, .15, .11, 0, 0, TAU); P(c, INK); olhos(c, .02, .02, .06, .04, '#ff5d5d', '#fff', .1); lin(c, [[.26, .1], [.44, -.04], [.44, -.3]], INK, .07); poli(c, [[.32, -.22], [.44, -.48], [.56, -.22]], '#b98a3c', 1, .035); c.restore(); },
    tocovelho(c, t) { c.save(); c.scale(1.35, 1.35); F.tocao(c, t * .7); for (const [x, y, r] of [[-.24, -.36, .09], [.2, -.4, .11], [.06, -.5, .08]]) { circ(c, x, y, r, '#8fb63d', 1, .035); circ(c, x, y - r * .2, r * .4, '#c8e07a'); } poli(c, [[-.12, .1], [.16, .1], [.12, .3], [.02, .38], [-.08, .3]], '#c8e07a', 1, .035); c.restore(); },
    breu(c, t, e) { const m = e ? e.marco : 0; c.save(); c.scale(1.5, 1.5); for (let k = 0; k < 7; k++) { const x = -.3 + k * .1, w = Math.sin(t * 4 + k) * .05; lin(c, [[x, .1], [x + w, .3], [x - w, .44]], '#241433', .11); } c.beginPath(); for (let i = 0; i <= 30; i++) { const g = i / 30 * TAU, r = .36 + Math.sin(i * 2.1 + t * 3) * .03, x = Math.cos(g) * r, y = Math.sin(g) * r - .06; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); P(c, '#33204a', '#a06be0', .035); for (const s of [-1, 1]) poli(c, [[s * .16, -.34], [s * .34, -.6], [s * .3, -.28]], '#33204a', '#a06be0', .03); for (const s of [-1, 1]) poli(c, [[s * .06, -.04], [s * .22, -.16], [s * .24, -.02], [s * .12, .02]], ['#ffe07a', '#ff9a3c', '#ff4d5e'][m], 0); c.beginPath(); c.moveTo(-.2, .1); for (let i = 0; i <= 8; i++) c.lineTo(-.2 + i * .05, i % 2 ? .2 : .1); c.quadraticCurveTo(0, .04, -.2, .1); P(c, ['#ffe07a', '#ff9a3c', '#ff4d5e'][m]); c.restore(); }
  };
  /* Desenha um monstro centrado no corpo. dir = -1 olha para a esquerda. */
  function monstro(c, b, t, dir, e) {
    const esc = b.chefe ? b.tam / .62 : b.tam / .32;
    c.save(); c.scale(dir * esc * (b.id === 'pingo' ? 1.35 : 1) * (b.id === 'tocao' ? .78 : 1) * (b.id === 'breu' ? .8 : 1), esc * (b.id === 'pingo' ? 1.35 : 1) * (b.id === 'tocao' ? .78 : 1) * (b.id === 'breu' ? .8 : 1));
    F[b.id](c, t, e); c.restore();
  }

  /* Retratos para os botões e o almanaque */
  function retrato(cv, tipo, a, n, esp) {
    const d = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth || +cv.getAttribute('width') || 48; cv.width = cv.height = Math.round(W * d);
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, cv.height / 2);
    if (tipo === 'torre') { const u = cv.width / 1.22; c.scale(u, u); c.translate(0, .17); torre(c, a, n || 0, esp, { t: .6, ax: 1, ay: -.35 }); }
    else { const b = MONSTROS[a], u = cv.width / (b.tam * (b.chefe ? 2.75 : 3.1)); c.scale(u, u); c.translate(0, b.chefe ? b.tam * .1 : b.tam * .12); monstro(c, b, .35, 1); }
    c.restore();
  }

  /* Cartaz da tela inicial */
  function cartaz(c, W, H, t) {
    const pe = H > W, u = pe ? Math.max(W / 8.6, H / 17) : Math.max(W / 14, H / 10.5), w = W / u, h = H / u; c.save(); c.scale(u, u);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f4c5c'); g.addColorStop(.5, '#e8697a'); g.addColorStop(.78, '#ffb25e'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = sorte(9); for (let i = 0; i < 36; i++) { c.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + i)); circ(c, r() * w, r() * h * .38, .02 + r() * .025, '#fff6d8'); } c.globalAlpha = 1;
    const mx = w * .5, base = h * (pe ? .62 : .68);
    circ(c, mx, base - 1.6, 2.7, 'rgba(255,226,140,.22)'); circ(c, mx, base - 1.6, 1.9, 'rgba(255,232,160,.3)');
    const morro = (y, a, f, cor) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + .3; x += .3) c.lineTo(x, y + Math.sin(x * f + a) * .45); c.lineTo(w, h); c.closePath(); P(c, cor); };
    morro(base - 1.6, 1, .55, '#b5476f'); morro(base - .8, 3.4, .7, '#7d3a68'); 
    /* monstros espreitando nos morros */
    const cam = t * .12; [['t', .1, .3, 1.5], ['t', .87, .26, 1.7], ['z', .78, .45, 1.6], ['t', .24, .46, 1.1]].forEach(([k, x, y, e], i) => { c.save(); c.translate(w * x + Math.sin(t * .8 + i * 2) * .25, h * y + Math.sin(t * 1.3 + i) * .18); c.scale(e * (pe ? .95 : 1.25), e * (pe ? .95 : 1.25)); monstro(c, MONSTROS[k], t + i, x < .5 ? 1 : -1); c.restore(); });
    morro(base, .4, .5, '#1f6e5c'); morro(base + .5, 2.2, .45, '#2f8f63');
    [[-3.4, .15, 1.15, 0], [3.3, .1, 1.2, 1], [-2.2, -.15, 1.25, 2], [2.1, -.2, 1.2, 3], [-1.25, .35, 1.1, 4], [1.3, .4, 1.1, 1]].forEach(([x, y, e, i]) => casa(c, mx + x, base + y, e, ['#fff1d6', '#ffe0c2', '#f7f3e8'][i % 3], ['#e4476b', '#17a398', '#ff9d2e', '#c43d5e', '#1b8a80'][i]));
    c.save(); c.translate(mx, base - .1); c.scale(2.1, 2.1); candeia(c, 0, 0, 1, t); c.restore();
    bandeirinhas(c, [mx - 4.2, base - .9], [mx - .4, base - 1.3], 13, .45, t, .22); bandeirinhas(c, [mx + .4, base - 1.3], [mx + 4.2, base - .9], 13, .45, t, .22);
    (pe ? [['f', -3.5, 1.9, 1], ['l', -2.5, 2.5, 1], ['b', 3.4, 1.9, -1], ['c', 2.4, 2.6, -1]] : [['f', -5.9, 1.0, 1], ['c', -4.7, 1.35, 1], ['b', 5.9, 1.0, -1], ['l', 4.7, 1.45, -1]]).forEach(([k, x, y, d], i) => { c.save(); c.translate(mx + x + Math.sin(t * .7 + i) * .1, base + y - Math.abs(Math.sin(t * 3 + i)) * .06); c.scale(1.7, 1.7); sombra(c, 0, .32, .3, .09); monstro(c, MONSTROS[k], t + i, d); c.restore(); });
    [['estilingue', -2.6, 1.45, 2, 0], ['besta', 2.7, 1.4, 2, 1]].forEach(([k, x, y, n, e]) => { c.save(); c.translate(mx + x, base + y); c.scale(1.5, 1.5); torre(c, k, n, e, { t, ax: x < 0 ? -1 : 1, ay: -.5 }); c.restore(); });
    c.restore();
  }

  Object.assign(VC, { INK, desenho: { circ, elip, poli, cx, lin, sombra, terreno, bandeirinhas, chama, candeia, torre, abelha, monstro, retrato, cartaz } });
})();
