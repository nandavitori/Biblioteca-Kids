import { createElement } from 'react'
import { toast } from 'react-toastify'
import { ErroApi } from '../services/api'
import { Aviso } from './Aviso'

/** Aviso curto de sucesso, ex.: avisar('Livro salvo!', 'Ele já está na estante.') */
export const avisar = (titulo: string, texto?: string) => toast(createElement(Aviso, { titulo, texto }))

/** Mostra a mensagem que veio da API (ou uma genérica). */
export function avisarErro(erro: unknown) {
  const texto = erro instanceof ErroApi ? erro.message : 'Algo deu errado. Tente de novo.'
  toast(createElement(Aviso, { titulo: 'Ops!', texto, erro: true }))
}
