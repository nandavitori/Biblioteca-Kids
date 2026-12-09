/** Contrato do empréstimo. Quem implementa é o LoanModel. */

/** Prazo padrão do empréstimo, em dias. */
export const PRAZO_DIAS = 7
/** A data de devolução pode ser marcada para no máximo 60 dias depois de hoje. */
export const PRAZO_MAX_DIAS = 60

export interface Loan {
  id: number
  livro: { id: string; titulo: string; autor: string | null }
  leitor: { id: number; nome: string }
  /** Datas no formato AAAA-MM-DD. */
  dataEmprestimo: string
  dataPrevista: string
  dataDevolucao: string | null
}

export interface NovoLoan {
  bookId: string
  readerId: number
  dataEmprestimo: string
  dataPrevista: string
}

export interface LoanRepository {
  /** Empréstimos em aberto, do que vence primeiro para o último. */
  listarAtivos(): Promise<Loan[]>
  buscar(id: number): Promise<Loan | undefined>
  leitorTemEmprestimo(readerId: number): Promise<boolean>
  /**
   * Registra o empréstimo e soma uma leitura ao livro.
   * Deve falhar com `LivroOcupadoError` se o livro já tiver um empréstimo em aberto.
   */
  criar(dados: NovoLoan): Promise<Loan>
  /** Marca a devolução. `undefined` se não existe ou já foi devolvido. */
  devolver(id: number, data: string): Promise<Loan | undefined>
  /** Muda a data prevista de um empréstimo em aberto. `undefined` se não existe ou já foi devolvido. */
  estender(id: number, dataPrevista: string): Promise<Loan | undefined>
}

/** Erro do contrato: o livro já está emprestado (cada implementação detecta do seu jeito). */
export class LivroOcupadoError extends Error {
  constructor() {
    super('Esse livro já está com outra criança.')
  }
}
