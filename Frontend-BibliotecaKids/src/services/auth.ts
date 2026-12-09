import { api } from './api'
import { salvarToken } from './sessao'

interface Sessao {
  token: string
  bibliotecario: { id: number; usuario: string }
}

export async function entrar(usuario: string, senha: string) {
  const sessao = await api<Sessao>('/auth/login', { metodo: 'POST', corpo: { usuario, senha } })
  salvarToken(sessao.token)
  return sessao.bibliotecario
}
