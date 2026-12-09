import { BookOpen, Star } from 'lucide-react'
import { Outlet } from 'react-router'
import { BarraNavegacao } from '../../components/BarraNavegacao'

const ABAS = [
  { para: '/crianca/estante', rotulo: 'Livros', icone: BookOpen },
  { para: '/crianca/incentivo', rotulo: 'Incentivo', icone: Star },
]

export function LayoutCrianca() {
  return (
    <>
      <BarraNavegacao inicio="/" abas={ABAS} rotulo="Seções da criança" />
      <main className="mx-auto max-w-[1024px] px-12 pt-8 pb-12">
        <Outlet />
      </main>
    </>
  )
}
