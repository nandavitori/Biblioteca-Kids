import type { Book } from '../repositories'

/** Mesmo formato da interface Book do frontend: opcionais vazios são omitidos. */
export const BookView = {
  toJSON({ autor, destaqueDoMes, frase, ...book }: Book) {
    return {
      ...book,
      ...(autor && { autor }),
      ...(destaqueDoMes && { destaqueDoMes }),
      ...(frase && { frase }),
    }
  },

  toCollectionJSON(books: Book[]) {
    return books.map(BookView.toJSON)
  },
}
