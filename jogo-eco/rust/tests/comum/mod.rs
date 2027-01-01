//! Ferramentas dos testes: gravar com o robô e explorar caminhos como quem procura furo.
#![allow(dead_code)]
use eco::{contas::V, fases::*, mundo::*};
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};

/// Roda uma lista de atos. Devolve a trilha, como acabou e quantos passos levou.
pub fn grava(f: &Fase, ecos: &[Trilha], atos: &[Ato]) -> (Trilha, Fim, usize) {
    let (mut s, mut r, mut t) = (Estado::novo(f), Robo::default(), vec![Estado::novo(f).quadro()]);
    while s.t < TICKS {
        let (e, fim) = r.decide(atos, &s);
        if fim && s.chao { return (t, Fim::Nada, s.t); }
        let o = s.passo(f, ecos, e);
        t.push(s.quadro());
        if o != Fim::Nada { return (t, o, s.t); }
    }
    (t, Fim::Nada, s.t)
}
/// Roda a solução inteira. Cada eco precisa ficar guardado e a última gravação precisa sair.
pub fn resolve(f: &Fase, solucao: &[Vec<Ato>]) -> Result<Vec<f32>, String> {
    let (mut ecos, mut tempos) = (vec![], vec![]);
    for (k, a) in solucao.iter().enumerate() {
        let (t, fim, dur) = grava(f, &ecos, a);
        let (ultimo, s) = (k + 1 == solucao.len(), dur as f32 / 60.0);
        if ultimo != (fim == Fim::Saida) || fim == Fim::Agua || s > 14.9 {
            return Err(format!("gravação {} acabou em {fim:?} aos {s:.2}s, em {:.2?}", k + 1, t.last().unwrap().p));
        }
        tempos.push(s);
        ecos.push(t);
    }
    Ok(tempos)
}
pub fn solucao(f: &Fase) -> Vec<Vec<Ato>> { f.solucao.iter().map(|a| a.to_vec()).collect() }
pub fn parado(p: V) -> Trilha { vec![Quadro { p, ..Default::default() }] }

/// Embaralhador simples e rápido para chaves de 64 bits.
#[derive(Default)]
pub struct Mistura(u64);
impl Hasher for Mistura {
    fn finish(&self) -> u64 { self.0 }
    fn write(&mut self, _: &[u8]) { unreachable!() }
    fn write_u64(&mut self, v: u64) { let h = v.wrapping_mul(0x9E37_79B9_7F4A_7C15); self.0 = h ^ (h >> 29); }
}
pub type Vistos = HashSet<u64, BuildHasherDefault<Mistura>>;

/// Casas por unidade e passos por decisão: o fino procura furos de destreza, o grosso cabe em milhares de combinações.
#[derive(Clone, Copy, PartialEq)]
pub enum Malha { Fina, Grossa }

fn chave(n: &Estado, m: Malha, epoca: u16) -> u64 {
    let mut k = 0u64;
    let mut poe = |v: f32, n: u32| { k = (k << n) | (v.round().max(0.0) as u64).min((1 << n) - 1); };
    let (p, c) = (n.p, if m == Malha::Fina { 4.0 } else { 2.5 });
    poe((p[0] + 2.0) * c, 7); poe((p[2] + 3.0) * c, 6); poe((p[1] + 1.0) * c, 6);
    poe((n.v[1] + 10.0) * 0.8, 4);
    if m == Malha::Fina || !n.chao { poe((n.v[0] + 4.2) * 0.3, 2); poe((n.v[2] + 4.2) * 0.3, 2); }
    for i in 0..8 { poe(n.anda[i] * 3.0, 2); }
    for c in 0..3 { poe(n.canal[c] as u32 as f32, 1); }
    poe((n.timer[0] / 20) as f32, 4);
    // no alto de um pulo e de pé na mesma altura são coisas diferentes
    poe(n.chao as u32 as f32, 1);
    poe(epoca as f32, 7);
    k
}

/// Divide os 15 segundos em épocas: o mundo só muda quando um canal muda ou um eco se mexe.
/// Dentro de uma época o relógio não importa, e isso poupa quase todo o trabalho.
fn epocas(f: &Fase, ecos: &[Trilha], m: Malha) -> Vec<u16> {
    let fatia = if m == Malha::Fina { 15 } else { 60 };
    let (mut s, mut r, mut n, mut mexendo) = (Estado::novo(f), vec![0u16], 0u16, 0);
    let mut antes = s.canal;
    while s.t < TICKS {
        s.passo(f, ecos, Entrada::default());
        let anda = ecos.iter().any(|e| { let (a, b) = (em(e, s.t - 1).p, em(e, s.t).p); a != b });
        mexendo = if anda { mexendo + 1 } else if mexendo > 0 { n += 1; 0 } else { 0 };
        if s.canal != antes || mexendo % fatia == 1 { n += 1; antes = s.canal; }
        r.push(n);
    }
    r
}

/// Um lugar onde uma gravação pode acabar, com o caminho mais direto até ele.
#[derive(Clone)]
pub struct Parada { pub e: Estado, pub laser: bool, pub trilha: Trilha }
/// Se passa, a última parada é a saída, com o caminho até ela.
pub struct Achado { pub passa: bool, pub paradas: Vec<Parada> }
struct No { e: Estado, pai: usize, quadros: (usize, usize) }

/// Na malha grossa só se pula onde o pulo muda algo: perto de desnível, vão, eco, portão, laser, ponte ou elevador.
fn vale_pular(f: &Fase, ecos: &[Trilha], s: &Estado) -> bool {
    let (x, z) = (s.p[0].round() as i32, s.p[2].round() as i32);
    let (w, h) = f.tamanho();
    (x - 3..=x + 3).any(|a| (z - 3..=z + 3).any(|b| a >= 0 && b >= 0 && a < w && b < h && f.altura(a, b) != s.p[1]))
        || ecos.iter().any(|t| { let p = em(t, s.t + 20).p; (p[0] - s.p[0]).abs() < 3.0 && (p[2] - s.p[2]).abs() < 3.0 })
        || f.objs.iter().any(|o| match *o {
            Obj::PortaoX(a, ..) | Obj::Laser(a, ..) | Obj::Receptor(a, ..) => (a - s.p[0]).abs() < 2.5,
            Obj::Elevador(a, b, ..) => (a - s.p[0]).abs() < 3.0 && (b - s.p[2]).abs() < 3.0,
            _ => false,
        })
}

/// Explora tudo o que dá para alcançar com estes ecos, a partir de um estado. Não é prova matemática:
/// lugares e velocidades parecidos contam como um só.
/// Malha fina: oito direções, parado e pulo, de 0,1 em 0,1 segundo. Malha grossa: passos de 0,17 s e pulos inteiros.
pub fn explora_de(f: &Fase, ecos: &[Trilha], m: Malha, inicio: Estado) -> Achado {
    let tique = if m == Malha::Fina { 6 } else { 10 };
    let epoca = epocas(f, ecos, m);
    let dirs: Vec<(f32, f32)> = (0..8).map(|k| { let a = k as f32 * 0.7853982; (a.cos(), a.sin()) }).chain([(0.0, 0.0)]).collect();
    let (mut vistos, mut lugares, mut fitas) = (Vistos::default(), HashSet::new(), vec![]);
    let mut nos = vec![No { e: inicio, pai: 0, quadros: (0, 0) }];
    let (mut passa, mut fins, mut i) = (false, vec![], 0);
    while i < nos.len() && !passa {
        let s = nos[i].e;
        let mut anota = |n: Estado, fim: Fim, q: &[Quadro]| {
            passa |= fim == Fim::Saida;
            let p = n.p;
            let lugar = ((p[0] * 2.0).round() as i32, (p[1] * 2.0).round() as i32, (p[2] * 2.0).round() as i32, fim == Fim::Laser);
            if passa && fim != Fim::Saida { return; }
            let parada = fim == Fim::Saida || (n.chao || fim == Fim::Laser) && lugares.insert(lugar);
            // abaixo do piso mais baixo não há mais onde pousar
            let segue = fim == Fim::Nada && p[1] > -0.15 && vistos.insert(chave(&n, m, epoca[n.t]));
            if !parada && !segue { return; }
            let a = fitas.len();
            if m == Malha::Grossa { fitas.extend_from_slice(q); }
            if parada { fins.push((n, fim == Fim::Laser, i, (a, fitas.len()))); }
            if segue { nos.push(No { e: n, pai: i, quadros: (a, fitas.len()) }); }
        };
        let mut q: Vec<Quadro> = Vec::with_capacity(TICKS);
        // repete uma entrada por n passos, ou até a condição parar
        let roda = |n: &mut Estado, q: &mut Vec<Quadro>, ate: usize, e: &dyn Fn(&Estado) -> Entrada, para: &dyn Fn(&Estado) -> bool| {
            for _ in 0..ate {
                if n.t >= TICKS { break; }
                let c = e(n);
                let fim = n.passo(f, ecos, c);
                q.push(n.quadro());
                if fim != Fim::Nada { return fim; }
                if para(n) { break; }
            }
            Fim::Nada
        };
        if s.chao {
            // esperar parado até o mundo mudar
            let (mut n, e0) = (s, epoca[s.t]);
            let fim = roda(&mut n, &mut q, TICKS, &|_| Entrada::default(), &|n| epoca[n.t] != e0);
            if n.t < TICKS || fim != Fim::Nada { anota(n, fim, &q); }
        }
        let pula = vale_pular(f, ecos, &s);
        for d in &dirs {
            let e = |pulo| Entrada { x: d.0, z: d.1, pulo };
            if m == Malha::Fina {
                // o pulo cheio vai primeiro, para não ser confundido com um pulo cortado
                for pulo in [true, false] {
                    // no ar, apertar pulo de novo não muda nada além de segurar a subida
                    if pulo && !s.chao && s.v[1] <= 0.0 { continue; }
                    let mut n = s;
                    let fim = roda(&mut n, &mut q, tique, &|_| e(pulo), &|_| false);
                    anota(n, fim, &[]);
                }
                continue;
            }
            // malha grossa: anda um pouco, ou pula (parado ou embalado, com ou sem frear no alto) até pousar
            q.clear();
            let mut n = s;
            let fim = roda(&mut n, &mut q, tique, &|_| e(false), &|_| false);
            anota(n, fim, &q);
            if !pula { continue; }
            let andou = q.len();
            for embalo in [false, true] {
                let base = if embalo { n } else { s };
                if !base.chao || embalo && fim != Fim::Nada { continue; }
                for freia in [false, true] {
                    q.truncate(if embalo { andou } else { 0 });
                    let mut n = base;
                    let fim = roda(&mut n, &mut q, TICKS,
                        &|n| if freia && !n.chao && n.v[1] < 3.0 { Entrada::default() } else { e(n.v[1] > 0.0 || n.chao) },
                        &|n| n.chao || n.p[1] < -0.15);
                    anota(n, fim, &q);
                    if !embalo { q.clear(); let mut m = s; roda(&mut m, &mut q, tique, &|_| e(false), &|_| false); }
                }
            }
        }
        i += 1;
    }
    let paradas = fins.into_iter().map(|(e, laser, mut pai, q)| {
        let mut partes = vec![q];
        while pai != 0 { partes.push(nos[pai].quadros); pai = nos[pai].pai; }
        Parada { e, laser, trilha: partes.iter().rev().flat_map(|(a, b)| fitas[*a..*b].iter().copied()).collect() }
    }).collect();
    Achado { passa, paradas }
}
pub fn explora(f: &Fase, ecos: &[Trilha], m: Malha) -> Achado {
    let inicio = Estado::novo(f);
    let mut a = explora_de(f, ecos, m, inicio);
    for p in &mut a.paradas { p.trilha.insert(0, inicio.quadro()); }
    a
}

/// Divide o trabalho em duas linhas de execução e junta as respostas.
pub fn em_dupla<T: Sync, S: Send>(l: &[T], faz: impl Fn(&T) -> Option<S> + Sync) -> Vec<S> {
    let fila = std::sync::atomic::AtomicUsize::new(0);
    std::thread::scope(|e| {
        let t: Vec<_> = (0..2).map(|_| e.spawn(|| {
            let mut r = vec![];
            while let Some(i) = l.get(fila.fetch_add(1, std::sync::atomic::Ordering::Relaxed)) { r.extend(faz(i)); }
            r
        })).collect();
        t.into_iter().flat_map(|t| t.join().unwrap()).collect()
    })
}
/// `FATIA=2/5` roda só a segunda de cinco partes, para caber em máquina ocupada.
pub fn fatia<T>(l: Vec<T>) -> Vec<T> {
    let Some((k, n)) = std::env::var("FATIA").ok().and_then(|v| v.split_once('/').map(|(a, b)| (a.parse::<usize>().unwrap(), b.parse::<usize>().unwrap()))) else { return l };
    l.into_iter().enumerate().filter(|(i, _)| i % n == k % n).map(|(_, v)| v).collect()
}
pub fn escolhidas() -> Vec<usize> {
    match std::env::var("FASE").ok().and_then(|v| v.parse::<usize>().ok()) { Some(n) => vec![n - 1], None => (0..FASES.len()).collect() }
}
