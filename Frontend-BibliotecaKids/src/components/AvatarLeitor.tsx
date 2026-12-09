const CORES = ['bg-menta', 'bg-pessego', 'bg-ceu', 'bg-lavanda', 'bg-sol'] as const

/** Bolinha com a inicial do nome. A cor muda de leitor para leitor. */
export function AvatarLeitor({ nome, id = 0 }: { nome: string; id?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-tinta font-titulo text-2xl font-bold ${
        CORES[id % CORES.length]
      }`}
    >
      {nome.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}
