//! Contas de 3D: vetores e matrizes 4x4 em colunas.
pub type V = [f32; 3];
pub type M = [f32; 16];

pub fn soma(a: V, b: V) -> V { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
pub fn sub(a: V, b: V) -> V { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
pub fn vez(a: V, k: f32) -> V { [a[0] * k, a[1] * k, a[2] * k] }
pub fn dot(a: V, b: V) -> f32 { a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
pub fn cruz(a: V, b: V) -> V {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
pub fn uni(a: V) -> V { vez(a, 1.0 / dot(a, a).sqrt().max(1e-9)) }
pub fn mistura(a: V, b: V, t: f32) -> V { soma(a, vez(sub(b, a), t)) }
pub fn lerp(a: f32, b: f32, t: f32) -> f32 { a + (b - a) * t }
/// Caminho mais curto entre dois ângulos.
pub fn lerp_ang(a: f32, b: f32, t: f32) -> f32 {
    let tau = std::f32::consts::TAU;
    let d = (b - a + std::f32::consts::PI).rem_euclid(tau) - std::f32::consts::PI;
    a + d * t
}
pub fn suave(t: f32) -> f32 { let t = t.clamp(0.0, 1.0); t * t * (3.0 - 2.0 * t) }

pub const ID: M = [1., 0., 0., 0., 0., 1., 0., 0., 0., 0., 1., 0., 0., 0., 0., 1.];
pub fn mul(a: &M, b: &M) -> M {
    let mut o = [0.0; 16];
    for c in 0..4 {
        for r in 0..4 {
            o[c * 4 + r] = (0..4).map(|k| a[k * 4 + r] * b[c * 4 + k]).sum();
        }
    }
    o
}
pub fn mov(p: V) -> M { let mut m = ID; m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; m }
pub fn esc(s: V) -> M { let mut m = ID; m[0] = s[0]; m[5] = s[1]; m[10] = s[2]; m }
pub fn rx(a: f32) -> M { let (s, c) = a.sin_cos(); let mut m = ID; m[5] = c; m[6] = s; m[9] = -s; m[10] = c; m }
pub fn ry(a: f32) -> M { let (s, c) = a.sin_cos(); let mut m = ID; m[0] = c; m[2] = -s; m[8] = s; m[10] = c; m }
pub fn rz(a: f32) -> M { let (s, c) = a.sin_cos(); let mut m = ID; m[0] = c; m[1] = s; m[4] = -s; m[5] = c; m }
pub fn cadeia(l: &[M]) -> M { l.iter().fold(ID, |a, b| mul(&a, b)) }
pub fn ponto(m: &M, p: V) -> V {
    [
        m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
        m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
        m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
    ]
}
pub fn direcao(m: &M, p: V) -> V { sub(ponto(m, p), [m[12], m[13], m[14]]) }
pub fn persp(fy: f32, aspecto: f32, n: f32, f: f32) -> M {
    let t = 1.0 / (fy / 2.0).tan();
    [t / aspecto, 0., 0., 0., 0., t, 0., 0., 0., 0., (f + n) / (n - f), -1., 0., 0., 2. * f * n / (n - f), 0.]
}
pub fn orto(w: f32, h: f32, n: f32, f: f32) -> M {
    [1. / w, 0., 0., 0., 0., 1. / h, 0., 0., 0., 0., -2. / (f - n), 0., 0., 0., -(f + n) / (f - n), 1.]
}
pub fn olha(olho: V, alvo: V) -> M {
    let z = uni(sub(olho, alvo));
    let x = uni(cruz([0., 1., 0.], z));
    let y = cruz(z, x);
    [x[0], y[0], z[0], 0., x[1], y[1], z[1], 0., x[2], y[2], z[2], 0., -dot(x, olho), -dot(y, olho), -dot(z, olho), 1.]
}
