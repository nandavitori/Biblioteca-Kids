import { db, transacao } from '../config/database'
import { LivroOcupadoError, type Loan, type LoanRepository, type NovoLoan } from '../repositories'

interface Linha {
  id: number
  book_id: string
  titulo: string
  autor: string | null
  reader_id: number
  nome: string
  data_emprestimo: string
  data_prevista: string
  data_devolucao: string | null
}

const paraLoan = (l: Linha): Loan => ({
  id: l.id,
  livro: { id: l.book_id, titulo: l.titulo, autor: l.autor },
  leitor: { id: l.reader_id, nome: l.nome },
  dataEmprestimo: l.data_emprestimo,
  dataPrevista: l.data_prevista,
  dataDevolucao: l.data_devolucao,
})

const SELECT = `
  SELECT l.id, l.book_id, b.titulo, b.autor, l.reader_id, r.nome,
         l.data_emprestimo, l.data_prevista, l.data_devolucao
  FROM loans l
  JOIN books b ON b.id = l.book_id
  JOIN readers r ON r.id = l.reader_id`

/** O índice `loans_um_ativo_por_livro` impede dois empréstimos em aberto do mesmo livro. */
const isLivroOcupado = (erro: unknown) =>
  typeof erro === 'object' && erro !== null && 'code' in erro && erro.code === '23505' &&
  'constraint' in erro && erro.constraint === 'loans_um_ativo_por_livro'

/** Implementação do LoanRepository com PostgreSQL. */
export const LoanModel = {
  async listarAtivos(): Promise<Loan[]> {
    const { rows } = await db.query<Linha>(
      `${SELECT} WHERE l.data_devolucao IS NULL ORDER BY l.data_prevista, l.id`,
    )
    return rows.map(paraLoan)
  },

  async buscar(id: number): Promise<Loan | undefined> {
    const { rows } = await db.query<Linha>(`${SELECT} WHERE l.id = $1`, [id])
    return rows[0] && paraLoan(rows[0])
  },

  async leitorTemEmprestimo(readerId: number): Promise<boolean> {
    const { rowCount } = await db.query(
      'SELECT 1 FROM loans WHERE reader_id = $1 AND data_devolucao IS NULL LIMIT 1',
      [readerId],
    )
    return (rowCount ?? 0) > 0
  },

  /** Registra o empréstimo e soma uma leitura ao livro (alimenta "Mais lidos"), numa transação. */
  async criar({ bookId, readerId, dataEmprestimo, dataPrevista }: NovoLoan): Promise<Loan> {
    try {
      return await transacao(async (client) => {
        const { rows } = await client.query<{ id: number }>(
          `INSERT INTO loans (book_id, reader_id, data_emprestimo, data_prevista)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          [bookId, readerId, dataEmprestimo, dataPrevista],
        )
        await client.query('UPDATE books SET leituras = leituras + 1 WHERE id = $1', [bookId])
        const { rows: linhas } = await client.query<Linha>(`${SELECT} WHERE l.id = $1`, [rows[0]!.id])
        return paraLoan(linhas[0]!)
      })
    } catch (erro) {
      // Dois empréstimos do mesmo livro ao mesmo tempo: o banco barra o segundo.
      if (isLivroOcupado(erro)) throw new LivroOcupadoError()
      throw erro
    }
  },

  async devolver(id: number, data: string): Promise<Loan | undefined> {
    const { rowCount } = await db.query(
      'UPDATE loans SET data_devolucao = $2 WHERE id = $1 AND data_devolucao IS NULL',
      [id, data],
    )
    return rowCount ? LoanModel.buscar(id) : undefined
  },

  async estender(id: number, dataPrevista: string): Promise<Loan | undefined> {
    const { rowCount } = await db.query(
      'UPDATE loans SET data_prevista = $2 WHERE id = $1 AND data_devolucao IS NULL',
      [id, dataPrevista],
    )
    return rowCount ? LoanModel.buscar(id) : undefined
  },
} satisfies LoanRepository
