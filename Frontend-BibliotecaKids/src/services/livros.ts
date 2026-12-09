import type { Book, DadosLivro } from '../data/books'
import { api } from './api'

const url = (id: string) => `/books/${encodeURIComponent(id)}`

export const livrosApi = {
  listar: () => api<Book[]>('/books'),
  buscar: (id: string) => api<Book>(url(id)),
  criar: (livro: DadosLivro) => api<Book>('/books', { metodo: 'POST', corpo: livro }),
  atualizar: (id: string, livro: DadosLivro) => api<Book>(url(id), { metodo: 'PUT', corpo: livro }),
  remover: (id: string) => api<void>(url(id), { metodo: 'DELETE' }),
}
