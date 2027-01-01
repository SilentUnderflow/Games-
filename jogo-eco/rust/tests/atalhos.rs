//! Procura atalhos: tenta passar com menos ecos, ou com ecos mais simples, do que a descoberta pede.
//! Passar em todos mostra que a busca não achou atalho, não que nenhum exista: a malha é uma amostra.
//! Usa a malha grossa de `comum`, a mesma que acha sozinha a saída das 18 fases com os ecos certos.
//! Os demorados ficam de fora do comum: `FASE=16 cargo test --release --test atalhos -- --ignored --nocapture`.
mod comum;
use comum::*;
use eco::{fases::*, mundo::*};
use std::collections::HashSet;

/// Um eco só muda o mundo se pisa em algo, para no laser, flutua, ou serve de degrau perto de muro ou vão.
fn serve(f: &Fase, p: &Parada) -> bool {
    let q = p.e.p;
    let (x, z) = (q[0].round() as i32, q[2].round() as i32);
    let perto = |a: f32, b: f32| (q[0] - a).abs() < 0.5 && (q[2] - b).abs() < 0.5;
    p.laser || q[1] > f.altura(x, z) + 0.05
        || f.objs.iter().any(|o| match *o {
            Obj::Placa(a, b, _) | Obj::PlacaDupla(a, b, _) | Obj::Botao(a, b, _, _) | Obj::Elevador(a, b, ..) => perto(a, b),
            _ => false,
        })
        || [-1, 1].iter().any(|d| { let h = f.altura(x + d, z); h > q[1] + 1.25 || h == VAZIO && x + d > 0 && x + d < f.tamanho().0 })
}
/// Um lugar útil por casa e meia altura, mais um lugar neutro qualquer.
fn uteis(f: &Fase, l: Vec<Parada>) -> Vec<Parada> {
    let mut ja = HashSet::new();
    let mut r: Vec<Parada> = l.into_iter().filter(|p| serve(f, p))
        .filter(|p| { let q = p.e.p; 
            // no laser o que conta é de onde a sombra começa: uma amostra a cada duas casas basta
            ja.insert(if p.laser { (-9, 0, (q[2] / 2.0).round() as i32, q[0].round() as i32) } else { (q[0].round() as i32, (q[1] * 2.0).round() as i32, q[2].round() as i32, 99) }) }).collect();
    let e = Estado::novo(f);
    r.push(Parada { e, laser: false, trilha: vec![e.quadro()] });
    r
}
/// Todos os ecos de uma parada, direto, e de duas: vai a A, fica até a hora T e segue para B.
fn agendas(f: &Fase, ecos: &[Trilha], horas: &[f32]) -> Vec<Trilha> {
    let um = uteis(f, explora(f, ecos, Malha::Grossa).paradas);
    let mut r: Vec<Trilha> = um.iter().map(|p| p.trilha.clone()).collect();
    let pares: Vec<(&Parada, f32)> = um.iter().filter(|a| !a.laser).flat_map(|a| horas.iter().map(move |h| (a, *h))).collect();
    r.extend(em_dupla(&pares, |(a, h)| {
        let (mut s, mut t, ate) = (a.e, a.trilha.clone(), (h * 60.0) as usize);
        if s.t > ate { return None; }
        while s.t < ate && s.passo(f, ecos, Entrada::default()) == Fim::Nada { t.push(s.quadro()); }
        if s.t < ate { return None; }
        Some(uteis(f, explora_de(f, ecos, Malha::Grossa, s).paradas).iter().map(|b| t.iter().chain(&b.trilha).copied().collect()).collect::<Vec<Trilha>>())
    }).into_iter().flatten());
    r
}
/// Pisar e sair já é agenda, mesmo de passagem: alguma placa ligou e desligou por causa deste eco.
fn pisou_e_saiu(f: &Fase, t: &Trilha) -> bool {
    let (mut s, mut antes) = (Estado::novo(f), [false; 3]);
    let luz = f.objs.iter().find_map(|o| if let Obj::Receptor(.., c) = o { Some(*c) } else { None });
    (0..t.len() + 2).any(|_| {
        s.passo(f, std::slice::from_ref(t), Entrada::default());
        let caiu = (0..3).any(|c| antes[c] && !s.canal[c] && Some(c) != luz);
        antes = s.canal;
        caiu
    })
}
fn resumo(t: &Trilha) -> String {
    let mut r = String::new();
    let mut i = 0;
    while i < t.len() {
        let mut j = i;
        while j + 1 < t.len() && t[j + 1].p == t[i].p { j += 1; }
        if j > i + 20 || j + 1 == t.len() { r += &format!(" {:.1?} de {:.1}s", t[i].p, i as f32 / 60.0); }
        i = j + 1;
    }
    r
}
/// Tenta passar. Se der, descreve os ecos e onde a pessoa esteve a cada meio segundo.
fn tenta(f: &Fase, ecos: &[Trilha]) -> Option<String> {
    let a = explora(f, ecos, Malha::Grossa);
    if !a.passa { return None; }
    let t = &a.paradas.last().unwrap().trilha;
    Some(format!("ecos:{} | pessoa:{}", ecos.iter().map(resumo).collect::<Vec<_>>().join(" +"),
        t.iter().step_by(30).chain(t.last()).map(|q| format!(" {:.1?}", q.p)).collect::<String>()))
}
fn confere(nome: &str, n: usize, total: usize, furos: Vec<String>) {
    println!("fase {:2}: {nome}: {total} tentativas, {} furos", n + 1, furos.len());
    for f in furos.iter().take(6) { println!("     {f}"); }
    assert!(furos.is_empty(), "fase {} tem atalho", n + 1);
}

/// Fases de um eco só em que a descoberta é a agenda: um eco que vai direto e fica parado não pode bastar.
#[test]
fn eco_parado_nao_basta() {
    for n in [4, 5, 6, 7, 8, 12] {
        let f = &FASES[n];
        let l: Vec<Parada> = uteis(f, explora(f, &[], Malha::Grossa).paradas).into_iter()
            // na Última luz, demorar mais de 1,5 s para encostar já é a descoberta
            .filter(|p| !pisou_e_saiu(f, &p.trilha) && !(n == 7 && p.laser && p.e.t > 90)).collect();
        let furos = em_dupla(&l, |p| tenta(f, &[p.trilha.clone()]));
        confere("um eco direto e parado", n, l.len(), furos);
    }
}

/// Tirando qualquer um dos ecos da solução, os outros não bastam, faça a pessoa o que fizer.
#[test]
fn todo_eco_da_solucao_faz_falta() {
    let casos: Vec<(usize, usize)> = (0..FASES.len()).filter(|n| FASES[*n].meta >= 2).flat_map(|n| (0..FASES[n].meta).map(move |k| (n, k))).collect();
    let furos = em_dupla(&casos, |&(n, k)| {
        let f = &FASES[n];
        let mut ecos = vec![];
        for (i, a) in f.solucao[..f.meta].iter().enumerate().filter(|(i, _)| *i != k) {
            // os outros são gravados de novo sem ele; quem cai na água sem a ponte nem vira eco
            let (t, fim, _) = grava(f, &ecos, a);
            if fim == Fim::Agua { println!("fase {} sem o eco {}: o eco {} cai na água", n + 1, k + 1, i + 1); return None; }
            ecos.push(t);
        }
        tenta(f, &ecos).map(|r| format!("fase {} sem o eco {}: {r}", n + 1, k + 1))
    });
    println!("{} casos, furos: {furos:#?}", casos.len());
    assert!(furos.is_empty());
}

/// Fases de meta 2: um eco sozinho não basta, nem com duas tarefas marcadas.
#[test]
#[ignore = "alguns minutos no total; use FASE=n"]
fn um_eco_com_agenda_nao_basta() {
    for n in escolhidas().into_iter().filter(|n| *n > 5 && FASES[*n].meta == 2) {
        let f = &FASES[n];
        let l = agendas(f, &[], &[2.0, 5.0]);
        let (todos, l) = (l.len(), fatia(l));
        println!("fase {}: {todos} ecos possíveis, {} nesta fatia", n + 1, l.len());
        let furos = em_dupla(&l, |t| tenta(f, &[t.clone()]));
        confere("um eco com até duas tarefas", n, l.len(), furos);
    }
}

/// Fases de meta 2: dois ecos parados também não bastam onde a descoberta pede agenda.
#[test]
#[ignore = "alguns minutos no total; use FASE=n"]
fn dois_ecos_parados_nao_bastam() {
    for n in escolhidas().into_iter().filter(|n| [13, 14, 15].contains(n)) {
        let f = &FASES[n];
        let um = uteis(f, explora(f, &[], Malha::Grossa).paradas);
        let l: Vec<[Trilha; 2]> = um.iter().flat_map(|a| uteis(f, explora(f, &[a.trilha.clone()], Malha::Grossa).paradas).into_iter().map(|b| [a.trilha.clone(), b.trilha])).collect();
        let l = fatia(l);
        let furos = em_dupla(&l, |t| tenta(f, t));
        confere("dois ecos parados", n, l.len(), furos);
    }
}

/// Ecos que seguram uma placa até os 4 segundos e depois vão a qualquer outro lugar útil.
fn marcados(f: &Fase, ecos: &[Trilha]) -> Vec<Trilha> {
    let mut r = vec![];
    for a in uteis(f, explora(f, ecos, Malha::Grossa).paradas) {
        let pisa = f.objs.iter().any(|o| matches!(*o, Obj::Placa(x, z, _) | Obj::PlacaDupla(x, z, _) if (a.e.p[0] - x).abs() < 0.5 && (a.e.p[2] - z).abs() < 0.5 && !a.laser));
        if !pisa { continue; }
        let (mut s, mut t) = (a.e, a.trilha);
        while s.t < 240 && s.passo(f, ecos, Entrada::default()) == Fim::Nada { t.push(s.quadro()); }
        if s.t != 240 { continue; }
        r.extend(uteis(f, explora_de(f, ecos, Malha::Grossa, s).paradas).iter().map(|b| t.iter().chain(&b.trilha).copied().collect::<Trilha>()));
    }
    r
}

/// Fases de meta 3: dois ecos não bastam, parados ou com um deles cumprindo duas tarefas, a primeira numa placa.
/// São milhares de pares; `FATIA=k/n` espalha a amostra por todos eles.
#[test]
#[ignore = "horas no total; use FASE=n e FATIA=k/n"]
fn dois_ecos_nao_bastam() {
    for n in escolhidas().into_iter().filter(|n| *n > 5 && FASES[*n].meta == 3) {
        let f = &FASES[n];
        let diretos = |ecos: &[Trilha]| -> Vec<Trilha> { uteis(f, explora(f, ecos, Malha::Grossa).paradas).into_iter().map(|p| p.trilha).collect() };
        let um = diretos(&[]);
        let mut primeiros: Vec<(Trilha, bool)> = um.iter().map(|t| (t.clone(), true)).collect();
        primeiros.extend(marcados(f, &[]).into_iter().map(|t| (t, false)));
        let total = primeiros.len();
        // cada primeiro eco da fatia vai com todos os segundos ecos que ele permite
        let primeiros = fatia(primeiros);
        let conta = std::sync::atomic::AtomicUsize::new(0);
        let furos: Vec<String> = em_dupla(&primeiros, |(a, direto)| {
            let base = [a.clone()];
            let mut l = diretos(&base);
            if *direto { l.extend(marcados(f, &base)); }
            conta.fetch_add(l.len(), std::sync::atomic::Ordering::Relaxed);
            let r: Vec<String> = l.into_iter().filter_map(|b| tenta(f, &[a.clone(), b])).collect();
            (!r.is_empty()).then_some(r)
        }).into_iter().flatten().collect();
        println!("fase {}: {} de {total} primeiros ecos", n + 1, primeiros.len());
        confere("dois ecos, um deles com até duas tarefas", n, conta.into_inner(), furos);
    }
}
