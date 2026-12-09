import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useLoaderData, useLocation, useRevalidator } from 'react-router'
import { AvatarLeitor } from '../../components/AvatarLeitor'
import { avisar, avisarErro } from '../../components/avisos'
import { Cabecalho } from '../../components/Cabecalho'
import { ConfirmarRemocao } from '../../components/ConfirmarRemocao'
import { botaoEditar, botaoPrimario, botaoRemover } from '../../components/estilos'
import { Vazio } from '../../components/Vazio'
import { rotuloIdade, rotuloTurma, type Reader } from '../../data/readers'
import { leitoresApi } from '../../services/leitores'

/** B05 Nossos leitores: lista, edita e remove (US05, US06) */
export function Leitores() {
  const leitores = useLoaderData<Reader[]>()
  const { revalidate } = useRevalidator()
  /** Id do leitor recém-cadastrado, vindo da tela "Novo leitor". */
  const novo = (useLocation().state as { novo?: number } | null)?.novo
  const [paraRemover, setParaRemover] = useState<Reader>()
  const [removendo, setRemovendo] = useState(false)

  // O leitor novo aparece primeiro.
  const ordenados = [...leitores].sort((a, b) => Number(b.id === novo) - Number(a.id === novo))

  async function remover() {
    if (!paraRemover) return
    setRemovendo(true)
    try {
      await leitoresApi.remover(paraRemover.id)
      avisar('Leitor removido.', 'Saiu da lista.')
      setParaRemover(undefined)
      await revalidate()
    } catch (erro) {
      avisarErro(erro)
    } finally {
      setRemovendo(false)
    }
  }

  const botaoNovo = (
    <Link to="/bibliotecario/leitores/novo" className={botaoPrimario}>
      <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
      Novo leitor
    </Link>
  )

  return (
    <>
      <Cabecalho titulo="Nossos leitores" subtitulo="Crianças que leem com a gente." acao={leitores.length > 0 && botaoNovo} />

      {leitores.length === 0 ? (
        <Vazio
          titulo="Ainda não temos leitores."
          texto="Vamos cadastrar a primeira criança?"
          acao={
            <Link to="/bibliotecario/leitores/novo" className={botaoPrimario}>
              Cadastrar leitor
            </Link>
          }
        />
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ordenados.map((leitor) => (
            <li key={leitor.id}>
              <article
                className={`flex items-center gap-4 rounded-cartao bg-creme p-5 shadow-cartao ${
                  leitor.id === novo ? 'outline-[3px] outline-sol' : ''
                }`}
              >
                <AvatarLeitor nome={leitor.nome} id={leitor.id} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-titulo text-xl leading-tight font-bold">{leitor.nome}</span>
                  <span className="text-tinta-suave">{rotuloIdade(leitor.idade)}</span>
                  {leitor.turma && <span className="truncate text-sm text-tinta-suave">{rotuloTurma(leitor.turma)}</span>}
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Link
                    to={`/bibliotecario/leitores/${leitor.id}/editar`}
                    className={botaoEditar}
                    aria-label={`Editar ${leitor.nome}`}
                    title="Editar"
                  >
                    <Pencil className="size-5" strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className={botaoRemover}
                    onClick={() => setParaRemover(leitor)}
                    aria-label={`Remover ${leitor.nome}`}
                    title="Remover"
                  >
                    <Trash2 className="size-5" strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <ConfirmarRemocao
        aberto={!!paraRemover}
        titulo="Remover este leitor?"
        nome={paraRemover?.nome ?? ''}
        detalhe={paraRemover && [rotuloIdade(paraRemover.idade), paraRemover.turma && rotuloTurma(paraRemover.turma)].filter(Boolean).join(' · ')}
        consequencia="O nome vai sair da lista."
        removendo={removendo}
        aoConfirmar={remover}
        aoFechar={() => setParaRemover(undefined)}
      />
    </>
  )
}
