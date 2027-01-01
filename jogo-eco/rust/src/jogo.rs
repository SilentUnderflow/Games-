//! Andamento da partida: gravar, voltar, rebobinar, repetir, vencer.
//! Cada passo da gravação atual fica guardado inteiro em `hist`. Voltar é só pôr de novo o estado
//! daquele passo: ecos, portões e elevadores dependem apenas dele, então tudo volta junto e exato.
use crate::cena::*;
use crate::contas::*;
use crate::fases::*;
use crate::malha::Vert;
use crate::modelos::*;
use crate::mundo::*;

#[derive(Clone, Copy, PartialEq)]
pub enum Fita {
    /// No zero, esperando a pessoa se mexer.
    Espera,
    Grava,
    /// Terminando a gravação: falta pousar.
    Desliga,
    /// Fim de gravação: tudo corre de volta ao zero.
    Rebobina,
    Venceu,
    /// A pessoa está voltando dentro da própria gravação.
    Volta,
    /// Parou no meio da gravação e espera o próximo comando.
    Parada,
    /// Água, laser ou fim da fita sem vaga para gravar: congela e deixa escolher.
    Preso,
}

/// Acontecimentos que só existem aqui. Os outros ficam em `mundo::ev`.
mod ev2 { pub const REABRIU: u32 = 1 << 16; pub const PAROU: u32 = 1 << 17; }

/// Resposta de um botão: por que não fez nada.
mod nao {
    pub const FEITO: u32 = 0; pub const CEDO: u32 = 1; pub const CHEIO: u32 = 2; pub const SEM_ECO: u32 = 3;
    pub const AGORA_NAO: u32 = 4; pub const PRESO: u32 = 5; pub const NO_ZERO: u32 = 6;
}

const AGUA_: u8 = 1;
const LASER_: u8 = 2;
const TEMPO_: u8 = 3;
/// Velocidades de Voltar e de Acelerar.
const VOLTAR: f32 = 2.5;
const ACELERAR: f32 = 3.0;

/// Uma gravação que dá para reabrir: o que os outros veem, todos os estados e se terminou no laser.
struct Toma { trilha: Trilha, hist: Vec<Estado>, laser: bool }
/// A partida que espera enquanto a pessoa vê uma solução.
struct Guardada { ecos: Vec<Trilha>, fundo: Vec<(Vec<Estado>, bool)>, atual: Trilha, hist: Vec<Estado>, t: usize, motivo: u8, laser: bool }

struct Faisca { p: V, v: V, vida: f32, cor: Rgb, t: f32 }

pub struct Jogo {
    pub lib: (Vec<Vert>, Vec<u32>, Vec<(u32, u32)>),
    pub niv: (Vec<Vert>, Vec<u32>),
    pub n: usize,
    pub demo: bool,
    pub est: Estado,
    antes: Quadro,
    pub ecos: Vec<Trilha>,
    pub atual: Trilha,
    velha: Trilha,
    /// Estado em cada passo da gravação atual. O que passa de `est.t` é o trecho desfeito, que ainda dá para recuperar.
    hist: Vec<Estado>,
    /// O mesmo para cada eco, e se ele terminou no laser.
    fundo: Vec<(Vec<Estado>, bool)>,
    apagado: Option<Toma>,
    guardada: Option<Guardada>,
    motivo: u8,
    laser: bool,
    volta: bool,
    rapido: bool,
    quer_tempo: bool,
    /// Posição na fita enquanto volta, até onde volta sozinha e para onde o dedo puxou.
    pos: f32,
    piso: f32,
    alvo: Option<f32>,
    /// Comando que já estava apertado quando o tempo parou: sozinho ele não faz o tempo andar.
    presa: Option<Entrada>,
    travar: bool,
    pulso: bool,
    pub calmo: bool,
    pub fita: Fita,
    relogio: f32,
    acumulo: f32,
    tempo: f32,
    robo: Robo,
    atos: usize,
    pub ent: [f32; 3],
    pub mira: Option<(f32, f32)>,
    pub modo: u32,
    /// Quanto subir o centro da imagem e quanto da altura e da largura a fase pode ocupar.
    pub area: (f32, f32, f32),
    pub cam: Camera,
    cam_nova: bool,
    pub retrato: bool,
    fora: Fim,
    faiscas: Vec<Faisca>,
    onda: Option<(V, f32)>,
    sorte: u32,
    pub eventos: u32,
    // saída para o JavaScript (hud: 0 fita, 1 passo, 2 ecos, 3 limite, 4 meta, 5 tempo, 6 relógio, 7 sobra, 8 a 11 duração dos ecos, 12 a 14 posição, 15 a 18 voltar)
    pub inst: Vec<f32>,
    pub lotes: Vec<u32>,
    pub cena: [f32; 64],
    pub hud: [f32; 24],
}

impl Jogo {
    pub fn novo() -> Self {
        let (m, faixas) = biblioteca();
        let f = &FASES[0];
        let e = Estado::novo(f);
        let n = nivel(f);
        Jogo {
            lib: (m.v, m.i, faixas), niv: (n.v, n.i), n: 0, demo: false, est: e, antes: e.quadro(), ecos: vec![], atual: vec![e.quadro()], velha: vec![],
            hist: vec![e], fundo: vec![], apagado: None, guardada: None, motivo: 0, laser: false, volta: false, rapido: false, quer_tempo: false,
            pos: 0.0, piso: 0.0, alvo: None, presa: None, travar: false, pulso: false, calmo: false,
            fita: Fita::Espera, relogio: 0.0, acumulo: 0.0, tempo: 0.0, robo: Robo::default(), atos: 0, ent: [0.0; 3], mira: None, modo: 1, area: (0.2, 0.74, 0.92),
            cam: Camera { yaw: 0.5, tomba: 0.3, dist: 30.0, c: [0.0; 3] }, cam_nova: true, retrato: false, fora: Fim::Nada,
            faiscas: vec![], onda: None, sorte: 7, eventos: 0, inst: vec![], lotes: vec![], cena: [0.0; 64], hud: [0.0; 24],
        }
    }
    fn f(&self) -> &'static Fase { &FASES[self.n] }
    /// Manhã, Tarde ou Noite.
    fn setor(&self) -> usize { (self.n / (FASES.len() / 3).max(1)).min(2) }
    fn cheio(&self) -> bool { self.ecos.len() >= self.f().limite }

    pub fn carrega(&mut self, n: usize, demo: bool) {
        let troca = n != self.n;
        self.n = n.min(FASES.len() - 1);
        self.demo = demo;
        if troca { let m = nivel(self.f()); self.niv = (m.v, m.i); self.cam_nova = true; }
        self.ecos.clear();
        self.fundo.clear();
        self.apagado = None;
        self.travar = false;
        self.atos = 0;
        self.atual.clear();
        self.faiscas.clear();
        self.recomeca();
    }
    /// Volta ao instante zero.
    fn recomeca(&mut self) {
        self.est = Estado::novo(self.f());
        self.antes = self.est.quadro();
        self.atual = vec![self.antes];
        self.hist = vec![self.est];
        self.motivo = 0;
        self.laser = false;
        self.presa = None;
        self.alvo = None;
        self.quer_tempo = false;
        self.pulso = false;
        self.robo = Robo::default();
        self.fita = Fita::Espera;
        self.relogio = 0.0;
        self.acumulo = 0.0;
    }
    /// Esquece o trecho desfeito: daqui em diante a gravação é outra.
    fn corta(&mut self) {
        self.atual.truncate(self.est.t + 1);
        self.hist.truncate(self.est.t + 1);
        self.motivo = 0;
        self.laser = false;
    }
    fn rebobina(&mut self) {
        self.corta();
        self.velha = std::mem::take(&mut self.atual);
        self.hist.clear();
        self.fita = Fita::Rebobina;
        self.relogio = 0.0;
        self.eventos |= ev::REBOBINA;
    }
    fn encerra(&mut self, guarda: bool) {
        if guarda {
            if !self.cheio() {
                self.ecos.push(self.atual.clone());
                self.fundo.push((std::mem::take(&mut self.hist), self.laser));
                self.apagado = None;
                self.eventos |= ev::GRAVOU;
                if self.demo { self.atos += 1; }
            } else { self.eventos |= ev::CHEIO; }
        }
        self.rebobina();
    }
    /// Congela no erro. Nada se perde: dá para voltar ou recomeçar.
    fn prende(&mut self, motivo: u8) {
        self.fita = Fita::Preso;
        self.motivo = motivo;
        self.antes = self.est.quadro();
        self.relogio = 0.0;
    }

    /// 1 gravar eco, 2 apagar o último, 3 apagar todos, 4 recomeçar só esta gravação.
    /// Devolve 0 se fez, ou o motivo de não ter feito (ver `nao`).
    pub fn acao(&mut self, a: u32) -> u32 {
        if self.demo || matches!(self.fita, Fita::Venceu | Fita::Rebobina | Fita::Volta) { return nao::AGORA_NAO; }
        match a {
            1 => match self.fita {
                _ if self.cheio() => { self.eventos |= ev::CHEIO; return nao::CHEIO; }
                Fita::Preso => return nao::PRESO,
                Fita::Grava | Fita::Parada if self.est.t > 12 => { self.corta(); self.fita = Fita::Desliga; }
                Fita::Desliga => return nao::AGORA_NAO,
                _ => return nao::CEDO,
            },
            2 => {
                let (Some(trilha), Some((hist, laser))) = (self.ecos.pop(), self.fundo.pop()) else { return nao::SEM_ECO };
                self.apagado = Some(Toma { trilha, hist, laser });
                self.eventos |= ev::APAGOU;
                self.rebobina();
            }
            3 => { self.ecos.clear(); self.fundo.clear(); self.apagado = None; self.eventos |= ev::APAGOU; self.rebobina(); }
            4 if self.fita != Fita::Espera => self.rebobina(),
            _ => return nao::NO_ZERO,
        }
        nao::FEITO
    }

    /// Botões que valem enquanto estão apertados. Devolve o motivo quando não há para onde voltar.
    pub fn segura(&mut self, volta: bool, rapido: bool) -> u32 {
        if rapido && !self.rapido && !self.demo && matches!(self.fita, Fita::Espera | Fita::Parada) { self.quer_tempo = true; }
        self.rapido = rapido;
        let novo = volta && !self.volta;
        self.volta = volta;
        let r = if novo { self.comeca_volta() } else { nao::FEITO };
        // recusado, o aperto não fica valendo
        if r != nao::FEITO { self.volta = false; }
        r
    }
    fn comeca_volta(&mut self) -> u32 {
        if self.demo || self.fita == Fita::Venceu { return nao::AGORA_NAO; }
        if self.fita == Fita::Volta { return nao::FEITO; }
        // quem se arrepende durante o rebobinar não precisa esperar ele acabar
        if self.fita == Fita::Rebobina { self.velha.clear(); self.travar = false; self.recomeca(); }
        if self.fita == Fita::Espera && self.hist.len() > 1 {
            // voltou até o zero: apertar de novo desfaz e devolve a gravação inteira
            self.vai_para(self.hist.len() - 1);
            self.piso = self.est.t as f32 - 8.0;
            self.eventos |= ev2::REABRIU;
        } else if self.fita == Fita::Espera {
            // no zero, voltar mais é voltar para a gravação de antes: a que acabou de ser apagada ou o último eco
            let Some(t) = self.apagado.take().or_else(|| {
                let (trilha, (hist, laser)) = self.ecos.pop().zip(self.fundo.pop())?;
                Some(Toma { trilha, hist, laser })
            }) else { return nao::NO_ZERO };
            self.atual = t.trilha;
            self.hist = t.hist;
            self.motivo = 0;
            self.vai_para(self.hist.len() - 1);
            // se terminou no laser, um toque já devolve para antes dele
            self.piso = self.est.t as f32 - if t.laser { 45.0 } else { 8.0 };
            self.eventos |= ev2::REABRIU;
        } else if self.est.t == 0 { return nao::NO_ZERO; }
        else {
            self.piso = match (self.fita, self.motivo) {
                // da água, volta pelo menos até o último lugar firme
                (Fita::Preso, AGUA_) => self.hist[..=self.est.t].iter().rposition(|e| e.chao).unwrap_or(0) as f32 - 12.0,
                (Fita::Preso, _) => self.est.t as f32 - 45.0,
                _ => self.est.t as f32 - 8.0,
            };
        }
        self.pos = self.est.t as f32;
        self.alvo = None;
        self.fita = Fita::Volta;
        self.relogio = 0.0;
        nao::FEITO
    }
    /// Puxa a fita com o dedo até o passo `t`. Negativo solta.
    pub fn arrasta(&mut self, t: f32) -> u32 {
        if t < 0.0 {
            if let Some(a) = self.alvo.take() {
                if self.fita == Fita::Volta { self.vai_para(a as usize); self.piso = a; self.pos = a; }
            }
            return nao::FEITO;
        }
        if self.fita != Fita::Volta {
            if self.demo || matches!(self.fita, Fita::Venceu | Fita::Rebobina) { return nao::AGORA_NAO; }
            if self.hist.len() < 2 { return nao::NO_ZERO; }
            self.pos = self.est.t as f32;
            self.fita = Fita::Volta;
            self.relogio = 0.0;
        }
        self.alvo = Some(t.min((self.hist.len() - 1) as f32).floor());
        nao::FEITO
    }
    fn vai_para(&mut self, t: usize) {
        self.est = self.hist[t.min(self.hist.len() - 1)];
        self.antes = self.est.quadro();
    }
    /// Um quadro de Voltar. Quando a pessoa solta, o tempo fica parado ali.
    fn puxa(&mut self, dt: f32, aspecto: f32) {
        if let Some(a) = self.alvo {
            self.pos += (a - self.pos) * (1.0 - (-dt * 22.0).exp());
            if (a - self.pos).abs() < 1.0 { self.pos = a; }
        } else {
            // começa devagar, para um toque curto servir de ajuste fino
            let passo = 60.0 * lerp(1.0, VOLTAR, (self.relogio / 0.35).min(1.0)) * dt;
            let chao = if self.volta { 0.0 } else { self.piso.max(0.0).min(self.pos) };
            self.pos = (self.pos - passo).max(chao);
        }
        self.vai_para(self.pos.round() as usize);
        if self.alvo.is_none() && !self.volta && self.pos <= self.piso.max(0.0) { self.para(); self.presa = Some(self.comando(aspecto)); }
    }
    fn para(&mut self) {
        let fim = self.est.t + 1 == self.hist.len();
        self.fita = if self.est.t == 0 { Fita::Espera } else if fim && self.motivo > 0 { Fita::Preso } else { Fita::Parada };
        self.relogio = 0.0;
        self.acumulo = 0.0;
        self.eventos |= ev2::PAROU;
    }

    /// Mostra a solução sem perder a partida, e depois a traz de volta.
    pub fn espia(&mut self, liga: bool) {
        if liga && !self.demo {
            if matches!(self.fita, Fita::Rebobina | Fita::Venceu) { self.velha.clear(); self.recomeca(); }
            let g = Guardada {
                ecos: std::mem::take(&mut self.ecos), fundo: std::mem::take(&mut self.fundo), atual: std::mem::take(&mut self.atual),
                hist: std::mem::take(&mut self.hist), t: self.est.t, motivo: self.motivo, laser: self.laser,
            };
            self.carrega(self.n, true);
            self.guardada = Some(g);
        } else if !liga {
            let g = self.guardada.take();
            self.carrega(self.n, false);
            if let Some(g) = g {
                (self.ecos, self.fundo, self.atual, self.hist, self.motivo, self.laser) = (g.ecos, g.fundo, g.atual, g.hist, g.motivo, g.laser);
                self.vai_para(g.t);
                self.para();
            }
        }
    }
    pub fn abre(&mut self, n: usize, demo: bool) { self.guardada = None; self.carrega(n, demo); }

    /// A pessoa mandou o tempo andar? O que já estava apertado não conta até ela soltar ou mudar.
    fn mexeu(&mut self, e: &Entrada) -> bool {
        if std::mem::take(&mut self.quer_tempo) { self.presa = None; return true; }
        let forte = e.pulo || e.x.abs() + e.z.abs() > 0.15;
        let Some(r) = &mut self.presa else { return forte };
        if !e.pulo { r.pulo = false; }
        let novo = forte && ((e.pulo && !r.pulo) || (e.x - r.x).abs() + (e.z - r.z).abs() > 0.6);
        if novo || !forte { self.presa = None; }
        novo
    }

    fn comando(&mut self, aspecto: f32) -> Entrada {
        let [x, y, p] = self.ent;
        let (mut ex, mut ez) = if self.retrato { (y, x) } else { (x, -y) };
        if let Some((nx, ny)) = self.mira {
            if let Some(a) = self.cam.aponta(nx, ny, aspecto, self.est.p[1] + 0.3) {
                let d = sub(a, self.est.p);
                let l = (d[0] * d[0] + d[2] * d[2]).sqrt();
                if l > 0.15 { let k = (l * 2.5).min(1.0) / l; ex = d[0] * k; ez = d[2] * k; }
            }
        }
        Entrada { x: ex, z: ez, pulo: p > 0.5 }
    }

    fn tique(&mut self, aspecto: f32) {
        let f = self.f();
        let mut e = self.comando(aspecto);
        match self.fita {
            Fita::Espera | Fita::Parada => {
                let pelo_botao = self.quer_tempo;
                let vai = if self.demo { self.relogio > 0.7 } else { self.mexeu(&e) };
                if !vai { return; }
                // no passo retomado o pulo podia já estar apertado: solta por um instante, para valer como novo
                if e.pulo && self.est.t > 0 && !pelo_botao { e.pulo = false; self.pulso = true; }
                self.corta();
                self.apagado = None;
                self.fita = Fita::Grava;
                self.eventos |= ev::INICIO;
            }
            Fita::Grava | Fita::Desliga => if std::mem::take(&mut self.pulso) { e.pulo = true; },
            _ => return,
        }
        if self.demo {
            let atos = f.solucao[self.atos.min(f.solucao.len() - 1)];
            let (r, fim) = self.robo.decide(atos, &self.est);
            e = r;
            if fim { self.fita = Fita::Desliga; }
        }
        if self.fita == Fita::Desliga {
            e = Entrada::default();
            if self.est.chao { self.encerra(true); return; }
        }
        self.antes = self.est.quadro();
        let fim = self.est.passo(f, &self.ecos, e);
        self.eventos |= self.est.eventos;
        self.atual.push(self.est.quadro());
        self.hist.push(self.est);
        let p = self.est.p;
        if self.est.eventos & ev::POUSO != 0 { self.solta(p, 6, 1.2, [0.95, 0.93, 0.88]); }
        match fim {
            Fim::Saida => {
                self.fita = Fita::Venceu; self.relogio = 0.0; self.eventos |= ev::VENCEU; self.fora = fim;
                for c in [PESSOA, ECOS[0], ECOS[1], ECOS[2], CANAIS[0]] { self.solta(soma(p, [0.0, 0.8, 0.0]), 10, 4.0, c); }
            }
            Fim::Laser if self.fita != Fita::Desliga => {
                self.eventos |= ev::LASER;
                self.solta(soma(p, [0.0, 0.6, 0.0]), 16, 2.6, [1.0, 0.2, 0.3]);
                if self.cheio() && !self.demo { self.prende(LASER_); } else { self.fita = Fita::Desliga; self.laser = true; self.travar = true; }
            }
            Fim::Agua => {
                self.eventos |= ev::AGUA;
                self.onda = Some(([p[0], AGUA + 0.03, p[2]], 0.0));
                self.solta([p[0], AGUA, p[2]], 16, 3.5, [0.9, 0.97, 1.0]);
                if self.demo { self.encerra(false); } else { self.prende(AGUA_); }
            }
            _ => if self.est.t >= TICKS {
                self.eventos |= ev::TEMPO;
                if self.cheio() && !self.demo { self.prende(TEMPO_); } else { self.travar = true; self.encerra(true); }
            }
        }
    }

    fn acaso(&mut self) -> f32 {
        self.sorte ^= self.sorte << 13; self.sorte ^= self.sorte >> 17; self.sorte ^= self.sorte << 5;
        (self.sorte % 10000) as f32 / 10000.0
    }
    fn solta(&mut self, p: V, n: usize, forca: f32, cor: Rgb) {
        for _ in 0..n {
            let (a, r, u, t) = (self.acaso() * 6.283, 0.4 + 0.6 * self.acaso(), self.acaso(), 0.05 + 0.08 * self.acaso());
            self.faiscas.push(Faisca { p, v: [a.cos() * r * forca * 0.7, forca * (0.35 + u), a.sin() * r * forca * 0.7], vida: 1.0, cor, t });
        }
    }

    fn ritmo(&self) -> f32 { if self.rapido && matches!(self.fita, Fita::Grava | Fita::Desliga | Fita::Espera | Fita::Parada) { ACELERAR } else { 1.0 } }

    pub fn quadro(&mut self, dt: f32, aspecto: f32) {
        let dt = dt.min(0.1);
        self.tempo += dt;
        self.retrato = aspecto < 0.9;
        if self.modo != 3 {
            self.relogio += dt;
            if self.fita == Fita::Volta { self.puxa(dt, aspecto); } else {
                self.acumulo += dt * self.ritmo();
                while self.acumulo >= 1.0 / 60.0 { self.acumulo -= 1.0 / 60.0; self.tique(aspecto); }
            }
            if self.fita == Fita::Rebobina && self.relogio > 0.65 {
                self.velha.clear();
                self.recomeca();
                // depois de um fim automático, a tecla que ficou apertada não começa outra gravação
                if std::mem::take(&mut self.travar) { self.presa = Some(self.comando(aspecto)); }
            }
            if self.demo && self.fita == Fita::Venceu && self.relogio > 2.2 { let n = self.n; self.carrega(n, true); }
        }
        let f = self.f();
        for q in &mut self.faiscas { q.v[1] -= 9.0 * dt; q.p = soma(q.p, vez(q.v, dt)); q.vida -= dt * 1.1; }
        self.faiscas.retain(|q| q.vida > 0.0);
        self.camera(f, dt, aspecto);
        self.monta(f);
        self.exporta(f, aspecto);
    }

    fn camera(&mut self, f: &Fase, dt: f32, aspecto: f32) {
        let (w, h) = f.tamanho();
        let meio = [(w - 1) as f32 / 2.0, 0.4, (h - 1) as f32 / 2.0];
        let giro = if self.retrato { -std::f32::consts::FRAC_PI_2 } else { 0.0 };
        // vista pela esquerda: os muros altos ficam à direita e não escondem quem sobe
        let mut a = Camera { yaw: giro + if self.retrato { 0.3 } else { -0.42 }, tomba: 0.8, dist: 0.0, c: meio };
        if self.modo == 1 {
            // abertura: câmera baixa, com a cidade no horizonte
            a.yaw = -0.5 + if self.calmo { 0.0 } else { 0.14 * (self.tempo * 0.11).sin() };
            a.tomba = 0.26;
            a.enquadra(f, aspecto, 0.92, 0.9);
            // em tela larga a fase vai para a direita, ao lado do título
            if !self.retrato { a.dist *= 1.08; a.c = sub(a.c, vez(a.eixos().0, a.dist * (FOV / 2.0).tan() * aspecto * 0.2)); }
        } else {
            a.enquadra(f, aspecto, self.area.2, self.area.1);
            a.c = sub(a.c, vez(a.eixos().1, a.dist * (FOV / 2.0).tan() * self.area.0));
            if self.fita == Fita::Venceu && !self.demo && !self.calmo {
                let k = suave(self.relogio / 1.6);
                a.c = mistura(a.c, soma(self.est.p, [0.0, 0.8, 0.0]), 0.75 * k);
                a.dist = lerp(a.dist, 9.0, 0.8 * k);
                a.tomba = lerp(a.tomba, 0.32, k);
            }
        }
        if self.cam_nova {
            self.cam = a;
            if self.modo != 1 && !self.calmo { self.cam.tomba = 0.3; self.cam.yaw -= 0.7; self.cam.dist *= 1.15; }
            self.cam_nova = false;
        }
        let k = 1.0 - (-dt * 3.2).exp();
        let c = &mut self.cam;
        c.yaw = lerp(c.yaw, a.yaw, k); c.tomba = lerp(c.tomba, a.tomba, k); c.dist = lerp(c.dist, a.dist, k); c.c = mistura(c.c, a.c, k);
    }

    fn monta(&mut self, f: &Fase) {
        let mut l = Lista::default();
        let t = self.tempo;
        let reb = self.fita == Fita::Rebobina;
        let volta = 1.0 - suave(self.relogio / 0.6);
        // no rebobinar, todo mundo anda de trás para a frente
        let maior = self.velha.len().max(1);
        let onde = |tr: &Trilha| if reb { em(tr, ((maior.min(tr.len()) - 1) as f32 * volta) as usize) } else { em(tr, self.est.t) };
        let mut corpos = vec![];
        for (k, tr) in self.ecos.iter().enumerate() {
            let q = onde(tr);
            corpos.push(q.p);
            l.corpo(&q, ECOS[k], true, t, if self.est.t < tr.len() || reb { self.est.t as f32 / 60.0 * if reb { -4.0 } else { 1.0 } } else { 0.0 });
        }
        let fr = (self.acumulo * 60.0).clamp(0.0, 1.0);
        let q = if reb { onde(&self.velha) } else {
            let (a, b) = (self.antes, self.est.quadro());
            Quadro { p: mistura(a.p, b.p, fr), yaw: lerp_ang(a.yaw, b.yaw, fr), passo: lerp(a.passo, b.passo, fr), vel: b.vel, ar: lerp(a.ar, b.ar, fr) }
        };
        let some = self.fita == Fita::Venceu;
        let k = if some { 1.0 - suave((self.relogio - 0.15) / 0.5) } else { 1.0 };
        if k > 0.02 {
            let mut q = q;
            if some { q.yaw += self.relogio * 9.0; q.p[1] += self.relogio * 0.8; q.vel = 0.0; }
            l.corpo(&q, PESSOA, false, t, self.est.t as f32 / 60.0);
            // anel no chão ajuda a achar a pessoa entre os ecos
            let g = q.p[1] + 0.03;
            if !some { l.poe(2, Peca::Onda, &mul(&mov([q.p[0], g, q.p[2]]), &esc([0.42, 1.0, 0.42])), PESSOA, 0.85 * (1.0 - q.ar), [BRILHO, 1.0, 0.0]); }
        }
        l.objetos(f, &self.est, &corpos, t, self.cam.yaw);
        for q in &self.faiscas { l.poe(0, Peca::Cristal, &cadeia(&[mov(q.p), ry(q.vida * 9.0), rx(q.vida * 7.0), esc([q.t * 2.0 * q.vida.sqrt(); 3])]), q.cor, 1.0, [SOLIDO, 0.35, 0.0]); }
        if let Some((p, r)) = &mut self.onda {
            *r += 0.03;
            let a = 1.0 - *r / 2.0;
            l.poe(2, Peca::Onda, &mul(&mov(*p), &esc([*r * 1.5, 1.0, *r * 1.5])), [1.0; 3], a.max(0.0), [BRILHO, 1.0, 0.0]);
            if *r > 2.0 { self.onda = None; }
        }

        l.0.sort_by_key(|i| (i.passada, i.peca));
        self.inst.clear();
        self.lotes.clear();
        for (k, i) in l.0.iter().enumerate() {
            self.inst.extend(i.i);
            let u = self.lotes.len();
            if u > 0 && self.lotes[u - 4] == i.passada as u32 && self.lotes[u - 3] == i.peca as u32 { self.lotes[u - 1] += 1; }
            else { self.lotes.extend([i.passada as u32, i.peca as u32, k as u32, 1]); }
        }
    }

    fn exporta(&mut self, f: &Fase, aspecto: f32) {
        let (w, h) = f.tamanho();
        let raio = ((w * w + h * h) as f32).sqrt() / 2.0 + 2.5;
        let meio = [(w - 1) as f32 / 2.0, 0.0, (h - 1) as f32 / 2.0];
        let sol = uni([[-0.42, 0.85, 0.38], [-0.7, 0.62, 0.3], [-0.35, 0.8, 0.5]][self.setor()]);
        let luz = mul(&orto(raio, raio, 1.0, 60.0), &olha(soma(meio, vez(sol, 30.0)), meio));
        self.cena[..16].copy_from_slice(&self.cam.vista(aspecto));
        self.cena[16..32].copy_from_slice(&luz);
        let o = self.cam.olho();
        self.cena[32..35].copy_from_slice(&o);
        self.cena[35] = self.tempo;
        self.cena[36..39].copy_from_slice(&sol);
        self.cena[39] = AGUA;
        self.cena[40] = self.setor() as f32;
        let alvo = match self.fita {
            _ if self.calmo => 0.0,
            Fita::Rebobina => 1.0 - (self.relogio / 0.65 * 2.0 - 1.0).abs(),
            Fita::Volta => 0.5 * (self.relogio / 0.2).min(1.0),
            _ => 0.0,
        };
        self.cena[41] = alvo;
        self.cena[42..45].copy_from_slice(&meio);

        let reb = self.fita == Fita::Rebobina;
        let hud = &mut self.hud;
        hud[0] = match self.fita { Fita::Espera => 0.0, Fita::Grava => 1.0, Fita::Desliga => 2.0, Fita::Rebobina => 3.0, Fita::Venceu => 4.0, Fita::Volta => 5.0, Fita::Parada => 6.0, Fita::Preso => 7.0 };
        hud[1] = if reb { self.velha.len() as f32 * (1.0 - suave(self.relogio / 0.6)) } else { self.est.t as f32 };
        hud[2] = self.ecos.len() as f32;
        hud[3] = f.limite as f32;
        hud[4] = f.meta as f32;
        hud[5] = f.tempo;
        hud[6] = self.relogio;
        hud[7] = if self.fita == Fita::Grava { self.acumulo } else { 0.0 };
        for k in 0..4 { hud[8 + k] = self.ecos.get(k).map_or(0.0, |e| e.len() as f32); }
        hud[12..15].copy_from_slice(&self.est.p);
        // até onde a fita já foi gravada, por que parou e a velocidade do tempo
        hud[15] = self.hist.len().saturating_sub(1) as f32;
        hud[16] = self.motivo as f32;
        hud[17] = if self.rapido { ACELERAR } else { 1.0 };
        hud[18] = if self.fita == Fita::Espera && self.hist.len() > 1 { 3.0 } else if self.apagado.is_some() { 2.0 } else if self.ecos.is_empty() { 0.0 } else { 1.0 };
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    const DT: f32 = 1.0 / 60.0;
    const ASP: f32 = 1.6;

    /// Tudo o que dá para ver de um estado, para comparar sem tolerância.
    fn foto(e: &Estado) -> String {
        format!("{:?} {:?} {} {} {} {} {} {:?} {:?} {:?} {:?}", e.p, e.v, e.yaw, e.passo, e.ar, e.chao, e.t, e.sobre, e.timer, e.canal, e.anda)
    }
    fn novo(n: usize) -> Jogo { let mut j = Jogo::novo(); j.modo = 0; j.calmo = true; j.abre(n, false); j }
    fn tique(j: &mut Jogo) { j.acumulo = 0.0; j.quadro(DT * 1.0001, ASP); }
    /// A pessoa faz o que o robô mandaria, pelos controles de verdade.
    fn aperta(j: &mut Jogo, r: &mut Robo, atos: &[Ato]) -> bool {
        let (e, fim) = r.decide(atos, &j.est);
        j.ent = [e.x, -e.z, if e.pulo { 1.0 } else { 0.0 }];
        // quem espera no zero usa Acelerar para o tempo correr, mas aqui um passo por vez
        if matches!(j.fita, Fita::Espera | Fita::Parada) { j.quer_tempo = true; }
        fim
    }
    fn zera(j: &mut Jogo) { j.ent = [0.0; 3]; for _ in 0..200 { if j.fita == Fita::Espera { return; } tique(j); } panic!("não voltou ao zero"); }

    /// Grava a gravação `k` da solução; se `volta_em` vier, volta no meio e continua dali com os mesmos comandos.
    fn grava(j: &mut Jogo, k: usize, volta_em: Option<(usize, usize)>) -> Vec<String> {
        let atos = FASES[j.n].solucao[k];
        let (mut r, mut robos, mut volta_em) = (Robo::default(), vec![], volta_em);
        for _ in 0..4000 {
            if matches!(j.fita, Fita::Venceu | Fita::Rebobina) { break; }
            if let Some((de, para)) = volta_em.filter(|v| j.est.t == v.0) {
                volta_em = None;
                let antes: Vec<_> = j.hist.iter().map(foto).collect();
                assert_eq!(j.arrasta(para as f32), 0);
                for _ in 0..60 { tique(j); }
                assert_eq!(foto(&j.est), antes[para], "voltou de {de} para {para} e o estado é outro");
                j.arrasta(-1.0);
                tique(j);
                assert!(matches!(j.fita, Fita::Parada | Fita::Espera));
                r = robos[para];
            }
            if robos.len() <= j.est.t { robos.push(r); } else { robos[j.est.t] = r; }
            if j.fita == Fita::Grava || j.fita == Fita::Espera || j.fita == Fita::Parada { if aperta(j, &mut r, atos) { j.ent = [0.0; 3]; j.acao(1); } }
            tique(j);
        }
        let h = if j.fita == Fita::Venceu { &j.hist } else { &j.fundo.last().unwrap().0 };
        h.iter().map(foto).collect()
    }

    #[test]
    fn voltar_e_repetir_da_no_mesmo() {
        for n in 0..FASES.len() {
            let (mut a, mut b) = (novo(n), novo(n));
            for k in 0..FASES[n].solucao.len() {
                let x = grava(&mut a, k, None);
                let y = grava(&mut b, k, Some((x.len() * 2 / 3, x.len() / 4)));
                assert_eq!(x.len(), y.len(), "fase {} gravação {k}", n + 1);
                for t in 0..x.len() { assert_eq!(x[t], y[t], "fase {} gravação {k} passo {t}", n + 1); }
                if k + 1 < FASES[n].solucao.len() { zera(&mut a); zera(&mut b); }
            }
            assert!(a.fita == Fita::Venceu && b.fita == Fita::Venceu, "fase {}", n + 1);
        }
    }

    #[test]
    fn reabrir_o_ultimo_eco() {
        let n = FASES.iter().position(|f| f.solucao.len() > 2).unwrap();
        let mut j = novo(n);
        let _ = grava(&mut j, 0, None); zera(&mut j);
        let x = grava(&mut j, 1, None); zera(&mut j);
        // reabre pelo Voltar, com um toque: o passo bate com o original
        assert_eq!(j.segura(true, false), 0);
        assert_eq!((j.ecos.len(), j.hist.len()), (1, x.len()));
        for _ in 0..30 { tique(&mut j); assert_eq!(foto(&j.est), x[j.est.t]); }
        j.segura(false, false); tique(&mut j);
        assert!(j.fita == Fita::Parada && j.est.t < x.len() - 20);
        // parada não anda sozinha
        let t = j.est.t; for _ in 0..90 { tique(&mut j); } assert_eq!(j.est.t, t);
        // o trecho desfeito ainda volta puxando a fita
        j.arrasta(9999.0); j.arrasta(-1.0); tique(&mut j);
        assert_eq!(j.est.t, x.len() - 1);
        assert_eq!(j.acao(1), 0); zera(&mut j);
        assert_eq!((j.ecos.len(), j.ecos[1].len()), (2, x.len()));
        // apagar e voltar traz o apagado, e o de baixo continua
        assert_eq!(j.acao(2), 0);
        assert_eq!(j.segura(true, false), 0);
        assert_eq!((j.ecos.len(), j.hist.len()), (1, x.len()));
    }

    #[test]
    fn voltar_recusado_nao_fica_apertado() {
        let mut j = novo(0);
        assert_eq!(j.segura(true, false), nao::NO_ZERO);
        j.ent = [1.0, 0.0, 0.0]; for _ in 0..40 { tique(&mut j); }
        assert_eq!(j.segura(true, false), 0);
        assert!(j.fita == Fita::Volta);
    }

    #[test]
    fn segurar_ate_o_zero_nao_come_o_eco_anterior() {
        let mut j = novo(0);
        grava(&mut j, 0, None); zera(&mut j);
        j.ent = [1.0, 0.0, 0.0]; for _ in 0..40 { tique(&mut j); }
        j.segura(true, false);
        for _ in 0..200 { tique(&mut j); }
        assert!(j.fita == Fita::Volta && j.est.t == 0 && j.ecos.len() == 1);
        j.segura(false, false); tique(&mut j);
        // apertar Voltar de novo devolve a gravação, sem mexer no eco
        let tudo = j.hist.len() - 1;
        assert_eq!(j.segura(true, false), 0); assert!(j.est.t == tudo && j.ecos.len() == 1);
        for _ in 0..200 { tique(&mut j); }
        j.segura(false, false); tique(&mut j); assert!(j.est.t == 0 && j.fita == Fita::Espera);
        // a direção continua apertada desde antes: o tempo espera ela soltar
        for _ in 0..30 { tique(&mut j); } assert!(j.fita == Fita::Espera);
        j.ent = [0.0; 3]; tique(&mut j); j.ent = [1.0, 0.0, 0.0]; tique(&mut j);
        assert!(j.fita == Fita::Grava);
    }

    #[test]
    fn agua_congela_e_um_toque_devolve_ao_chao() {
        // a primeira fase tem água em volta: basta andar para trás
        let mut j = novo(0);
        j.ent = [-1.0, 0.0, 0.0];
        for _ in 0..400 { tique(&mut j); if j.fita == Fita::Preso { break; } }
        assert!(j.fita == Fita::Preso && j.motivo == AGUA_);
        assert_eq!(j.acao(1), nao::PRESO);
        j.segura(true, false); j.segura(false, false);
        for _ in 0..200 { tique(&mut j); }
        assert!(j.fita == Fita::Parada && j.est.chao && j.est.t > 0);
    }

    #[test]
    fn laser_grava_e_reabre_antes_dele() {
        let n = FASES.iter().position(|f| f.objs.iter().any(|o| matches!(o, Obj::Laser(..))) && matches!(f.solucao[0].last(), Some(Ato::Ir(..)))).unwrap();
        let mut j = novo(n);
        let x = grava(&mut j, 0, None); zera(&mut j);
        assert_eq!(j.ecos.len(), 1);
        j.segura(true, false); j.segura(false, false);
        for _ in 0..90 { tique(&mut j); }
        assert!(j.fita == Fita::Parada && j.ecos.is_empty());
        assert_eq!(j.est.t, x.len() - 1 - 45);
        assert_eq!(foto(&j.est), x[j.est.t]);
    }

    #[test]
    fn sem_vaga_o_fim_da_fita_nao_joga_fora() {
        let mut j = novo(0);
        for _ in 0..FASES[0].limite { grava(&mut j, 0, None); zera(&mut j); }
        j.segura(false, true);
        for _ in 0..1000 { tique(&mut j); }
        assert!(j.fita == Fita::Preso && j.motivo == TEMPO_ && j.est.t == TICKS);
        assert_eq!(j.acao(4), 0); zera(&mut j);
        assert_eq!(j.ecos.len(), FASES[0].limite);
    }

    #[test]
    fn acelerar_da_no_mesmo_lugar() {
        let (mut a, mut b) = (novo(0), novo(0));
        b.segura(false, true);
        for j in [&mut a, &mut b] { j.ent = [0.6, 0.2, 0.0]; while j.est.t < 99 { j.quadro(DT, ASP); } }
        let (h, k) = (foto(&a.hist[99]), foto(&b.hist[99]));
        assert_eq!(h, k);
    }

    #[test]
    fn ver_a_solucao_nao_apaga_a_partida() {
        let mut j = novo(0);
        grava(&mut j, 0, None); zera(&mut j);
        j.ent = [1.0, 0.0, 0.0]; for _ in 0..40 { tique(&mut j); }
        let (e, t) = (foto(&j.est), j.est.t);
        j.espia(true); for _ in 0..1500 { tique(&mut j); }
        j.espia(false);
        assert!(!j.demo && j.ecos.len() == 1 && j.fita == Fita::Parada && j.est.t == t);
        assert_eq!(foto(&j.est), e);
    }
}
