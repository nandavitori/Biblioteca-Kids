import type { ErrorRequestHandler } from 'express'
import { ErrorView } from '../views/ErrorView'

/** Erros do Postgres que vêm de dados enviados pelo cliente, e não de falha do servidor. */
const ERROS_POSTGRES: Record<string, [number, string]> = {
  '23505': [409, 'Esse registro já existe'],
  '23503': [409, 'Esse registro está ligado a outro'],
  '23514': [400, 'Dados inválidos'],
  '22P02': [400, 'Dados inválidos'],
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const postgres = typeof err?.code === 'string' ? ERROS_POSTGRES[err.code] : undefined
  if (postgres) return res.status(postgres[0]).json(ErrorView.format(postgres[1]))

  const status = err?.status >= 400 && err?.status < 500 ? err.status : 500
  if (status === 500) console.error(err)
  res.status(status).json(ErrorView.format(status === 500 ? 'Erro interno' : 'Requisição inválida'))
}
