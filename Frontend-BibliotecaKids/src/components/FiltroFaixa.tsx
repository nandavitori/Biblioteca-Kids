import { FAIXAS, type Faixa } from '../data/books'

interface Props {
  valor: Faixa | null
  aoMudar: (faixa: Faixa | null) => void
}

const OPCOES: { id: Faixa | null; rotulo: string }[] = [{ id: null, rotulo: 'Todos' }, ...FAIXAS]

/** Filtro: Todos / 3 a 5 / 6 a 8 / 9 a 12 */
export function FiltroFaixa({ valor, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Filtrar por idade" className="flex flex-wrap gap-3">
      {OPCOES.map(({ id, rotulo }) => {
        const ativo = valor === id
        return (
          <button
            key={rotulo}
            type="button"
            aria-pressed={ativo}
            onClick={() => aoMudar(id)}
            className={`min-h-12 rounded-pilula border-[3px] px-5 font-titulo text-lg font-semibold transition-colors focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-tinta ${
              ativo ? 'border-tinta bg-sol' : 'border-transparent bg-creme hover:border-tinta/30'
            }`}
          >
            {rotulo}
          </button>
        )
      })}
    </div>
  )
}
