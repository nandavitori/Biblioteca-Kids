import type { Response } from 'express'
import { ErrorView } from '../views/ErrorView'

export const isTexto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''

/** Texto opcional: string vazia ou só espaços vira null. */
export const textoOpcional = (v: unknown): string | null | false =>
  v === undefined || v === null ? null : typeof v === 'string' ? v.trim() || null : false

/** Converte o :id da URL em inteiro positivo, ou `null`. */
export const idNumerico = (v: string): number | null => (/^[1-9]\d{0,9}$/.test(v) ? Number(v) : null)

export type Validacao<T> = { dados: T; erros?: undefined } | { dados?: undefined; erros: string[] }

export const invalido = (res: Response, erros: string[]) =>
  res.status(400).json(ErrorView.format('Dados inválidos', erros))

export const naoEncontrado = (res: Response, mensagem: string) => res.status(404).json(ErrorView.format(mensagem))

export const conflito = (res: Response, mensagem: string) => res.status(409).json(ErrorView.format(mensagem))
