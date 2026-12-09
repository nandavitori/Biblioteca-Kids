export type Faixa = '3-5' | '6-8' | '9-12'

/** Livro como vem da API (GET /api/books). */
export interface Book {
  id: string
  titulo: string
  autor?: string
  faixa: Faixa
  /** Quantas vezes foi emprestado — define o ranking "Mais lidos". */
  leituras: number
  /** false enquanto o livro está emprestado. */
  disponivel: boolean
  destaqueDoMes?: boolean
  /** Frase curta exibida no "Destaque do mês". */
  frase?: string
}

/** O que o formulário envia ao criar ou editar um livro. */
export interface DadosLivro {
  titulo: string
  autor: string | null
  faixa: Faixa
}

export const FAIXAS: { id: Faixa; rotulo: string }[] = [
  { id: '3-5', rotulo: '3 a 5 anos' },
  { id: '6-8', rotulo: '6 a 8 anos' },
  { id: '9-12', rotulo: '9 a 12 anos' },
]

export const rotuloFaixa = (faixa: Faixa) =>
  FAIXAS.find((f) => f.id === faixa)!.rotulo

export const isFaixa = (valor: string | null): valor is Faixa =>
  FAIXAS.some((f) => f.id === valor)

export const contagemLivros = (n: number) => `${n} ${n === 1 ? 'livro' : 'livros'}`

export const livrosPorFaixa = (faixa: Faixa, livros: Book[]) =>
  livros.filter((l) => l.faixa === faixa)

export const maisLidos = (livros: Book[], quantidade = 3) =>
  [...livros].sort((a, b) => b.leituras - a.leituras).slice(0, quantidade)

export const destaqueDoMes = (livros: Book[]) =>
  livros.find((l) => l.destaqueDoMes)

/** Uma sugestão por faixa, que não esteja entre os mais lidos nem seja o destaque. */
export const sugestoesPorFaixa = (livros: Book[]) => {
  const usados = new Set([
    ...maisLidos(livros).map((l) => l.id),
    destaqueDoMes(livros)?.id,
  ])
  return FAIXAS.map(({ id }) => {
    const daFaixa = livrosPorFaixa(id, livros)
    return {
      faixa: id,
      livro: daFaixa.find((l) => !usados.has(l.id)) ?? daFaixa[0],
    }
  })
}
