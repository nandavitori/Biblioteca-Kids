import { db } from '../config/database'
import type { Librarian, LibrarianRepository } from '../repositories'

/** Implementação do LibrarianRepository com PostgreSQL. */
export const LibrarianModel = {
  async buscarPorUsuario(usuario: string): Promise<Librarian | undefined> {
    const { rows } = await db.query<Librarian>(
      'SELECT id, usuario, senha_hash AS "senhaHash" FROM librarians WHERE usuario = $1',
      [usuario],
    )
    return rows[0]
  },

  async buscar(id: number): Promise<Omit<Librarian, 'senhaHash'> | undefined> {
    const { rows } = await db.query<Omit<Librarian, 'senhaHash'>>(
      'SELECT id, usuario FROM librarians WHERE id = $1',
      [id],
    )
    return rows[0]
  },

  /** Cria o bibliotecário ou troca a senha, se o usuário já existir. */
  async salvar(usuario: string, senhaHash: string): Promise<void> {
    await db.query(
      `INSERT INTO librarians (usuario, senha_hash) VALUES ($1, $2)
       ON CONFLICT (usuario) DO UPDATE SET senha_hash = EXCLUDED.senha_hash`,
      [usuario, senhaHash],
    )
  },
} satisfies LibrarianRepository
