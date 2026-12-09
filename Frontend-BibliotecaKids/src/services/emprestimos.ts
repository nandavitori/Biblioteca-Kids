import type { Loan } from '../data/loans'
import { api } from './api'

export const emprestimosApi = {
  /** Empréstimos em aberto. */
  listar: () => api<Loan[]>('/loans'),
  criar: (bookId: string, readerId: number, dataPrevista: string) =>
    api<Loan>('/loans', { metodo: 'POST', corpo: { bookId, readerId, dataPrevista } }),
  estender: (id: number, dataPrevista: string) =>
    api<Loan>(`/loans/${id}/prazo`, { metodo: 'PATCH', corpo: { dataPrevista } }),
  devolver: (id: number) => api<Loan>(`/loans/${id}/devolucao`, { metodo: 'PATCH' }),
}
