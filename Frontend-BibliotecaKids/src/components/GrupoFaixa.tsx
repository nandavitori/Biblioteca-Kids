import type { ReactNode } from 'react'
import { contagemLivros, type Faixa } from '../data/books'

/** Seção da estante com o nome da faixa e quantos livros ela tem. */
export function GrupoFaixa({ faixa, rotulo, quantidade, children }: {
  faixa: Faixa
  rotulo: string
  quantidade: number
  children: ReactNode
}) {
  return (
    <section aria-labelledby={`faixa-${faixa}`}>
      <div className="mb-3 flex items-center gap-3">
        <h2 id={`faixa-${faixa}`} className="text-2xl">
          {rotulo}
        </h2>
        <span className="rounded-pilula bg-creme px-3 py-0.5 text-sm font-semibold text-tinta-suave">
          {contagemLivros(quantidade)}
        </span>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
    </section>
  )
}
