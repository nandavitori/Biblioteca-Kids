import { db, transacao, type Executor } from '../config/database'
import type { Book, BookRepository, DadosBook, Faixa, Filtros } from '../repositories'

interface Linha {
  id: string
  titulo: string
  autor: string | null
  faixa: Faixa
  leituras: number
  destaque_do_mes: boolean
  frase: string | null
  disponivel: boolean
}

const paraBook = ({ destaque_do_mes, ...linha }: Linha): Book => ({ ...linha, destaqueDoMes: destaque_do_mes })

const SELECT = `
  SELECT b.id, b.titulo, b.autor, b.faixa, b.leituras, b.destaque_do_mes, b.frase,
         NOT EXISTS (SELECT 1 FROM loans l WHERE l.book_id = b.id AND l.data_devolucao IS NULL) AS disponivel
  FROM books b`

export const slug = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'livro'

/** "o-sapo-cantor", e se já existir: "o-sapo-cantor-2", "-3"... */
async function novoId(executor: Executor, titulo: string) {
  const base = slug(titulo)
  const { rows } = await executor.query<{ id: string }>(
    `SELECT id FROM books WHERE id = $1 OR id LIKE $1 || '-%'`,
    [base],
  )
  const usados = new Set(rows.map((r) => r.id))
  let id = base
  for (let n = 2; usados.has(id); n++) id = `${base}-${n}`
  return id
}

/** Só pode haver um destaque do mês: desmarca o anterior. */
const limparDestaque = (executor: Executor) =>
  executor.query('UPDATE books SET destaque_do_mes = false WHERE destaque_do_mes')

/** Implementação do BookRepository com PostgreSQL. */
export const BookModel = {
  async listar({ faixa, q, destaque, disponivel }: Filtros = {}): Promise<Book[]> {
    const condicoes: string[] = []
    const params: unknown[] = []
    const param = (valor: unknown) => `$${params.push(valor)}`

    if (faixa) condicoes.push(`b.faixa = ${param(faixa)}`)
    if (q) {
      const termo = param(q)
      condicoes.push(
        `(strpos(unaccent(lower(b.titulo)), unaccent(lower(${termo}))) > 0
          OR strpos(unaccent(lower(coalesce(b.autor, ''))), unaccent(lower(${termo}))) > 0)`,
      )
    }
    if (destaque !== undefined) condicoes.push(`b.destaque_do_mes = ${param(destaque)}`)

    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : ''
    const { rows } = await db.query<Linha>(`${SELECT} ${where} ORDER BY b.ordem`, params)
    const livros = rows.map(paraBook)
    return disponivel === undefined ? livros : livros.filter((l) => l.disponivel === disponivel)
  },

  async buscar(id: string, executor: Executor = db): Promise<Book | undefined> {
    const { rows } = await executor.query<Linha>(`${SELECT} WHERE b.id = $1`, [id])
    return rows[0] && paraBook(rows[0])
  },

  criar(dados: DadosBook): Promise<Book> {
    return transacao(async (client) => {
      const id = await novoId(client, dados.titulo)
      if (dados.destaqueDoMes) await limparDestaque(client)
      await client.query(
        `INSERT INTO books (id, titulo, autor, faixa, leituras, destaque_do_mes, frase)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, dados.titulo, dados.autor, dados.faixa, dados.leituras, dados.destaqueDoMes, dados.frase],
      )
      return (await BookModel.buscar(id, client))!
    })
  },

  atualizar(id: string, dados: DadosBook): Promise<Book | undefined> {
    return transacao(async (client) => {
      if (dados.destaqueDoMes) await limparDestaque(client)
      await client.query(
        `UPDATE books SET titulo = $2, autor = $3, faixa = $4, leituras = $5, destaque_do_mes = $6, frase = $7
         WHERE id = $1`,
        [id, dados.titulo, dados.autor, dados.faixa, dados.leituras, dados.destaqueDoMes, dados.frase],
      )
      return BookModel.buscar(id, client)
    })
  },

  async remover(id: string): Promise<boolean> {
    const { rowCount } = await db.query('DELETE FROM books WHERE id = $1', [id])
    return (rowCount ?? 0) > 0
  },
} satisfies BookRepository
