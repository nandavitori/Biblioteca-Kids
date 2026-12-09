import { Dialog, Portal } from '@chakra-ui/react'
import { useState } from 'react'
import { dentroDosLimites, diaMes, limitesDevolucao, PRAZO_DIAS, somarDias, type Loan } from '../data/loans'
import { Campo } from './Campo'
import { botaoPrimario, botaoSecundario, entrada } from './estilos'

interface Props {
  /** Empréstimo a estender; `undefined` fecha o diálogo. */
  emprestimo?: Loan
  salvando: boolean
  aoConfirmar: (dataPrevista: string) => void
  aoFechar: () => void
}

/** Diálogo para escolher a nova data de devolução. */
export function EstenderPrazo({ emprestimo, salvando, aoConfirmar, aoFechar }: Props) {
  return (
    <Dialog.Root open={!!emprestimo} onOpenChange={(e) => !e.open && !salvando && aoFechar()} placement="center">
      <Portal>
        <Dialog.Backdrop className="bg-tinta/40" />
        <Dialog.Positioner className="p-4">
          <Dialog.Content className="w-full max-w-[460px] rounded-cartao bg-creme p-8 text-tinta shadow-cartao">
            {/* A chave reinicia a data sugerida a cada empréstimo aberto. */}
            {emprestimo && (
              <Formulario key={emprestimo.id} emprestimo={emprestimo} salvando={salvando} aoConfirmar={aoConfirmar} aoFechar={aoFechar} />
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

function Formulario({ emprestimo, salvando, aoConfirmar, aoFechar }: Required<Omit<Props, 'emprestimo'>> & { emprestimo: Loan }) {
  const limites = limitesDevolucao(emprestimo)
  // Sugestão: mais um prazo normal a partir da data atual (ou de hoje, se atrasado).
  const sugestao = somarDias(limites.min, PRAZO_DIAS - 1)
  const [data, setData] = useState(sugestao > limites.max ? limites.max : sugestao)
  const valida = dentroDosLimites(data, limites)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valida) aoConfirmar(data)
      }}
    >
      <Dialog.Title className="text-center font-titulo text-3xl font-bold">Estender o prazo</Dialog.Title>
      <div className="mx-auto mt-5 w-fit rounded-2xl bg-white px-6 py-3 text-center">
        <p className="font-titulo text-xl font-bold">{emprestimo.livro.titulo}</p>
        <p className="text-tinta-suave">
          com {emprestimo.leitor.nome} · devolver até {diaMes(emprestimo.dataPrevista)}
        </p>
      </div>
      <Dialog.Description className="sr-only">Escolha a nova data de devolução.</Dialog.Description>
      <div className="mt-6">
        <Campo
          id="nova-data"
          rotulo="Nova data de devolução"
          erro={valida ? undefined : `Escolha uma data de ${diaMes(limites.min)} a ${diaMes(limites.max)}.`}
        >
          <input
            id="nova-data"
            type="date"
            className={entrada}
            value={data}
            min={limites.min}
            max={limites.max}
            aria-invalid={!valida}
            aria-describedby={valida ? undefined : 'nova-data-ajuda'}
            onChange={(e) => setData(e.target.value)}
          />
        </Campo>
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" className={botaoSecundario} onClick={aoFechar} disabled={salvando}>
          Cancelar
        </button>
        <button type="submit" className={botaoPrimario} disabled={!valida || salvando}>
          {salvando ? 'Salvando...' : 'Estender'}
        </button>
      </div>
    </form>
  )
}
