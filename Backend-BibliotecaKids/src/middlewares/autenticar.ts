import type { RequestHandler } from 'express'
import { lerToken } from '../utils/token'
import { ErrorView } from '../views/ErrorView'

/** Só deixa passar quem mandar um token válido em `Authorization: Bearer <token>`. */
export const autenticar: RequestHandler = (req, res, next) => {
  const [tipo, token] = req.headers.authorization?.split(' ') ?? []
  const sessao = tipo === 'Bearer' && token ? lerToken(token) : null
  if (!sessao) {
    res.status(401).json(ErrorView.format('Entre como bibliotecário para continuar'))
    return
  }
  res.locals.sessao = sessao
  next()
}
