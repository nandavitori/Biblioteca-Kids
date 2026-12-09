import { Router } from 'express'
import type { ReaderController } from '../controllers/ReaderController'
import { autenticar } from '../middlewares/autenticar'

export function readerRoutes(controller: ReaderController) {
  const rotas = Router()
  rotas.use(autenticar)
  rotas.get('/', controller.listar)
  rotas.get('/:id', controller.buscar)
  rotas.post('/', controller.criar)
  rotas.put('/:id', controller.atualizar)
  rotas.delete('/:id', controller.remover)
  return rotas
}
