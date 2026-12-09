import { CircleAlert, CircleCheck } from 'lucide-react'

/** Conteúdo dos avisos (toasts). */
export function Aviso({ titulo, texto, erro }: { titulo: string; texto?: string; erro?: boolean }) {
  const Icone = erro ? CircleAlert : CircleCheck
  return (
    <div className="flex items-center gap-3 font-texto text-tinta">
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${erro ? 'bg-coral' : 'bg-menta'}`}>
        <Icone className="size-6" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span>
        <span className="block font-titulo text-lg font-bold">{titulo}</span>
        {texto && <span className="block text-tinta-suave">{texto}</span>}
      </span>
    </div>
  )
}
