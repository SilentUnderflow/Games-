//! Eco: parceiro de você mesmo. Regras, fases e modelos 3D em Rust; o navegador só desenha e toca o som.
pub mod cena;
pub mod contas;
pub mod fases;
pub mod jogo;
pub mod malha;
pub mod modelos;
pub mod mundo;

/// Porta de entrada para o JavaScript. O WebAssembly da página roda em uma linha só,
/// então um único jogo global basta.
mod porta {
    use crate::{fases::FASES, jogo::Jogo};
    static mut JOGO: Option<Jogo> = None;
    fn j() -> &'static mut Jogo { unsafe { (*std::ptr::addr_of_mut!(JOGO)).get_or_insert_with(Jogo::novo) } }

    #[no_mangle] pub extern "C" fn iniciar() { j(); }
    #[no_mangle] pub extern "C" fn carregar(n: u32, demo: u32) { j().carrega(n as usize, demo != 0) }
    #[no_mangle] pub extern "C" fn modo(m: u32) { j().modo = m }
    #[no_mangle] pub extern "C" fn area(sobe: f32, alta: f32, larga: f32) { j().area = (sobe, alta, larga) }
    #[no_mangle] pub extern "C" fn acao(a: u32) { j().acao(a) }
    #[no_mangle] pub extern "C" fn entrada(x: f32, y: f32, pulo: f32) { j().ent = [x, y, pulo] }
    #[no_mangle] pub extern "C" fn mira(liga: u32, x: f32, y: f32) { j().mira = (liga != 0).then_some((x, y)) }
    #[no_mangle] pub extern "C" fn quadro(dt: f32, aspecto: f32) { j().quadro(dt, aspecto) }
    /// Acontecimentos desde a última leitura, um por bit.
    #[no_mangle] pub extern "C" fn eventos() -> u32 { std::mem::take(&mut j().eventos) }
    #[no_mangle] pub extern "C" fn fases() -> u32 { FASES.len() as u32 }
    #[no_mangle] pub extern "C" fn fase_meta(n: u32) -> u32 { FASES[n as usize].meta as u32 }
    #[no_mangle] pub extern "C" fn fase_tempo(n: u32) -> f32 { FASES[n as usize].tempo }
    /// Endereço e tamanho de cada lista na memória.
    #[no_mangle] pub extern "C" fn onde(q: u32) -> *const u8 {
        let j = j();
        match q {
            0 => j.lib.0.as_ptr().cast(), 1 => j.lib.1.as_ptr().cast(), 2 => j.lib.2.as_ptr().cast(),
            3 => j.niv.0.as_ptr().cast(), 4 => j.niv.1.as_ptr().cast(),
            5 => j.inst.as_ptr().cast(), 6 => j.lotes.as_ptr().cast(),
            7 => j.cena.as_ptr().cast(), _ => j.hud.as_ptr().cast(),
        }
    }
    #[no_mangle] pub extern "C" fn quanto(q: u32) -> u32 {
        let j = j();
        (match q {
            0 => j.lib.0.len(), 1 => j.lib.1.len(), 2 => j.lib.2.len(), 3 => j.niv.0.len(), 4 => j.niv.1.len(),
            5 => j.inst.len(), 6 => j.lotes.len(), 7 => j.cena.len(), _ => j.hud.len(),
        }) as u32
    }
}
