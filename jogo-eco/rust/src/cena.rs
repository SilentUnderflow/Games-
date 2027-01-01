//! Monta cada quadro: câmera e lista de peças para a placa de vídeo.
use crate::contas::*;
use crate::fases::*;
use crate::modelos::{Peca, LINHAS};
use crate::mundo::*;

/// Uma peça: matriz 3x4 em linhas, cor com transparência e quatro parâmetros (jeito, brilho, fase, 0).
/// No holograma, o segundo parâmetro é a altura dos pés.
pub type Inst = [f32; 20];
/// Passadas: 0 sólido, 1 holograma, 2 luz, 3 sólido que não faz sombra (cidade, veículos, fios de luz), 4 sinal (só na vista principal).
pub struct Item { pub passada: u8, pub peca: Peca, pub i: Inst }

pub const SOLIDO: f32 = 0.0;
pub const HOLO: f32 = 1.0;
pub const CAMPO: f32 = 2.0;
pub const BRILHO: f32 = 3.0;
pub const LASER: f32 = 4.0;
pub const REDEMOINHO: f32 = 5.0;
pub const CAMPO_INVERTIDO: f32 = 6.0;
pub const FACHO: f32 = 7.0;
pub const CONTORNO: f32 = 8.0;
pub const CONTORNO_INVERTIDO: f32 = 9.0;
pub const VIVO: f32 = 10.0;

pub type Rgb = [f32; 3];
const fn c(h: u32) -> Rgb { [(h >> 16 & 255) as f32 / 255.0, (h >> 8 & 255) as f32 / 255.0, (h & 255) as f32 / 255.0] }
pub const PESSOA: Rgb = c(0xff5a1f);
pub const ECOS: [Rgb; 4] = [c(0x1f5bff), c(0xe3147f), c(0x009e6f), c(0x8a45e6)];
pub const CANAIS: [Rgb; 3] = [c(0xffb300), c(0x00b4cc), c(0x8ccc00)];
const VERMELHO: Rgb = c(0xff1f3d);
const NOITE_ESCURA: Rgb = c(0x16233b);

#[derive(Default)]
pub struct Lista(pub Vec<Item>);
impl Lista {
    pub fn poe(&mut self, passada: u8, peca: Peca, m: &M, cor: Rgb, a: f32, par: [f32; 3]) {
        self.0.push(Item { passada, peca, i: [
            m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14],
            cor[0], cor[1], cor[2], a, par[0], par[1], par[2], 0.0,
        ] });
    }
    fn solido(&mut self, p: Peca, m: &M, cor: Rgb, brilho: f32) { self.poe(0, p, m, cor, 1.0, [SOLIDO, brilho, 0.0]); }

    fn luz(&mut self, p: Peca, m: &M, cor: Rgb, brilho: f32) { self.poe(3, p, m, cor, 1.0, [SOLIDO, brilho, 0.0]); }
    fn sinal(&mut self, p: Peca, m: &M, cor: Rgb, brilho: f32) { self.poe(4, p, m, cor, 1.0, [SOLIDO, brilho, 0.0]); }

    /// Selo no alto de uma peça, virado para a câmera. Invertido é o negativo: disco claro e figura vazada, cortada.
    fn selo(&mut self, p: V, c: usize, inv: bool, on: bool, giro: f32) {
        let m = cadeia(&[mov(p), ry(giro), rx(0.75)]);
        let b = if on { 1.0 } else { 0.0 };
        self.sinal(if inv { Peca::SeloClaro } else { Peca::Selo }, &m, CANAIS[c], b);
        self.sinal(simbolo(c, inv), &m, if inv { NOITE_ESCURA } else { CANAIS[c] }, if inv { 0.0 } else { 0.25 + 0.75 * b });
    }

    /// Pessoa ou eco, montado com as peças articuladas.
    pub fn corpo(&mut self, q: &Quadro, cor: Rgb, holo: bool, tempo: f32, gira: f32) {
        let anda = (q.vel / 4.2).min(1.0) * (1.0 - q.ar);
        let (s, k) = q.passo.sin_cos();
        let bal = anda * 0.03 * (q.passo * 2.0).sin().abs() + (1.0 - anda) * 0.008 * (tempo * 2.4).sin();
        let raiz = cadeia(&[mov(soma(q.p, [0.0, 0.28 + bal, 0.0])), ry(q.yaw), rx(anda * 0.13 - q.ar * 0.05)]);
        let (pas, jeito, pe) = if holo { (1, HOLO, q.p[1]) } else { (0, VIVO, 0.0) };
        let mut poe = |p: Peca, m: M, c: Rgb| self.poe(pas, p, &mul(&raiz, &m), c, 1.0, [jeito, pe, tempo]);
        poe(Peca::Tronco, ID, cor);
        poe(Peca::Cabeca, cadeia(&[mov([0.0, 0.36, 0.0]), rx(-anda * 0.08)]), cor);
        for (l, f) in [(-1.0f32, s), (1.0, -s)] {
            let b = f * 0.85 * anda - q.ar * 2.3;
            poe(Peca::Braco, cadeia(&[mov([l * 0.215, 0.285, 0.0]), rz(l * (0.16 + 0.5 * q.ar)), rx(b)]), cor);
            let p = -f * 0.8 * anda + q.ar * 0.45 * l;
            poe(Peca::Perna, cadeia(&[mov([l * 0.095, 0.02, (k * 0.0) + q.ar * 0.03]), rx(p)]), cor);
        }
        for l in [-1.0, 1.0] {
            poe(Peca::Rolo, cadeia(&[mov([l * 0.083, 0.222, -0.268]), rz(gira * 3.0)]), cor);
        }
        // o projetor no chão mostra de longe onde cada eco está
        if holo { self.poe(2, Peca::Disco, &mul(&mov(soma(q.p, [0.0, 0.025, 0.0])), &esc([0.62; 3])), cor, 0.8 * (1.0 - q.ar), [BRILHO, 2.0, 0.0]); }
    }

    pub fn objetos(&mut self, f: &Fase, e: &Estado, corpos: &[V], tempo: f32, giro_camera: f32) {
        let deitado = ry(std::f32::consts::FRAC_PI_2);
        for (k, o) in f.objs.iter().enumerate() {
            match *o {
                Obj::Placa(x, z, c) | Obj::Botao(x, z, c, _) => {
                    let p = [x, f.altura_em(x, z), z];
                    let b = matches!(o, Obj::Botao(..));
                    let on = e.canal[c];
                    let resta = if let Obj::Botao(_, _, _, s) = *o { e.timer[c] as f32 / (s * 60.0) } else { 1.0 };
                    self.sinal(if b { Peca::Botao } else { Peca::Placa }, &mov(p), CANAIS[c], if on { 1.0 } else { 0.15 });
                    let s = if b && on { 0.4 + 0.7 * resta } else { 1.1 };
                    self.sinal(simbolo(c, false), &mul(&mov(soma(p, [0.0, if on { 0.03 } else { 0.05 }, 0.0])), &esc([s, 1.0, s])), CANAIS[c], if on { 1.0 } else { 0.3 });
                    if on { self.halo(p, 0.95, CANAIS[c], 0.6); }
                }
                Obj::PlacaDupla(x, z, c) => {
                    let p = [x, f.altura_em(x, z), z];
                    let em_cima = |q: &V| (q[0] - x).abs() < 0.5 && (q[2] - z).abs() < 0.5 && (q[1] - p[1]).abs() < 0.12;
                    let n = corpos.iter().chain([&e.p]).filter(|q| em_cima(q)).count();
                    let on = e.canal[c];
                    self.sinal(Peca::Dupla, &mov(p), CANAIS[c], 0.0);
                    for (i, s) in [(0, -1.0f32), (1, 1.0)] {
                        // cada corpo acende uma metade e a figura de cima
                        let b = if on || n > i { 1.0 } else { 0.1 };
                        let gira = ry(if i == 0 { std::f32::consts::PI } else { 0.0 });
                        self.sinal(Peca::Meia, &cadeia(&[mov(p), ry(giro_camera), gira]), CANAIS[c], b);
                        let m = cadeia(&[mov(soma(p, [0.0, 1.3 + 0.03 * (tempo * 2.0).sin(), 0.0])), ry(giro_camera), rx(-0.45), mov([s * 0.23, 0.0, 0.0]), esc([1.05; 3])]);
                        self.sinal(Peca::Boneco, &m, if b > 0.5 { CANAIS[c] } else { [0.96, 0.95, 0.92] }, if b > 0.5 { 1.0 } else { 0.25 });
                    }
                    self.sinal(simbolo(c, false), &cadeia(&[mov(soma(p, [0.0, 0.05, 0.0])), esc([0.85, 1.0, 0.85])]), CANAIS[c], if on { 1.0 } else { 0.3 });
                    if on { self.halo(p, 1.05, CANAIS[c], 0.6); }
                }
                Obj::PortaoX(x, z, l, c) | Obj::PortaoZ(x, z, l, c) => {
                    let (inv, c, on) = (c >= NAO, c % NAO, e.vale(c));
                    let y = f.altura_em(x, z);
                    let raiz = mul(&mov([x, y, z]), &if matches!(o, Obj::PortaoX(..)) { deitado } else { ID });
                    for s in [-1.0, 1.0] {
                        // a lâmina curva abre para fora do vão
                        let p = mul(&raiz, &mov([s * (l / 2.0 + 0.1), 0.0, 0.0]));
                        self.solido(Peca::Pilar, &mul(&p, &deitado), CANAIS[c], if on { 1.0 } else { 0.2 });
                        self.selo(ponto(&p, [0.0, 3.1, 0.0]), c, inv, on, giro_camera);
                    }
                    let fe = 1.0 - e.anda[k];
                    if fe > 0.01 {
                        self.poe(2, Peca::Painel, &mul(&raiz, &esc([l, 2.3 * fe, 1.0])), CANAIS[c], 0.62, [if inv { CAMPO_INVERTIDO } else { CAMPO }, l, tempo]);
                        for h in [0.0, 1.0] {
                            let m = cadeia(&[raiz, mov([-l / 2.0, 0.03 + h * 2.27 * fe, 0.0]), deitado, esc([0.03, 0.03, l])]);
                            self.luz(Peca::Feixe, &m, CANAIS[c], 1.0);
                        }
                    }
                }
                Obj::Ponte(x0, z0, x1, z1, y, c) => {
                    let (inv, c, on) = (c >= NAO, c % NAO, e.vale(c));
                    for x in x0..=x1 { for z in z0..=z1 {
                        if on { self.solido(Peca::Laje, &mov([x as f32, y, z as f32]), CANAIS[c], 1.0); }
                        else {
                            // só o contorno mostra por onde a ponte vai passar
                            let m = mul(&mov([x as f32, y - 0.04, z as f32]), &esc([0.45; 3]));
                            self.poe(2, Peca::Disco, &m, CANAIS[c], 0.9, [if inv { CONTORNO_INVERTIDO } else { CONTORNO }, 0.0, tempo]);
                        }
                    } }
                    for x in [x0 as f32 - 0.72, x1 as f32 + 0.72] {
                        self.sinal(simbolo(c, inv), &mul(&mov([x, y, (z0 + z1) as f32 / 2.0]), &esc([0.85, 0.6, 0.85])), CANAIS[c], if on { 1.0 } else { 0.3 });
                    }
                }
                Obj::Elevador(x, z, a, b, c) => {
                    let (inv, c, on) = (c >= NAO, c % NAO, e.vale(c));
                    let y = lerp(a, b, e.anda[k]) + 0.01;
                    self.solido(Peca::Plataforma, &mov([x, y, z]), CANAIS[c], if on { 1.0 } else { 0.2 });
                    self.sinal(simbolo(c, inv), &mov([x, y - 0.015, z]), CANAIS[c], if on { 1.0 } else { 0.3 });
                    self.solido(Peca::Coluna, &mul(&mov([x, y - 0.1, z]), &esc([1.0, y - a + 0.9, 1.0])), CANAIS[c], if on { 1.0 } else { 0.2 });
                }
                Obj::Laser(x, z, l, y) | Obj::Receptor(x, z, l, y, _) => {
                    let al = Estado::alcance(f, k, corpos);
                    self.solido(Peca::Poste, &mov([x, y, z]), VERMELHO, 1.0);
                    if let Obj::Receptor(.., c) = *o {
                        // o olho acende na cor do canal quando a luz chega inteira
                        let on = al >= l;
                        self.solido(Peca::Olho, &mov([x, y, z + l]), CANAIS[c], if on { 1.0 } else { 0.0 });
                        // baixo, para não tapar quem espera atrás do poste
                        self.selo([x, y - 1.1, z + l], c, false, on, giro_camera);
                        if on { self.poe(2, Peca::Disco, &cadeia(&[mov([x, y + 2.95, z + l]), ry(giro_camera), rx(0.75), mov([0.0, 0.3, 0.0]), esc([0.95; 3])]), CANAIS[c], 0.75, [BRILHO, 0.0, 0.0]); }
                    } else { self.solido(Peca::Poste, &mov([x, y, z + l]), VERMELHO, 1.0); }
                    for h in LINHAS {
                        let m = |r: f32| mul(&mov([x, y + h, z]), &esc([r, r, al]));
                        self.luz(Peca::Feixe, &m(0.022), c_mais(VERMELHO, 0.2), 1.0);
                        self.poe(2, Peca::Feixe, &m(0.07), VERMELHO, 0.3, [LASER, 0.0, tempo]);
                    }
                    let painel = cadeia(&[mov([x, y, z + al / 2.0]), deitado, esc([al, 2.55, 1.0])]);
                    self.poe(2, Peca::Painel, &painel, VERMELHO, 0.2, [LASER, 0.0, tempo]);
                }
            }
        }
        let (x, z) = f.saida;
        let y = f.altura_em(x, z);
        let m = cadeia(&[mov([x, y + 0.86, z]), ry(giro_camera + 0.1 + 0.25 * (tempo * 0.6).sin())]);
        self.solido(Peca::Portal, &m, PESSOA, 1.0);
        self.poe(2, Peca::Painel, &cadeia(&[m, mov([0.0, -0.69, 0.0]), esc([1.38; 3])]), PESSOA, 0.95, [REDEMOINHO, 0.0, tempo]);
        self.halo([x, y, z], 1.0, PESSOA, 0.5);
        // facho para o alto: a saída aparece de qualquer canto
        self.poe(2, Peca::Feixe, &cadeia(&[mov([x, y + 1.6, z]), rx(-std::f32::consts::FRAC_PI_2), esc([0.3, 0.3, 4.5])]), PESSOA, 0.34, [FACHO, 0.0, tempo]);
        self.cidade(f, tempo);
    }

    fn halo(&mut self, p: V, r: f32, cor: Rgb, a: f32) {
        self.poe(2, Peca::Disco, &mul(&mov(soma(p, [0.0, 0.085, 0.0])), &esc([r; 3])), cor, a, [BRILHO, 0.0, 0.0]);
    }

    /// Prédios parados, bondes que cruzam o fundo e dois barcos que rondam a fase.
    fn cidade(&mut self, f: &Fase, tempo: f32) {
        let (w, d) = f.tamanho();
        let (w, d) = (w as f32, d as f32);
        let c = [w / 2.0, AGUA, d / 2.0];
        for (peca, x, z, giro, s) in PREDIOS {
            self.poe(3, peca, &cadeia(&[mov(soma(c, [x, 0.0, z])), ry(giro), esc([s; 3])]), [1.0; 3], 1.0, [SOLIDO, 0.0, 0.0]);
        }
        for k in 0..8 {
            let i = k as f32;
            let lado = if k % 2 == 0 { 1.0 } else { -1.0 };
            let u = ((i * 0.37 + tempo * (0.016 + 0.003 * (i * 1.7).sin())).fract() * 2.0 - 1.0) * 62.0 * lado;
            let p = soma(c, [u, 5.5 + (i * 2.3).sin() * 2.0 + 0.2 * (tempo + i).sin(), -20.0 - (k % 4) as f32 * 4.5]);
            self.poe(3, Peca::Bonde, &cadeia(&[mov(p), ry(lado * std::f32::consts::FRAC_PI_2), esc([1.15; 3])]), [1.0; 3], 1.0, [SOLIDO, 0.0, 0.0]);
        }
        for k in 0..2 {
            let a = tempo * 0.045 + k as f32 * std::f32::consts::PI;
            let (s, co) = a.sin_cos();
            let (rx_, rz_) = (w / 2.0 + 5.5, d / 2.0 + 5.0);
            let giro = (-s * rx_).atan2(co * rz_);
            let p = soma(c, [co * rx_, 0.55 + 0.05 * (tempo * 1.3 + k as f32).sin(), s * rz_]);
            self.poe(3, Peca::Bonde, &cadeia(&[mov(p), ry(giro), esc([0.85; 3])]), [1.0; 3], 1.0, [SOLIDO, 0.0, 0.0]);
            // rastro claro na água
            self.poe(2, Peca::Disco, &cadeia(&[mov([p[0], AGUA + 0.03, p[2]]), ry(giro), mov([0.0, 0.0, -1.6]), esc([0.6, 1.0, 2.6])]), [1.0; 3], 0.4, [BRILHO, 0.0, 0.0]);
        }
    }
}
/// Peça, lugar em relação ao meio da fase, giro e tamanho.
const PREDIOS: [(Peca, f32, f32, f32, f32); 17] = [
    (Peca::Cupula, -15., -24., 0.0, 1.0), (Peca::Torres, 3., -31., 0.0, 1.0), (Peca::Taca, 19., -25., 0.0, 1.0),
    (Peca::Palacio, 36., -34., 0.0, 1.3), (Peca::Palacio, -36., -32., 0.0, 1.1), (Peca::Cupula, 46., -6., 0.0, 1.2),
    (Peca::Torres, 48., 22., 0.6, 1.1), (Peca::Taca, -44., -2., 0.0, 1.2), (Peca::Torres, -46., 24., 0.3, 0.9),
    (Peca::Palacio, -16., 46., 0.0, 1.0), (Peca::Cupula, 20., 48., 0.0, 1.3),
    (Peca::Agulha, -25., -42., 0.0, 1.15), (Peca::Agulha, 27., -50., 0.0, 1.3), (Peca::Agulha, 58., -24., 0.0, 1.0),
    (Peca::Arco, -2., -52., 0.12, 1.5), (Peca::Torres, -58., -46., 0.4, 1.4), (Peca::Torres, 14., -60., -0.3, 1.5),
];
fn simbolo(c: usize, inv: bool) -> Peca {
    if inv { [Peca::CirculoVazado, Peca::TrianguloVazado, Peca::QuadradoVazado][c] } else { [Peca::Circulo, Peca::Triangulo, Peca::Quadrado][c] }
}
fn c_mais(c: Rgb, k: f32) -> Rgb { [c[0] + (1.0 - c[0]) * k, c[1] + (1.0 - c[1]) * k, c[2] + (1.0 - c[2]) * k] }

#[derive(Clone, Copy)]
pub struct Camera { pub yaw: f32, pub tomba: f32, pub dist: f32, pub c: V }
pub const FOV: f32 = 0.56;
impl Camera {
    pub fn eixos(&self) -> (V, V, V) {
        let (sy, cy) = self.yaw.sin_cos();
        let (sp, cp) = self.tomba.sin_cos();
        let tras = [sy * cp, sp, cy * cp];
        let dir = [cy, 0.0, -sy];
        (dir, cruz(tras, dir), tras)
    }
    pub fn olho(&self) -> V { soma(self.c, vez(self.eixos().2, self.dist)) }
    /// Distância em que a fase inteira cabe na tela.
    pub fn enquadra(&mut self, f: &Fase, aspecto: f32, folga_x: f32, folga_y: f32) {
        let (d, u, t) = self.eixos();
        let ty = (FOV / 2.0).tan() * folga_y;
        let tx = (FOV / 2.0).tan() * aspecto * folga_x;
        let (w, h) = f.tamanho();
        self.dist = 0.0;
        for z in 0..h { for x in 0..w {
            let a = f.altura(x, z);
            if a == VAZIO { continue; }
            for (px, pz) in [(-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5)] { for y in [-0.8, a + 1.4] {
                let p = sub([x as f32 + px, y, z as f32 + pz], self.c);
                self.dist = self.dist.max(dot(p, d).abs() / tx + dot(p, t)).max(dot(p, u).abs() / ty + dot(p, t));
            } }
        } }
    }
    /// Vista e raio do ponteiro até a altura y.
    pub fn vista(&self, aspecto: f32) -> M { mul(&persp(FOV, aspecto, 0.5, 260.0), &olha(self.olho(), self.c)) }
    pub fn aponta(&self, nx: f32, ny: f32, aspecto: f32, y: f32) -> Option<V> {
        let (d, u, t) = self.eixos();
        let k = (FOV / 2.0).tan();
        let r = soma(vez(d, nx * k * aspecto), sub(vez(u, ny * k), t));
        let o = self.olho();
        if r[1] > -0.02 { return None; }
        Some(soma(o, vez(r, (y - o[1]) / r[1])))
    }
}
