import type { Request, Response } from 'express'
import { IDADE_MAX, IDADE_MIN, type DadosReader, type Dependencias, type Reader } from '../repositories'
import { ReaderView } from '../views/ReaderView'
import { conflito, idNumerico, invalido, isTexto, naoEncontrado, textoOpcional, type Validacao } from './validacao'

/** Campos opcionais ausentes mantêm o valor de `atual`. */
export function validarReader(corpo: unknown, atual?: Reader): Validacao<DadosReader> {
  const c = (corpo ?? {}) as Record<string, unknown>
  const { nome, idade } = c
  const turma = textoOpcional('turma' in c ? c.turma : atual?.turma)

  const erros: string[] = []
  if (!isTexto(nome)) erros.push('nome é obrigatório')
  if (!Number.isInteger(idade) || (idade as number) < IDADE_MIN || (idade as number) > IDADE_MAX)
    erros.push(`idade deve ser um número inteiro de ${IDADE_MIN} a ${IDADE_MAX}`)
  if (turma === false) erros.push('turma deve ser um texto')

  if (erros.length) return { erros }
  return { dados: { nome: (nome as string).trim(), idade: idade as number, turma: turma as string | null } }
}

const leitorNaoEncontrado = (res: Response) => naoEncontrado(res, 'Leitor não encontrado')

/** Depende só dos contratos de leitor e empréstimo (inversão de dependência). */
export function criarReaderController({ readers, loans }: Pick<Dependencias, 'readers' | 'loans'>) {
  return {
    async listar(_req: Request, res: Response) {
      res.status(200).json(ReaderView.toCollectionJSON(await readers.listar()))
    },

    async buscar(req: Request<{ id: string }>, res: Response) {
      const id = idNumerico(req.params.id)
      const reader = id && (await readers.buscar(id))
      if (!reader) return leitorNaoEncontrado(res)
      res.status(200).json(ReaderView.toJSON(reader))
    },

    async criar(req: Request, res: Response) {
      const { dados, erros } = validarReader(req.body)
      if (!dados) return invalido(res, erros)
      res.status(201).json(ReaderView.toJSON(await readers.criar(dados)))
    },

    async atualizar(req: Request<{ id: string }>, res: Response) {
      const id = idNumerico(req.params.id)
      const atual = id && (await readers.buscar(id))
      if (!atual) return leitorNaoEncontrado(res)
      const { dados, erros } = validarReader(req.body, atual)
      if (!dados) return invalido(res, erros)
      const reader = await readers.atualizar(atual.id, dados)
      if (!reader) return leitorNaoEncontrado(res)
      res.status(200).json(ReaderView.toJSON(reader))
    },

    async remover(req: Request<{ id: string }>, res: Response) {
      const id = idNumerico(req.params.id)
      if (!id || !(await readers.buscar(id))) return leitorNaoEncontrado(res)
      if (await loans.leitorTemEmprestimo(id))
        return conflito(res, 'Essa criança está com um livro. Registre a devolução antes de remover.')
      if (!(await readers.remover(id))) return leitorNaoEncontrado(res)
      res.status(204).end()
    },
  }
}

export type ReaderController = ReturnType<typeof criarReaderController>
