import { Router } from 'express'
import type { AuthController } from '../controllers/AuthController'
import { autenticar } from '../middlewares/autenticar'

export function authRoutes(controller: AuthController) {
  const rotas = Router()
  rotas.post('/login', controller.login)
  rotas.get('/me', autenticar, controller.eu)
  return rotas
}
