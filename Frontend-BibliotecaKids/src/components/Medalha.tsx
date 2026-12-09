const COR = ['bg-ouro', 'bg-prata', 'bg-bronze'] as const

export function Medalha({ posicao }: { posicao: 1 | 2 | 3 }) {
  return (
    <span
      className={`grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-tinta font-titulo text-lg font-bold ${COR[posicao - 1]}`}
      aria-label={`${posicao}º lugar`}
    >
      {posicao}º
    </span>
  )
}
