import type { DadosLeitor, Reader } from '../data/readers'
import { api } from './api'

export const leitoresApi = {
  listar: () => api<Reader[]>('/readers'),
  buscar: (id: number) => api<Reader>(`/readers/${id}`),
  criar: (leitor: DadosLeitor) => api<Reader>('/readers', { metodo: 'POST', corpo: leitor }),
  atualizar: (id: number, leitor: DadosLeitor) => api<Reader>(`/readers/${id}`, { metodo: 'PUT', corpo: leitor }),
  remover: (id: number) => api<void>(`/readers/${id}`, { metodo: 'DELETE' }),
}
