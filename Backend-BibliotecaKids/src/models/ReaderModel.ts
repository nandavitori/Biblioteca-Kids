import { db, type Executor } from '../config/database'
import type { DadosReader, Reader, ReaderRepository } from '../repositories'

const COLUNAS = 'id, nome, idade, turma'

/** Implementação do ReaderRepository com PostgreSQL. */
export const ReaderModel = {
  async listar(): Promise<Reader[]> {
    const { rows } = await db.query<Reader>(`SELECT ${COLUNAS} FROM readers ORDER BY id`)
    return rows
  },

  async buscar(id: number, executor: Executor = db): Promise<Reader | undefined> {
    const { rows } = await executor.query<Reader>(`SELECT ${COLUNAS} FROM readers WHERE id = $1`, [id])
    return rows[0]
  },

  async criar({ nome, idade, turma }: DadosReader): Promise<Reader> {
    const { rows } = await db.query<Reader>(
      `INSERT INTO readers (nome, idade, turma) VALUES ($1, $2, $3) RETURNING ${COLUNAS}`,
      [nome, idade, turma],
    )
    return rows[0]!
  },

  async atualizar(id: number, { nome, idade, turma }: DadosReader): Promise<Reader | undefined> {
    const { rows } = await db.query<Reader>(
      `UPDATE readers SET nome = $2, idade = $3, turma = $4 WHERE id = $1 RETURNING ${COLUNAS}`,
      [id, nome, idade, turma],
    )
    return rows[0]
  },

  async remover(id: number): Promise<boolean> {
    const { rowCount } = await db.query('DELETE FROM readers WHERE id = $1', [id])
    return (rowCount ?? 0) > 0
  },
} satisfies ReaderRepository
