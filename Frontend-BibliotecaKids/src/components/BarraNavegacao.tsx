import { Home, type LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router'

export interface Aba {
  para: string
  rotulo: string
  icone: LucideIcon
}

interface Props {
  /** Destino do botão "Início". */
  inicio: string
  abas: Aba[]
  /** Nome da navegação para leitores de tela. */
  rotulo: string
}

/** Barra do topo (84px): Início à esquerda, abas à direita. */
export function BarraNavegacao({ inicio, abas, rotulo }: Props) {
  return (
    <header className="sticky top-0 z-10 bg-creme shadow-cartao">
      <div className="mx-auto flex min-h-21 max-w-[1024px] flex-wrap items-center justify-between gap-3 px-12 py-2">
        <Link
          to={inicio}
          className="flex min-h-12 items-center gap-2 rounded-pilula px-3 font-titulo text-lg font-semibold focus-visible:outline-4 focus-visible:outline-tinta"
        >
          <Home className="size-6" strokeWidth={2.2} aria-hidden="true" />
          Início
        </Link>

        <nav aria-label={rotulo} className="flex flex-wrap gap-3">
          {abas.map(({ para, rotulo, icone: Icone }) => (
            <NavLink
              key={para}
              to={para}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-2 rounded-pilula border-[3px] px-5 font-titulo text-lg font-semibold transition-colors focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-tinta ${
                  isActive ? 'border-tinta bg-sol' : 'border-transparent hover:bg-fundo'
                }`
              }
            >
              <Icone className="size-5" strokeWidth={2.2} aria-hidden="true" />
              {rotulo}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
