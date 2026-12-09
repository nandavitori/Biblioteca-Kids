import type { Request, Response } from 'express'
import type { Dependencias } from '../repositories'
import { conferirSenha, gerarHash } from '../utils/senha'
import { gerarToken } from '../utils/token'
import { AuthView } from '../views/AuthView'
import { ErrorView } from '../views/ErrorView'
import { invalido, isTexto } from './validacao'

// Hash descartável: quando o usuário não existe, a resposta demora o mesmo tanto
// e não revela quais usuários existem.
const hashFalso = gerarHash('senha-que-nao-existe')

/** Depende só do contrato LibrarianRepository (inversão de dependência). */
export function criarAuthController({ librarians }: Pick<Dependencias, 'librarians'>) {
  return {
    async login(req: Request, res: Response) {
      const { usuario, senha } = (req.body ?? {}) as Record<string, unknown>
      if (!isTexto(usuario) || !isTexto(senha)) return invalido(res, ['usuario e senha são obrigatórios'])

      const bibliotecario = await librarians.buscarPorUsuario(usuario.trim())
      const confere = await conferirSenha(senha, bibliotecario?.senhaHash ?? (await hashFalso))
      if (!bibliotecario || !confere) return res.status(401).json(ErrorView.format('Usuário ou senha incorretos'))

      const sessao = { id: bibliotecario.id, usuario: bibliotecario.usuario }
      res.status(200).json(AuthView.sessao(gerarToken(sessao), sessao))
    },

    async eu(_req: Request, res: Response) {
      const bibliotecario = await librarians.buscar(res.locals.sessao.id)
      if (!bibliotecario) return res.status(401).json(ErrorView.format('Sessão inválida'))
      res.status(200).json(AuthView.bibliotecario(bibliotecario))
    },
  }
}

export type AuthController = ReturnType<typeof criarAuthController>
