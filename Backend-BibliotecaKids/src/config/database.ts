import { Pool, types, type PoolClient } from 'pg'

if (!process.env.DATABASE_URL) {
  throw new Error('Defina DATABASE_URL no arquivo .env (string de conexão do Postgres/Neon).')
}

// Colunas DATE chegam como texto 'AAAA-MM-DD', sem conversão de fuso horário.
types.setTypeParser(types.builtins.DATE, (valor) => valor)

/**
 * O Neon manda `?sslmode=require` na URL. Trocamos por `verify-full` (confere o certificado),
 * que é o que o `pg` já faz hoje, mas deixando de depender do comportamento antigo.
 */
const connectionString = process.env.DATABASE_URL.replace(/([?&]sslmode=)(prefer|require|verify-ca)\b/, '$1verify-full')

export const db = new Pool({
  connectionString,
  max: Number(process.env.PG_POOL_MAX ?? 10),
})

/** Algo que executa SQL: o pool ou o client de uma transação. */
export type Executor = Pick<PoolClient, 'query'>

/** Roda `fn` dentro de BEGIN/COMMIT, desfazendo tudo (ROLLBACK) se der erro. */
export async function transacao<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const resultado = await fn(client)
    await client.query('COMMIT')
    return resultado
  } catch (erro) {
    await client.query('ROLLBACK')
    throw erro
  } finally {
    client.release()
  }
}
