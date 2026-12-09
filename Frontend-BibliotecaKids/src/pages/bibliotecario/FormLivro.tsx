import { useState, type FormEvent } from 'react'
import { useLoaderData, useNavigate } from 'react-router'
import { avisar, avisarErro } from '../../components/avisos'
import { Cabecalho } from '../../components/Cabecalho'
import { Campo } from '../../components/Campo'
import { botaoPrimario, botaoSecundario, cartao, entrada } from '../../components/estilos'
import { CapaLivro, InfoLivro, TagFaixa } from '../../components/livro'
import { FAIXAS, type Book, type Faixa } from '../../data/books'
import { livrosApi } from '../../services/livros'

/** B03 Novo livro (US01) e Editar livro: o loader traz o livro na edição e null no cadastro. */
export function FormLivro() {
  const livro = useLoaderData<Book | null>()
  // A chave recria o formulário (e o estado) se o livro mudar.
  return <Formulario key={livro?.id ?? 'novo'} livro={livro} />
}

function Formulario({ livro: atual }: { livro: Book | null }) {
  const navigate = useNavigate()
  const [titulo, setTitulo] = useState(atual?.titulo ?? '')
  const [autor, setAutor] = useState(atual?.autor ?? '')
  const [faixa, setFaixa] = useState<Faixa>(atual?.faixa ?? '3-5')
  const [tentouSalvar, setTentouSalvar] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const semTitulo = titulo.trim() === ''
  const erroTitulo = tentouSalvar && semTitulo ? 'Falta o título. Escreva o nome do livro.' : undefined

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setTentouSalvar(true)
    if (semTitulo) return document.getElementById('titulo')?.focus()

    setSalvando(true)
    try {
      const dados = { titulo: titulo.trim(), autor: autor.trim() || null, faixa }
      if (atual) {
        const livro = await livrosApi.atualizar(atual.id, dados)
        avisar('Livro atualizado!', 'As mudanças já estão na estante.')
        navigate(`/bibliotecario/livros?faixa=${livro.faixa}`)
      } else {
        const livro = await livrosApi.criar(dados)
        avisar('Livro salvo!', 'Ele já está na estante.')
        navigate(`/bibliotecario/livros?faixa=${livro.faixa}`, { state: { novo: livro.id } })
      }
    } catch (erro) {
      avisarErro(erro)
      setSalvando(false)
    }
  }

  return (
    <>
      <Cabecalho
        titulo={atual ? 'Editar livro' : 'Novo livro'}
        subtitulo={atual ? 'Mude o que precisar e toque em Salvar livro.' : 'Preencha e toque em Salvar livro.'}
      />

      <form onSubmit={salvar} noValidate className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr]">
        <div className={`${cartao} flex flex-col gap-6`}>
          <Campo id="titulo" rotulo="Título do livro (obrigatório)" erro={erroTitulo}>
            <input
              id="titulo"
              className={entrada}
              placeholder="Ex.: A Pipa Azul"
              value={titulo}
              maxLength={120}
              aria-invalid={!!erroTitulo}
              aria-describedby={erroTitulo ? 'titulo-ajuda' : undefined}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </Campo>

          <Campo id="autor" rotulo="Autor">
            <input
              id="autor"
              className={entrada}
              placeholder="Ex.: Mila Santos"
              value={autor}
              maxLength={120}
              onChange={(e) => setAutor(e.target.value)}
            />
          </Campo>

          <fieldset>
            <legend className="mb-2 font-titulo text-xl font-bold">Para qual idade?</legend>
            <div className="grid grid-cols-3 gap-3">
              {FAIXAS.map((f) => (
                <label
                  key={f.id}
                  className="flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-2xl border-[3px] border-borda bg-white text-center font-titulo leading-tight has-checked:border-tinta has-checked:bg-sol has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta"
                >
                  <input
                    type="radio"
                    name="faixa"
                    value={f.id}
                    checked={faixa === f.id}
                    onChange={() => setFaixa(f.id)}
                    className="sr-only"
                  />
                  <span className="text-2xl font-bold">{f.id.replace('-', ' a ')}</span>
                  <span className="text-tinta-suave">anos</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="flex flex-col gap-4">
          <section aria-labelledby="previa" className={`${cartao} flex flex-col gap-4`}>
            <h2 id="previa" className="text-xl">
              Assim vai ficar
            </h2>
            <div className="flex items-center gap-4 rounded-2xl bg-white p-4">
              <CapaLivro faixa={faixa} />
              <div className="flex min-w-0 flex-col items-start gap-2">
                <InfoLivro livro={{ titulo: titulo.trim() || 'Sem título', autor: autor.trim() || undefined }} />
                <TagFaixa faixa={faixa} />
              </div>
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <button type="button" className={botaoSecundario} onClick={() => navigate('/bibliotecario/livros')}>
              Cancelar
            </button>
            <button type="submit" className={`${botaoPrimario} flex-1`} disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar livro'}
            </button>
          </div>
          <p className="text-sm text-tinta-suave">O título não pode ficar vazio.</p>
        </aside>
      </form>
    </>
  )
}
