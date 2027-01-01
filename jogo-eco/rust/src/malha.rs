//! Construtor de malhas: cada modelo do jogo nasce destas formas.
use crate::contas::*;

/// Vértice como a placa de vídeo lê: 36 bytes.
#[repr(C)]
#[derive(Clone, Copy)]
pub struct Vert {
    pub p: V,
    pub n: V,
    /// Cor; o quarto valor diz quanto a cor da peça (instância) entra no lugar.
    pub c: [u8; 4],
    /// Sombra de canto (1 = claro) e material.
    pub ao: f32,
    pub mat: f32,
}
pub const LISO: f32 = 0.0;
pub const AZULEJO: f32 = 1.0;
pub const PISO: f32 = 2.0;
pub const LUZ: f32 = 3.0;
pub const VIDRO: f32 = 4.0;
/// Fachada com janelas calculadas no desenho; acendem ao anoitecer.
pub const JANELA: f32 = 5.0;
/// Friso de luz do cenário, na cor do período.
pub const FRISO: f32 = 6.0;
/// Piso de luz da ponte.
pub const TRAMA: f32 = 7.0;

#[derive(Default)]
pub struct Malha {
    pub v: Vec<Vert>,
    pub i: Vec<u32>,
    pilha: Vec<M>,
    pub mat: f32,
}
pub type Cor = [u8; 4];
/// Cor fixa.
pub const fn rgb(h: u32) -> Cor { [(h >> 16) as u8, (h >> 8) as u8, h as u8, 0] }
/// Recebe a cor da peça, clareada ou escurecida pelo tom.
pub const fn tinta(tom: u8) -> Cor { [tom, tom, tom, 255] }

impl Malha {
    fn m(&self) -> M { self.pilha.last().copied().unwrap_or(ID) }
    pub fn com(&mut self, m: M, f: impl FnOnce(&mut Self)) {
        let n = mul(&self.m(), &m);
        self.pilha.push(n);
        f(self);
        self.pilha.pop();
    }
    pub fn material(&mut self, mat: f32, f: impl FnOnce(&mut Self)) {
        let a = self.mat;
        self.mat = mat;
        f(self);
        self.mat = a;
    }
    fn vert(&mut self, p: V, n: V, c: Cor, ao: f32) -> u32 {
        let m = self.m();
        self.v.push(Vert { p: ponto(&m, p), n: uni(direcao(&m, n)), c, ao, mat: self.mat });
        self.v.len() as u32 - 1
    }
    /// Polígono convexo plano; a normal sai da ordem dos pontos.
    pub fn face(&mut self, ps: &[V], c: Cor) { self.face_ao(ps, c, &[1.0; 32]) }
    pub fn face_ao(&mut self, ps: &[V], c: Cor, ao: &[f32]) {
        let n = uni(cruz(sub(ps[1], ps[0]), sub(ps[2], ps[0])));
        let b = self.v.len() as u32;
        for (k, p) in ps.iter().enumerate() { self.vert(*p, n, c, ao[k]); }
        for k in 1..ps.len() as u32 - 1 { self.i.extend([b, b + k, b + k + 1]); }
    }
    /// Caixa com quinas chanfradas; centro e meias medidas.
    pub fn caixa(&mut self, o: V, h: V, q: f32, c: Cor) {
        let p = |s: [f32; 3], e: usize| -> V {
            // e = eixo que fica na medida cheia; os outros recuam o chanfro
            let mut r = o;
            for k in 0..3 { r[k] += s[k] * (h[k] - if k == e { 0.0 } else { q }); }
            r
        };
        for e in 0..3 {
            let (a, b) = ((e + 1) % 3, (e + 2) % 3);
            for s in [-1.0f32, 1.0] {
                let mk = |x: f32, y: f32| { let mut v = [0.0; 3]; v[e] = s; v[a] = x; v[b] = y; v };
                let mut f = [p(mk(-1., -1.), e), p(mk(1., -1.), e), p(mk(1., 1.), e), p(mk(-1., 1.), e)];
                if s < 0.0 { f.reverse(); }
                self.face(&f, c);
                if q > 0.0 {
                    for t in [-1.0f32, 1.0] {
                        // chanfro entre a face e a face a
                        let mk = |y: f32| { let mut v = [0.0; 3]; v[e] = s; v[a] = t; v[b] = y; v };
                        let mut f = [p(mk(-1.), e), p(mk(-1.), a), p(mk(1.), a), p(mk(1.), e)];
                        if s * t < 0.0 { f.reverse(); }
                        self.face(&f, c);
                    }
                }
            }
        }
        if q > 0.0 {
            for k in 0..8 {
                let s = [if k & 1 == 0 { -1. } else { 1. }, if k & 2 == 0 { -1. } else { 1. }, if k & 4 == 0 { -1. } else { 1.0f32 }];
                let mut f = [p(s, 0), p(s, 1), p(s, 2)];
                if s[0] * s[1] * s[2] < 0.0 { f.reverse(); }
                self.face(&f, c);
            }
        }
    }
    /// Sólido girado em volta do eixo y. Perfil (raio, altura) de baixo para cima.
    pub fn torno(&mut self, pf: &[(f32, f32)], n: u32, c: Cor) {
        let b = self.v.len() as u32;
        for (k, &(r, y)) in pf.iter().enumerate() {
            let (a, d) = (pf[k.saturating_sub(1)], pf[(k + 1).min(pf.len() - 1)]);
            let (nr, ny) = (d.1 - a.1, a.0 - d.0);
            for j in 0..=n {
                let (s, co) = (j as f32 / n as f32 * std::f32::consts::TAU).sin_cos();
                self.vert([co * r, y, s * r], [co * nr, ny, s * nr], c, 1.0);
            }
        }
        for k in 0..pf.len() as u32 - 1 {
            for j in 0..n {
                let a = b + k * (n + 1) + j;
                let d = a + n + 1;
                self.i.extend([a, d, a + 1, a + 1, d, d + 1]);
            }
        }
    }
    /// Torno com quinas vivas: cada trecho do perfil tem a própria normal.
    pub fn torno_duro(&mut self, pf: &[(f32, f32)], n: u32, c: Cor) {
        for par in pf.windows(2) { self.torno(par, n, c); }
    }
    pub fn esfera(&mut self, o: V, r: V, n: u32, c: Cor) {
        let k = n / 2;
        let pf: Vec<_> = (0..=k).map(|i| {
            let a = (i as f32 / k as f32 - 0.5) * std::f32::consts::PI;
            (a.cos().max(0.0), a.sin())
        }).collect();
        self.com(mul(&mov(o), &esc(r)), |m| m.torno(&pf, n, c));
    }
    /// Membro arredondado que desce de y=0 até y=-l.
    pub fn membro(&mut self, l: f32, r0: f32, r1: f32, c: Cor) {
        self.torno(&[(0.0, -l - r1 * 0.6), (r1 * 0.8, -l - r1 * 0.35), (r1, -l), (r0, 0.0), (r0 * 0.7, r0 * 0.6), (0.0, r0 * 0.85)], 12, c);
    }
    /// Anel no plano xy.
    pub fn anel(&mut self, r: f32, g: f32, n: u32, k: u32, c: Cor) {
        let b = self.v.len() as u32;
        let tau = std::f32::consts::TAU;
        for i in 0..=n {
            let (s, co) = (i as f32 / n as f32 * tau).sin_cos();
            for j in 0..=k {
                let (t, u) = (j as f32 / k as f32 * tau).sin_cos();
                self.vert([co * (r + g * u), s * (r + g * u), g * t], [co * u, s * u, t], c, 1.0);
            }
        }
        for i in 0..n {
            for j in 0..k {
                let a = b + i * (k + 1) + j;
                let d = a + k + 1;
                self.i.extend([a, d, a + 1, a + 1, d, d + 1]);
            }
        }
    }
    /// Tubo que segue uma linha de pontos no plano xy, com raio por ponto.
    pub fn tubo(&mut self, pts: &[(f32, f32, f32)], k: u32, c: Cor) {
        let b = self.v.len() as u32;
        for (i, &(x, y, r)) in pts.iter().enumerate() {
            let (a, d) = (pts[i.saturating_sub(1)], pts[(i + 1).min(pts.len() - 1)]);
            let t = uni([d.0 - a.0, d.1 - a.1, 0.0]);
            for j in 0..=k {
                let (s, co) = (j as f32 / k as f32 * std::f32::consts::TAU).sin_cos();
                let n = [-t[1] * co, t[0] * co, s];
                self.vert([x + n[0] * r, y + n[1] * r, n[2] * r], n, c, 1.0);
            }
        }
        for i in 0..pts.len() as u32 - 1 {
            for j in 0..k {
                let a = b + i * (k + 1) + j;
                let d = a + k + 1;
                self.i.extend([a, a + 1, d, a + 1, d + 1, d]);
            }
        }
    }
    /// Contorno de um polígono (x,z): a figura sem o miolo. `dentro` é a escala do furo.
    pub fn moldura(&mut self, pts: &[(f32, f32)], dentro: f32, y0: f32, y1: f32, c: Cor) {
        for k in 0..pts.len() {
            let (a, b) = (pts[k], pts[(k + 1) % pts.len()]);
            let f = |p: (f32, f32), y: f32, e: f32| [p.0 * e, y, p.1 * e];
            self.face(&[f(a, y1, 1.0), f(a, y1, dentro), f(b, y1, dentro), f(b, y1, 1.0)], c);
            self.face(&[f(a, y0, 1.0), f(a, y1, 1.0), f(b, y1, 1.0), f(b, y0, 1.0)], c);
            self.face(&[f(b, y0, dentro), f(b, y1, dentro), f(a, y1, dentro), f(a, y0, dentro)], c);
        }
    }
    /// Polígono (x,z) deitado, esticado de y0 a y1.
    pub fn prisma(&mut self, pts: &[(f32, f32)], y0: f32, y1: f32, c: Cor) {
        let t: Vec<V> = pts.iter().rev().map(|p| [p.0, y1, p.1]).collect();
        self.face(&t, c);
        for k in 0..pts.len() {
            let (a, b) = (pts[k], pts[(k + 1) % pts.len()]);
            self.face(&[[a.0, y0, a.1], [a.0, y1, a.1], [b.0, y1, b.1], [b.0, y0, b.1]], c);
        }
    }
}
