//! Monta cada quadro: câmera e lista de peças para a placa de vídeo.
use crate::contas::*;
use crate::fases::*;
use crate::modelos::Peca;
use crate::mundo::*;

/// Uma peça: matriz 3x4 em linhas, cor com transparência e quatro parâmetros (jeito, brilho, fase, 0).
pub type Inst = [f32; 20];
/// Passadas: 0 sólido, 1 holograma, 2 luz.
pub struct Item { pub passada: u8, pub peca: Peca, pub i: Inst }

pub const SOLIDO: f32 = 0.0;
pub const HOLO: f32 = 1.0;
pub const CAMPO: f32 = 2.0;
pub const BRILHO: f32 = 3.0;
pub const LASER: f32 = 4.0;
pub const REDEMOINHO: f32 = 5.0;

pub type Rgb = [f32; 3];
const fn c(h: u32) -> Rgb { [(h >> 16 & 255) as f32 / 255.0, (h >> 8 & 255) as f32 / 255.0, (h & 255) as f32 / 255.0] }
pub const PESSOA: Rgb = c(0xff5a1f);
pub const ECOS: [Rgb; 4] = [c(0x1f5bff), c(0xe3147f), c(0x009e6f), c(0x8a45e6)];
pub const CANAIS: [Rgb; 3] = [c(0xffb300), c(0x00b4cc), c(0x8ccc00)];
const VERMELHO: Rgb = c(0xff1f3d);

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

    /// Pessoa ou eco, montado com as peças articuladas.
    pub fn corpo(&mut self, q: &Quadro, cor: Rgb, holo: bool, tempo: f32, gira: f32) {
        let anda = (q.vel / 4.2).min(1.0) * (1.0 - q.ar);
        let (s, k) = q.passo.sin_cos();
        let bal = anda * 0.03 * (q.passo * 2.0).sin().abs() + (1.0 - anda) * 0.008 * (tempo * 2.4).sin();
        let raiz = cadeia(&[mov(soma(q.p, [0.0, 0.28 + bal, 0.0])), ry(q.yaw), rx(anda * 0.13 - q.ar * 0.05)]);
        let (pas, jeito) = if holo { (1, HOLO) } else { (0, SOLIDO) };
        let mut poe = |p: Peca, m: M, c: Rgb| self.poe(pas, p, &mul(&raiz, &m), c, 1.0, [jeito, 0.0, tempo]);
        poe(Peca::Tronco, ID, cor);
        poe(Peca::Cabeca, cadeia(&[mov([0.0, 0.36, 0.0]), rx(-anda * 0.08)]), cor);
        for (l, f) in [(-1.0f32, s), (1.0, -s)] {
            let b = f * 0.85 * anda - q.ar * 2.3;
            poe(Peca::Braco, cadeia(&[mov([l * 0.215, 0.285, 0.0]), rz(l * (0.16 + 0.5 * q.ar)), rx(b)]), cor);
            let p = -f * 0.8 * anda + q.ar * 0.45 * l;
            poe(Peca::Perna, cadeia(&[mov([l * 0.095, 0.02, (k * 0.0) + q.ar * 0.03]), rx(p)]), cor);
        }
        for l in [-1.0, 1.0] {
            poe(Peca::Rolo, cadeia(&[mov([l * 0.08, 0.215, -0.262]), rz(gira * 3.0)]), cor);
        }
    }

    pub fn objetos(&mut self, f: &Fase, e: &Estado, corpos: &[V], tempo: f32, giro_camera: f32) {
        let simbolo = |c: usize| [Peca::Circulo, Peca::Triangulo, Peca::Quadrado][c];
        for (k, o) in f.objs.iter().enumerate() {
            match *o {
                Obj::Placa(x, z, c) | Obj::Botao(x, z, c, _) => {
                    let y = f.altura_em(x, z);
                    let b = matches!(o, Obj::Botao(..));
                    let on = e.canal[c];
                    let resta = if let Obj::Botao(_, _, _, s) = *o { e.timer[c] as f32 / (s * 60.0) } else { 1.0 };
                    self.solido(if b { Peca::Botao } else { Peca::Placa }, &mov([x, y, z]), CANAIS[c], 0.0);
                    let s = if b && on { 0.5 + 0.5 * resta } else { 1.0 };
                    self.solido(simbolo(c), &mul(&mov([x, y + if on { 0.035 } else { 0.06 }, z]), &esc([s, 1.0, s])), CANAIS[c], if on { 0.9 } else { 0.25 });
                    if on { self.poe(2, Peca::Disco, &mul(&mov([x, y + 0.12, z]), &esc([0.95; 3])), CANAIS[c], 0.55, [BRILHO, 0.0, 0.0]); }
                }
                Obj::PortaoX(x, z, l, c) | Obj::PortaoZ(x, z, l, c) => {
                    let y = f.altura_em(x, z);
                    let giro = if matches!(o, Obj::PortaoX(..)) { ry(std::f32::consts::FRAC_PI_2) } else { ID };
                    let raiz = mul(&mov([x, y, z]), &giro);
                    for s in [-1.0, 1.0] {
                        // a lâmina curva abre para fora do vão
                        let p = mul(&raiz, &mov([s * (l / 2.0 + 0.1), 0.0, 0.0]));
                        self.solido(Peca::Pilar, &mul(&p, &ry(std::f32::consts::FRAC_PI_2)), CANAIS[c], 0.0);
                        for d in [-1.0f32, 1.0] {
                            // símbolo do canal nos dois lados do pilar
                            let m = cadeia(&[p, mov([0.0, 2.2, d * 0.07]), rx(d * std::f32::consts::FRAC_PI_2), esc([0.75; 3])]);
                            self.solido(simbolo(c), &m, CANAIS[c], if e.canal[c] { 0.9 } else { 0.3 });
                        }
                    }
                    let fe = 1.0 - e.anda[k];
                    if fe > 0.01 {
                        self.poe(2, Peca::Painel, &mul(&raiz, &esc([l, 2.3 * fe, 1.0])), CANAIS[c], 0.62, [CAMPO, l, tempo]);
                        for h in [0.0, 1.0] {
                            let m = cadeia(&[raiz, mov([-l / 2.0, 0.03 + h * 2.27 * fe, 0.0]), ry(std::f32::consts::FRAC_PI_2), esc([0.03, 0.03, l])]);
                            self.solido(Peca::Feixe, &m, CANAIS[c], 0.9);
                        }
                    }
                }
                Obj::Ponte(x0, z0, x1, z1, y, c) => {
                    let on = e.canal[c];
                    for x in x0..=x1 { for z in z0..=z1 {
                        let m = mov([x as f32, y, z as f32]);
                        if on { self.solido(Peca::Laje, &m, CANAIS[c], 0.35); }
                        else {
                            // pontos no ar mostram por onde a ponte vai passar
                            self.solido(Peca::Cristal, &mul(&mov([x as f32, y - 0.08 + 0.05 * (tempo * 2.0 + x as f32).sin(), z as f32]), &esc([0.16; 3])), CANAIS[c], 0.5);
                        }
                    } }
                    for x in [x0 as f32 - 0.62, x1 as f32 + 0.62] {
                        self.solido(simbolo(c), &mul(&mov([x, y, (z0 + z1) as f32 / 2.0]), &esc([0.7, 0.5, 0.7])), CANAIS[c], 0.4);
                    }
                }
                Obj::Elevador(x, z, a, b, c) => {
                    let y = lerp(a, b, e.anda[k]) + 0.01;
                    self.solido(Peca::Laje, &mov([x, y, z]), CANAIS[c], 0.1);
                    self.solido(simbolo(c), &mov([x, y - 0.02, z]), [1.0; 3], 0.3);
                    self.solido(Peca::Coluna, &mul(&mov([x, y - 0.1, z]), &esc([1.0, y - a + 0.9, 1.0])), CANAIS[c], 0.0);
                }
                Obj::Laser(x, z, l, y) => {
                    let al = Estado::alcance(f, k, corpos);
                    for p in [z, z + l] { self.solido(Peca::Poste, &mov([x, y, p]), VERMELHO, 0.9); }
                    for h in [0.3, 0.95, 1.6, 2.25] {
                        let m = |r: f32| mul(&mov([x, y + h, z]), &esc([r, r, al]));
                        self.solido(Peca::Feixe, &m(0.022), c_mais(VERMELHO, 0.35), 1.0);
                        self.poe(2, Peca::Feixe, &m(0.075), VERMELHO, 0.35, [LASER, 0.0, tempo]);
                    }
                    let painel = cadeia(&[mov([x, y, z + al / 2.0]), ry(std::f32::consts::FRAC_PI_2), esc([al, 2.55, 1.0])]);
                    self.poe(2, Peca::Painel, &painel, VERMELHO, 0.2, [LASER, 0.0, tempo]);
                }
            }
        }
        let (x, z) = f.saida;
        let y = f.altura_em(x, z);
        let m = cadeia(&[mov([x, y + 0.86, z]), ry(giro_camera + 0.1 + 0.25 * (tempo * 0.6).sin())]);
        self.solido(Peca::Portal, &m, PESSOA, 0.8);
        self.poe(2, Peca::Painel, &cadeia(&[m, mov([0.0, -0.69, 0.0]), esc([1.38; 3])]), PESSOA, 0.9, [REDEMOINHO, 0.0, tempo]);
    }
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
