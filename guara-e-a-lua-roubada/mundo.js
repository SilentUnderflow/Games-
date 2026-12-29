// Regras do jogo, sem nada de desenho nem de som. Um passo() vale 1/60 de segundo.
// O que acontece vira evento em mundo.ev, e jogo.js transforma em som e partículas.
(() => {
const T = 16;
const FIS = {acel:.17, freio:.24, max:1.9, pulo:4.7, gSobe:.2, gSolta:.52, gCai:.29, vMax:4.6,
  tolBorda:7, tolAntes:8, mola:7.4, molaForte:9.1, vento:.5, ventoMax:3.4};
const CICLO = 100; // passos que cada cor de cristal fica sólida
const SOLIDOS = new Set(['#', 'X', 'R', 't', 'a', 'b']);
const VIVOS = {c:'besouro', p:'ourico', m:'morcego', g:'sapo', x:'flor', '!':'estalactite'};
const PLAT = {h:[5,0,0], G:[5,0,.5], j:[8,0,0], J:[8,0,.5], u:[0,-5,0], U:[0,-5,.5], y:[0,-8,0], Y:[0,-8,.5]};

// Junta os trechos de uma fase, alinhados pela linha do chão, numa grade só.
function montar(fase) {
  if (fase.grade) return fase;
  const tr = fase.trechos.map(t => {
    const [txt, fundo = 1] = Array.isArray(t) ? t : [t];
    const l = txt.replace(/^\n/, '').replace(/\n *$/, '').split('\n'), w = Math.max(...l.map(s => s.length));
    // nas grutas o teto sobe mais dois blocos, para o pulo caber; onde há espinho no teto, desce uma coluna de pedra até ele
    if (fase.teto) l.splice(2, 0, ...Array(2).fill([...l[2].padEnd(w)].map(c => '#%'.includes(c) ? c : c === 'v' ? '#' : ' ').join('')));
    return {l: l.map(s => s.padEnd(w)), w, acima: l.length - fundo, fundo};
  });
  const acima = Math.max(fase.acima || 11, ...tr.map(t => t.acima)), abaixo = Math.max(fase.fundo || 6, ...tr.map(t => t.fundo));
  const linhas = Array.from({length: acima + abaixo}, () => '');
  for (const t of tr) for (let y = 0; y < linhas.length; y++) {
    const i = y - (acima - t.acima);
    linhas[y] += i < 0 ? (fase.teto ? '#' : ' ').repeat(t.w) : i < t.l.length ? t.l[i]
      : [...t.l[t.l.length - 1]].map(c => c === '~' ? c : c === '#' || c === '^' ? '#' : ' ').join('');
  }
  const f = {w: linhas[0].length, h: linhas.length, grade: linhas.join(''), plats: [], seres: [], caquinhos: [], postes: [], avisos: [], moedas: 0, trechosX: []};
  let ax = 0; for (const t of tr) { f.trechosX.push(ax); ax += t.w; }
  const cs = [...f.grade];
  // o que fica em pé desce até encostar no chão, se foi desenhado no ar
  for (let i = cs.length - 1; i >= 0; i--) if ('PiKFcpgxM'.includes(cs[i])) { let j = i; while (j + f.w < cs.length && cs[j + f.w] === ' ') j += f.w; if (j !== i) { cs[j] = cs[i]; cs[i] = ' '; } }
  for (let x = 0; x < f.w; x++) for (let y = 0; y < f.h; y++) {
    const i = y * f.w + x, c = cs[i];
    if (c === 'P') f.inicio = [x, y];
    else if (c === 'F') f.fim = [x, y];
    else if (c === 'K') f.postes.push([x, y]);
    else if (c === 'L') f.caquinhos.push(i);
    else if (c === 'o') f.moedas++;
    else if (c === 'i') f.avisos.push([x, y, fase.avisos?.[f.avisos.length] || '']);
    else if (PLAT[c]) { const [rx, ry, fz] = PLAT[c], r = Math.abs(rx || ry); f.plats.push({x: x * T, y: y * T, rx: rx * T, ry: ry * T, per: r * 40, fz, w: 48}); cs[i] = ' '; }
    else if (VIVOS[c]) { f.seres.push({t: VIVOS[c], x: x * T, y: y * T}); cs[i] = ' '; }
  }
  if (fase.chefe) f.chaoChefe = f.inicio[1] + 1;
  // o vento sobra dois blocos acima do que foi desenhado, para dar altura de sair por cima
  for (let x = 0; x < f.w; x++) for (let y = 2; y < f.h; y++) if (cs[y * f.w + x] === 'w' && cs[(y - 1) * f.w + x] !== 'w') for (const k of [1, 2]) { const i = (y - k) * f.w + x; if (cs[i] !== ' ') break; cs[i] = 'w'; }
  f.postes.sort((a, b) => a[0] - b[0]);
  f.grade = cs.join('');
  return Object.assign(fase, f);
}
const CAIXA = {besouro:[12,10], ourico:[12,11], morcego:[12,9], sapo:[13,11], flor:[12,15], estalactite:[8,14]};

class Mundo {
  constructor(fase) {
    this.f = montar(fase); this.t = 0; this.ev = []; this.pegas = new Set(); this.cacos = new Set(); this.moedas = 0;
    this.poste = -1; this.mortes = 0; this.fim = false; this.tempo = 0;
    this.renascer(true);
  }
  clonar() {
    const m = Object.create(Mundo.prototype); Object.assign(m, this);
    m.ev = []; m.p = {...this.p}; m.seres = this.seres.map(e => ({...e})); m.tiros = this.tiros.map(e => ({...e}));
    m.pegas = new Set(this.pegas); m.cacos = new Set(this.cacos); m.quebrados = new Set(this.quebrados); m.caidos = new Map(this.caidos);
    if (this.chefe) m.chefe = {...this.chefe, raios: this.chefe.raios.map(r => ({...r}))};
    return m;
  }
  renascer(primeira) {
    const [x, y] = this.poste < 0 ? this.f.inicio : this.f.postes[this.poste];
    this.p = {x: x * T + 3, y: y * T + 1, w: 10, h: 15, vx: 0, vy: 0, chao: true, dir: 1, borda: 0, antes: 0, vida: 3, inv: 0, mergulho: false,
      plat: -1, solto: false, mola: false, desce: 0, preso: 0, vento: false};
    this.seres = this.f.seres.map((s, i) => {
      const [w, h] = CAIXA[s.t], e = {t: s.t, i, w, h, x: s.x + (T - w) / 2, y: s.t === 'estalactite' ? s.y : s.y + T - h, vx: 0, vy: 0, dir: -1, tm: 0, ativo: false, vivo: true};
      e.bx = e.x; e.by = e.y; return e;
    });
    this.tiros = []; this.quebrados = new Set(); this.caidos = new Map(); this.morto = 0;
    if (this.f.sobe) this.nuvem = this.p.y + 150;
    if (this.f.chefe) this.chefe = {x: this.f.w * T / 2 - 18, y: -50, w: 36, h: 26, vx: 0, vy: 0, vida: 6, modo: 'entrar', tm: 0, vez: 0, inv: 0, dir: -1, alvo: 0, raios: []};
    if (!primeira) { this.p.inv = 70; this.ev.push(['renasce']); }
  }
  c(tx, ty) { return tx < 0 || tx >= this.f.w ? '#' : ty < 0 || ty >= this.f.h ? ' ' : this.f.grade[ty * this.f.w + tx]; }
  corAcesa() { return this.t % (CICLO * 2) < CICLO ? 'a' : 'b'; }
  solido(tx, ty, jogador) {
    const c = this.c(tx, ty); if (!SOLIDOS.has(c)) return false;
    const i = ty * this.f.w + tx;
    if (c === 'R') return !this.quebrados.has(i);
    if (c === 't') { const q = this.caidos.get(i); return q === undefined || this.t - q < 28; }
    if (c === 'a' || c === 'b') return c === this.corAcesa() && !(jogador && this.p.livres?.includes(i));
    return true;
  }
  encosta(tx, ty) { const p = this.p; return p.x < tx * T + T && p.x + p.w > tx * T && p.y < ty * T + T && p.y + p.h > ty * T; }
  platPos(q, t) { const k = (1 - Math.cos((t / q.per + q.fz) * Math.PI * 2)) / 2; return [q.x + q.rx * k, q.y + q.ry * k]; }
  bate(o, jog) {
    for (let y = Math.floor(o.y / T); y <= Math.floor((o.y + o.h - .001) / T); y++)
      for (let x = Math.floor(o.x / T); x <= Math.floor((o.x + o.w - .001) / T); x++) if (this.solido(x, y, jog)) return [x, y];
    return null;
  }
  moverX(o, d, jog) {
    if (!d) return false; o.x += d; const b = this.bate(o, jog); if (!b) return false;
    o.x = d > 0 ? b[0] * T - o.w : b[0] * T + T;
    return true;
  }
  // devolve 1 se pousou, -1 se bateu a cabeça
  moverY(o, d, jog) {
    const antes = o.y + o.h; o.y += d; const b = this.bate(o, jog);
    if (b) { o.y = d > 0 ? b[1] * T - o.h : b[1] * T + T; return d > 0 ? 1 : -1; }
    if (d >= 0 && !(jog && o.desce > 0)) {
      const ty = Math.floor((o.y + o.h - .001) / T), topo = ty * T;
      if (antes <= topo + .01) for (let x = Math.floor(o.x / T); x <= Math.floor((o.x + o.w - .001) / T); x++) if (this.c(x, ty) === '=') { o.y = topo - o.h; return 1; }
    }
    return 0;
  }
  ferir(dx) {
    const p = this.p; if (p.inv > 0 || this.morto || this.fim) return;
    p.vida--; p.inv = 90; p.mergulho = false; this.ev.push(['dano', p.x + 5, p.y + 8]);
    if (p.vida <= 0) return this.morrer();
    p.vy = -3.2; p.vx = dx >= 0 ? 1.8 : -1.8; p.preso = 14; p.mola = false; p.solto = true; p.plat = -1; p.chao = false;
  }
  morrer() { if (this.morto || this.fim) return; this.p.vida = 0; this.morto = 1; this.mortes++; this.ev.push(['morte', this.p.x + 5, this.p.y + 8]); }

  // k: {e, d, pulo, baixo} teclas seguradas; o toque novo é descoberto aqui dentro
  passo(k) {
    this.t++; this.ev.length = 0;
    if (this.morto) { if (++this.morto > 50) this.renascer(); return; }
    if (this.fim) return;
    this.tempo++;
    const p = this.p, F = FIS, f = this.f;
    const apertou = k.pulo && !p.kp, desceu = k.baixo && !p.kb; p.kp = !!k.pulo; p.kb = !!k.baixo;
    // cristal que acende em cima do herói espera ele sair para ficar sólido
    if (this.t % CICLO === 0) { p.livres = []; const cor = this.corAcesa(); for (let y = Math.floor(p.y / T); y <= Math.floor((p.y + 14.9) / T); y++) for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + 9.9) / T); x++) if (this.c(x, y) === cor) p.livres.push(y * f.w + x); }
    else if (p.livres?.length) p.livres = p.livres.filter(i => this.encosta(i % f.w, Math.floor(i / f.w)));
    if (p.inv > 0) p.inv--; if (p.desce > 0) p.desce--; if (p.preso > 0) p.preso--;
    p.antes = apertou ? F.tolAntes : Math.max(0, p.antes - 1);

    // plataforma móvel carrega quem está em cima
    if (p.plat >= 0) {
      const q = f.plats[p.plat], [ax] = this.platPos(q, this.t - 1), [nx, ny] = this.platPos(q, this.t);
      this.moverX(p, nx - ax, true); p.y = ny - p.h;
    }
    const lado = p.preso ? 0 : (k.d ? 1 : 0) - (k.e ? 1 : 0);
    if (lado) { p.dir = lado; const a = p.vx * lado < 0 ? F.acel + F.freio : F.acel; p.vx = Math.max(-F.max, Math.min(F.max, p.vx + lado * a)); }
    else if (!p.preso) p.vx = Math.abs(p.vx) < F.freio ? 0 : p.vx - Math.sign(p.vx) * F.freio;

    const cx = Math.floor((p.x + p.w / 2) / T), vento = this.c(cx, Math.floor((p.y + p.h / 2) / T)) === 'w';
    if (p.chao) { p.borda = F.tolBorda; p.mola = false; } else if (p.borda > 0) p.borda--;
    if (desceu && p.chao) { // descer de plataforma fina ou móvel
      const ty = Math.floor((p.y + p.h + 1) / T), a = this.c(Math.floor(p.x / T), ty), b = this.c(Math.floor((p.x + p.w - 1) / T), ty);
      if (p.plat >= 0 || ((a === '=' || b === '=') && !SOLIDOS.has(a) && !SOLIDOS.has(b))) { p.desce = 12; p.plat = -1; p.chao = false; p.borda = 0; p.y += 1; }
    } else if (desceu && !p.chao && !vento && !p.mergulho) { p.mergulho = true; p.vy = Math.max(p.vy, 3.4); p.vx *= .4; this.ev.push(['mergulho']); }
    if (p.antes > 0 && p.borda > 0) { p.vy = -F.pulo; p.antes = 0; p.borda = 0; p.chao = false; p.plat = -1; p.mergulho = false; p.solto = false; p.mola = false; this.ev.push(['pulo', p.x + 5, p.y + p.h]); }
    if (!k.pulo) p.solto = true;

    p.vento = vento;
    if (vento) { p.vy = Math.max(-F.ventoMax, p.vy - F.vento); p.mergulho = false; p.mola = true; p.plat = -1; p.chao = false; }
    else if (p.vy < 0) p.vy += p.solto && !p.mola ? F.gSolta : F.gSobe;
    else p.vy += p.mergulho ? .5 : F.gCai;
    p.vy = Math.min(p.vy, p.mergulho ? 6 : F.vMax);

    if (this.moverX(p, p.vx, true)) p.vx = 0;
    const antes = p.y + p.h, vyAntes = p.vy, estava = p.chao; let r = this.moverY(p, p.vy, true); p.chao = false;
    if (r === 1) { p.chao = true; p.plat = -1; }
    else if (r === -1) p.vy = 0;
    if (p.vy >= 0 && !p.chao && !p.desce) {
      let achou = -1;
      f.plats.forEach((q, i) => {
        const [qx, qy] = this.platPos(q, this.t), [, ay] = this.platPos(q, this.t - 1);
        if (p.x + p.w > qx && p.x < qx + q.w && antes <= Math.max(ay, qy) + 2.5 && p.y + p.h >= qy) { achou = i; p.y = qy - p.h; }
      });
      p.plat = achou; if (achou >= 0) p.chao = true;
    } else if (p.vy < 0) p.plat = -1;
    if (p.chao) {
      if (p.mergulho) this.impacto();
      else if (!estava && vyAntes > 2.5) this.ev.push(['pouso', p.x + 5, p.y + p.h]);
      if (p.chao) { p.vy = 0; this.pisar(); }
    }
    this.tocar(); if (this.fim || this.morto) return;
    if (p.y > f.h * T + 20) return this.morrer();
    if (f.sobe) {
      const longe = this.nuvem - (p.y + p.h);
      if (this.tempo > 90) this.nuvem -= longe > 190 ? 1.4 : f.sobe;
      if (p.y + p.h > this.nuvem + 6) return this.morrer();
    }
    for (const e of this.seres) this.ser(e);
    this.tirosAndam(); if (this.chefe) this.chefao();
  }
  pisar() {
    const p = this.p, ty = Math.floor((p.y + p.h + 1) / T);
    for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + p.w - .001) / T); x++) if (this.c(x, ty) === 't') {
      const i = ty * this.f.w + x, q = this.caidos.get(i);
      if (q === undefined || this.t - q > 170) { this.caidos.set(i, this.t); this.ev.push(['treme', x * T + 8, ty * T + 8]); }
    }
    for (const [i, q] of this.caidos) if (this.t - q > 170 && !this.encosta(i % this.f.w, Math.floor(i / this.f.w))) this.caidos.delete(i);
  }
  impacto() {
    const p = this.p, ty = Math.floor((p.y + p.h + 1) / T); let quebrou = false;
    for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + p.w - .001) / T); x++) if (this.c(x, ty) === 'R' && this.solido(x, ty)) this.quebrar(x, ty), quebrou = true;
    if (quebrou) { p.chao = false; p.vy = 2; } else { p.mergulho = false; this.ev.push(['impacto', p.x + 5, p.y + p.h]); }
  }
  quebrar(x, y) { // quebra as pedras rachadas vizinhas da mesma linha também
    const i = y * this.f.w + x; if (this.c(x, y) !== 'R' || this.quebrados.has(i)) return;
    this.quebrados.add(i); this.ev.push(['quebra', x * T + 8, y * T + 8]); this.quebrar(x - 1, y); this.quebrar(x + 1, y);
  }
  tocar() {
    const p = this.p, f = this.f;
    for (let y = Math.floor(p.y / T); y <= Math.floor((p.y + p.h - .001) / T); y++) for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + p.w - .001) / T); x++) {
      const c = this.c(x, y), i = y * f.w + x, px = x * T, py = y * T;
      if (c === 'o' && !this.pegas.has(i)) { this.pegas.add(i); this.moedas++; this.ev.push(['moeda', px + 8, py + 8]); }
      else if (c === 'L' && !this.cacos.has(i)) { this.cacos.add(i); this.ev.push(['caco', px + 8, py + 8]); }
      else if (c === 'H' && !this.pegas.has(i) && p.vida < 3) { this.pegas.add(i); p.vida++; this.ev.push(['vida', px + 8, py + 8]); }
      else if (c === 'K') { const n = f.postes.findIndex(q => q[0] === x && q[1] === y); if (n !== this.poste && !this.jaFoi(n)) { this.poste = n; this.idos = new Set(this.idos).add(n); p.vida = 3; this.ev.push(['poste', px + 8, py + 4]); } }
      else if (c === 'M' && p.vy > 0 && p.y + p.h > py + 5 && p.y + p.h - p.vy <= py + 12) {
        const forte = p.mergulho; p.vy = -(forte ? FIS.molaForte : FIS.mola); p.y = py + 5 - p.h; p.mola = true; p.mergulho = false; p.chao = false; p.plat = -1; p.borda = 0; this.ev.push([forte ? 'molona' : 'mola', px + 8, py + 8, i]);
      }
      else if (c === '^' && p.y + p.h > py + 7 && p.x + p.w > px + 3 && p.x < px + 13) { this.ferir(-p.dir); if (p.vida > 0 && p.vy > -1) { p.vy = -4; p.chao = false; } }
      else if (c === 'v' && p.y < py + 9 && p.x + p.w > px + 3 && p.x < px + 13) this.ferir(-p.dir);
      else if (c === '~' && p.y + p.h > py + 6) return this.morrer();
      else if (c === 'F') { this.fim = true; this.ev.push(['fim', px + 8, py]); return; }
    }
  }
  jaFoi(n) { return this.idos?.has(n); }
  sobre(e, m = 0) { const p = this.p; return p.x < e.x + e.w - m && p.x + p.w > e.x + m && p.y < e.y + e.h && p.y + p.h > e.y + m; }
  ser(e) {
    const p = this.p; if (!e.vivo) return;
    if (!e.ativo) { if (Math.abs(e.x - p.x) > 250 || Math.abs(e.y - p.y) > 220) return; e.ativo = true; }
    e.tm++;
    if (e.t === 'besouro' || e.t === 'ourico') {
      const v = e.t === 'besouro' ? .55 : .4, nx = e.x + e.dir * v, borda = Math.floor((e.dir > 0 ? nx + e.w : nx) / T), pe = Math.floor((e.y + e.h + 2) / T);
      if (this.solido(borda, Math.floor((e.y + 4) / T)) || !(this.solido(borda, pe) || this.c(borda, pe) === '=') || '^MK'.includes(this.c(borda, pe - 1))) e.dir *= -1; else e.x = nx;
    } else if (e.t === 'morcego') { e.x = e.bx + Math.sin(e.tm / 45) * 34; e.y = e.by + Math.sin(e.tm / 21) * 9; e.dir = Math.cos(e.tm / 45) > 0 ? 1 : -1; }
    else if (e.t === 'sapo') {
      if (e.chao) { e.vx = 0; if (e.tm > 75) { e.dir = p.x > e.x ? 1 : -1; e.vy = -4; e.vx = e.dir * 1.1; e.chao = false; e.tm = 0; } }
      e.vy = Math.min(4, e.vy + .22); this.moverX(e, e.vx); const r = this.moverY(e, e.vy); if (r === 1) { e.chao = true; e.vy = 0; } else { e.chao = false; if (r < 0) e.vy = 0; }
      if (e.y > this.f.h * T) e.vivo = false;
    } else if (e.t === 'flor') {
      e.dir = p.x > e.x ? 1 : -1; const perto = Math.abs(p.x - e.x) < 170 && Math.abs(p.y - e.y) < 70;
      if (!perto) e.tm = Math.min(e.tm, 60);
      if (e.tm >= 120) { e.tm = 0; this.tiros.push({x: e.x + (e.dir > 0 ? 10 : -4), y: e.y + 2, w: 6, h: 6, vx: e.dir * 1.5, vy: 0, vai: 200, t: 'semente'}); this.ev.push(['cospe', e.x, e.y]); }
    } else if (e.t === 'estalactite') {
      if (e.fase === undefined) { if (Math.abs(p.x + 5 - e.x - 4) < 26 && p.y > e.y && p.y - e.y < 170) { e.fase = 1; e.tm = 0; this.ev.push(['treme', e.x + 4, e.y]); } }
      else if (e.fase === 1) { if (e.tm > 24) { e.fase = 2; e.vy = 0; } }
      else if (e.fase === 2) { e.vy = Math.min(5, e.vy + .3); e.y += e.vy; if (this.bate(e) && e.y > e.by + 8) { e.fase = 3; e.tm = 0; this.ev.push(['quebra', e.x + 4, e.y + 10]); } }
      else if (e.tm > 160) { e.fase = undefined; e.y = e.by; }
      if (e.fase === 2 && this.sobre(e, 1)) this.ferir(p.x - e.x);
      return;
    }
    if (!this.sobre(e, 1)) return;
    if (e.t !== 'ourico' && p.vy > 0 && p.y + p.h - p.vy <= e.y + 6) { e.vivo = false; this.quica(); this.ev.push(['pisa', e.x + e.w / 2, e.y + e.h / 2, e.t]); }
    else this.ferir(p.x - e.x);
  }
  quica() { const p = this.p; p.vy = p.kp ? -4.7 : -3.4; p.solto = false; p.mola = !p.kp; p.mergulho = false; p.chao = false; p.plat = -1; p.borda = 0; }
  tirosAndam() {
    for (const s of this.tiros) { s.vai--; s.x += s.vx; s.y += s.vy; if (this.sobre(s, 1)) { this.ferir(s.vx); s.vai = 0; } if (this.bate(s)) { s.vai = 0; this.ev.push(['pof', s.x, s.y]); } }
    this.tiros = this.tiros.filter(s => s.vai > 0);
  }
  chefao() {
    const b = this.chefe, p = this.p, f = this.f, chao = f.chaoChefe * T, W = f.w * T; b.tm++; if (b.inv > 0) b.inv--;
    const bravo = b.vida <= 2 ? 2 : b.vida <= 4 ? 1 : 0, muda = m => { b.modo = m; b.tm = 0; };
    const alto = chao - 128;
    if (b.modo === 'entrar') { b.y += (alto - b.y) * .04; if (b.tm === 40) this.ev.push(['grito']); if (b.tm > 110) muda('paira'); }
    else if (b.modo === 'paira') {
      b.dir = p.x > b.x + 18 ? 1 : -1; b.x += Math.max(-1.5, Math.min(1.5, (p.x - 13 - b.x) * .03)); b.y += (alto + Math.sin(b.tm / 12) * 6 - b.y) * .08;
      if (b.tm > 70 - bravo * 15) { const l = [['mira','penas','mira','rasante'], ['mira','rasante','penas','mira','raios'], ['raios','mira','rasante','mira','penas']][bravo]; muda(l[b.vez++ % l.length]); if (b.modo === 'mira') b.alvo = p.x - 13; }
    } else if (b.modo === 'mira') {
      if (b.tm < 24) b.alvo = p.x - 13; b.x += (b.alvo - b.x) * .16; b.x = Math.max(18, Math.min(W - 54, b.x)); b.y -= b.tm < 30 ? .4 : 0;
      if (b.tm === 1) this.ev.push(['grito']); if (b.tm > 42 - bravo * 5) { muda('mergulha'); b.vy = 3; }
    } else if (b.modo === 'mergulha') { b.vy = Math.min(6.5, b.vy + .35); b.y += b.vy; if (b.y + b.h >= chao) { b.y = chao - b.h; muda('preso'); this.ev.push(['baque', b.x + 18, chao]); } }
    else if (b.modo === 'preso') { if (b.tm > 95 - bravo * 12) muda('sobe'); }
    else if (b.modo === 'sobe' || b.modo === 'dor') { if (b.modo === 'sobe' || b.tm > 25) b.y += (alto - b.y) * .06; if (Math.abs(b.y - alto) < 5 && b.tm > 40) muda('paira'); }
    else if (b.modo === 'penas') {
      b.y += (alto + 20 - b.y) * .1;
      if (b.tm === 30 || (bravo && b.tm === 60)) { const n = 3 + bravo, a0 = Math.atan2(p.y - b.y - 14, p.x - b.x - 13); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .38; this.tiros.push({x: b.x + 15, y: b.y + 16, w: 6, h: 6, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.7, vai: 220, t: 'pena'}); } this.ev.push(['cospe', b.x, b.y]); }
      if (b.tm > 90) muda('paira');
    } else if (b.modo === 'rasante') {
      if (b.tm === 1) { b.lado = p.x > W / 2 ? -1 : 1; this.ev.push(['grito']); } // vem do lado oposto ao herói
      if (b.tm < 62) { const ax = b.lado > 0 ? 20 : W - 56; b.x += (ax - b.x) * .09; b.y += (chao - 25 - b.y) * .09; b.dir = b.lado; }
      else { b.x += b.lado * (2.5 + bravo * .35); if (b.x < 14 || b.x > W - 50) { b.x = Math.max(16, Math.min(W - 52, b.x)); muda('sobe'); } }
    } else if (b.modo === 'raios') {
      b.y += (alto - 10 - b.y) * .1;
      if (b.tm === 10 || b.tm === 70 || (bravo > 1 && b.tm === 130)) for (let i = -1; i <= 1; i++) b.raios.push({x: Math.max(24, Math.min(W - 24, p.x + 5 + i * 68)), tm: 0});
      if (b.tm > (bravo > 1 ? 190 : 130)) muda('paira');
    } else if (b.modo === 'caido') { b.vy = Math.min(3, b.vy + .1); b.y = Math.min(chao - b.h, b.y + b.vy); if (b.tm === 110) { this.fim = true; this.ev.push(['fim', b.x + 18, b.y]); } return; }
    for (const r of b.raios) { r.tm++; if (r.tm === 48) this.ev.push(['raio', r.x, chao]); if (r.tm >= 48 && r.tm < 60 && p.x + p.w > r.x - 7 && p.x < r.x + 7) this.ferir(p.x + 5 - r.x); }
    b.raios = b.raios.filter(r => r.tm < 64);
    if (!this.sobre(b, 5) || this.morto) return;
    if (p.vy > 0 && p.y + p.h - p.vy <= b.y + 14) {
      this.quica();
      if (b.inv) return;
      b.vida--; b.inv = 60; this.ev.push(['chefeDano', b.x + 18, b.y + 6]);
      if (b.vida <= 0) { b.vy = -2; this.tiros = []; b.raios = []; muda('caido'); this.ev.push(['chefeMorre', b.x + 18, b.y + 13]); p.inv = 999; } else muda('dor');
    } else if (!b.inv && b.modo !== 'dor') this.ferir(p.x - b.x - 13);
  }
}
Object.assign(globalThis, {Mundo, montarFase: montar, FIS, T, CICLO});
})();
