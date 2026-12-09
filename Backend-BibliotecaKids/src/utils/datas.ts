/** Datas sempre como texto 'AAAA-MM-DD', sem hora (evita confusão de fuso). */

export const isData = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v)

export function somarDias(data: string, dias: number) {
  const d = new Date(`${data}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

/** Data de hoje num fuso (ex.: 'America/Sao_Paulo'). */
export const hojeNoFuso = (fuso: string, agora = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora)
