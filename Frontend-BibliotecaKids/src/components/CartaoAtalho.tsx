import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

interface Props {
  titulo: string
  descricao: string
  icone: LucideIcon
  /** Classe de fundo do Tailwind, ex.: "bg-menta" */
  cor: string
  /** Sem destino o cartão aparece desabilitado ("em breve"). */
  para?: string
}

export function CartaoAtalho({ titulo, descricao, icone: Icone, cor, para }: Props) {
  const conteudo = (
    <>
      <span className="grid size-29 shrink-0 place-items-center rounded-full bg-creme">
        <Icone className="size-12" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="mt-6 font-titulo text-2xl font-bold">{titulo}</span>
      <span className="mt-1 text-tinta-suave">{descricao}</span>
      <span className="mt-auto grid size-14 shrink-0 place-items-center rounded-full bg-creme">
        <ChevronRight className="size-6" strokeWidth={2.4} aria-hidden="true" />
      </span>
    </>
  )

  const classes = `flex min-h-[330px] w-full flex-col items-center rounded-cartao px-6 pt-7 pb-6 text-center shadow-cartao ${cor}`

  if (!para) {
    return (
      <div className={`${classes} cursor-not-allowed opacity-60`} aria-disabled="true" title="Em breve">
        {conteudo}
      </div>
    )
  }

  return (
    <Link
      to={para}
      className={`${classes} transition-transform hover:-translate-y-1 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-tinta`}
    >
      {conteudo}
    </Link>
  )
}
