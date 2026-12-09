/**
 * npm run db:seed
 * Opcional: coloca no banco os livros e leitores do protótipo, para demonstração.
 * Só roda se as tabelas estiverem vazias.
 */
import { db, transacao } from '../config/database'
import { slug } from '../models/BookModel'

const LIVROS = [
  ['O Sapo Cantor', 'Leo Prado', '3-5', 12],
  ['A Lua Sonolenta', 'Bia Souza', '3-5', 9],
  ['Cores do Céu', 'Ana Lima', '3-5', 6],
  ['O Dragão Gentil', 'Caio Reis', '6-8', 18],
  ['Casa na Árvore', 'Lia Mendes', '6-8', 8],
  ['Viagem à Lua', 'Rui Costa', '6-8', 15],
  ['O Farol Secreto', 'Nina Alves', '9-12', 7],
  ['Mapas e Piratas', 'Davi Rocha', '9-12', 10],
  ['Ilha dos Sonhos', 'Clara Dias', '9-12', 5],
] as const

const LEITORES = [
  ['Ana Clara', 6, '1º A'],
  ['Pedro', 7, '2º A'],
  ['Maria Luísa', 5, 'Infantil 5'],
  ['João', 9, '4º B'],
  ['Sofia', 8, '3º A'],
  ['Lucas', 10, '5º A'],
  ['Helena', 4, 'Infantil 4'],
  ['Miguel', 11, '6º A'],
] as const

async function main() {
  const { rows } = await db.query<{ livros: number; leitores: number }>(
    'SELECT (SELECT count(*) FROM books)::int AS livros, (SELECT count(*) FROM readers)::int AS leitores',
  )
  const { livros, leitores } = rows[0]!

  await transacao(async (client) => {
    if (livros === 0) {
      for (const [titulo, autor, faixa, leituras] of LIVROS) {
        const destaque = titulo === 'Mapas e Piratas'
        await client.query(
          `INSERT INTO books (id, titulo, autor, faixa, leituras, destaque_do_mes, frase)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [slug(titulo), titulo, autor, faixa, leituras, destaque, destaque ? 'Siga o mapa e boa viagem!' : null],
        )
      }
      console.log(`${LIVROS.length} livros cadastrados.`)
    } else console.log('Já existem livros: nenhum livro adicionado.')

    if (leitores === 0) {
      for (const [nome, idade, turma] of LEITORES)
        await client.query('INSERT INTO readers (nome, idade, turma) VALUES ($1, $2, $3)', [nome, idade, turma])
      console.log(`${LEITORES.length} leitores cadastrados.`)
    } else console.log('Já existem leitores: nenhum leitor adicionado.')
  })
}

main()
  .catch((erro) => {
    console.error(erro instanceof Error ? erro.message : erro)
    process.exitCode = 1
  })
  .finally(() => db.end())
