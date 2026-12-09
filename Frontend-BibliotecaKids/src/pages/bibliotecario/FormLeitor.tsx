import { Minus, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLoaderData, useNavigate } from 'react-router'
import { AvatarLeitor } from '../../components/AvatarLeitor'
import { avisar, avisarErro } from '../../components/avisos'
import { Cabecalho } from '../../components/Cabecalho'
import { Campo } from '../../components/Campo'
import { botaoIcone, botaoPrimario, botaoSecundario, cartao, entrada } from '../../components/estilos'
import { IDADE_MAX, IDADE_MIN, rotuloIdade, rotuloTurma, type Reader } from '../../data/readers'
import { leitoresApi } from '../../services/leitores'

/** B06 Novo leitor (US04) e Editar leitor: o loader traz o leitor na edição e null no cadastro. */
export function FormLeitor() {
  const leitor = useLoaderData<Reader | null>()
  // A chave recria o formulário (e o estado) se o leitor mudar.
  return <Formulario key={leitor?.id ?? 'novo'} leitor={leitor} />
}

function Formulario({ leitor: atual }: { leitor: Reader | null }) {
  const navigate = useNavigate()
  const [nome, setNome] = useState(atual?.nome ?? '')
  const [idade, setIdade] = useState(atual?.idade ?? 6)
  const [turma, setTurma] = useState(atual?.turma ?? '')
  const [tentouSalvar, setTentouSalvar] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const semNome = nome.trim() === ''
  const erroNome = tentouSalvar && semNome ? 'Falta o nome. Escreva o nome da criança.' : undefined
  const noLimite = idade === IDADE_MIN || idade === IDADE_MAX
  const mudarIdade = (passo: number) => setIdade((i) => Math.min(IDADE_MAX, Math.max(IDADE_MIN, i + passo)))

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setTentouSalvar(true)
    if (semNome) return document.getElementById('nome')?.focus()

    setSalvando(true)
    try {
      const dados = { nome: nome.trim(), idade, turma: turma.trim() || null }
      if (atual) {
        await leitoresApi.atualizar(atual.id, dados)
        avisar('Leitor atualizado!', 'As mudanças já estão na lista.')
        navigate('/bibliotecario/leitores')
      } else {
        const leitor = await leitoresApi.criar(dados)
        avisar('Leitor salvo!', 'Já está na lista.')
        navigate('/bibliotecario/leitores', { state: { novo: leitor.id } })
      }
    } catch (erro) {
      avisarErro(erro)
      setSalvando(false)
    }
  }

  return (
    <>
      <Cabecalho
        titulo={atual ? 'Editar leitor' : 'Novo leitor'}
        subtitulo={atual ? 'Mude o que precisar e toque em Salvar leitor.' : 'Preencha e toque em Salvar leitor.'}
      />

      <form onSubmit={salvar} noValidate className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr]">
        <div className={`${cartao} flex flex-col gap-6`}>
          <Campo id="nome" rotulo="Nome da criança (obrigatório)" erro={erroNome}>
            <input
              id="nome"
              className={entrada}
              placeholder="Ex.: Bruno"
              value={nome}
              maxLength={80}
              aria-invalid={!!erroNome}
              aria-describedby={erroNome ? 'nome-ajuda' : undefined}
              onChange={(e) => setNome(e.target.value)}
            />
          </Campo>

          <Campo
            id="idade"
            rotulo="Idade"
            dica={noLimite ? `A idade vai de ${IDADE_MIN} a ${IDADE_MAX} anos.` : `Pode ser de ${IDADE_MIN} a ${IDADE_MAX} anos.`}
          >
            <div className="flex items-center gap-4">
              <button
                type="button"
                className={botaoIcone}
                onClick={() => mudarIdade(-1)}
                disabled={idade === IDADE_MIN}
                aria-label="Diminuir idade"
              >
                <Minus className="size-5" strokeWidth={2.6} aria-hidden="true" />
              </button>
              <output
                id="idade"
                aria-live="polite"
                aria-describedby="idade-ajuda"
                className="min-w-28 rounded-2xl border-[3px] border-borda bg-white px-4 py-2 text-center font-titulo text-2xl font-bold"
              >
                {rotuloIdade(idade)}
              </output>
              <button
                type="button"
                className={botaoIcone}
                onClick={() => mudarIdade(1)}
                disabled={idade === IDADE_MAX}
                aria-label="Aumentar idade"
              >
                <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
              </button>
            </div>
          </Campo>

          <Campo id="turma" rotulo="Turma">
            <input
              id="turma"
              className={entrada}
              placeholder="Ex.: 1º B"
              value={turma}
              maxLength={40}
              onChange={(e) => setTurma(e.target.value)}
            />
          </Campo>
        </div>

        <aside className="flex flex-col gap-4">
          <section aria-labelledby="previa" className={`${cartao} flex flex-col gap-4`}>
            <h2 id="previa" className="text-xl">
              Assim vai ficar
            </h2>
            <div className="flex items-center gap-4 rounded-2xl bg-white p-4">
              <AvatarLeitor nome={nome} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-titulo text-xl leading-tight font-bold">{nome.trim() || 'Sem nome'}</span>
                <span className="text-tinta-suave">{rotuloIdade(idade)}</span>
                {turma.trim() && <span className="truncate text-sm text-tinta-suave">{rotuloTurma(turma.trim())}</span>}
              </div>
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <button type="button" className={botaoSecundario} onClick={() => navigate('/bibliotecario/leitores')}>
              Cancelar
            </button>
            <button type="submit" className={`${botaoPrimario} flex-1`} disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar leitor'}
            </button>
          </div>
          <p className="text-sm text-tinta-suave">O nome não pode ficar vazio.</p>
        </aside>
      </form>
    </>
  )
}
