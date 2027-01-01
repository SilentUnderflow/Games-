//! As dezoito fases, seis por período. As seis primeiras ensinam; cada uma das outras nasce de uma descoberta,
//! escrita no comentário junto com a tentativa óbvia que falha. O mapa é um desenho: cada número é a altura do piso e o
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
    /// Placa que só liga com duas pessoas (ou ecos) em cima. (x, z, canal)
    PlacaDupla(f32, f32, usize),
    /// Laser com receptor: o canal fica ligado enquanto a luz chega ao fim. (x, z de início, comprimento, altura, canal)
    /// Um eco na frente apaga o canal. A luz também encerra a gravação de quem encosta.
    Receptor(f32, f32, f32, f32, usize),
}
/// Soma-se ao canal de portão, ponte ou elevador para inverter: funciona quando o canal está DESLIGADO.
pub const NAO: usize = 8;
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

pub const FASES: [Fase; 18] = [
    // 1. Primeiro eco
    Fase {
        mapa: &["00000000000", "00000000000", "00000000000", "00000000000", "00000000000"],
        inicio: (1., 2.), saida: (9., 2.),
        objs: &[Placa(4., 4., 0), PortaoX(7., 2., 7., 0)],
        limite: 2, meta: 1, tempo: 2.5,
        solucao: &[&[Ir(4., 4.), Fim], &[Ir(6., 2.), Ir(9., 2.)]],
    },
    // 2. Dois lugares
    Fase {
        mapa: &["00000.000....", "0000000000000", "0000000000000", "0000000000000", "00000.000...."],
        inicio: (1., 2.), saida: (11., 2.),
        objs: &[Placa(2., 4., 0), Placa(7., 0., 1), PortaoX(5., 2., 7., 0), PortaoX(9., 2., 7., 1)],
        limite: 3, meta: 2, tempo: 3.2,
        solucao: &[&[Ir(2., 4.), Fim], &[Ir(4., 2.), Ir(6., 2.), Ir(7., 0.), Fim], &[Ir(4., 2.), Ir(8., 2.), Ir(11., 2.)]],
    },
    // 3. Degrau
    Fase {
        mapa: &["000000222", "000000222", "000000222", "000000222"],
        inicio: (1., 2.), saida: (7.5, 1.),
        objs: &[],
        limite: 2, meta: 1, tempo: 3.4,
        solucao: &[&[Ir(5., 2.), Fim], &[Ir(5., 2.), Ate(1.3), Pular(5., 2.), Pular(6.3, 1.8), Ir(7.5, 1.)]],
    },
    // 4. Escudo
    Fase {
        mapa: &["0000000000", "0000000000", "0000000000", "0000000000"],
        inicio: (1., 2.), saida: (8., 2.),
        objs: &[Laser(5., -1.75, 6.5, 0.)],
        limite: 3, meta: 1, tempo: 3.4,
        solucao: &[&[Ir(3., 0.), Ir(6., 0.)], &[Ir(4., 2.), Ate(1.6), Ir(8., 2.)]],
    },
    // 5. Agenda
    Fase {
        mapa: &["0000.........", "0000000000000", "0000000000000", "0000........."],
        inicio: (2., 1.5), saida: (11.5, 1.5),
        objs: &[Placa(0., 0., 0), Placa(3., 3., 1), PortaoX(5., 1.5, 6., 0), PortaoX(9., 1.5, 6., 1)],
        limite: 1, meta: 1, tempo: 5.8,
        solucao: &[&[Ir(0., 0.), Ate(2.2), Ir(3., 3.), Fim], &[Ir(4., 1.5), Ir(7.8, 1.5), Ate(3.5), Ir(11.5, 1.5)]],
    },
    // 6. Troca de guarda. Descoberta: sair da placa também é uma ação. Eco parado deixa o segundo portão fechado.
    Fase {
        mapa: &["000000000000", "000000000000", "000000000000", "000000000000"],
        inicio: (3., 1.), saida: (11., 1.5),
        objs: &[Placa(1., 3., 0), PortaoX(5., 1.5, 7., 0), PortaoX(9., 1.5, 7., 0 + NAO)],
        limite: 1, meta: 1, tempo: 7.5,
        solucao: &[&[Ir(1., 3.), Ate(4.), Ir(1., 1.), Fim], &[Ir(4., 1.5), Ate(1.2), Ir(7., 1.5), Ate(4.7), Ir(11., 1.5)]],
    },
    // 7. Degrau e peso. Descoberta: quem serviu de degrau ainda pode ir segurar a placa.
    // Parado no muro, o portão de cima não abre; parado na placa, ninguém sobe.
    Fase {
        mapa: &["000000222222", "000000222222", "000000222222", "000000222222"],
        inicio: (2., 1.), saida: (11., 1.5),
        objs: &[Placa(1., 3., 0), PortaoX(8.5, 1.5, 7., 0)],
        limite: 1, meta: 1, tempo: 8.5,
        solucao: &[
            &[Ir(5., 1.), Ate(4.), Ir(1., 3.), Fim],
            &[Ir(5., 1.), Ate(1.3), Pular(5., 1.), Pular(6.4, 1.), Ir(7.3, 1.5), Ate(5.5), Ir(11., 1.5)],
        ],
    },
    // 8. Última luz. Descoberta: o sacrifício precisa ser tarde. A luz sustenta a ponte e fecha o portão;
    // apagar logo, como em Escudo, derruba a ponte antes de você passar.
    Fase {
        mapa: &["00000......00000", "00000......00000", "00000......00000"],
        inicio: (2., 1.), saida: (15., 1.),
        objs: &[Receptor(1., -1.75, 5.5, 0., 0), Ponte(5, 1, 10, 1, 0., 0), PortaoX(13., 1., 6., 0 + NAO)],
        limite: 1, meta: 1, tempo: 7.5,
        solucao: &[&[Ate(4.), Ir(0.5, 1.)], &[Ir(4., 1.), Ir(11.7, 1.), Ate(4.9), Ir(15., 1.)]],
    },
    // 9. Três favores. Descoberta: uma vida só segura a primeira placa, faz sombra para a outra faixa e cai em cima
    // da segunda placa. Correr para o laser deixa o primeiro portão fechado; cair fora da placa deixa o segundo.
    // As faixas ficam a 4 casas uma da outra para ninguém pular por fora do primeiro portão.
    Fase {
        mapa: &["000000000.....", "000...........", "000...........", "000...........", "000...........", "00000000000000", "00000000000000"],
        inicio: (1., 3.), saida: (13., 5.5),
        objs: &[Placa(5., 0., 0), PortaoX(5., 5.5, 6., 0), Laser(8., -1.75, 9.5, 0.), Placa(8., 0., 1), PortaoX(11., 5.5, 6., 1)],
        limite: 1, meta: 1, tempo: 9.8,
        solucao: &[
            &[Ir(2., 0.), Ir(5., 0.), Ate(4.5), Ir(8., 0.)],
            &[Ir(2., 5.5), Ir(4., 5.5), Ate(2.5), Ir(6.6, 5.5), Ate(5.8), Ir(13., 5.5)],
        ],
    },
    // 10. Boa companhia. Descoberta: o eco sobe no elevador e fica lá em cima, no ar, como degrau.
    // Sozinho falta um palmo; eco em cima do botão deixa o elevador embaixo.
    Fase {
        mapa: &["00000004444", "00000004444", "00000004444"],
        inicio: (2., 0.), saida: (9.5, 1.),
        objs: &[Botao(1., 2., 0, 3.), Elevador(6., 1., 0., 2., 0 + NAO)],
        limite: 1, meta: 1, tempo: 9.7,
        solucao: &[
            &[Ir(1., 2.), Ir(4.8, 1.), Ate(2.2), Ir(6., 1.), Ate(5.4), Fim],
            &[Ir(1., 2.), Ir(4.8, 1.), Ate(2.2), Ir(6., 1.), Ate(5.8), Pular(6., 1.), Pular(7.4, 1.), Ir(9.5, 1.)],
        ],
    },
    // 11. Ponte de uma vez só. Descoberta: o eco que apagou a ponte continua no ar, e dá para pisar nele.
    // Atravessar correndo encosta no laser, a ponte some e o vão é largo demais para um pulo.
    Fase {
        mapa: &["00000....00000", "00000....00000", "00000....00000"],
        inicio: (2., 1.), saida: (12., 1.),
        objs: &[Receptor(6., -1.75, 5.5, 0., 0), Ponte(5, 1, 8, 1, 0., 0)],
        limite: 1, meta: 1, tempo: 5.5,
        solucao: &[&[Ir(4., 1.), Ir(8., 1.)], &[Ir(4., 1.), Ate(2.2), Pular(5.9, 1.), Pular(9.3, 1.), Ir(12., 1.)]],
    },
    // 12. Ordem de chamada. Descoberta: grave primeiro quem precisa da luz e só depois quem a apaga.
    // Fazer a sombra primeiro fecha a sala da placa, e sem a placa o último portão fecha junto com a luz.
    Fase {
        mapa: &["0000000000000", "0000000000000", "0000000000000"],
        inicio: (6., 1.), saida: (12., 1.),
        objs: &[Placa(0., 1., 0), PortaoX(2., 1., 6., 0), Receptor(8., -1.75, 5.5, 0., 0), PortaoX(10., 1., 6., 0)],
        limite: 2, meta: 2, tempo: 5.6,
        solucao: &[&[Ir(0., 1.), Fim], &[Ate(2.), Ir(8., 1.)], &[Ir(7., 1.3), Ate(3.), Ir(12., 1.3)]],
    },
    // 13. Elevador teimoso. Descoberta: a placa precisa de três tempos: pisar, sair e voltar.
    // Eco parado na placa prende o elevador embaixo; eco que só sai deixa o portão de cima fechado.
    Fase {
        mapa: &["0000000033333", "0000000033333", "0000000033333"],
        inicio: (1., 0.), saida: (12., 1.),
        objs: &[Placa(2., 2., 0), Elevador(7., 1., 0., 3., 0 + NAO), PortaoX(10., 1., 6., 0)],
        limite: 1, meta: 1, tempo: 11.1,
        solucao: &[
            &[Ir(2., 2.), Ate(4.), Ir(3.5, 1.), Ate(6.8), Ir(2., 2.), Fim],
            &[Ir(5.5, 1.), Ate(2.7), Ir(7., 1.), Ate(5.9), Ir(8.8, 1.), Ate(7.5), Ir(12., 1.)],
        ],
    },
    // 14. Torre viva. Descoberta: os dois ecos são primeiro torre e depois par na placa dupla.
    // Torre parada leva você a um portão fechado; par parado na placa deixa o muro alto demais.
    Fase {
        mapa: &["0000000333333", "0000000333333", "0000000333333", "0000000333333"],
        inicio: (3., 1.), saida: (12., 1.5),
        objs: &[PlacaDupla(1., 3., 0), PortaoX(9.5, 1.5, 7., 0)],
        limite: 2, meta: 2, tempo: 12.0,
        solucao: &[
            &[Ir(6., 1.), Ate(6.3), Ir(1., 3.), Fim],
            &[Ir(5.5, 1.), Ate(1.2), Pular(6., 1.), Ate(5.3), Ir(5., 2.), Ir(1., 3.), Fim],
            &[Ir(5.5, 1.), Ate(2.5), Pular(6., 1.), Pular(6., 1.), Pular(7.4, 1.), Ir(8.3, 1.5), Ate(8.1), Ir(12., 1.5)],
        ],
    },
    // 15. Chão emprestado. Descoberta: quando a ponte some, o eco que estava nela fica no ar e segura você.
    // Ponte e portão nunca valem juntos, e não há onde esperar entre os dois. Vão de 5 casas: com 4, dois ecos
    // empilhados na beirada alcançariam o outro lado.
    Fase {
        mapa: &["00000.....2222", "00000.....2222", "00000.....2222"],
        inicio: (2., 2.), saida: (12.5, 1.),
        objs: &[Placa(1., 0., 0), Ponte(5, 1, 9, 1, 0., 0), PortaoX(9.5, 1., 6., 0 + NAO)],
        limite: 2, meta: 2, tempo: 10.3,
        solucao: &[
            &[Ir(1., 0.), Ate(5.5), Ir(2.5, 0.), Fim],
            &[Ate(1.3), Ir(4., 1.), Ir(8.5, 1.), Fim],
            &[Ate(1.3), Ir(4., 1.), Ir(7.6, 1.), Ate(3.5), Pular(8.5, 1.), Ate(6.7), Pular(10.5, 1.), Ir(12.5, 1.)],
        ],
    },
    // 16. Antes da sombra. Descoberta: a sombra é a última coisa que um eco faz, então quem morre no laser precisa
    // ter servido de degrau antes, e só depois que você passou pelo portão que vive da luz.
    Fase {
        mapa: &["00000002222222", "00000002222222", "00000002222222", "00000002222222"],
        inicio: (4., 1.), saida: (13., 1.5),
        objs: &[Receptor(2., -1.75, 6.5, 0., 1), Placa(0., 2., 0), PortaoX(8.5, 1.5, 7., 1), PortaoX(11., 1.5, 7., 0)],
        limite: 2, meta: 2, tempo: 11.9,
        solucao: &[
            &[Ir(6., 1.), Ate(5.), Ir(2., 1.)],
            &[Ir(3.3, 2.), Ate(6.8), Ir(0., 2.), Fim],
            &[Ir(5.5, 1.), Ate(1.2), Pular(6., 1.), Pular(7.4, 1.), Ir(9.7, 1.5), Ate(8.1), Ir(13., 1.5)],
        ],
    },
    // 17. Contrapeso. Descoberta: o par chama o elevador, um dos dois sai para ele subir e vira o peso da outra placa,
    // e a sombra lá de cima precisa viajar junto. O degrau tem 4 de altura para a torre de dois não servir.
    Fase {
        mapa: &["000000044444444", "000000044444444", "000000044444444", "000000044444444"],
        inicio: (3., 1.), saida: (14., 2.),
        objs: &[PlacaDupla(0., 0., 0), Placa(1., 3., 1), Elevador(6., 1., 0., 4., 0 + NAO), Laser(10., -1.75, 6.5, 4.), PortaoX(12., 1.5, 7., 1)],
        limite: 3, meta: 3, tempo: 14.0,
        solucao: &[
            &[Ir(0., 0.), Ate(5.), Ir(1., 3.), Fim],
            &[Ir(0., 0.), Fim],
            &[Ir(4.8, 1.), Ate(3.6), Ir(6., 1.), Ate(7.6), Ir(10., 1.)],
            &[Ir(4.8, 1.), Ate(3.6), Ir(6., 1.), Ate(7.6), Ir(8.5, 2.), Ate(9.1), Ir(14., 2.)],
        ],
    },
    // 18. Ponte ou porta. Descoberta: junta tudo. Um apaga a luz e faz a sombra, outro acende as pontes no lugar dela
    // e larga na hora certa, e o terceiro fica no ar onde a ponte vai sumir.
    Fase {
        mapa: &["000....00.....22", "000....00.....22", "000....00.....22", "000....00.....22"],
        inicio: (1., 2.), saida: (15., 1.),
        objs: &[
            Placa(0., 3., 0), Receptor(5., -1.75, 6.5, 0., 0), Ponte(3, 1, 6, 1, 0., 0), Ponte(9, 1, 13, 1, 0., 0),
            PortaoX(13.5, 1.5, 7., 0 + NAO),
        ],
        limite: 3, meta: 3, tempo: 11.8,
        solucao: &[
            &[Ir(2., 1.), Ir(6., 1.)],
            &[Ir(0., 3.), Ate(7.), Ir(2., 3.), Fim],
            &[Ir(2., 1.), Ate(2.3), Ir(12.5, 1.), Fim],
            &[Ir(2., 1.), Ate(2.3), Ir(11.6, 1.), Ate(5.6), Pular(12.5, 1.), Ate(8.2), Pular(14.5, 1.), Ir(15., 1.)],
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
