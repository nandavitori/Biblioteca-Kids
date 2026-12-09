import type { ReactNode } from 'react'

interface Props {
  id: string
  rotulo: string
  /** Texto de ajuda abaixo do campo. */
  dica?: string
  /** Mensagem de erro; substitui a dica. */
  erro?: string
  children: ReactNode
}

/** Rótulo + campo + dica/erro. O campo filho deve usar o mesmo `id` e `aria-describedby={`${id}-ajuda`}`. */
export function Campo({ id, rotulo, dica, erro, children }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-titulo text-xl font-bold">
        {rotulo}
      </label>
      {children}
      {(erro || dica) && (
        <p id={`${id}-ajuda`} className={erro ? 'font-semibold text-[#b5513f]' : 'text-tinta-suave'} role={erro ? 'alert' : undefined}>
          {erro ?? dica}
        </p>
      )}
    </div>
  )
}
