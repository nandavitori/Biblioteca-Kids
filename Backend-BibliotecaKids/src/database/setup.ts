/**
 * npm run db:setup
 * Cria as tabelas (se ainda não existirem) e o bibliotecário de ADMIN_USUARIO / ADMIN_SENHA.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { db } from '../config/database'
import { LibrarianModel } from '../models/LibrarianModel'
import { gerarHash } from '../utils/senha'

export async function criarTabelas() {
  await db.query(readFileSync(join(__dirname, 'schema.sql'), 'utf8'))
}

async function main() {
  await criarTabelas()
  console.log('Tabelas prontas.')

  const usuario = process.env.ADMIN_USUARIO?.trim()
  const senha = process.env.ADMIN_SENHA
  if (!usuario || !senha) {
    console.log('ADMIN_USUARIO e ADMIN_SENHA não definidos: nenhum bibliotecário criado.')
    return
  }
  if (senha.length < 8) throw new Error('ADMIN_SENHA precisa ter pelo menos 8 caracteres.')
  await LibrarianModel.salvar(usuario, await gerarHash(senha))
  console.log(`Bibliotecário "${usuario}" pronto.`)
}

if (require.main === module) {
  main()
    .catch((erro) => {
      console.error(erro instanceof Error ? erro.message : erro)
      process.exitCode = 1
    })
    .finally(() => db.end())
}
