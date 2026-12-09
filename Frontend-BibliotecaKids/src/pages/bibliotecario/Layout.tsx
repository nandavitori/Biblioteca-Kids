import { ArrowLeftRight, BookOpen, Star, Users } from 'lucide-react'
import { Outlet } from 'react-router'
import { BarraNavegacao } from '../../components/BarraNavegacao'

const ABAS = [
  { para: '/bibliotecario/livros', rotulo: 'Livros', icone: BookOpen },
  { para: '/bibliotecario/leitores', rotulo: 'Leitores', icone: Users },
  { para: '/bibliotecario/emprestimos', rotulo: 'Empréstimos', icone: ArrowLeftRight },
  { para: '/bibliotecario/incentivo', rotulo: 'Incentivo', icone: Star },
]

export function LayoutBibliotecario() {
  return (
    <>
      <BarraNavegacao inicio="/bibliotecario" abas={ABAS} rotulo="Seções do bibliotecário" />
      <main className="mx-auto max-w-[1024px] px-12 pt-8 pb-12">
        <Outlet />
      </main>
    </>
  )
}
