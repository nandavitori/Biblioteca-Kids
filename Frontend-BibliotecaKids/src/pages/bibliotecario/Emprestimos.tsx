import { useState } from 'react'
import { useLoaderData, useRevalidator } from 'react-router'
import { avisar, avisarErro } from '../../components/avisos'
import { Cabecalho } from '../../components/Cabecalho'
import { Campo } from '../../components/Campo'
import { EstenderPrazo } from '../../components/EstenderPrazo'
import { botaoPrimario, botaoSecundario, cartao, entrada } from '../../components/estilos'
import { CapaLivro, InfoLivro, StatusLivro } from '../../components/livro'
import type { Book } from '../../data/books'
import {
  atrasado,
  dentroDosLimites,
  diaMes,
  hoje,
  limitesDevolucao,
  PRAZO_DIAS,
  somarDias,
  type Loan,
} from '../../data/loans'
import type { Reader } from '../../data/readers'
import { emprestimosApi } from '../../services/emprestimos'

export interface DadosEmprestimos {
  livros: Book[]
  leitores: Reader[]
  emprestimos: Loan[]
}

const opcao =
  'flex cursor-pointer items-center gap-3 rounded-2xl border-[3px] border-borda bg-white transition has-checked:border-tinta has-checked:bg-sol has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta has-disabled:cursor-not-allowed has-disabled:opacity-60'

/** B07 Empréstimos: emprestar (com data de devolução), estender o prazo e devolver (US07, US08) */
export function Emprestimos() {
  const { livros, leitores, emprestimos } = useLoaderData<DadosEmprestimos>()
  const { revalidate } = useRevalidator()
  const [livroId, setLivroId] = useState<string>()
  const [leitorId, setLeitorId] = useState<number>()
  const [dataPrevista, setDataPrevista] = useState(() => somarDias(hoje(), PRAZO_DIAS))
  const [emprestando, setEmprestando] = useState(false)
  const [devolvendo, setDevolvendo] = useState<number>()
  const [paraEstender, setParaEstender] = useState<Loan>()
  const [estendendo, setEstendendo] = useState(false)

  const limites = limitesDevolucao()
  const dataValida = dentroDosLimites(dataPrevista, limites)

  // Disponíveis primeiro.
  const opcoesLivros = [...livros].sort((a, b) => Number(b.disponivel) - Number(a.disponivel))
  const faixaDe = (id: string) => livros.find((l) => l.id === id)?.faixa
  const pronto = !!livroId && !!leitorId && livros.some((l) => l.id === livroId && l.disponivel) && dataValida

  async function emprestar() {
    if (!livroId || !leitorId) return
    setEmprestando(true)
    try {
      const emprestimo = await emprestimosApi.criar(livroId, leitorId, dataPrevista)
      avisar('Empréstimo feito!', `Devolver até ${diaMes(emprestimo.dataPrevista)}.`)
      setLivroId(undefined)
      setLeitorId(undefined)
      setDataPrevista(somarDias(hoje(), PRAZO_DIAS))
      await revalidate()
    } catch (erro) {
      avisarErro(erro)
      await revalidate()
    } finally {
      setEmprestando(false)
    }
  }

  async function estender(novaData: string) {
    if (!paraEstender) return
    setEstendendo(true)
    try {
      const emprestimo = await emprestimosApi.estender(paraEstender.id, novaData)
      avisar('Prazo estendido!', `Devolver até ${diaMes(emprestimo.dataPrevista)}.`)
      setParaEstender(undefined)
      await revalidate()
    } catch (erro) {
      avisarErro(erro)
    } finally {
      setEstendendo(false)
    }
  }

  async function devolver(emprestimo: Loan) {
    setDevolvendo(emprestimo.id)
    try {
      await emprestimosApi.devolver(emprestimo.id)
      avisar('Livro devolvido!', 'Está disponível.')
      await revalidate()
    } catch (erro) {
      avisarErro(erro)
    } finally {
      setDevolvendo(undefined)
    }
  }

  return (
    <>
      <Cabecalho titulo="Empréstimos" subtitulo="Escolha um livro e um leitor." />

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[3fr_2fr]">
        <section aria-label="Novo empréstimo" className={`${cartao} flex min-w-0 flex-col gap-6`}>
          <fieldset className="min-w-0">
            <legend className="mb-3 font-titulo text-xl font-bold">1. Escolha o livro</legend>
            {livros.length === 0 ? (
              <p className="text-tinta-suave">Ainda não há livros na estante.</p>
            ) : (
              <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto p-1">
                {opcoesLivros.map((livro) => (
                  <label key={livro.id} className={`${opcao} p-3`}>
                    <input
                      type="radio"
                      name="livro"
                      className="sr-only"
                      checked={livroId === livro.id}
                      disabled={!livro.disponivel}
                      onChange={() => setLivroId(livro.id)}
                    />
                    <CapaLivro faixa={livro.faixa} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <InfoLivro livro={livro} />
                      {!livro.disponivel && (
                        <span className="text-sm text-tinta-suave">Esse livro já está com outra criança.</span>
                      )}
                    </span>
                    <StatusLivro disponivel={livro.disponivel} />
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="mb-3 font-titulo text-xl font-bold">2. Quem vai levar?</legend>
            {leitores.length === 0 ? (
              <p className="text-tinta-suave">Ainda não há leitores cadastrados.</p>
            ) : (
              <div className="flex max-h-[220px] flex-wrap gap-3 overflow-y-auto p-1">
                {leitores.map((leitor) => (
                  <label key={leitor.id} className={`${opcao} min-h-12 rounded-pilula px-5 font-titulo text-lg font-semibold`}>
                    <input
                      type="radio"
                      name="leitor"
                      className="sr-only"
                      checked={leitorId === leitor.id}
                      onChange={() => setLeitorId(leitor.id)}
                    />
                    {leitor.nome}
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <Campo
            id="data-prevista"
            rotulo="3. Devolver até"
            dica={`O prazo normal é de ${PRAZO_DIAS} dias. Pode ser até ${diaMes(limites.max)}.`}
            erro={dataValida ? undefined : `Escolha uma data de ${diaMes(limites.min)} a ${diaMes(limites.max)}.`}
          >
            <input
              id="data-prevista"
              type="date"
              className={`${entrada} max-w-64`}
              value={dataPrevista}
              min={limites.min}
              max={limites.max}
              aria-invalid={!dataValida}
              aria-describedby="data-prevista-ajuda"
              onChange={(e) => setDataPrevista(e.target.value)}
            />
          </Campo>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-fundo p-4">
            <p className="font-semibold" aria-live="polite">
              {pronto ? `Devolver até ${diaMes(dataPrevista)}.` : 'Escolha o livro e quem vai levar.'}
            </p>
            <button type="button" className={botaoPrimario} onClick={emprestar} disabled={!pronto || emprestando}>
              {emprestando ? 'Emprestando...' : 'Emprestar'}
            </button>
          </div>
        </section>

        <section aria-labelledby="emprestados" className={`${cartao} min-w-0`}>
          <h2 id="emprestados" className="text-2xl">
            Emprestados agora
          </h2>
          {emprestimos.length === 0 ? (
            <p className="mt-4 text-tinta-suave">Nenhum livro está emprestado.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {emprestimos.map((emprestimo) => {
                const faixa = faixaDe(emprestimo.livro.id)
                const emAtraso = atrasado(emprestimo)
                return (
                  <li key={emprestimo.id} className="flex flex-col gap-3 rounded-2xl bg-white p-3">
                    <div className="flex items-center gap-3">
                      {faixa && <CapaLivro faixa={faixa} />}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-titulo text-lg leading-tight font-bold">{emprestimo.livro.titulo}</span>
                        <span className="truncate text-sm">com {emprestimo.leitor.nome}</span>
                        <span className="text-sm text-tinta-suave">emprestado em {diaMes(emprestimo.dataEmprestimo)}</span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`text-sm ${emAtraso ? 'font-bold' : 'text-tinta-suave'}`}>
                            devolver até {diaMes(emprestimo.dataPrevista)}
                          </span>
                          {emAtraso && (
                            <span className="rounded-pilula border-2 border-tinta bg-emprestado px-2 text-xs font-bold">
                              Atrasado
                            </span>
                          )}
                        </span>
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        className={`${botaoSecundario} min-h-10 px-4 text-base`}
                        onClick={() => setParaEstender(emprestimo)}
                        disabled={devolvendo !== undefined}
                        aria-label={`Estender o prazo de ${emprestimo.livro.titulo}`}
                      >
                        Estender
                      </button>
                      <button
                        type="button"
                        className={`${botaoSecundario} min-h-10 px-4 text-base`}
                        onClick={() => devolver(emprestimo)}
                        disabled={devolvendo !== undefined}
                        aria-label={`Devolver ${emprestimo.livro.titulo}`}
                      >
                        {devolvendo === emprestimo.id ? '...' : 'Devolver'}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <EstenderPrazo
        emprestimo={paraEstender}
        salvando={estendendo}
        aoConfirmar={estender}
        aoFechar={() => setParaEstender(undefined)}
      />
    </>
  )
}
