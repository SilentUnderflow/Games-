//! As doze fases. O mapa é um desenho: cada número é a altura do piso e o
//! ponto é vazio. x cresce para a direita e z cresce para baixo.

#[derive(Clone, Copy)]
pub enum Obj {
    /// Placa: liga o canal enquanto houver alguém em cima. (x, z, canal)
    Placa(f32, f32, usize),
    /// Botão: liga o canal por alguns segundos. (x, z, canal, segundos)
    Botao(f32, f32, usize, f32),
    /// Portão que barra quem anda em x. (x, z, largura, canal)
    PortaoX(f32, f32, f32, usize),
    /// Portão que barra quem anda em z.
    PortaoZ(f32, f32, f32, usize),
    /// Ponte de luz. (x0, z0, x1, z1, altura, canal)
    Ponte(i32, i32, i32, i32, f32, usize),
    /// Elevador. (x, z, altura de baixo, altura de cima, canal)
    Elevador(f32, f32, f32, f32, usize),
    /// Cortina de laser que corre em z. (x, z de início, comprimento, altura)
    Laser(f32, f32, f32, f32),
}
use Obj::*;

/// O que o robô da demonstração faz.
#[derive(Clone, Copy)]
pub enum Ato {
    Ir(f32, f32),
    Pular(f32, f32),
    /// Espera até este momento da gravação, em segundos.
    Ate(f32),
    Fim,
}
use Ato::*;

pub struct Fase {
    pub mapa: &'static [&'static str],
    pub inicio: (f32, f32),
    pub saida: (f32, f32),
    pub objs: &'static [Obj],
    /// Quantos ecos cabem, e com quantos se ganha a segunda estrela.
    pub limite: usize,
    pub meta: usize,
    /// Tempo da última gravação para a terceira estrela.
    pub tempo: f32,
    pub solucao: &'static [&'static [Ato]],
}

pub const FASES: [Fase; 12] = [
    // 1. Primeiro eco
    Fase {
        mapa: &["00000000000", "00000000000", "00000000000", "00000000000", "00000000000"],
        inicio: (1., 2.), saida: (9., 2.),
        objs: &[Placa(4., 4., 0), PortaoX(7., 2., 7., 0)],
        limite: 2, meta: 1, tempo: 3.0,
        solucao: &[&[Ir(4., 4.), Fim], &[Ir(6., 2.), Ir(9., 2.)]],
    },
    // 2. Dois lugares
    Fase {
        mapa: &["00000.000....", "0000000000000", "0000000000000", "0000000000000", "00000.000...."],
        inicio: (1., 2.), saida: (11., 2.),
        objs: &[Placa(2., 4., 0), Placa(7., 0., 1), PortaoX(5., 2., 7., 0), PortaoX(9., 2., 7., 1)],
        limite: 3, meta: 2, tempo: 3.5,
        solucao: &[&[Ir(2., 4.), Fim], &[Ir(4., 2.), Ir(6., 2.), Ir(7., 0.), Fim], &[Ir(4., 2.), Ir(8., 2.), Ir(11., 2.)]],
    },
    // 3. Degrau
    Fase {
        mapa: &["000000222", "000000222", "000000222", "000000222"],
        inicio: (1., 2.), saida: (7.5, 1.),
        objs: &[],
        limite: 2, meta: 1, tempo: 4.0,
        solucao: &[&[Ir(5., 2.), Fim], &[Ir(5., 2.), Ate(1.3), Pular(5., 2.), Pular(6.3, 1.8), Ir(7.5, 1.)]],
    },
    // 4. Escudo
    Fase {
        mapa: &["0000000000", "0000000000", "0000000000", "0000000000"],
        inicio: (1., 2.), saida: (8., 2.),
        objs: &[Laser(5., -1.75, 6.5, 0.)],
        limite: 3, meta: 1, tempo: 3.5,
        solucao: &[&[Ir(3., 0.), Ir(6., 0.)], &[Ir(4., 2.), Ate(1.6), Ir(8., 2.)]],
    },
    // 5. Agenda
    Fase {
        mapa: &["0000.........", "0000000000000", "0000000000000", "0000........."],
        inicio: (2., 1.5), saida: (11.5, 1.5),
        objs: &[Placa(0., 0., 0), Placa(3., 3., 1), PortaoX(5., 1.5, 6., 0), PortaoX(9., 1.5, 6., 1)],
        limite: 1, meta: 1, tempo: 5.5,
        solucao: &[&[Ir(0., 0.), Ate(2.2), Ir(3., 3.), Fim], &[Ir(4., 1.5), Ir(7.8, 1.5), Ate(3.5), Ir(11.5, 1.5)]],
    },
    // 6. Ponte de luz
    Fase {
        mapa: &["00000.....00000", "00000.....00000", "00000.....00000"],
        inicio: (2., 2.), saida: (14., 2.),
        objs: &[Placa(1., 0., 0), Ponte(5, 1, 9, 1, 0., 0), Laser(12., -1.75, 5.5, 0.)],
        limite: 3, meta: 2, tempo: 5.0,
        solucao: &[
            &[Ir(1., 0.), Fim],
            &[Ir(4., 1.), Ir(10., 1.), Ir(10.5, 0.), Ir(13., 0.)],
            &[Ir(4., 1.), Ir(10.3, 1.), Ir(11., 1.8), Ate(3.5), Ir(14., 2.)],
        ],
    },
    // 7. Hora marcada
    Fase {
        mapa: &["000000000000", "000000000000", ".........000", ".........000", ".........000", ".........000"],
        inicio: (2., 1.), saida: (10., 5.),
        objs: &[Botao(0., 0., 0, 1.5), PortaoZ(10., 3., 7., 0)],
        limite: 2, meta: 1, tempo: 4.5,
        solucao: &[&[Ir(1., 1.), Ate(2.2), Ir(0., 0.), Fim], &[Ir(9.5, 1.), Ir(10., 2.2), Ate(2.9), Ir(10., 5.)]],
    },
    // 8. Torre
    Fase {
        mapa: &["00000333", "00000333", "00000333"],
        inicio: (1., 1.), saida: (6.5, 1.),
        objs: &[],
        limite: 3, meta: 2, tempo: 5.0,
        solucao: &[
            &[Ir(4., 1.), Fim],
            &[Ir(4., 1.), Ate(1.2), Pular(4., 1.), Fim],
            &[Ir(4., 1.), Ate(2.2), Pular(4., 1.), Pular(4., 1.), Pular(5.3, 1.), Ir(6.5, 1.)],
        ],
    },
    // 9. Elevador
    Fase {
        mapa: &["0000000003333", "0000000003333", "0000000003333"],
        inicio: (1., 1.), saida: (12., 2.),
        objs: &[Placa(1., 2., 0), Elevador(8., 1., 0., 3., 0), Laser(10.6, -1.75, 5.5, 3.)],
        limite: 3, meta: 2, tempo: 7.0,
        solucao: &[
            &[Ir(1.5, 0.), Ate(2.0), Ir(1., 2.), Fim],
            &[Ir(8., 1.), Ate(4.4), Ir(9., 0.), Ir(12., 0.)],
            &[Ir(8., 1.), Ate(4.4), Ir(9.4, 2.), Ate(5.2), Ir(12., 2.)],
        ],
    },
    // 10. Três vozes
    Fase {
        mapa: &["220000000022", "220000000022", "000000000022", "000000000022"],
        inicio: (3., 3.), saida: (11., 1.),
        objs: &[Placa(0., 0., 0), PortaoX(5., 1.5, 6., 0)],
        limite: 4, meta: 3, tempo: 7.5,
        solucao: &[
            &[Ir(2., 1.), Fim],
            &[Ir(2., 1.), Ate(1.0), Pular(2., 1.), Pular(0.7, 0.8), Ir(0., 0.), Fim],
            &[Ir(4., 2.), Ate(3.2), Ir(9., 2.), Fim],
            &[Ir(4., 2.), Ate(3.2), Ir(9., 2.), Ate(4.8), Pular(9., 2.), Pular(10.3, 1.8), Ir(11., 1.)],
        ],
    },
    // 11. Revezamento
    Fase {
        mapa: &["00000.....000000022", "00000.....000000022", "00000.....000000022", "00000.....000000022"],
        inicio: (2., 2.), saida: (18., 1.),
        objs: &[Botao(0., 0., 0, 1.5), Ponte(5, 1, 9, 1, 0., 0), Placa(11., 3., 1), PortaoX(13., 1.5, 6., 1)],
        limite: 3, meta: 3, tempo: 9.0,
        solucao: &[
            &[Ir(1., 1.), Ate(1.6), Ir(0., 0.), Fim],
            &[Ir(4., 1.), Ate(2.1), Ir(10.3, 1.), Ir(11., 3.), Fim],
            &[Ir(4., 1.), Ate(2.1), Ir(10.3, 1.), Ir(12., 1.5), Ate(4.6), Ir(16., 1.5), Fim],
            &[Ir(4., 1.), Ate(2.1), Ir(10.3, 1.), Ir(12., 1.5), Ate(4.6), Ir(16., 1.5), Ate(6.2), Pular(16., 1.5), Pular(17.3, 1.4), Ir(18., 1.)],
        ],
    },
    // 12. Coro
    Fase {
        mapa: &["00000.0000.....000022", "0000000000.....000022", "0000000000.....000022", "0000000000.....000022", "00000.0000.....000022"],
        inicio: (2., 2.), saida: (20., 2.),
        objs: &[
            Placa(1., 0., 0), PortaoX(5., 2., 7., 0),
            Placa(7., 4., 1), Ponte(10, 2, 14, 2, 0., 1),
            Laser(16.5, -1.75, 7.5, 0.),
        ],
        limite: 4, meta: 4, tempo: 10.0,
        solucao: &[
            &[Ir(1., 0.), Fim],
            &[Ir(4., 2.), Ir(7., 2.), Ir(7., 4.), Fim],
            &[Ir(4., 2.), Ir(8., 2.), Ate(2.6), Ir(15., 2.), Ir(15.3, 0.), Ir(18., 0.)],
            &[Ir(4., 2.), Ir(8., 2.), Ate(2.6), Ir(15.3, 2.), Ate(5.6), Ir(18., 2.), Fim],
            &[Ir(4., 2.), Ir(8., 2.), Ate(2.6), Ir(15.3, 2.), Ate(5.6), Ir(18., 2.), Ate(7.), Pular(18., 2.), Pular(19.3, 2.), Ir(20., 2.)],
        ],
    },
];

pub const VAZIO: f32 = -99.0;
impl Fase {
    pub fn altura(&self, x: i32, z: i32) -> f32 {
        if x < 0 || z < 0 { return VAZIO; }
        match self.mapa.get(z as usize).and_then(|l| l.as_bytes().get(x as usize)) {
            Some(b @ b'0'..=b'9') => (b - b'0') as f32,
            _ => VAZIO,
        }
    }
    pub fn altura_em(&self, x: f32, z: f32) -> f32 { self.altura(x.round() as i32, z.round() as i32) }
    pub fn tamanho(&self) -> (i32, i32) { (self.mapa[0].len() as i32, self.mapa.len() as i32) }
}
