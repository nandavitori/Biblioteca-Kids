import jwt from 'jsonwebtoken'

export interface Sessao {
  id: number
  usuario: string
}

const segredo = () => {
  const valor = process.env.JWT_SECRET
  if (!valor) throw new Error('Defina JWT_SECRET no arquivo .env.')
  return valor
}

export const DURACAO_TOKEN = '8h'

export const gerarToken = ({ id, usuario }: Sessao) =>
  jwt.sign({ usuario }, segredo(), { subject: String(id), expiresIn: DURACAO_TOKEN })

/** Devolve a sessão ou `null` se o token for inválido ou estiver vencido. */
export function lerToken(token: string): Sessao | null {
  try {
    const dados = jwt.verify(token, segredo(), { algorithms: ['HS256'] })
    if (typeof dados === 'string' || !dados.sub || typeof dados.usuario !== 'string') return null
    return { id: Number(dados.sub), usuario: dados.usuario }
  } catch {
    return null
  }
}
