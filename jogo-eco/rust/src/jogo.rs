//! Andamento da partida: gravar, rebobinar, repetir, vencer.
use crate::cena::*;
use crate::contas::*;
use crate::fases::*;
use crate::malha::Vert;
use crate::modelos::*;
use crate::mundo::*;

#[derive(Clone, Copy, PartialEq)]
pub enum Fita { Espera, Grava, Desliga, Rebobina, Venceu }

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
    // saída para o JavaScript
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
            lib: (m.v, m.i, faixas), niv: (n.v, n.i), n: 0, demo: false, est: e, antes: e.quadro(), ecos: vec![], atual: vec![], velha: vec![],
            fita: Fita::Espera, relogio: 0.0, acumulo: 0.0, tempo: 0.0, robo: Robo::default(), atos: 0, ent: [0.0; 3], mira: None, modo: 1, area: (0.2, 0.74, 0.92),
            cam: Camera { yaw: 0.5, tomba: 0.3, dist: 30.0, c: [0.0; 3] }, cam_nova: true, retrato: false, fora: Fim::Nada,
            faiscas: vec![], onda: None, sorte: 7, eventos: 0, inst: vec![], lotes: vec![], cena: [0.0; 64], hud: [0.0; 24],
        }
    }
    fn f(&self) -> &'static Fase { &FASES[self.n] }

    pub fn carrega(&mut self, n: usize, demo: bool) {
        let troca = n != self.n;
        self.n = n.min(FASES.len() - 1);
        self.demo = demo;
        if troca { let m = nivel(self.f()); self.niv = (m.v, m.i); self.cam_nova = true; }
        self.ecos.clear();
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
        self.robo = Robo::default();
        self.fita = Fita::Espera;
        self.relogio = 0.0;
        self.acumulo = 0.0;
    }
    fn rebobina(&mut self) {
        self.velha = std::mem::take(&mut self.atual);
        self.fita = Fita::Rebobina;
        self.relogio = 0.0;
        self.eventos |= ev::REBOBINA;
    }
    fn encerra(&mut self, guarda: bool) {
        if guarda {
            if self.ecos.len() < self.f().limite {
                self.ecos.push(self.atual.clone());
                self.eventos |= ev::GRAVOU;
                if self.demo { self.atos += 1; }
            } else { self.eventos |= ev::CHEIO; }
        }
        self.rebobina();
    }

    /// 1 gravar eco, 2 apagar o último, 3 apagar todos, 4 recomeçar só esta gravação
    pub fn acao(&mut self, a: u32) {
        if self.demo || self.fita == Fita::Venceu || self.fita == Fita::Rebobina { return; }
        match a {
            1 if self.fita == Fita::Grava => {
                if self.ecos.len() >= self.f().limite { self.eventos |= ev::CHEIO; }
                else if self.est.t > 12 { self.fita = Fita::Desliga; }
            }
            2 if !self.ecos.is_empty() => { self.ecos.pop(); self.eventos |= ev::APAGOU; self.rebobina(); }
            3 => { self.ecos.clear(); self.eventos |= ev::APAGOU; self.rebobina(); }
            4 if self.fita != Fita::Espera => self.rebobina(),
            _ => {}
        }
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
            Fita::Espera => {
                let vai = if self.demo { self.relogio > 0.7 } else { e.pulo || e.x.abs() + e.z.abs() > 0.15 };
                if !vai { return; }
                self.fita = Fita::Grava;
                self.eventos |= ev::INICIO;
            }
            Fita::Grava | Fita::Desliga => {}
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
                self.fita = Fita::Desliga;
            }
            Fim::Agua => {
                self.eventos |= ev::AGUA;
                self.onda = Some(([p[0], AGUA + 0.03, p[2]], 0.0));
                self.solta([p[0], AGUA, p[2]], 16, 3.5, [0.9, 0.97, 1.0]);
                self.encerra(false);
            }
            _ => if self.est.t >= TICKS { self.eventos |= ev::TEMPO; self.encerra(true); }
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

    pub fn quadro(&mut self, dt: f32, aspecto: f32) {
        let dt = dt.min(0.1);
        self.tempo += dt;
        self.retrato = aspecto < 0.9;
        if self.modo != 3 {
            self.relogio += dt;
            self.acumulo += dt;
            while self.acumulo >= 1.0 / 60.0 { self.acumulo -= 1.0 / 60.0; self.tique(aspecto); }
            if self.fita == Fita::Rebobina && self.relogio > 0.65 {
                self.velha.clear();
                self.recomeca();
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
            a.yaw = -0.5 + 0.14 * (self.tempo * 0.11).sin();
            a.tomba = 0.26;
            a.enquadra(f, aspecto, 0.92, 0.9);
            // em tela larga a fase vai para a direita, ao lado do título
            if !self.retrato { a.dist *= 1.08; a.c = sub(a.c, vez(a.eixos().0, a.dist * (FOV / 2.0).tan() * aspecto * 0.2)); }
        } else {
            a.enquadra(f, aspecto, self.area.2, self.area.1);
            a.c = sub(a.c, vez(a.eixos().1, a.dist * (FOV / 2.0).tan() * self.area.0));
            if self.fita == Fita::Venceu && !self.demo {
                let k = suave(self.relogio / 1.6);
                a.c = mistura(a.c, soma(self.est.p, [0.0, 0.8, 0.0]), 0.75 * k);
                a.dist = lerp(a.dist, 9.0, 0.8 * k);
                a.tomba = lerp(a.tomba, 0.32, k);
            }
        }
        if self.cam_nova {
            self.cam = a;
            if self.modo != 1 { self.cam.tomba = 0.3; self.cam.yaw -= 0.7; self.cam.dist *= 1.15; }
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
        let sol = uni([[-0.42, 0.85, 0.38], [-0.7, 0.62, 0.3], [-0.35, 0.8, 0.5]][self.n / 4]);
        let luz = mul(&orto(raio, raio, 1.0, 60.0), &olha(soma(meio, vez(sol, 30.0)), meio));
        self.cena[..16].copy_from_slice(&self.cam.vista(aspecto));
        self.cena[16..32].copy_from_slice(&luz);
        let o = self.cam.olho();
        self.cena[32..35].copy_from_slice(&o);
        self.cena[35] = self.tempo;
        self.cena[36..39].copy_from_slice(&sol);
        self.cena[39] = AGUA;
        self.cena[40] = (self.n / 4) as f32;
        let alvo = if self.fita == Fita::Rebobina { 1.0 - (self.relogio / 0.65 * 2.0 - 1.0).abs() } else { 0.0 };
        self.cena[41] = alvo;
        self.cena[42..45].copy_from_slice(&meio);

        let reb = self.fita == Fita::Rebobina;
        let hud = &mut self.hud;
        hud[0] = match self.fita { Fita::Espera => 0.0, Fita::Grava => 1.0, Fita::Desliga => 2.0, Fita::Rebobina => 3.0, Fita::Venceu => 4.0 };
        hud[1] = if reb { self.velha.len() as f32 * (1.0 - suave(self.relogio / 0.6)) } else { self.est.t as f32 };
        hud[2] = self.ecos.len() as f32;
        hud[3] = f.limite as f32;
        hud[4] = f.meta as f32;
        hud[5] = f.tempo;
        hud[6] = self.relogio;
        hud[7] = if self.fita == Fita::Grava { self.acumulo } else { 0.0 };
        for k in 0..4 { hud[8 + k] = self.ecos.get(k).map_or(0.0, |e| e.len() as f32); }
        hud[12..15].copy_from_slice(&self.est.p);
    }
}
