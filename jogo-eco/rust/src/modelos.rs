//! Todos os modelos 3D do jogo, feitos por código. Nenhum arquivo de modelo é baixado.
use crate::contas::*;
use crate::fases::*;
use crate::malha::*;
use crate::mundo::AGUA;

const CONCRETO: Cor = rgb(0xf4f1ea);
const SOMBRA: Cor = rgb(0xd9d5cb);
const TINTA: Cor = tinta(255);
const ESCURO: Cor = rgb(0x16233b);

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Debug)]
#[repr(usize)]
pub enum Peca {
    Tronco, Cabeca, Braco, Perna, Rolo,
    Placa, Botao, Circulo, Triangulo, Quadrado,
    Pilar, Painel, Laje, Coluna, Poste, Feixe,
    Portal, Disco, Cristal, Onda, Nivel,
}
pub const PECAS: usize = Peca::Nivel as usize;

fn poligono(n: u32, r: f32, giro: f32) -> Vec<(f32, f32)> {
    (0..n).map(|k| { let (s, c) = (k as f32 / n as f32 * std::f32::consts::TAU + giro).sin_cos(); (c * r, s * r) }).collect()
}

/// Malhas pequenas, desenhadas muitas vezes. Devolve (malha, começo e tamanho de cada peça).
pub fn biblioteca() -> (Malha, Vec<(u32, u32)>) {
    let mut m = Malha::default();
    let mut faixas = vec![];
    for k in 0..PECAS {
        let a = m.i.len() as u32;
        peca(&mut m, k);
        faixas.push((a, m.i.len() as u32 - a));
    }
    (m, faixas)
}

fn peca(m: &mut Malha, k: usize) {
    use Peca::*;
    const P: [fn(&mut Malha); PECAS] = [
        tronco, cabeca, braco, perna, rolo, placa, botao,
        |m| m.prisma(&poligono(28, 0.24, 0.0), 0.0, 0.04, TINTA),
        |m| m.prisma(&poligono(3, 0.29, std::f32::consts::FRAC_PI_6), 0.0, 0.04, TINTA),
        |m| m.prisma(&poligono(4, 0.28, std::f32::consts::FRAC_PI_4), 0.0, 0.04, TINTA),
        pilar, painel, laje, coluna, poste,
        |m| m.com(rx(std::f32::consts::FRAC_PI_2), |m| m.torno(&[(1.0, 0.0), (1.0, 1.0)], 8, TINTA)),
        portal,
        |m| m.face(&[[-1., 0., 1.], [1., 0., 1.], [1., 0., -1.], [-1., 0., -1.]], TINTA),
        |m| m.esfera([0.; 3], [0.5, 0.5, 0.5], 4, TINTA),
        onda,
    ];
    debug_assert!(Onda as usize + 1 == PECAS);
    P[k](m)
}

// --- a pessoa: macacão colorido, capacete claro e um gravador de rolo nas costas ---
fn tronco(m: &mut Malha) {
    m.com(esc([1.0, 1.0, 0.82]), |m| {
        m.torno(&[(0.0, -0.02), (0.13, -0.02), (0.185, 0.04), (0.2, 0.12), (0.18, 0.24), (0.13, 0.33), (0.08, 0.37), (0.0, 0.37)], 20, TINTA);
        m.torno_duro(&[(0.2, 0.075), (0.213, 0.085), (0.213, 0.125), (0.2, 0.135)], 20, CONCRETO);
    });
    // painel no peito
    m.caixa([0.0, 0.22, 0.145], [0.07, 0.045, 0.02], 0.012, CONCRETO);
    m.material(LUZ, |m| m.caixa([0.03, 0.22, 0.162], [0.017, 0.017, 0.008], 0.0, TINTA));
    // gravador
    m.caixa([0.0, 0.19, -0.2], [0.17, 0.13, 0.06], 0.025, CONCRETO);
    m.caixa([0.0, 0.075, -0.205], [0.1, 0.012, 0.062], 0.004, ESCURO);
}
fn cabeca(m: &mut Malha) {
    m.torno_duro(&[(0.11, 0.0), (0.15, 0.015), (0.15, 0.05), (0.11, 0.07)], 20, TINTA);
    m.esfera([0.0, 0.25, 0.0], [0.245, 0.225, 0.235], 24, CONCRETO);
    m.material(VIDRO, |m| m.esfera([0.0, 0.24, 0.075], [0.2, 0.145, 0.185], 24, ESCURO));
    for s in [-1.0f32, 1.0] {
        // fones
        m.com(cadeia(&[mov([s * 0.225, 0.24, -0.01]), rz(-s * std::f32::consts::FRAC_PI_2)]), |m| {
            m.torno_duro(&[(0.085, 0.0), (0.085, 0.035), (0.06, 0.055), (0.0, 0.055)], 18, TINTA);
        });
    }
    m.com(mov([0.13, 0.42, -0.06]), |m| {
        m.torno(&[(0.012, 0.0), (0.009, 0.12)], 8, ESCURO);
        m.material(LUZ, |m| m.esfera([0.0, 0.14, 0.0], [0.032; 3], 10, TINTA));
    });
}
fn braco(m: &mut Malha) {
    m.membro(0.17, 0.062, 0.05, TINTA);
    m.esfera([0.0, -0.215, 0.0], [0.06, 0.062, 0.062], 12, CONCRETO);
}
fn perna(m: &mut Malha) {
    m.membro(0.14, 0.078, 0.068, TINTA);
    m.torno_duro(&[(0.0, -0.285), (0.082, -0.285), (0.082, -0.235), (0.07, -0.17), (0.0, -0.17)], 14, CONCRETO);
    m.esfera([0.0, -0.245, 0.05], [0.076, 0.04, 0.09], 12, CONCRETO);
}
/// Rolo de fita, com três furos.
fn rolo(m: &mut Malha) {
    m.com(rx(-std::f32::consts::FRAC_PI_2), |m| {
        m.torno_duro(&[(0.07, 0.0), (0.07, 0.02), (0.0, 0.02)], 20, TINTA);
        for (x, z) in poligono(3, 0.038, 0.0) {
            m.com(mov([x, 0.021, z]), |m| m.torno_duro(&[(0.015, 0.0), (0.0, 0.001)], 10, ESCURO));
        }
    });
}

// --- objetos das fases ---
fn placa(m: &mut Malha) {
    m.torno_duro(&[(0.47, 0.0), (0.47, 0.035), (0.44, 0.06), (0.38, 0.06), (0.37, 0.03)], 36, CONCRETO);
    m.torno_duro(&[(0.37, 0.0), (0.37, 0.045), (0.0, 0.045)], 36, ESCURO);
}
fn botao(m: &mut Malha) {
    // flor de oito pétalas: bem diferente da placa redonda
    for (x, z) in poligono(8, 0.34, 0.0) {
        m.com(mov([x, 0.0, z]), |m| m.torno(&[(0.13, 0.0), (0.12, 0.04), (0.0, 0.06)], 12, CONCRETO));
    }
    m.torno_duro(&[(0.33, 0.0), (0.33, 0.07), (0.0, 0.07)], 28, ESCURO);
}
/// Lâmina de concreto em curva, como as colunas dos palácios de Brasília.
fn pilar(m: &mut Malha) {
    let n = 14;
    let largura = |t: f32| 0.1 + 0.34 * (1.0 - t).powi(3) + 0.16 * t.powi(4);
    for k in 0..n {
        let (a, b) = (k as f32 / n as f32, (k + 1) as f32 / n as f32);
        let (y0, y1) = (lerp(-0.6, 2.75, a), lerp(-0.6, 2.75, b));
        let (w0, w1, e) = (largura(a), largura(b), 0.07);
        for s in [-1.0f32, 1.0] {
            let mut f = [[s * e, y0, -w0], [s * e, y1, -w1], [s * e, y1, w1], [s * e, y0, w0]];
            let mut g = [[-e, y0, s * w0], [e, y0, s * w0], [e, y1, s * w1], [-e, y1, s * w1]];
            if s < 0.0 { f.reverse(); g.reverse(); }
            m.face(&f, CONCRETO);
            m.face(&g, CONCRETO);
        }
        if k == n - 1 { m.face(&[[-e, y1, -w1], [-e, y1, w1], [e, y1, w1], [e, y1, -w1]], CONCRETO); }
    }
}
/// Painel de luz de 1 x 1, no plano xy, com a base em y=0.
fn painel(m: &mut Malha) {
    m.face(&[[-0.5, 0.0, 0.0], [0.5, 0.0, 0.0], [0.5, 1.0, 0.0], [-0.5, 1.0, 0.0]], TINTA);
}
fn laje(m: &mut Malha) { m.caixa([0.0, -0.08, 0.0], [0.47, 0.08, 0.47], 0.03, TINTA); }
fn coluna(m: &mut Malha) { m.torno(&[(0.22, -1.0), (0.2, 0.0)], 20, CONCRETO); }
fn poste(m: &mut Malha) {
    m.torno(&[(0.3, AGUA - 1.0), (0.13, -1.6), (0.1, 0.0), (0.12, 2.5), (0.2, 2.75)], 18, CONCRETO);
    m.torno_duro(&[(0.2, 2.75), (0.0, 2.75)], 18, TINTA);
    for y in [0.3, 0.95, 1.6, 2.25] {
        m.material(LUZ, |m| m.com(mov([0.0, y, 0.0]), |m| m.torno_duro(&[(0.13, -0.06), (0.15, -0.04), (0.15, 0.04), (0.13, 0.06)], 18, TINTA)));
    }
}
fn portal(m: &mut Malha) {
    m.anel(0.78, 0.085, 48, 12, CONCRETO);
    m.material(LUZ, |m| m.anel(0.69, 0.03, 48, 8, TINTA));
    m.com(mov([0.0, -0.86, 0.0]), |m| m.torno(&[(0.42, 0.0), (0.2, 0.06), (0.12, 0.14)], 24, CONCRETO));
}
fn onda(m: &mut Malha) {
    let (a, b) = (poligono(40, 1.0, 0.0), poligono(40, 0.9, 0.0));
    for k in 0..40 {
        let j = (k + 1) % 40;
        m.face(&[[a[k].0, 0., a[k].1], [b[k].0, 0., b[k].1], [b[j].0, 0., b[j].1], [a[j].0, 0., a[j].1]], TINTA);
    }
}

// --- o cenário de cada fase, em uma malha só ---
pub fn nivel(f: &Fase) -> Malha {
    let mut m = Malha::default();
    let (w, d) = f.tamanho();
    const FUNDO: f32 = -0.9;
    for z in 0..d {
        for x in 0..w {
            let h = f.altura(x, z);
            if h == VAZIO { continue; }
            let viz = |dx: i32, dz: i32| f.altura(x + dx, z + dz);
            let q = 0.05;
            let (fx, fz) = (x as f32, z as f32);
            let rec = |dx: i32, dz: i32| if viz(dx, dz) < h { q } else { 0.0 };
            let (x0, x1) = (fx - 0.5 + rec(-1, 0), fx + 0.5 - rec(1, 0));
            let (z0, z1) = (fz - 0.5 + rec(0, -1), fz + 0.5 - rec(0, 1));
            // sombra nos cantos que encostam em parede
            let ao = |sx: i32, sz: i32| 1.0 - 0.17 * [viz(sx, 0), viz(0, sz), viz(sx, sz)].iter().filter(|v| **v > h).count() as f32;
            m.material(PISO, |m| m.face_ao(&[[x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0]], CONCRETO, &[ao(-1, -1), ao(-1, 1), ao(1, 1), ao(1, -1)]));
            for (dx, dz) in [(1, 0), (-1, 0), (0, 1), (0, -1)] {
                let v = viz(dx, dz);
                if v >= h { continue; }
                let baixo = if v == VAZIO { FUNDO } else { v };
                // u corre ao longo da parede, da esquerda para a direita de quem olha de fora
                let (n, t) = ([dx as f32, dz as f32], [dz as f32, -dx as f32]);
                let pt = |u: f32, fora: f32, y: f32| -> V { [fx + n[0] * fora + t[0] * u, y, fz + n[1] * fora + t[1] * u] };
                let (ra, rb) = (rec(-t[0] as i32, -t[1] as i32), rec(t[0] as i32, t[1] as i32));
                let (a, b) = (-0.5, 0.5);
                let pe = if v == VAZIO { 0.85 } else { 0.7 };
                m.material(AZULEJO, |m| m.face_ao(&[pt(a, 0.5, baixo), pt(b, 0.5, baixo), pt(b, 0.5, h - q), pt(a, 0.5, h - q)], CONCRETO, &[pe, pe, 1.0, 1.0]));
                m.face(&[pt(a, 0.5, h - q), pt(b, 0.5, h - q), pt(b - rb, 0.5 - q, h), pt(a + ra, 0.5 - q, h)], CONCRETO);
            }
            m.face(&[[fx - 0.5, FUNDO, fz - 0.5], [fx + 0.5, FUNDO, fz - 0.5], [fx + 0.5, FUNDO, fz + 0.5], [fx - 0.5, FUNDO, fz + 0.5]], SOMBRA);
            // colunas finas até a água
            let canto = (x % 4 == 1 || viz(1, 0) == VAZIO && viz(-1, 0) != VAZIO) && (viz(0, 1) == VAZIO || viz(0, -1) == VAZIO);
            if canto {
                m.com(mov([fx, 0.0, fz]), |m| m.torno(&[(0.34, AGUA - 1.0), (0.2, -3.0), (0.1, -2.2), (0.14, -1.6), (0.3, -1.1), (0.5, FUNDO)], 16, CONCRETO));
            }
        }
    }
    horizonte(&mut m, [w as f32 / 2.0, AGUA, d as f32 / 2.0]);
    m
}

/// Cidade ao longe: cúpulas, torres gêmeas e um palácio de colunas curvas.
fn horizonte(m: &mut Malha, c: V) {
    let cupula: Vec<_> = (0..=8).map(|k| { let a = k as f32 / 8.0 * std::f32::consts::FRAC_PI_2; (a.cos() * 5.0, a.sin() * 3.0) }).collect();
    let taca = [(1.2, 0.0), (1.6, 0.5), (4.2, 2.4), (5.2, 3.0), (5.0, 3.0), (0.0, 2.7)];
    for (x, z, tipo, s) in [
        (-15., -24., 0, 1.0), (3., -30., 1, 1.0), (19., -25., 2, 1.0), (36., -34., 3, 1.3), (-36., -32., 3, 1.1),
        (46., -6., 0, 1.2), (48., 22., 1, 1.1), (-44., -2., 2, 1.2), (-46., 24., 1, 0.9), (-16., 46., 3, 1.0), (20., 48., 0, 1.3),
    ] {
        m.com(cadeia(&[mov(soma(c, [x, 0.0, z])), esc([s; 3])]), |m| match tipo {
            0 => { base(m, 7.0, 7.0); m.com(mov([0., 0.5, 0.]), |m| m.torno(&cupula, 32, CONCRETO)); }
            1 => {
                base(m, 5.0, 4.0);
                for lx in [-1.15, 1.15] {
                    m.caixa([lx, 6.5, 0.0], [0.75, 6.0, 2.0], 0.05, CONCRETO);
                    for k in 0..14 { m.caixa([lx, 1.3 + k as f32 * 0.8, 2.0], [0.6, 0.22, 0.03], 0.0, ESCURO); }
                }
                m.caixa([0.0, 6.5, 0.0], [0.5, 0.4, 1.2], 0.0, SOMBRA);
            }
            2 => { base(m, 7.0, 7.0); m.com(mov([0., 0.5, 0.]), |m| m.torno(&taca, 32, CONCRETO)); }
            _ => {
                base(m, 9.0, 5.0);
                m.caixa([0.0, 2.1, 0.0], [6.6, 1.6, 2.6], 0.0, ESCURO);
                m.caixa([0.0, 4.0, 0.0], [8.2, 0.22, 4.2], 0.05, CONCRETO);
                for lz in [-3.9, 3.9] { for k in 0..7 {
                    m.com(cadeia(&[mov([k as f32 * 2.5 - 7.5, 0.95, lz]), ry(std::f32::consts::FRAC_PI_2), esc([1.0, 1.05, 2.2])]), pilar);
                } }
            }
        });
    }
}
fn base(m: &mut Malha, x: f32, z: f32) { m.caixa([0.0, 0.0, 0.0], [x, 0.5, z], 0.1, SOMBRA); }
