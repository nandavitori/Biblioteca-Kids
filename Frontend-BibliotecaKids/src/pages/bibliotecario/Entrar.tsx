import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Campo } from '../../components/Campo'
import { botaoPrimario, cartao, entrada } from '../../components/estilos'
import { Marca } from '../../components/Marca'
import { ErroApi } from '../../services/api'
import { entrar } from '../../services/auth'

/** Só volta para páginas da área do bibliotecário (evita redirecionar para outro site). */
const destinoSeguro = (de: string | null) =>
  de && /^\/bibliotecario(\/[\w/-]*)?$/.test(de) && !de.startsWith('/bibliotecario/entrar') ? de : '/bibliotecario'

/** Login do bibliotecário. Não há link para cá: chega-se pela URL ou ao abrir a área sem estar logado. */
export function Entrar() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!usuario.trim() || !senha) return setErro('Preencha o usuário e a senha.')
    setEnviando(true)
    setErro(undefined)
    try {
      await entrar(usuario.trim(), senha)
      navigate(destinoSeguro(params.get('de')), { replace: true })
    } catch (falha) {
      setErro(falha instanceof ErroApi ? falha.message : 'Algo deu errado. Tente de novo.')
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-[1024px] flex-col px-12 pt-9 pb-12">
      <Marca />
      <form onSubmit={enviar} noValidate className={`${cartao} mx-auto mt-12 flex w-full max-w-[460px] flex-col gap-5 p-8`}>
        <div>
          <h1 className="text-3xl">Área do bibliotecário</h1>
          <p className="mt-1 text-tinta-suave">Entre para cuidar dos livros e leitores.</p>
        </div>

        {params.get('expirou') && !erro && (
          <p className="rounded-2xl bg-sol px-4 py-3 font-semibold">Sua sessão acabou. Entre de novo.</p>
        )}

        <Campo id="usuario" rotulo="Usuário">
          <input
            id="usuario"
            className={entrada}
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoFocus
          />
        </Campo>
        <Campo id="senha" rotulo="Senha" erro={erro}>
          <input
            id="senha"
            type="password"
            className={entrada}
            autoComplete="current-password"
            value={senha}
            aria-invalid={!!erro}
            aria-describedby={erro ? 'senha-ajuda' : undefined}
            onChange={(e) => setSenha(e.target.value)}
          />
        </Campo>

        <button type="submit" className={`${botaoPrimario} mt-2`} disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
        <Link to="/" className="text-center font-semibold text-tinta-suave underline-offset-4 hover:underline">
          Voltar ao início
        </Link>
      </form>
    </main>
  )
}
