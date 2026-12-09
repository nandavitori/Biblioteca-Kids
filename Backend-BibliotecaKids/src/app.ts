import cors from 'cors'
import express from 'express'
import { criarAuthController } from './controllers/AuthController'
import { criarBookController } from './controllers/BookController'
import { criarLoanController } from './controllers/LoanController'
import { criarReaderController } from './controllers/ReaderController'
import { errorHandler } from './middlewares/errorHandler'
import type { Dependencias } from './repositories'
import { authRoutes } from './routes/authRoutes'
import { bookRoutes } from './routes/bookRoutes'
import { loanRoutes } from './routes/loanRoutes'
import { readerRoutes } from './routes/readerRoutes'
import { ErrorView } from './views/ErrorView'

/**
 * Monta a API com as dependências recebidas. Este arquivo não importa nenhum modelo do Postgres:
 * quem decide a implementação é `container.ts` (ou o teste).
 */
export function criarApp(deps: Dependencias) {
  const app = express()
  const origens = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim())

  app.use(cors({ origin: origens }))
  app.use(express.json())
  app.use('/api/auth', authRoutes(criarAuthController(deps)))
  app.use('/api/books', bookRoutes(criarBookController(deps)))
  app.use('/api/readers', readerRoutes(criarReaderController(deps)))
  app.use('/api/loans', loanRoutes(criarLoanController(deps)))
  app.use((_req, res) => {
    res.status(404).json(ErrorView.format('Rota não encontrada'))
  })
  app.use(errorHandler)
  return app
}
