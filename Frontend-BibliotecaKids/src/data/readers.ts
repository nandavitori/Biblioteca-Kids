export const IDADE_MIN = 3
export const IDADE_MAX = 12

export interface Reader {
  id: number
  nome: string
  idade: number
  turma?: string
}

/** O que o formulário envia ao criar ou editar um leitor. */
export interface DadosLeitor {
  nome: string
  idade: number
  turma: string | null
}

export const rotuloIdade = (idade: number) => `${idade} ${idade === 1 ? 'ano' : 'anos'}`
export const rotuloTurma = (turma: string) => `Turma ${turma}`
