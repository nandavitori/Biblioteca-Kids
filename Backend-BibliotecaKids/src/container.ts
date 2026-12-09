/**
 * Raiz de composição: o ÚNICO lugar que liga os contratos (src/repositories)
 * às implementações reais com PostgreSQL (src/models).
 * Para trocar de banco, basta escrever outros modelos e mudar este arquivo.
 */
import { BookModel } from './models/BookModel'
import { LibrarianModel } from './models/LibrarianModel'
import { LoanModel } from './models/LoanModel'
import { ReaderModel } from './models/ReaderModel'
import type { Dependencias } from './repositories'
import { hojeNoFuso } from './utils/datas'

/** Fuso usado para saber que dia é "hoje" (o servidor do Neon roda em UTC). */
const FUSO = process.env.TZ_BIBLIOTECA ?? 'America/Sao_Paulo'

export const dependenciasPostgres: Dependencias = {
  books: BookModel,
  readers: ReaderModel,
  loans: LoanModel,
  librarians: LibrarianModel,
  hoje: () => hojeNoFuso(FUSO),
}
