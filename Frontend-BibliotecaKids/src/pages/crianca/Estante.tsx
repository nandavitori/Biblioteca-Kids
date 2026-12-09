import { useLoaderData, useSearchParams } from 'react-router'
import { Cabecalho } from '../../components/Cabecalho'
import { FiltroFaixa } from '../../components/FiltroFaixa'
import { GrupoFaixa } from '../../components/GrupoFaixa'
import { CartaoLivroCrianca } from '../../components/livro'
import { Vazio } from '../../components/Vazio'
import { FAIXAS, isFaixa, livrosPorFaixa, type Book } from '../../data/books'

/** C02 Estante da criança (+ C02b–d filtradas, C02e vazia) */
export function Estante() {
  const livros = useLoaderData<Book[]>()
  const [params, setParams] = useSearchParams()
  const valor = params.get('faixa')
  const faixa = isFaixa(valor) ? valor : null

  const grupos = FAIXAS.filter((f) => !faixa || f.id === faixa)
    .map((f) => ({ ...f, livros: livrosPorFaixa(f.id, livros) }))
    .filter((g) => g.livros.length > 0)

  return (
    <>
      <Cabecalho titulo="Estante de livros" subtitulo="Escolha um livro para ler." />

      <div className="mt-6">
        <FiltroFaixa valor={faixa} aoMudar={(f) => setParams(f ? { faixa: f } : {})} />
      </div>

      {grupos.length === 0 ? (
        <Vazio titulo="Ainda não há livros aqui." texto="Logo chegam histórias novas. Volte depois!" />
      ) : (
        <div className="mt-8 flex flex-col gap-8">
          {grupos.map((g) => (
            <GrupoFaixa key={g.id} faixa={g.id} rotulo={g.rotulo} quantidade={g.livros.length}>
              {g.livros.map((livro) => (
                <li key={livro.id}>
                  <CartaoLivroCrianca livro={livro} />
                </li>
              ))}
            </GrupoFaixa>
          ))}
        </div>
      )}
    </>
  )
}
