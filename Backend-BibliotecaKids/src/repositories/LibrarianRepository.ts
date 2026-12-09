/** Contrato do bibliotecário. Quem implementa é o LibrarianModel. */
export interface Librarian {
  id: number
  usuario: string
  senhaHash: string
}

export interface LibrarianRepository {
  buscarPorUsuario(usuario: string): Promise<Librarian | undefined>
  buscar(id: number): Promise<Omit<Librarian, 'senhaHash'> | undefined>
  /** Cria o bibliotecário ou troca a senha, se o usuário já existir. */
  salvar(usuario: string, senhaHash: string): Promise<void>
}
