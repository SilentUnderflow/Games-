//! Prova que cada fase tem solução, que ela aguenta atrasos e que não dá para terminar sem usar ecos.
mod comum;
use comum::*;
use eco::fases::*;

#[test]
fn todas_tem_solucao() {
    let mut ruins = 0;
    for (n, f) in FASES.iter().enumerate() {
        assert!(f.meta == f.solucao.len() - 1 && f.meta <= f.limite && f.limite <= 4 && f.objs.len() <= 8);
        let (w, h) = f.tamanho();
        assert!(w <= 21 && h <= 7 && f.mapa.iter().all(|l| l.len() as i32 == w), "mapa da fase {}", n + 1);
        match resolve(f, &solucao(f)) {
            Ok(t) => {
                let par = t.last().unwrap() * 1.35;
                let ok = t.iter().all(|s| *s <= 11.0) && (f.tempo - par).abs() <= 0.5;
                println!("fase {:2}: {t:.2?} tempo {} (1,35x = {par:.1}){}", n + 1, f.tempo, if ok { "" } else { "  <<< RUIM" });
                ruins += !ok as u32;
            }
            Err(e) => { println!("fase {:2}: {e}  <<< RUIM", n + 1); ruins += 1; }
        }
    }
    assert_eq!(ruins, 0);
}

/// Cada gravação começa 0,5 s depois, e cada espera dura 0,5 s a mais: uma de cada vez e todas juntas.
#[test]
fn aguenta_atrasos() {
    let mais = |a: &Ato| if let Ato::Ate(t) = a { Ato::Ate(t + 0.5) } else { *a };
    let (mut ruins, mut casos) = (0, 0);
    for (n, f) in FASES.iter().enumerate() {
        let base = solucao(f);
        let mut provas = vec![("todas as esperas".to_string(), base.iter().map(|l| l.iter().map(mais).collect()).collect::<Vec<Vec<Ato>>>())];
        for k in 0..base.len() {
            let mut s = base.clone();
            s[k].insert(0, Ato::Ate(0.5));
            provas.push((format!("começo da gravação {}", k + 1), s));
            for i in 0..base[k].len() {
                if matches!(base[k][i], Ato::Ate(_)) {
                    let mut s = base.clone();
                    s[k][i] = mais(&base[k][i]);
                    provas.push((format!("gravação {}, ato {}", k + 1, i + 1), s));
                }
            }
        }
        for (nome, s) in provas {
            casos += 1;
            if let Err(e) = resolve(f, &s) { println!("fase {}: atraso em {nome}: {e}", n + 1); ruins += 1; }
        }
    }
    println!("{casos} atrasos testados, {ruins} ruins");
    assert_eq!(ruins, 0);
}

#[test]
fn sem_eco_nao_passa() {
    let furos = em_dupla(&escolhidas(), |&n| {
        let i = std::time::Instant::now();
        let a = explora(&FASES[n], &[], Malha::Fina);
        println!("fase {:2}: sem eco passa={}, {} lugares, {:.2?}", n + 1, a.passa, a.paradas.len(), i.elapsed());
        a.passa.then_some(n + 1)
    });
    assert!(furos.is_empty(), "passam sem eco: {furos:?}");
}

/// Confere o próprio explorador: com os ecos da solução ele precisa achar a saída sozinho.
fn acha(m: Malha) {
    let perdidas = em_dupla(&escolhidas(), |&n| {
        let f = &FASES[n];
        let mut ecos = vec![];
        for a in &f.solucao[..f.meta] { let t = grava(f, &ecos, a).0; ecos.push(t); }
        let i = std::time::Instant::now();
        let passa = explora(f, &ecos, m).passa;
        println!("fase {:2}: achou={passa} em {:.2?}", n + 1, i.elapsed());
        (!passa).then_some(n + 1)
    });
    assert!(perdidas.is_empty(), "o explorador não achou a saída em {perdidas:?}");
}
#[test]
fn malha_grossa_acha_a_saida() { acha(Malha::Grossa) }
#[test]
#[ignore = "uns cinco minutos; use FASE=n para uma só"]
fn malha_fina_acha_a_saida() { acha(Malha::Fina) }

/// dados.js tem um texto para cada fase, com id que não se repete.
#[test]
fn textos_acompanham_as_fases() {
    let t = include_str!("../../dados.js");
    let ids: Vec<&str> = t.split("{ id: '").skip(1).map(|p| p.split('\'').next().unwrap()).collect();
    assert_eq!(ids.len(), FASES.len());
    assert_eq!(ids.iter().collect::<std::collections::HashSet<_>>().len(), ids.len());
    assert_eq!(t.matches("dicas: [").count(), FASES.len());
}
