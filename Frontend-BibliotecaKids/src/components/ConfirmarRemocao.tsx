import { Dialog, Portal } from '@chakra-ui/react'
import { botaoPerigo, botaoSecundario } from './estilos'

interface Props {
  aberto: boolean
  /** Ex.: "Remover este livro?" */
  titulo: string
  /** Nome do item, em destaque. */
  nome: string
  /** Linha abaixo do nome (ex.: "de Leo Prado"). */
  detalhe?: string
  /** Ex.: "Ele vai sair da estante." */
  consequencia: string
  removendo: boolean
  aoConfirmar: () => void
  aoFechar: () => void
}

/** Pergunta de confirmação antes de remover (regra do Trello). */
export function ConfirmarRemocao({ aberto, titulo, nome, detalhe, consequencia, removendo, aoConfirmar, aoFechar }: Props) {
  return (
    <Dialog.Root
      open={aberto}
      onOpenChange={(e) => !e.open && !removendo && aoFechar()}
      role="alertdialog"
      placement="center"
    >
      <Portal>
        <Dialog.Backdrop className="bg-tinta/40" />
        <Dialog.Positioner className="p-4">
          <Dialog.Content className="w-full max-w-[460px] rounded-cartao bg-creme p-8 text-center text-tinta shadow-cartao">
            <Dialog.Title className="font-titulo text-3xl font-bold">{titulo}</Dialog.Title>
            <div className="mx-auto mt-5 w-fit rounded-2xl bg-white px-6 py-3">
              <p className="font-titulo text-xl font-bold">{nome}</p>
              {detalhe && <p className="text-tinta-suave">{detalhe}</p>}
            </div>
            <Dialog.Description className="mt-5 text-lg">
              {consequencia}
              <br />
              Você tem certeza?
            </Dialog.Description>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button type="button" className={botaoSecundario} onClick={aoFechar} disabled={removendo}>
                Não, voltar
              </button>
              <button type="button" className={botaoPerigo} onClick={aoConfirmar} disabled={removendo}>
                {removendo ? 'Removendo...' : 'Sim, remover'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
