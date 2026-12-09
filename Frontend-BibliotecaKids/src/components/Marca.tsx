import { BookOpen, Star } from 'lucide-react'

export function Marca() {
  return (
    <div className="flex items-center gap-4">
      <span className="relative grid size-16 place-items-center rounded-full bg-sol text-tinta">
        <BookOpen className="size-8" strokeWidth={2.2} />
        <Star className="absolute top-1.5 size-4 fill-sol" strokeWidth={2.2} />
      </span>
      <span className="font-titulo text-xl font-semibold">Cantinho da Leitura</span>
    </div>
  )
}
