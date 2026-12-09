/** Classes reutilizadas pelos botões e campos (tokens do @theme em index.css). */

const botao =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-pilula border-[3px] px-6 font-titulo text-lg font-bold transition focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:cursor-not-allowed disabled:opacity-50'

export const botaoPrimario = `${botao} border-tinta bg-sol enabled:hover:-translate-y-0.5`
export const botaoSecundario = `${botao} border-borda bg-creme enabled:hover:border-tinta`
export const botaoPerigo = `${botao} border-tinta bg-coral enabled:hover:-translate-y-0.5`

const icone =
  'grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-transparent bg-fundo transition enabled:hover:border-tinta focus-visible:outline-4 focus-visible:outline-tinta disabled:cursor-not-allowed disabled:opacity-40'

/** Botão redondo só com ícone (ex.: − e + da idade). */
export const botaoIcone = `${icone} enabled:hover:bg-sol`

/** Botão redondo de remover (lixeira). */
export const botaoRemover = `${icone} enabled:hover:bg-coral`

export const entrada =
  'min-h-14 w-full rounded-2xl border-[3px] border-borda bg-white px-4 text-lg placeholder:text-tinta-suave/70 focus:border-tinta focus:outline-none aria-[invalid=true]:border-emprestado'

export const cartao = 'rounded-cartao bg-creme p-6 shadow-cartao'

/** Botão redondo de editar (lápis). É um link, então usa hover: em vez de enabled:hover:. */
export const botaoEditar = `${icone} hover:border-tinta hover:bg-sol`
