/** Guarda o token de login do bibliotecário no navegador. */
const CHAVE = 'teca-kids:token'

export const ROTA_LOGIN = '/bibliotecario/entrar'

export const lerToken = () => localStorage.getItem(CHAVE)
export const salvarToken = (token: string) => localStorage.setItem(CHAVE, token)
export const sair = () => localStorage.removeItem(CHAVE)

/** Há token e ele ainda não venceu. */
export function estaLogado(): boolean {
  const token = lerToken()
  if (!token) return false
  try {
    const payload = token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload)) as { exp?: number }
    if (exp && exp * 1000 > Date.now()) return true
  } catch {
    // token malformado: trata como deslogado
  }
  sair()
  return false
}
