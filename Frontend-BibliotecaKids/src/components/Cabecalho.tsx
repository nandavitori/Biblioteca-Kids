import type { ReactNode } from 'react'

/** Título da página + subtítulo, com espaço para uma ação à direita. */
export function Cabecalho({ titulo, subtitulo, acao }: { titulo: string; subtitulo: string; acao?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl">{titulo}</h1>
        <p className="mt-1 text-lg text-tinta-suave">{subtitulo}</p>
      </div>
      {acao}
    </header>
  )
}
