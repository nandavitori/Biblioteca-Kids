import type { Reader } from '../repositories'

export const ReaderView = {
  toJSON({ turma, ...reader }: Reader) {
    return { ...reader, ...(turma && { turma }) }
  },

  toCollectionJSON(readers: Reader[]) {
    return readers.map(ReaderView.toJSON)
  },
}
