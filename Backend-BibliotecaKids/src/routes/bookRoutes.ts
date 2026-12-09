import { Router } from 'express'
import type { BookController } from '../controllers/BookController'
import { autenticar } from '../middlewares/autenticar'

export function bookRoutes(controller: BookController) {
  const rotas = Router()

  // A criança consulta a estante sem login.
  rotas.get('/', controller.listar)
  rotas.get('/:id', controller.buscar)

  // Alterar o acervo é só para o bibliotecário.
  rotas.post('/', autenticar, controller.criar)
  rotas.put('/:id', autenticar, controller.atualizar)
  rotas.delete('/:id', autenticar, controller.remover)
  return rotas
}
