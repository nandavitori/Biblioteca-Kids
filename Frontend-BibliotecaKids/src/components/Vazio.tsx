import { EmptyState } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { EstanteVaziaDecor } from './decor/Decor'

/** Estado vazio: desenho, título, texto e uma ação opcional. */
export function Vazio({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <EmptyState.Root className="mt-10">
      <EmptyState.Content className="flex flex-col items-center gap-3 text-center">
        <EstanteVaziaDecor className="w-40" />
        <EmptyState.Title className="font-titulo text-2xl font-bold">{titulo}</EmptyState.Title>
        <EmptyState.Description className="text-lg text-tinta-suave">{texto}</EmptyState.Description>
        {acao && <div className="mt-3">{acao}</div>}
      </EmptyState.Content>
    </EmptyState.Root>
  )
}
