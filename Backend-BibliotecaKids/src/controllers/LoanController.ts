import type { Request, Response } from 'express'
import { LivroOcupadoError, PRAZO_DIAS, PRAZO_MAX_DIAS, type Dependencias, type Loan } from '../repositories'
import { isData, somarDias } from '../utils/datas'
import { LoanView } from '../views/LoanView'
import { conflito, idNumerico, invalido, isTexto, naoEncontrado, type Validacao } from './validacao'

const LIVRO_OCUPADO = new LivroOcupadoError().message

/**
 * A data de devolução precisa ser depois de `minimo` e no máximo PRAZO_MAX_DIAS depois de hoje.
 * Devolve a mensagem de erro, ou `undefined` se a data estiver boa.
 */
function erroDataPrevista(data: unknown, hoje: string, minimo = hoje): string | undefined {
  if (!isData(data)) return 'dataPrevista deve ser uma data no formato AAAA-MM-DD'
  if (data <= minimo) return `dataPrevista deve ser depois de ${minimo}`
  if (data > somarDias(hoje, PRAZO_MAX_DIAS)) return `dataPrevista pode ser no máximo ${PRAZO_MAX_DIAS} dias depois de hoje`
}

/** Sem `dataPrevista`, o prazo é de PRAZO_DIAS dias. */
export function validarLoan(
  corpo: unknown,
  hoje: string,
): Validacao<{ bookId: string; readerId: number; dataPrevista: string }> {
  const { bookId, readerId, dataPrevista = somarDias(hoje, PRAZO_DIAS) } = (corpo ?? {}) as Record<string, unknown>
  const erros: string[] = []
  if (!isTexto(bookId)) erros.push('bookId é obrigatório')
  if (!Number.isSafeInteger(readerId) || (readerId as number) < 1) erros.push('readerId deve ser o id de um leitor')
  const erroData = erroDataPrevista(dataPrevista, hoje)
  if (erroData) erros.push(erroData)
  if (erros.length) return { erros }
  return { dados: { bookId: bookId as string, readerId: readerId as number, dataPrevista: dataPrevista as string } }
}

/** Estender: a nova data precisa ser depois da data atual (e de hoje, se já estiver atrasado). */
export function validarExtensao(corpo: unknown, loan: Loan, hoje: string): Validacao<{ dataPrevista: string }> {
  const { dataPrevista } = (corpo ?? {}) as Record<string, unknown>
  const minimo = loan.dataPrevista > hoje ? loan.dataPrevista : hoje
  const erro = erroDataPrevista(dataPrevista, hoje, minimo)
  return erro ? { erros: [erro] } : { dados: { dataPrevista: dataPrevista as string } }
}

const naoExiste = (res: Response) => naoEncontrado(res, 'Empréstimo não encontrado')
const jaDevolvido = (res: Response) => conflito(res, 'Esse livro já foi devolvido.')

/**
 * Recebe os repositórios e o relógio prontos (inversão de dependência):
 * não sabe se os dados estão no Postgres ou na memória, nem de onde vem a data de hoje.
 */
export function criarLoanController({ books, readers, loans, hoje }: Pick<Dependencias, 'books' | 'readers' | 'loans' | 'hoje'>) {
  /** Empréstimo do :id da URL, ou `undefined`. */
  async function buscarDaUrl(req: Request<{ id: string }>) {
    const id = idNumerico(req.params.id)
    return id ? loans.buscar(id) : undefined
  }

  return {
    async listar(_req: Request, res: Response) {
      res.status(200).json(LoanView.toCollectionJSON(await loans.listarAtivos()))
    },

    async criar(req: Request, res: Response) {
      const dataEmprestimo = hoje()
      const { dados, erros } = validarLoan(req.body, dataEmprestimo)
      if (!dados) return invalido(res, erros)

      const [book, reader] = await Promise.all([books.buscar(dados.bookId), readers.buscar(dados.readerId)])
      if (!book) return naoEncontrado(res, 'Livro não encontrado')
      if (!reader) return naoEncontrado(res, 'Leitor não encontrado')
      if (!book.disponivel) return conflito(res, LIVRO_OCUPADO)

      try {
        const loan = await loans.criar({ bookId: book.id, readerId: reader.id, dataEmprestimo, dataPrevista: dados.dataPrevista })
        res.status(201).json(LoanView.toJSON(loan))
      } catch (erro) {
        if (erro instanceof LivroOcupadoError) return conflito(res, LIVRO_OCUPADO)
        throw erro
      }
    },

    async estender(req: Request<{ id: string }>, res: Response) {
      const loan = await buscarDaUrl(req)
      if (!loan) return naoExiste(res)
      if (loan.dataDevolucao) return jaDevolvido(res)
      const { dados, erros } = validarExtensao(req.body, loan, hoje())
      if (!dados) return invalido(res, erros)
      const estendido = await loans.estender(loan.id, dados.dataPrevista)
      if (!estendido) return jaDevolvido(res)
      res.status(200).json(LoanView.toJSON(estendido))
    },

    async devolver(req: Request<{ id: string }>, res: Response) {
      const loan = await buscarDaUrl(req)
      if (!loan) return naoExiste(res)
      if (loan.dataDevolucao) return jaDevolvido(res)
      const devolvido = await loans.devolver(loan.id, hoje())
      if (!devolvido) return jaDevolvido(res)
      res.status(200).json(LoanView.toJSON(devolvido))
    },
  }
}

export type LoanController = ReturnType<typeof criarLoanController>
