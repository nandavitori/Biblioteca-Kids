/**
 * Inversão de dependência na prática: a MESMA API (rotas, controladores e visões)
 * roda com repositórios em memória, sem Postgres e sem mudar uma linha do src/.
 */
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { criarApp } from '../src/app'
import {
  LivroOcupadoError,
  type Book,
  type BookRepository,
  type Dependencias,
  type Loan,
  type LoanRepository,
  type Reader,
  type ReaderRepository,
} from '../src/repositories'

process.env.JWT_SECRET ??= 'segredo-de-teste'

const livros: Book[] = []
const leitores: Reader[] = []
const emprestimos: Loan[] = []

const books: BookRepository = {
  async listar() {
    return livros.map((l) => ({ ...l, disponivel: !emprestimos.some((e) => e.livro.id === l.id && !e.dataDevolucao) }))
  },
  async buscar(id) {
    return (await books.listar()).find((l) => l.id === id)
  },
  async criar(dados) {
    const livro = { ...dados, id: `livro-${livros.length + 1}`, disponivel: true }
    livros.push(livro)
    return livro
  },
  async atualizar(id, dados) {
    const i = livros.findIndex((l) => l.id === id)
    if (i < 0) return undefined
    livros[i] = { ...livros[i]!, ...dados }
    return books.buscar(id)
  },
  async remover(id) {
    const i = livros.findIndex((l) => l.id === id)
    return i >= 0 && livros.splice(i, 1).length === 1
  },
}

const readers: ReaderRepository = {
  async listar() { return leitores },
  async buscar(id) { return leitores.find((l) => l.id === id) },
  async criar(dados) {
    const leitor = { ...dados, id: leitores.length + 1 }
    leitores.push(leitor)
    return leitor
  },
  async atualizar(id, dados) {
    const leitor = leitores.find((l) => l.id === id)
    return leitor && Object.assign(leitor, dados)
  },
  async remover(id) {
    const i = leitores.findIndex((l) => l.id === id)
    return i >= 0 && leitores.splice(i, 1).length === 1
  },
}

const ativo = (id: number) => emprestimos.find((e) => e.id === id && !e.dataDevolucao)
const loans: LoanRepository = {
  async listarAtivos() { return emprestimos.filter((e) => !e.dataDevolucao) },
  async buscar(id) { return emprestimos.find((e) => e.id === id) },
  async leitorTemEmprestimo(readerId) { return emprestimos.some((e) => e.leitor.id === readerId && !e.dataDevolucao) },
  async criar({ bookId, readerId, dataEmprestimo, dataPrevista }) {
    if (emprestimos.some((e) => e.livro.id === bookId && !e.dataDevolucao)) throw new LivroOcupadoError()
    const livro = livros.find((l) => l.id === bookId)!
    livro.leituras++
    const leitor = leitores.find((l) => l.id === readerId)!
    const loan: Loan = {
      id: emprestimos.length + 1,
      livro: { id: livro.id, titulo: livro.titulo, autor: livro.autor },
      leitor: { id: leitor.id, nome: leitor.nome },
      dataEmprestimo, dataPrevista, dataDevolucao: null,
    }
    emprestimos.push(loan)
    return loan
  },
  async devolver(id, data) {
    const loan = ativo(id)
    return loan && Object.assign(loan, { dataDevolucao: data })
  },
  async estender(id, dataPrevista) {
    const loan = ativo(id)
    return loan && Object.assign(loan, { dataPrevista })
  },
}

const deps: Dependencias = {
  books,
  readers,
  loans,
  librarians: {
    async buscarPorUsuario() { return undefined },
    async buscar(id) { return { id, usuario: 'teste' } },
    async salvar() {},
  },
  // Relógio fixo: o teste não depende do dia em que roda.
  hoje: () => '2026-12-08',
}

let servidor: Server
let api: (metodo: string, caminho: string, corpo?: unknown) => Promise<{ status: number; corpo: any }>

before(async () => {
  const { gerarToken } = await import('../src/utils/token')
  const token = gerarToken({ id: 1, usuario: 'teste' })
  servidor = await new Promise((ok) => {
    const s = criarApp(deps).listen(0, '127.0.0.1', () => ok(s))
  })
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api`
  api = async (metodo, caminho, corpo) => {
    const res = await fetch(base + caminho, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, ...(corpo !== undefined && { 'Content-Type': 'application/json' }) },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
    const texto = await res.text()
    return { status: res.status, corpo: texto ? JSON.parse(texto) : undefined }
  }
})
after(() => new Promise<void>((ok) => servidor.close(() => ok())))

test('a API funciona com repositórios em memória (sem banco)', async () => {
  assert.equal((await api('POST', '/books', { titulo: 'A Pipa Azul', faixa: '3-5' })).status, 201)
  assert.equal((await api('POST', '/readers', { nome: 'Bruno', idade: 6 })).status, 201)

  const emprestimo = await api('POST', '/loans', { bookId: 'livro-1', readerId: 1 })
  assert.equal(emprestimo.status, 201)
  assert.equal(emprestimo.corpo.dataEmprestimo, '2026-12-08')
  assert.equal(emprestimo.corpo.dataPrevista, '2026-12-15')

  // As mesmas regras valem, venham os dados de onde vierem.
  assert.equal((await api('POST', '/loans', { bookId: 'livro-1', readerId: 1 })).status, 409)
  assert.equal((await api('DELETE', '/readers/1')).status, 409)

  const estendido = await api('PATCH', '/loans/1/prazo', { dataPrevista: '2026-12-22' })
  assert.equal(estendido.corpo.dataPrevista, '2026-12-22')
  assert.equal((await api('PATCH', '/loans/1/devolucao')).corpo.dataDevolucao, '2026-12-08')
  assert.equal((await api('GET', '/books/livro-1')).corpo.disponivel, true)
})
