import { lerToken, ROTA_LOGIN, sair } from './sessao'

const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api').replace(/\/+$/, '')

/** Erro devolvido pela API no formato `{ erro: { mensagem, detalhes } }`. */
export class ErroApi extends Error {
  status: number
  detalhes: string[]

  constructor(status: number, mensagem: string, detalhes: string[] = []) {
    super(mensagem)
    this.name = 'ErroApi'
    this.status = status
    this.detalhes = detalhes
  }
}

interface Opcoes {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  corpo?: unknown
}

export async function api<T>(caminho: string, { metodo = 'GET', corpo }: Opcoes = {}): Promise<T> {
  const token = lerToken()
  let resposta: Response
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: {
        ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
  } catch {
    throw new ErroApi(0, 'Não deu para falar com a biblioteca agora. Tente de novo.')
  }

  // Sessão vencida: volta para o login.
  if (resposta.status === 401 && token) {
    sair()
    window.location.assign(`${ROTA_LOGIN}?expirou=1`)
  }

  if (!resposta.ok) {
    const json = await resposta.json().catch(() => null)
    throw new ErroApi(
      resposta.status,
      json?.erro?.mensagem ?? 'Algo deu errado. Tente de novo.',
      json?.erro?.detalhes ?? [],
    )
  }
  return (resposta.status === 204 ? undefined : await resposta.json()) as T
}
