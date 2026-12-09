import { DURACAO_TOKEN } from '../utils/token'

export const AuthView = {
  sessao(token: string, bibliotecario: { id: number; usuario: string }) {
    return { token, expiraEm: DURACAO_TOKEN, bibliotecario }
  },

  bibliotecario({ id, usuario }: { id: number; usuario: string }) {
    return { id, usuario }
  },
}
