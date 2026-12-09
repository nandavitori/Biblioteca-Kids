/**
 * Contrato do livro: o que os controladores sabem sobre guardar livros.
 * Não diz COMO (Postgres, memória...). Quem implementa é o BookModel.
 */
export const FAIXAS = ['3-5', '6-8', '9-12'] as const
export type Faixa = (typeof FAIXAS)[number]

export interface Book {
  id: string
  titulo: string
  autor: string | null
  faixa: Faixa
  leituras: number
  destaqueDoMes: boolean
  frase: string | null
  /** Calculado: não há empréstimo em aberto para o livro. */
  disponivel: boolean
}

/** O que se envia para cadastrar ou editar (sem id e sem disponibilidade). */
export type DadosBook = Omit<Book, 'id' | 'disponivel'>

export interface Filtros {
  faixa?: Faixa
  q?: string
  destaque?: boolean
  disponivel?: boolean
}

export interface BookRepository {
  listar(filtros?: Filtros): Promise<Book[]>
  buscar(id: string): Promise<Book | undefined>
  /** Só pode haver um destaque do mês: marcar um desmarca o anterior. */
  criar(dados: DadosBook): Promise<Book>
  atualizar(id: string, dados: DadosBook): Promise<Book | undefined>
  remover(id: string): Promise<boolean>
}
