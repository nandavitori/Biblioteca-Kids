/**
 * Testes de integração: sobem a API e fazem requisições HTTP de verdade contra um Postgres.
 *
 * - Com TEST_DATABASE_URL (ex.: um branch de testes no Neon): usa esse banco.
 *   ATENÇÃO: as tabelas são esvaziadas no início.
 * - Sem TEST_DATABASE_URL: sobe um Postgres em memória (PGlite), sem instalar nada.
 */
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import { after, before, describe, test } from 'node:test'

let base = ''
let token = ''
let encerrar: () => Promise<void> = async () => {}

async function api(metodo: string, caminho: string, corpo?: unknown, comToken = true) {
  const res = await fetch(`${base}/api${caminho}`, {
    method: metodo,
    headers: {
      ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
      ...(comToken && token && { Authorization: `Bearer ${token}` }),
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  })
  const texto = await res.text()
  return { status: res.status, corpo: texto ? JSON.parse(texto) : undefined }
}

before(async () => {
  process.env.JWT_SECRET = 'segredo-de-teste'
  const paradas: (() => Promise<unknown>)[] = []

  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
  } else {
    const { PGlite } = await import('@electric-sql/pglite')
    const { unaccent } = await import('@electric-sql/pglite/contrib/unaccent')
    const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
    const pg = await PGlite.create({ extensions: { unaccent } })
    const servidorPg = new PGLiteSocketServer({ db: pg, port: 0, host: '127.0.0.1' })
    await servidorPg.start()
    // O PGlite atende uma conexão por vez.
    process.env.PG_POOL_MAX = '1'
    process.env.DATABASE_URL = `postgresql://postgres@${servidorPg.getServerConn()}/postgres?sslmode=disable`
    paradas.push(() => servidorPg.stop(), () => pg.close())
  }

  const { db } = await import('../src/config/database')
  const { criarTabelas } = await import('../src/database/setup')
  const { LibrarianModel } = await import('../src/models/LibrarianModel')
  const { gerarHash } = await import('../src/utils/senha')
  const { criarApp } = await import('../src/app')
  const { dependenciasPostgres } = await import('../src/container')
  const app = criarApp(dependenciasPostgres)

  await criarTabelas()
  await db.query('TRUNCATE loans, books, readers, librarians RESTART IDENTITY CASCADE')
  await LibrarianModel.salvar('biblio', await gerarHash('senha-forte-123'))

  const servidor: Server = await new Promise((ok) => {
    const s = app.listen(0, '127.0.0.1', () => ok(s))
  })
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`

  encerrar = async () => {
    await new Promise((ok) => servidor.close(ok))
    await db.end()
    for (const parar of paradas) await parar()
  }
})

after(() => encerrar())

describe('login do bibliotecário', () => {
  test('senha errada → 401', async () => {
    const r = await api('POST', '/auth/login', { usuario: 'biblio', senha: 'errada' })
    assert.equal(r.status, 401)
    assert.equal(r.corpo.erro.mensagem, 'Usuário ou senha incorretos')
  })

  test('rotas do bibliotecário exigem login', async () => {
    assert.equal((await api('GET', '/readers')).status, 401)
    assert.equal((await api('GET', '/loans')).status, 401)
    assert.equal((await api('POST', '/books', { titulo: 'X', faixa: '3-5' })).status, 401)
    assert.equal((await api('GET', '/auth/me', undefined)).status, 401)
  })

  test('login certo devolve token', async () => {
    const r = await api('POST', '/auth/login', { usuario: 'biblio', senha: 'senha-forte-123' })
    assert.equal(r.status, 200)
    assert.equal(r.corpo.bibliotecario.usuario, 'biblio')
    token = r.corpo.token
    const eu = await api('GET', '/auth/me')
    assert.deepEqual(eu.corpo, { id: 1, usuario: 'biblio' })
  })
})

describe('livros (US01–US03)', () => {
  test('cadastra, lista e busca', async () => {
    const criado = await api('POST', '/books', { titulo: 'A Pipa Azul', autor: 'Mila Santos', faixa: '3-5' })
    assert.equal(criado.status, 201)
    assert.deepEqual(criado.corpo, {
      id: 'a-pipa-azul', titulo: 'A Pipa Azul', autor: 'Mila Santos', faixa: '3-5', leituras: 0, disponivel: true,
    })

    const semAutor = await api('POST', '/books', { titulo: 'A Pipa Azul', faixa: '6-8' })
    assert.equal(semAutor.corpo.id, 'a-pipa-azul-2')
    assert.equal(semAutor.corpo.autor, undefined)

    // A criança vê a lista sem login.
    const lista = await api('GET', '/books', undefined, false)
    assert.equal(lista.status, 200)
    assert.deepEqual(lista.corpo.map((l: { id: string }) => l.id), ['a-pipa-azul', 'a-pipa-azul-2'])
    assert.equal((await api('GET', '/books?faixa=6-8', undefined, false)).corpo.length, 1)
    assert.equal((await api('GET', '/books?q=PIPA', undefined, false)).corpo.length, 2)
    assert.equal((await api('GET', '/books?q=mila', undefined, false)).corpo.length, 1)
    assert.equal((await api('GET', '/books/a-pipa-azul', undefined, false)).status, 200)
    assert.equal((await api('GET', '/books/nao-existe', undefined, false)).status, 404)
  })

  test('busca ignora acentos', async () => {
    await api('POST', '/books', { titulo: 'Viagem à Lua', autor: 'Rui Costa', faixa: '6-8' })
    assert.equal((await api('GET', '/books?q=viagem a lua')).corpo.length, 1)
  })

  test('livro sem título não é salvo', async () => {
    const r = await api('POST', '/books', { titulo: ' ', faixa: '3-5' })
    assert.equal(r.status, 400)
    assert.deepEqual(r.corpo.erro.detalhes, ['titulo é obrigatório'])
  })

  test('só existe um destaque do mês', async () => {
    await api('PUT', '/books/a-pipa-azul', { titulo: 'A Pipa Azul', faixa: '3-5', destaqueDoMes: true, frase: 'Voe!' })
    await api('PUT', '/books/a-pipa-azul-2', { titulo: 'A Pipa Azul', faixa: '6-8', destaqueDoMes: true })
    const destaques = await api('GET', '/books?destaque=true')
    assert.deepEqual(destaques.corpo.map((l: { id: string }) => l.id), ['a-pipa-azul-2'])
  })

  test('remove livro', async () => {
    assert.equal((await api('DELETE', '/books/a-pipa-azul-2')).status, 204)
    assert.equal((await api('DELETE', '/books/a-pipa-azul-2')).status, 404)
  })
})

describe('leitores (US04–US06)', () => {
  test('cadastra e lista', async () => {
    const r = await api('POST', '/readers', { nome: 'Bruno', idade: 6, turma: '1º B' })
    assert.equal(r.status, 201)
    assert.deepEqual(r.corpo, { id: 1, nome: 'Bruno', idade: 6, turma: '1º B' })
    await api('POST', '/readers', { nome: 'Pedro', idade: 7 })
    const lista = await api('GET', '/readers')
    assert.deepEqual(lista.corpo.map((l: { nome: string }) => l.nome), ['Bruno', 'Pedro'])
  })

  test('leitor sem nome ou com idade fora de 3 a 12 não é salvo', async () => {
    assert.equal((await api('POST', '/readers', { nome: '', idade: 6 })).status, 400)
    assert.equal((await api('POST', '/readers', { nome: 'Ana', idade: 13 })).status, 400)
  })

  test('edita e remove', async () => {
    const r = await api('PUT', '/readers/2', { nome: 'Pedro', idade: 8, turma: '3º A' })
    assert.equal(r.corpo.turma, '3º A')
    assert.equal((await api('DELETE', '/readers/2')).status, 204)
    assert.equal((await api('GET', '/readers/2')).status, 404)
    assert.equal((await api('GET', '/readers/abc')).status, 404)
  })
})

describe('empréstimos (US07–US08)', () => {
  let emprestimo = 0

  test('empresta: livro fica indisponível e ganha uma leitura', async () => {
    const r = await api('POST', '/loans', { bookId: 'a-pipa-azul', readerId: 1 })
    assert.equal(r.status, 201)
    assert.equal(r.corpo.livro.titulo, 'A Pipa Azul')
    assert.equal(r.corpo.leitor.nome, 'Bruno')
    assert.equal(r.corpo.dataDevolucao, null)
    const dias = (Date.parse(r.corpo.dataPrevista) - Date.parse(r.corpo.dataEmprestimo)) / 86_400_000
    assert.equal(dias, 7)
    emprestimo = r.corpo.id

    const livro = await api('GET', '/books/a-pipa-azul', undefined, false)
    assert.equal(livro.corpo.disponivel, false)
    assert.equal(livro.corpo.leituras, 1)
    assert.equal((await api('GET', '/books?disponivel=false')).corpo.length, 1)
    assert.equal((await api('GET', '/loans')).corpo.length, 1)
  })

  test('só livro disponível pode ser emprestado', async () => {
    const r = await api('POST', '/loans', { bookId: 'a-pipa-azul', readerId: 1 })
    assert.equal(r.status, 409)
    assert.equal(r.corpo.erro.mensagem, 'Esse livro já está com outra criança.')
  })

  test('livro ou leitor inexistente → 404', async () => {
    assert.equal((await api('POST', '/loans', { bookId: 'nao-existe', readerId: 1 })).status, 404)
    assert.equal((await api('POST', '/loans', { bookId: 'viagem-a-lua', readerId: 99 })).status, 404)
  })

  test('livro emprestado e leitor com livro não podem ser removidos', async () => {
    assert.equal((await api('DELETE', '/books/a-pipa-azul')).status, 409)
    assert.equal((await api('DELETE', '/readers/1')).status, 409)
  })

  test('estende o prazo', async () => {
    const atual = (await api('GET', '/loans')).corpo[0]
    const mais7 = new Date(Date.parse(atual.dataPrevista) + 7 * 86_400_000).toISOString().slice(0, 10)
    const r = await api('PATCH', `/loans/${emprestimo}/prazo`, { dataPrevista: mais7 })
    assert.equal(r.status, 200)
    assert.equal(r.corpo.dataPrevista, mais7)
    // A nova data precisa ser depois da atual.
    assert.equal((await api('PATCH', `/loans/${emprestimo}/prazo`, { dataPrevista: atual.dataPrevista })).status, 400)
    assert.equal((await api('PATCH', '/loans/999/prazo', { dataPrevista: mais7 })).status, 404)
  })

  test('devolve: livro volta a ficar disponível', async () => {
    const r = await api('PATCH', `/loans/${emprestimo}/devolucao`)
    assert.equal(r.status, 200)
    assert.ok(r.corpo.dataDevolucao)
    assert.equal((await api('PATCH', `/loans/${emprestimo}/devolucao`)).status, 409)
    assert.equal((await api('GET', '/books/a-pipa-azul', undefined, false)).corpo.disponivel, true)
    assert.deepEqual((await api('GET', '/loans')).corpo, [])
    // Devolvido não pode ser estendido.
    assert.equal((await api('PATCH', `/loans/${emprestimo}/prazo`, { dataPrevista: '2099-01-01' })).status, 409)
  })

  test('empresta com data de devolução escolhida', async () => {
    const r = await api('POST', '/loans', { bookId: 'viagem-a-lua', readerId: 1, dataPrevista: '1999-01-01' })
    assert.equal(r.status, 400)
    const daquiADoisDias = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)
    const ok = await api('POST', '/loans', { bookId: 'viagem-a-lua', readerId: 1, dataPrevista: daquiADoisDias })
    assert.equal(ok.status, 201)
    assert.equal(ok.corpo.dataPrevista, daquiADoisDias)
    assert.equal((await api('PATCH', `/loans/${ok.corpo.id}/devolucao`)).status, 200)
  })

  test('depois da devolução, livro e leitor podem ser removidos', async () => {
    assert.equal((await api('DELETE', '/books/a-pipa-azul')).status, 204)
    assert.equal((await api('DELETE', '/readers/1')).status, 204)
  })
})

test('rota desconhecida → 404 no formato de erro', async () => {
  const r = await api('GET', '/nada')
  assert.deepEqual(r.corpo, { erro: { mensagem: 'Rota não encontrada' } })
})
