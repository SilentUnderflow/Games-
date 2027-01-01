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
    Placa, Botao, Dupla, Meia, Boneco,
    Circulo, Triangulo, Quadrado, CirculoVazado, TrianguloVazado, QuadradoVazado, Selo, SeloClaro,
    Pilar, Painel, Laje, Plataforma, Coluna, Poste, Olho, Feixe,
    Portal, Disco, Cristal, Onda,
    Bonde, Cupula, Torres, Taca, Palacio, Agulha, Arco, Nivel,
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
        tronco, cabeca, braco, perna, rolo, placa, botao, dupla, meia, boneco,
        |m| m.prisma(&circulo(), 0.0, 0.04, TINTA),
        |m| m.prisma(&triangulo(), 0.0, 0.04, TINTA),
        |m| m.prisma(&quadrado(), 0.0, 0.04, TINTA),
        |m| vazado(m, &circulo(), 0.62),
        |m| vazado(m, &triangulo(), 0.5),
        |m| vazado(m, &quadrado(), 0.62),
        |m| selo(m, ESCURO, 0.37), |m| selo(m, CONCRETO, 0.35),
        pilar, painel, laje, plataforma, coluna, poste, olho,
        |m| m.com(rx(std::f32::consts::FRAC_PI_2), |m| m.torno(&[(1.0, 0.0), (1.0, 1.0)], 8, TINTA)),
        portal,
        |m| m.face(&[[-1., 0., 1.], [1., 0., 1.], [1., 0., -1.], [-1., 0., -1.]], TINTA),
        |m| m.esfera([0.; 3], [0.5, 0.5, 0.5], 4, TINTA),
        onda, bonde, cupula, torres, taca, palacio, agulha, arco,
    ];
    debug_assert!(Arco as usize + 1 == PECAS);
    P[k](m)
}

// --- símbolos dos canais: cheio é normal, vazado e cortado é invertido ---
fn circulo() -> Vec<(f32, f32)> { poligono(24, 0.25, 0.0) }
fn triangulo() -> Vec<(f32, f32)> { poligono(3, 0.3, std::f32::consts::FRAC_PI_6) }
fn quadrado() -> Vec<(f32, f32)> { poligono(4, 0.3, std::f32::consts::FRAC_PI_4) }
fn vazado(m: &mut Malha, p: &[(f32, f32)], dentro: f32) {
    m.moldura(p, dentro, 0.0, 0.04, TINTA);
    m.com(ry(std::f32::consts::FRAC_PI_4), |m| m.caixa([0.0, 0.025, 0.0], [0.34, 0.025, 0.04], 0.0, TINTA));
}
/// Disco que carrega o símbolo no alto de uma peça.
fn selo(m: &mut Malha, fundo: Cor, r: f32) {
    m.torno_duro(&[(0.0, -0.05), (0.42, -0.05), (0.42, 0.0)], 28, CONCRETO);
    m.material(LUZ, |m| m.torno_duro(&[(0.42, 0.0), (r, 0.0)], 28, TINTA));
    m.torno_duro(&[(r, 0.0), (0.0, 0.0)], 28, fundo);
}

// --- a pessoa: macacão e capacete coloridos, faixa clara e um gravador de rolo nas costas ---
fn tronco(m: &mut Malha) {
    m.com(esc([1.0, 1.0, 0.82]), |m| {
        m.torno(&[(0.0, -0.03), (0.13, -0.03), (0.18, 0.03), (0.2, 0.12), (0.185, 0.24), (0.135, 0.33), (0.08, 0.37), (0.0, 0.37)], 20, TINTA);
        // cinto escuro com fecho claro
        m.torno_duro(&[(0.19, 0.06), (0.212, 0.07), (0.212, 0.115), (0.2, 0.125)], 20, ESCURO);
        // gola
        m.torno_duro(&[(0.135, 0.315), (0.15, 0.33), (0.15, 0.355), (0.1, 0.37)], 18, CONCRETO);
    });
    m.caixa([0.0, 0.092, 0.172], [0.035, 0.028, 0.012], 0.006, CONCRETO);
    // painel no peito, com a luz de gravação
    m.caixa([0.0, 0.225, 0.142], [0.082, 0.05, 0.022], 0.014, CONCRETO);
    m.caixa([-0.025, 0.225, 0.163], [0.036, 0.026, 0.005], 0.0, ESCURO);
    m.material(LUZ, |m| m.com(cadeia(&[mov([0.045, 0.225, 0.162]), rx(std::f32::consts::FRAC_PI_2)]), |m| m.torno_duro(&[(0.02, 0.0), (0.02, 0.01), (0.0, 0.01)], 10, TINTA)));
    // gravador: caixa clara, tampa escura e alças
    m.caixa([0.0, 0.2, -0.2], [0.185, 0.145, 0.062], 0.028, CONCRETO);
    m.caixa([0.0, 0.218, -0.262], [0.165, 0.088, 0.006], 0.004, ESCURO);
    m.material(LUZ, |m| m.caixa([0.0, 0.092, -0.262], [0.12, 0.011, 0.006], 0.0, TINTA));
    for s in [-1.0f32, 1.0] { m.caixa([s * 0.195, 0.2, -0.2], [0.014, 0.07, 0.03], 0.008, TINTA); }
}
fn cabeca(m: &mut Malha) {
    m.torno_duro(&[(0.11, 0.0), (0.155, 0.015), (0.155, 0.05), (0.11, 0.07)], 20, TINTA);
    m.esfera([0.0, 0.25, 0.0], [0.245, 0.225, 0.235], 24, TINTA);
    // aba do visor e vidro
    m.com(cadeia(&[mov([0.0, 0.242, 0.085]), esc([1.0, 0.76, 1.0])]), |m| m.anel(0.19, 0.024, 28, 6, CONCRETO));
    m.material(VIDRO, |m| m.esfera([0.0, 0.24, 0.075], [0.198, 0.145, 0.185], 24, ESCURO));
    // crista do capacete
    m.com(cadeia(&[mov([0.0, 0.25, 0.0]), esc([0.045, 0.24, 0.25]), ry(std::f32::consts::FRAC_PI_2)]), |m| m.anel(0.99, 0.03, 32, 6, CONCRETO));
    for s in [-1.0f32, 1.0] {
        // fones com anel de luz
        m.com(cadeia(&[mov([s * 0.222, 0.24, -0.01]), rz(-s * std::f32::consts::FRAC_PI_2)]), |m| {
            m.torno_duro(&[(0.092, 0.0), (0.092, 0.035), (0.07, 0.055)], 18, TINTA);
            m.material(LUZ, |m| m.torno_duro(&[(0.07, 0.055), (0.045, 0.06)], 18, TINTA));
            m.torno_duro(&[(0.045, 0.06), (0.0, 0.06)], 18, ESCURO);
        });
    }
    m.com(mov([0.14, 0.41, -0.07]), |m| {
        m.torno(&[(0.014, 0.0), (0.009, 0.13)], 8, ESCURO);
        m.material(LUZ, |m| m.esfera([0.0, 0.15, 0.0], [0.034; 3], 10, TINTA));
    });
}
fn braco(m: &mut Malha) {
    m.esfera([0.0, 0.0, 0.0], [0.074, 0.07, 0.074], 12, TINTA);
    m.membro(0.17, 0.06, 0.05, TINTA);
    m.torno_duro(&[(0.054, -0.17), (0.062, -0.165), (0.062, -0.14), (0.05, -0.135)], 12, CONCRETO);
    m.esfera([0.0, -0.215, 0.0], [0.06, 0.062, 0.062], 12, ESCURO);
}
fn perna(m: &mut Malha) {
    m.membro(0.14, 0.078, 0.066, TINTA);
    // joelheira e bota de sola grossa
    m.caixa([0.0, -0.085, 0.064], [0.04, 0.034, 0.016], 0.012, CONCRETO);
    m.torno_duro(&[(0.085, -0.255), (0.085, -0.225), (0.07, -0.165), (0.0, -0.165)], 14, CONCRETO);
    m.esfera([0.0, -0.235, 0.05], [0.078, 0.045, 0.092], 12, CONCRETO);
    m.caixa([0.0, -0.265, 0.025], [0.08, 0.016, 0.115], 0.012, ESCURO);
}
/// Rolo de fita, com três furos e miolo aceso.
fn rolo(m: &mut Malha) {
    m.com(rx(-std::f32::consts::FRAC_PI_2), |m| {
        m.torno_duro(&[(0.078, 0.0), (0.078, 0.02), (0.022, 0.02)], 20, TINTA);
        m.material(LUZ, |m| m.torno_duro(&[(0.022, 0.0), (0.022, 0.03), (0.0, 0.03)], 10, TINTA));
        for (x, z) in poligono(3, 0.05, 0.0) {
            m.com(mov([x, 0.021, z]), |m| m.torno_duro(&[(0.016, 0.0), (0.0, 0.001)], 10, ESCURO));
        }
    });
}

// --- objetos das fases ---
fn placa(m: &mut Malha) {
    m.torno_duro(&[(0.47, 0.0), (0.47, 0.035), (0.44, 0.06), (0.4, 0.06)], 36, CONCRETO);
    m.material(LUZ, |m| m.torno_duro(&[(0.4, 0.06), (0.36, 0.055)], 36, TINTA));
    m.torno_duro(&[(0.36, 0.045), (0.0, 0.045)], 36, ESCURO);
}
fn botao(m: &mut Malha) {
    // flor de oito pétalas: bem diferente da placa redonda
    for (x, z) in poligono(8, 0.34, 0.0) {
        m.com(mov([x, 0.0, z]), |m| m.torno(&[(0.13, 0.0), (0.12, 0.04), (0.0, 0.06)], 12, CONCRETO));
    }
    m.torno_duro(&[(0.34, 0.0), (0.34, 0.07)], 28, CONCRETO);
    m.material(LUZ, |m| m.torno_duro(&[(0.34, 0.07), (0.31, 0.07)], 28, TINTA));
    m.torno_duro(&[(0.31, 0.07), (0.0, 0.07)], 28, ESCURO);
}
/// Base larga e de cantos retos da placa que pede dois corpos. As metades entram por cima.
fn dupla(m: &mut Malha) {
    let p: Vec<(f32, f32)> = vec![(0.49, -0.4), (0.49, 0.4), (0.4, 0.49), (-0.4, 0.49), (-0.49, 0.4), (-0.49, -0.4), (-0.4, -0.49), (0.4, -0.49)];
    m.prisma(&p, 0.0, 0.05, CONCRETO);
}
/// Metade da placa dupla, à direita do centro: fundo escuro com borda de luz.
fn meia(m: &mut Malha) {
    let r = |k: f32| -> Vec<(f32, f32)> { (0..=12).map(|i| { let a = (i as f32 / 12.0 - 0.5) * std::f32::consts::PI; (0.045 + a.cos() * 0.385 * k + (1.0 - k) * 0.12, a.sin() * 0.43 * k) }).collect() };
    m.material(LUZ, |m| m.prisma(&r(1.0), 0.05, 0.066, TINTA));
    m.prisma(&r(0.8), 0.06, 0.072, ESCURO);
}
/// Figura de uma pessoa em pé, para dizer "aqui cabem duas". Plano xy, base em y=0.
fn boneco(m: &mut Malha) {
    m.com(rx(std::f32::consts::FRAC_PI_2), |m| {
        // no plano deitado, o alto da figura é -z
        let corpo: Vec<(f32, f32)> = std::iter::once((-0.17, 0.0)).chain((0..=10).map(|i| { let a = std::f32::consts::PI * (1.0 + i as f32 / 10.0); (a.cos() * 0.17, -0.2 + a.sin() * 0.14) })).chain(std::iter::once((0.17, 0.0))).collect();
        m.material(LUZ, |m| m.prisma(&corpo, -0.03, 0.03, TINTA));
        m.com(mov([0.0, 0.0, -0.47]), |m| m.material(LUZ, |m| m.prisma(&poligono(18, 0.115, 0.0), -0.03, 0.03, TINTA)));
    });
}
/// Lâmina de concreto em curva, como as colunas dos palácios de Brasília.
fn lamina(m: &mut Malha) {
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
/// Lado do portão: a lâmina com um fio de luz que sobe pelo meio das duas faces.
fn pilar(m: &mut Malha) {
    lamina(m);
    for s in [-1.0f32, 1.0] {
        let mut f = [[s * 0.075, 0.06, -0.022], [s * 0.075, 2.6, -0.022], [s * 0.075, 2.6, 0.022], [s * 0.075, 0.06, 0.022]];
        if s < 0.0 { f.reverse(); }
        m.material(LUZ, |m| m.face(&f, TINTA));
    }
}
/// Painel de luz de 1 x 1, no plano xy, com a base em y=0.
fn painel(m: &mut Malha) {
    m.face(&[[-0.5, 0.0, 0.0], [0.5, 0.0, 0.0], [0.5, 1.0, 0.0], [-0.5, 1.0, 0.0]], TINTA);
}
/// Casa da ponte de luz: trama acesa em cima, borda clara.
fn laje(m: &mut Malha) {
    m.caixa([0.0, -0.085, 0.0], [0.47, 0.075, 0.47], 0.03, tinta(200));
    m.material(TRAMA, |m| m.face(&[[-0.42, 0.0, -0.42], [-0.42, 0.0, 0.42], [0.42, 0.0, 0.42], [0.42, 0.0, -0.42]], TINTA));
    m.material(LUZ, |m| for s in [-1.0f32, 1.0] { m.caixa([0.0, -0.085, s * 0.468], [0.44, 0.022, 0.006], 0.0, TINTA); });
}
/// Piso do elevador: bandeja clara com trilho de luz em volta.
fn plataforma(m: &mut Malha) {
    m.caixa([0.0, -0.08, 0.0], [0.47, 0.08, 0.47], 0.035, CONCRETO);
    m.material(LUZ, |m| m.com(mov([0.0, 0.002, 0.0]), |m| m.moldura(&[(0.4, -0.4), (0.4, 0.4), (-0.4, 0.4), (-0.4, -0.4)], 0.87, 0.0, 0.006, TINTA)));
    m.caixa([0.0, -0.18, 0.0], [0.28, 0.03, 0.28], 0.0, TINTA);
}
fn coluna(m: &mut Malha) {
    m.torno(&[(0.2, -1.0), (0.18, 0.0)], 20, CONCRETO);
    for k in 0..4 { let y = -0.2 - k as f32 * 0.22; m.material(LUZ, |m| m.torno_duro(&[(0.2, y), (0.205, y + 0.02)], 16, TINTA)); }
}
/// Altura das quatro linhas do laser.
pub const LINHAS: [f32; 4] = [0.3, 0.95, 1.6, 2.25];
fn poste(m: &mut Malha) {
    m.torno(&[(0.3, AGUA - 1.0), (0.13, -1.6), (0.1, 0.0), (0.12, 2.5), (0.2, 2.75)], 18, CONCRETO);
    m.torno_duro(&[(0.2, 2.75), (0.2, 2.8), (0.13, 2.84)], 18, CONCRETO);
    m.material(LUZ, |m| m.torno_duro(&[(0.13, 2.84), (0.0, 2.86)], 18, TINTA));
    for y in LINHAS {
        m.com(mov([0.0, y, 0.0]), |m| {
            m.torno_duro(&[(0.13, -0.085), (0.155, -0.065), (0.155, 0.065), (0.13, 0.085)], 18, ESCURO);
            m.material(LUZ, |m| m.torno_duro(&[(0.16, -0.03), (0.165, 0.0), (0.16, 0.03)], 18, TINTA));
        });
    }
}
/// Fim do laser com receptor: uma antena côncava com íris, virada para quem emite (-z).
fn olho(m: &mut Malha) {
    m.torno(&[(0.3, AGUA - 1.0), (0.13, -1.6), (0.1, 0.0), (0.1, 2.5)], 18, CONCRETO);
    m.caixa([0.0, 1.28, 0.03], [0.2, 1.3, 0.1], 0.05, CONCRETO);
    m.caixa([0.0, 1.28, -0.075], [0.13, 1.2, 0.01], 0.0, ESCURO);
    for y in LINHAS {
        m.com(cadeia(&[mov([0.0, y, -0.08]), rx(-std::f32::consts::FRAC_PI_2)]), |m| m.material(LUZ, |m| m.torno_duro(&[(0.1, 0.0), (0.1, 0.03), (0.05, 0.03)], 18, TINTA)));
    }
    m.com(cadeia(&[mov([0.0, 2.95, 0.0]), rx(-0.5)]), |m| {
        m.anel(0.4, 0.07, 32, 8, CONCRETO);
        m.material(LUZ, |m| m.anel(0.3, 0.035, 32, 6, TINTA));
        m.esfera([0.0, 0.0, 0.05], [0.28, 0.28, 0.06], 20, ESCURO);
        m.material(LUZ, |m| for s in [-1.0f32, 1.0] { m.esfera([0.0, 0.0, s * 0.06 + 0.03], [0.13, 0.13, 0.07], 16, TINTA) });
    });
}
fn portal(m: &mut Malha) {
    m.anel(0.78, 0.085, 48, 12, CONCRETO);
    m.material(LUZ, |m| m.anel(0.685, 0.032, 48, 8, TINTA));
    // garras claras em volta do anel
    for k in 0..3 {
        m.com(rz(k as f32 * std::f32::consts::TAU / 3.0 + std::f32::consts::FRAC_PI_2), |m| m.caixa([0.8, 0.0, 0.0], [0.1, 0.12, 0.115], 0.03, TINTA));
    }
    m.com(mov([0.0, -0.86, 0.0]), |m| {
        m.torno(&[(0.42, 0.0), (0.24, 0.06), (0.14, 0.14)], 24, CONCRETO);
        m.material(LUZ, |m| m.torno_duro(&[(0.47, 0.005), (0.43, 0.02)], 32, TINTA));
    });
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
    const LUME: f32 = 0.065; // altura do friso de luz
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
                m.material(AZULEJO, |m| m.face_ao(&[pt(a, 0.5, baixo), pt(b, 0.5, baixo), pt(b, 0.5, h - q - LUME), pt(a, 0.5, h - q - LUME)], CONCRETO, &[pe, pe, 1.0, 1.0]));
                m.face(&[pt(a, 0.5, h - q), pt(b, 0.5, h - q), pt(b - rb, 0.5 - q, h), pt(a + ra, 0.5 - q, h)], CONCRETO);
                // friso de luz logo abaixo da borda: desenha o contorno de cada piso
                m.material(FRISO, |m| m.face(&[pt(a, 0.5, h - q - LUME), pt(b, 0.5, h - q - LUME), pt(b, 0.5, h - q), pt(a, 0.5, h - q)], CONCRETO));
            }
            m.face(&[[fx - 0.5, FUNDO, fz - 0.5], [fx + 0.5, FUNDO, fz - 0.5], [fx + 0.5, FUNDO, fz + 0.5], [fx - 0.5, FUNDO, fz + 0.5]], SOMBRA);
            // colunas finas até a água
            let canto = (x % 4 == 1 || viz(1, 0) == VAZIO && viz(-1, 0) != VAZIO) && (viz(0, 1) == VAZIO || viz(0, -1) == VAZIO);
            if canto {
                m.com(mov([fx, 0.0, fz]), |m| m.torno(&[(0.34, AGUA - 1.0), (0.2, -3.0), (0.1, -2.2), (0.14, -1.6), (0.3, -1.1), (0.5, FUNDO)], 16, CONCRETO));
                // anel de luz rente à água, que o espelho repete
                m.com(mov([fx, AGUA + 0.16, fz]), |m| m.material(FRISO, |m| m.torno_duro(&[(0.27, -0.03), (0.285, 0.0), (0.27, 0.03)], 16, CONCRETO)));
            }
        }
    }
    m
}

// --- a cidade ao longe: cada prédio é uma peça, montada em cena.rs ---
fn base(m: &mut Malha, x: f32, z: f32) {
    m.caixa([0.0, 0.0, 0.0], [x, 0.5, z], 0.1, SOMBRA);
    m.material(FRISO, |m| m.caixa([0.0, 0.32, 0.0], [x + 0.03, 0.04, z + 0.03], 0.0, CONCRETO));
}
fn cupula(m: &mut Malha) {
    base(m, 7.0, 7.0);
    let pf: Vec<_> = (0..=8).map(|k| { let a = k as f32 / 8.0 * std::f32::consts::FRAC_PI_2; (a.cos() * 5.0, a.sin() * 3.0) }).collect();
    m.com(mov([0., 0.5, 0.]), |m| {
        m.torno(&pf, 32, CONCRETO);
        m.material(JANELA, |m| m.torno_duro(&[(5.1, 0.0), (5.1, 0.6)], 32, CONCRETO));
        m.torno_duro(&[(5.35, 0.6), (5.35, 0.75), (4.7, 0.8)], 32, CONCRETO);
    });
}
fn torres(m: &mut Malha) {
    base(m, 5.0, 4.0);
    for (lx, h) in [(-1.25, 7.5), (1.25, 6.0)] {
        m.caixa([lx, 0.5 + h, 0.0], [0.8, h, 2.0], 0.05, CONCRETO);
        m.material(JANELA, |m| m.caixa([lx, 0.5 + h, 0.0], [0.62, h - 0.4, 2.03], 0.0, CONCRETO));
        m.material(FRISO, |m| m.caixa([lx, 0.5 + 2.0 * h, 0.0], [0.83, 0.05, 2.03], 0.0, CONCRETO));
    }
    m.caixa([0.0, 7.5, 0.0], [0.5, 0.4, 1.2], 0.0, SOMBRA);
}
fn taca(m: &mut Malha) {
    base(m, 7.0, 7.0);
    m.com(mov([0., 0.5, 0.]), |m| {
        m.torno(&[(1.2, 0.0), (1.6, 0.5), (4.2, 2.4), (5.2, 3.0), (5.0, 3.0), (0.0, 2.7)], 32, CONCRETO);
        m.material(FRISO, |m| m.torno_duro(&[(5.21, 2.96), (5.25, 3.04)], 32, CONCRETO));
    });
}
fn palacio(m: &mut Malha) {
    base(m, 9.0, 5.0);
    m.material(JANELA, |m| m.caixa([0.0, 2.1, 0.0], [6.6, 1.6, 2.6], 0.0, CONCRETO));
    m.caixa([0.0, 4.0, 0.0], [8.2, 0.22, 4.2], 0.05, CONCRETO);
    for lz in [-3.9, 3.9] { for k in 0..7 {
        m.com(cadeia(&[mov([k as f32 * 2.5 - 7.5, 0.95, lz]), ry(std::f32::consts::FRAC_PI_2), esc([1.0, 1.05, 2.2])]), lamina);
    } }
}
/// Torre fina com mirantes em disco.
fn agulha(m: &mut Malha) {
    base(m, 3.5, 3.5);
    m.torno(&[(2.0, 0.5), (0.9, 2.5), (0.5, 7.0), (0.32, 15.0), (0.08, 21.0), (0.0, 21.0)], 16, CONCRETO);
    for (y, r) in [(8.0, 2.4), (11.0, 1.6)] {
        m.torno(&[(0.4, y - 0.5), (r * 0.8, y), (r, y + 0.15)], 24, CONCRETO);
        m.material(JANELA, |m| m.torno_duro(&[(r * 0.97, y + 0.15), (r * 0.97, y + 0.6)], 24, CONCRETO));
        m.torno_duro(&[(r, y + 0.6), (r, y + 0.72), (0.3, y + 1.0)], 24, CONCRETO);
        m.material(FRISO, |m| m.torno_duro(&[(r + 0.02, y + 0.63), (r + 0.02, y + 0.71)], 24, CONCRETO));
    }
}
/// Ponte de arcos sobre a água, com o tabuleiro pendurado.
fn arco(m: &mut Malha) {
    for (c, h, z) in [(-9.0f32, 5.5, -1.3), (0.0, 6.5, 1.3), (9.0, 5.5, -1.3)] {
        let p: Vec<_> = (0..=14).map(|k| { let t = k as f32 / 7.0 - 1.0; (c + t * 5.2, -0.6 + h * (1.0 - t * t), 0.26) }).collect();
        m.com(mov([0.0, 0.0, z]), |m| m.tubo(&p, 8, CONCRETO));
    }
    m.caixa([0.0, 1.7, 0.0], [15.0, 0.16, 1.0], 0.0, CONCRETO);
    m.material(FRISO, |m| m.caixa([0.0, 1.8, 0.0], [15.0, 0.04, 1.04], 0.0, CONCRETO));
}
/// Bonde voador: cápsula clara com faixa de vidro e luz por baixo. Anda no sentido +z.
fn bonde(m: &mut Malha) {
    m.com(cadeia(&[esc([1.0, 0.72, 1.0]), rx(std::f32::consts::FRAC_PI_2)]), |m| m.torno(&[(0.0, -1.25), (0.3, -1.18), (0.44, -0.85), (0.46, 0.5), (0.34, 1.05), (0.0, 1.3)], 16, CONCRETO));
    m.material(JANELA, |m| for s in [-1.0f32, 1.0] { m.caixa([s * 0.415, 0.1, -0.15], [0.045, 0.09, 0.72], 0.0, CONCRETO); });
    m.caixa([0.0, -0.33, -0.1], [0.3, 0.05, 0.8], 0.02, ESCURO);
    m.material(FRISO, |m| { m.caixa([0.0, -0.39, -0.1], [0.22, 0.015, 0.7], 0.0, CONCRETO); m.esfera([0.0, 0.0, -1.24], [0.16, 0.1, 0.05], 8, CONCRETO); });
}
