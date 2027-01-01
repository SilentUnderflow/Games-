//! Regras do mundo: andar, pular, ecos, placas, portões, elevador e laser.
//! Tudo é calculado em passos fixos de 1/60 s, por isso cada eco repete sempre igual.
use crate::contas::*;
use crate::fases::*;

pub const TICKS: usize = 900; // 15 segundos
pub const R: f32 = 0.28;
pub const H: f32 = 1.1;
const VEL: f32 = 4.2;
const GRAV: f32 = 22.0;
const PULO: f32 = 7.42; // sobe 1,25
pub const AGUA: f32 = -3.6;
const DT: f32 = 1.0 / 60.0;
const CORTINA: f32 = 2.6; // altura do laser
/// A sombra perdoa meia casa antes do eco: quem está em cima da cabeça dele nunca encosta na luz.
const PERDAO: f32 = 0.5;

/// Um instante de uma gravação.
#[derive(Clone, Copy, Default)]
pub struct Quadro { pub p: V, pub yaw: f32, pub passo: f32, pub vel: f32, pub ar: f32 }
pub type Trilha = Vec<Quadro>;
/// Depois que a gravação acaba, o eco fica parado onde terminou.
pub fn em(t: &Trilha, k: usize) -> Quadro {
    let mut q = t[k.min(t.len() - 1)];
    if k >= t.len() { q.vel = 0.0; }
    q
}

#[derive(Clone, Copy, Default)]
pub struct Entrada { pub x: f32, pub z: f32, pub pulo: bool }

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Fim { Nada, Saida, Laser, Agua }

pub mod ev {
    pub const PULO: u32 = 1; pub const POUSO: u32 = 2; pub const GRAVOU: u32 = 4; pub const LASER: u32 = 8;
    pub const AGUA: u32 = 16; pub const LIGA: u32 = 32; pub const DESLIGA: u32 = 64; pub const VENCEU: u32 = 128;
    pub const REBOBINA: u32 = 256; pub const INICIO: u32 = 512; pub const CHEIO: u32 = 1024; pub const TEMPO: u32 = 2048;
    pub const PASSO: u32 = 4096; pub const APAGOU: u32 = 8192;
}

/// Tudo o que muda durante uma gravação. Pequeno e copiável, para o teste poder explorar caminhos.
#[derive(Clone, Copy)]
pub struct Estado {
    pub p: V, pub v: V, pub yaw: f32, pub passo: f32, pub ar: f32,
    pub chao: bool, pub t: usize,
    folga: u8, espera: u8, pulo_antes: bool,
    /// Índice do eco em que a pessoa está de pé.
    pub sobre: Option<u8>,
    pub timer: [u16; 3], pub canal: [bool; 3],
    /// Quanto cada portão abriu e cada elevador subiu (0 a 1), por posição em `objs`.
    pub anda: [f32; 8],
    pub eventos: u32,
}

impl Estado {
    pub fn novo(f: &Fase) -> Self {
        let p = [f.inicio.0, f.altura_em(f.inicio.0, f.inicio.1), f.inicio.1];
        let mut e = Estado { p, v: [0.0; 3], yaw: 1.57, passo: 0.0, ar: 0.0, chao: true, t: 0, folga: 0, espera: 0, pulo_antes: false,
            sobre: None, timer: [0; 3], canal: [false; 3], anda: [0.0; 8], eventos: 0 };
        // o relógio só anda com a pessoa: a fase já aparece com a luz acesa e os invertidos em posição
        for o in f.objs { if let Obj::Receptor(.., c) = *o { e.canal[c] = true; } }
        for (k, o) in f.objs.iter().enumerate() {
            if let Obj::PortaoX(.., c) | Obj::PortaoZ(.., c) | Obj::Elevador(.., c) = *o { if e.vale(c) { e.anda[k] = 1.0; } }
        }
        e
    }
    pub fn quadro(&self) -> Quadro {
        Quadro { p: self.p, yaw: self.yaw, passo: self.passo, vel: (self.v[0].powi(2) + self.v[2].powi(2)).sqrt(), ar: self.ar }
    }

    fn pisado(x: f32, z: f32, y: f32, p: V) -> bool {
        (p[0] - x).abs() < 0.5 && (p[2] - z).abs() < 0.5 && (p[1] - y).abs() < 0.12
    }

    /// O canal vale para este objeto? Conta a inversão.
    pub fn vale(&self, c: usize) -> bool { self.canal[c % NAO] != (c >= NAO) }

    /// Topo sólido da casa (x,z), já contando elevador e ponte acesa.
    fn topo(&self, f: &Fase, x: i32, z: i32) -> f32 {
        let mut h = f.altura(x, z);
        for (k, o) in f.objs.iter().enumerate() {
            match *o {
                Obj::Elevador(ex, ez, a, b, _) if ex as i32 == x && ez as i32 == z => h = h.max(lerp(a, b, self.anda[k])),
                Obj::Ponte(x0, z0, x1, z1, y, c) if self.vale(c) && x >= x0 && x <= x1 && z >= z0 && z <= z1 => h = h.max(y),
                _ => {}
            }
        }
        h
    }
    fn casas(p: V) -> impl Iterator<Item = (i32, i32)> {
        let e = R - 0.02;
        let (x0, x1) = ((p[0] - e).round() as i32, (p[0] + e).round() as i32);
        let (z0, z1) = ((p[2] - e).round() as i32, (p[2] + e).round() as i32);
        (x0..=x1).flat_map(move |x| (z0..=z1).map(move |z| (x, z)))
    }
    fn chao_em(&self, f: &Fase, p: V) -> f32 {
        Self::casas(p).map(|(x, z)| self.topo(f, x, z)).fold(VAZIO, f32::max)
    }
    fn no_portao(f: &Fase, k: usize, p: V) -> bool {
        let (x, z, l, em_x) = match f.objs[k] {
            Obj::PortaoX(x, z, l, _) => (x, z, l, true),
            Obj::PortaoZ(x, z, l, _) => (x, z, l, false),
            _ => return false,
        };
        let (a, b) = if em_x { (0.15, l / 2.0) } else { (l / 2.0, 0.15) };
        (p[0] - x).abs() < a + R && (p[2] - z).abs() < b + R
    }
    /// Fora do mapa ninguém dá a volta por cima da água: portão e laser continuam, invisíveis, além das pontas.
    /// Sem isso, um pulo da cabeça de um eco contornaria qualquer um deles.
    fn por_fora(f: &Fase, k: usize, p: V) -> bool {
        let (w, h) = f.tamanho();
        let (d, e, a, b, n) = match f.objs[k] {
            Obj::PortaoX(x, z, l, _) => (p[0] - x, p[2], z - l / 2.0, z + l / 2.0, h),
            Obj::PortaoZ(x, z, l, _) => (p[2] - z, p[0], x - l / 2.0, x + l / 2.0, w),
            Obj::Laser(x, z, l, _) | Obj::Receptor(x, z, l, _, _) => (p[0] - x, p[2], z, z + l, h),
            _ => return false,
        };
        d.abs() < 0.15 + R && (e < a.min(-0.8) || e > b.max(n as f32 - 0.2))
    }
    fn barrado(&self, f: &Fase, p: V) -> bool {
        // degrau de até 0,05 não segura; no elevador em movimento vale um pouco mais
        if self.chao_em(f, p) > p[1] + 0.05 { return true; }
        (0..f.objs.len()).any(|k| self.anda[k] < 0.5 && Self::no_portao(f, k, p) || Self::por_fora(f, k, p))
    }
    fn anda_h(&mut self, f: &Fase, d: V) {
        for e in [0, 2] {
            let mut n = self.p;
            n[e] += d[e];
            if d[e] == 0.0 { continue; }
            if self.barrado(f, n) { self.v[e] = 0.0 } else { self.p = n }
        }
    }

    /// Até onde o laser chega, contando os ecos que fazem sombra. Faz sombra exatamente quem a luz atingiria:
    /// assim todo eco que encostou protege, mesmo no meio de um pulo, e ninguém apaga a luz de raspão sem encostar.
    pub fn alcance(f: &Fase, k: usize, corpos: &[V]) -> f32 {
        let (Obj::Laser(x, z, l, y) | Obj::Receptor(x, z, l, y, _)) = f.objs[k] else { return 0.0 };
        corpos.iter().filter(|c| (c[0] - x).abs() < R && c[1] < y + CORTINA && c[1] + H > y && c[2] + R > z && c[2] - R < z + l)
            .map(|c| c[2] - R - z).fold(l, f32::min).max(0.0)
    }

    pub fn passo(&mut self, f: &Fase, ecos: &[Trilha], e: Entrada) -> Fim {
        self.eventos = 0;
        let antes: [Option<V>; 4] = std::array::from_fn(|i| ecos.get(i).map(|t| em(t, self.t).p));
        self.t += 1;
        let agora: [Option<V>; 4] = std::array::from_fn(|i| ecos.get(i).map(|t| em(t, self.t).p));
        // no meio de um pulo o eco não sustenta ninguém: senão pular da cabeça dele no alto venceria qualquer muro ou laser.
        // Parado para sempre, mesmo no ar, ele volta a ser piso.
        let firme: [bool; 4] = std::array::from_fn(|i| ecos.get(i).is_some_and(|t| self.t + 1 >= t.len() || t[self.t].ar < 0.25));

        // corpos que fazem sombra; quem falta fica longe de tudo
        let corpos: [V; 4] = agora.map(|p| p.unwrap_or([0.0, VAZIO, 0.0]));

        // canais
        let velho = self.canal;
        self.canal = [false; 3];
        for c in 0..3 { self.timer[c] = self.timer[c].saturating_sub(1); }
        for o in f.objs {
            if let Obj::Placa(x, z, c) | Obj::Botao(x, z, c, _) = *o {
                let y = f.altura_em(x, z);
                if agora.iter().flatten().chain([&self.p]).any(|p| Self::pisado(x, z, y, *p)) {
                    self.canal[c] = true;
                    if let Obj::Botao(_, _, _, s) = *o { self.timer[c] = (s * 60.0) as u16; }
                }
            }
        }
        for (k, o) in f.objs.iter().enumerate() {
            match *o {
                Obj::PlacaDupla(x, z, c) => {
                    let y = f.altura_em(x, z);
                    if agora.iter().flatten().chain([&self.p]).filter(|p| Self::pisado(x, z, y, **p)).count() >= 2 { self.canal[c] = true; }
                }
                Obj::Receptor(_, _, l, _, c) => {
                    if Self::alcance(f, k, &corpos) >= l { self.canal[c] = true; }
                }
                _ => {}
            }
        }
        for c in 0..3 {
            self.canal[c] |= self.timer[c] > 0;
            if self.canal[c] != velho[c] { self.eventos |= if self.canal[c] { ev::LIGA } else { ev::DESLIGA }; }
        }
        for (k, o) in f.objs.iter().enumerate() {
            let (c, v) = match *o {
                Obj::PortaoX(_, _, _, c) | Obj::PortaoZ(_, _, _, c) => (c, 5.0 * DT),
                Obj::Elevador(_, _, a, b, c) => (c, 1.9 * DT / (b - a)),
                _ => continue,
            };
            let novo = (self.anda[k] + if self.vale(c) { v } else { -v }).clamp(0.0, 1.0);
            // o portão não fecha em cima de ninguém
            if novo < self.anda[k] && Self::no_portao(f, k, self.p) && self.anda[k] >= 0.5 { continue; }
            self.anda[k] = novo;
        }

        // carona em cima de um eco
        if let Some(i) = self.sobre {
            if let (Some(a), Some(b), true) = (antes[i as usize], agora[i as usize], firme[i as usize]) {
                self.p[1] = b[1] + H;
                self.anda_h(f, [b[0] - a[0], 0.0, b[2] - a[2]]);
            }
        }
        // elevador: sobe junto e desce junto
        let g = self.chao_em(f, self.p);
        if self.chao && self.sobre.is_none() && (g - self.p[1]).abs() < 0.12 { self.p[1] = g; }

        // andar
        let n = (e.x * e.x + e.z * e.z).sqrt();
        let k = if n > 1.0 { 1.0 / n } else { 1.0 };
        let ac = if self.chao { 42.0 } else { 24.0 } * DT;
        for (i, a) in [(0, e.x), (2, e.z)] {
            let d = a * k * VEL - self.v[i];
            self.v[i] += d.clamp(-ac, ac);
        }
        self.anda_h(f, [self.v[0] * DT, 0.0, self.v[2] * DT]);
        if n > 0.1 { self.yaw = lerp_ang(self.yaw, e.x.atan2(e.z), 0.25); }

        // pular, com uma folga para apertar um pouco antes ou um pouco depois
        self.espera = if e.pulo && !self.pulo_antes { 8 } else { self.espera.saturating_sub(1) };
        self.pulo_antes = e.pulo;
        self.folga = if self.chao { 6 } else { self.folga.saturating_sub(1) };
        if self.espera > 0 && self.folga > 0 {
            self.v[1] = PULO;
            self.chao = false; self.sobre = None; self.espera = 0; self.folga = 0;
            self.eventos |= ev::PULO;
        }
        let y0 = self.p[1];
        // altura fixa: um toque rápido alcança o mesmo que segurar
        self.v[1] -= GRAV * DT;
        self.p[1] += self.v[1] * DT;
        let no_ar = !self.chao;
        self.chao = false;
        self.sobre = None;
        if self.v[1] <= 0.0 {
            let g = self.chao_em(f, self.p);
            if g > VAZIO && self.p[1] <= g && y0 >= g - 0.12 { self.p[1] = g; self.chao = true; }
            // a cabeça do eco é um piso que só vale por cima
            let mut alto = self.p[1].max(if self.chao { g + 0.02 } else { VAZIO });
            for (i, q) in agora.iter().enumerate() {
                let Some(q) = q else { continue };
                if !firme[i] { continue; }
                let y = q[1] + H;
                if (q[0] - self.p[0]).abs() < 0.46 && (q[2] - self.p[2]).abs() < 0.46 && y0 >= y - 0.06 && self.p[1] <= y && y >= alto {
                    alto = y; self.p[1] = y; self.chao = true; self.sobre = Some(i as u8);
                }
            }
            if self.chao {
                if no_ar && self.v[1] < -3.0 { self.eventos |= ev::POUSO; }
                self.v[1] = 0.0;
            }
        }
        self.ar = lerp(self.ar, if self.chao { 0.0 } else { 1.0 }, 0.3);
        let v = (self.v[0].powi(2) + self.v[2].powi(2)).sqrt();
        if self.chao && v > 0.4 {
            let a = self.passo;
            self.passo += v * DT * 4.6;
            if (a / 3.1416).floor() != (self.passo / 3.1416).floor() { self.eventos |= ev::PASSO; }
        }

        if self.p[1] < AGUA { return Fim::Agua; }
        for (k, o) in f.objs.iter().enumerate() {
            if let Obj::Laser(x, z, l, y) | Obj::Receptor(x, z, l, y, _) = *o {
                let (a, p) = (Self::alcance(f, k, &corpos), self.p);
                let a = if a < l { a - PERDAO } else { a };
                if (p[0] - x).abs() < R && p[2] + R > z && p[2] - R < z + a && p[1] < y + CORTINA && p[1] + H > y { return Fim::Laser; }
            }
        }
        let s = f.saida;
        if (self.p[0] - s.0).abs() < 0.5 && (self.p[2] - s.1).abs() < 0.5 && (self.p[1] - f.altura_em(s.0, s.1)).abs() < 0.9 { return Fim::Saida; }
        Fim::Nada
    }
}

/// Robô que joga a demonstração: lê a lista de atos e aperta os botões.
#[derive(Clone, Copy, Default)]
pub struct Robo { ato: usize, pulou: bool, saiu: bool }
impl Robo {
    /// Devolve os comandos e se pediu para encerrar a gravação.
    pub fn decide(&mut self, atos: &[Ato], s: &Estado) -> (Entrada, bool) {
        loop {
            let mut e = Entrada::default();
            let Some(a) = atos.get(self.ato) else { return (e, false) };
            match *a {
                Ato::Ate(t) => { if (s.t as f32) < t * 60.0 { return (e, false); } }
                Ato::Fim => return (e, true),
                Ato::Ir(x, z) | Ato::Pular(x, z) => {
                    let (dx, dz) = (x - s.p[0], z - s.p[2]);
                    let d = (dx * dx + dz * dz).sqrt();
                    let pular = matches!(a, Ato::Pular(..));
                    if pular && self.pulou && !s.chao { self.saiu = true; }
                    let pronto = d < 0.07 && (!pular || (self.saiu && s.chao));
                    if !pronto {
                        let k = (d * 4.0).min(1.0) / d.max(0.01);
                        e.x = dx * k; e.z = dz * k;
                        if pular && !self.saiu {
                            // solta um instante antes, para o aperto valer como novo
                            e.pulo = self.pulou; self.pulou = true;
                        } else { e.pulo = pular && s.v[1] > 0.0; }
                        return (e, false);
                    }
                }
            }
            self.ato += 1; self.pulou = false; self.saiu = false;
        }
    }
}
