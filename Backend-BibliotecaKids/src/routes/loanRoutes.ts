import { Router } from 'express'
import type { LoanController } from '../controllers/LoanController'
import { autenticar } from '../middlewares/autenticar'

export function loanRoutes(controller: LoanController) {
  const rotas = Router()
  rotas.use(autenticar)
  rotas.get('/', controller.listar)
  rotas.post('/', controller.criar)
  rotas.patch('/:id/prazo', controller.estender)
  rotas.patch('/:id/devolucao', controller.devolver)
  return rotas
}
