/* Vila Candeia: regras do jogo, sem nada de tela. Roda também fora do navegador, para simular partidas. */
(function () {
  const { TORRES, MONSTROS, MAPAS, NIVEIS, COLS, LINS } = VC;
  const PASSO = 1 / 60;

  /* Transforma os cantos do caminho em curvas e mede as distâncias. */
  function suaviza(pontos) {
    const c = pontos.map(p => [p[0] + .5, p[1] + .5]), r = .38, out = [c[0]];
    for (let i = 1; i < c.length - 1; i++) {
      const [a, b, d] = [c[i - 1], c[i], c[i + 1]];
      const un = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      const u = un(b, a), v = un(b, d), e = [b[0] + u[0] * r, b[1] + u[1] * r], s = [b[0] + v[0] * r, b[1] + v[1] * r];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5, m = 1 - t;
        out.push([m * m * e[0] + 2 * m * t * b[0] + t * t * s[0], m * m * e[1] + 2 * m * t * b[1] + t * t * s[1]]);
      }
    }
    out.push(c[c.length - 1]);
    const ac = [0];
    for (let i = 1; i < out.length; i++) ac.push(ac[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { p: out, ac, len: ac[ac.length - 1] };
  }

  function ponto(cam, d, e) {
    let i = e ? e.seg : 0;
    if (i && cam.ac[i] > d) i = 0;
    while (i < cam.p.length - 2 && cam.ac[i + 1] < d) i++;
    if (e) e.seg = i;
    const a = cam.p[i], b = cam.p[i + 1], l = cam.ac[i + 1] - cam.ac[i], t = (d - cam.ac[i]) / l;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l };
  }

  const cacheMapas = {};
  function preparaMapa(i) {
    if (cacheMapas[i]) return cacheMapas[i];
    const m = MAPAS[i], ocup = {};
    const marca = (lista, v) => (lista || []).forEach(([x, y]) => ocup[x + ',' + y] = v);
    marca(m.bloq, 'mato'); marca(m.agua, 'agua');
    m.caminhos.forEach(c => {
      for (let k = 1; k < c.length; k++) {
        let [x, y] = c[k - 1]; const [X, Y] = c[k];
        for (;;) { ocup[x + ',' + y] = 'trilha'; if (x === X && y === Y) break; x += Math.sign(X - x); y += Math.sign(Y - y); }
      }
    });
    marca(m.vila, 'vila');
    const cams = m.caminhos.map(suaviza);
    const voos = (m.voo ? [m.voo] : m.caminhos.map(c => [c[0], c[c.length - 1]])).map(suaviza);
    return cacheMapas[i] = { m, ocup, cams, voos, livre: (x, y) => x >= 0 && y >= 0 && x < COLS && y < LINS && !ocup[x + ',' + y] };
  }

  function leOnda(txt) {
    let ini = 0, fim = 0;
    return txt.split(' ').map(s => {
      const junto = s[0] === '&'; if (junto) s = s.slice(1);
      const n = parseInt(s.slice(1)), gap = +s.split(':')[1];
      if (!junto) ini = fim;
      const g = { t: s[0], n, gap, ini };
      fim = Math.max(fim, ini + n * gap);
      return g;
    });
  }

  /* Ondas do modo sem fim: mistura que cresce com um orçamento. */
  function ondaInfinita(n) {
    const tipos = 'fplctmbnzg', s = k => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };
    if (n % 6 === 5) return ['ABCDE'[Math.floor(n / 6) % 5] + '1:1', '&' + tipos[Math.floor(s(1) * 8)] + (8 + n) + ':.8'].join(' ');
    const qt = { f: 14, p: 26, l: 15, c: 11, t: 14, m: 10, b: 9, n: 3, z: 8, g: 5 };
    const a = tipos[Math.floor(s(2) * 10)]; let b = tipos[Math.floor(s(3) * 10)]; if (a === b) b = 'f';
    const q = t => Math.round(qt[t] * (1 + n * .035));
    return `${a}${q(a)}:${(9 / q(a)).toFixed(2)} &${b}${q(b)}:${(10 / q(b)).toFixed(2)}`;
  }

  class Partida {
    constructor(im, dif, semFim) {
      this.im = im; this.dif = dif || 'normal'; this.semFim = !!semFim;
      this.mp = preparaMapa(im); this.m = this.mp.m;
      this.vidas = VC.VIDAS; this.moedas = this.m.moedas + (semFim ? 150 : 0);
      this.onda = 0; this.fila = []; this.inimigos = []; this.torres = []; this.proj = []; this.zonas = [];
      this.t = 0; this.fim = null; this.ev = []; this.seq = 1; this.abatidos = 0; this.pend = 0;
    }
    get total() { return this.semFim ? Infinity : this.m.ondas.length; }
    textoOnda(n) { return this.semFim ? ondaInfinita(n) : this.m.ondas[n]; }
    previa(n = this.onda) {
      if (n >= this.total) return null;
      const s = new Map();
      leOnda(this.textoOnda(n)).forEach(g => s.set(g.t, (s.get(g.t) || 0) + g.n));
      return [...s].map(([t, n]) => ({ t, n }));
    }
    hpMul(n) {
      const base = this.m.hp * NIVEIS[this.dif].hp;
      return base * (1 + this.m.cresce * n + (this.m.cresce * n) ** 2 * .22) * (this.semFim ? 1.07 ** Math.max(0, n - 10) : 1);
    }
    podeChamar() { return !this.fim && this.onda < this.total && !this.fila.length; }
    bonusChamar() { return this.inimigos.length ? Math.min(40, 8 + this.onda * 2) : 0; }
    chamar() {
      if (!this.podeChamar()) return false;
      const b = this.bonusChamar(); this.moedas += b;
      const n = this.onda++, mul = this.hpMul(n); let k = 0;
      leOnda(this.textoOnda(n)).forEach(g => { for (let i = 0; i < g.n; i++) this.fila.push({ t: g.t, em: this.t + .3 + g.ini + i * g.gap, mul, rota: k++, onda: n }); });
      this.fila.sort((a, b) => a.em - b.em);
      this.pend = n + 1;
      this.torres.forEach(t => t.nova = false);
      this.ev.push({ k: 'onda', n, bonus: b });
      return true;
    }
    nasce(t, mul, rota, d = 0, onda = 0) {
      const b = MONSTROS[t], cams = b.voa ? this.mp.voos : this.mp.cams, cam = cams[rota % cams.length];
      const e = { id: this.seq++, t, b, hp: b.hp * mul, max: b.hp * mul, mul, rota, cam, d, seg: 0, lado: b.chefe ? 0 : ((this.seq * 7919 % 100) / 100 - .5) * .34,
        casca: b.casca, vb: b.v, lento: 0, gelo: 0, fragil: 0, ven: [], tq: 0, tInv: 0, tAp: b.apaga ? b.apaga[0] * .6 : 0, marco: 0, hit: 0, onda, nasc: this.t, vivo: true };
      this.poe(e); this.inimigos.push(e); return e;
    }
    poe(e) { const p = ponto(e.cam, Math.min(e.d, e.cam.len - .001), e); e.dx = p.dx; e.dy = p.dy; e.x = p.x - p.dy * e.lado; e.y = p.y + p.dx * e.lado; }

    /* Torres */
    st(t) { const T = TORRES[t.k]; return t.esp == null ? T.niveis[t.n] : T.esp[t.esp]; }
    custoMelhora(t, esp) { const T = TORRES[t.k]; return t.esp != null ? null : t.n < 2 ? T.niveis[t.n + 1].custo : T.esp[esp || 0].custo; }
    torreEm(x, y) { return this.torres.find(t => t.cx === x && t.cy === y); }
    livre(x, y) { return this.mp.livre(x, y) && !this.torreEm(x, y); }
    constroi(k, x, y) {
      const c = TORRES[k].niveis[0].custo;
      if (this.fim || !this.livre(x, y) || this.moedas < c) return null;
      this.moedas -= c;
      const t = { id: this.seq++, k, cx: x, cy: y, x: x + .5, y: y + .5, n: 0, esp: null, gasto: c, rec: 0, ang: 0, alvo: TORRES[k].alvo || 'primeiro', nova: !this.pend, apagada: 0, tiros: 0, tiro: -9, tc: 2, dano: 0, nasc: this.t };
      this.torres.push(t); this.recalcula(); this.ev.push({ k: 'constroi', t }); return t;
    }
    melhora(t, esp) {
      const c = this.custoMelhora(t, esp);
      if (c == null || this.moedas < c || this.fim) return false;
      this.moedas -= c; t.gasto += c;
      if (t.n < 2) t.n++; else t.esp = esp;
      this.recalcula(); this.ev.push({ k: 'melhora', t }); return true;
    }
    valorVenda(t) { return t.nova ? t.gasto : Math.floor(t.gasto * VC.VENDA); }
    vende(t) {
      if (this.fim) return;
      this.moedas += this.valorVenda(t); this.torres.splice(this.torres.indexOf(t), 1);
      this.recalcula(); this.ev.push({ k: 'vende', t });
    }
    /* Candeeiros: vale o melhor bônus, sem somar. */
    recalcula() {
      const ap = this.torres.filter(t => TORRES[t.k].apoio);
      for (const t of this.torres) {
        t.bD = t.bC = t.bA = 0;
        if (!TORRES[t.k].apoio) for (const a of ap) {
          if (a.apagada > 0) continue;
          const s = this.st(a);
          if (Math.hypot(a.x - t.x, a.y - t.y) <= s.alc) { t.bD = Math.max(t.bD, s.bDano); t.bC = Math.max(t.bC, s.bCad); t.bA = Math.max(t.bA, s.bAlc || 0); }
        }
        t.alc = this.st(t).alc * (1 + t.bA);
      }
    }

    fere(e, dano, t, puro) {
      if (!e.vivo) return 0;
      let d = puro ? dano : Math.max(dano * .22, dano - e.casca);
      d *= 1 + e.fragil; const r = Math.min(d, e.hp);
      e.hp -= d; e.hit = .12; if (t) t.dano += r;
      if (e.hp <= 0) this.morre(e, t);
      return d;
    }
    morre(e) {
      e.vivo = false; this.abatidos++;
      let m = e.b.moeda;
      for (const t of this.torres) { const s = this.st(t); if (s.gorjeta && Math.hypot(t.x - e.x, t.y - e.y) <= s.alc + .5) { m += s.gorjeta; break; } }
      this.moedas += m;
      this.ev.push({ k: 'morre', e, m });
      if (e.b.divide) for (let i = 0; i < e.b.divide[1]; i++) this.nasce(e.b.divide[0], e.mul, e.rota, Math.max(0, e.d - .25 * i), e.onda);
    }
    veneno(e, s, t) {
      let dps = s.veneno * (1 + t.bD); if (s.pct) dps += e.max * s.pct * (e.b.chefe ? .3 : 1);
      const v = e.ven.find(v => v.t === t.id);
      if (v) { v.r = 4; v.dps = dps; } else e.ven.push({ t: t.id, torre: t, dps, r: 4 });
    }
    escolhe(t, n, alc) {
      const T = TORRES[t.k], c = [];
      for (const e of this.inimigos) if (e.vivo && (e.b.voa ? T.ar : T.terra)) { const q = Math.hypot(e.x - t.x, e.y - t.y); if (q <= alc && e.d > .3) { e._q = q; c.push(e); } }
      if (!c.length) return c;
      const fr = e => e.d / e.cam.len, f = {
        primeiro: (a, b) => fr(b) - fr(a), ultimo: (a, b) => fr(a) - fr(b), forte: (a, b) => b.hp - a.hp || fr(b) - fr(a), perto: (a, b) => a._q - b._q,
        livre: (a, b) => (a.ven.some(v => v.t === t.id && v.r > .8) - b.ven.some(v => v.t === t.id && v.r > .8)) || fr(b) - fr(a)
      }[t.alvo];
      return c.sort(f).slice(0, n);
    }

    passo() {
      if (this.fim) return;
      const dt = PASSO; this.t += dt;
      while (this.fila.length && this.fila[0].em <= this.t) { const f = this.fila.shift(); const e = this.nasce(f.t, f.mul, f.rota, 0, f.onda); if (e.b.chefe) this.ev.push({ k: 'chefe', e }); }

      for (const e of this.inimigos) { e.lento = 0; e.fragil = 0; }
      for (const t of this.torres) this.passoTorre(t, dt);
      this.passoProj(dt);

      for (const z of this.zonas) {
        z.r -= dt; z.tq -= dt;
        if (z.tq <= 0) { z.tq += .25; for (const e of this.inimigos) if (e.vivo && !e.b.voa && Math.hypot(e.x - z.x, e.y - z.y) <= z.raio) this.fere(e, z.dps * .25, z.t, true); }
      }
      this.zonas = this.zonas.filter(z => z.r > 0);

      const lista = this.inimigos;
      for (let i = 0; i < lista.length; i++) { const e = lista[i]; if (e.vivo) this.passoMonstro(e, dt); if (this.fim) return; }
      this.inimigos = lista.filter(e => e.vivo);

      if (!this.fila.length && !this.inimigos.length && this.pend) {
        const n = this.pend; this.pend = 0;
        let b = 25 + n * 4;
        for (const t of this.torres) b += this.st(t).renda || 0;
        this.moedas += b; this.ev.push({ k: 'limpa', n, bonus: b });
        if (n >= this.total) { this.fim = 'vitoria'; this.ev.push({ k: 'vitoria' }); }
      }
    }

    passoTorre(t, dt) {
      if (t.apagada > 0) { t.apagada -= dt; if (t.apagada <= 0) this.recalcula(); return; }
      const s = this.st(t), T = TORRES[t.k];
      if (T.apoio) return;
      t.rec -= dt * (1 + t.bC);
      if (t.k === 'fonte') {
        const perto = []; 
        for (const e of this.inimigos) if (e.vivo && Math.hypot(e.x - t.x, e.y - t.y) <= t.alc) {
          perto.push(e); e.lento = Math.max(e.lento, s.lento * (e.b.chefe ? .6 : 1)); if (s.fragil) e.fragil = Math.max(e.fragil, s.fragil);
        }
        if (perto.length && t.rec <= 0) { t.rec = 1 / s.cad; t.tiro = this.t; perto.forEach(e => this.fere(e, s.dano * (1 + t.bD), t, true)); }
        if (s.congela) { t.tc -= dt; if (t.tc <= 0 && perto.length) { t.tc = s.congelaCada; perto.forEach(e => e.gelo = Math.max(e.gelo, s.congela * (e.b.chefe ? .3 : 1))); this.ev.push({ k: 'congela', t }); } }
        return;
      }
      if (t.rec > 0) return;
      const alvos = this.escolhe(t, s.multi || 1, t.alc);
      if (!alvos.length) { t.rec = 0; return; }
      t.rec = 1 / s.cad; t.tiro = this.t; t.tiros++;
      t.ax = alvos[0].x - t.x; t.ay = alvos[0].y - t.y;
      const dano = (s.dano || 0) * (1 + t.bD);
      this.ev.push({ k: 'tiro', t });
      if (t.k === 'morteiro') {
        const e = alvos[0], q = e._q, dur = .45 + q * .08;
        const f = e.gelo > 0 ? 0 : Math.max(0, dur - e.gelo) * e.vb * (1 - e.lento), p = ponto(e.cam, Math.min(e.cam.len - .01, e.d + f));
        this.proj.push({ k: 'abobora', x: t.x, y: t.y, x0: t.x, y0: t.y, x1: p.x, y1: p.y, u: 0, dur, t, s, dano });
      } else if (s.perfura) {
        const l = Math.hypot(t.ax, t.ay) || 1, ux = t.ax / l, uy = t.ay / l;
        for (const e of [...this.inimigos]) if (e.vivo) {
          const rx = e.x - t.x, ry = e.y - t.y, ao = rx * ux + ry * uy, pe = Math.abs(rx * uy - ry * ux);
          if (ao > 0 && ao <= t.alc + .6 && pe <= .28 + e.b.tam * .6) this.fere(e, dano, t);
        }
        this.ev.push({ k: 'arpao', x: t.x, y: t.y, ux, uy, l: t.alc + .6 });
      } else {
        alvos.forEach(e => {
          const crit = s.critico && t.tiros % s.critico === 0;
          this.proj.push({ k: { estilingue: 'pedra', besta: 'virote', colmeia: 'abelha' }[t.k], x: t.x, y: t.y, e, t, s, crit, dano: dano * (crit ? s.critMul : 1) * (s.chefe && e.b.chefe ? s.chefe : 1), v: { estilingue: 10, besta: 18, colmeia: 6 }[t.k], id: this.seq++ });
        });
      }
    }

    passoProj(dt) {
      for (const p of this.proj) {
        if (p.k === 'abobora') {
          p.u += dt / p.dur; const u = Math.min(1, p.u);
          p.x = p.x0 + (p.x1 - p.x0) * u; p.y = p.y0 + (p.y1 - p.y0) * u;
          if (p.u >= 1) {
            p.fim = true;
            for (const e of [...this.inimigos]) if (e.vivo && !e.b.voa && Math.hypot(e.x - p.x, e.y - p.y) <= p.s.raio + e.b.tam * .3) { this.fere(e, p.dano, p.t); if (p.s.atordoa) e.gelo = Math.max(e.gelo, p.s.atordoa * (e.b.chefe ? .25 : 1)); }
            if (p.s.fogo) this.zonas.push({ x: p.x, y: p.y, raio: p.s.raio, r: p.s.fogoT, dps: p.s.fogo * (1 + p.t.bD), t: p.t, tq: 0 });
            this.ev.push({ k: 'explode', x: p.x, y: p.y, raio: p.s.raio });
          }
          continue;
        }
        if (!p.e.vivo) { p.fim = true; continue; }
        const dx = p.e.x - p.x, dy = p.e.y - p.y, l = Math.hypot(dx, dy), a = p.v * dt;
        p.dx = dx / (l || 1); p.dy = dy / (l || 1);
        if (l <= a + .1) {
          p.fim = true;
          if (p.k === 'abelha') {
            this.veneno(p.e, p.s, p.t);
            if (p.s.espalha) this.inimigos.filter(o => o.vivo && o !== p.e && Math.hypot(o.x - p.e.x, o.y - p.e.y) < 1.5).slice(0, p.s.espalha).forEach(o => this.veneno(o, p.s, p.t));
            this.ev.push({ k: 'ferroa', x: p.e.x, y: p.e.y });
          } else { this.ev.push({ k: 'acerta', x: p.e.x, y: p.e.y, crit: p.crit, tipo: p.k }); this.fere(p.e, p.dano, p.t); }
        } else { p.x += p.dx * a; p.y += p.dy * a; }
      }
      this.proj = this.proj.filter(p => !p.fim);
    }

    passoMonstro(e, dt) {
      const b = e.b; e.hit -= dt;
      if (e.ven.length) {
        /* A ferroada mais forte vale inteira; as outras colmeias somam 60%. */
        e.ven.sort((a, b) => b.dps - a.dps);
        for (let i = 0; i < e.ven.length && e.vivo; i++) { const v = e.ven[i]; v.r -= dt; const h = e.hit; this.fere(e, v.dps * dt * (i ? .6 : 1), v.torre, true); e.hit = h; }
        e.ven = e.ven.filter(v => v.r > 0);
        if (!e.vivo) return;
      } else if (b.regen) e.hp = Math.min(e.max, e.hp + e.max * b.regen * dt);
      if (b.cura) { e.tq -= dt; if (e.tq <= 0) { e.tq = 1; let c = 0; for (const o of this.inimigos) if (o !== e && o.vivo && !o.ven.length && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < b.curaR) { o.hp = Math.min(o.max, o.hp + o.max * b.cura * (o.b.chefe ? .15 : 1)); c++; } if (c) this.ev.push({ k: 'cura', e }); } }
      if (b.invoca) { e.tInv += dt; if (e.tInv >= b.invoca[2]) { e.tInv = 0; for (let i = 0; i < b.invoca[1]; i++) { const f = this.nasce(b.invoca[0], e.mul * .8, e.rota, 0, e.onda); f.d = b.voa ? Math.max(0, e.d - .3 * i) : e.d; this.poe(f); } this.ev.push({ k: 'invoca', e }); } }
      if (b.apaga) { e.tAp -= dt; if (e.tAp <= 0) {
        let m = null, q = b.apaga[2];
        for (const t of this.torres) { const l = Math.hypot(t.x - e.x, t.y - e.y); if (l < q && !(t.apagada > 0)) { q = l; m = t; } }
        if (m) { e.tAp = b.apaga[0]; m.apagada = b.apaga[1]; this.recalcula(); this.ev.push({ k: 'apaga', e, t: m }); }
      } }
      const f = e.hp / e.max;
      if (b.ninhada && f < 1 - (e.marco + 1) * .25) { e.marco++; for (let i = 0; i < b.ninhada[1]; i++) this.nasce(b.ninhada[0], e.mul, e.rota, Math.max(0, e.d - .3 * i), e.onda); this.ev.push({ k: 'invoca', e }); }
      if (b.quebra && !e.marco && f < .5) { e.marco = 1; e.casca = 0; e.vb *= 1.7; this.ev.push({ k: 'quebra', e }); }
      if (b.fases && f < 1 - (e.marco + 1) / 3) { e.marco++; e.vb *= 1.22; const q = e.marco === 1 ? ['l', 8] : ['c', 7]; for (let i = 0; i < q[1]; i++) this.nasce(q[0], e.mul, e.rota, Math.max(0, e.d - .35 * i), e.onda); this.ev.push({ k: 'quebra', e }); }

      if (e.gelo > 0) { e.gelo -= dt; return; }
      e.d += e.vb * (1 - e.lento) * dt; this.poe(e);
      if (e.d >= e.cam.len - .25) {
        e.vivo = false; const p = b.vidas || 1; this.vidas = Math.max(0, this.vidas - p);
        this.ev.push({ k: 'vazou', e, p });
        if (!this.vidas) { this.fim = 'derrota'; this.ev.push({ k: 'derrota' }); }
      }
    }
    estrelas() { return this.fim !== 'vitoria' ? 0 : this.vidas >= 18 ? 3 : this.vidas >= 10 ? 2 : 1; }

    /* Guarda a partida entre ondas. */
    salva() {
      return { im: this.im, dif: this.dif, semFim: this.semFim, vidas: this.vidas, moedas: this.moedas, onda: this.onda, abatidos: this.abatidos,
        torres: this.torres.map(t => ({ k: t.k, cx: t.cx, cy: t.cy, n: t.n, esp: t.esp, gasto: t.gasto, alvo: t.alvo, dano: Math.round(t.dano), nova: t.nova })) };
    }
    static abre(s) {
      const p = new Partida(s.im, s.dif, s.semFim);
      for (const a of s.torres) { p.moedas = 1e9; const t = p.constroi(a.k, a.cx, a.cy); if (t) Object.assign(t, a); }
      Object.assign(p, { vidas: s.vidas, moedas: s.moedas, onda: s.onda, abatidos: s.abatidos || 0, ev: [] });
      p.recalcula(); return p;
    }
  }
  Object.assign(VC, { Partida, preparaMapa, ponto, leOnda, PASSO });
})();
