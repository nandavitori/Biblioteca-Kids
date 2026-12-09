export interface Loan {
  id: number
  livro: { id: string; titulo: string; autor?: string }
  leitor: { id: number; nome: string }
  /** Datas no formato AAAA-MM-DD. */
  dataEmprestimo: string
  dataPrevista: string
  dataDevolucao: string | null
}

/** Mesmas regras do backend (src/repositories/LoanRepository.ts). */
export const PRAZO_DIAS = 7
export const PRAZO_MAX_DIAS = 60

/** "2026-12-14" → "14/12" */
export const diaMes = (data: string) => {
  const [, mes, dia] = data.split('-')
  return `${dia}/${mes}`
}

/** Hoje no computador de quem usa, como AAAA-MM-DD. */
export function hoje(agora = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`
}

export function somarDias(data: string, dias: number) {
  const d = new Date(`${data}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

export const atrasado = (loan: Loan, dia = hoje()) => loan.dataPrevista < dia

/**
 * Limites da data de devolução (as datas AAAA-MM-DD se comparam como texto).
 * Ao emprestar: de amanhã até 60 dias. Ao estender: depois da data atual (ou de hoje, se atrasado).
 */
export function limitesDevolucao(loan?: Loan, dia = hoje()) {
  const base = loan && loan.dataPrevista > dia ? loan.dataPrevista : dia
  return { min: somarDias(base, 1), max: somarDias(dia, PRAZO_MAX_DIAS) }
}

export const dentroDosLimites = (data: string, { min, max }: { min: string; max: string }) =>
  /^\d{4}-\d{2}-\d{2}$/.test(data) && data >= min && data <= max
