import { useRevalidator, useRouteError } from 'react-router'
import { ErroApi } from '../services/api'
import { botaoPrimario } from './estilos'
import { Vazio } from './Vazio'

/** Mostrado quando a API não responde ao abrir uma página. */
export function ErroCarregar() {
  const erro = useRouteError()
  const { revalidate, state } = useRevalidator()
  const texto = erro instanceof ErroApi ? erro.message : 'Algo deu errado. Tente de novo.'
  if (!(erro instanceof ErroApi)) console.error(erro)

  return (
    <Vazio
      titulo="Não deu para abrir esta página."
      texto={texto}
      acao={
        <button type="button" className={botaoPrimario} onClick={() => revalidate()} disabled={state === 'loading'}>
          {state === 'loading' ? 'Tentando...' : 'Tentar de novo'}
        </button>
      }
    />
  )
}
