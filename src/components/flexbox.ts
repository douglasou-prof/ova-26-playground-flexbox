export type Direction = 'row' | 'column'
export type Justify = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around'
export type Align = 'flex-start' | 'center' | 'flex-end' | 'stretch'

export type Settings = {
  direction: Direction
  justify: Justify
  align: Align
  gap: number
  marginAuto: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  direction: 'row',
  justify: 'flex-start',
  align: 'flex-start',
  gap: 0,
  marginAuto: false,
}

/** Tamanho do carro (e da vaga) em pixels. */
export const CAR_W = 76
export const CAR_H = 46
/** Tamanho do cone de sinalização, o segundo item flex. */
export const CONE = 24
/** Tolerância de encaixe entre carro e vaga, em pixels. */
export const TOLERANCE = 20

export type Phase = {
  name: string
  goal: string
  hint: string
  success: string
  /** Uma ou mais configurações de CSS que colocam o carro na vaga. */
  targets: Settings[]
}

export const PHASES: Phase[] = [
  {
    name: 'Fase 1 · Canto inferior esquerdo',
    goal: 'Estacione o carro na vaga amarela do canto inferior esquerdo do pátio.',
    hint: 'Em flex-direction: row, justify-content distribui no eixo horizontal (principal) e align-items alinha no vertical (transversal). Aqui o carro precisa ir para o início da horizontal e para o fim da vertical.',
    success:
      'Isso! Com row, justify-content: flex-start coloca o carro no início do eixo horizontal e align-items: flex-end no fim do eixo vertical. Cada propriedade cuida de um eixo.',
    targets: [{ direction: 'row', justify: 'flex-start', align: 'flex-end', gap: 24, marginAuto: false }],
  },
  {
    name: 'Fase 2 · Vaga do meio',
    goal: 'Pare o carro na vaga amarela que fica no meio do pátio.',
    hint: 'Quando justify-content e align-items recebem center, o conjunto de itens fica centralizado nos dois eixos. Não esqueça de zerar o gap para o carro não sair do lugar.',
    success:
      'Excelente! justify-content: center centraliza no eixo principal e align-items: center no eixo transversal. Com gap: 0, o carro fica exatamente sobre a vaga.',
    targets: [{ direction: 'row', justify: 'center', align: 'center', gap: 0, marginAuto: false }],
  },
  {
    name: 'Fase 3 · Duas vagas no topo',
    goal: 'Estacione em qualquer uma das duas vagas amarelas da fileira de cima.',
    hint: 'A fileira de cima é o início do eixo transversal (align-items: flex-start). Na horizontal, o carro pode ficar depois do cone (justify-content: flex-start com gap: 24px) ou no fim da fileira (justify-content: flex-end).',
    success:
      'Boa! Você escolheu uma das duas vagas do topo. Repare que align-items: flex-start encosta os itens no topo e justify-content decide a posição horizontal de cada um.',
    targets: [
      { direction: 'row', justify: 'flex-start', align: 'flex-start', gap: 24, marginAuto: false },
      { direction: 'row', justify: 'flex-end', align: 'flex-start', gap: 24, marginAuto: false },
    ],
  },
  {
    name: 'Fase 4 · Vaga na parede esquerda',
    goal: 'Encaixe o carro na vaga amarela da parede esquerda, no meio da altura.',
    hint: 'Agora mude o flex-direction para column: o eixo principal fica vertical. justify-content: center centraliza na altura e align-items: flex-start encosta na parede esquerda.',
    success:
      'Muito bem! Em column, o eixo principal é vertical: justify-content: center centraliza na altura e align-items: flex-start coloca o carro à esquerda. O mesmo CSS, com os eixos trocados.',
    targets: [{ direction: 'column', justify: 'center', align: 'flex-start', gap: 0, marginAuto: false }],
  },
  {
    name: 'Fase 5 · Vaga VIP à direita',
    goal: 'Leve o carro até a vaga amarela do canto inferior direito.',
    hint: 'Dica de alinhamento individual: margin-left: auto em um item dentro de row empurra só esse item para o fim do eixo principal. Também vale justify-content: flex-end. Não se esqueça do eixo transversal.',
    success:
      'Perfeito! margin-left: auto empurra apenas o carro para a direita, deixando o cone para trás. justify-content: flex-end também funcionaria: é o mesmo resultado com outra estratégia.',
    targets: [{ direction: 'row', justify: 'flex-start', align: 'flex-end', gap: 16, marginAuto: true }],
  },
]

export function cssFor(settings: Settings): string {
  const lines = [
    '.estacionamento {',
    '  display: flex;',
    `  flex-direction: ${settings.direction};`,
    `  justify-content: ${settings.justify};`,
    `  align-items: ${settings.align};`,
    `  gap: ${settings.gap}px;`,
    '}',
  ]
  if (settings.marginAuto) {
    lines.push('', '.carro {', '  margin-left: auto;', '}')
  }
  return lines.join('\n')
}
