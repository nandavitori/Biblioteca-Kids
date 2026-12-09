import type { Request, Response } from 'express'
import { FAIXAS, type Book, type DadosBook, type Dependencias, type Faixa, type Filtros } from '../repositories'
import { BookView } from '../views/BookView'
import { conflito, invalido, isTexto, naoEncontrado, textoOpcional, type Validacao } from './validacao'

const isFaixa = (v: unknown): v is Faixa => FAIXAS.includes(v as Faixa)
const erroFaixa = `faixa deve ser uma de: ${FAIXAS.join(', ')}`

/** Campos opcionais ausentes mantêm o valor de `atual`. */
export function validarBook(corpo: unknown, atual?: Book): Validacao<DadosBook> {
  const c = (corpo ?? {}) as Record<string, unknown>
  const {
    titulo,
    faixa,
    leituras = atual?.leituras ?? 0,
    destaqueDoMes = atual?.destaqueDoMes ?? false,
  } = c
  const autor = textoOpcional('autor' in c ? c.autor : atual?.autor)
  const frase = textoOpcional('frase' in c ? c.frase : atual?.frase)

  const erros: string[] = []
  if (!isTexto(titulo)) erros.push('titulo é obrigatório')
  if (autor === false) erros.push('autor deve ser um texto')
  if (!isFaixa(faixa)) erros.push(erroFaixa)
  if (!Number.isSafeInteger(leituras) || (leituras as number) < 0)
    erros.push('leituras deve ser um inteiro maior ou igual a 0')
  if (typeof destaqueDoMes !== 'boolean') erros.push('destaqueDoMes deve ser true ou false')
  if (frase === false) erros.push('frase deve ser um texto ou null')

  if (erros.length) return { erros }
  return {
      dados: {
        titulo: (titulo as string).trim(),
        autor: autor as string | null,
        faixa: faixa as Faixa,
        leituras: leituras as number,
        destaqueDoMes: destaqueDoMes as boolean,
        frase: frase as string | null,
      },
    }
  }

  const booleano = (v: unknown) => (v === 'true' ? true : v === 'false' ? false : undefined)

  const livroNaoEncontrado = (res: Response) => naoEncontrado(res, 'Livro não encontrado')

  /**
   * O controlador recebe o repositório pronto (inversão de dependência):
   * depende do contrato BookRepository, não do Postgres.
   */
  export function criarBookController({ books }: Pick<Dependencias, 'books'>) {
    return {
    async listar(req: Request, res: Response) {
      const { faixa, q, destaque, disponivel } = req.query
      const filtros: Filtros = {}
      if (faixa !== undefined) {
        if (!isFaixa(faixa)) return invalido(res, [erroFaixa])
        filtros.faixa = faixa
      }
      if (destaque !== undefined) {
        filtros.destaque = booleano(destaque)
        if (filtros.destaque === undefined) return invalido(res, ['destaque deve ser true ou false'])
      }
      if (disponivel !== undefined) {
        filtros.disponivel = booleano(disponivel)
        if (filtros.disponivel === undefined) return invalido(res, ['disponivel deve ser true ou false'])
      }
      if (isTexto(q)) filtros.q = q.trim()
      res.status(200).json(BookView.toCollectionJSON(await books.listar(filtros)))
    },

    async buscar(req: Request<{ id: string }>, res: Response) {
      const book = await books.buscar(req.params.id)
      if (!book) return livroNaoEncontrado(res)
      res.status(200).json(BookView.toJSON(book))
    },

    async criar(req: Request, res: Response) {
      const { dados, erros } = validarBook(req.body)
      if (!dados) return invalido(res, erros)
      res.status(201).json(BookView.toJSON(await books.criar(dados)))
    },

    async atualizar(req: Request<{ id: string }>, res: Response) {
      const atual = await books.buscar(req.params.id)
      if (!atual) return livroNaoEncontrado(res)
      const { dados, erros } = validarBook(req.body, atual)
      if (!dados) return invalido(res, erros)
      const book = await books.atualizar(atual.id, dados)
      if (!book) return livroNaoEncontrado(res)
      res.status(200).json(BookView.toJSON(book))
    },

    async remover(req: Request<{ id: string }>, res: Response) {
      const book = await books.buscar(req.params.id)
      if (!book) return livroNaoEncontrado(res)
      if (!book.disponivel) return conflito(res, 'Esse livro está emprestado. Registre a devolução antes de remover.')
      if (!(await books.remover(book.id))) return livroNaoEncontrado(res)
      res.status(204).end()
    },
  }
}

export type BookController = ReturnType<typeof criarBookController>
