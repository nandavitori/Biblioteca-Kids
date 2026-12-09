import { ArrowLeftRight, Smile } from 'lucide-react'
import { CartaoAtalho } from '../components/CartaoAtalho'
import { Brilho, EstanteDecor, Nuvem } from '../components/decor/Decor'
import { Frase } from '../components/Frase'
import { Marca } from '../components/Marca'

/** 01 Início */
export function Inicio() {
  return (
    <main className="relative mx-auto flex min-h-svh max-w-[1024px] flex-col px-12 pt-9 pb-12">
      {/* Decoração */}
      <Nuvem className="absolute top-6 left-[560px] w-31 max-lg:hidden" />
      <Nuvem className="absolute top-[70px] left-[790px] w-22 max-lg:hidden" />
      <Brilho className="absolute top-30 left-[520px] w-7 max-lg:hidden" />
      <Brilho className="absolute top-10 left-[960px] w-5 max-lg:hidden" />
      <Brilho className="absolute top-10 left-[470px] w-4 max-lg:hidden" />

      <Marca />

      <section className="mt-6 flex items-end justify-between gap-6">
        <div className="pb-4">
          <h1 className="text-[40px] leading-tight">Olá! Que bom ver você.</h1>
          <p className="mt-2 text-lg text-tinta-suave">Quem é você hoje?</p>
        </div>
        <EstanteDecor className="w-55 shrink-0 max-md:hidden" />
      </section>

      <nav aria-label="Escolha seu perfil" className="mx-auto mt-6 grid w-full max-w-[752px] gap-8 sm:grid-cols-2">
        <CartaoAtalho
          titulo="Sou criança"
          descricao="Ver a estante e as dicas."
          icone={Smile}
          cor="bg-menta"
          para="/crianca/estante"
        />
        <CartaoAtalho
          titulo="Sou bibliotecário"
          descricao="Cuidar dos livros e leitores."
          icone={ArrowLeftRight}
          cor="bg-ceu"
          para="/bibliotecario"
        />
      </nav>

      <div className="mt-6">
        <Frase>Quem lê viaja sem sair do lugar.</Frase>
      </div>
    </main>
  )
}
