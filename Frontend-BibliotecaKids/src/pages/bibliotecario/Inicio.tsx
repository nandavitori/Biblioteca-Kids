import { ArrowLeftRight, BookOpen, Star, Users } from 'lucide-react'
import { useNavigate } from 'react-router'
import { CartaoAtalho } from '../../components/CartaoAtalho'
import { Brilho, Nuvem } from '../../components/decor/Decor'
import { botaoSecundario } from '../../components/estilos'
import { Frase } from '../../components/Frase'
import { Marca } from '../../components/Marca'
import { sair } from '../../services/sessao'

/** B01 Início do bibliotecário */
export function InicioBibliotecario() {
  const navigate = useNavigate()

  function trocarDePessoa() {
    sair()
    navigate('/')
  }

  return (
    <main className="relative mx-auto flex min-h-svh max-w-[1024px] flex-col px-12 pt-9 pb-12">
      <Nuvem className="absolute top-6 left-[560px] w-31 max-lg:hidden" />
      <Brilho className="absolute top-30 left-[520px] w-7 max-lg:hidden" />

      <div className="flex items-center justify-between gap-4">
        <Marca />
        <button type="button" className={botaoSecundario} onClick={trocarDePessoa}>
          <ArrowLeftRight className="size-5" strokeWidth={2.2} aria-hidden="true" />
          Trocar de pessoa
        </button>
      </div>

      <section className="mt-8">
        <h1 className="text-[40px] leading-tight">Olá, bibliotecário!</h1>
        <p className="mt-2 text-lg text-tinta-suave">Toque em um cartão para começar.</p>
      </section>

      <nav aria-label="Áreas do bibliotecário" className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <CartaoAtalho titulo="Livros" descricao="Veja a estante e escolha o seu." icone={BookOpen} cor="bg-menta" para="livros" />
        <CartaoAtalho titulo="Leitores" descricao="Conheça quem lê com a gente." icone={Users} cor="bg-pessego" para="leitores" />
        <CartaoAtalho titulo="Empréstimos" descricao="Leve um livro para casa." icone={ArrowLeftRight} cor="bg-ceu" para="emprestimos" />
        <CartaoAtalho titulo="Incentivo à leitura" descricao="Os mais lidos e dicas para você." icone={Star} cor="bg-lavanda" para="incentivo" />
      </nav>

      <div className="mt-8">
        <Frase>Quem lê viaja sem sair do lugar.</Frase>
      </div>
    </main>
  )
}
