import { randomBytes, scrypt, timingSafeEqual, type BinaryLike } from 'node:crypto'

const scryptAsync = (senha: BinaryLike, sal: BinaryLike, tamanho: number) =>
  new Promise<Buffer>((ok, falha) => scrypt(senha, sal, tamanho, (erro, chave) => (erro ? falha(erro) : ok(chave))))

const TAMANHO = 64

/** Gera "sal:hash" em hexadecimal. A senha em texto nunca é guardada. */
export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16)
  const hash = await scryptAsync(senha, sal, TAMANHO)
  return `${sal.toString('hex')}:${hash.toString('hex')}`
}

export async function conferirSenha(senha: string, guardado: string): Promise<boolean> {
  const [sal, hash] = guardado.split(':')
  if (!sal || !hash) return false
  const esperado = Buffer.from(hash, 'hex')
  const calculado = await scryptAsync(senha, Buffer.from(sal, 'hex'), esperado.length)
  return timingSafeEqual(esperado, calculado)
}
