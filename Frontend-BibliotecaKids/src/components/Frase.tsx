import { Heart } from 'lucide-react'

export function Frase({ children }: { children: string }) {
  return (
    <p className="inline-flex items-center gap-3 rounded-pilula bg-creme px-6 py-4 text-lg font-medium">
      <Heart className="size-6 shrink-0 fill-coral" strokeWidth={2} aria-hidden="true" />
      {children}
    </p>
  )
}
