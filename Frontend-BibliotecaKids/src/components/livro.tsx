import { Badge } from '@chakra-ui/react'
import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import { rotuloFaixa, type Book, type Faixa } from '../data/books'

/** Classes estáticas para o Tailwind detectar as cores de cada faixa. */
const COR_FAIXA: Record<Faixa, string> = {
  '3-5': 'bg-faixa-3a5',
  '6-8': 'bg-faixa-6a8',
  '9-12': 'bg-faixa-9a12',
}

/** Tag de faixa */
export function TagFaixa({ faixa }: { faixa: Faixa }) {
  return (
    <Badge
      className={`rounded-pilula border-2 border-tinta px-3 py-0.5 text-sm font-semibold text-tinta ${COR_FAIXA[faixa]}`}
    >
      {rotuloFaixa(faixa)}
    </Badge>
  )
}

/** Selo Disponível / Emprestado */
export function StatusLivro({ disponivel }: { disponivel: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-pilula bg-white px-3 py-0.5 text-sm font-semibold">
      <span aria-hidden="true" className={`size-3 rounded-full ${disponivel ? 'bg-disponivel' : 'bg-emprestado'}`} />
      {disponivel ? 'Disponível' : 'Emprestado'}
    </span>
  )
}

/** Capa de livro (56×76 no Figma) */
export function CapaLivro({ faixa, grande = false }: { faixa: Faixa; grande?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-lg border-[3px] border-tinta ${COR_FAIXA[faixa]} ${
        grande ? 'h-38 w-28' : 'h-19 w-14'
      }`}
    >
      <BookOpen className={grande ? 'size-10' : 'size-6'} strokeWidth={2} />
    </span>
  )
}

/** Título + autor */
export function InfoLivro({ livro }: { livro: Pick<Book, 'titulo' | 'autor'> }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate font-titulo text-lg leading-tight font-bold">{livro.titulo}</span>
      {livro.autor && <span className="truncate text-sm text-tinta-suave">de {livro.autor}</span>}
    </span>
  )
}

/** Cartão de livro da criança (264×115 no Figma) */
export function CartaoLivroCrianca({ livro }: { livro: Book }) {
  return (
    <article className="flex min-h-[115px] items-center gap-4 rounded-cartao bg-creme p-5 shadow-cartao">
      <CapaLivro faixa={livro.faixa} />
      <div className="flex min-w-0 flex-col items-start gap-2">
        <InfoLivro livro={livro} />
        <div className="flex flex-wrap gap-2">
          <TagFaixa faixa={livro.faixa} />
          <StatusLivro disponivel={livro.disponivel} />
        </div>
      </div>
    </article>
  )
}

/** Cartão de livro do bibliotecário: status, selo "Novo!" e um botão de ação. */
export function CartaoLivroBibliotecario({ livro, novo, acao }: { livro: Book; novo?: boolean; acao?: ReactNode }) {
  return (
    <article
      className={`flex min-h-[115px] items-center gap-4 rounded-cartao bg-creme p-5 shadow-cartao ${
        novo ? 'outline-[3px] outline-sol' : ''
      }`}
    >
      <CapaLivro faixa={livro.faixa} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <InfoLivro livro={livro} />
        <div className="flex flex-wrap gap-2">
          {novo && (
            <span className="rounded-pilula border-2 border-tinta bg-sol px-3 py-0.5 text-sm font-bold">Novo!</span>
          )}
          <StatusLivro disponivel={livro.disponivel} />
        </div>
      </div>
      {acao}
    </article>
  )
}
