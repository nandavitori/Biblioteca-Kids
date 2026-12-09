import type { BookRepository } from './BookRepository'
import type { LibrarianRepository } from './LibrarianRepository'
import type { LoanRepository } from './LoanRepository'
import type { ReaderRepository } from './ReaderRepository'

/**
 * Tudo de que a aplicação depende, descrito por contratos (inversão de dependência).
 * Em produção vem de `container.ts` (Postgres); nos testes pode ser uma versão em memória.
 */
export interface Dependencias {
  books: BookRepository
  readers: ReaderRepository
  loans: LoanRepository
  librarians: LibrarianRepository
  /** Data de hoje (AAAA-MM-DD) no fuso da biblioteca. */
  hoje: () => string
}

export * from './BookRepository'
export * from './LibrarianRepository'
export * from './LoanRepository'
export * from './ReaderRepository'
