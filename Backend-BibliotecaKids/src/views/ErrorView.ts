export const ErrorView = {
  format(mensagem: string, detalhes?: string[]) {
    return { erro: { mensagem, ...(detalhes && { detalhes }) } }
  },
}
