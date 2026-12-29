/* Três na Feira: regras do jogo, sem nada de tela. Também roda no Node para os testes. */
(function (raiz) {
  'use strict';

  const viz = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  function sorteador(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Letras do mapa: . fruta | # vazio | f F folha (1 e 2 camadas) | x X W caixote (1, 2 e 3 batidas)
     y caixote sobre folha | r fruta na rede | q rede sobre folha | a formigueiro | m melancia
     Linha com 4 letras é espelhada para virar 8. */
  const LETRAS = {
    '.': {}, '#': { vazio: 1 }, f: { folha: 1 }, F: { folha: 2 },
    x: { t: 'x', hp: 1 }, X: { t: 'x', hp: 2 }, W: { t: 'x', hp: 3 }, y: { t: 'x', hp: 1, folha: 1 },
    r: { rede: 1 }, q: { rede: 1, folha: 1 }, a: { t: 'a' }, m: { t: 'm' }
  };

  class Partida {
    constructor(fase, semente) {
      this.fase = fase;
      this.rnd = sorteador(semente == null ? Math.floor(Math.random() * 4294967296) : semente);
      this.seq = 1;
      this.pontos = 0;
      this.jogadas = fase.jogadas;
      this.usadas = 0;
      this.fim = null;
      const linhas = fase.mapa.split('/').map(l => l.length === 4 ? l + [...l].reverse().join('') : l);
      this.L = linhas.length;
      this.C = 8;
      const cont = { x: 0, a: 0, m: 0, folha: 0, rede: 0 };
      for (let tent = 0; tent < 400; tent++) {
        for (const k in cont) cont[k] = 0;
        this.cel = []; this.g = [];
        for (let r = 0; r < this.L; r++) {
          this.cel.push([]); this.g.push([]);
          for (let c = 0; c < this.C; c++) {
            const d = LETRAS[linhas[r][c]];
            if (!d) throw new Error('mapa: letra ' + linhas[r][c] + ' em ' + fase.mapa);
            this.cel[r][c] = { vazio: !!d.vazio, folha: d.folha || 0 };
            cont.folha += d.folha || 0;
            let p = null;
            if (d.t === 'x') { p = this.peca('x', -1); p.hp = d.hp; cont.x++; }
            else if (d.t === 'a') { p = this.peca('a', -1); cont.a++; }
            else if (d.t === 'm') { p = this.peca('m', -1); cont.m++; }
            else if (!d.vazio) {
              let cor, n = 0;
              do { cor = this.corNova(); } while (n++ < 30 && this.fariaTrio(r, c, cor));
              p = this.peca('f', cor);
              if (d.rede) { p.rede = 1; cont.rede++; }
            }
            this.g[r][c] = p;
          }
        }
        if (!this.grupos().length && this.lances().length) break;
      }
      this.saidaDe = [];
      this.topoDe = [];
      for (let c = 0; c < this.C; c++) {
        let s = -1, t = -1;
        for (let r = 0; r < this.L; r++) if (!this.cel[r][c].vazio) { s = r; if (t < 0) t = r; }
        this.saidaDe.push(s); this.topoDe.push(t);
      }
      this.maxMel = Math.max(1, cont.m);
      this.metas = fase.metas.map(m => {
        const n = m.n || { caixote: cont.x, folha: cont.folha, rede: cont.rede, formiga: cont.a, melancia: cont.m }[m.tipo];
        return { tipo: m.tipo, cor: m.cor, n, falta: n };
      });
    }

    peca(t, cor) { return { id: this.seq++, t, cor, esp: null, rede: 0, hp: 0 }; }
    corNova() { const k = this.fase.cores; return k[Math.floor(this.rnd() * k.length)]; }
    corEm(r, c) {
      if (r < 0 || c < 0 || r >= this.L || c >= this.C) return -1;
      const p = this.g[r][c];
      return p && p.t === 'f' && p.esp !== 's' ? p.cor : -1;
    }
    fariaTrio(r, c, cor) {
      const e = (a, b) => (this.g[a] ? this.corEm(a, b) : -1) === cor;
      return (e(r, c - 1) && e(r, c - 2)) || (r > 1 && e(r - 1, c) && e(r - 2, c));
    }
    movel(p) { return !!p && !p.rede && (p.t === 'f' || p.t === 'm'); }

    /* ---------- combinações ---------- */
    corridas() {
      const lista = [];
      const varre = (n, m, cel, dir) => {
        for (let i = 0; i < n; i++) {
          let j = 0;
          while (j < m) {
            const cor = this.corEm(...cel(i, j));
            let k = j + 1;
            if (cor >= 0) while (k < m && this.corEm(...cel(i, k)) === cor) k++;
            if (cor >= 0 && k - j >= 3) {
              const cs = [];
              for (let q = j; q < k; q++) cs.push(cel(i, q));
              lista.push({ dir, cor, cs });
            }
            j = k;
          }
        }
      };
      varre(this.L, this.C, (i, j) => [i, j], 'h');
      varre(this.C, this.L, (i, j) => [j, i], 'v');
      return lista;
    }
    grupos(foco) {
      const cor = this.corridas(), res = [], usado = new Set();
      for (let i = 0; i < cor.length; i++) {
        if (usado.has(i)) continue;
        usado.add(i);
        const juntas = [cor[i]], mapa = new Map(cor[i].cs.map(p => [p[0] * 8 + p[1], p]));
        let cruz = null, mudou = true;
        while (mudou) {
          mudou = false;
          for (let j = 0; j < cor.length; j++) {
            if (usado.has(j) || cor[j].cor !== cor[i].cor) continue;
            const x = cor[j].cs.find(p => mapa.has(p[0] * 8 + p[1]));
            if (!x) continue;
            cruz = cruz || x; usado.add(j); juntas.push(cor[j]); mudou = true;
            for (const p of cor[j].cs) mapa.set(p[0] * 8 + p[1], p);
          }
        }
        const maior = juntas.reduce((a, b) => b.cs.length > a.cs.length ? b : a);
        let esp = null;
        if (maior.cs.length >= 5) esp = 's';
        else if (juntas.length > 1) esp = 'b';
        else if (maior.cs.length === 4) esp = maior.dir;
        const cs = [...mapa.values()];
        let pos = cruz || maior.cs[Math.floor(maior.cs.length / 2)];
        if (foco) for (const f of foco) { const a = cs.find(p => p[0] === f[0] && p[1] === f[1]); if (a) { pos = a; break; } }
        res.push({ cor: cor[i].cor, cs, esp, pos });
      }
      return res;
    }
    troca(a, b) { const t = this.g[a[0]][a[1]]; this.g[a[0]][a[1]] = this.g[b[0]][b[1]]; this.g[b[0]][b[1]] = t; }
    podeTrocar(a, b) {
      const d = ([r, c]) => r >= 0 && c >= 0 && r < this.L && c < this.C && this.movel(this.g[r][c]);
      return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1 && d(a) && d(b);
    }
    ehJuncao(p, q) { return p.t === 'f' && q.t === 'f' && ((p.esp && q.esp) || p.esp === 's' || q.esp === 's'); }
    trioEm(r, c) {
      const cor = this.corEm(r, c);
      if (cor < 0) return false;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        let n = 1;
        for (let k = 1; this.corEm(r + dr * k, c + dc * k) === cor; k++) n++;
        for (let k = 1; this.corEm(r - dr * k, c - dc * k) === cor; k++) n++;
        if (n >= 3) return true;
      }
      return false;
    }
    lances() {
      const res = [];
      for (let r = 0; r < this.L; r++) for (let c = 0; c < this.C; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const a = [r, c], b = [r + dr, c + dc];
        if (!this.podeTrocar(a, b)) continue;
        const p = this.g[r][c], q = this.g[b[0]][b[1]];
        if (this.ehJuncao(p, q)) { res.push([a, b]); continue; }
        this.troca(a, b);
        if (this.trioEm(r, c) || this.trioEm(b[0], b[1])) res.push([a, b]);
        this.troca(a, b);
      }
      return res;
    }

    /* Nota de um lance: usada na dica e pelos jogadores simulados. */
    nota([a, b]) {
      const p = this.g[a[0]][a[1]], q = this.g[b[0]][b[1]];
      const quer = t => this.metas.some(m => m.tipo === t && m.falta > 0);
      const valeCel = (r, c) => {
        let v = 1;
        const x = this.g[r] && this.g[r][c];
        if (!x) return 0;
        if (this.cel[r][c].folha && quer('folha')) v += 5;
        if (x.rede) v += quer('rede') ? 5 : 1;
        if (x.t === 'f' && this.metas.some(m => m.tipo === 'fruta' && m.cor === x.cor && m.falta > 0)) v += 4;
        if (x.esp) v += 4;
        for (const [dr, dc] of viz) {
          const y = this.g[r + dr] && this.g[r + dr][c + dc];
          if (y && y.t === 'x') v += quer('caixote') ? 4 : 1.5;
          if (y && y.t === 'a') v += 4;
        }
        if (quer('melancia')) for (let k = r - 1; k >= 0; k--) { const y = this.g[k][c]; if (y && y.t === 'm') { v += 4; break; } }
        return v + r * 0.05;
      };
      if (this.ehJuncao(p, q)) return p.esp === 's' && q.esp === 's' ? 90 : p.esp && q.esp ? 45 : 28;
      this.troca(a, b);
      let v = 0;
      for (const g of this.grupos([b, a])) {
        for (const [r, c] of g.cs) v += valeCel(r, c);
        v += g.esp === 's' ? 16 : g.esp === 'b' ? 9 : g.esp ? 7 : 0;
      }
      this.troca(a, b);
      return v;
    }
    melhorLance() {
      let m = null, nm = -1;
      for (const l of this.lances()) { const n = this.nota(l); if (n > nm) { nm = n; m = l; } }
      return m;
    }

    /* ---------- limpeza ---------- */
    conta(tipo, cor, n) {
      for (const m of this.metas) if (m.tipo === tipo && (tipo !== 'fruta' || m.cor === cor)) m.falta = Math.max(0, m.falta - (n || 1));
    }
    placar() {
      for (const m of this.metas) {
        if (m.tipo === 'pontos') m.falta = Math.max(0, m.n - this.pontos);
        if (m.tipo === 'formiga') { m.falta = 0; this.cada((p) => { if (p && p.t === 'a') m.falta++; }); }
      }
      return { pontos: this.pontos, jogadas: this.jogadas, faltas: this.metas.map(m => m.falta) };
    }
    cada(f) { for (let r = 0; r < this.L; r++) for (let c = 0; c < this.C; c++) f(this.g[r][c], r, c); }

    etapa(cascata, grupos, inicio) {
      const passo = { k: 'limpa', cascata, removidos: [], batidos: [], folhas: [], criados: [], efeitos: [], ganhos: [] };
      const batido = new Set(), folhado = new Set(), fila = [];
      let ganho = 0;
      const atingir = (r, c, d, doTrio) => {
        if (r < 0 || c < 0 || r >= this.L || c >= this.C || this.cel[r][c].vazio) return;
        const k = r * 8 + c, p = this.g[r][c];
        if (p && (p.t === 'x' || p.t === 'a')) {
          if (batido.has(k)) return;
          batido.add(k);
          if (p.t === 'x') {
            p.hp--; ganho += 40;
            if (p.hp <= 0) { this.g[r][c] = null; this.conta('caixote'); }
          } else { this.g[r][c] = null; ganho += 40; this.comeu = true; }
          passo.batidos.push({ id: p.id, t: p.t, hp: p.hp, r, c, d });
          return;
        }
        if (batido.has(k)) return;
        if (this.cel[r][c].folha && !folhado.has(k) && !(p && p.t === 'm')) {
          folhado.add(k);
          this.cel[r][c].folha--; ganho += 40; this.conta('folha');
          passo.folhas.push({ r, c, n: this.cel[r][c].folha, d });
        }
        if (!p || p.t === 'm') return;
        this.g[r][c] = null;
        ganho += 20;
        if (p.rede) this.conta('rede');
        if (p.esp !== 's') this.conta('fruta', p.cor);
        passo.removidos.push({ id: p.id, r, c, cor: p.cor, esp: p.esp, rede: p.rede, d });
        if (doTrio) for (const [dr, dc] of viz) {
          const y = this.g[r + dr] && this.g[r + dr][c + dc];
          if (y && (y.t === 'x' || y.t === 'a')) atingir(r + dr, c + dc, d + 1);
        }
        if (p.esp) fila.push({ tipo: p.esp, r, c, cor: p.cor, d });
      };
      const efeito = e => {
        const d = e.d || 0;
        if (e.tipo === 'h' || e.tipo === 'v') {
          passo.efeitos.push({ tipo: e.tipo, r: e.r, c: e.c, cor: e.cor, d });
          for (let k = 0; k < 9; k++) for (const s of k ? [-1, 1] : [1])
            e.tipo === 'h' ? atingir(e.r, e.c + s * k, d + k) : atingir(e.r + s * k, e.c, d + k);
        } else if (e.tipo === 'b') {
          const R = e.raio || 1;
          passo.efeitos.push({ tipo: 'b', r: e.r, c: e.c, cor: e.cor, raio: R, d });
          for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) atingir(e.r + i, e.c + j, d + Math.max(Math.abs(i), Math.abs(j)));
        } else if (e.tipo === 's') {
          let alvo = e.alvo;
          if (alvo == null) {
            const n = {}; this.cada(p => { if (p && p.t === 'f' && p.esp !== 's') n[p.cor] = (n[p.cor] || 0) + 1; });
            alvo = +Object.keys(n).sort((x, y) => n[y] - n[x])[0];
          }
          const alvos = [];
          this.cada((p, r, c) => { if (p && p.t === 'f' && p.esp !== 's' && p.cor === alvo) alvos.push([r, c]); });
          passo.efeitos.push({ tipo: 's', r: e.r, c: e.c, cor: alvo, alvos, d });
          for (const [r, c] of alvos) atingir(r, c, d + 5, true);
        } else if (e.tipo === 'tudo') {
          passo.efeitos.push({ tipo: 'tudo', r: e.r, c: e.c, d });
          for (let r = 0; r < this.L; r++) for (let c = 0; c < this.C; c++) atingir(r, c, d + 2 + Math.hypot(r - e.r, c - e.c));
        }
      };
      if (inicio) inicio(atingir, efeito);
      for (const g of grupos || []) {
        g.ids = g.cs.map(([r, c]) => this.g[r][c] && this.g[r][c].id);
        for (const [r, c] of g.cs) atingir(r, c, 0, true);
        if (g.esp) ganho += g.esp === 's' ? 200 : g.esp === 'b' ? 120 : 80;
      }
      while (fila.length) efeito(fila.shift());
      for (const g of grupos || []) if (g.esp && !this.g[g.pos[0]][g.pos[1]]) {
        const p = this.peca('f', g.esp === 's' ? -1 : g.cor);
        p.esp = g.esp;
        this.g[g.pos[0]][g.pos[1]] = p;
        passo.criados.push({ id: p.id, cor: p.cor, esp: p.esp, r: g.pos[0], c: g.pos[1], de: g.ids });
      }
      ganho = Math.round(ganho * Math.min(3, 1 + (cascata - 1) * 0.25) / 10) * 10;
      this.pontos += ganho;
      passo.ganho = ganho;
      passo.placar = this.placar();
      return passo;
    }

    /* ---------- queda ---------- */
    cair() {
      const movs = new Map(), novos = [];
      let tick = 0, mel = 0;
      const metaMel = this.metas.find(m => m.tipo === 'melancia');
      this.cada(p => { if (p && p.t === 'm') mel++; });
      const anda = (p, r, c, de) => {
        if (!movs.has(p.id)) movs.set(p.id, { id: p.id, de, passos: [] });
        movs.get(p.id).passos.push([tick, r, c]);
      };
      for (; tick < 120; tick++) {
        let mudou = false;
        const foi = new Set();
        /* cel. alimentada: o caminho reto até o topo não tem obstáculo */
        const reta = [];
        for (let r = 0; r < this.L; r++) reta.push([]);
        for (let c = 0; c < this.C; c++) {
          let ok = true;
          for (let r = 0; r < this.L; r++) {
            const p = this.g[r][c];
            if (this.cel[r][c].vazio) continue;
            if (p && !this.movel(p)) ok = false;
            reta[r][c] = ok;
          }
        }
        for (let r = this.L - 1; r >= 0; r--) for (let c = 0; c < this.C; c++) {
          if (this.cel[r][c].vazio || this.g[r][c]) continue;
          let u = r - 1;
          while (u >= 0 && this.cel[u][c].vazio) u--;
          if (u < 0) {
            let p;
            if (metaMel && metaMel.falta > mel && mel < this.maxMel && this.rnd() < 0.15) { p = this.peca('m', -1); mel++; }
            else p = this.peca('f', this.corNova());
            this.g[r][c] = p; foi.add(p.id);
            novos.push({ id: p.id, t: p.t, cor: p.cor, r: r - 1, c });
            anda(p, r, c, [r - 1, c]);
            mudou = true; continue;
          }
          const p = this.g[u][c];
          if (this.movel(p)) {
            if (!foi.has(p.id)) { this.g[u][c] = null; this.g[r][c] = p; foi.add(p.id); anda(p, r, c, [u, c]); mudou = true; }
            continue;
          }
          if (reta[r][c]) continue;
          const lados = this.rnd() < 0.5 ? [-1, 1] : [1, -1];
          for (const s of lados) {
            const q = r > 0 && this.g[r - 1][c + s];
            if (!q || !this.movel(q) || foi.has(q.id)) continue;
            if (!this.cel[r][c + s].vazio && !this.g[r][c + s]) continue;
            this.g[r - 1][c + s] = null; this.g[r][c] = q; foi.add(q.id); anda(q, r, c, [r - 1, c + s]); mudou = true;
            break;
          }
        }
        if (!mudou) break;
      }
      return { k: 'cai', ticks: tick, movs: [...movs.values()], novos };
    }
    entregar() {
      const saiu = [];
      for (let c = 0; c < this.C; c++) {
        const r = this.saidaDe[c], p = r >= 0 && this.g[r][c];
        if (p && p.t === 'm') { this.g[r][c] = null; this.conta('melancia'); this.pontos += 500; saiu.push({ id: p.id, r, c }); }
      }
      return saiu.length ? { k: 'entrega', saiu, placar: this.placar() } : null;
    }
    assentar(passos, cascata) {
      for (let n = 0; n < 60; n++) {
        passos.push(this.cair());
        const e = this.entregar();
        if (e) { passos.push(e); continue; }
        const g = this.grupos();
        if (!g.length) return cascata;
        passos.push(this.etapa(++cascata, g));
      }
      return cascata;
    }

    /* ---------- uma jogada ---------- */
    jogar(a, b) {
      if (this.fim || !this.podeTrocar(a, b)) return null;
      const p = this.g[a[0]][a[1]], q = this.g[b[0]][b[1]];
      const juncao = this.ehJuncao(p, q);
      this.troca(a, b);
      const grupos = juncao ? [] : this.grupos([b, a]);
      if (!juncao && !grupos.length) { this.troca(a, b); return { valido: false, passos: [] }; }
      this.jogadas--; this.usadas++;
      this.comeu = false;
      const passos = [{ k: 'troca', a, b, placar: this.placar() }];
      if (juncao) this.juntar(p, q, a, b, passos);
      else passos.push(this.etapa(1, grupos));
      this.assentar(passos, 1);
      this.fecharTurno(passos);
      return { valido: true, passos };
    }
    juntar(p, q, a, b, passos) {
      /* p terminou em b e q em a; o efeito sai de b */
      const [r, c] = b, e1 = p.esp, e2 = q.esp, reto = e => e === 'h' || e === 'v';
      if (e1 === 's' && e2 === 's') {
        p.esp = q.esp = null; p.cor = q.cor = -1;
        passos.push(this.etapa(1, null, (at, ef) => ef({ tipo: 'tudo', r, c })));
        return;
      }
      if (e1 === 's' || e2 === 's') {
        const outra = e1 === 's' ? q : p, bolsa = e1 === 's' ? p : q, pos = e1 === 's' ? b : a;
        if (!outra.esp) {
          passos.push(this.etapa(1, null, (at, ef) => { bolsa.esp = null; bolsa.cor = -1; at(pos[0], pos[1], 0); ef({ tipo: 's', r: pos[0], c: pos[1], alvo: outra.cor }); }));
          return;
        }
        const lista = [];
        this.cada((x, i, j) => {
          if (x && x.t === 'f' && x.cor === outra.cor && !x.esp) { x.esp = outra.esp === 'b' ? 'b' : this.rnd() < 0.5 ? 'h' : 'v'; lista.push({ id: x.id, cor: x.cor, esp: x.esp, r: i, c: j }); }
        });
        passos.push({ k: 'transforma', de: pos, lista });
        passos.push(this.etapa(1, null, (at) => {
          bolsa.esp = null; bolsa.cor = -1; at(pos[0], pos[1], 0);
          let n = 0;
          this.cada((x, i, j) => { if (x && x.t === 'f' && x.cor === outra.cor && x.esp) at(i, j, n++ * 0.7); });
        }));
        return;
      }
      p.esp = q.esp = null;
      const cor = p.cor;
      passos.push(this.etapa(1, null, (at, ef) => {
        at(a[0], a[1], 0); at(r, c, 0);
        if (reto(e1) && reto(e2)) { ef({ tipo: 'h', r, c, cor }); ef({ tipo: 'v', r, c, cor }); }
        else if (reto(e1) || reto(e2)) for (const k of [0, -1, 1]) {
          if (r + k >= 0 && r + k < this.L) ef({ tipo: 'h', r: r + k, c, cor });
          if (c + k >= 0 && c + k < this.C) ef({ tipo: 'v', r, c: c + k, cor });
        }
        else ef({ tipo: 'b', r, c, cor, raio: 2 });
      }));
    }
    venceu() { this.placar(); return this.metas.every(m => m.falta <= 0); }
    fecharTurno(passos) {
      if (this.venceu()) { this.fim = 'venceu'; this.xepa(passos); return; }
      if (!this.comeu) this.crescer(passos);
      if (this.jogadas <= 0) { this.fim = 'perdeu'; passos.push({ k: 'fim', placar: this.placar() }); return; }
      if (!this.lances().length) passos.push(this.embaralhar());
      passos.push({ k: 'fim', placar: this.placar() });
    }
    crescer(passos) {
      const op = [], colunas = new Set();
      let n = 0;
      this.cada((p, r, c) => { if (p && p.t === 'a') colunas.add(c); });
      this.cada((p, r, c) => {
        if (!p || p.t !== 'a') return;
        n++;
        for (const [dr, dc] of viz) {
          const y = this.g[r + dr] && this.g[r + dr][c + dc];
          /* sempre sobram 3 colunas livres, senão as formigas fecham a passagem das frutas */
          if (!colunas.has(c + dc) && colunas.size >= 5) continue;
          if (y && y.t === 'f' && !y.esp && !y.rede) op.push([r + dr, c + dc, r, c]);
        }
      });
      if (!n || n >= 14 || !op.length) return;
      const [r, c, dr, dc] = op[Math.floor(this.rnd() * op.length)];
      const velho = this.g[r][c], p = this.peca('a', -1);
      this.g[r][c] = p;
      passos.push({ k: 'cresce', id: p.id, sai: velho.id, r, c, de: [dr, dc], placar: this.placar() });
      /* tirar uma fruta não cria trio, então não precisa cair de novo */
    }
    embaralhar() {
      const pos = [];
      this.cada((p, r, c) => { if (p && p.t === 'f' && !p.rede) pos.push([r, c]); });
      const ps = pos.map(([r, c]) => this.g[r][c]);
      let ok = false;
      const mistura = () => {
        for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
        pos.forEach(([r, c], i) => { this.g[r][c] = ps[i]; });
      };
      for (let t = 0; t < 300 && !ok; t++) { mistura(); ok = !this.grupos().length && this.lances().length > 0; }
      /* se só trocar de lugar não resolve, muda também as frutas comuns */
      for (let t = 0; t < 300 && !ok; t++) {
        for (const p of ps) if (!p.esp) p.cor = this.corNova();
        ok = !this.grupos().length && this.lances().length > 0;
      }
      /* último recurso: uma sacola sempre tem jogada ao lado de outra fruta */
      if (!ok) {
        const i = pos.findIndex(([r, c]) => viz.some(([dr, dc]) => { const y = this.g[r + dr] && this.g[r + dr][c + dc]; return y && y.t === 'f' && !y.rede; }));
        if (i >= 0) { const p = this.g[pos[i][0]][pos[i][1]]; p.esp = 's'; p.cor = -1; }
      }
      return { k: 'embaralha', lista: pos.map(([r, c]) => { const p = this.g[r][c]; return { id: p.id, cor: p.cor, esp: p.esp, r, c }; }) };
    }
    /* Bônus do fim: cada jogada que sobrou vira uma fruta especial e estoura. */
    xepa(passos) {
      let casc = 1;
      const estoura = () => {
        const tem = [];
        this.cada((p, r, c) => { if (p && p.t === 'f' && p.esp) tem.push([r, c]); });
        if (!tem.length) return false;
        passos.push(this.etapa(1, null, at => tem.forEach(([r, c], i) => at(r, c, i * 1.2))));
        casc = this.assentar(passos, casc);
        return true;
      };
      passos.push({ k: 'xepa', placar: this.placar(), sobra: this.jogadas });
      const extra = Math.max(0, this.jogadas - 12);
      const livres = [];
      this.cada((p, r, c) => { if (p && p.t === 'f' && !p.esp && !p.rede) livres.push([r, c]); });
      const lista = [];
      while (this.jogadas > extra && livres.length) {
        const [r, c] = livres.splice(Math.floor(this.rnd() * livres.length), 1)[0], p = this.g[r][c];
        const x = this.rnd();
        p.esp = x < 0.4 ? 'h' : x < 0.8 ? 'v' : 'b';
        lista.push({ id: p.id, cor: p.cor, esp: p.esp, r, c });
        this.jogadas--; this.pontos += 200;
      }
      this.pontos += this.jogadas * 400; this.jogadas = 0;
      if (lista.length) passos.push({ k: 'transforma', lista, placar: this.placar() });
      for (let i = 0; i < 8 && estoura(); i++);
      passos.push({ k: 'fim', placar: this.placar() });
    }
    estrelas() {
      if (this.fim !== 'venceu') return 0;
      const [e2, e3] = this.fase.estrelas;
      return this.pontos >= e3 ? 3 : this.pontos >= e2 ? 2 : 1;
    }
  }

  raiz.Motor = { Partida, sorteador };
  if (typeof module !== 'undefined') module.exports = raiz.Motor;
})(typeof window !== 'undefined' ? window : globalThis);
