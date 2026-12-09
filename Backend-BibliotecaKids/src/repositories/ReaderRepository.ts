/** Contrato do leitor. Quem implementa é o ReaderModel. */
export const IDADE_MIN = 3
export const IDADE_MAX = 12

export interface Reader {
  id: number
  nome: string
  idade: number
  turma: string | null
}

export type DadosReader = Omit<Reader, 'id'>

export interface ReaderRepository {
  listar(): Promise<Reader[]>
  buscar(id: number): Promise<Reader | undefined>
  criar(dados: DadosReader): Promise<Reader>
  atualizar(id: number, dados: DadosReader): Promise<Reader | undefined>
  remover(id: number): Promise<boolean>
}
