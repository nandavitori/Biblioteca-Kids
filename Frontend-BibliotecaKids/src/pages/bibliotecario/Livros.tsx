import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useLoaderData, useLocation, useRevalidator, useSearchParams } from 'react-router'
import { avisar, avisarErro } from '../../components/avisos'
import { Cabecalho } from '../../components/Cabecalho'
import { ConfirmarRemocao } from '../../components/ConfirmarRemocao'
import { botaoEditar, botaoPrimario, botaoRemover } from '../../components/estilos'
import { FiltroFaixa } from '../../components/FiltroFaixa'
import { GrupoFaixa } from '../../components/GrupoFaixa'
import { CartaoLivroBibliotecario } from '../../components/livro'
import { Vazio } from '../../components/Vazio'
import { FAIXAS, isFaixa, livrosPorFaixa, type Book } from '../../data/books'
import { livrosApi } from '../../services/livros'

const botaoNovo = (
  <Link to="/bibliotecario/livros/novo" className={botaoPrimario}>
    <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
    Novo livro
  </Link>
)

/** B02 Estante do bibliotecário: lista, filtra, edita e remove livros (US02, US03) */
export function LivrosBibliotecario() {
  const livros = useLoaderData<Book[]>()
  const { revalidate } = useRevalidator()
  const [params, setParams] = useSearchParams()
  /** Id do livro recém-cadastrado, vindo da tela "Novo livro". */
  const novo = (useLocation().state as { novo?: string } | null)?.novo
  const [paraRemover, setParaRemover] = useState<Book>()
  const [removendo, setRemovendo] = useState(false)

  const valor = params.get('faixa')
  const faixa = isFaixa(valor) ? valor : null
  const grupos = FAIXAS.filter((f) => !faixa || f.id === faixa)
    .map((f) => ({
      ...f,
      // O livro novo aparece primeiro.
      livros: livrosPorFaixa(f.id, livros).sort((a, b) => Number(b.id === novo) - Number(a.id === novo)),
    }))
    .filter((g) => g.livros.length > 0)

  async function remover() {
    if (!paraRemover) return
    setRemovendo(true)
    try {
      await livrosApi.remover(paraRemover.id)
      avisar('Livro removido.', 'Ele saiu da estante.')
      setParaRemover(undefined)
      await revalidate()
    } catch (erro) {
      avisarErro(erro)
    } finally {
      setRemovendo(false)
    }
  }

  return (
    <>
      <Cabecalho titulo="Estante de livros" subtitulo="Escolha um livro para ler." acao={livros.length > 0 && botaoNovo} />

      {livros.length === 0 ? (
        <Vazio
          titulo="A estante está vazia."
          texto="Vamos colocar o primeiro livro?"
          acao={
            <Link to="/bibliotecario/livros/novo" className={botaoPrimario}>
              Colocar livro
            </Link>
          }
        />
      ) : (
        <>
          <div className="mt-6">
            <FiltroFaixa valor={faixa} aoMudar={(f) => setParams(f ? { faixa: f } : {})} />
          </div>

          {grupos.length === 0 ? (
            <Vazio titulo="Ainda não há livros dessa idade." texto="Que tal cadastrar um?" acao={botaoNovo} />
          ) : (
            <div className="mt-8 flex flex-col gap-8">
              {grupos.map((g) => (
                <GrupoFaixa key={g.id} faixa={g.id} rotulo={g.rotulo} quantidade={g.livros.length}>
                  {g.livros.map((livro) => (
                    <li key={livro.id}>
                      <CartaoLivroBibliotecario
                        livro={livro}
                        novo={livro.id === novo}
                        acao={
                          <div className="flex shrink-0 flex-col gap-2">
                            <Link
                              to={`/bibliotecario/livros/${encodeURIComponent(livro.id)}/editar`}
                              className={botaoEditar}
                              aria-label={`Editar ${livro.titulo}`}
                              title="Editar"
                            >
                              <Pencil className="size-5" strokeWidth={2.2} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className={botaoRemover}
                              onClick={() => setParaRemover(livro)}
                              disabled={!livro.disponivel}
                              aria-label={`Remover ${livro.titulo}`}
                              title={livro.disponivel ? 'Remover' : 'Está emprestado: devolva antes de remover'}
                            >
                              <Trash2 className="size-5" strokeWidth={2.2} aria-hidden="true" />
                            </button>
                          </div>
                        }
                      />
                    </li>
                  ))}
                </GrupoFaixa>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmarRemocao
        aberto={!!paraRemover}
        titulo="Remover este livro?"
        nome={paraRemover?.titulo ?? ''}
        detalhe={paraRemover?.autor && `de ${paraRemover.autor}`}
        consequencia="Ele vai sair da estante."
        removendo={removendo}
        aoConfirmar={remover}
        aoFechar={() => setParaRemover(undefined)}
      />
    </>
  )
}
