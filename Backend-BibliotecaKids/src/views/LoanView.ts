import type { Loan } from '../repositories'

export const LoanView = {
  toJSON({ livro: { autor, ...livro }, ...loan }: Loan) {
    return { ...loan, livro: { ...livro, ...(autor && { autor }) } }
  },

  toCollectionJSON(loans: Loan[]) {
    return loans.map(LoanView.toJSON)
  },
}
