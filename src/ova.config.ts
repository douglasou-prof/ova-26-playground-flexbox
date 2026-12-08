export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 26,
  slug: "ova-26-playground-flexbox",
  titulo: "Estacione o Carro (Playground Visual de CSS Flexbox)",
  tituloCurto: "Playground Flexbox",
  subtitulo: "Ajuste justify-content, align-items e flex-direction para estacionar.",
  disciplina: "Desenvolvimento Web",
  disciplinasVinculadas: ["Desenvolvimento Web", "Programação"],
  descricao:
    "Mini-jogo para Desenvolvimento Web em que o estudante ajusta propriedades do Flexbox para alinhar veículos nas vagas da tela, com feedback visual imediato.",
  objetivos: [
    "Compreender o modelo de layout Flexbox.",
    "Aplicar justify-content e align-items com intenção.",
    "Diferenciar os eixos principal e transversal.",
    "Traduzir um objetivo visual em propriedades CSS.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-26-playground-flexbox",
}
