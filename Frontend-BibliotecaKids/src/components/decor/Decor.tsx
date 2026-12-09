import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

/** Decor/Nuvem */
export function Nuvem(props: Props) {
  return (
    <svg viewBox="0 0 96 56" aria-hidden="true" {...props}>
      <path
        className="fill-creme"
        d="M20 56a18 18 0 0 1-2-35.9A26 26 0 0 1 66 14a18 18 0 0 1 26 16 14 14 0 0 1-4 26Z"
      />
    </svg>
  )
}

/** Decor/Brilho */
export function Brilho(props: Props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path className="fill-sol" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12C7 11 11 7 12 0Z" />
    </svg>
  )
}

/** Decor/Estante — livros coloridos sobre a prateleira */
export function EstanteDecor(props: Props) {
  const traco = { stroke: 'var(--color-tinta)', strokeWidth: 3, strokeLinecap: 'round' as const }
  return (
    <svg viewBox="0 0 220 150" fill="none" aria-hidden="true" {...props}>
      <rect x="18" y="34" width="34" height="98" rx="6" className="fill-pessego" {...traco} />
      <path d="M26 50h18M26 58h18" {...traco} />
      <rect x="58" y="14" width="32" height="118" rx="6" className="fill-menta" {...traco} />
      <circle cx="74" cy="48" r="6" {...traco} />
      <rect x="96" y="44" width="30" height="88" rx="6" className="fill-ceu" {...traco} />
      <path d="M103 60h16M103 110h16" {...traco} />
      <rect x="140" y="40" width="30" height="92" rx="6" transform="rotate(12 155 86)" className="fill-lavanda" {...traco} />
      <path d="M4 134h212" {...traco} />
      <path
        d="m180 4 3.5 7.2 7.9 1.1-5.7 5.6 1.4 7.9-7.1-3.8-7.1 3.8 1.4-7.9-5.7-5.6 7.9-1.1Z"
        className="fill-sol"
        {...traco}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Ilustração da estante vazia (C02e) */
export function EstanteVaziaDecor(props: Props) {
  const traco = { stroke: 'var(--color-tinta)', strokeWidth: 3, strokeLinecap: 'round' as const }
  return (
    <svg viewBox="0 0 160 110" fill="none" aria-hidden="true" {...props}>
      <rect x="8" y="8" width="144" height="94" rx="12" className="fill-creme" {...traco} />
      <path d="M8 55h144" {...traco} />
      <rect x="24" y="22" width="14" height="33" rx="3" className="fill-pessego" {...traco} />
      <path d="M118 88c4-6 12-6 16 0" {...traco} />
      <circle cx="120" cy="78" r="2" className="fill-tinta" />
      <circle cx="132" cy="78" r="2" className="fill-tinta" />
    </svg>
  )
}
