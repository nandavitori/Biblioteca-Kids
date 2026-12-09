// Testes das validações dos controladores. Não usam banco.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
// Os controladores dependem só dos contratos: importá-los não abre conexão com o banco.
import { validarBook } from '../src/controllers/BookController'
import { validarExtensao, validarLoan } from '../src/controllers/LoanController'
import { validarReader } from '../src/controllers/ReaderController'
import type { Loan } from '../src/repositories'

const HOJE = '2026-12-08'

describe('validarBook', () => {
  test('aceita só título e faixa, com valores padrão', () => {
    assert.deepEqual(validarBook({ titulo: '  A Pipa Azul ', faixa: '3-5' }), {
      dados: { titulo: 'A Pipa Azul', autor: null, faixa: '3-5', leituras: 0, destaqueDoMes: false, frase: null },
    })
  })

  test('título vazio não é salvo', () => {
    assert.deepEqual(validarBook({ titulo: '   ', faixa: '3-5' }).erros, ['titulo é obrigatório'])
  })

  test('faixa fora da lista é recusada', () => {
    assert.match(validarBook({ titulo: 'X', faixa: '13-15' }).erros![0]!, /faixa deve ser uma de/)
  })

  test('autor em branco vira null e autor não-texto é recusado', () => {
    assert.equal(validarBook({ titulo: 'X', faixa: '6-8', autor: '  ' }).dados!.autor, null)
    assert.deepEqual(validarBook({ titulo: 'X', faixa: '6-8', autor: 42 }).erros, ['autor deve ser um texto'])
  })

  test('na edição, campos ausentes mantêm o valor atual', () => {
    const atual = {
      id: 'x', titulo: 'X', autor: 'Ana', faixa: '6-8' as const, leituras: 5,
      destaqueDoMes: true, frase: 'Oi', disponivel: true,
    }
    assert.deepEqual(validarBook({ titulo: 'Y', faixa: '9-12' }, atual).dados, {
      titulo: 'Y', autor: 'Ana', faixa: '9-12', leituras: 5, destaqueDoMes: true, frase: 'Oi',
    })
    assert.equal(validarBook({ titulo: 'Y', faixa: '9-12', frase: null }, atual).dados!.frase, null)
  })

  test('leituras negativas ou fracionárias são recusadas', () => {
    assert.ok(validarBook({ titulo: 'X', faixa: '3-5', leituras: -1 }).erros)
    assert.ok(validarBook({ titulo: 'X', faixa: '3-5', leituras: 1.5 }).erros)
  })
})

describe('validarReader', () => {
  test('aceita nome, idade e turma', () => {
    assert.deepEqual(validarReader({ nome: ' Bruno ', idade: 6, turma: '1º B' }), {
      dados: { nome: 'Bruno', idade: 6, turma: '1º B' },
    })
  })

  test('nome vazio não é salvo', () => {
    assert.deepEqual(validarReader({ nome: '', idade: 6 }).erros, ['nome é obrigatório'])
  })

  test('idade precisa estar entre 3 e 12', () => {
    assert.ok(validarReader({ nome: 'A', idade: 3 }).dados)
    assert.ok(validarReader({ nome: 'A', idade: 12 }).dados)
    assert.ok(validarReader({ nome: 'A', idade: 2 }).erros)
    assert.ok(validarReader({ nome: 'A', idade: 13 }).erros)
    assert.ok(validarReader({ nome: 'A', idade: '6' }).erros)
  })
})

describe('validarLoan', () => {
  test('exige livro e leitor; sem data, o prazo é de 7 dias', () => {
    assert.deepEqual(validarLoan({ bookId: 'o-sapo-cantor', readerId: 2 }, HOJE).dados, {
      bookId: 'o-sapo-cantor', readerId: 2, dataPrevista: '2026-12-15',
    })
    assert.equal(validarLoan({}, HOJE).erros!.length, 2)
    assert.ok(validarLoan({ bookId: 'x', readerId: 0 }, HOJE).erros)
  })

  test('aceita uma data de devolução escolhida', () => {
    assert.equal(validarLoan({ bookId: 'x', readerId: 1, dataPrevista: '2026-12-20' }, HOJE).dados!.dataPrevista, '2026-12-20')
  })

  test('data de devolução precisa ser depois de hoje e em até 60 dias', () => {
    const erro = (dataPrevista: unknown) => validarLoan({ bookId: 'x', readerId: 1, dataPrevista }, HOJE).erros
    assert.deepEqual(erro(HOJE), ['dataPrevista deve ser depois de 2026-12-08'])
    assert.ok(erro('2026-12-01'))
    assert.ok(erro('2027-02-07')) // 61 dias
    assert.equal(erro('2027-02-06'), undefined) // 60 dias
    assert.ok(erro('2026-02-30'))
    assert.ok(erro('15/12/2026'))
  })
})

describe('validarExtensao', () => {
  const loan = (dataPrevista: string): Loan => ({
    id: 1, livro: { id: 'x', titulo: 'X', autor: null }, leitor: { id: 1, nome: 'Ana' },
    dataEmprestimo: '2026-12-01', dataPrevista, dataDevolucao: null,
  })

  test('nova data precisa ser depois da data atual', () => {
    assert.deepEqual(validarExtensao({ dataPrevista: '2026-12-15' }, loan('2026-12-15'), HOJE).erros, [
      'dataPrevista deve ser depois de 2026-12-15',
    ])
    assert.deepEqual(validarExtensao({ dataPrevista: '2026-12-22' }, loan('2026-12-15'), HOJE).dados, {
      dataPrevista: '2026-12-22',
    })
  })

  test('empréstimo atrasado: nova data precisa ser depois de hoje', () => {
    assert.ok(validarExtensao({ dataPrevista: '2026-12-07' }, loan('2026-12-05'), HOJE).erros)
    assert.ok(validarExtensao({ dataPrevista: '2026-12-09' }, loan('2026-12-05'), HOJE).dados)
  })

  test('sem data é recusado', () => {
    assert.ok(validarExtensao({}, loan('2026-12-15'), HOJE).erros)
  })
})
