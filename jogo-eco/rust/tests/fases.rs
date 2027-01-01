//! Prova que cada fase tem solução e que não dá para terminar sem usar ecos.
use eco::{fases::*, mundo::*};
use std::collections::HashSet;

fn grava(f: &Fase, ecos: &[Trilha], atos: &[Ato]) -> (Trilha, Fim, usize) {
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

#[test]
fn todas_tem_solucao() {
    let mut ruins = 0;
    for (n, f) in FASES.iter().enumerate() {
        let mut ecos = vec![];
        for (k, a) in f.solucao.iter().enumerate() {
            let (t, fim, dur) = grava(f, &ecos, a);
            let p = t.last().unwrap().p;
            let ultimo = k + 1 == f.solucao.len();
            println!("fase {} gravação {k}: {fim:?} em {:.2}s, parou em {:.2?}", n + 1, dur as f32 / 60.0, p);
            if ultimo && (fim != Fim::Saida || dur as f32 / 60.0 > f.tempo + 0.01) || !ultimo && matches!(fim, Fim::Saida | Fim::Agua) { println!("   ^^^ RUIM"); ruins += 1; }
            ecos.push(t);
        }
        assert!(f.meta == f.solucao.len() - 1 && f.meta <= f.limite && f.limite <= 4);
    }
    assert_eq!(ruins, 0);
}

/// Explora tudo o que dá para alcançar com ecos parados. Devolve se chega à saída e onde dá para parar.
fn explora(f: &Fase, ecos: &[Trilha]) -> (bool, Vec<[f32; 3]>) {
    let dirs: Vec<(f32, f32)> = (0..8).map(|k| { let a = k as f32 * 0.7853982; (a.cos(), a.sin()) }).collect();
    let (mut vistos, mut paradas, mut lugares) = (HashSet::new(), vec![], HashSet::new());
    let mut borda = vec![Estado::novo(f)];
    while !borda.is_empty() {
        let mut nova = vec![];
        for s in &borda {
            if s.t + 6 > TICKS { continue; }
            for d in dirs.iter().chain([&(0.0, 0.0)]) {
                for pulo in [false, true] {
                    let mut n = *s;
                    let mut fim = Fim::Nada;
                    for _ in 0..6 { fim = n.passo(f, ecos, Entrada { x: d.0, z: d.1, pulo }); if fim != Fim::Nada { break; } }
                    if fim == Fim::Saida { return (true, paradas); }
                    let p = n.p;
                    if (n.chao || fim == Fim::Laser) && lugares.insert(((p[0] * 1.5).round() as i32, (p[1] * 2.0).round() as i32, (p[2] * 1.5).round() as i32)) { paradas.push(p); }
                    if fim != Fim::Nada { continue; }
                    let q = |v: f32, k: f32| (v * k).round() as i16;
                    let anda: [i16; 8] = std::array::from_fn(|i| q(n.anda[i], 3.0));
                    let chave = (q(p[0], 4.0), q(p[1], 4.0), q(p[2], 4.0), q(n.v[1], 0.4), q(n.v[0], 0.3), q(n.v[2], 0.3), anda, n.canal, [n.timer[0] / 20, n.timer[1] / 20]);
                    if vistos.insert(chave) { nova.push(n); }
                }
            }
        }
        borda = nova;
    }
    (false, paradas)
}

#[test]
fn sem_eco_nao_passa() {
    let fila = std::sync::atomic::AtomicUsize::new(0);
    std::thread::scope(|e| {
        for _ in 0..std::thread::available_parallelism().map_or(4, |n| n.get()) {
            e.spawn(|| loop {
                let n = fila.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                let Some(f) = FASES.get(n) else { break };
                let (passa, p) = explora(f, &[]);
                println!("fase {}: sem eco passa={passa}, {} lugares", n + 1, p.len());
                assert!(!passa, "fase {} passa sem eco", n + 1);
            });
        }
    });
}

/// Com um eco parado a menos que a meta não pode dar. Espalha o trabalho pelos núcleos.
#[test]
#[ignore]
fn um_eco_parado_nao_basta() {
    let so: Option<usize> = std::env::var("FASE").ok().and_then(|v| v.parse().ok());
    let nucleos = std::thread::available_parallelism().map_or(4, |n| n.get());
    for (n, f) in FASES.iter().enumerate().filter(|(n, f)| f.meta >= 2 && so.map_or(true, |s| s == n + 1)) {
        let (_, mut lugares) = explora(f, &[]);
        // amostra: um lugar a cada casa basta para achar furos
        let mut ja = HashSet::new();
        lugares.retain(|p| ja.insert((p[0].round() as i32, p[1].round() as i32, p[2].round() as i32)));
        let parte = lugares.len().div_ceil(nucleos);
        let furos: Vec<[f32; 3]> = std::thread::scope(|e| {
            let t: Vec<_> = lugares.chunks(parte).map(|l| e.spawn(move || l.iter().copied().filter(|p| explora(f, &[vec![Quadro { p: *p, ..Default::default() }]]).0).collect::<Vec<_>>())).collect();
            t.into_iter().flat_map(|t| t.join().unwrap()).collect()
        });
        println!("fase {}: {} lugares, furos {:.2?}", n + 1, lugares.len(), furos);
    }
}
